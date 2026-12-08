// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// License: https://polyformproject.org/licenses/noncommercial/1.0.0

const domain = "em_flexible_load_scheduler";
const options = {
  running: "Show running loads", upcoming: "Show upcoming scheduled loads",
  predictions: "Show future repeated runs", delayed: "Show delayed loads",
  warnings: "Show warnings", power: "Show power consumption", source: "Show power source preference",
  progress: "Show running progress bars", remaining: "Show remaining run time",
  summary: "Show summary counts", navigation: "Show link to Load Scheduler", empty: "Show empty-state message",
};
const defaults = { ...Object.fromEntries(Object.keys(options).map(key => [key, true])), horizon: 72, limit: 5 };
const sourceNames = { solar: "Surplus solar only", battery: "Solar + battery", priority: "Solar before battery charging", grid: "Grid allowed" };
const activeStates = new Set(["starting", "running", "stopping", "stop_failed"]);
const labels = { starting: "Starting", running: "Running", stopping: "Stopping", stop_failed: "Stop failed", scheduled: "Scheduled", delayed: "Delayed", predicted: "Predicted" };
const node = (tag, text, cls) => {
  const el = document.createElement(tag);
  if (text != null) el.textContent = text;
  if (cls) el.className = cls;
  return el;
};
const duration = seconds => {
  const mins = Math.max(0, Math.ceil(seconds / 60));
  return [mins >= 60 ? `${Math.floor(mins / 60)}h` : "", mins % 60 || mins < 60 ? `${mins % 60}m` : ""].filter(Boolean).join(" ");
};
function preferences(raw) {
  const p = { ...defaults };
  for (const k of Object.keys(options)) if (typeof raw?.[k] === "boolean") p[k] = raw[k];
  if ([24, 48, 72].includes(raw?.horizon)) p.horizon = raw.horizon;
  if ([0, 3, 5, 10].includes(raw?.limit)) p.limit = raw.limit;
  return p;
}
function displayRows(data, p, now, dateKey) {
  const jobs = data?.jobs || [];
  const running = jobs.filter(j => activeStates.has(j.status) && (p.running || (p.warnings && j.status === "stop_failed")));
  running.sort((a, b) => (a.status === "stop_failed" ? 0 : 1) - (b.status === "stop_failed" ? 0 : 1) || (a.actual_start ?? a.start ?? 0) - (b.actual_start ?? b.start ?? 0));
  const end = now + p.horizon * 3600;
  const upcoming = [];
  for (const j of jobs) {
    if (activeStates.has(j.status)) continue;
    if (j.status === "delayed" || j.start == null) {
      if (p.delayed && (!j.run_date || j.run_date <= dateKey(end))) upcoming.push({ ...j, displayDate: j.run_date || null, untimed: true });
    } else if (p.upcoming && j.start <= end) upcoming.push({ ...j, displayDate: dateKey(j.start) });
  }
  if (p.predictions) for (const repeat of data?.repeats || []) {
    const next = repeat.next_run;
    if (!next?.date || next.date > dateKey(end)) continue;
    if (jobs.some(j => j.repeat_id === repeat.id && (j.run_date === next.date || (j.start != null && dateKey(j.start) === next.date)))) continue;
    if (next.start != null && next.start > end) continue;
    upcoming.push({ ...repeat, ...next, status: "predicted", predictionStatus: next.status,
      source_warning: next.warning, displayDate: next.date, untimed: next.start == null });
  }
  upcoming.sort((a,b) => (a.displayDate || "9999").localeCompare(b.displayDate || "9999") || (a.start ?? Infinity) - (b.start ?? Infinity) || String(a.name).localeCompare(String(b.name)));
  const visible = p.limit ? upcoming.filter((job, index) => index < p.limit || (p.warnings && job.source_warning)) : upcoming;
  return { running, upcoming, visible };
}
class EmUpcomingLoadsCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._prefs = { ...defaults };
    this._expanded = false;
    this._ready = false;
    this._saving = false;
    this.shadowRoot.innerHTML = `<style>
      :host{display:block;color:var(--primary-text-color);font-size:13px} ha-card{padding:14px;box-sizing:border-box}
      [hidden]{display:none!important} .header,.line,.actions{display:flex;align-items:center;gap:8px} .header{margin-bottom:8px;flex-wrap:wrap}
      .header ha-icon{color:var(--info-color,#00a4cc);--mdc-icon-size:20px} .heading{font-size:16px;font-weight:600;flex:1;min-width:110px}
      .muted{color:var(--secondary-text-color);font-size:12px} button,select{font:inherit;color:inherit;background:var(--secondary-background-color,transparent);border:1px solid var(--divider-color,#777);border-radius:6px;padding:6px 9px;cursor:pointer}
      button:disabled,select:disabled{opacity:.5;cursor:default} button.cog{border:0;background:none;padding:4px;display:flex} .panel{border:1px solid var(--divider-color,#555);border-radius:8px;padding:10px;margin-bottom:10px}
      .checks{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,185px),1fr));gap:7px;margin:8px 0} label{display:flex;align-items:center;gap:6px;min-width:0} input{accent-color:var(--primary-color);margin:0}
      .setting{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0} .actions{justify-content:space-between;margin-top:10px;flex-wrap:wrap}
      .item{padding:9px 0;border-bottom:1px solid var(--divider-color,#444);overflow-wrap:anywhere} .item:last-child{border-bottom:0} .active{border:1px solid color-mix(in srgb,var(--success-color,#4caf50) 50%,transparent);border-radius:8px;padding:9px;margin:5px 0;background:color-mix(in srgb,var(--success-color,#4caf50) 7%,transparent)}
      .line{justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:4px 8px}.name{font-weight:600;flex:1;min-width:80px}.status{font-size:12px;color:var(--secondary-text-color)} .running .status{color:var(--success-color,#4caf50)} .predicted .status{color:var(--info-color,#2196f3)} .scheduled .status{color:var(--warning-color,#d49a22)} .stop_failed .status,.warning{color:var(--error-color,#db4437)}
      .group{font-size:11px;font-weight:600;letter-spacing:.05em;color:var(--secondary-text-color);margin-top:11px;text-transform:uppercase}.detail{font-size:12px;color:var(--secondary-text-color);margin-top:3px}.warning{font-size:12px;margin-top:5px}.track{height:6px;background:var(--divider-color,#555);border-radius:6px;overflow:hidden;margin-top:7px}.fill{height:100%;background:var(--success-color,#4caf50);border-radius:6px}
      .nav{text-align:center;margin-top:10px;padding-top:8px;border-top:1px solid var(--divider-color,#555)} a{color:var(--primary-color,#00a4cc);text-decoration:none;font-weight:500} .message{padding:8px 0;color:var(--secondary-text-color)} .error{color:var(--error-color,#db4437)}
    </style><ha-card><div class="header"><ha-icon icon="mdi:calendar-clock"></ha-icon><span class="heading"></span><span class="muted" id="counts"></span><button class="cog" aria-label="Customise Upcoming Loads" aria-expanded="false" title="Customise card"><ha-icon icon="mdi:cog-outline"></ha-icon></button></div><div id="panel" class="panel" hidden></div><div id="message" class="message" role="status" hidden></div><div id="list"></div><div id="nav" class="nav"><a>Open Load Scheduler ›</a></div></ha-card>`;
    this.$ = id => this.shadowRoot.getElementById(id);
    this.shadowRoot.querySelector(".cog").addEventListener("click", () => {
      this._expanded = !this._expanded;
      if (this._expanded) this._loadPrefs(this._session, true);
      this._renderPanel();
      this._render();
    });
  }
  setConfig(config) {
    this._config = { ...config };
    this.shadowRoot.querySelector(".heading").textContent = config.title || "Load Schedule";
    const path = config.scheduler_path || "/energy-scheduler/0";
    this.$("nav").querySelector("a").href = /^\/(?!\/)/.test(path) ? path : "/energy-scheduler/0";
    this._render();
  }
  getCardSize() { return 3; }
  set hass(hass) { this._hass = hass; this._connect(); }
  connectedCallback() { this._connect(); if (!this._timer) this._timer = setInterval(() => this._render(), 15000); }
  disconnectedCallback() { clearInterval(this._timer); this._timer = null; this._disconnect(); }
  _disconnect() {
    const s = this._session; this._session = null;
    if (s) { clearTimeout(s.retry); if (s.readyListener) s.connection.removeEventListener?.("ready", s.readyListener); if (s.unsub) Promise.resolve(s.unsub()).catch(() => {}); }
    this._data = null; this._ready = false; this._saving = false;
  }
  _connect() {
    const connection = this._hass?.connection, user = this._hass?.user?.id;
    if (!this.isConnected || !connection || !user || (this._session?.connection === connection && this._session.user === user)) return;
    this._disconnect(); this._prefs = { ...defaults }; this._error = ""; this._prefError = "";
    const s = { connection, user }; this._session = s;
    s.readyListener = () => { if (this._session !== s) return; this._loadPrefs(s, true); if (!s.unsub && !s.pending) this._subscribe(s); };
    connection.addEventListener?.("ready", s.readyListener);
    this._loadPrefs(s); this._subscribe(s); this._renderPanel(); this._render();
  }
  async _subscribe(s) {
    if (this._session !== s || s.pending || s.unsub) return;
    s.pending = true;
    try {
      const unsub = await s.connection.subscribeMessage(data => {
        if (this._session !== s) return;
        this._data = data; this._error = ""; this._render();
      }, { type: domain + "/upcoming/subscribe" });
      if (this._session === s) s.unsub = unsub; else await unsub();
    } catch {
      if (this._session === s) { this._error = "Load Scheduler unavailable. Check that the updated integration is installed."; this._render(); s.retry = setTimeout(() => this._subscribe(s), 30000); }
    } finally { s.pending = false; }
  }
  async _loadPrefs(s, refresh = false) {
    if (!s || this._saving || s.loading || (this._ready && !refresh)) return;
    s.loading = true;
    try {
      const raw = await this._hass.callWS({ type: domain + "/upcoming_preferences/get" });
      if (this._session !== s || this._saving) return;
      this._prefs = preferences(raw); this._ready = true; this._prefError = "";
    } catch { if (this._session === s) { this._ready = false; this._prefError = "Could not load saved preferences. Reopen settings to retry."; } }
    finally { s.loading = false; if (this._session === s) { this._renderPanel(); this._render(); } }
  }
  async _save(patch) {
    const s = this._session;
    if (!s || !this._ready || this._saving || s.loading) return;
    const previous = this._prefs; this._prefs = preferences({ ...previous, ...patch }); this._saving = true; this._prefError = "";
    this._renderPanel(); this._render();
    try {
      const result = await this._hass.callWS({ type: domain + "/upcoming_preferences/save", preferences: patch });
      if (this._session === s) this._prefs = preferences(result);
    } catch { if (this._session === s) { this._prefs = previous; this._prefError = "Could not save preferences. Please try again."; } }
    finally { if (this._session === s) { this._saving = false; this._renderPanel(); this._render(); } }
  }
  _renderPanel() {
    const panel = this.$("panel"); panel.hidden = !this._expanded;
    this.shadowRoot.querySelector(".cog").setAttribute("aria-expanded", String(this._expanded));
    if (!this._expanded) return;
    panel.replaceChildren(node("strong", "Customise card"));
    const disabled = !this._ready || this._saving || Boolean(this._session?.loading);
    const checks = node("div", null, "checks");
    for (const [key, text] of Object.entries(options)) {
      const label = node("label"), input = node("input"); input.type = "checkbox"; input.checked = this._prefs[key]; input.disabled = disabled;
      input.addEventListener("change", () => this._save({ [key]: input.checked })); label.append(input, node("span", text)); checks.append(label);
    }
    panel.append(checks);
    for (const [key, title, values] of [["horizon", "Display period", [[24,"24 hours"],[48,"48 hours"],[72,"72 hours"]]], ["limit", "Maximum upcoming loads", [[3,"3"],[5,"5"],[10,"10"],[0,"All"]]]]) {
      const label = node("label", title, "setting"), select = node("select");
      for (const [value, text] of values) { const option = node("option", text); option.value = value; select.append(option); }
      select.value = this._prefs[key]; select.disabled = disabled; select.addEventListener("change", () => this._save({ [key]: Number(select.value) })); label.append(select); panel.append(label);
    }
    const actions = node("div", null, "actions"), reset = node("button", "Reset defaults"), done = node("button", "Done");
    reset.disabled = disabled; reset.addEventListener("click", () => this._save(defaults)); done.addEventListener("click", () => { this._expanded = false; this._renderPanel(); }); actions.append(reset, done); panel.append(actions);
    if (this._saving || this._session?.loading || this._prefError) panel.append(node("div", this._prefError || (this._saving ? "Saving…" : "Loading preferences…"), this._prefError ? "warning" : "detail"));
  }
  _render() {
    const p = this._prefs, now = Date.now() / 1000, list = this.$("list"), message = this.$("message");
    const zone = this._hass?.config?.time_zone || Intl.DateTimeFormat().resolvedOptions().timeZone;
    const locale = this._hass?.language || undefined;
    const dateFmt = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year:"numeric", month:"2-digit", day:"2-digit" });
    const dateKey = sec => { const v = Object.fromEntries(dateFmt.formatToParts(sec * 1000).map(x=>[x.type,x.value])); return `${v.year}-${v.month}-${v.day}`; };
    const clock = new Intl.DateTimeFormat(locale, { timeZone:zone, hour:"numeric", minute:"2-digit" });
    const day = new Intl.DateTimeFormat(locale, { timeZone:"UTC", weekday:"short", month:"short", day:"numeric" });
    const today = dateKey(now), tomorrow = new Date(Date.parse(today + "T00:00:00Z")+86400000).toISOString().slice(0,10);
    const dayLabel = key => key === today ? "Today" : key === tomorrow ? "Tomorrow" : key ? day.format(Date.parse(key+"T00:00:00Z")) : "Waiting for a time";
    const timeRange = (start,end) => start == null ? "" : clock.format(start*1000) + (end != null ? "–" + (dateKey(start) === dateKey(end) ? "" : dayLabel(dateKey(end))+" ") + clock.format(end*1000) : "");
    const power = kw => kw == null ? "" : kw < 1 ? `${Math.round(kw*1000)} W` : `${new Intl.NumberFormat(locale,{maximumFractionDigits:2}).format(kw)} kW`;
    list.replaceChildren(); this.$("nav").hidden = !p.navigation;
    const rows = displayRows(this._data,p,now,dateKey);
    this.$("counts").textContent = this._data && p.summary ? `${rows.running.length} active · ${rows.upcoming.length} upcoming` : "";
    message.hidden = Boolean(this._data) && !this._error; message.classList.toggle("error", Boolean(this._error)); message.textContent = this._error || "Connecting to Load Scheduler…";
    const renderJob = j => {
      const active = activeStates.has(j.status), item = node("div",null,`item ${active ? "active " : ""}${j.status}`), line = node("div",null,"line");
      line.append(node("span",j.name || "Load","name"),node("span",labels[j.status] || j.status,"status")); item.append(line);
      const start = j.actual_start ?? j.start, end = active ? j.stop_at : j.end ?? (start != null && j.duration != null ? start+j.duration : null);
      const detail = [j.untimed ? "" : timeRange(start,end), p.power ? power(j.power) : "", p.source ? sourceNames[j.source] : ""].filter(Boolean).join(" · ");
      if (detail) item.append(node("div",detail,"detail"));
      if (j.status === "predicted") item.append(node("div",({ predicted:"Indicative — re-evaluated before starting.", outside_forecast:"Outside available forecast — time not yet determined.", no_forecast:"Waiting for an energy forecast.", waiting:"Waiting for a suitable forecast window.", partial_forecast:"Forecast does not yet cover the full operating window.", invalid_window:"No valid operating window." })[j.predictionStatus] || "Time not yet determined.","detail"));
      if (j.status === "delayed" || (!active && j.status !== "predicted" && j.untimed)) item.append(node("div", "Waiting for a suitable time.","detail"));
      if (j.status === "running" && end != null && start != null && end > start) {
        if (p.remaining) item.append(node("div", end > now ? `${duration(end-now)} remaining` : "Expected finish time reached", "detail"));
        if (p.progress) { const track=node("div",null,"track"), fill=node("div",null,"fill"); const percent=Math.max(0,Math.min(100,(now-start)/(end-start)*100)); fill.style.width=`${percent}%`; track.setAttribute("role","progressbar"); track.setAttribute("aria-label",`${j.name} progress`); track.setAttribute("aria-valuenow",String(Math.round(percent))); track.append(fill); item.append(track); }
      }
      if (p.warnings) { const warnings = [j.source_warning, (j.status === "stop_failed" || j.start_failed) ? j.note || "Check the automation in Load Scheduler." : ""].filter(Boolean); for (const warning of new Set(warnings)) item.append(node("div",warning,"warning")); }
      list.append(item);
    };
    for (const job of rows.running) renderJob(job);
    let group;
    for (const job of rows.visible) { if (job.displayDate !== group) { group = job.displayDate; list.append(node("div",dayLabel(group),"group")); } renderJob(job); }
    if (rows.upcoming.length > rows.visible.length) list.append(node("div",`+ ${rows.upcoming.length-rows.visible.length} more upcoming loads`,"detail"));
    if (this._data && !rows.running.length && !rows.upcoming.length && p.empty) list.append(node("div","No visible upcoming or running loads.","message"));
  }
}
if (!customElements.get("em-upcoming-loads-card")) customElements.define("em-upcoming-loads-card", EmUpcomingLoadsCard);
window.customCards = window.customCards || [];
if (!window.customCards.some(card => card.type === "em-upcoming-loads-card")) window.customCards.push({ type:"em-upcoming-loads-card", name:"Load Schedule", description:"Running, upcoming and predicted Energy Manager workloads." });
