# SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
# License: https://polyformproject.org/licenses/noncommercial/1.0.0

"""Approve and execute one-off Energy Manager loads in Home Assistant."""

import asyncio
from copy import deepcopy
from datetime import UTC, date, datetime, time as clock_time, timedelta
from functools import wraps
from hashlib import sha256
import json
import logging
from math import ceil, isfinite
import re
from time import time
from uuid import UUID, uuid4, uuid5
from zoneinfo import ZoneInfo

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.const import EVENT_HOMEASSISTANT_STARTED, EVENT_HOMEASSISTANT_STOP
from homeassistant.core import Context, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.event import async_track_point_in_utc_time, async_track_state_change_event
from homeassistant.helpers.storage import Store

from .automation_filter import AUTOMATION_EXCLUSIONS, excluded
from .planner import (
    SOURCES, BLOCKED_WARNING, UNVERIFIED_WARNING, assess_must_window, covers_window,
    edit_impact, indicative_window, must_run, nonnegative, overlaps, preference_warning, read_forecast, recommend, replay,
)

DOMAIN = "em_flexible_load_scheduler"
LOGGER = logging.getLogger(__name__)
PENDING = {"scheduled", "delayed"}
ACTIVE = PENDING | {"starting", "running", "stopping", "stop_failed"}
START_GRACE = 59
MAX_FORECAST_SECONDS = 72 * 3600
MAX_ACTIVE = 12
MAX_FAVOURITES = 20
HISTORY = 10
MANUAL_SKIP = "Today's run was skipped manually."

UPCOMING_DEFAULTS = dict.fromkeys((
    "running", "upcoming", "predictions", "delayed", "warnings", "power", "source",
    "progress", "remaining", "summary", "navigation", "empty",
), True)
UPCOMING_DEFAULTS.update(horizon=72, limit=5)


def upcoming_preferences(raw):
    result = dict(UPCOMING_DEFAULTS)
    if not isinstance(raw, dict):
        return result
    for key, default in UPCOMING_DEFAULTS.items():
        value = raw.get(key)
        if type(default) is bool and type(value) is bool:
            result[key] = value
        elif key == "horizon" and type(value) is int and value in (24, 48, 72):
            result[key] = value
        elif key == "limit" and type(value) is int and value in (0, 3, 5, 10):
            result[key] = value
    return result

CONFIG_SCHEMA = vol.Schema({
    DOMAIN: vol.Schema({
        vol.Optional("entity", default="sensor.energy_manager_plan"): cv.entity_id,
        vol.Optional("battery_capacity_entity", default="input_number.battery_capacity"): cv.entity_id,
        vol.Optional("battery_capacity_kwh"): vol.All(vol.Coerce(float), vol.Range(min=0.01)),
        vol.Optional("max_plan_age_minutes", default=20): vol.All(vol.Coerce(float), vol.Range(min=1, max=180)),
        vol.Optional("battery_charge_efficiency", default=0.95): vol.All(vol.Coerce(float), vol.Range(min=0, min_included=False, max=1)),
        vol.Optional("battery_discharge_efficiency", default=0.95): vol.All(vol.Coerce(float), vol.Range(min=0, min_included=False, max=1)),
    }),
}, extra=vol.ALLOW_EXTRA)

APPROVAL = {
    vol.Required("id"): str,
    vol.Required("name"): vol.All(str, vol.Length(min=1, max=80)),
    vol.Required("power"): vol.All(vol.Any(float, int), vol.Range(min=0.1, max=1000)),
    vol.Required("duration"): vol.All(int, vol.Range(min=60, max=86400)),
    vol.Required("source"): vol.In(SOURCES),
    vol.Required("timing"): vol.In(("fixed", "flexible")),
    vol.Required("policy"): vol.In(("must", "defer", "search")),
    vol.Optional("start"): vol.Any(int, None),
    vol.Optional("deadline"): int,
    vol.Optional("earliest"): int,
    vol.Optional("not_before"): str,
    vol.Optional("daily_not_before"): bool,
    vol.Optional("daily_finish_by"): str,
    vol.Optional("search"): {
        vol.Required("finish_by"): str,
        vol.Optional("not_before"): str,
        vol.Required("days"): vol.In((3, 7, None)),
    },
    vol.Optional("repeat"): {
        vol.Required("days"): vol.All([vol.In(range(7))], vol.Length(min=1, max=7)),
        vol.Required("finish_by"): str,
        vol.Optional("not_before"): str,
        vol.Optional("start_at"): str,
    },
    vol.Required("start_automation"): str,
    vol.Required("stop_automation"): str,
}


FAVOURITE_SETTINGS = {
    vol.Required("name"): vol.All(str, vol.Length(min=1, max=80)),
    vol.Required("power"): vol.All(vol.Any(float, int), vol.Range(min=0.1, max=1000)),
    vol.Required("minutes"): vol.All(int, vol.Range(min=1, max=1440)),
    vol.Required("deadline"): str,
    vol.Optional("not_before"): str,
    vol.Required("source"): vol.In(SOURCES),
    vol.Required("enabled"): bool,
    vol.Required("timing"): vol.In(("fixed", "flexible")),
    vol.Required("policy"): vol.In(("must", "defer", "search")),
    vol.Required("cadence"): vol.In(("once", "repeated")),
    vol.Required("search_days"): vol.In((3, 7, None)),
    vol.Required("weekdays"): vol.All([vol.In(range(7))], vol.Length(max=7)),
    vol.Required("start_automation"): str,
    vol.Required("stop_automation"): str,
}
FAVOURITE_NAME = vol.All(str, vol.Length(min=1, max=80))


def read_clock(value):
    if not re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d", value):
        return None
    hours, minutes = map(int, value.split(":"))
    return hours * 60 + minutes


def local_timestamp(day, value, zone):
    minutes = read_clock(value)
    naive = datetime.combine(day, clock_time(minutes // 60, minutes % 60))
    stamp = naive.replace(tzinfo=zone).timestamp()
    return stamp if datetime.fromtimestamp(stamp, zone).replace(tzinfo=None) == naive else None


def window_minutes(not_before, finish_by):
    start = read_clock(not_before) if not_before else 0
    finish = read_clock(finish_by) if finish_by else None
    if start is None or finish is None:
        return None
    return finish - start + (1440 if finish < start else 0)


def daily_window(day, rule, zone):
    before = rule.get("not_before") or "00:00"
    finish = rule["finish_by"]
    end_day = day + timedelta(days=1) if read_clock(finish) < read_clock(before) else day
    return local_timestamp(day, before, zone), local_timestamp(end_day, finish, zone)


class SchedulerValidationError(vol.Invalid):
    pass


class SchedulerStorageError(HomeAssistantError):
    pass


def handle_scheduler_errors(handler):
    @wraps(handler)
    async def wrapped(hass, connection, msg):
        try:
            await handler(hass, connection, msg)
        except SchedulerValidationError as error:
            connection.send_error(msg["id"], "scheduler_validation", str(error))
        except SchedulerStorageError as error:
            LOGGER.exception("Could not verify scheduler storage during %s", msg["type"])
            connection.send_error(msg["id"], "scheduler_storage", str(error))
        except Exception:
            LOGGER.exception("Flexible load scheduler command failed: %s", msg["type"])
            connection.send_error(msg["id"], "scheduler_error",
                                  "An unexpected error occurred. Check the Home Assistant system log for details.")
    return wrapped


async def async_setup(hass, config):
    scheduler = Scheduler(hass, config[DOMAIN])
    await scheduler.restore()
    hass.data[DOMAIN] = scheduler
    for command in (ws_subscribe, ws_approve, ws_cancel, ws_cancel_repeat, ws_retry_stop, ws_unskip, ws_clear_cancelled, ws_clear_completed, ws_clear_skipped, ws_edit, ws_edit_preview, ws_edit_repeat,
                    ws_save_favourite, ws_update_favourite, ws_delete_favourite,
                    ws_upcoming_get, ws_upcoming_save, ws_upcoming_subscribe):
        websocket_api.async_register_command(hass, command)
    if hass.is_running:
        scheduler.start(None)
    else:
        hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STARTED, scheduler.start)
    return True


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/subscribe"})
def ws_subscribe(hass, connection, msg):
    scheduler = hass.data[DOMAIN]
    unsubscribe = scheduler.subscribe(lambda data: connection.send_event(msg["id"], data))
    connection.subscriptions[msg["id"]] = unsubscribe
    connection.send_result(msg["id"])
    connection.send_event(msg["id"], scheduler.snapshot())


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/upcoming_preferences/get"})
@websocket_api.async_response
@handle_scheduler_errors
async def ws_upcoming_get(hass, connection, msg):
    scheduler = hass.data[DOMAIN]
    connection.send_result(msg["id"], await scheduler.get_upcoming_preferences(connection.user.id))


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/upcoming_preferences/save",
    vol.Required("preferences"): dict,
})
@websocket_api.async_response
@handle_scheduler_errors
async def ws_upcoming_save(hass, connection, msg):
    scheduler = hass.data[DOMAIN]
    result = await scheduler.save_upcoming_preferences(connection.user.id, msg["preferences"])
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/upcoming/subscribe"})
def ws_upcoming_subscribe(hass, connection, msg):
    scheduler = hass.data[DOMAIN]
    unsubscribe = scheduler.subscribe(lambda data: connection.send_event(
        msg["id"], scheduler.upcoming_snapshot(data)))
    connection.subscriptions[msg["id"]] = unsubscribe
    connection.send_result(msg["id"])
    connection.send_event(msg["id"], scheduler.upcoming_snapshot(scheduler.snapshot()))


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/approve",
    vol.Required("jobs"): vol.All([APPROVAL], vol.Length(min=1, max=MAX_ACTIVE)),
})
@websocket_api.require_admin
@websocket_api.async_response
@handle_scheduler_errors
async def ws_approve(hass, connection, msg):
    scheduler = hass.data[DOMAIN]
    ids = await scheduler.approve(msg["jobs"])
    notices = [scheduler.repeats[job_id].get("first_run_notice") for job_id in ids if job_id in scheduler.repeats]
    connection.send_result(msg["id"], {"ids": ids, "notices": [notice for notice in notices if notice]})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/cancel", vol.Required("job_id"): str})
@websocket_api.require_admin
@websocket_api.async_response
@handle_scheduler_errors
async def ws_cancel(hass, connection, msg):
    await hass.data[DOMAIN].cancel(msg["job_id"])
    connection.send_result(msg["id"])


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/cancel_repeat", vol.Required("job_id"): str})
@websocket_api.require_admin
@websocket_api.async_response
@handle_scheduler_errors
async def ws_cancel_repeat(hass, connection, msg):
    await hass.data[DOMAIN].cancel_repeat(msg["job_id"])
    connection.send_result(msg["id"])


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/retry_stop", vol.Required("job_id"): str})
@websocket_api.require_admin
@websocket_api.async_response
@handle_scheduler_errors
async def ws_retry_stop(hass, connection, msg):
    await hass.data[DOMAIN].retry_stop(msg["job_id"])
    connection.send_result(msg["id"])


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/unskip", vol.Required("job_id"): str})
@websocket_api.require_admin
@websocket_api.async_response
@handle_scheduler_errors
async def ws_unskip(hass, connection, msg):
    await hass.data[DOMAIN].unskip(msg["job_id"])
    connection.send_result(msg["id"])


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/clear_cancelled"})
@websocket_api.require_admin
@websocket_api.async_response
@handle_scheduler_errors
async def ws_clear_cancelled(hass, connection, msg):
    count = await hass.data[DOMAIN].clear_history("cancelled")
    connection.send_result(msg["id"], {"count": count})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/clear_skipped"})
@websocket_api.require_admin
@websocket_api.async_response
@handle_scheduler_errors
async def ws_clear_skipped(hass, connection, msg):
    count = await hass.data[DOMAIN].clear_history("skipped")
    connection.send_result(msg["id"], {"count": count})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/clear_completed"})
@websocket_api.require_admin
@websocket_api.async_response
@handle_scheduler_errors
async def ws_clear_completed(hass, connection, msg):
    count = await hass.data[DOMAIN].clear_history("completed")
    connection.send_result(msg["id"], {"count": count})


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/edit",
    vol.Required("job"): APPROVAL,
    vol.Optional("review"): str,
})
@websocket_api.require_admin
@websocket_api.async_response
@handle_scheduler_errors
async def ws_edit(hass, connection, msg):
    await hass.data[DOMAIN].edit(msg["job"], msg.get("review"))
    connection.send_result(msg["id"])


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/edit_preview",
    vol.Required("job"): APPROVAL,
})
@websocket_api.require_admin
@websocket_api.async_response
@handle_scheduler_errors
async def ws_edit_preview(hass, connection, msg):
    preview = await hass.data[DOMAIN].edit_preview(msg["job"])
    connection.send_result(msg["id"], preview)


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/edit_repeat",
    vol.Required("job"): APPROVAL,
    vol.Required("original"): APPROVAL,
})
@websocket_api.require_admin
@websocket_api.async_response
@handle_scheduler_errors
async def ws_edit_repeat(hass, connection, msg):
    await hass.data[DOMAIN].edit_repeat(msg["job"], msg["original"])
    connection.send_result(msg["id"])


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/save_favourite",
    vol.Required("name"): FAVOURITE_NAME,
    vol.Required("settings"): FAVOURITE_SETTINGS,
})
@websocket_api.require_admin
@websocket_api.async_response
@handle_scheduler_errors
async def ws_save_favourite(hass, connection, msg):
    favourite = await hass.data[DOMAIN].save_favourite(msg["name"], msg["settings"])
    connection.send_result(msg["id"], favourite)


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/update_favourite",
    vol.Required("favourite_id"): str,
    vol.Required("name"): FAVOURITE_NAME,
    vol.Required("settings"): FAVOURITE_SETTINGS,
})
@websocket_api.require_admin
@websocket_api.async_response
@handle_scheduler_errors
async def ws_update_favourite(hass, connection, msg):
    favourite = await hass.data[DOMAIN].save_favourite(
        msg["name"], msg["settings"], msg["favourite_id"])
    connection.send_result(msg["id"], favourite)


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/delete_favourite",
    vol.Required("favourite_id"): str,
})
@websocket_api.require_admin
@websocket_api.async_response
@handle_scheduler_errors
async def ws_delete_favourite(hass, connection, msg):
    await hass.data[DOMAIN].delete_favourite(msg["favourite_id"])
    connection.send_result(msg["id"])


class Scheduler:
    def __init__(self, hass, config):
        self.hass = hass
        self.config = config
        self.store = Store(hass, 1, "em_deferred_workloads", atomic_writes=True)
        self.favourite_store = Store(hass, 1, "em_flexible_load_favourites", atomic_writes=True)
        self.favourites = {}
        self.favourite_lock = asyncio.Lock()
        self.upcoming_store = Store(hass, 1, "em_upcoming_loads_preferences", atomic_writes=True)
        self.upcoming_lock = asyncio.Lock()
        self.jobs = {}
        self.repeats = {}
        self.repeat_predictions = {}
        self.prediction_worker = None
        self.prediction_request = 0
        self.listeners = set()
        self.lock = asyncio.Lock()
        self.wake = asyncio.Event()
        self.timer = None
        self.worker = None
        self.start_inflight = {}

    async def get_upcoming_preferences(self, user_id):
        async with self.upcoming_lock:
            data = await self.upcoming_store.async_load() or {}
            return upcoming_preferences(data.get("users", {}).get(user_id))

    async def save_upcoming_preferences(self, user_id, raw):
        async with self.upcoming_lock:
            data = await self.upcoming_store.async_load() or {}
            users = dict(data.get("users", {}))
            current = upcoming_preferences(users.get(user_id))
            current.update({key: value for key, value in raw.items() if key in UPCOMING_DEFAULTS})
            result = upcoming_preferences(current)
            users[user_id] = result
            saved = {"users": users}
            await self.upcoming_store.async_save(saved)
            if await self.upcoming_store.async_load() != saved:
                raise SchedulerStorageError("Could not verify the saved display preferences.")
            return result

    @staticmethod
    def upcoming_snapshot(data):
        job_fields = ("id", "name", "status", "start", "actual_start", "stop_at", "duration",
                      "power", "source", "policy", "note", "source_warning", "repeat_id",
                      "run_date", "deadline", "indicative", "start_failed", "cancel_requested")
        repeat_fields = ("name", "power", "source", "policy", "duration")
        return {
            "jobs": [{key: job.get(key) for key in job_fields} for job in data["jobs"]
                     if job["status"] in ACTIVE],
            "repeats": [dict(id=entry["id"], next_run=entry.get("next_run"),
                             **{key: entry["approval"].get(key) for key in repeat_fields})
                        for entry in data["repeats"]],
        }

    async def restore(self):
        favourite_data = await self.favourite_store.async_load()
        if favourite_data:
            self.favourites = {entry["id"]: entry for entry in favourite_data.get("favourites", [])}
        saved = await self.store.async_load()
        if saved:
            self.jobs = {job["id"]: job for job in saved["jobs"]}
            self.repeats = {entry["id"]: entry for entry in saved.get("repeats", [])}
        jobs = deepcopy(self.jobs)
        for job in jobs.values():
            if job["status"] == "starting":
                if job["stop_automation"]:
                    job.update(status="running", note="Start was interrupted. Stop remains scheduled.")
                else:
                    job.update(status="failed", note="Start was interrupted. Check the appliance before scheduling it again.")
            if job["status"] == "stopping":
                job.update(status="running", stop_at=time(), note="Retrying the stop after Home Assistant restarted.")
        await self.commit(jobs)

    @callback
    def start(self, _event):
        entities = list({self.config["entity"], self.config["battery_capacity_entity"]})
        unsubscribe = async_track_state_change_event(self.hass, entities, self.request_tick)

        @callback
        def shutdown(_event):
            unsubscribe()
            if self.timer:
                self.timer()
            self.worker.cancel()
            if self.prediction_worker:
                self.prediction_worker.cancel()

        self.hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STOP, shutdown)
        self.worker = self.hass.async_create_background_task(self.run(), DOMAIN)
        self.wake.set()

    @callback
    def request_tick(self, _event=None):
        self.wake.set()

    def subscribe(self, listener):
        self.listeners.add(listener)
        return lambda: self.listeners.discard(listener)

    def snapshot(self):
        now = time()
        jobs = sorted(self.jobs.values(), key=lambda job: job["created"], reverse=True)
        return {
            "jobs": [dict(job, unskip_until=self.unskip_until(job, self.repeats, now)) for job in jobs],
            "automation_exclusions": AUTOMATION_EXCLUSIONS,
            "supports_edit": True,
            "supports_edit_preview": True,
            "supports_edit_repeat": True,
            "supports_clear_completed": True,
            "supports_clear_skipped": True,
            "supports_cancel_running": True,
            "supports_forecast_repeats": True,
            "supports_repeat_predictions": True,
            "supports_future_day_search": True,
            "supports_72h_forecast": True,
            "supports_favourites": True,
            "supports_must_run_fallback": True,
            "supports_not_before": True,
            "supports_daily_not_before": True,
            "supports_daily_operating_windows": True,
            "supports_must_run_today": True,
            "max_favourites": MAX_FAVOURITES,
            "favourites": deepcopy(sorted(self.favourites.values(),
                                         key=lambda entry: (entry["name"].casefold(), entry["id"]))),
            "repeats": [dict(entry, next_run=self.repeat_predictions.get(entry["id"]))
                        for entry in sorted(self.repeats.values(), key=lambda entry: entry["created"], reverse=True)],
            "config": self.config,
        }

    async def commit(self, jobs, repeats=None):
        repeats = self.repeats if repeats is None else repeats
        if jobs == self.jobs and repeats == self.repeats:
            return
        now = time()
        finished = sorted((job for job in jobs.values() if job["status"] not in ACTIVE
                           and self.unskip_until(job, repeats, now) is None),
                          key=lambda job: job["created"], reverse=True)
        for job in finished[HISTORY:]:
            del jobs[job["id"]]
        saved = {"jobs": list(jobs.values()), "repeats": list(repeats.values())}
        await self.store.async_save(saved)

        if await self.store.async_load() != saved:
            raise SchedulerStorageError("Could not verify the saved load schedule. Please try again.")
        self.jobs = jobs
        self.repeats = repeats
        self.publish_snapshot()

    def publish_snapshot(self):
        data = self.snapshot()
        for listener in tuple(self.listeners):
            try:
                listener(data)
            except Exception:
                LOGGER.exception("Could not publish the updated load schedule")

    @staticmethod
    def validate_favourite(name, settings):
        name = name.strip()
        settings = deepcopy(settings)
        settings["name"] = settings["name"].strip()
        if not name or not settings["name"]:
            raise SchedulerValidationError("Enter a favourite name and a workload name.")
        if (isinstance(settings["power"], bool) or not isfinite(settings["power"])
                or type(settings["minutes"]) is not int):
            raise SchedulerValidationError("Enter a valid power and whole-minute duration.")
        finish = read_clock(settings["deadline"]) if settings["deadline"] else None
        if settings["deadline"] and finish is None:
            raise SchedulerValidationError("Choose a valid finish-by time.")
        before = settings.get("not_before", "")
        if before and read_clock(before) is None:
            raise SchedulerValidationError("Choose a valid not-before time.")
        if settings["deadline"] and window_minutes(before, settings["deadline"]) < settings["minutes"]:
            raise SchedulerValidationError("The permitted operating window is shorter than the workload duration.")
        if before and not settings["deadline"] and 1440 - read_clock(before) < settings["minutes"]:
            raise SchedulerValidationError("The workload cannot finish before midnight; choose a finish-by time.")
        days = settings["weekdays"]
        if len(set(days)) != len(days) or any(type(day) is not int or not 0 <= day <= 6 for day in days):
            raise SchedulerValidationError("Choose distinct weekdays.")
        enabled = settings["enabled"]
        repeated = settings["cadence"] == "repeated"
        searching = settings["policy"] == "search"
        if searching and (settings["timing"] != "flexible" or repeated or not enabled):
            raise SchedulerValidationError("Future-day search requires a flexible, one-off scheduled load.")
        if enabled and (repeated or searching):
            if finish is None or window_minutes(before, settings["deadline"]) < settings["minutes"]:
                raise SchedulerValidationError("Choose a daily finish time that leaves enough time to run.")
            if repeated and not days:
                raise SchedulerValidationError("Select at least one weekday.")
        if enabled and settings["timing"] == "flexible" and settings["policy"] == "must" and finish is None and not before:
            raise SchedulerValidationError("Choose a finish time for Must run.")
        for field in ("start_automation", "stop_automation"):
            entity = settings[field]
            if entity and (len(entity) > 255 or not re.fullmatch(r"automation\.[a-z0-9_]+", entity)):
                raise SchedulerValidationError("Choose a valid automation entity.")
        if enabled and not settings["start_automation"]:
            raise SchedulerValidationError("Choose a start automation.")
        if settings["stop_automation"] and settings["stop_automation"] == settings["start_automation"]:
            raise SchedulerValidationError("Choose a different stop automation.")
        return name, settings

    async def commit_favourites(self, favourites):
        saved = {"favourites": list(favourites.values())}
        await self.favourite_store.async_save(saved)
        if await self.favourite_store.async_load() != saved:
            raise SchedulerStorageError("Could not verify the saved favourites. Please try again.")
        self.favourites = favourites
        self.publish_snapshot()

    async def save_favourite(self, name, settings, favourite_id=None):
        name, settings = self.validate_favourite(name, settings)
        async with self.favourite_lock:
            favourites = dict(self.favourites)
            if favourite_id is None:
                if len(favourites) >= MAX_FAVOURITES:
                    raise SchedulerValidationError(f"At most {MAX_FAVOURITES} favourites can be saved.")
                favourite_id = str(uuid4())
            elif favourite_id not in favourites:
                raise SchedulerValidationError("This favourite no longer exists.")
            entry = {"id": favourite_id, "name": name, "settings": settings}
            favourites[favourite_id] = entry
            await self.commit_favourites(favourites)
            return deepcopy(entry)

    async def delete_favourite(self, favourite_id):
        async with self.favourite_lock:
            if favourite_id not in self.favourites:
                raise SchedulerValidationError("This favourite no longer exists.")
            favourites = dict(self.favourites)
            del favourites[favourite_id]
            await self.commit_favourites(favourites)

    def automation_available(self, entity):
        state = self.hass.states.get(entity) if re.fullmatch(r"automation\.[a-z0-9_]+", entity) else None
        return state is not None and state.state in ("on", "off")

    def automation_selectable(self, entity):
        if not self.automation_available(entity):
            return False
        state = self.hass.states.get(entity)
        return state.state == "on" and not excluded(
            entity, state.attributes.get("friendly_name") or ""
        )

    async def approve(self, requested):
        async with self.lock:
            now = time()
            jobs = deepcopy(self.jobs)
            repeats = deepcopy(self.repeats)
            active_count = len(repeats) + sum(job["status"] in ACTIVE and job.get("repeat_id") not in repeats
                                              for job in jobs.values())
            ids = []
            proposed = []
            reserved = self.approved_windows(self.jobs)
            for item in requested:
                name = item["name"]
                try:
                    if str(UUID(item["id"])) != item["id"] or item["id"] in ids:
                        raise ValueError
                except ValueError:
                    raise SchedulerValidationError("Invalid or duplicate load ID.") from None
                ids.append(item["id"])
                existing = jobs.get(item["id"]) or repeats.get(item["id"])
                if existing is not None:
                    if existing["approval"] == item:
                        continue
                    raise SchedulerValidationError("This approval ID is already in use.")
                if active_count >= MAX_ACTIVE:
                    raise SchedulerValidationError(f"At most {MAX_ACTIVE} loads can be active.")
                self.validate_load(item)
                if "repeat" in item:
                    self.add_repeat(repeats, item, now)
                    active_count += 1
                    continue

                job = self.build_pending_run(item, jobs, now, now)
                jobs[item["id"]] = job
                if item.get("start") is not None or (must_run(job) and job["start"] is not None):
                    proposed.append(dict(job, end=job["start"] + job["duration"]))
                elif job["start"] is not None:
                    reserved.append(self.reservation(job))
                active_count += 1
            if proposed:
                earliest = min(ceil(now / 60) * 60, min(job["start"] for job in proposed))
                intervals, capacity = self.forecast(earliest, now)
                args = capacity, self.config["battery_charge_efficiency"], self.config["battery_discharge_efficiency"]
                if not intervals:
                    raise SchedulerValidationError("Wait for an up-to-date forecast before saving the suggested schedule.")
                if any(not must_run(job) and not covers_window(intervals, job["start"], job["end"])
                       for job in proposed):
                    raise SchedulerValidationError("The forecast or approved runs no longer support this schedule. Review the suggested times.")
                result = await self.hass.async_add_executor_job(
                    replay, intervals, [*reserved, *proposed], *args, None, True,
                )
                if result is None:
                    raise SchedulerValidationError("The forecast or approved runs no longer support this schedule. Review the suggested times.")
                for job in proposed:
                    jobs[job["id"]]["indicative"] = indicative_window(intervals, job["start"], job["end"])
                    if must_run(job):
                        jobs[job["id"]]["source_warning"] = (
                            preference_warning(job, result["mixes"][job["id"]])
                            if covers_window(intervals, job["start"], job["end"]) else UNVERIFIED_WARNING
                        )
            self.create_daily_runs(jobs, repeats, now)
            await self.commit(jobs, repeats)
            self.wake.set()
            return ids

    def validate_load(self, item):
        name = item["name"]
        search = item.get("search")
        if item["policy"] == "search":
            if search is None or item["timing"] != "flexible" or "repeat" in item:
                raise SchedulerValidationError("Future-day search requires a flexible, one-off load.")
            length = window_minutes(search.get("not_before"), search["finish_by"])
            if length is None or length * 60 < item["duration"]:
                raise SchedulerValidationError("Choose a daily finish time that leaves enough time to run.")
            if item.get("start") is not None or "deadline" in item or "earliest" in item or "not_before" in item:
                raise SchedulerValidationError("A future-day search uses a daily finish time.")
        elif search is not None:
            raise SchedulerValidationError("Choose Keep looking on future days to set a search period.")
        if item.get("daily_not_before") and ("repeat" in item or search is not None or item["policy"] == "search"):
            raise SchedulerValidationError("Daily operating windows are only for once-off runs.")
        if "daily_finish_by" in item and not item.get("daily_not_before"):
            raise SchedulerValidationError("Choose a valid daily operating window.")
        if item["duration"] % 60:
            raise SchedulerValidationError(f"{name} needs a whole-minute duration.")
        if not self.automation_selectable(item["start_automation"]):
            raise SchedulerValidationError(f"Choose an available start automation for {name}.")
        stop = item["stop_automation"]
        if stop and (stop == item["start_automation"] or not self.automation_selectable(stop)):
            raise SchedulerValidationError(f"Choose a different available stop automation for {name}.")

    def must_run_window(self, job, anchor):
        zone = self.schedule_zone()
        today = datetime.fromtimestamp(anchor, zone).date()
        before = job.get("not_before") or "00:00"
        finish = job.get("daily_finish_by")
        overnight = bool(finish and read_clock(finish) < read_clock(before))
        for day in ([today - timedelta(days=1), today] if overnight else [today]):
            opening = local_timestamp(day, before, zone)
            closing = local_timestamp(day + timedelta(days=int(overnight or not finish)), finish or "00:00", zone)
            if opening is not None and closing is not None and closing - max(anchor, opening) >= job["duration"]:
                return int(opening), int(closing)
        return None

    def validate_deadline(self, item, now):
        deadline = item.get("deadline")
        earliest = item.get("earliest")
        before = item.get("not_before")
        if item.get("daily_not_before"):
            finish = item.get("daily_finish_by")
            if ((not (before or finish) and not (must_run(item) and item["timing"] == "fixed")) or (before and read_clock(before) is None)
                    or (finish and read_clock(finish) is None) or earliest is not None or deadline is None
                    or not now < deadline <= now + MAX_FORECAST_SECONDS
                    or not self.daily_not_before_windows(item, now)):
                raise SchedulerValidationError("No permitted operating window can fit this workload. Adjust the duration or times.")
            if must_run(item):
                window = self.must_run_window(item, now)
                if window is None or deadline > window[1]:
                    raise SchedulerValidationError("Must run needs enough time to finish in today's operating window.")
        elif before is not None or earliest is not None:
            if (not before or read_clock(before) is None or type(earliest) is not int
                    or deadline is None or not now - 90000 <= earliest <= now + MAX_FORECAST_SECONDS
                    or earliest % 60 or deadline - earliest > 90000
                    or datetime.fromtimestamp(earliest, self.schedule_zone()).strftime("%H:%M") != before
                    or deadline - max(now, earliest) < item["duration"]):
                raise SchedulerValidationError("The permitted operating window is invalid or too short for this workload.")
        if deadline is None or not now < deadline <= now + MAX_FORECAST_SECONDS or deadline - item["duration"] <= now:
            raise SchedulerValidationError(f"{item['name']} needs a future finish time with enough time to run.")

    def daily_not_before_windows(self, job, now):
        zone = self.schedule_zone()
        day = datetime.fromtimestamp(now, zone).date()
        deadline = job["deadline"]
        windows = []
        before = job.get("not_before") or "00:00"
        finish = job.get("daily_finish_by")
        overnight = not finish or read_clock(finish) < read_clock(before)
        for offset in range(-1 if finish and overnight else 0, 5):
            current = day + timedelta(days=offset)
            opening = local_timestamp(current, before, zone)
            end = local_timestamp(current + timedelta(days=int(overnight)), finish or "00:00", zone)
            if opening is None or end is None:
                continue
            if opening >= deadline:
                break
            closing = min(end, deadline)
            if closing - max(now, opening) >= job["duration"]:
                windows.append((int(opening), int(closing)))
        return windows

    def daily_window_allows(self, job, start, grace=0):
        return not job.get("daily_not_before") or any(
            opening <= start and start + job["duration"] <= closing + grace
            for opening, closing in self.daily_not_before_windows(job, start - grace))

    def latest_start(self, job, now, grace=0):
        if job.get("daily_not_before"):
            windows = self.daily_not_before_windows(job, now - grace)
            return windows[-1][1] - job["duration"] if windows else None
        return job["deadline"] - job["duration"]

    def search_windows(self, job, now, horizon=None):
        zone = self.schedule_zone()
        today = datetime.fromtimestamp(now, zone).date()
        rule = job["search"]
        overnight = bool(rule.get("not_before")) and read_clock(rule["finish_by"]) < read_clock(rule["not_before"])
        day = today - timedelta(days=1) if overnight else today
        last_day = None
        if job.get("search_from"):
            first_day = date.fromisoformat(job["search_from"])
            day = max(day, first_day)
            days = job["search"]["days"]
            if days is not None:
                last_day = first_day + timedelta(days=days - 1)
        while last_day is None or day <= last_day:
            if horizon is not None and datetime.combine(day, clock_time.min, tzinfo=zone).timestamp() >= horizon:
                break
            earliest, deadline = daily_window(day, rule, zone)
            if earliest is not None and deadline is not None and deadline - job["duration"] >= max(now, earliest):
                if horizon is None or min(deadline, horizon) - max(now, earliest) >= job["duration"]:
                    yield day.isoformat(), int(earliest), int(deadline)
            day += timedelta(days=1)

    def search_window(self, job, now):
        return next(self.search_windows(job, now), None)

    def search_candidate(self, job, now, intervals):
        if job.get("daily_not_before"):
            windows = self.daily_not_before_windows(job, now)
            return dict(job, search_windows=windows)
        if job["policy"] != "search" or not intervals:
            return job
        windows = [(opening, closing) for _, opening, closing in
                   self.search_windows(job, now, intervals[-1]["end"])]
        if not windows:
            return dict(job, search_windows=[])
        return dict(job, earliest=windows[0][0], deadline=windows[-1][1], search_windows=windows)

    def prepare_search(self, item, now, original=None):
        search_from = original.get("search_from") if original else None
        job = dict(item, search_from=search_from)
        window = self.search_window(job, now)
        if window is None:
            raise SchedulerValidationError("The search period has ended. Choose a longer search period.")
        day, earliest, deadline = window
        return dict(job, search_from=search_from or day, earliest=earliest, deadline=deadline)

    def build_pending_run(self, item, jobs, now, created, original=None):
        approval = dict(item)
        if item["policy"] == "search":
            item = self.prepare_search(item, now, original)
        else:
            self.validate_deadline(item, now)
        name = item["name"]
        start, deadline, duration = item.get("start"), item["deadline"], item["duration"]
        if start is None and item["timing"] != "flexible":
            raise SchedulerValidationError(f"{name} needs a suggested start time.")
        if start is not None and (start <= now or start < item.get("earliest", start) or start + duration > deadline):
            raise SchedulerValidationError(f"The suggested start for {name} has expired. Review the refreshed times.")
        if start is None and item["policy"] == "must":
            start = self.latest_start(item, now)
        if start is not None and not self.daily_window_allows(item, start):
            raise SchedulerValidationError("The suggested start is outside the permitted operating window.")
        if start is not None:
            window = dict(item, start=start, end=start + duration)
            if overlaps(window, self.approved_windows(jobs)):
                raise SchedulerValidationError(f"{name} overlaps another approved run using the same automation.")
        return dict(
            item, approval=approval, created=created, start=start, stop_at=None,
            actual_start=None, status="scheduled" if item.get("start") is not None else "delayed",
            note="", start_failed=False, indicative=False,
            **({"must_run_anchor": now} if must_run(item) and item.get("daily_not_before") else {}),
        )

    def validate_edit(self, item, now):
        original = self.jobs.get(item["id"])
        if original is None or original["status"] not in PENDING:
            raise SchedulerValidationError("Only a scheduled or delayed run can be edited.")
        if "repeat" in item:
            raise SchedulerValidationError("Edit changes one run at a time.")
        self.validate_load(item)
        if item["policy"] == "search":
            if original.get("repeat_id"):
                raise SchedulerValidationError("Future-day search requires a flexible, one-off load.")
            return original
        self.validate_deadline(item, now)
        zone = self.schedule_zone()
        run_date = datetime.fromtimestamp(original["deadline"], zone).date()
        if not (must_run(item) and item.get("daily_not_before") and not original.get("repeat_id")) and datetime.fromtimestamp(item["deadline"], zone).date() != run_date:
            raise SchedulerValidationError("The edited finish time must be on the original finish date.")
        if original.get("repeat_id") and item.get("daily_not_before"):
            raise SchedulerValidationError("Choose a finish time for this repeated run.")
        if original.get("repeat_id") and item.get("not_before") and datetime.fromtimestamp(
                item["earliest"], zone).date().isoformat() != original["run_date"]:
            raise SchedulerValidationError("The edited opening time must be on the original occurrence day.")
        if original.get("repeat_id") and now >= original["deadline"]:
            raise SchedulerValidationError("The edited occurrence must fit on its original day.")
        return original

    def edit_forecast(self, item, now):
        intervals, capacity = self.forecast(ceil((now + 1) / 60) * 60, now)
        reserved = self.approved_windows(self.jobs, item["id"])
        args = capacity, self.config["battery_charge_efficiency"], self.config["battery_discharge_efficiency"]
        return intervals, reserved, args

    async def find_edit_start(self, item, intervals, reserved, args):
        starts = await self.hass.async_add_executor_job(
            recommend, intervals, [item], reserved, *args,
        ) if intervals else {}
        start = starts.get(item["id"])
        return ceil(start) if start is not None else None

    async def estimate_edit_schedule(self, job, intervals, reserved, args, *, saved=False):
        fixed_start = job["approval"]["start"] if saved and job["timing"] == "fixed" else None
        start = fixed_start
        if start is None:
            candidate = self.search_candidate(job, time(), intervals)
            start = await self.find_edit_start(candidate, intervals, reserved, args)
        if start is None and saved and must_run(job) and not intervals:
            start = job.get("start")
            if start is None:
                start = self.latest_start(job, time())
        if start is not None and not self.daily_window_allows(job, start):
            start = None

        end = None if start is None else start + job["duration"]
        impact = None
        warning = ""
        outcome = "searching" if job["policy"] == "search" else "no_window" if intervals else "no_forecast"
        if start is None and must_run(job) and intervals:
            outcome, warning = "blocked", BLOCKED_WARNING
        if start is not None:
            window = dict(job, start=start, end=end)
            if overlaps(window, reserved):
                outcome = "conflict"
            elif must_run(job):
                assessment = await self.hass.async_add_executor_job(
                    assess_must_window, intervals, window, reserved, *args,
                )
                warning = assessment["warning"]
                if assessment["blocked"]:
                    outcome = "blocked"
                elif not assessment["verified"]:
                    outcome = "must_unverified"
                else:
                    impact = await self.hass.async_add_executor_job(edit_impact, intervals, window, reserved, *args)
                    outcome = "must_override" if warning else "fixed" if fixed_start is not None else "forecast"
            else:
                impact = await self.hass.async_add_executor_job(
                    edit_impact, intervals, window, reserved, *args,
                ) if intervals else None
                outcome = "forecast" if fixed_start is None else "fixed" if impact is not None else "fixed_at_risk"

        return dict(start=start, end=end, deadline=job["deadline"], not_before=job.get("not_before") or (job.get("search") or {}).get("not_before"), power=job["power"],
                    duration=job["duration"], source=job["source"], timing=job["timing"],
                    policy=job["policy"], search=job.get("search"), daily_not_before=bool(job.get("daily_not_before")), daily_finish_by=job.get("daily_finish_by"), outcome=outcome, impact=impact,
                    warning=warning, indicative=start is not None and indicative_window(intervals, start, end))

    async def make_edit_preview(self, item, original, now):
        intervals, reserved, args = self.edit_forecast(item, now)
        changed = any(item.get(key) != original.get(key) for key in (
            "name", "power", "duration", "source", "timing", "policy", "search",
            "start_automation", "stop_automation", "not_before", "daily_not_before", "daily_finish_by",
        )) or (item["policy"] != "search" and item["deadline"] != original["deadline"])
        current = await self.estimate_edit_schedule(original, intervals, reserved, args, saved=True)
        draft = self.prepare_search(item, now, original) if changed and item["policy"] == "search" else item
        proposed = await self.estimate_edit_schedule(draft, intervals, reserved, args) if changed else current

        message = ""
        if proposed["outcome"] == "conflict":
            message = "That time overlaps another scheduled load using the same automation."
        elif proposed["outcome"] == "blocked":
            message = "Change the power, duration or finish time to respect the power limits and other scheduled loads."
        elif not intervals:
            message = "An up-to-date energy forecast is needed to estimate the impact."
        elif proposed["start"] is None and item["timing"] == "fixed":
            message = "Fixed needs a start time that fits the selected power source before the finish time."
        elif proposed["outcome"] == "searching":
            message = "No suitable time yet. The scheduler will keep looking within the search period."
        elif proposed["start"] is None:
            message = "No time in the forecast fits these settings. The load may be skipped."

        can_save = (changed and proposed["outcome"] not in ("conflict", "blocked")
                    and (not must_run(item) or (bool(intervals) and proposed["start"] is not None))
                    and (item["timing"] != "fixed" or proposed["start"] is not None))
        preview = dict(current=current, proposed=proposed, message=message, changed=changed, can_save=can_save)
        preview["review"] = sha256(json.dumps([item, preview], sort_keys=True).encode()).hexdigest()
        return preview

    async def edit_preview(self, item):
        async with self.lock:
            now = time()
            original = self.validate_edit(item, now)
            return await self.make_edit_preview(item, original, now)

    async def edit(self, item, review=None):
        async with self.lock:
            now = time()
            original = self.validate_edit(item, now)
            planned_start = None
            warning = ""
            if review is not None:
                preview = await self.make_edit_preview(item, original, now)
                if preview["review"] != review:
                    raise SchedulerValidationError("The forecast or schedule changed. Review the updated impact before saving.")
                if not preview["can_save"]:
                    raise SchedulerValidationError(preview["message"] or "No changes to save.")
                planned_start = preview["proposed"]["start"]
                warning = preview["proposed"]["warning"]
            elif item["timing"] == "fixed" or must_run(item):
                intervals, reserved, args = self.edit_forecast(item, now)
                if not intervals:
                    raise SchedulerValidationError("Wait for an up-to-date forecast before saving this run.")
                estimate = await self.estimate_edit_schedule(item, intervals, reserved, args)
                planned_start = estimate["start"]
                warning = estimate["warning"]
                if planned_start is None or estimate["outcome"] in ("blocked", "conflict"):
                    raise SchedulerValidationError(warning or "No available window fits before the finish time with these settings.")

            jobs = deepcopy(self.jobs)
            del jobs[item["id"]]
            item = dict(item, start=planned_start if item["timing"] == "fixed" or must_run(item) else None)
            replacement = self.build_pending_run(item, jobs, time(), original["created"], original)
            if must_run(item):
                replacement["source_warning"] = warning
            if original.get("repeat_id"):
                replacement.update(repeat_id=original["repeat_id"], run_date=original["run_date"])
            jobs[item["id"]] = replacement
            await self.commit(jobs)
            self.wake.set()

    async def cancel(self, job_id):
        stop = False
        async with self.lock:
            jobs = deepcopy(self.jobs)
            job = jobs.get(job_id)
            if job is None or (job["status"] not in PENDING and job["status"] != "running"):
                raise SchedulerValidationError("Only a pending or running load can be cancelled.")
            if job["status"] == "running":
                job.update(cancel_requested=True, stop_at=time())
                if job["stop_automation"]:
                    job.update(status="stopping", note="Cancellation requested. Running the end automation.")
                    stop = True
                else:
                    job.update(status="cancelled", note="Run cancelled manually. No end automation is configured. Home Assistant cannot stop this load automatically; stop it manually.")
            elif job.get("repeat_id"):
                job.update(status="skipped", note=MANUAL_SKIP)
            else:
                job.update(status="cancelled", note="")
            await self.commit(jobs)
            if stop:
                self.dispatch(job_id, "stop")
            self.wake.set()

    def unskip_until(self, job, repeats, now):
        if (job["status"] != "skipped" or job["note"] != MANUAL_SKIP
                or job.get("repeat_id") not in repeats):
            return None
        if now >= job["deadline"]:
            return None
        locked = job["approval"]["start"] if job["timing"] == "fixed" else None
        latest = locked if locked is not None else job["deadline"] - job["duration"]
        return latest if now < latest else None

    async def unskip(self, job_id):
        async with self.lock:
            job = self.jobs.get(job_id)
            if job is None or self.unskip_until(job, self.repeats, time()) is None:
                raise SchedulerValidationError("This run can no longer be restored for today.")
            jobs = deepcopy(self.jobs)
            if job["timing"] == "fixed" and job["approval"]["start"] is not None:
                jobs[job_id].update(status="scheduled", start=job["approval"]["start"], note="")
            else:
                jobs[job_id].update(status="delayed", start=None, note="Waiting for a suitable window.")
            await self.commit(jobs)
            self.wake.set()

    async def clear_history(self, status):
        async with self.lock:
            now = time()
            jobs = {job_id: job for job_id, job in self.jobs.items()
                    if job["status"] != status or (status == "skipped"
                        and self.unskip_until(job, self.repeats, now) is not None)}
            removed = len(self.jobs) - len(jobs)
            await self.commit(jobs)
            return removed

    async def edit_repeat(self, item, original):
        """Update a recurring rule without changing any materialized occurrence."""
        async with self.lock:
            entry = self.repeats.get(item["id"])
            if entry is None:
                raise SchedulerValidationError("This repeated schedule is no longer active.")
            if entry["approval"] != original:
                raise SchedulerValidationError("This repeated schedule changed. Cancel the edit and open it again.")
            if "repeat" not in item or any(key in item for key in (
                    "search", "start", "deadline", "earliest", "not_before", "daily_not_before", "daily_finish_by")):
                raise SchedulerValidationError("Choose a valid repeated schedule.")
            self.validate_load(item)
            now = time()

            validated = {}
            self.add_repeat(validated, item, now)
            if item == entry["approval"]:
                return
            today = datetime.fromtimestamp(now, self.schedule_zone()).date().isoformat()
            repeats = deepcopy(self.repeats)
            replacement = repeats[item["id"]]
            replacement["approval"] = deepcopy(item)

            replacement["last_date"] = max(today, entry.get("last_date") or today)
            replacement.pop("first_run_notice", None)
            replacement.pop("first_run_date", None)
            await self.commit(deepcopy(self.jobs), repeats)

            self.repeat_predictions.pop(item["id"], None)
            self.publish_snapshot()
            self.request_repeat_predictions()
            self.wake.set()

    async def cancel_repeat(self, repeat_id):
        async with self.lock:
            if repeat_id not in self.repeats:
                raise SchedulerValidationError("This repeated schedule is no longer active.")
            repeats = dict(self.repeats)
            del repeats[repeat_id]
            jobs = deepcopy(self.jobs)
            for job in jobs.values():
                if job.get("repeat_id") == repeat_id and job["status"] in PENDING:
                    job.update(status="cancelled", note="Repeated schedule cancelled.")
            await self.commit(jobs, repeats)
            self.wake.set()

    def schedule_zone(self):
        return ZoneInfo(self.hass.config.time_zone)

    def add_repeat(self, repeats, item, now):
        repeat = item["repeat"]
        name = item["name"]
        days = repeat["days"]
        if not days or len(set(days)) != len(days) or any(type(day) is not int or not 0 <= day <= 6 for day in days):
            raise SchedulerValidationError(f"Choose distinct weekdays for {name}.")
        length = window_minutes(repeat.get("not_before"), repeat["finish_by"])
        if length is None or length * 60 < item["duration"]:
            raise SchedulerValidationError(f"{name} needs enough time to finish on each selected day.")
        zone = self.schedule_zone()
        today = datetime.fromtimestamp(now, zone).date()
        opening, closing = daily_window(today, repeat, zone)
        notice = ""
        if today.weekday() in days and opening is not None and closing is not None and closing - max(now, opening) < item["duration"]:
            next_day = next(today + timedelta(days=offset) for offset in range(1, 8)
                            if (today + timedelta(days=offset)).weekday() in days)
            when = "tomorrow" if next_day == today + timedelta(days=1) else next_day.strftime("%A %d %B")
            notice = f"{name}: Scheduled from {when} because there is not enough time to finish today."
        repeats[item["id"]] = dict(
            id=item["id"], approval=deepcopy(item), created=now,
            approved_on=today.isoformat(), last_date=None,
            **({"first_run_notice": notice, "first_run_date": next_day.isoformat()} if notice else {}),
        )

    def create_daily_runs(self, jobs, repeats, now):
        if not repeats:
            return None
        zone = self.schedule_zone()
        day = datetime.fromtimestamp(now, zone).date()
        day_key = day.isoformat()
        midnight = datetime.combine(day, clock_time.min, zone).timestamp()
        for entry in repeats.values():
            item = entry["approval"]
            rule = item["repeat"]
            if (day.weekday() not in rule["days"] or day_key < entry["approved_on"]
                    or (entry["last_date"] and entry["last_date"] >= day_key)):
                continue

            earliest, deadline = daily_window(day, rule, zone)
            duration = item["duration"]
            latest = deadline - duration if deadline is not None else None
            valid = latest is not None and earliest is not None and earliest <= latest
            entry["last_date"] = day_key

            if valid and day_key == entry["approved_on"] and latest < entry["created"]:
                continue

            child_id = str(uuid5(UUID(entry["id"]), day_key))
            note = "Waiting for a suitable window."
            status = "delayed"
            if not valid:
                status, note = ("failed" if must_run(item) else "skipped"), "Local clock change left no valid time for this run."
            elif now - latest > START_GRACE:
                status, note = ("failed" if must_run(item) else "skipped"), "Home Assistant missed today's latest start time."
            jobs[child_id] = dict(
                id=child_id, repeat_id=entry["id"], run_date=day_key,
                name=item["name"], power=item["power"], duration=duration, source=item["source"],
                timing=item["timing"], policy=item["policy"], start=None, deadline=deadline or midnight,
                start_automation=item["start_automation"], stop_automation=item["stop_automation"],
                **({"earliest": int(earliest), "not_before": rule["not_before"]} if valid and rule.get("not_before") else {}),
                approval={"start": None}, created=now, actual_start=None, stop_at=None,
                status=status, note=note, start_failed=False,
            )
        return datetime.combine(day + timedelta(days=1), clock_time.min, zone).timestamp()

    async def retry_stop(self, job_id):
        async with self.lock:
            jobs = deepcopy(self.jobs)
            if job_id not in jobs or jobs[job_id]["status"] != "stop_failed":
                raise SchedulerValidationError("This load has no failed stop to retry.")
            jobs[job_id].update(status="running", stop_at=time())
            await self.commit(jobs)
            self.wake.set()

    def forecast(self, earliest, now):
        state = self.hass.states.get(self.config["entity"])
        plan = state.attributes.get("energy_plan") if state and state.state not in ("unknown", "unavailable") else None
        capacity = self.config.get("battery_capacity_kwh")
        if capacity is None:
            entity = self.hass.states.get(self.config["battery_capacity_entity"])
            capacity = nonnegative(entity.state) if entity else None
        return read_forecast(plan, earliest, now, self.config["max_plan_age_minutes"] * 60, capacity)

    @staticmethod
    def reservation(job):
        start = job["actual_start"] if job["actual_start"] is not None else job["start"]
        end = job["stop_at"] if job["stop_at"] is not None else start + job["duration"]
        if job["status"] in ("stopping", "stop_failed") or (job["status"] == "running" and end <= time()):
            end = max(end, time() + 60)
        source = job["source"] if job["source"] == "priority" or must_run(job) else "grid"
        return dict(job, start=start, end=end, source=source, reserved=True)

    def approved_windows(self, jobs, excluded_id=None):
        return [self.reservation(job) for job in jobs.values()
                if job["id"] != excluded_id and job["status"] in ACTIVE and job["start"] is not None]

    async def run(self):
        while True:
            await self.wake.wait()
            self.wake.clear()
            if self.timer:
                self.timer()
                self.timer = None
            try:
                async with self.lock:
                    wake_at = await self.tick()
                    if wake_at is not None:
                        self.timer = async_track_point_in_utc_time(
                            self.hass, self.request_tick, datetime.fromtimestamp(wake_at, UTC))
            except Exception:
                LOGGER.exception("Could not process flexible loads. Retrying in 30 seconds")
                self.timer = async_track_point_in_utc_time(
                    self.hass, self.request_tick, datetime.fromtimestamp(time() + 30, UTC))

    async def tick(self):
        now = time()
        jobs = deepcopy(self.jobs)
        stops = []
        remaining = []
        for job in jobs.values():
            if job["status"] not in {"starting", "running"}:
                continue
            if job["stop_at"] > now:
                remaining.append(job["stop_at"])
            elif job["stop_automation"]:
                job.update(status="stopping")
                stops.append(job["id"])
            else:
                job.update(status="failed" if job["start_failed"] or job["status"] == "starting" else "completed",
                           note=job["note"] if job["start_failed"] else
                           "Estimated run time elapsed." if job["status"] == "running" else "Start did not confirm.")
        await self.commit(jobs)
        for job_id in stops:
            self.dispatch(job_id, "stop")

        jobs = deepcopy(self.jobs)
        if self.repeats:
            repeats = deepcopy(self.repeats)
            remaining.append(self.create_daily_runs(jobs, repeats, now))
            await self.commit(jobs, repeats)
            jobs = deepcopy(self.jobs)
        local_date = datetime.fromtimestamp(now, self.schedule_zone()).date().isoformat() if any(
            job.get("run_date") and job["status"] in PENDING for job in jobs.values()
        ) else None
        for job in jobs.values():
            if job["status"] in PENDING and job.get("run_date") and job["run_date"] < local_date and now >= job["deadline"]:
                job.update(status="failed" if must_run(job) else "skipped", note="The selected day has ended.")
        pending = [job for job in jobs.values() if job["status"] in PENDING]
        if pending:
            starts = []
            await self.plan_pending(jobs, pending, now, starts, remaining)
            await self.commit(jobs)
            for job_id in starts:
                self.dispatch(job_id, "start")
        else:
            await self.commit(jobs)
        self.request_repeat_predictions()
        return min(remaining, default=None)

    def request_repeat_predictions(self):
        self.prediction_request += 1
        if not self.repeats and not self.repeat_predictions and self.prediction_worker is None:
            return
        if self.prediction_worker is None:
            self.prediction_worker = self.hass.async_create_background_task(
                self.refresh_repeat_predictions(), f"{DOMAIN} repeat predictions")

    async def refresh_repeat_predictions(self):
        try:
            while True:
                request = self.prediction_request
                repeats, jobs = deepcopy(self.repeats), deepcopy(self.jobs)
                predictions = {}
                if repeats:
                    try:
                        now = time()
                        intervals, capacity = self.forecast(ceil(now / 60) * 60, now)
                        predictions = await self.hass.async_add_executor_job(
                            self.predict_repeats, repeats, jobs, intervals, capacity, now,
                        )
                    except Exception:
                        LOGGER.exception("Could not calculate future repeated load times")
                if request != self.prediction_request:
                    continue
                if repeats != self.repeats or jobs != self.jobs:
                    continue
                if predictions != self.repeat_predictions:
                    self.repeat_predictions = predictions
                    self.publish_snapshot()
                return
        finally:
            self.prediction_worker = None

    def predict_repeats(self, repeats, jobs, intervals, capacity, now):
        zone = self.schedule_zone()
        today = datetime.fromtimestamp(now, zone).date()
        horizon = min(intervals[-1]["end"], now + MAX_FORECAST_SECONDS) if intervals else now
        reserved = [window for window in self.approved_windows(jobs) if window["end"] > now]
        predictions = {}
        candidates_by_day = {}
        for entry in repeats.values():
            item = entry["approval"]
            rule = item["repeat"]
            first = max(today, date.fromisoformat(entry["approved_on"]))
            if entry.get("last_date"):
                first = max(first, date.fromisoformat(entry["last_date"]) + timedelta(days=1))
            if entry.get("first_run_date"):
                first = max(first, date.fromisoformat(entry["first_run_date"]))
            next_day = next(first + timedelta(days=offset) for offset in range(7)
                            if (first + timedelta(days=offset)).weekday() in rule["days"])
            prediction = dict(date=next_day.isoformat(), status="outside_forecast", start=None, end=None)
            predictions[entry["id"]] = prediction
            if not intervals:
                prediction["status"] = "no_forecast"
                continue
            last_day = datetime.fromtimestamp(horizon, zone).date()
            day = next_day
            while day <= last_day:
                if day.weekday() in rule["days"]:
                    opening, closing = daily_window(day, rule, zone)
                    if opening is None or closing is None or closing - opening < item["duration"]:
                        if day == next_day:
                            prediction["status"] = "invalid_window"
                    elif max(opening, now) + item["duration"] <= min(closing, horizon):
                        child_id = str(uuid5(UUID(entry["id"]), day.isoformat()))
                        candidate = dict(item, id=child_id, repeat_id=entry["id"],
                                         run_date=day.isoformat(), earliest=int(opening),
                                         deadline=int(min(closing, horizon)))
                        candidates_by_day.setdefault(day, []).append(candidate)
                        if day == next_day:
                            prediction["status"] = "waiting" if closing <= horizon else "partial_forecast"
                    elif day == next_day and opening < horizon:
                        prediction["status"] = "partial_forecast"
                day += timedelta(days=1)
        efficiencies = self.config["battery_charge_efficiency"], self.config["battery_discharge_efficiency"]
        for day, candidates in sorted(candidates_by_day.items()):
            plans = recommend(intervals, candidates, reserved, capacity, *efficiencies, True)
            for job in candidates:
                plan = plans.get(job["id"])
                if not plan:
                    if not must_run(job):
                        continue
                
                    latest = job["deadline"] - job["duration"]
                    earliest = max(now, job["earliest"])
                
                    fallback_starts = {latest, ceil(earliest / 60) * 60}
                
                    for other in reserved:
                        fallback_starts.update((
                            other["start"] - job["duration"],
                            other["end"],
                        ))
                
                    for fallback in sorted(fallback_starts, reverse=True):
                        if not earliest <= fallback <= latest:
                            continue
                
                        window = dict(
                            job,
                            start=fallback,
                            end=fallback + job["duration"],
                        )
                
                        if overlaps(window, reserved):
                            continue
                
                        assessment = assess_must_window(
                            intervals, window, reserved, capacity,
                            *efficiencies,
                        )
                
                        plan = {
                            "start": fallback,
                            "verified": False,
                            "indicative": True,
                            "warning": (
                                "Must run — the preferred energy source may not fully support this workload. "
                                "Additional battery or grid energy may be required."
                            ),
                        }
                        break
                
                    if not plan:
                        continue
                start = plan["start"]
                end = start + job["duration"]
                if not must_run(job) and (
                    not plan["verified"] or end > horizon
                ):
                    continue
                reserved.append(dict(job, start=start, end=end, reserved=True))
                prediction = predictions[job["repeat_id"]]
                if prediction["date"] == job["run_date"]:
                    prediction.update(
                        status="predicted" if plan["verified"] else "provisional",
                        start=start,
                        end=end,
                        indicative=True,
                        warning=plan.get("warning", ""),
                    )
        return predictions

    def dispatch(self, job_id, phase):
        if phase == "start":
            task = self.hass.async_create_background_task(self.trigger(job_id, phase), f"{DOMAIN} {phase} {job_id}")
            self.start_inflight[job_id] = task
            task.add_done_callback(lambda done: self.start_inflight.pop(job_id, None))
        else:
            self.hass.async_create_background_task(self.trigger(job_id, phase), f"{DOMAIN} {phase} {job_id}")

    async def plan_pending(self, jobs, pending, now, dispatch, remaining):
        for job in pending:
            if job["policy"] != "search":
                continue
            start = job["start"]
            search_now = start if start is not None and 0 <= now - start <= 10 else now
            window = self.search_window(job, search_now)
            if window is None:
                job.update(status="skipped", start=None, note="No suitable time was found before the search period ended.")
            else:
                _, earliest, deadline = window
                job.update(earliest=earliest, deadline=deadline)
        for job in pending:
            if must_run(job) and job.get("daily_not_before") and not job.get("repeat_id"):
                anchor = job.get("must_run_anchor", job["created"])
                window = self.must_run_window(job, anchor)
                if window is None:
                    job.update(status="failed", start=None, note="Not enough time remained in the original Must run operating window.")
                    continue
                job["deadline"] = min(job["deadline"], window[1])
                if job.get("start") is not None and not self.daily_window_allows(job, job["start"]):
                    if job["timing"] == "fixed":
                        job.update(status="failed", note="The fixed start is outside the original Must run operating window.")
                        continue
                    job["start"] = None
            if job["status"] in PENDING and job.get("daily_not_before") and job["timing"] != "fixed" and self.latest_start(job, now, 10) is None:
                job.update(status="failed" if must_run(job) else "skipped", note="No suitable window was available by the deadline.")
        pending = [job for job in pending if job["status"] in PENDING]
        fixed = [job for job in pending if job["timing"] == "fixed" and job["approval"]["start"] is not None]
        unplanned = [job for job in pending if job["timing"] == "flexible" or job["approval"]["start"] is None]
        active = [self.reservation(job) for job in jobs.values()
                  if job["status"] in {"starting", "running", "stopping", "stop_failed"}]

        earliest = ceil(now / 60) * 60
        due_times = [job["start"] for job in pending if job["start"] is not None
                     and 0 <= now - job["start"] <= 10]
        if due_times:
            earliest = min(earliest, min(due_times))
        intervals, capacity = self.forecast(earliest, now)
        efficiencies = self.config["battery_charge_efficiency"], self.config["battery_discharge_efficiency"]

        async def assess(job, start, reserved, rows=intervals, battery=capacity):
            return await self.hass.async_add_executor_job(
                assess_must_window, rows, dict(job, start=start), reserved, battery, *efficiencies,
            )

        def set_must_failure(job, note, warning=""):
            job.update(status="failed", note=note, source_warning=warning)

        for job in sorted(fixed, key=lambda job: job["start"]):
            others = active + [self.reservation(other) for other in fixed
                               if other["id"] != job["id"] and other["status"] in PENDING]
            if job["start"] < job.get("earliest", job["start"]) or not self.daily_window_allows(job, job["start"]):
                job.update(status="failed" if must_run(job) else "skipped",
                           note="The fixed start is outside the permitted operating window.")
                continue
            if job["start"] > now:
                job["indicative"] = indicative_window(intervals, job["start"], job["start"] + job["duration"])
                if must_run(job):
                    assessment = await assess(job, job["start"], others)
                    job["source_warning"] = assessment["warning"]
                remaining.append(job["start"])
                continue
            if now - job["start"] > START_GRACE:
                job.update(status="failed" if must_run(job) else "skipped", note="Home Assistant missed the fixed start time.")
                continue
            if not self.daily_window_allows(job, now, 10):
                job.update(status="failed" if must_run(job) else "skipped", note="The fixed start is outside the permitted operating window.")
                continue
            window = self.reservation(job)
            if overlaps(window, active):
                job.update(status="failed" if must_run(job) else "skipped", note="Another run using this automation was still active.")
                continue
            if job["policy"] == "defer":
                fixed_rows, fixed_capacity = (intervals, capacity) if earliest <= window["start"] else self.forecast(
                    window["start"], now)
                covered = (fixed_rows and fixed_rows[0]["begin"] <= window["start"]
                           and fixed_rows[-1]["end"] >= window["end"])
                if not covered or replay(fixed_rows, [*active, dict(window, source=job["source"], reserved=False)],
                                         fixed_capacity, *efficiencies) is None:
                    job.update(status="skipped", note="The forecast no longer supports this fixed window.")
                    continue
            elif must_run(job):
                assessment = await assess(job, now, others)
                if assessment["blocked"]:
                    set_must_failure(job, "Could not start the fixed Must run without violating known constraints.",
                                     assessment["warning"])
                    continue
                job["source_warning"] = assessment["warning"]
            self.mark_start(job, now, dispatch, "Starting at the approved fixed time.")
            active.append(self.reservation(job))

        reserved = active + [self.reservation(job) for job in fixed if job["status"] in PENDING]
        urgent = sorted((job for job in unplanned if must_run(job)
                         and job.get("earliest", now) <= now
                         and self.latest_start(job, now, 10) is not None
                         and self.latest_start(job, now, 10) <= now
                         and self.daily_window_allows(job, now, 10)),
                        key=lambda job: (job["deadline"], job["id"]))
        for job in urgent:
            latest = self.latest_start(job, now, 10)
            if now - latest > START_GRACE:
                set_must_failure(job, "Home Assistant missed the latest start time.")
                continue
            assessment = await assess(job, now, reserved)
            if assessment["blocked"]:
                set_must_failure(job, "Could not start Must run by the deadline without violating known constraints.",
                                 assessment["warning"])
                continue
            job["source_warning"] = assessment["warning"]
            self.mark_start(job, now, dispatch, "Must run: latest start reached.")
            reserved.append(self.reservation(job))

        due = sorted((job for job in unplanned if job["status"] in PENDING and must_run(job)
                      and job["start"] is not None and job.get("earliest", now) <= now
                      and 0 <= now - job["start"] <= START_GRACE
                      and self.daily_window_allows(job, now, 10)
                      and (not intervals or intervals[0]["begin"] > job["start"])),
                     key=lambda job: (job["start"], job["id"]))
        for job in due:
            assessment = await assess(job, now, reserved)
            if not assessment["blocked"]:
                job["source_warning"] = assessment["warning"]
                self.mark_start(job, now, dispatch, "Must run: approved start reached; forecast coverage incomplete.")
                reserved.append(self.reservation(job))

        unplanned = [job for job in unplanned if job["status"] in PENDING]
        candidates = [self.search_candidate(job, (job["start"] if job["start"] is not None
                      and 0 <= now - job["start"] <= 10 else now), intervals) for job in unplanned]
        candidates_by_id = {job["id"]: job for job in candidates}
        plans = await self.hass.async_add_executor_job(
            recommend, intervals, candidates, reserved, capacity, *efficiencies, True) if intervals and candidates else {}
        for job in sorted(unplanned, key=lambda job: (plans.get(job["id"], {}).get("start", float("inf")),
                                                       not must_run(job), job["id"])):
            latest = self.latest_start(job, now, 10)
            plan = plans.get(job["id"], {})
            start = plan.get("start")
            job["indicative"] = bool(plan.get("indicative"))
            if job["policy"] == "search" and start is not None:
                selected = next(((opening, closing) for opening, closing in
                                 candidates_by_id[job["id"]].get("search_windows", ())
                                 if opening <= start and start + job["duration"] <= closing), None)
                if selected is None:
                    start = None
                else:
                    job["earliest"], job["deadline"] = selected
                    latest = job["deadline"] - job["duration"]
            if start is not None and not self.daily_window_allows(job, start):
                start = None
            if start is not None and job.get("earliest", start) <= start <= now and self.daily_window_allows(job, now, 10):
                window = dict(job, start=now, end=now + job["duration"])
                if not overlaps(window, reserved) and (job["policy"] != "search" or now + job["duration"] <= job["deadline"] + 10):
                    if must_run(job):
                        assessment = await assess(job, now, reserved)
                        if assessment["blocked"]:
                            start = None
                        else:
                            job["source_warning"] = assessment["warning"] or plan.get("warning", "")
                    if start is not None:
                        self.mark_start(job, now, dispatch, "Starting in a forecast window.")
                        reserved.append(self.reservation(job))
                        continue
                start = None
            if job.get("daily_not_before") and start is not None and start <= now:
                start = None
            if job["policy"] == "search":
                job.update(start=start, status="scheduled" if start is not None else "delayed",
                           indicative=bool(start is not None and plan.get("indicative")),
                           note="" if start is not None else "Waiting for a suitable time.")
                remaining.append(start if start is not None else max(now, latest) + 1)
            elif now >= latest:
                if must_run(job):
                    set_must_failure(job, "Could not start Must run by the deadline without violating known constraints.",
                                     BLOCKED_WARNING)
                else:
                    job.update(status="skipped", note="No suitable window was available by the deadline.")
            elif start is not None:
                original = job["approval"]["start"]
                if job.get("repeat_id") and original is None:
                    job["approval"]["start"] = original = start
                moved = start != original
                job.update(start=start, status="delayed" if moved and
                           (original is None or start > original) else "scheduled",
                           note="Moved with the updated forecast." if moved else "")
                if must_run(job):
                    job["source_warning"] = plan.get("warning", "")
                remaining.append(start)
            elif must_run(job):
                fallback = None
                if not intervals:
                    candidates = {latest}
                    for other in reserved:
                        candidates.update((other["start"] - job["duration"], other["end"]))
                    for candidate in sorted(candidates, reverse=True):
                        if max(now, job.get("earliest", now)) <= candidate <= latest and candidate > now and self.daily_window_allows(job, candidate) and not overlaps(
                                dict(job, start=candidate, end=candidate + job["duration"]), reserved):
                            fallback = candidate
                            break
                job.update(start=fallback, status="delayed",
                           note="Waiting for an updated forecast; Must run will be re-evaluated before the deadline.",
                           source_warning=UNVERIFIED_WARNING if fallback is not None else BLOCKED_WARNING)
                remaining.append(fallback if fallback is not None else latest)
            else:
                job.update(start=None, status="delayed", note="Waiting for a suitable window.")
                remaining.append(latest)

        remaining.extend(job["stop_at"] for job in jobs.values() if job["status"] == "starting"
                         and job["stop_at"] > now)

    @staticmethod
    def mark_start(job, now, dispatch, note):
        if now < job.get("earliest", now):
            raise HomeAssistantError("Cannot start before the permitted operating window.")
        job.update(status="starting", actual_start=now, stop_at=now + job["duration"], note=note, indicative=False)
        dispatch.append(job["id"])

    async def trigger(self, job_id, phase):
        if phase == "stop" and self.jobs[job_id].get("cancel_requested"):
            start_task = self.start_inflight.get(job_id)
            if start_task is not None:
                try:
                    await asyncio.shield(start_task)
                except Exception:
                    LOGGER.exception("Start task failed before cancellation of %s", job_id)
        job = self.jobs[job_id]
        entity = job[f"{phase}_automation"]
        context = Context()
        received = asyncio.Event()
        triggered_at = None

        @callback
        def triggered(event):
            nonlocal triggered_at
            if (event.data.get("entity_id") == entity
                    and context.id in (event.context.id, event.context.parent_id)):
                triggered_at = event.time_fired.timestamp()
                received.set()

        unsubscribe = self.hass.bus.async_listen("automation_triggered", triggered)
        error = ""
        call = None
        try:
            if not self.automation_available(entity):
                error = f"{phase.capitalize()} automation is unavailable."
            else:
                call = self.hass.async_create_task(self.hass.services.async_call(
                    "automation", "trigger", {"entity_id": entity, "skip_condition": False},
                    blocking=True, context=context,
                ))
                observed = asyncio.create_task(received.wait())
                try:
                    await asyncio.wait((call, observed), return_when=asyncio.FIRST_COMPLETED)
                    if triggered_at is not None and phase == "start":
                        await self.record_trigger(job_id, triggered_at)
                    await call
                    if triggered_at is None:
                        error = f"{phase.capitalize()} automation did not run. Check its conditions and trace."
                finally:
                    observed.cancel()
        except Exception:
            LOGGER.exception("Flexible load %s automation failed for %s", phase, entity)
            error = f"{phase.capitalize()} automation reported an error. Check its trace."
        finally:
            unsubscribe()

        async with self.lock:
            jobs = deepcopy(self.jobs)
            job = jobs.get(job_id)
            if job is None:
                return
            if phase == "start" and job["status"] in {"starting", "running"}:
                if error and triggered_at is None:
                    job.update(status="failed", note=error, stop_at=None)
                elif error:
                    job.update(status="running", start_failed=True, note=error)
                elif job["status"] == "starting":
                    job.update(status="running", actual_start=triggered_at, stop_at=triggered_at + job["duration"])
            elif phase == "stop" and job["status"] == "stopping":
                if job.get("cancel_requested"):
                    job.update(status="stop_failed" if error else "cancelled",
                               note=("Cancellation requested. " + error) if error else
                               "Run cancelled manually. End automation executed successfully.")
                else:
                    job.update(status="stop_failed" if error else "failed" if job["start_failed"] else "completed",
                               note=error or ("Stop ran after an error in the start automation."
                                              if job["start_failed"] else "Stop automation ran."))
            await self.commit(jobs)
            self.wake.set()

    async def record_trigger(self, job_id, triggered_at):
        async with self.lock:
            jobs = deepcopy(self.jobs)
            job = jobs[job_id]
            if job["status"] == "starting":
                job.update(status="running", actual_start=triggered_at, stop_at=triggered_at + job["duration"])
                await self.commit(jobs)
                self.wake.set()
