# SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
# License: https://polyformproject.org/licenses/noncommercial/1.0.0

from __future__ import annotations

import asyncio
import json
import os
from pathlib import Path
import tempfile

import voluptuous as vol
from homeassistant.components import websocket_api

MAX_TABS = 8
DEFAULT_COLUMNS = 3
MAX_COLUMNS = 8
DEFAULT_DEVICE_COLUMNS = {"tablet": 2, "mobile": 1}
MAX_BYTES = 600_000


def default_tabs(root: Path | None = None) -> list[dict]:
    inverter_cards = {}
    if root is not None:
        template = root / "layout_profiles" / "v1.json"
        if template.is_file():
            payload = read_json(template)
            if not isinstance(payload, dict) or not isinstance(payload.get("cards"), dict):
                raise ValueError("Invalid bundled v1 layout")
            inverter_cards = payload["cards"]
    return [
        {"id": "primary", "name": "Overview", "columns": DEFAULT_COLUMNS,
         "device_columns": DEFAULT_DEVICE_COLUMNS.copy(), "cards": {}},
        {"id": "inverter", "name": "Inverter", "columns": DEFAULT_COLUMNS,
         "device_columns": DEFAULT_DEVICE_COLUMNS.copy(), "cards": inverter_cards, "selected": None},
    ]


def migrate_profiles(legacy: dict) -> list[dict]:
    profiles = legacy.get("profiles", {})
    if not isinstance(profiles, dict) or not profiles:
        return default_tabs()
    tabs = []
    used = {"primary", "inverter"}
    v2 = profiles.get("bundled-v2") or profiles.get("v2")
    v1 = profiles.get("bundled-v1") or profiles.get("v1")
    if v2 is None:
        key = legacy.get("active_profile")
        v2 = profiles.get(key) if key in profiles else next(iter(profiles.values()))
    tabs.append({"id": "primary", "name": "Overview", "cards": v2.get("cards", {})})
    tabs.append({"id": "inverter", "name": "Inverter", "cards": (v1 or {}).get("cards", {})})
    for tab in tabs:
        tab["device_columns"] = {"tablet": DEFAULT_COLUMNS, "mobile": 1}
    skip = {id(p) for p in (v1, v2) if p is not None}
    for key, profile in profiles.items():
        if id(profile) in skip or (key == "everyday" and not profile.get("cards")):
            continue
        base = "legacy-" + "".join(ch if ch.isalnum() or ch in "-_" else "-" for ch in key)[:50]
        tab_id = base
        suffix = 2
        while tab_id in used:
            tab_id = f"{base}-{suffix}"
            suffix += 1
        used.add(tab_id)
        tabs.append({"id": tab_id, "name": profile.get("name", key), "cards": profile.get("cards", {})})
    return tabs


def validate_tabs(tabs: object, *, migration: bool = False) -> list[dict]:
    if not isinstance(tabs, list) or not tabs or len(tabs) > (25 if migration else MAX_TABS):
        raise ValueError("Invalid tab count")
    ids = set()
    result = []
    for tab in tabs:
        if not isinstance(tab, dict):
            raise ValueError("Invalid tab")
        tid, name, cards = tab.get("id"), tab.get("name"), tab.get("cards")
        if not isinstance(tid, str) or not 1 <= len(tid) <= 64 or not all(c.isalnum() or c in "-_" for c in tid) or tid in ids:
            raise ValueError("Invalid or duplicate tab ID")
        if not isinstance(name, str) or not 1 <= len(name.strip()) <= 50:
            raise ValueError("Invalid tab name")
        if not isinstance(cards, dict) or len(cards) > 500:
            raise ValueError("Invalid card collection")
        if any(not isinstance(k, str) or len(k) > 120 or not isinstance(v, dict) for k, v in cards.items()):
            raise ValueError("Invalid card layout")
        columns = tab.get("columns", DEFAULT_COLUMNS)
        if type(columns) is not int or not 1 <= columns <= MAX_COLUMNS:
            raise ValueError("Invalid column count (must be 1–8)")
        device_columns = tab.get("device_columns", {"tablet": columns, "mobile": columns})
        if (not isinstance(device_columns, dict) or
                set(device_columns) != {"tablet", "mobile"} or
                any(type(n) is not int or not 1 <= n <= MAX_COLUMNS
                    for n in device_columns.values())):
            raise ValueError("Invalid tablet/mobile column count (must be 1–8)")
        device_layouts = tab.get("device_layouts", {})
        if not isinstance(device_layouts, dict) or not set(device_layouts) <= {"tablet", "mobile"}:
            raise ValueError("Invalid device layout")
        for positions in device_layouts.values():
            if not isinstance(positions, dict) or len(positions) > 500:
                raise ValueError("Invalid device card collection")
            for card_id, position in positions.items():
                if (not isinstance(card_id, str) or not 1 <= len(card_id) <= 120 or
                        not isinstance(position, dict) or not {"col", "order"} <= set(position) or
                        not set(position) <= {"col", "order", "span", "width"} or
                        ("span" in position and (type(position["span"]) is not int or not 1 <= position["span"] <= MAX_COLUMNS)) or
                        ("width" in position and (type(position["width"]) is not int or not 1 <= position["width"] <= 12)) or
                        type(position["col"]) is not int or not 0 <= position["col"] < MAX_COLUMNS or
                        type(position["order"]) is not int or not 0 <= position["order"] <= 1000):
                    raise ValueError("Invalid device card position")
        for card in cards.values():
            if "span" in card and (type(card["span"]) is not int or not 1 <= card["span"] <= MAX_COLUMNS):
                raise ValueError("Invalid card span")
            if "col" in card:
                col = card["col"]
                if type(col) is not int or not 0 <= col < columns:
                    raise ValueError("Card column is outside the configured tab")
        locked_positions = tab.get("locked_positions", {})
        if not isinstance(locked_positions, dict) or not set(locked_positions) <= {"desktop", "tablet", "mobile"}:
            raise ValueError("Invalid locked positions")
        for positions in locked_positions.values():
            if not isinstance(positions, dict) or len(positions) > 500:
                raise ValueError("Invalid locked card collection")
            for card_id, pin in positions.items():
                if (not isinstance(card_id, str) or not 1 <= len(card_id) <= 120 or
                        not isinstance(pin, dict) or set(pin) != {"col", "span", "width", "x", "y"} or
                        any(type(pin[k]) is not int for k in pin) or
                        not 0 <= pin["col"] < MAX_COLUMNS or not 1 <= pin["span"] <= MAX_COLUMNS or
                        not 1 <= pin["width"] <= 12 or not 0 <= pin["x"] <= 11 or not 0 <= pin["y"] <= 1000000):
                    raise ValueError("Invalid locked card position")
        fractional_layouts = tab.get("fractional_layouts", {})
        if not isinstance(fractional_layouts, dict) or not set(fractional_layouts) <= {"desktop", "tablet", "mobile"}:
            raise ValueError("Invalid fractional layouts")
        for positions in fractional_layouts.values():
            if not isinstance(positions, dict) or len(positions) > 500:
                raise ValueError("Invalid fractional card collection")
            for card_id, position in positions.items():
                if (not isinstance(card_id, str) or not 1 <= len(card_id) <= 120 or
                        not isinstance(position, dict) or not {"x", "w", "y"} <= set(position) or
                        not set(position) <= {"x", "w", "y", "normal", "h"} or
                        ("h" in position and (type(position["h"]) is not int or not 40 <= position["h"] <= 10000)) or
                        ("normal" in position and position["normal"] is not True) or
                        any(type(position[k]) is not int for k in ("x", "w", "y")) or
                        not 0 <= position["x"] < 96 or not 1 <= position["w"] <= 96 or
                        position["x"] + position["w"] > 96 or not 0 <= position["y"] <= 1000000):
                    raise ValueError("Invalid fractional card position")
        selected = tab.get("selected")
        if selected is not None:
            if (not isinstance(selected, list) or len(selected) > 500 or
                    any(not isinstance(card_id, str) or not 1 <= len(card_id) <= 120
                        for card_id in selected)):
                raise ValueError("Invalid selected-card list")
            selected = list(dict.fromkeys(selected))
        ids.add(tid)
        result.append({"id": tid, "name": name.strip(), "columns": columns, "cards": cards,
                       "selected": selected, "device_columns": device_columns.copy(),
                       "device_layouts": device_layouts, "locked_positions": locked_positions, "fractional_layouts": fractional_layouts})
    if "primary" not in ids:
        raise ValueError("Primary tab must be retained")
    return result


def atomic_write(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    if len(json.dumps(data).encode("utf-8")) > MAX_BYTES:
        raise ValueError("Tab configuration exceeds storage limit")
    fd, tmp = tempfile.mkstemp(dir=path.parent, prefix=".tabs-", suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as stream:
            json.dump(data, stream, ensure_ascii=False, indent=2)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(tmp, path)
    finally:
        if os.path.exists(tmp):
            os.unlink(tmp)


def read_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


async def user_state(hass, user_id: str) -> dict:
    root = Path(hass.config.path(".energy_manager"))
    target = root / "dashboard_tabs" / f"{user_id}.json"
    if target.is_file():
        state = await asyncio.to_thread(read_json, target)
        state["tabs"] = validate_tabs(state["tabs"], migration=True)
        return state

    tabs = default_tabs(root)
    owner_path = root / "dashboard_tabs" / "migration_owner.json"
    legacy_path = root / "dashboard_layout.json"
    user = await hass.auth.async_get_user(user_id)
    if user and user.is_admin and not owner_path.exists() and legacy_path.exists():
        legacy = await asyncio.to_thread(read_json, legacy_path)
        tabs = migrate_profiles(legacy)
        if not (legacy.get("profiles", {}).get("bundled-v1") or
                legacy.get("profiles", {}).get("v1")):
            tabs[1]["cards"] = default_tabs(root)[1]["cards"]
        tabs = validate_tabs(tabs, migration=True)
        state = {"version": 1, "revision": 0, "tabs": tabs}
        await asyncio.to_thread(atomic_write, target, state)
        await asyncio.to_thread(atomic_write, owner_path, {"user_id": user_id})
        return state
    state = {"version": 1, "revision": 0, "tabs": tabs}
    await asyncio.to_thread(atomic_write, target, state)
    return state


@websocket_api.websocket_command({vol.Required("type"): "em_dashboard_tabs/get"})
@websocket_api.async_response
async def ws_get_tabs(hass, connection, msg):
    try:
        async with hass.data["em_dashboard_layout"]["tabs_lock"]:
            state = await user_state(hass, connection.user.id)
        connection.send_result(msg["id"], state)
    except (ValueError, OSError, KeyError, json.JSONDecodeError) as err:
        connection.send_error(msg["id"], "read_failed", str(err))


@websocket_api.websocket_command({
    vol.Required("type"): "em_dashboard_tabs/save",
    vol.Required("revision"): vol.All(int, vol.Range(min=0)),
    vol.Required("tabs"): list,
})
@websocket_api.async_response
async def ws_save_tabs(hass, connection, msg):
    try:
        async with hass.data["em_dashboard_layout"]["tabs_lock"]:
            state = await user_state(hass, connection.user.id)
            if state["revision"] != msg["revision"]:
                connection.send_error(msg["id"], "conflict", "Tab configuration changed; reload and retry")
                return
            tabs = validate_tabs(msg["tabs"], migration=len(state["tabs"]) > MAX_TABS)
            if len(state["tabs"]) > MAX_TABS and len(tabs) > len(state["tabs"]):
                raise ValueError("Reduce tabs to eight before creating another")
            state = {"version": 1, "revision": state["revision"] + 1, "tabs": tabs}
            root = Path(hass.config.path(".energy_manager", "dashboard_tabs"))
            await asyncio.to_thread(atomic_write, root / f"{connection.user.id}.json", state)
        connection.send_result(msg["id"], state)
    except (ValueError, OSError, KeyError, json.JSONDecodeError) as err:
        connection.send_error(msg["id"], "save_failed", str(err))


def register_tabs(hass):
    hass.data["em_dashboard_layout"]["tabs_lock"] = asyncio.Lock()
    websocket_api.async_register_command(hass, ws_get_tabs)
    websocket_api.async_register_command(hass, ws_save_tabs)
