/* Energy Manager forecast range tabs. */
class EMForecastTabs extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode:'open'});
    this._range='24h';
    this._generation=0;
    this.shadowRoot.innerHTML=`<style>
      :host{display:block;min-width:0}
      ha-card{overflow:hidden;min-width:0}
      .heading{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px 12px;padding:12px 14px 0}
      .title{font-size:14px;font-weight:500;color:var(--primary-text-color);line-height:1.4}
      .tabs{display:flex;gap:2px;align-items:center;margin-left:auto}
      button{appearance:none;border:0;border-bottom:2px solid transparent;background:transparent;color:var(--secondary-text-color);font:inherit;font-size:13px;padding:7px 11px;cursor:pointer;white-space:nowrap}
      button[aria-selected=true]{color:var(--primary-color);border-bottom-color:var(--primary-color);font-weight:600}
      button:disabled{opacity:.35;cursor:default}
      button:focus-visible{outline:2px solid var(--primary-color);outline-offset:-2px}
      .chart{--ha-card-border-width:0px;--ha-card-box-shadow:none;min-width:0}
      .message{padding:12px 16px;color:var(--secondary-text-color);font-size:13px}
      </style><ha-card><div class="heading"><span class="title"></span><div class="tabs" role="tablist" aria-label="Forecast range"></div></div><div class="chart" role="tabpanel"></div></ha-card>`;
    this._panel=this.shadowRoot.querySelector('.chart');
    this._buttons=['24h','48h','72h'].map(range=>{
      const b=document.createElement('button'); b.type='button';b.textContent=range;b.setAttribute('role','tab');
      b.addEventListener('click',()=>{this._range=range;try{localStorage.setItem(this._storageKey,range);}catch(e){}this._refresh();});
      this.shadowRoot.querySelector('.tabs').append(b);return b;
    });
  }
  setConfig(config){
    if(!config.card || config.card.type!=='custom:apexcharts-card')throw new Error('EM forecast tabs require an ApexCharts card');
    this._config=config;this._storageKey='em-forecast-tabs:'+String(config.storage_key||config.title||'forecast');
    this._range='24h';try{const saved=localStorage.getItem(this._storageKey);if(['24h','48h','72h'].includes(saved))this._range=saved;}catch(e){}
    this._signature=null;this._refresh();
  }
  set hass(hass){this._hass=hass;if(this._child)this._child.hass=hass;this._refresh();}
  getCardSize(){return this._child?.getCardSize?.()||4;}
  connectedCallback(){this._refresh();}
  _pricingAnnotation(plan, now, viewEnd){
    if(this._config.storage_key!=='price-and-curtailment-forecast')return null;
    const rows=(Array.isArray(plan?.timeline)?plan.timeline:[])
      .map(row=>{
        const start=Date.parse(row?.ts), explicit=Date.parse(row?.end_ts);
        return {start,end:Number.isFinite(explicit)?explicit:start+Number(row?.interval_minutes)*60000,inputs:row?.inputs||{}};
      }).filter(row=>Number.isFinite(row.start)&&Number.isFinite(row.end)&&row.end>row.start)
      .sort((a,b)=>a.start-b.start);
    if(!rows.length)return null;
    const reference=rows.some(row=>Object.prototype.hasOwnProperty.call(row.inputs,'rrp_kwh')) &&
      !rows.some(row=>Object.prototype.hasOwnProperty.call(row.inputs,'buy_price')||Object.prototype.hasOwnProperty.call(row.inputs,'sell_price'));
    const valid=v=>(typeof v==='number'||(typeof v==='string'&&v.trim()!==''))&&Number.isFinite(Number(v));
    const known=row=>reference?valid(row.inputs.rrp_kwh):valid(row.inputs.buy_price)||valid(row.inputs.sell_price);
    let i=rows.length-1;
    while(i>=0&&!known(rows[i]))i--;
    if(i===rows.length-1)return null;
    const cutoff=rows[i+1].start;
    const end=Math.min(viewEnd,rows[rows.length-1].end);
    const x=Math.max(now,cutoff);
    if(end<=x)return null;
    return {cutoff,annotation:{x,x2:end,fillColor:'transparent',opacity:0,borderColor:'transparent',
      label:{text:'Pricing unavailable',orientation:'horizontal',position:'bottom',
        borderColor:'transparent',offsetY:-4,
        style:{background:'#596779',color:'#FFFFFF',fontSize:'11px'}}}};
  }
  _refresh(){
    if(!this._config||!this._hass||!this.isConnected)return;
    let plan=this._hass.states['sensor.energy_manager_plan']?.attributes?.energy_plan;
    if(typeof plan==='string'){try{plan=JSON.parse(plan);}catch(e){plan=null;}}
    const ext=plan?.extended_forecast, from=Date.parse(ext?.start_ts), until=Date.parse(ext?.end_ts);
    const extended=Number.isFinite(from)&&Number.isFinite(until)&&until>from;
    const range=extended?this._range:'24h';
    this.shadowRoot.querySelector('.title').textContent=this._config.title||'Forecast';
    this._buttons.forEach(b=>{b.disabled=b.textContent!=='24h'&&!extended;b.setAttribute('aria-selected',String(b.textContent===range));b.title=b.disabled?'Extended forecast unavailable':`Show next ${b.textContent}`;});
    const now=Math.floor(Date.now()/60000)*60000;
    const x=Math.max(from,now),x2=Math.min(until,now+parseInt(range,10)*3600000);
    const annotations=range!=='24h'&&extended&&x2>x?[{x,x2,fillColor:'#8292A6',opacity:0.16,borderColor:'#8292A6',label:{text:'Indicative forecast',orientation:'horizontal',position:'top',borderColor:'transparent',style:{background:'#596779',color:'#FFFFFF',fontSize:'11px'}}}]:[];
    const pricing=this._pricingAnnotation(plan,now,now+parseInt(range,10)*3600000);
    if(pricing)annotations.push(pricing.annotation);
    const signature=JSON.stringify([range,ext?.start_ts,ext?.end_ts,pricing?plan?.meta?.generated_at??plan?.summary?.ts??null:null,pricing?.cutoff??null]);
    if(signature===this._signature)return;
    this._signature=signature;
    const cfg=JSON.parse(JSON.stringify(this._config.card));cfg.graph_span=range;
    cfg.apex_config=cfg.apex_config||{};cfg.apex_config.annotations={...(cfg.apex_config.annotations||{}),xaxis:annotations};
    const generation=++this._generation;
    this._mount(cfg,generation);
  }
  async _styleTooltip(child,generation){
    await customElements.whenDefined('apexcharts-card');
    if(child.updateComplete) await child.updateComplete;
    if(generation!==this._generation||this._child!==child)return;
    const root=child.shadowRoot;
    if(!root||root.querySelector('style[data-em-forecast-tooltip]'))return;
    const style=document.createElement('style');
    style.setAttribute('data-em-forecast-tooltip','');
    style.textContent=`
      .apexcharts-tooltip {
        background:var(--card-background-color,var(--primary-background-color,#fff)) !important;
        color:var(--primary-text-color) !important;
        border:1px solid var(--divider-color,#888) !important;
        box-shadow:0 2px 8px rgba(0,0,0,.25) !important;
        font-size:12px !important;
        line-height:1.2 !important;
      }
      .apexcharts-tooltip-title {
        background:var(--card-background-color,var(--primary-background-color,#fff)) !important;
        color:var(--primary-text-color) !important;
        padding:4px 8px !important;
        margin:0 0 2px !important;
        border-bottom:1px solid var(--divider-color,#888) !important;
        line-height:1.2 !important;
      }
      .apexcharts-tooltip-series-group {
        padding:1px 8px !important;
        background:transparent !important;
        line-height:1.2 !important;
      }
      .apexcharts-tooltip-text,
      .apexcharts-tooltip-y-group {
        padding:0 !important;
        line-height:1.2 !important;
      }
      .apexcharts-tooltip-marker {
        width:9px !important;height:9px !important;margin-right:6px !important;
      }
      .apexcharts-tooltip div[style*="justify-content:space-between"] {
        padding:1px 8px !important;line-height:1.2 !important;
      }
      .apexcharts-tooltip div[style*="font-weight:bold"] {
        padding:4px 8px !important;line-height:1.2 !important;
      }
      .apexcharts-xaxistooltip,.apexcharts-yaxistooltip {
        background:var(--card-background-color,var(--primary-background-color,#fff)) !important;
        color:var(--primary-text-color) !important;
      }
    `;
    root.appendChild(style);
  }
  async _mount(cfg,generation){
    try{
      const helpers=await window.loadCardHelpers();
      if(generation!==this._generation)return;
      const child=helpers.createCardElement(cfg);
      child.hass=this._hass;
      this._child=child;this._panel.replaceChildren(child);
      this._styleTooltip(child,generation);
    }catch(e){if(generation!==this._generation)return;this._signature=null;this._child=null;const msg=document.createElement('div');msg.className='message';msg.textContent='Unable to load forecast chart: '+String(e?.message||e);this._panel.replaceChildren(msg);}
  }
}
if(!customElements.get('em-forecast-tabs'))customElements.define('em-forecast-tabs',EMForecastTabs);
