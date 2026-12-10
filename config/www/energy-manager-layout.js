// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// License: https://polyformproject.org/licenses/noncommercial/1.0.0

(() => {
  const TAG = 'energy-manager-layout';
  if (customElements.get(TAG)) return;
  const CSS = `
energy-manager-layout .em-emergency-alerts[hidden]{display:none}
energy-manager-layout .em-emergency-alert{--em-alert:#b45309;background:var(--card-background-color,var(--ha-card-background));color:var(--primary-text-color);border:2px solid var(--em-alert);border-inline-start-width:6px;border-radius:10px;padding:12px 16px;margin:8px 0 12px;overflow-wrap:anywhere}
energy-manager-layout .em-emergency-alert.critical{--em-alert:var(--error-color,#dc2626)}
energy-manager-layout .em-emergency-alert.info{--em-alert:var(--info-color,#2563eb)}
energy-manager-layout .em-emergency-alert.success{--em-alert:var(--success-color,#15803d)}
energy-manager-layout .em-emergency-heading{display:flex;align-items:center;gap:8px;color:var(--em-alert);margin-bottom:6px}
energy-manager-layout .em-emergency-title{display:block;font-size:1.05em;margin-bottom:4px}
energy-manager-layout .em-emergency-message{white-space:pre-wrap}
energy-manager-layout .em-emergency-link{display:inline-block;margin-top:8px;color:var(--primary-text-color);text-decoration:underline;font-weight:600}
energy-manager-layout .em-emergency-date{font-size:.8em;color:var(--secondary-text-color);margin-top:6px}

energy-manager-layout{display:block;min-width:0}energy-manager-layout *{box-sizing:border-box}
energy-manager-layout{display:block;min-width:0}energy-manager-layout *{box-sizing:border-box}
energy-manager-layout .em-tabs{display:flex;flex:1 1 600px;min-width:0;align-items:center;gap:5px;overflow-x:auto;white-space:nowrap;scrollbar-width:thin;-webkit-overflow-scrolling:touch}
energy-manager-layout .em-tabs button{flex-shrink:0}
energy-manager-layout .em-tabs button[aria-selected="true"]{background:var(--primary-color,#03a9f4);color:var(--text-primary-color,#fff);font-weight:600}
energy-manager-layout .em-tabs button:focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px}
energy-manager-layout .em-toolbar{display:flex;gap:7px;align-items:flex-start;flex-wrap:nowrap;margin:7px 0 12px;min-width:0}
energy-manager-layout .em-toolbar-actions{display:flex;flex:0 0 auto;min-width:0;gap:7px;align-items:center;justify-content:flex-end;flex-wrap:wrap}
energy-manager-layout .em-toolbar-actions>button{flex:0 0 auto;white-space:nowrap}
energy-manager-layout .em-editing .em-toolbar-actions{flex:0 1 850px}
energy-manager-layout .em-profile-select{max-width:180px;min-width:100px;border-radius:6px;padding:5px 6px;background:var(--card-background-color,var(--ha-card-background,#242424));color:var(--primary-text-color);border:1px solid var(--divider-color,#666)}
energy-manager-layout .em-column-settings{display:flex;align-items:center;gap:7px;flex-wrap:wrap;font-size:13px}
energy-manager-layout .em-column-setting{display:inline-flex;align-items:center;gap:4px;white-space:nowrap;font-size:13px}
energy-manager-layout .em-status{font-size:12px;opacity:.75;margin-right:auto}
energy-manager-layout button{font:inherit;background:var(--card-background-color,var(--ha-card-background,#242424));color:var(--primary-text-color);border:1px solid var(--divider-color,#666);border-radius:6px;padding:5px 9px;cursor:pointer}
energy-manager-layout button:disabled{opacity:.4;cursor:default}
energy-manager-layout .em-error{color:var(--error-color,#ef5350);font-size:13px}
energy-manager-layout .em-picker{border:1px solid var(--divider-color,#666);border-radius:9px;padding:12px;margin-bottom:12px}
energy-manager-layout .em-picker-toolbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:12px 0}
energy-manager-layout .em-device-tabs{display:flex;gap:4px;background:var(--secondary-background-color,#282828);padding:4px;border-radius:8px}
energy-manager-layout .em-device-tabs button{border:0;background:transparent;border-radius:6px;min-width:80px}
energy-manager-layout .em-device-tabs button[aria-pressed="true"]{background:var(--primary-color,#03a9f4);color:var(--text-primary-color,#fff);font-weight:600}
energy-manager-layout .em-card-search{flex:1 1 180px;max-width:330px;min-width:130px;background:var(--card-background-color,var(--ha-card-background,#242424));border:1px solid var(--divider-color,#666);border-radius:6px;color:var(--primary-text-color);padding:7px 10px;font:inherit}
energy-manager-layout .em-options{display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:7px;margin-top:10px}
energy-manager-layout .em-option{display:flex;align-items:center;gap:8px;border:1px solid var(--divider-color,#555);border-radius:7px;padding:9px 10px;min-width:0;cursor:pointer}
energy-manager-layout .em-option[hidden]{display:none}
energy-manager-layout .em-option-name{flex:1;min-width:0;font-size:13px}
energy-manager-layout .em-option input{margin:0;flex-shrink:0}
energy-manager-layout .em-option.em-required{opacity:.7;cursor:default}
energy-manager-layout .em-column-notices{display:flex;flex-direction:column;gap:9px;min-width:0}
energy-manager-layout .em-column-notices>*{display:block;min-width:0;width:100%}
energy-manager-layout .em-columns{display:grid;grid-template-columns:repeat(var(--em-columns,3),minmax(0,1fr));gap:9px;align-items:start}
energy-manager-layout .em-column{display:flex;flex-direction:column;gap:9px;min-width:0}
energy-manager-layout .em-row{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:9px;align-items:start;min-width:0}
energy-manager-layout .em-tile{min-width:0;position:relative;flex-shrink:0;display:flex;flex-direction:column}
energy-manager-layout .em-card{min-width:0;width:100%;display:block}
energy-manager-layout .em-tile.em-height-custom>.em-card{min-height:var(--em-card-height);box-sizing:border-box;display:flex;flex-direction:column}
energy-manager-layout .em-edithead{display:none;align-items:center;gap:3px;font-size:12px;padding:2px;background:var(--card-background-color,var(--secondary-background-color,#303030));border:1px solid var(--divider-color,#777);border-radius:6px;box-sizing:border-box;height:26px;white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,.16)}
energy-manager-layout .em-editing .em-tile{outline:1px dashed var(--divider-color,#888);outline-offset:-1px;border-radius:8px}
energy-manager-layout .em-editing .em-tile:is(:hover,:focus-within,.em-selected,.em-resizing,.em-dragging){outline-color:var(--primary-color,#03a9f4);z-index:6}
energy-manager-layout .em-editing .em-tile:is(:hover,:focus-within,.em-selected,.em-resizing,.em-dragging)>.em-edithead{display:flex;position:absolute;top:2px;right:2px;z-index:7}
energy-manager-layout .em-grip{cursor:grab;touch-action:none;font-size:16px;padding:0 3px;flex-shrink:0}
energy-manager-layout .em-grip.em-locked{display:none}
energy-manager-layout .em-edithead button.em-locked-button{color:var(--primary-color,#03a9f4)}
energy-manager-layout .em-edithead button{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;padding:0;width:22px;min-width:22px;height:22px;border:0;background:transparent;color:var(--primary-text-color);flex-shrink:0}
energy-manager-layout .em-edithead button:hover,energy-manager-layout .em-edithead button:focus-visible{background:var(--divider-color,rgba(128,128,128,.25))}
energy-manager-layout .em-edithead button ha-icon,energy-manager-layout .em-lock-indicator ha-icon{--mdc-icon-size:15px;pointer-events:none}
energy-manager-layout .em-lock-indicator{display:none}
energy-manager-layout .em-editing .em-lock-indicator{display:flex;position:absolute;top:2px;right:2px;z-index:5;align-items:center;justify-content:center;width:20px;height:20px;border-radius:5px;background:var(--card-background-color,var(--secondary-background-color,#303030));color:var(--primary-color,#03a9f4);pointer-events:none}
energy-manager-layout .em-editing .em-tile:is(:hover,:focus-within,.em-selected)>.em-lock-indicator{display:none}
energy-manager-layout .em-tile.em-dragging{opacity:.4}
energy-manager-layout .em-width-handle{display:none;position:absolute;right:-5px;top:0;bottom:0;width:12px;z-index:4;cursor:ew-resize;touch-action:none;align-items:center;justify-content:center}
energy-manager-layout .em-editing .em-tile:is(:hover,:focus-within,.em-selected,.em-resizing,.em-dragging)>.em-width-handle{display:flex}
energy-manager-layout .em-width-handle::after{content:"";width:4px;height:32px;border-radius:4px;background:var(--primary-color,#03a9f4);opacity:.75}
energy-manager-layout .em-width-handle.em-left{left:-5px;right:auto}
energy-manager-layout .em-division-grid{display:block;position:relative;min-height:0}
energy-manager-layout .em-division-grid>.em-tile,energy-manager-layout .em-division-grid>.em-fixed-tile{position:absolute;min-width:0}
energy-manager-layout .em-spanning{display:block;position:relative}
energy-manager-layout .em-spanning .em-column{position:absolute;top:0;bottom:0;pointer-events:none}
energy-manager-layout .em-spanning .em-row,energy-manager-layout .em-spanning .em-drop-end{position:absolute;pointer-events:auto}
energy-manager-layout .em-spanning .em-column-notices{display:flex;flex-direction:column}
energy-manager-layout .em-spanning .em-column-notices>.em-row{position:static}
energy-manager-layout .em-copy-dialog{max-width:min(440px,90vw);border:1px solid var(--divider-color,#777);border-radius:12px;padding:20px;background:var(--card-background-color,var(--primary-background-color));color:var(--primary-text-color)}
energy-manager-layout .em-copy-dialog::backdrop{background:rgba(0,0,0,.35)}
energy-manager-layout .em-copy-columns{display:block;margin-top:12px}
energy-manager-layout .em-copy-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:16px}
energy-manager-layout .em-alignment-guide{position:absolute;pointer-events:none;z-index:10;background:var(--primary-color,#03a9f4);opacity:.8}
energy-manager-layout .em-resize-preview{position:absolute;box-sizing:border-box;z-index:8;border:2px dashed var(--primary-color,#03a9f4);background:rgba(3,169,244,.08);border-radius:7px;pointer-events:none;display:flex;align-items:flex-start;justify-content:center;color:var(--primary-text-color);font-size:12px;padding:6px}
energy-manager-layout .em-tile.em-resizing{outline:1px dashed var(--primary-color,#03a9f4);outline-offset:2px}
energy-manager-layout .em-tile.em-resizing .em-width-handle::after{opacity:1}
energy-manager-layout .em-height-handle{display:none;position:absolute;left:12px;right:12px;bottom:0;height:16px;z-index:9;pointer-events:auto;cursor:ns-resize;touch-action:none;align-items:center;justify-content:center}
energy-manager-layout .em-height-handle.em-top{top:0;bottom:auto}
energy-manager-layout .em-editing .em-tile:is(:hover,:focus-within,.em-selected,.em-resizing,.em-dragging)>.em-height-handle{display:flex}
energy-manager-layout .em-height-handle::after{content:"";height:4px;width:32px;border-radius:4px;background:var(--primary-color,#03a9f4);opacity:.75;pointer-events:none}

energy-manager-layout .em-row.em-target{outline:2px dashed var(--primary-color,#03a9f4);outline-offset:2px;border-radius:6px}
energy-manager-layout .em-drop-end{min-height:32px;border:1px dashed transparent;border-radius:6px}
energy-manager-layout .em-editing .em-drop-end{border-color:var(--divider-color,#555)}
energy-manager-layout .em-drop-end.em-target{border:2px dashed var(--primary-color,#03a9f4)}
energy-manager-layout .em-hint{font-size:12px;opacity:.75;margin-top:9px}
@media(max-width:900px){energy-manager-layout .em-toolbar{flex-wrap:wrap}energy-manager-layout .em-tabs{flex:1 1 100%}energy-manager-layout .em-toolbar-actions{flex:1 1 100%}}
@media(max-width:590px){energy-manager-layout .em-toolbar-actions{display:none}energy-manager-layout .em-tabs{flex:1 1 100%;width:100%}}
`;
  const DEFAULT_COLUMNS=3, MAX_COLUMNS=8;
  const validColumns=n=>Number.isInteger(n)&&n>=1&&n<=MAX_COLUMNS;
  const DEVICES=['desktop','tablet','mobile'];
  const DEFAULT_DEVICE_COLUMNS={tablet:2,mobile:1};
  const validDeviceColumns=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===2&&validColumns(v.tablet)&&validColumns(v.mobile);
  const deviceColumns=(v,fallback)=>validDeviceColumns(v)?{tablet:v.tablet,mobile:v.mobile}:{tablet:fallback,mobile:fallback};
  const validDeviceLayouts=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(d=>['tablet','mobile'].includes(d)&&v[d]!==null&&typeof v[d]==='object'&&!Array.isArray(v[d])&&Object.keys(v[d]).length<=500&&Object.entries(v[d]).every(([id,p])=>id.length>0&&id.length<=120&&p!==null&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).every(k=>['col','order','span','width'].includes(k))&&(p.span===undefined||validColumns(p.span))&&(p.width===undefined||Number.isInteger(p.width)&&p.width>=1&&p.width<=12)&&Number.isInteger(p.col)&&p.col>=0&&p.col<MAX_COLUMNS&&Number.isInteger(p.order)&&p.order>=0&&p.order<=1000));
  const el=(tag,cls='',value)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(value!==undefined)node.textContent=value;return node;};
  const button=(label,fn)=>{const node=el('button','',label);node.type='button';node.addEventListener('click',fn);return node;};
  const iconButton=(name,label,fn)=>{const node=button('',fn),icon=el('ha-icon');icon.setAttribute('icon',name);node.title=label;node.setAttribute('aria-label',label);node.append(icon);return node;};
  class Layout extends HTMLElement {
    constructor(){super();this._config=null;this._configs=[];this._elements=new Map();this._profilesReady=false;this._fetching=false;this._scrollFrame=null;this._lovelace=null;this._layout={};this._hass=null;this._rev=0;this._editing=false;this._picker=false;this._catalogueOpen=false;this._pickerDevice='desktop';this._pickerSearch='';this._busy=false;this._dirty=false;this._error='';this._generation=0;this._eligibility='';this._visibleEligibility='';this._drag=null;this._profiles=[{id:'primary',name:'Overview',cards:{}}];this._activeProfile='primary';this._profileBusy=false;this._histories=new Map();this._historyLimit=40;this._device=this._deviceClass();this._onViewportChange=()=>{const next=this._deviceClass();if(next!==this._device){this._device=next;this._drag=null;this._render();}};}
    setConfig(config){
      if(!Array.isArray(config.em_card_catalogue)|| (config.cards?.length||0)!==0)
        throw new Error('Energy Manager requires em_card_catalogue and an empty native cards list. Update the dashboard YAML and layout module together.');
      this._releaseAll();
      this._generation++;this._fetching=false;this._profilesReady=false;
      this._config=config;this._configs=config.em_card_catalogue;this._layout={};this._eligibility='';this._visibleEligibility='';
      this._profiles=[{id:'primary',name:'Overview',cards:{}}];this._activeProfile='primary';
      this._histories.clear();
      this._render();this._ensureProfiles();
    }
    set cards(cards){
      if(cards?.length)console.error('Energy Manager: unexpected native cards; check dashboard YAML.');
    }
    get cards(){return [];}
    set hass(value){
      const userChanged=this._hass?.user?.id&&value?.user?.id&&this._hass.user.id!==value.user.id;
      this._hass=value;
      if(userChanged){
        this._releaseAll();this._profiles=[{id:'primary',name:'Overview',cards:{},selected:null}];
        this._activeProfile='primary';this._layout={};this._generation++;this._histories.clear();
        this._profilesReady=false;this._fetching=false;this._eligibility='';this._visibleEligibility='';
      }
      if(!this.isConnected||!this._config||!value)return;
      const signature=this._eligibilitySignature();
      if(signature!==this._eligibility||userChanged){
        this._eligibility=signature;
        if(userChanged||(this._profilesReady&&this._visibleEligibilitySignature()!==this._visibleEligibility))this._render();
      }
      for(const card of this._elements.values()){
        if(card.isConnected&&card.hass!==value)card.hass=value;
      }
      this._syncEmergencyAlerts();
      this._ensureProfiles();
      if(this._placed?.some(r=>Number.isInteger(r.h))&&this._heightFrame==null)this._heightFrame=requestAnimationFrame(()=>{this._heightFrame=null;if(this.isConnected&&!this._activeResize)for(const r of this._placed||[])if(Number.isInteger(r.h))this._applyCardHeight(r);});
    }
    get hass(){return this._hass;}
    set lovelace(value){
      this._lovelace=value;
      for(const card of this._elements.values())card.preview=!!value?.editMode;
    }
    get lovelace(){return this._lovelace;}
    set narrow(value){this._narrow=value;}
    get narrow(){return this._narrow;}
    connectedCallback(){
      window.addEventListener('resize',this._onViewportChange);
      this._device=this._deviceClass();this._render();this._ensureProfiles();
    }
    disconnectedCallback(){
      window.removeEventListener('resize',this._onViewportChange);
      if(this._scrollFrame!==null){cancelAnimationFrame(this._scrollFrame);this._scrollFrame=null;}
      this._generation++;this._fetching=false;
      this._activeResize?.();this._reflowMounted=null;this._refreshMounted=null;this._toggleMountedMode=null;this._syncMountedVisibility=null;this._placementObserver?.disconnect();if(this._placementFrame!=null)cancelAnimationFrame(this._placementFrame);this._placementFrame=null;
      this._releaseAll();this.replaceChildren();
    }
    _ensureProfiles(){
      if(this.isConnected&&this._config&&this._hass&&!this._profilesReady&&!this._fetching)this._fetch();
    }
    _releaseCard(index){
      const card=this._elements.get(index);if(!card)return;
      this._elements.delete(index);card.remove();
      card.hass=undefined;
    }
    _releaseAll(){for(const index of this._elements.keys())this._releaseCard(index);}
    _activeTab(){return this._profiles.find(t=>t.id===this._activeProfile);}
    _baseColumnCount(){const n=this._activeTab()?.columns;return validColumns(n)?n:DEFAULT_COLUMNS;}
    _deviceColumns(){return deviceColumns(this._activeTab()?.device_columns,this._baseColumnCount());}
    _viewDevice(){return this._picker?this._pickerDevice:this._device;}
    _columnCount(device=this._viewDevice()){return device==='desktop'?this._baseColumnCount():this._deviceColumns()[device]??this._baseColumnCount();}
    _columnIds(){return Array.from({length:this._columnCount()},(_,i)=>i);}
    _canArrange(){return this._device!=='mobile';}
    _deviceLayouts(){return this._activeTab()?.device_layouts||{};}
    _setColumnCount(n,device='desktop'){
      const tab=this._activeTab();if(!tab)return;
      tab.device_columns=this._deviceColumns();
      if(device==='desktop')tab.columns=n;else tab.device_columns[device]=n;
    }
    _changeColumns(n,device='desktop'){
      if(this._profileBusy||!DEVICES.includes(device)||!validColumns(n)||n===this._columnCount(device))return;
      const old=this._columnCount(device),before=this._snapshot();
      if(n<old&&Object.entries(this._activeTab()?.fractional_layouts?.[device]||{}).some(([id,p])=>this._layout[id]?.locked&&p.x+p.w>n*12)){this._error='Unlock cards in the columns being removed before reducing the column count.';this._render();return;}
      if(n<old&&Object.entries(this._activeTab()?.locked_positions?.[device]||{}).some(([id,p])=>this._layout[id]?.locked&&p.col+p.span>n)){this._error='Unlock cards in the columns being removed before reducing the column count.';this._render();return;}
      if(device==='desktop'&&n<old){
        const cards={...structuredClone(this._layout),...this._payload()};
        const selected=this._selectedIds(this._profiles.find(t=>t.id===this._activeProfile));
        const entries=Object.entries(cards).filter(([,v])=>Number.isInteger(v.col));
        const moving=entries.filter(([,v])=>v.col>=n).sort((a,b)=>a[1].col-b[1].col||a[1].order-b[1].order);
        if(moving.some(([id,v])=>v.locked&&selected.has(id))){
          this._error='Unlock cards in the columns being removed before reducing the column count.';this._render();return;
        }
        const dest=n-1;
        const remaining=entries.filter(([,v])=>v.col===dest).sort((a,b)=>a[1].order-b[1].order);
        let last=Math.max(-1,...remaining.map(([,v])=>Number.isInteger(v.order)?v.order:-1));
        if(last+moving.length>1000){remaining.forEach(([,v],i)=>{v.order=i;});last=remaining.length-1;}
        moving.forEach(([,v])=>{v.col=dest;v.order=++last;});
        this._layout=cards;
      }
      this._setColumnCount(n,device);this._error='';
      if(this._record(before)){if(!this._syncMountedVisibility?.(true))this._render();this._syncHistoryButtons();this._save();}
    }
    _desiredCards(){
      const wanted=new Set();
      for(let col=0;col<this._columnCount();col++){
        for(const index of this._fixed(col))wanted.add(index);
        for(const index of this._ordered(col)){
          if(!this._eligible(index))continue;
          wanted.add(index);
          const companion=this._companion(index);
          if(companion>=0&&this._eligible(companion))wanted.add(companion);
        }
      }
      return wanted;
    }
    _fixed(col){return this._configs.map((_,i)=>i).filter(i=>{const m=this._meta(i);return m.fixed&&Math.min(this._columnCount()-1,m.defaultColumn)===col&&this._eligible(i);}).sort((a,b)=>this._meta(a).defaultOrder-this._meta(b).defaultOrder||a-b);}
    _companion(index){const id=this._meta(index).id;return this._configs.findIndex(c=>c.view_layout?.em_companion_of===id);}
    _mountCard(index,slot){
      if(!this._eligible(index))return;
      let card=this._elements.get(index);
      if(!card){
        card=document.createElement('hui-card');
        card.hass=this._hass;card.preview=!!this._lovelace?.editMode;
        card.config=structuredClone(this._configs[index]);
        try{card.load();}
        catch(error){
          slot.append(el('div','em-error',`Unable to load ${this._meta(index).name}: ${error.message||error}`));
          console.error('Energy Manager card load failed',this._meta(index).id,error);return;
        }
        this._elements.set(index,card);
      }
      card._emResizeIndex=index;
      slot.append(card);
      if(card.hass!==this._hass)card.hass=this._hass;
    }
    _deviceClass(){const w=window.innerWidth;return w<=590?'mobile':w<=900?'tablet':'desktop';}
    _deviceHidden(state){const device=this._viewDevice();return state.locked&&state.lock_device===device?false:state.hidden||state.hidden_devices.includes(device);}
    _meta(i){const o=this._configs[i]?.view_layout||{};return{id:String(o.em_id||`card-${i}`),name:String(o.em_name||`Card ${i+1}`),fixed:!!o.em_fixed,required:!!o.em_required,defaultTab:String(o.em_default_tab||'overview'),defaultColumn:Math.max(0,Math.min(2,Number(o.em_column??i%3))),defaultOrder:Number(o.em_order??i)};}
    _conditionsMatch(conditions){if(!Array.isArray(conditions)||!this._hass?.states)return false;return conditions.every(rule=>{const state=this._hass.states[rule.entity]?.state;if(state===undefined)return false;const values=v=>(Array.isArray(v)?v:[v]).map(String);return(rule.state===undefined||values(rule.state).includes(state))&&(rule.state_not===undefined||!values(rule.state_not).includes(state));});}
    _eligible(i){const card=this._configs[i];return card?.type!=='conditional'||!Array.isArray(card.conditions)||this._conditionsMatch(card.conditions);}
    _placeableInactive(i){return ['energy-control-timer','demand-period-active-notification'].includes(this._meta(i).id);}
    _catalogueEligible(i){const card=this._configs[i],v=card?.view_layout||{};if(v.em_fixed||v.em_duplicate_of||v.em_companion_of)return false;if(Array.isArray(v.em_picker_conditions))return this._conditionsMatch(v.em_picker_conditions);return this._placeableInactive(i)||this._eligible(i);}
    _eligibilitySignature(){return this._configs.map((_,i)=>(this._eligible(i)?'1':'0')+(this._catalogueEligible(i)?'1':'0')).join('');}
    _visibleEligibilitySignature(){
      const columns=this._columnIds().map(col=>[this._fixed(col),this._ordered(col).map(index=>{
        const companion=this._companion(index);
        return [index,this._eligible(index),companion>=0&&this._eligible(companion)];
      })]);
      const picker=this._picker?this._configs.map((_,i)=>this._catalogueEligible(i)):[];
      return JSON.stringify([columns,picker]);
    }
    _defaultWidth(i){const v=Number(this._configs[i]?.view_layout?.em_width);return Number.isInteger(v)?Math.max(1,Math.min(12,v)):12;}
    _inverterCardIds(){return new Set(this._configs.map(c=>c.view_layout||{}).filter(v=>v.em_default_tab==='inverter').map(v=>v.em_duplicate_of||v.em_id).filter(Boolean));}
    _state(i){const m=this._meta(i),s=this._layout[m.id]||{};const col=Number.isInteger(s.col)?s.col:m.defaultColumn;const order=Number.isInteger(s.order)?s.order:m.defaultOrder;const inverterDefault=this._activeProfile==='inverter'&&this._inverterCardIds().has(m.id);return{col:Math.max(0,Math.min(this._baseColumnCount()-1,col)),order,span:validColumns(s.span)?s.span:1, width:(Number.isInteger(s.width)&&s.width>=1&&s.width<=12?s.width:this._defaultWidth(i)),hidden:!m.required&&(typeof s.hidden==='boolean'?s.hidden:(inverterDefault?false:this._configs[i]?.view_layout?.em_hidden===true)),hidden_devices:!m.required&&Array.isArray(s.hidden_devices)?s.hidden_devices.filter(v=>['desktop','tablet','mobile'].includes(v)):[],locked:typeof s.locked==='boolean'?s.locked:this._configs[i]?.view_layout?.em_locked===true,lock_device:['desktop','tablet','mobile'].includes(s.lock_device)?s.lock_device:null};}
    _selectedIds(tab){
      const canonical=new Map(this._configs.map(c=>[c.view_layout?.em_id,c.view_layout?.em_duplicate_of||c.view_layout?.em_id]));
      const explicit=Array.isArray(tab?.selected);
      const ids=new Set(explicit?tab.selected.map(id=>canonical.get(id)||id):[]);
      const inverterIds=this._inverterCardIds();
      for(let i=0;i<this._configs.length;i++){
        const meta=this._meta(i),v=this._configs[i]?.view_layout||{};
        if(v.em_fixed||v.em_companion_of||v.em_duplicate_of)continue;
        if(meta.required){ids.add(meta.id);continue;}
        if(explicit)continue;
        if(tab?.id==='primary'&&meta.defaultTab!=='inverter')ids.add(meta.id);
        else if(tab?.id==='inverter'&&(inverterIds.has(meta.id)||Object.prototype.hasOwnProperty.call(tab.cards||{},meta.id)))ids.add(meta.id);
        else if(tab?.id!=='primary'&&tab?.id!=='inverter')ids.add(meta.id);
      }
      return ids;
    }
    _normaliseTabs(tabs){
      const aliases=new Map(this._configs.map(c=>[c.view_layout?.em_id,c.view_layout?.em_duplicate_of]).filter(([,target])=>!!target));
      for(const tab of tabs){
        if(!validColumns(tab.columns))tab.columns=DEFAULT_COLUMNS;
        tab.device_columns=deviceColumns(tab.device_columns,tab.columns);
        if(!validDeviceLayouts(tab.device_layouts))tab.device_layouts={};
        if(!this._validPins(tab.locked_positions))tab.locked_positions={};
        if(!this._validFractional(tab.fractional_layouts))tab.fractional_layouts={};
        for(const positions of Object.values(tab.fractional_layouts))for(const [oldId,target] of aliases){if(Object.hasOwn(positions,oldId)){if(!Object.hasOwn(positions,target))positions[target]=positions[oldId];delete positions[oldId];}}
        for(const positions of Object.values(tab.locked_positions))for(const [oldId,target] of aliases){if(Object.hasOwn(positions,oldId)){if(!Object.hasOwn(positions,target))positions[target]=positions[oldId];delete positions[oldId];}}
        for(const positions of Object.values(tab.device_layouts))for(const [oldId,target] of aliases){
          if(Object.hasOwn(positions,oldId)){if(!Object.hasOwn(positions,target))positions[target]=positions[oldId];delete positions[oldId];}
        }
        if(Array.isArray(tab.selected))tab.selected=[...new Set(tab.selected.map(id=>aliases.get(id)||id))];
        for(const [oldId,target] of aliases){if(Object.prototype.hasOwnProperty.call(tab.cards||{},oldId)){
          if(!Object.prototype.hasOwnProperty.call(tab.cards,target))tab.cards[target]=tab.cards[oldId];
          delete tab.cards[oldId];
        }}
      }
      return tabs;
    }
    _eligibleItems(){const tab=this._profiles.find(t=>t.id===this._activeProfile),selected=this._selectedIds(tab);return this._configs.map((_,i)=>i).filter(i=>this._catalogueEligible(i)&&selected.has(this._meta(i).id)&&(this._eligible(i)||(this._editing&&this._placeableInactive(i))));}
    _ordered(col,includeHidden=false){
      const count=this._columnCount(),base=this._baseColumnCount();
      const items=this._eligibleItems().map(i=>({i,state:this._state(i)}))
        .filter(({state})=>includeHidden||!this._deviceHidden(state));
      items.sort((a,b)=>a.state.col-b.state.col||a.state.order-b.state.order||a.i-b.i);
      const device=this._viewDevice(),positions=device==='desktop'?{}:(this._deviceLayouts()[device]||{});
      const projected=items.map((item,index)=>{
        const id=this._meta(item.i).id,p=Object.hasOwn(positions,id)?positions[id]:null;
        return {...item,col:p?p.col%count:(count<=base?item.state.col%count:index%count),custom:!!p,order:p?p.order:index,sourceCol:p?p.col:0};
      });
      return projected.filter(item=>item.col===col).sort((a,b)=>Number(b.custom)-Number(a.custom)||a.sourceCol-b.sourceCol||a.order-b.order||a.i-b.i).map(item=>item.i);
    }
    _divisions(){return this._columnCount()*12;}
    _fractional(){return this._activeTab()?.fractional_layouts?.[this._viewDevice()]||{};}
    _validFractional(value){
      return value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).every(d=>DEVICES.includes(d)&&value[d]&&typeof value[d]==='object'&&!Array.isArray(value[d])&&Object.keys(value[d]).length<=500&&Object.entries(value[d]).every(([id,p])=>id.length>0&&id.length<=120&&p&&Object.keys(p).every(k=>['x','w','y','normal','h'].includes(k))&&(p.normal===undefined||p.normal===true)&&(p.h===undefined||(Number.isInteger(p.h)&&p.h>=40&&p.h<=10000))&&Number.isInteger(p.x)&&p.x>=0&&p.x<96&&Number.isInteger(p.w)&&p.w>=1&&p.x+p.w<=96&&Number.isInteger(p.y)&&p.y>=0&&p.y<=1000000));
    }
    _pins(){return this._activeTab()?.locked_positions?.[this._viewDevice()]||{};}
    _validPins(value){
      return value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).every(d=>DEVICES.includes(d)&&value[d]&&typeof value[d]==='object'&&!Array.isArray(value[d])&&Object.keys(value[d]).length<=500&&Object.entries(value[d]).every(([id,p])=>id.length>0&&id.length<=120&&p&&Object.keys(p).length===5&&Number.isInteger(p.col)&&p.col>=0&&p.col<MAX_COLUMNS&&validColumns(p.span)&&Number.isInteger(p.width)&&p.width>=1&&p.width<=12&&Number.isInteger(p.x)&&p.x>=0&&p.x<=11&&Number.isInteger(p.y)&&p.y>=0&&p.y<=1000000));
    }
    _pinCard(i,locked){
      const tab=this._activeTab(),id=this._meta(i).id;
      for(const r of this._placed||[])if(r.index!==undefined&&!r.fixed)this._storeFractional(r.index,r.x,r.w,Math.round(r.y));
      if(!locked){
        const pins={...tab.locked_positions};
        for(const d of DEVICES){pins[d]={...pins[d]};delete pins[d][id];}
        tab.locked_positions=pins;
      }
      this._preserveOnRender=true;
    }
    _geometry(i,col,device=this._viewDevice()){
      const state=this._state(i),p=device==='desktop'?null:this._deviceLayouts()[device]?.[this._meta(i).id];
      const span=device==='desktop'?state.span:(validColumns(p?.span)?p.span:1);
      return {col,span:Math.min(span,this._columnCount(device)-col),width:Number.isInteger(p?.width)&&p.width>=1&&p.width<=12?p.width:state.width};
    }
    _storeFractional(i,x,w,y,normal=true,height=undefined){
      const tab=this._activeTab(),device=this._viewDevice(),id=this._meta(i).id;
      const h=height===undefined?this._fractional()[id]?.h:height;
      tab.fractional_layouts={...tab.fractional_layouts,[device]:{...this._fractional(),[id]:{x,w,y:Math.max(0,Math.round(y)),...(normal?{normal:true}:{}),...(Number.isInteger(h)?{h}:{})}}};
    }
    _setFractional(i,x,w,y,height=undefined){
      if(!this._editing||!this._canArrange()||this._profileBusy||this._state(i).locked)return;
      const n=this._divisions(),entry=this._placed?.find(r=>r.index===i);
      if(!entry||!Number.isInteger(x)||!Number.isInteger(w)||x<0||w<1||x+w>n)return;
      y=Math.max(0,Math.min(1000000,Math.round(y)));
      const oldHeight=this._fractional()[this._meta(i).id]?.h;
      if(height!==undefined&&height!==null&&(!this._resizePolicy(i).vertical||!Number.isInteger(height)||height<40||height>10000))return;
      if(entry.x===x&&entry.w===w&&Math.abs(entry.y-y)<1&&(height===undefined||height===oldHeight||(height===null&&oldHeight===undefined)))return;
      const proposed=height===null?(entry.naturalHeight??entry.height):height===undefined?entry.height:height;
      if(this._blocked(i,x,w,y,proposed)){this._error='A locked card occupies this space.';this._render();return;}
      const before=this._snapshot();
      for(const r of this._placed||[])if(r.index!==undefined&&!this._meta(r.index).fixed)this._storeFractional(r.index,r.x,r.w,Math.round(r.y));
      this._storeFractional(i,x,w,y,true,height);
      this._placementPriority=i;
      this._preserveResize=height!==undefined;
      this._error='';
      if(this._record(before)){if(!this._reflowMounted?.(i))this._render();this._syncHistoryButtons();this._save();}
    }
    _blocked(i,x,w,y,height){
      return (this._placed||[]).some(r=>r.index!==i&&(r.fixed||r.locked)&&x<r.x+r.w&&r.x<x+w&&y<r.y+r.height&&r.y<y+height);
    }
    _syncHistoryButtons(){const h=this._history(),undo=this.querySelector('.em-undo'),redo=this.querySelector('.em-redo');if(undo)undo.disabled=!h.undo.length||this._profileBusy;if(redo)redo.disabled=!h.redo.length||this._profileBusy;}
    _history(){
      if(!this._histories.has(this._activeProfile))this._histories.set(this._activeProfile,{undo:[],redo:[]});
      return this._histories.get(this._activeProfile);
    }
    _snapshot(){return JSON.stringify({columns:this._baseColumnCount(),device_columns:this._deviceColumns(),device_layouts:this._deviceLayouts(),locked_positions:this._activeTab()?.locked_positions||{},fractional_layouts:this._activeTab()?.fractional_layouts||{},cards:this._layout});}
    _record(before){
      const after=this._snapshot();
      if(after===before)return false;
      const history=this._history();
      history.undo.push(before);
      if(history.undo.length>this._historyLimit)history.undo.shift();
      history.redo=[];
      return true;
    }
    _travel(direction){
      if(this._profileBusy)return;
      const history=this._history();
      const from=direction==='undo'?history.undo:history.redo;
      const to=direction==='undo'?history.redo:history.undo;
      if(!from.length)return;
      to.push(this._snapshot());
      if(to.length>this._historyLimit)to.shift();
      const snapshot=JSON.parse(from.pop());this._setColumnCount(snapshot.columns);this._activeTab().device_columns=deviceColumns(snapshot.device_columns,snapshot.columns);this._activeTab().device_layouts=snapshot.device_layouts||{};this._activeTab().locked_positions=snapshot.locked_positions||{};this._activeTab().fractional_layouts=snapshot.fractional_layouts||{};this._layout=snapshot.cards;
      if(!this._refreshMounted?.()&&!this._syncMountedVisibility?.(true))this._render();
      this._syncHistoryButtons();this._save();
    }
    _scrollSnapshot(){
      const result=[]; const seen=new Set();
      const add=node=>{if(!node||seen.has(node))return;seen.add(node);if(typeof node.scrollTop==='number')result.push({node,top:node.scrollTop,left:node.scrollLeft});};
      add(document.scrollingElement);
      let node=this;
      while(node){
        add(node);
        const parent=node.parentNode;
        if(parent){node=parent.nodeType===11&&parent.host?parent.host:parent;}
        else {const root=node.getRootNode?.();node=root?.host||null;}
      }
      return {result,windowX:window.scrollX,windowY:window.scrollY};
    }
    _restoreScroll(snapshot){
      if(!snapshot)return;
      for(const {node,top,left} of snapshot.result){
        if(node.isConnected){node.scrollTop=top;node.scrollLeft=left;}
      }
      if(window.scrollX!==snapshot.windowX||window.scrollY!==snapshot.windowY)
        window.scrollTo(snapshot.windowX,snapshot.windowY);
    }
    _buildToolbar(){
      const toolbar=el('div','em-toolbar');const saveStatus=el('span','em-status',this._error||(this._busy?'Saving layout…':this._dirty?'Unsaved layout':this._savedOnce?'Layout saved':''));saveStatus.setAttribute('role','status');toolbar.append(saveStatus);
      const tabs=el('div','em-tabs');tabs.setAttribute('role','tablist');
      for(const tab of this._profiles){
        const item=button(tab.name,()=>this._switchTab(tab.id));
        item.setAttribute('role','tab');item.setAttribute('aria-selected',String(tab.id===this._activeProfile));
        item.disabled=this._busy||this._profileBusy;tabs.append(item);
      }
      toolbar.append(tabs);
      const actions=el('div','em-toolbar-actions');if(this._device!=='mobile')toolbar.append(actions);
      if(this._editing){
        const add=button('＋ New tab',()=>{const name=prompt('Name for the new tab:');if(name?.trim())this._profileAction('create',{name:name.trim()});});
        add.disabled=this._profiles.length>=8;actions.append(add);
        const duplicate=button('Duplicate tab',()=>{const current=this._activeTab();const name=prompt('Name for the duplicated tab:',(current.name+' copy').slice(0,50));if(name?.trim())this._profileAction('duplicate',{name:name.trim()});});duplicate.disabled=this._profiles.length>=8||this._busy||this._profileBusy;actions.append(duplicate);
        actions.append(button('✎ Rename tab',()=>{const current=this._profiles.find(p=>p.id===this._activeProfile);const name=prompt('Rename tab:',current?.name||'');if(name?.trim())this._profileAction('rename',{name:name.trim()});}));
        const remove=button('✕ Delete tab',()=>{if(confirm('Delete this tab?'))this._profileAction('delete',{});});
        remove.disabled=this._activeProfile==='primary';actions.append(remove);
        actions.append(button('← Move tab',()=>this._profileAction('move',{offset:-1})));
        actions.append(button('Move tab →',()=>this._profileAction('move',{offset:1})));
        const exportBtn=button('↓ Export layout',()=>this._exportLayout());
        exportBtn.disabled=this._busy||this._profileBusy;actions.append(exportBtn);
        const fileInput=el('input');fileInput.type='file';fileInput.accept='.json,application/json';fileInput.style.display='none';
        fileInput.addEventListener('change',async()=>{const file=fileInput.files?.[0];fileInput.value='';if(file)await this._importLayout(file);});
        actions.append(fileInput);
        const importBtn=button('↑ Import layout',()=>fileInput.click());
        importBtn.disabled=this._busy||this._profileBusy;actions.append(importBtn);
      }
      const customise=button(this._editing?'✓ Finish customising':'✥ Customise',async()=>{if(this._finishing)return;if(this._editing){this._finishing=true;customise.disabled=true;for(const r of this._placed||[])if(!r.fixed&&r.index!==undefined)this._storeFractional(r.index,r.x,r.w,r.y);try{await this._save();this._preserveOnRender=true;this._editing=false;}catch(e){this._editing=true;}finally{this._finishing=false;if(!this._toggleMountedMode?.())this._render();}}else{this._editing=true;if(!this._toggleMountedMode?.())this._render();}});actions.append(customise);
      actions.append(button('☷ Show / hide',()=>{this._picker=!this._picker;this._render();}));
      if(this._editing){
        const columnSettings=el('div','em-column-settings');columnSettings.append(el('span','','Columns:'));
        for(const device of DEVICES){
          const name=device.charAt(0).toUpperCase()+device.slice(1);
          const columnLabel=el('label','em-column-setting',`${name}: `);
          const columnSelect=el('select','em-profile-select');columnSelect.setAttribute('aria-label',`${name} column count`);
          columnSelect.style.minWidth='0';columnSelect.style.width='58px';
          for(let n=1;n<=MAX_COLUMNS;n++){const option=el('option','',String(n));option.value=String(n);columnSelect.append(option);}
          columnSelect.value=String(this._columnCount(device));columnSelect.addEventListener('change',()=>this._changeColumns(Number(columnSelect.value),device));
          columnSelect.disabled=this._profileBusy;columnLabel.append(columnSelect);columnSettings.append(columnLabel);
        }
        actions.append(columnSettings);
        actions.append(button('Copy device layout',()=>this._copyDeviceDialog()));
        const history=this._history();
        const undo=button('↶ Undo',()=>this._travel('undo'));undo.classList.add('em-undo');undo.disabled=!history.undo.length||this._profileBusy;actions.append(undo);
        const redo=button('↷ Redo',()=>this._travel('redo'));redo.classList.add('em-redo');redo.disabled=!history.redo.length||this._profileBusy;actions.append(redo);
        actions.append(button('↺ Reset defaults',()=>{if(this._profileBusy)return;if(confirm('Restore desktop/tablet/mobile columns to 3/2/1 and the default arrangement and visibility of all optional cards?')){const before=this._snapshot();this._setColumnCount(DEFAULT_COLUMNS);this._activeTab().device_columns={...DEFAULT_DEVICE_COLUMNS};this._activeTab().device_layouts={};this._activeTab().locked_positions={};this._activeTab().fractional_layouts={};this._layout={};if(this._record(before)){this._render();this._save();}}}));
        actions.append(button('⟳ Reload saved',()=>{if(this._busy||this._profileBusy)return;this._dirty=false;this._histories.delete(this._activeProfile);this._fetch();}));
      }
      return toolbar;
    }
    _render(){if(!this.isConnected||!this._config)return;
      this._activeResize?.();this._reflowMounted=null;this._refreshMounted=null;this._toggleMountedMode=null;this._syncMountedVisibility=null;this._placementObserver?.disconnect();if(this._placementFrame!=null)cancelAnimationFrame(this._placementFrame);this._placementFrame=null;
      this._eligibility=this._eligibilitySignature();
      if(this._scrollFrame!==null){cancelAnimationFrame(this._scrollFrame);this._scrollFrame=null;}
      if(!this._hass||!this._profilesReady){
        this._releaseAll();this.replaceChildren(el('div','em-status','Loading Energy Manager dashboard…'));return;
      }
      if(!customElements.get('hui-card')){
        if(!this._waitingForCard){this._waitingForCard=true;customElements.whenDefined('hui-card').then(()=>{this._waitingForCard=false;this._render();});}
        return;
      }
      if(this._device==='mobile'){
        this._editing=false;this._picker=false;this._catalogueOpen=false;
      }
      this._visibleEligibility=this._visibleEligibilitySignature();
      const wanted=this._desiredCards();
      for(const index of this._elements.keys())if(!wanted.has(index))this._releaseCard(index);
      const scroll=this._scrollSnapshot();
      this.replaceChildren();const style=el('style');style.textContent=CSS;this.append(style);const root=el('div',this._editing?'em-editing':'');this.append(root);
      this._alertHost=el('div','em-emergency-alerts');root.append(this._alertHost);this._alertSignature=null;this._syncEmergencyAlerts();
      root.append(this._buildToolbar());
      if(this._picker){
        const panel=el('div','em-picker');panel.append(el('strong','','Show / hide'));
        panel.append(el('p','em-hint','Tick a card to show it on this tab for the selected device. The dashboard below previews that device’s selected cards; its column count follows the selected device setting for this tab. In Customise mode, drag cards to arrange the selected device independently. Closing Show / hide restores your actual device view.'));
        const controls=el('div','em-picker-toolbar'),tabs=el('div','em-device-tabs');
        const currentDevice=this._pickerDevice;
        for(const device of ['desktop','tablet','mobile']){
          const tab=button(device.charAt(0).toUpperCase()+device.slice(1),()=>{this._pickerDevice=device;this._drag=null;this._render();});
          tab.setAttribute('aria-pressed',String(device===currentDevice));
          tabs.append(tab);
        }
        controls.append(tabs);
        const search=el('input','em-card-search');search.type='search';search.placeholder='Search cards…';search.setAttribute('aria-label','Search cards');search.value=this._pickerSearch;
        controls.append(search);panel.append(controls);
        const options=el('div','em-options'),entries=[];
        const activeTab=this._profiles.find(t=>t.id===this._activeProfile);
        const selected=this._selectedIds(activeTab);
        for(let i=0;i<this._configs.length;i++){
          if(!this._catalogueEligible(i))continue;
          const m=this._meta(i),state=this._state(i),opt=el('label','em-option'),input=el('input');
          const included=selected.has(m.id);
          const visible=included&&(m.required||(state.locked&&state.lock_device===currentDevice)||(!state.hidden&&!state.hidden_devices.includes(currentDevice)));
          input.type='checkbox';input.setAttribute('data-em-index',String(i));input.checked=visible;
          input.disabled=m.required||(included&&state.locked&&state.lock_device===currentDevice);
          input.title='Show on '+currentDevice;input.setAttribute('aria-label','Show '+m.name+' on '+currentDevice);
          input.addEventListener('change',()=>{
            if(m.required||(selected.has(m.id)&&this._state(i).locked&&this._state(i).lock_device===currentDevice))return;
            const all=['desktop','tablet','mobile'];
            if(!selected.has(m.id)){
              if(!input.checked)return;
              selected.add(m.id);
              activeTab.selected=[...selected];
              this._layout[m.id]={...this._state(i),hidden:false,hidden_devices:all.filter(d=>d!==currentDevice)};
              if(!this._syncMountedVisibility?.())this._render();this._save();
              return;
            }
            const latest=this._state(i);
            let hiddenDevices=latest.hidden?all.filter(d=>d!==currentDevice):[...latest.hidden_devices];
            if(input.checked)hiddenDevices=hiddenDevices.filter(d=>d!==currentDevice);
            else if(!hiddenDevices.includes(currentDevice))hiddenDevices.push(currentDevice);
            this._update(i,{hidden:false,hidden_devices:hiddenDevices},currentDevice);
          });
          opt.append(input,el('span','em-option-name',m.name+(m.required?' (required)':'')));
          options.append(opt);entries.push({opt,name:m.name.toLocaleLowerCase()});
        }
        const filter=()=>{const q=this._pickerSearch.trim().toLocaleLowerCase();for(const entry of entries)entry.opt.hidden=!!q&&!entry.name.includes(q);};
        search.addEventListener('input',()=>{this._pickerSearch=search.value;filter();});filter();
        panel.append(options);root.append(panel);
      }
      const canArrange=this._editing&&this._canArrange();
      const columns=el('div','em-columns em-division-grid');root.append(columns);
      const entries=this._gridSpecs();
      for(const r of entries)this._mountGridEntry(r,columns,canArrange);
      this._placed=[];
      columns.addEventListener('pointerdown',e=>{if(this._editing&&!e.target.closest('.em-tile'))for(const tile of columns.querySelectorAll('.em-selected'))tile.classList.remove('em-selected');});
      this._placeDivisions(columns,entries,canArrange);
      if(this._placementPriority!==undefined){for(const r of this._placed||[])if(r.index!==undefined&&!r.fixed)this._storeFractional(r.index,r.x,r.w,r.y);this._placementPriority=undefined;}
      this._wireGridDrop(columns);
      if(this._editing)root.append(this._editingHint());
      this._restoreScroll(scroll);
      this._scrollFrame=requestAnimationFrame(()=>{this._scrollFrame=null;if(this.isConnected)this._restoreScroll(scroll);});
    }
    _syncEmergencyAlerts(){
      const host=this._alertHost;if(!host?.isConnected)return;
      const alerts=this._hass?.states?.['sensor.em_emergency_alerts']?.attributes?.alerts;
      const items=Array.isArray(alerts)?alerts:[];
      const signature=JSON.stringify(items);if(signature===this._alertSignature)return;
      this._alertSignature=signature;host.replaceChildren();host.hidden=!items.length;
      for(const item of items){
        const severity=['critical','warning','info','success'].includes(item.severity)?item.severity:'warning';
        const panel=el('section','em-emergency-alert '+severity);panel.setAttribute('role','alert');
        const heading=el('div','em-emergency-heading'),icon=el('ha-icon');
        icon.setAttribute('icon',severity==='critical'?'mdi:alert-octagon':severity==='warning'?'mdi:alert':severity==='success'?'mdi:check-circle':'mdi:information');
        heading.append(icon,el('strong','',severity==='critical'?'Energy Manager – Critical alert':severity==='warning'?'Energy Manager – Urgent warning':severity==='success'?'Energy Manager – Issue resolved':'Energy Manager – Important information'));
        panel.append(heading,el('strong','em-emergency-title',String(item.title||'')),el('div','em-emergency-message',String(item.message||'')));
        if(item.action_url){try{const url=new URL(item.action_url);if(url.protocol==='https:'){const link=el('a','em-emergency-link',String(item.action_label||'More information'));link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';panel.append(link);}}catch(e){}}
        if(item.updated_at){const date=new Date(item.updated_at);if(!Number.isNaN(date.getTime()))panel.append(el('div','em-emergency-date','Updated: '+date.toLocaleString()));}
        host.append(panel);
      }
    }
    _gridSpecs(){
      const count=this._columnCount(),saved=this._fractional(),pins=this._pins(),entries=[];
      for(let col=0;col<count;col++){
        for(const i of this._fixed(col)){
          entries.push({index:i,x:col*12,w:12,y:0,fixed:true});
        }
        let offset=0,legacyRow=0;
        for(const idx of this._ordered(col)){
          const g=this._geometry(idx,col),id=this._meta(idx).id,state0=this._state(idx);
          const w0=g.span>1?Math.max(1,Math.round(g.span*12*g.width/12)):g.width;
          if(offset+w0>12){offset=0;legacyRow++;}
          const legacyX=col*12+offset,row=legacyRow;
          offset=w0>=12?0:(offset+w0)%12;if(offset===0)legacyRow++;
          const pin=state0.locked?pins[id]:null,p=saved[id];
          const w=Math.min(this._divisions(),p?.w??(pin?pin.span*pin.width:w0));
          const x=Math.max(0,Math.min(this._divisions()-w,p?.x??(pin?pin.col*12+pin.x:legacyX)));
          const entry={index:idx,x,w,y:p?.y??pin?.y??0,locked:state0.locked,explicit:!!p||!!pin,normal:p?.normal===true,h:p?.h,legacyGroup:col+':'+row};
          entries.push(entry);
        }
      }
      return entries;
    }
    _resizePolicy(index){
      const value=this._configs[index]?.view_layout?.em_resize||{};
      const valid=['stretch','center','responsive','apexcharts'];
      const mode=valid.includes(value.mode)?value.mode:'stretch';
      const minChart=Number.isInteger(value.min_chart_height)&&value.min_chart_height>=40&&value.min_chart_height<=10000?value.min_chart_height:120;
      return {vertical:value.vertical!==false,mode,minChart,surfaceOwner:typeof value.surface_owner==='string'?value.surface_owner:null};
    }
    _heightCharts(host){
      const queue=[host],seen=new Set(),charts=[];
      while(queue.length){
        const node=queue.shift();if(!node||seen.has(node))continue;seen.add(node);
        if(node.localName==='apexcharts-card'){const rect=node.getBoundingClientRect();if(rect.width>0&&rect.height>0)charts.push(node);continue;}
        if(node.localName==='svg')continue;
        if(node.shadowRoot)queue.push(...node.shadowRoot.children);
        queue.push(...(node.children||[]));
      }
      return charts;
    }
    _resizeHeightCharts(info,target,measureOnly=false){
      if(info.policy.mode!=='apexcharts')return;
      const owner=info.surface.getRootNode()?.host;
      const charts=this._heightCharts(owner?.localName==='apexcharts-card'?owner:info.surface);
      if(!info.charts)info.charts=new Map();
      for(const [card,record] of info.charts)if(!charts.includes(card)||card._apexChart!==record.chart)info.charts.delete(card);
      for(const card of charts){
        const chart=card._apexChart,graph=card.shadowRoot?.querySelector('#graph');
        if(!chart?.updateOptions||!graph)continue;
        let record=info.charts.get(card);
        if(!record){
          const canvas=graph.querySelector('.apexcharts-canvas');
          const natural=canvas?.getBoundingClientRect().height||graph.getBoundingClientRect().height;
          if(natural<=0)continue;
          record={chart,natural,original:chart.w?.config?.chart?.height??'auto',last:null};info.charts.set(card,record);
        }
        const height=Math.max(Math.min(info.policy.minChart,record.natural),Math.round(record.natural+(target-info.natural)/Math.max(1,charts.length)));
        if(!measureOnly)this._queueChartHeight(record,height);
      }
    }
    _queueChartHeight(record,height){
      if(record.target===height)return;
      record.target=height;
      if(record.pending)return;
      const apply=()=>{
        const target=record.target;record.pending=true;
        let result;try{result=record.chart.updateOptions({chart:{height:target}},false,false,false);}catch(e){record.pending=false;record.target=undefined;return;}
        Promise.resolve(result).then(()=>{record.pending=false;if(record.target!==target)apply();},()=>{record.pending=false;record.target=undefined;});
      };
      apply();
    }
    _minimumSurfaceHeight(info){
      const records=[...(info.charts?.values()||[])];
      return Math.max(40,info.natural-records.reduce((sum,r)=>sum+Math.max(0,r.natural-info.policy.minChart),0));
    }
    _restoreHeightCharts(info){
      for(const record of info.charts?.values()||[]){
        this._queueChartHeight(record,record.original);
      }
      info.charts?.clear();
    }
    _heightSurface(host,policy){
      const queue=[host],seen=new Set();let fallback=null;
      while(queue.length){
        const node=queue.shift();if(!node||seen.has(node))continue;seen.add(node);
        if(node.localName==='ha-card'){const rect=node.getBoundingClientRect();if(rect.width>0&&rect.height>0){if(policy?.surfaceOwner&&node.getRootNode()?.host?.localName===policy.surfaceOwner)return node;if(!fallback)fallback=node;}continue;}
        if(node.shadowRoot)queue.push(...node.shadowRoot.children);
        queue.push(...(node.children||[]));
      }
      return fallback;
    }
    _applyCardHeight(r){
      const body=r.node.querySelector('.em-card');if(!body)return;
      const policy=this._resizePolicy(r.index),hosts=[...body.children],custom=policy.vertical&&Number.isInteger(r.h);
      if(!this._heightSurfaceCache)this._heightSurfaceCache=new WeakMap();
      if(!r.heightSurfaces)r.heightSurfaces=new Map();
      const surfaces=r.heightSurfaces;
      for(const host of hosts){const info=this._heightSurfaceCache.get(host);if(info&&!surfaces.has(host))surfaces.set(host,info);}
      for(const [host,info] of surfaces){
        if(!custom||!hosts.includes(host)||!info.surface.isConnected||this._heightSurface(host,info.policy)!==info.surface){
          this._restoreHeightCharts(info);
          for(const [key,value,priority] of info.original){if(value)info.surface.style.setProperty(key,value,priority);else info.surface.style.removeProperty(key);}
          surfaces.delete(host);this._heightSurfaceCache.delete(host);
        }
      }
      if(!custom)return;
      const active=hosts.map(host=>{
        let info=surfaces.get(host);
        if(!info){
          const hostPolicy=this._resizePolicy(host._emResizeIndex??r.index),surface=this._heightSurface(host,hostPolicy);if(!surface)return null;
          const keys=['height','min-height','max-height','overflow','box-sizing','display','flex-direction','justify-content','--em-extra-height'];
          info={host,surface,policy:hostPolicy,original:keys.map(key=>[key,surface.style.getPropertyValue(key),surface.style.getPropertyPriority(key)]),natural:Math.ceil(surface.getBoundingClientRect().height)};
          surfaces.set(host,info);this._heightSurfaceCache.set(host,info);
        }
        return info;
      }).filter(Boolean);
      if(!active.length)return;
      for(const info of active)this._resizeHeightCharts(info,info.natural,true);
      const base=active.reduce((sum,info)=>sum+this._minimumSurfaceHeight(info),0),extra=Math.max(0,r.h-base);
      for(const info of active){
        const height=Math.round(this._minimumSurfaceHeight(info)+extra/active.length),target=height+'px';
        const style=info.surface.style;
        for(const [key,value] of [['min-height',target],['box-sizing','border-box']])if(style.getPropertyValue(key)!==value)style.setProperty(key,value);
        if(info.policy.mode==='responsive'){
          const additional=Math.max(0,height-info.natural)+'px';
          if(style.getPropertyValue('--em-extra-height')!==additional)style.setProperty('--em-extra-height',additional);
        }
        const hasCharts=info.policy.mode==='apexcharts'&&!!info.charts?.size;
        if(hasCharts){for(const [key,value] of [['height',target],['max-height',target],['overflow','hidden']])if(style.getPropertyValue(key)!==value)style.setProperty(key,value);}
        info.appliedHeight=height;this._resizeHeightCharts(info,height);
        if(info.policy.mode==='center'){
          for(const [key,value] of [['display','flex'],['flex-direction','column'],['justify-content','center']])if(style.getPropertyValue(key)!==value)style.setProperty(key,value);
        }
      }
    }
    _mountGridEntry(r,columns,editing){
      if(r.fixed){const node=el('div','em-fixed-tile');this._mountCard(r.index,node);columns.append(node);r.node=node;return;}
      const tile=el('div','em-tile');tile.dataset.id=this._meta(r.index).id;
      const body=el('div','em-card');this._mountCard(r.index,body);const companion=this._companion(r.index);if(this._eligible(r.index)&&companion>=0)this._mountCard(companion,body);tile.append(body);
      this._tileControls(tile,r.index,columns,editing);r.node=tile;columns.append(tile);
    }
    _syncPickerInputs(){
      if(!this._picker)return;
      const selected=this._selectedIds(this._activeTab()),device=this._viewDevice();
      for(const input of this.querySelectorAll('.em-option input[data-em-index]')){
        const i=Number(input.getAttribute('data-em-index')),m=this._meta(i),st=this._state(i),included=selected.has(m.id);
        input.checked=included&&(m.required||!this._deviceHidden(st));input.disabled=m.required||(included&&st.locked&&st.lock_device===device);
      }
    }
    _packDivisions(entries,count,gap=9,preserve=false,priority=this._placementPriority){
      const result=[];
      const overlap=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w;
      const find=(r,min=0)=>{
        let y=Math.max(0,min);
        for(;;){
          let next=y;
          for(const o of result)if(overlap(r,o)&&y<o.y+o.height+gap-1&&y+r.height+gap>o.y+1)next=Math.max(next,o.y+o.height+gap);
          if(next===y)return y;y=next;
        }
      };
      const reserve=(r,y)=>result.push({...r,y});
      for(const r of entries.filter(r=>r.fixed))reserve(r,find(r));
      for(const r of entries.filter(r=>!r.fixed&&r.locked&&r.explicit).sort((a,b)=>a.y-b.y))reserve(r,find(r,r.y));
      const selected=priority===undefined?null:entries.find(r=>r.index===priority&&!r.fixed&&!r.locked);
      if(selected)reserve(selected,find(selected,selected.y));
      const remaining=entries.filter(r=>!r.fixed&&!(r.locked&&r.explicit)&&r!==selected);
      const ordered=remaining.map((r,i)=>({...r,sequence:i})).sort((a,b)=>(a.explicit?a.y:0)-(b.explicit?b.y:0)||a.sequence-b.sequence);
      const floors=Array(count).fill(0),groups=new Map();
      for(const r of ordered){
        const floor=Math.max(...floors.slice(r.x,r.x+r.w));
        const group=!r.explicit&&r.legacyGroup!==undefined?r.legacyGroup:null;
        const minimum=group!==null&&groups.has(group)?Math.max(floor,groups.get(group)):floor;
        const y=find(r,preserve&&r.explicit?Math.max(minimum,r.y):minimum);
        reserve(r,y);
        if(group!==null){groups.set(group,y);if(!ordered.some(o=>o.sequence>r.sequence&&!o.explicit&&o.legacyGroup===group)){const members=result.filter(o=>!o.explicit&&o.legacyGroup===group);const bottom=Math.max(...members.map(o=>o.y+o.height+gap));const left=Math.floor(r.x/12)*12;for(let j=left;j<Math.min(count,left+12);j++)floors[j]=Math.max(floors[j],bottom);}}
        for(let j=r.x;j<r.x+r.w;j++)floors[j]=Math.max(floors[j],y+r.height+gap);
      }
      return result;
    }
    _normalPositions(packed,gap=9,header=30){
      const ordered=[...packed].sort((a,b)=>a.y-b.y||a.x-b.x),placed=[];
      for(let i=0;i<ordered.length;){
        const first=ordered[i],group=[];
        while(i<ordered.length&&Math.abs(ordered[i].y-first.y)<1)group.push(ordered[i++]);
        const previous=placed.filter(p=>group.some(r=>r.x<p.x+p.w&&p.x<r.x+r.w));
        let top=first.y;
        if(previous.length){
          const virtualBottom=Math.max(...previous.map(p=>p.virtualY+p.virtualHeight+gap));
          const actualBottom=Math.max(...previous.map(p=>p.y+p.height+gap));
          top=actualBottom+Math.max(0,first.y-virtualBottom);
        }
        for(const r of group)placed.push({...r,virtualY:r.y,virtualHeight:r.height,y:top,height:Math.max(0,r.height-(r.fixed?0:header))});
      }
      return placed;
    }
    _editingHint(){return el('p','em-hint em-editing-hint','Drag ⠿ to move cards. Drag the sides to resize width, or the top and bottom to resize height. Locked cards keep their positions. Undo and Redo apply to this tab.');}
    _tileControls(tile,idx,columns,canArrange){
      for(const child of [...tile.children])if(child.classList.contains('em-edithead')||child.classList.contains('em-lock-indicator')||child.classList.contains('em-width-handle')||child.classList.contains('em-height-handle'))child.remove();
      if(!canArrange){tile.removeAttribute('tabindex');tile.classList.remove('em-selected','em-dragging','em-resizing');return;}
      const state=this._state(idx),m=this._meta(idx);
      const head=el('div','em-edithead'),grip=el('span','em-grip','⠿');
      grip.title=state.locked?'Unlock this card to move it':canArrange?'Drag this card':'Customise to move this card';
      grip.draggable=canArrange&&!state.locked;if(state.locked||!canArrange)grip.classList.add('em-locked');
      head.append(grip);head.setAttribute('aria-label','Customise '+m.name);
      if(this._editing){
        const lock=iconButton(state.locked?'mdi:lock':'mdi:lock-open-variant-outline',state.locked?'Unlock card':'Lock card',()=>this._update(idx,{locked:!this._state(idx).locked,lock_device:this._state(idx).locked?null:this._viewDevice()}));
        lock.title=state.locked?'Allow this card to be moved or resized':'Prevent moving and resizing this card';if(state.locked)lock.classList.add('em-locked-button');head.append(lock);
      }
      if(!m.required&&!(state.locked&&state.lock_device===this._viewDevice()))head.append(iconButton('mdi:eye-off-outline','Hide card',()=>this._hideOnCurrentDevice(idx)));
      tile.append(head);
      if(this._editing&&state.locked){const indicator=el('span','em-lock-indicator'),icon=el('ha-icon');icon.setAttribute('icon','mdi:lock');indicator.setAttribute('aria-label','Locked card');indicator.append(icon);tile.append(indicator);}
      if(canArrange){
        tile.tabIndex=0;tile.setAttribute('aria-label',m.name);
        if(!tile._emSelectionWired){tile._emSelectionWired=true;tile.addEventListener('pointerdown',e=>{if(!this._editing||(e.pointerType!=='touch'&&e.pointerType!=='pen'))return;for(const other of columns.querySelectorAll('.em-selected'))if(other!==tile)other.classList.remove('em-selected');tile.classList.add('em-selected');});tile.addEventListener('keydown',e=>{if(e.key==='Escape'){tile.classList.remove('em-selected');tile.blur();}});}
      }
      if(canArrange&&!state.locked){
        if(this._fractional()[m.id]?.h!==undefined)head.append(iconButton('mdi:arrow-expand-vertical','Restore automatic height',()=>{const r=this._placed?.find(v=>v.index===idx);if(r)this._setFractional(idx,r.x,r.w,r.y,null);}));
        if(this._resizePolicy(idx).vertical)for(const side of ['top','bottom']){const handle=el('div','em-height-handle'+(side==='top'?' em-top':''));handle.title='Drag to resize height';handle.setAttribute('role','separator');handle.setAttribute('aria-label','Resize '+m.name+' from '+side);tile.append(handle);this._wireResize(handle,tile,idx,side,columns);}
        for(const side of ['left','right']){const handle=el('div','em-width-handle'+(side==='left'?' em-left':''));handle.title='Drag to resize in divisions';handle.setAttribute('role','separator');handle.setAttribute('aria-label','Resize '+m.name+' from '+side);tile.append(handle);this._wireResize(handle,tile,idx,side,columns);}
        grip.addEventListener('dragstart',event=>{if(this._state(idx).locked){event.preventDefault();return;}this._drag=idx;const rect=tile.getBoundingClientRect();this._dragOffset={x:event.clientX-rect.left,y:event.clientY-rect.top};tile.classList.add('em-dragging');event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',m.id);});
        grip.addEventListener('dragend',()=>{tile.classList.remove('em-dragging');this._drag=null;this._dragOffset=null;});
      }
    }
    _placeDivisions(columns,entries,editing){
      const gap=9;
      let priority=this._placementPriority,legacy=!Object.values(this._fractional()).some(p=>p.normal===true)&&entries.some(r=>r.explicit),preserve=!!this._preserveOnRender||priority===undefined;
      this._preserveOnRender=false;
      let lastWidth=-1,lastHeights=new Map(),force=true;
      const byIndex=new Map(entries.map(r=>[r.index,r]));let device=this._viewDevice(),profile=this._activeProfile,divisions=this._divisions(),visible=this._visibleEligibilitySignature();
      const setStyle=(node,key,value)=>{if(node.style[key]!==value)node.style[key]=value;};
      const place=()=>{
        if(!columns.isConnected||columns.clientWidth<=0)return false;
        const total=columns.clientWidth,pitch=(total+gap)/this._divisions(),horizontalGap=Math.min(gap,pitch/2);
        for(const r of entries){setStyle(r.node,'left',r.x*pitch+'px');setStyle(r.node,'width',Math.max(1,r.w*pitch-horizontalGap)+'px');}
        const header=30;
        for(const r of entries){if(r.fixed)continue;const custom=this._resizePolicy(r.index).vertical&&Number.isInteger(r.h);r.node.classList.toggle('em-height-custom',custom);if(custom){const value=r.h+'px';if(r.node.style.getPropertyValue('--em-card-height')!==value)r.node.style.setProperty('--em-card-height',value);}else r.node.style.removeProperty('--em-card-height');this._applyCardHeight(r);}
        const measured=entries.map(r=>{const measuredHeight=r.node.getBoundingClientRect().height;const body=r.fixed?null:r.node.querySelector('.em-card');const naturalHeight=body&&Number.isInteger(r.h)&&r.heightSurfaces?.size?Math.max(40,[...r.heightSurfaces.values()].reduce((sum,info)=>sum+this._minimumSurfaceHeight(info),0)):measuredHeight;const chartSized=this._resizePolicy(r.index).vertical&&Number.isInteger(r.h)&&[...(r.heightSurfaces?.values()||[])].some(info=>info.charts?.size);const height=chartSized?Math.max(measuredHeight,r.h,naturalHeight):measuredHeight;return {...r,naturalHeight,height:height+(legacy&&!r.fixed?header:0)};});
        if(!force&&total===lastWidth&&measured.every(r=>Math.abs((lastHeights.get(r.index)??-100)-r.height)<.25))return true;
        force=false;lastWidth=total;lastHeights=new Map(measured.map(r=>[r.index,r.height]));
        const packed=this._packDivisions(measured,this._divisions(),gap,preserve,priority);
        const displayed=legacy?this._normalPositions(packed,gap,header):packed;
        for(const r of displayed)setStyle(r.node,'top',r.y+'px');
        this._placed=displayed;
        if(priority!==undefined){
          for(const r of packed){const original=byIndex.get(r.index);if(original&&!r.fixed){original.y=r.y;original.explicit=true;}}
          preserve=true;priority=undefined;
        }
        for(const r of packed)if(r.locked&&!r.explicit){r.explicit=true;const original=byIndex.get(r.index);if(original){original.explicit=true;original.y=r.y;}this._storeFractional(r.index,r.x,r.w,r.y,!legacy);}
        setStyle(columns,'height',Math.max(editing?80:0,...displayed.map(r=>r.y+r.height))+(editing?48:0)+'px');
        return true;
      };
      const schedule=()=>{if(this._placementFrame!=null)return;this._placementFrame=requestAnimationFrame(()=>{this._placementFrame=null;place();});};
      place();
      this._reflowMounted=i=>{
        if(!columns.isConnected||!byIndex.has(i)||!editing)return false;
        const saved=this._fractional();
        if(entries.some(r=>!r.fixed&&!saved[this._meta(r.index).id]))return false;
        for(const r of entries){if(r.fixed)continue;const p=saved[this._meta(r.index).id];r.x=p.x;r.w=p.w;r.y=p.y;r.h=p.h;r.explicit=true;r.normal=true;}
        legacy=false;preserve=!!this._preserveResize;this._preserveResize=false;priority=i;force=true;
        if(!place())return false;
        const changed=byIndex.get(i);if(changed&&!changed.fixed)this._tileControls(changed.node,i,columns,editing);
        for(const r of this._placed)if(!r.fixed)this._storeFractional(r.index,r.x,r.w,r.y);
        this._placementPriority=undefined;
        return true;
      };
      this._refreshMounted=()=>{
        if(!editing||!columns.isConnected||device!==this._viewDevice()||profile!==this._activeProfile||divisions!==this._divisions()||visible!==this._visibleEligibilitySignature())return false;
        const saved=this._fractional();
        if(entries.some(r=>!r.fixed&&(!saved[this._meta(r.index).id]||saved[this._meta(r.index).id].normal!==true)))return false;
        for(const r of entries){
          if(r.fixed)continue;
          const p=saved[this._meta(r.index).id],locked=this._state(r.index).locked;
          if(r.locked!==locked||r.h!==p.h){r.locked=locked;this._tileControls(r.node,r.index,columns,editing);}
          r.x=Math.max(0,Math.min(divisions-Math.min(divisions,p.w),p.x));r.w=Math.min(divisions,p.w);r.y=p.y;r.h=p.h;r.explicit=true;r.normal=true;
        }
        legacy=false;preserve=true;priority=undefined;force=true;this._preserveOnRender=false;
        if(!place())return false;
        if(this._picker){for(const input of this.querySelectorAll('.em-option input')){const id=input.getAttribute('data-em-index');if(id!==null){const i=Number(id),st=this._state(i);input.disabled=this._meta(i).required||(st.locked&&st.lock_device===device);}}}
        return true;
      };
      this._toggleMountedMode=()=>{
        if(!columns.isConnected||device!==this._viewDevice()||profile!==this._activeProfile||divisions!==this._divisions()||visible!==this._visibleEligibilitySignature())return false;
        const root=columns.parentElement,toolbar=root?.querySelector('.em-toolbar');
        if(!root||!toolbar||columns.clientWidth<=0)return false;
        const next=this._editing&&this._canArrange();
        const saved=this._fractional();
        if(!next&&entries.some(r=>!r.fixed&&saved[this._meta(r.index).id]?.normal!==true))return false;
        editing=next;
        root.classList.toggle('em-editing',editing);
        toolbar.replaceWith(this._buildToolbar());
        root.querySelector('.em-editing-hint')?.remove();
        if(editing)root.append(this._editingHint());
        for(const r of entries){
          if(r.fixed)continue;
          this._tileControls(r.node,r.index,columns,editing);
          if(!editing){const p=saved[this._meta(r.index).id];r.x=p.x;r.w=p.w;r.y=p.y;r.h=p.h;r.explicit=true;r.normal=true;}
        }
        if(!editing){legacy=false;preserve=true;priority=undefined;}
        this._preserveOnRender=false;
        force=true;place();
        return true;
      };
      this._syncMountedVisibility=(allowColumnChange=false,allowTabChange=false)=>{
        if(!columns.isConnected||columns.clientWidth<=0||(!allowTabChange&&(device!==this._viewDevice()||profile!==this._activeProfile))||(!allowColumnChange&&divisions!==this._divisions()))return false;
        const tabChanged=profile!==this._activeProfile;
        const root=columns.parentElement;
        if(allowTabChange&&!root)return false;
        device=this._viewDevice();profile=this._activeProfile;divisions=this._divisions();
        const specs=this._gridSpecs(),nextIds=new Set(specs.map(r=>r.index)),wanted=this._desiredCards();
        const scroll=this._scrollSnapshot();
        for(const r of entries){if(!nextIds.has(r.index)){this._placementObserver?.unobserve(r.node);r.node.remove();byIndex.delete(r.index);}}
        for(const index of this._elements.keys())if(!wanted.has(index))this._releaseCard(index);
        const next=[];
        for(const spec of specs){
          const old=byIndex.get(spec.index);
          if(old){const changedLock=old.locked!==spec.locked||old.h!==spec.h;Object.assign(old,spec);if(!old.fixed){const body=old.node.querySelector('.em-card'),companion=this._companion(old.index);if(body){if(this._eligible(old.index)&&!this._elements.has(old.index))this._mountCard(old.index,body);if(companion>=0&&wanted.has(companion)&&!this._elements.has(companion))this._mountCard(companion,body);}}if(tabChanged)old.node.classList.remove('em-selected','em-dragging','em-resizing');if((tabChanged||changedLock)&&!old.fixed)this._tileControls(old.node,old.index,columns,editing);next.push(old);}
          else{this._mountGridEntry(spec,columns,editing);byIndex.set(spec.index,spec);this._placementObserver?.observe(spec.node);next.push(spec);}
        }
        entries.splice(0,entries.length,...next);
        if(allowTabChange){root.querySelector('.em-picker')?.remove();for(const marker of columns.querySelectorAll('.em-resize-preview,.em-alignment-guide'))marker.remove();}
        if(allowColumnChange||allowTabChange){const toolbar=root?.querySelector('.em-toolbar');if(toolbar)toolbar.replaceWith(this._buildToolbar());}
        visible=this._visibleEligibilitySignature();this._visibleEligibility=visible;
        legacy=!Object.values(this._fractional()).some(p=>p.normal===true)&&entries.some(r=>r.explicit);
        preserve=true;priority=undefined;force=true;this._preserveOnRender=false;this._placementPriority=undefined;
        if(!place())return false;
        this._syncPickerInputs();this._restoreScroll(scroll);
        return true;
      };
      this._placementObserver=new ResizeObserver(schedule);this._placementObserver.observe(columns);
      for(const r of entries)this._placementObserver.observe(r.node);
    }
    _clearAlignmentGuides(columns){
      for(const guide of columns.querySelectorAll('.em-alignment-guide'))guide.remove();
    }
    _alignmentGuides(columns,i,x,w,y,height,pitch){
      const gap=Math.min(9,pitch/2),left=x*pitch,right=(x+w)*pitch-gap,bottom=y+height;
      const xs=new Set(),ys=new Set();
      for(const r of this._placed||[]){
        if(r.index===i||r.height<=0)continue;
        const l=r.x*pitch,rr=(r.x+r.w)*pitch-gap,b=r.y+r.height;
        for(const edge of [left,right])if([l,rr].some(v=>Math.abs(v-edge)<1))xs.add(edge);
        for(const edge of [y,bottom])if([r.y,b].some(v=>Math.abs(v-edge)<1))ys.add(edge);
      }
      const specs=[...[...xs].map(v=>({left:v+'px',top:'0px',width:'1px',height:Math.max(columns.clientHeight,bottom)+'px'})),...[...ys].map(v=>({left:'0px',top:v+'px',width:columns.clientWidth+'px',height:'1px'}))];
      const existing=[...columns.querySelectorAll('.em-alignment-guide')];
      for(let j=0;j<specs.length;j++){const node=existing[j]||el('div','em-alignment-guide');Object.assign(node.style,specs[j]);if(!node.isConnected)columns.append(node);}
      for(let j=specs.length;j<existing.length;j++)existing[j].remove();
    }
    _snapDrop(i,x,w,y,height){
      const nearby=(this._placed||[]).filter(r=>r.index!==i&&r.height>0&&x<=r.x+r.w&&r.x<=x+w);
      const candidates=[0,...nearby.flatMap(r=>[r.y,r.y+r.height+9,r.y-height-9])].filter(v=>v>=0&&Math.abs(v-y)<=24).sort((a,b)=>Math.abs(a-y)-Math.abs(b-y));
      const aligned=candidates.find(v=>!this._blocked(i,x,w,v,height));
      return Math.max(0,Math.round(aligned??y));
    }
    _wireGridDrop(columns){
      let marker=null;
      const clear=()=>{marker?.remove();marker=null;this._clearAlignmentGuides(columns);};
      const locate=e=>{
        const r=this._placed?.find(r=>r.index===this._drag);
        if(!r)return null;
        const b=columns.getBoundingClientRect(),pitch=(b.width+9)/this._divisions();
        const offset=this._dragOffset||{x:0,y:0};
        const x=Math.max(0,Math.min(this._divisions()-r.w,Math.round((e.clientX-b.left-offset.x)/pitch)));
        const y=this._snapDrop(r.index,x,r.w,Math.max(0,e.clientY-b.top-offset.y),r.height);
        return {x,w:r.w,y,height:r.height,pitch};
      };
      columns.addEventListener('dragover',e=>{
        if(!this._editing||this._drag===null||this._state(this._drag).locked)return;
        e.preventDefault();const p=locate(e);
        if(!p||this._blocked(this._drag,p.x,p.w,p.y,p.height)){e.dataTransfer.dropEffect='none';clear();return;}
        e.dataTransfer.dropEffect='move';
        if(!marker){marker=el('div','em-resize-preview');columns.append(marker);}
        Object.assign(marker.style,{left:p.x*p.pitch+'px',top:p.y+'px',width:Math.max(1,p.w*p.pitch-Math.min(9,p.pitch/2))+'px',height:Math.max(1,p.height)+'px',padding:'0'});
        this._alignmentGuides(columns,this._drag,p.x,p.w,p.y,p.height,p.pitch);
      });
      columns.addEventListener('dragleave',e=>{if(!columns.contains(e.relatedTarget))clear();});
      columns.addEventListener('drop',e=>{if(!this._editing||this._drag===null)return;e.preventDefault();const i=this._drag,p=locate(e);this._drag=null;this._dragOffset=null;clear();if(i!==null&&p)this._setFractional(i,p.x,p.w,p.y);});
      columns.addEventListener('dragend',clear);
    }
    _wireResize(handle,tile,i,side,columns){
      handle.addEventListener('pointerdown',event=>{
        if(!this._editing||event.button!==0||this._state(i).locked||this._profileBusy)return;
        const placed=this._placed?.find(r=>r.index===i);if(!placed||this._activeResize)return;
        const original={...placed};
        event.preventDefault();event.stopPropagation();
        const pitch=(columns.clientWidth+9)/this._divisions(),startX=event.clientX;
        const overlay=el('div','em-resize-preview');columns.append(overlay);
        const vertical=side==='top'||side==='bottom',startY=event.clientY;
        const policy=this._resizePolicy(i),autoCharts=vertical&&policy.mode==='apexcharts'&&!Number.isInteger(original.h)?this._heightCharts(tile):[];
        const reducible=autoCharts.reduce((sum,card)=>{const graph=card.shadowRoot?.querySelector('#graph .apexcharts-canvas');return sum+Math.max(0,(graph?.getBoundingClientRect().height||0)-policy.minChart);},0);
        const minHeight=Math.min(10000,Math.max(40,Math.ceil((original.naturalHeight??original.height)-reducible)));
        let x=original.x,w=original.w,y=original.y,h=original.height;
        const preview=()=>{
          Object.assign(overlay.style,{left:x*pitch+'px',top:y+'px',width:Math.max(1,w*pitch-Math.min(9,pitch/2))+'px',height:h+'px'});
          overlay.textContent=vertical?Math.round(h)+' px':w+' divisions';
          overlay.style.borderColor=this._blocked(i,x,w,y,h)?'var(--error-color,#ef5350)':'var(--primary-color,#03a9f4)';
          this._alignmentGuides(columns,i,x,w,y,h,pitch);
        };
        const move=e=>{
          if(e.pointerId!==event.pointerId)return;
          e.preventDefault();
          if(vertical){const dy=e.clientY-startY,bottom=original.y+original.height;let edge=side==='top'?original.y+dy:bottom+dy;const edges=(this._placed||[]).filter(r=>r.index!==i).flatMap(r=>[r.y,r.y+r.height,r.y-9,r.y+r.height+9]);const snap=edges.filter(v=>Math.abs(v-edge)<=16).sort((a,b)=>Math.abs(a-edge)-Math.abs(b-edge))[0];if(snap!==undefined)edge=snap;if(side==='top'){y=Math.round(Math.max(0,bottom-10000,Math.min(bottom-minHeight,edge)));h=Math.round(bottom-y);}else h=Math.round(Math.max(minHeight,Math.min(10000,edge-original.y)));preview();return;}
          const delta=Math.round((e.clientX-startX)/pitch);
          if(side==='left'){x=Math.max(0,Math.min(original.x+original.w-1,original.x+delta));w=original.x+original.w-x;}
          else w=Math.max(1,Math.min(this._divisions()-x,original.w+delta));
          preview();
        };
        const finish=(e,cancelled=false)=>{
          if(e.pointerId!==event.pointerId)return;
          window.removeEventListener('pointermove',move,true);window.removeEventListener('pointerup',up,true);window.removeEventListener('pointercancel',cancel,true);window.removeEventListener('blur',abort);this._activeResize=null;
          overlay.remove();this._clearAlignmentGuides(columns);tile.classList.remove('em-resizing');
          if(!cancelled&&tile.isConnected&&(x!==original.x||w!==original.w||Math.abs(y-original.y)>=1||Math.abs(h-original.height)>=1))this._setFractional(i,x,w,y,vertical?Math.round(h):undefined);
        };
        const up=e=>{move(e);finish(e);},cancel=e=>finish(e,true),abort=()=>finish(event,true);
        this._activeResize=abort;tile.classList.add('em-resizing');preview();
        window.addEventListener('pointermove',move,{capture:true,passive:false});window.addEventListener('pointerup',up,true);window.addEventListener('pointercancel',cancel,true);window.addEventListener('blur',abort);
      });
    }
    _hideOnCurrentDevice(i){const st=this._state(i),device=this._viewDevice();if(st.locked&&st.lock_device===device)return;const hiddenDevices=st.hidden?DEVICES.filter(d=>d!==device):[...st.hidden_devices];if(!hiddenDevices.includes(device))hiddenDevices.push(device);this._update(i,{hidden:false,hidden_devices:hiddenDevices},device);}
    _update(i,update,visibilityDevice=this._viewDevice()){if(this._profileBusy||this._state(i).locked&&('width' in update||'col' in update||'order' in update))return;if(this._state(i).locked&&this._state(i).lock_device===visibilityDevice&&('hidden' in update||'hidden_devices' in update))return;const snapshot=this._snapshot();const m=this._meta(i);const next={...this._state(i),...update};if(typeof update.locked==='boolean')this._pinCard(i,update.locked);if(update.locked===true){const current=visibilityDevice;const all=['desktop','tablet','mobile'];next.hidden_devices=next.hidden?all.filter(d=>d!==current):[...next.hidden_devices];next.hidden=false;next.hidden_devices=next.hidden_devices.filter(d=>d!==current);}if(next.locked&&next.lock_device){next.hidden_devices=next.hidden_devices.filter(d=>d!==next.lock_device);}
      this._layout[m.id]=next;if(this._record(snapshot)){const refreshed=typeof update.locked==='boolean'?this._refreshMounted?.():('hidden' in update||'hidden_devices' in update)?this._syncMountedVisibility?.():false;if(!refreshed)this._render();this._syncHistoryButtons();this._save();}}
    _migrationSpecs(){
      const specs=[];
      for(let i=0;i<this._configs.length;i++){
        const m=this._meta(i),v=this._configs[i]?.view_layout||{};
        if(m.fixed)continue;
        const aliases=[...(Array.isArray(v.em_previous_ids)?v.em_previous_ids:[]),...(typeof v.em_previous_id==='string'?[v.em_previous_id]:[])];
        specs.push({id:m.id,col:m.defaultColumn,order:Math.max(0,Math.min(1000,Math.trunc(m.defaultOrder)||0)),width:this._defaultWidth(i),hidden:!m.required&&v.em_hidden===true,hidden_devices:[],required:m.required,locked:v.em_locked===true,aliases:[...new Set(aliases.filter(a=>typeof a==='string'&&a!==m.id))]});
      }
      return specs;
    }
    _switchTab(id){
      if(this._busy||this._profileBusy||id===this._activeProfile)return;
      const tab=this._profiles.find(t=>t.id===id);if(!tab)return;
      this._activeProfile=id;this._layout=structuredClone(tab.cards||{});this._picker=false;this._catalogueOpen=false;this._drag=null;this._dragOffset=null;if(!this._syncMountedVisibility?.(true,true))this._render();
    }
    async _fetch(){
      if(!this.isConnected||!this._config||!this._hass)return;
      const generation=++this._generation;this._fetching=true;
      try{
        if(!this._hass.callWS)throw new Error('Home Assistant connection unavailable');
        const response=await this._hass.callWS({type:'em_dashboard_tabs/get'});
        if(generation!==this._generation||!this.isConnected||this._dirty||this._busy)return;
        this._rev=response.revision||0;
        const tabs=this._normaliseTabs(Array.isArray(response.tabs)?response.tabs:[]);
        this._profiles=tabs.length?tabs:[{id:'primary',name:'Overview',cards:{}}];
        this._activeProfile=this._profiles[0].id;
        this._layout=structuredClone(this._profiles[0].cards||{});
        this._histories.clear();this._error='';this._profilesReady=true;this._render();
      }catch(e){
        if(generation!==this._generation||!this.isConnected)return;
        this._error='Could not load user tabs: '+(e.message||e);this._profilesReady=true;this._render();
      }finally{if(generation===this._generation)this._fetching=false;}
    }
    async _profileAction(action,params){
      if(this._busy||this._profileBusy||this._finishing)return;
      const previous=structuredClone(this._profiles);
      const oldId=this._activeProfile;
      const active=this._profiles.find(t=>t.id===this._activeProfile);
      if(!active)return;
      if(action==='create'){
        if(this._profiles.length>=8)return;
        const name=params.name?.trim();if(!name||name.length>50)return;
        const id='tab-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
        const cards={};for(let i=0;i<this._configs.length;i++){
          const m=this._meta(i);if(!m.fixed)cards[m.id]={col:m.defaultColumn,order:m.defaultOrder,width:this._defaultWidth(i),hidden:!m.required,hidden_devices:[],locked:false,lock_device:null};
        }
        this._profiles.push({id,name,columns:DEFAULT_COLUMNS,device_columns:{...DEFAULT_DEVICE_COLUMNS},cards,selected:[...this._selectedIds({id,selected:[]})]});this._activeProfile=id;this._layout=structuredClone(cards);
      }else if(action==='duplicate'){
        if(this._profiles.length>=8)return;
        const name=params.name?.trim();if(!name||name.length>50)return;
        const id='tab-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
        const copy=structuredClone(active);
        copy.id=id;copy.name=name;copy.cards=structuredClone({...this._layout,...this._payload()});copy.selected=[...this._selectedIds(active)];
        const device=this._viewDevice(),positions={...(copy.fractional_layouts?.[device]||{})};
        for(const r of this._placed||[]){if(r.fixed)continue;const key=this._meta(r.index).id,p=positions[key];positions[key]={x:r.x,w:r.w,y:Math.round(r.y),normal:true,...(Number.isInteger(p?.h)?{h:p.h}:{})};}
        copy.fractional_layouts={...copy.fractional_layouts,[device]:positions};
        this._profiles.splice(this._profiles.indexOf(active)+1,0,copy);this._activeProfile=id;this._layout=structuredClone(copy.cards);
      }else if(action==='rename'){
        const name=params.name?.trim();if(!name||name.length>50)return;active.name=name;
      }else if(action==='delete'){
        if(active.id==='primary')return;
        this._profiles=this._profiles.filter(t=>t.id!==active.id);
        this._activeProfile=this._profiles[0].id;this._layout=structuredClone(this._profiles[0].cards);
      }else if(action==='move'){
        const index=this._profiles.indexOf(active),dest=index+params.offset;
        if(dest<0||dest>=this._profiles.length)return;
        this._profiles.splice(index,1);this._profiles.splice(dest,0,active);
      }else return;
      this._render();
      try{await this._save();}
      catch(e){this._profiles=previous;this._activeProfile=oldId;this._layout=structuredClone(previous.find(t=>t.id===oldId)?.cards||{});this._error='Tab change failed: '+(e.message||e);this._render();}
    }
    _copyDeviceDialog(){
      if(!this._editing||this._busy||this._profileBusy||this._finishing||this._activeResize)return;
      const source=this._viewDevice(),profile=this._activeProfile,root=this;
      const dialog=el('dialog','em-copy-dialog'),heading=el('h3','','Copy device layout');
      dialog.append(heading,el('p','',`Copy the current ${source} layout to another device layout on this tab.`));
      const label=el('label','','Destination: '),select=el('select','em-profile-select');
      for(const d of DEVICES.filter(v=>v!==source)){const option=el('option','',d.charAt(0).toUpperCase()+d.slice(1));option.value=d;select.append(option);}
      label.append(select);dialog.append(label);
      const columnLabel=el('label','em-copy-columns'),copyColumns=el('input');copyColumns.type='checkbox';copyColumns.checked=true;columnLabel.append(copyColumns,document.createTextNode(' Copy column count (preserve card widths and alignment)'));dialog.append(columnLabel);
      dialog.append(el('p','','Replaces the destination layout, including card visibility and custom heights. Locked cards are retained. If column counts differ, card widths and positions are rounded to fit. Undo is available.'));
      const actions=el('div','em-copy-actions');
      actions.append(button('Cancel',()=>dialog.close()),button('Copy layout',()=>{const destination=select.value;dialog.close();if(root._activeProfile===profile&&root._viewDevice()===source)root._copyDeviceLayout(destination,copyColumns.checked);}));
      dialog.append(actions);dialog.addEventListener('close',()=>dialog.remove(),{once:true});this.append(dialog);dialog.showModal();
    }
    _copyDeviceLayout(destination,copyColumns=true){
      const source=this._viewDevice(),tab=this._activeTab();
      if(!tab||!this._editing||this._busy||this._profileBusy||this._finishing||!DEVICES.includes(destination)||destination===source)return false;
      const before=this._snapshot(),sourceCount=this._columnCount(source),destinationCount=this._columnCount(destination),sourceDivisions=sourceCount*12,targetDivisions=(copyColumns?sourceCount:destinationCount)*12;
      if(copyColumns&&sourceCount!==destinationCount){
        const selected=this._selectedIds(tab);
        if(this._configs.some((_,i)=>{const m=this._meta(i);return !m.fixed&&selected.has(m.id)&&this._state(i).locked;})){this._error='Unlock cards before copying a different column count, or untick Copy column count.';this._saveStatus();return false;}
        if(destination==='desktop'&&sourceCount<destinationCount){const cards={...structuredClone(this._layout),...this._payload()};for(const card of Object.values(cards))if(Number.isInteger(card.col))card.col=Math.min(card.col,sourceCount-1);this._layout=cards;}
        this._setColumnCount(sourceCount,destination);
      }
      const sourcePositions=structuredClone(tab.fractional_layouts?.[source]||{}),targetPositions=structuredClone(tab.fractional_layouts?.[destination]||{});
      for(const r of this._placed||[]){if(r.fixed)continue;const id=this._meta(r.index).id,p=sourcePositions[id];sourcePositions[id]={x:r.x,w:r.w,y:Math.round(r.y),normal:true,...(Number.isInteger(p?.h)?{h:p.h}:{})};}
      const selected=this._selectedIds(tab);
      const legacy=structuredClone(tab.device_layouts?.[destination]||{});
      const pins=structuredClone(tab.locked_positions?.[destination]||{});
      for(let i=0;i<this._configs.length;i++){
        const m=this._meta(i),st=this._state(i);
        if(m.fixed||!selected.has(m.id)||st.locked)continue;
        const p=sourcePositions[m.id];
        delete targetPositions[m.id];delete legacy[m.id];delete pins[m.id];
        if(p?.normal===true){
          const x=Math.max(0,Math.min(targetDivisions-1,Math.round(p.x*targetDivisions/sourceDivisions)));
          const right=Math.max(x+1,Math.min(targetDivisions,Math.round((p.x+p.w)*targetDivisions/sourceDivisions)));
          targetPositions[m.id]={x,w:right-x,y:p.y,normal:true,...(Number.isInteger(p.h)?{h:p.h}:{})};
        }
        if(!m.required){
          const hidden=st.hidden||st.hidden_devices.includes(source);
          const hiddenDevices=st.hidden?DEVICES.filter(d=>d!==destination):st.hidden_devices.filter(d=>d!==destination);
          if(hidden)hiddenDevices.push(destination);
          this._layout[m.id]={...st,hidden:false,hidden_devices:[...new Set(hiddenDevices)]};
        }
      }
      tab.fractional_layouts={...tab.fractional_layouts,[destination]:targetPositions};
      tab.locked_positions={...tab.locked_positions,[destination]:pins};
      if(destination!=='desktop')tab.device_layouts={...tab.device_layouts,[destination]:legacy};
      this._error='';
      if(!this._record(before))return false;
      const toolbar=this.querySelector('.em-toolbar');if(toolbar)toolbar.replaceWith(this._buildToolbar());
      this._syncHistoryButtons();this._save();return true;
    }
    _exportLayout(){
      if(this._busy||this._profileBusy){this._error='Finish saving the layout before exporting.';this._render();return;}
      const name=this._profiles.find(p=>p.id===this._activeProfile)?.name||'Overview';
      const data={format:'energy-manager-layout-profile',version:5,name,columns:this._baseColumnCount(),device_columns:this._deviceColumns(),device_layouts:this._deviceLayouts(),locked_positions:this._activeTab()?.locked_positions||{},fractional_layouts:this._activeTab()?.fractional_layouts||{},cards:this._payload()};
      const blob=new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'});
      const url=URL.createObjectURL(blob);
      const link=el('a');
      const safe=name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,50)||'layout';
      link.href=url;link.download=`energy-manager-layout-${safe}.json`;
      document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    }
    async _importLayout(file){
      if(this._busy||this._profileBusy){this._error='Finish saving the current layout before importing.';this._render();return;}
      try{
        if(file.size>300000)throw new Error('File is too large (300 KB maximum).');
        const data=JSON.parse(await file.text());
        if(!data||Array.isArray(data)||typeof data!=='object'||data.format!=='energy-manager-layout-profile'||![1,2,3,4,5].includes(data.version)||!data.cards||Array.isArray(data.cards)||typeof data.cards!=='object')
          throw new Error('Not a supported Energy Manager layout export (format version 1, 2, 3, 4 or 5).');
        const columns=data.columns===undefined?DEFAULT_COLUMNS:data.columns;
        if(!validColumns(columns))throw new Error('Invalid column count (must be 1–8).');
        if(data.device_columns!==undefined&&!validDeviceColumns(data.device_columns))throw new Error('Invalid tablet/mobile column count (must be 1–8).');
        const device_columns=deviceColumns(data.device_columns,columns);
        if(data.device_layouts!==undefined&&!validDeviceLayouts(data.device_layouts))throw new Error('Invalid device card positions.');
        const device_layouts=data.device_layouts||{};
        if(data.locked_positions!==undefined&&!this._validPins(data.locked_positions))throw new Error('Invalid locked card positions.');
        const locked_positions=data.locked_positions||{};
        if(data.fractional_layouts!==undefined&&!this._validFractional(data.fractional_layouts))throw new Error('Invalid fractional layout.');
        const fractional_layouts=data.fractional_layouts||{};
        if(Object.keys(data.cards).length>500)throw new Error('Too many cards in layout file.');
        const known=new Map(this._configs.map((_,i)=>[this._meta(i).id,this._meta(i)]));
        const cards={};let ignored=0;
        for(const [id,value] of Object.entries(data.cards)){
          const meta=known.get(id);
          if(!meta||meta.fixed){ignored++;continue;}
          if(!value||Array.isArray(value)||typeof value!=='object'||(value.locked!==undefined&&typeof value.locked!=='boolean')||
             !Number.isInteger(value.col)||value.col<0||value.col>=columns||
             !Number.isInteger(value.order)||value.order<0||value.order>1000||
             !Number.isInteger(value.width)||value.width<1||value.width>12||(value.span!==undefined&&!validColumns(value.span))||
             typeof value.hidden!=='boolean'||(value.hidden_devices!==undefined&&(!Array.isArray(value.hidden_devices)||value.hidden_devices.some(v=>!['desktop','tablet','mobile'].includes(v)))))
            throw new Error(`Invalid position, width or visibility for card: ${id}`);
          cards[id]={col:value.col,order:value.order,width:value.width,span:value.span??1,hidden:meta.required?false:value.hidden,hidden_devices:meta.required?[]:[...new Set(value.hidden_devices||[])],locked:value.locked===true,lock_device:['desktop','tablet','mobile'].includes(value.lock_device)?value.lock_device:null};
        }
        if(!Object.keys(cards).length)throw new Error('No compatible cards were found in this layout.');
        const suggested=String(data.name||'Imported layout').slice(0,50);
        const input=prompt(`Import ${Object.keys(cards).length} cards as a new profile${ignored?` (${ignored} unavailable/fixed cards ignored)`:''}.\nName for the imported profile:`,suggested);
        if(input===null)return;
        const name=input.trim();
        if(!name||name.length>50)throw new Error('Profile name must be 1–50 characters.');
        if(this._profiles.length>=8)throw new Error('Maximum of eight tabs reached.');
        const id='tab-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
        const previous=structuredClone(this._profiles),oldId=this._activeProfile;
        for(const positions of [...Object.values(device_layouts),...Object.values(locked_positions),...Object.values(fractional_layouts)])for(const id of Object.keys(positions))if(!Object.hasOwn(cards,id))delete positions[id];
        this._profiles.push({id,name,columns,device_columns,device_layouts,locked_positions,fractional_layouts,cards,selected:Object.keys(cards)});
        this._activeProfile=id;this._layout=structuredClone(cards);this._render();
        try{await this._save();}
        catch(error){
          this._profiles=previous;this._activeProfile=oldId;
          this._layout=structuredClone(previous.find(t=>t.id===oldId)?.cards||{});
          throw error;
        }
      }catch(e){this._error='Import failed: '+(e.message||e);this._render();}
    }
    _payload(){
      const result={};
      for(let i=0;i<this._configs.length;i++){
        const m=this._meta(i);
        if(m.fixed)continue;
        const st=this._state(i);
        result[m.id]={col:st.col,order:st.order,width:st.width,span:st.span,hidden:st.hidden,hidden_devices:st.hidden_devices,locked:st.locked,lock_device:st.lock_device};
      }
      return result;
    }
    _saveStatus(){
      const status=this.querySelector('.em-status');
      if(status)status.textContent=this._error||(this._busy?'Saving layout…':this._dirty?'Unsaved layout':this._savedOnce?'Layout saved':'');
      for(const item of this.querySelectorAll('.em-tabs [role="tab"]'))item.disabled=this._busy||this._profileBusy;
    }
    _save(){
      this._dirty=true;
      if(this._savePromise)return this._savePromise;
      this._busy=true;this._error='';this._saveStatus();
      this._savePromise=Promise.resolve().then(async()=>{
        while(this._dirty){
          this._dirty=false;
          const current=this._activeTab();
          if(current){current.columns=this._baseColumnCount();current.device_columns=this._deviceColumns();current.cards={...this._layout,...this._payload()};}
          const tabs=JSON.parse(JSON.stringify(this._profiles)),revision=this._rev;
          const result=await this._hass.callWS({type:'em_dashboard_tabs/save',tabs,revision});
          if(!Number.isInteger(result?.revision)||result.revision!==revision+1)throw new Error('Invalid save acknowledgement');
          this._rev=result.revision;
          const saved=await this._hass.callWS({type:'em_dashboard_tabs/get'});
          if(saved?.revision!==this._rev||!Array.isArray(saved.tabs))throw new Error('Saved layout could not be verified');
          for(const tab of tabs){
            const actual=saved.tabs.find(t=>t.id===tab.id);
            if(!actual)throw new Error('Saved tab is missing: '+tab.name);
            for(const [device,positions] of Object.entries(tab.fractional_layouts||{})){
              for(const [id,p] of Object.entries(positions)){
                const q=actual.fractional_layouts?.[device]?.[id];
                if(!q||q.x!==p.x||q.w!==p.w||q.y!==p.y||q.normal!==p.normal||q.h!==p.h)throw new Error('Saved card position missing or changed: '+id+' ('+device+'). Check that tabs.py is current and Home Assistant has been restarted.');
              }
            }
          }
          this._savedOnce=true;this._error='';
        }
      }).catch(e=>{this._dirty=true;this._error='Save failed: '+(e.message||e);throw e;}).finally(()=>{this._busy=false;this._savePromise=null;this._saveStatus();});
      this._savePromise.catch(()=>{});
      return this._savePromise;
    }
  }
  customElements.define(TAG,Layout);
})();
