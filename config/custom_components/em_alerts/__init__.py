import asyncio
from datetime import timedelta
import json
import logging
import random
from pathlib import Path

import aiohttp
from homeassistant.const import EVENT_HOMEASSISTANT_STARTED, EVENT_HOMEASSISTANT_STOP
from homeassistant.core import callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.event import async_track_time_interval, async_call_later
from homeassistant.helpers.storage import Store
from homeassistant.loader import async_get_integration
from homeassistant.components import persistent_notification

from .validation import validate, matches, SEVERITIES

DOMAIN = "em_alerts"
ENTITY = "sensor.em_emergency_alerts"
URL = "https://raw.githubusercontent.com/ha-energymanager/em-alerts/main/alerts.json"
LOGGER = logging.getLogger(__name__)
MAX_BYTES = 131072


async def async_setup(hass, config):
    store = Store(hass, 1, DOMAIN)
    session = async_get_clientsession(hass)
    lock = asyncio.Lock()
    cache = []
    etag = None
    notified = {}
    last_success = None
    version = None
    stopped = False
    handles = []

    def read_version():
        try:
            return Path(hass.config.path(".energy_manager", "version.txt")).read_text(encoding="utf-8").strip()
        except OSError:
            return None

    try:
        saved = await store.async_load()
        if saved:
            cache = validate({"schema_version": 1, "alerts": saved["alerts"]})
            etag = saved.get("etag")
            notified = saved.get("notified", {})
            last_success = saved.get("last_success")
    except (ValueError, TypeError, KeyError, OSError):
        LOGGER.warning("Could not restore emergency alert cache")
        cache, etag, notified, last_success = [], None, {}, None

    async def publish():
        nonlocal notified
        def state(entity):
            value = hass.states.get(entity)
            return value.state if value and value.state not in ("unknown", "unavailable") else None

        domains = {entry.domain for entry in hass.config_entries.async_entries() if entry.disabled_by is None}
        domains.update(hass.config.components)
        integrations = {}
        for domain in {v.casefold() for item in cache for v in item["targets"].get("integration", [])}:
            if domain not in domains:
                continue
            try:
                integration = await async_get_integration(hass, domain)
                integrations[domain] = integration.manifest.get("version")
            except Exception:
                integrations[domain] = None
        site = {"em_version": version, "branch": state("input_select.em_update_branch"),
                "inverter_brand": state("input_select.inverter_brand"),
                "retailer": state("input_select.electricity_provider"), "integrations": integrations}
        active = sorted((item for item in cache if matches(item, site)), key=lambda item: SEVERITIES.index(item["severity"]))
        hass.states.async_set(ENTITY, len(active), {"friendly_name": "Energy Manager Emergency Alerts", "alerts": active, "last_success": last_success})
        actionable = {item["id"]: item for item in active if item["severity"] in ("critical", "warning")}
        next_notified = {}
        for aid in set(notified) - set(actionable):
            persistent_notification.async_dismiss(hass, "em_alert_" + aid)
        for aid, item in actionable.items():
            signature = [item["severity"], item["title"], item["message"]]
            next_notified[aid] = signature
            if notified.get(aid) != signature:
                heading = "Critical alert" if item["severity"] == "critical" else "Urgent warning"
                persistent_notification.async_create(hass, item["title"] + "\n\n" + item["message"], title="Energy Manager – " + heading, notification_id="em_alert_" + aid)
        changed = notified != next_notified
        notified = next_notified
        return changed

    async def persist():
        await store.async_save({"alerts": cache, "etag": etag, "notified": notified, "last_success": last_success})

    async def poll(_now=None):
        nonlocal cache, etag, last_success, version
        if stopped or lock.locked():
            return
        async with lock:
            version = await hass.async_add_executor_job(read_version)
            try:
                headers = {"If-None-Match": etag} if etag else {}
                async with session.get(URL, headers=headers, timeout=aiohttp.ClientTimeout(total=20), allow_redirects=False) as response:
                    if response.status == 304 and etag:
                        pass
                    else:
                        response.raise_for_status()
                        if response.status != 200:
                            raise ValueError("Unexpected HTTP status")
                        body = bytearray()
                        async for chunk in response.content.iter_chunked(8192):
                            body.extend(chunk)
                            if len(body) > MAX_BYTES:
                                raise ValueError("Alert feed too large")
                        updated = validate(json.loads(body))
                        cache, etag = updated, response.headers.get("ETag")
                from homeassistant.util import dt
                last_success = dt.utcnow().isoformat()
            except (aiohttp.ClientError, asyncio.TimeoutError, ValueError, TypeError, KeyError):
                LOGGER.debug("Emergency alert feed unavailable or invalid; retaining cached alerts", exc_info=True)
            await publish()
            try:
                await persist()
            except OSError:
                LOGGER.warning("Could not save emergency alert cache")

    async def reevaluate(_now=None):
        if stopped or lock.locked():
            return
        async with lock:
            if await publish():
                await persist()

    @callback
    def start(_event=None):
        hass.async_create_task(poll())
        handles.append(async_track_time_interval(hass, poll, timedelta(minutes=15)))
        handles.append(async_track_time_interval(hass, reevaluate, timedelta(minutes=1)))

    @callback
    def stop(_event):
        nonlocal stopped
        stopped = True
        for cancel in handles:
            cancel()

    version = await hass.async_add_executor_job(read_version)
    await publish()
    hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STOP, stop)
    @callback
    def schedule(_event=None):
        handles.append(async_call_later(hass, random.uniform(0, 30), start))
    if hass.is_running:
        schedule()
    else:
        hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STARTED, schedule)
    return True
