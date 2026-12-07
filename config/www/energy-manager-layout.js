(() => {
  const TAG = 'energy-manager-layout';
  if (customElements.get(TAG)) return;
  const CSS = `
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
energy-manager-layout .em-edithead{display:none;align-items:center;gap:4px;font-size:12px;padding:3px 4px;background:var(--secondary-background-color,#303030);border:1px dashed var(--divider-color,#777);border-radius:7px 7px 0 0;min-height:30px}
energy-manager-layout .em-editing .em-edithead{display:flex}
energy-manager-layout .em-title{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;font-weight:600}
energy-manager-layout .em-grip{cursor:grab;touch-action:none;font-size:16px;padding:1px 5px}
energy-manager-layout .em-grip.em-locked{cursor:not-allowed;opacity:.35}
energy-manager-layout .em-edithead button.em-locked-button{background:var(--secondary-background-color,#303030);font-weight:600}
energy-manager-layout .em-edithead button{padding:2px 5px;font-size:12px;min-width:25px}
energy-manager-layout .em-tile.em-dragging{opacity:.4}
energy-manager-layout .em-width-handle{display:none;position:absolute;right:-5px;top:30px;bottom:0;width:12px;z-index:4;cursor:ew-resize;touch-action:none;align-items:center;justify-content:center}
energy-manager-layout .em-editing .em-width-handle{display:flex}
energy-manager-layout .em-width-handle::after{content:"";width:4px;height:32px;border-radius:4px;background:var(--primary-color,#03a9f4);opacity:.75}
energy-manager-layout .em-width-handle.em-left{left:-5px;right:auto}
energy-manager-layout .em-spanning{display:block;position:relative}
energy-manager-layout .em-spanning .em-column{position:absolute;top:0;bottom:0;pointer-events:none}
energy-manager-layout .em-spanning .em-row,energy-manager-layout .em-spanning .em-drop-end{position:absolute;pointer-events:auto}
energy-manager-layout .em-spanning .em-column-notices{display:flex;flex-direction:column}
energy-manager-layout .em-spanning .em-column-notices>.em-row{position:static}
energy-manager-layout .em-resize-preview{position:absolute;z-index:8;border:2px dashed var(--primary-color,#03a9f4);background:rgba(3,169,244,.08);border-radius:7px;pointer-events:none;display:flex;align-items:flex-start;justify-content:center;color:var(--primary-text-color);font-size:12px;padding:6px}
energy-manager-layout .em-span-select{font:inherit;max-width:75px;min-width:0;color:var(--primary-text-color);background:var(--card-background-color,#242424);border:1px solid var(--divider-color,#666);border-radius:4px}
energy-manager-layout .em-tile.em-resizing{outline:1px dashed var(--primary-color,#03a9f4);outline-offset:2px}
energy-manager-layout .em-tile.em-resizing .em-width-handle::after{opacity:1}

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
      this._ensureProfiles();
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
      this._placementObserver?.disconnect();if(this._placementFrame!=null)cancelAnimationFrame(this._placementFrame);this._placementFrame=null;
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
      if(this._record(before)){this._render();this._save();}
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
      slot.append(card);
      if(card.hass!==this._hass)card.hass=this._hass;
    }
    _deviceClass(){const w=window.innerWidth;return w<=590?'mobile':w<=900?'tablet':'desktop';}
    _deviceHidden(state){const device=this._viewDevice();return state.locked&&state.lock_device===device?false:state.hidden||state.hidden_devices.includes(device);}
    _meta(i){const o=this._configs[i]?.view_layout||{};return{id:String(o.em_id||`card-${i}`),name:String(o.em_name||`Card ${i+1}`),fixed:!!o.em_fixed,required:!!o.em_required&&this._activeProfile==='primary',defaultTab:String(o.em_default_tab||'overview'),defaultColumn:Math.max(0,Math.min(2,Number(o.em_column??i%3))),defaultOrder:Number(o.em_order??i)};}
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
      if(Array.isArray(tab?.selected))return new Set(tab.selected.map(id=>canonical.get(id)||id));
      const ids=new Set();
      const inverterIds=this._inverterCardIds();
      for(let i=0;i<this._configs.length;i++){
        const meta=this._meta(i),v=this._configs[i]?.view_layout||{};
        if(v.em_fixed||v.em_companion_of||v.em_duplicate_of)continue;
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
    _pins(){return this._activeTab()?.locked_positions?.[this._viewDevice()]||{};}
    _validPins(value){
      return value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).every(d=>DEVICES.includes(d)&&value[d]&&typeof value[d]==='object'&&!Array.isArray(value[d])&&Object.keys(value[d]).length<=500&&Object.entries(value[d]).every(([id,p])=>id.length>0&&id.length<=120&&p&&Object.keys(p).length===5&&Number.isInteger(p.col)&&p.col>=0&&p.col<MAX_COLUMNS&&validColumns(p.span)&&Number.isInteger(p.width)&&p.width>=1&&p.width<=12&&Number.isInteger(p.x)&&p.x>=0&&p.x<=11&&Number.isInteger(p.y)&&p.y>=0&&p.y<=1000000));
    }
    _lockedOverlap(i,col,span,y=null){
      const grid=this.querySelector?.('.em-columns'),tiles=this.querySelectorAll?.('.em-tile');
      if(!grid||!tiles)return false;
      const bounds=grid.getBoundingClientRect(),tile=[...tiles].find(t=>t.dataset.id===this._meta(i).id);
      if(!tile)return false;
      const rect=tile.getBoundingClientRect(),top=y===null?rect.top-bounds.top:y;
      return [...tiles].some(t=>{
        if(t===tile)return false;
        const index=this._configs.findIndex((_,j)=>this._meta(j).id===t.dataset.id);
        if(index<0||!this._state(index).locked)return false;
        const c=Number(t.closest('.em-column').dataset.column),g=this._geometry(index,c),r=t.getBoundingClientRect();
        return col<c+g.span&&c<col+span&&top<r.bottom-bounds.top&&top+rect.height>r.top-bounds.top;
      });
    }
    _pinCard(i,locked){
      const tab=this._activeTab(),device=this._viewDevice(),id=this._meta(i).id;
      const pins={...tab.locked_positions},positions={...pins[device]};
      if(locked){
        const tile=[...this.querySelectorAll('.em-tile')].find(n=>n.dataset.id===id),grid=this.querySelector('.em-columns');
        if(tile&&grid){const r=tile.getBoundingClientRect(),g=grid.getBoundingClientRect(),col=Number(tile.closest('.em-column').dataset.column),geometry=this._geometry(i,col);
          positions[id]={col,span:geometry.span,width:geometry.width,y:Math.max(0,Math.round(r.top-g.top)),x:Math.max(0,Math.min(11,Math.round((r.left-g.left-col*(g.width+9)/this._columnCount())/((g.width+9)/this._columnCount()/12))))};
        }
      }else for(const d of DEVICES){pins[d]={...pins[d]};delete pins[d][id];}
      if(locked)pins[device]=positions;
      tab.locked_positions=pins;
    }
    _geometry(i,col,device=this._viewDevice()){
      const state=this._state(i),p=device==='desktop'?null:this._deviceLayouts()[device]?.[this._meta(i).id];
      const span=device==='desktop'?state.span:(validColumns(p?.span)?p.span:1);
      return {col,span:Math.min(span,this._columnCount(device)-col),width:Number.isInteger(p?.width)&&p.width>=1&&p.width<=12?p.width:state.width};
    }
    _setGeometry(i,col,span,width,before=null){
      if(!this._editing||!this._canArrange()||this._profileBusy||this._state(i).locked)return;
      const count=this._columnCount(),device=this._viewDevice(),desktop=device==='desktop';
      if(!Number.isInteger(col)||col<0||col>=count||!validColumns(span)||col+span>count||!Number.isInteger(width)||width<1||width>12)return;
      const oldCol=this._columnIds().find(c=>this._ordered(c).includes(i));
      if(oldCol===undefined)return;
      const old=this._geometry(i,oldCol),snapshot=this._snapshot(),id=this._meta(i).id;
      if((col!==oldCol||span>old.span)&&this._lockedOverlap(i,col,span)){this._error='A locked card prevents this resize.';this._render();return;}
      if(oldCol===col&&old.span===span&&old.width===width)return;
      if(oldCol!==col){
        const previous=this._columnIds().map(c=>this._ordered(c,desktop));
        const all=previous.map(arr=>arr.filter(index=>index!==i));
        const dest=all[col],pos=before===null?dest.length:dest.indexOf(before);
        dest.splice(pos<0?dest.length:pos,0,i);
        
        if(desktop)all.forEach((arr,c)=>arr.forEach((index,order)=>{this._layout[this._meta(index).id]={...this._state(index),col:c,order};}));
        else{
          const layouts=this._deviceLayouts(),positions=Object.assign(Object.create(null),layouts[device]||{});
          all.forEach((arr,c)=>arr.forEach((index,order)=>{const key=this._meta(index).id;positions[key]={...positions[key],col:c,order};}));
          this._activeTab().device_layouts={...layouts,[device]:positions};
        }
      }
      if(desktop)this._layout[id]={...this._state(i),col,span,width};
      else{
        const layouts=this._deviceLayouts(),positions=Object.assign(Object.create(null),layouts[device]||{});
        if(!Object.hasOwn(positions,id)){
          this._ordered(col).forEach((index,order)=>{const key=this._meta(index).id;positions[key]={...positions[key],col,order};});
        }
        positions[id]={...positions[id],col,order:positions[id]?.order??0,span,width};
        this._activeTab().device_layouts={...layouts,[device]:positions};
      }
      this._error='';
      if(this._record(snapshot)){this._render();this._save();}
    }
    _history(){
      if(!this._histories.has(this._activeProfile))this._histories.set(this._activeProfile,{undo:[],redo:[]});
      return this._histories.get(this._activeProfile);
    }
    _snapshot(){return JSON.stringify({columns:this._baseColumnCount(),device_columns:this._deviceColumns(),device_layouts:this._deviceLayouts(),locked_positions:this._activeTab()?.locked_positions||{},cards:this._layout});}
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
      const snapshot=JSON.parse(from.pop());this._setColumnCount(snapshot.columns);this._activeTab().device_columns=deviceColumns(snapshot.device_columns,snapshot.columns);this._activeTab().device_layouts=snapshot.device_layouts||{};this._activeTab().locked_positions=snapshot.locked_positions||{};this._layout=snapshot.cards;
      this._render();
      this._save();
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
    _render(){if(!this.isConnected||!this._config)return;
      this._placementObserver?.disconnect();if(this._placementFrame!=null)cancelAnimationFrame(this._placementFrame);this._placementFrame=null;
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
      const toolbar=el('div','em-toolbar');root.append(toolbar);if(this._error)toolbar.append(el('span','em-status',this._error));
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
      const customise=button(this._editing?'✓ Finish customising':'✥ Customise',()=>{this._editing=!this._editing;this._render();});actions.append(customise);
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
        const history=this._history();
        const undo=button('↶ Undo',()=>this._travel('undo'));undo.disabled=!history.undo.length||this._profileBusy;actions.append(undo);
        const redo=button('↷ Redo',()=>this._travel('redo'));redo.disabled=!history.redo.length||this._profileBusy;actions.append(redo);
        actions.append(button('↺ Reset defaults',()=>{if(this._profileBusy)return;if(confirm('Restore desktop/tablet/mobile columns to 3/2/1 and the default arrangement and visibility of all optional cards?')){const before=this._snapshot();this._setColumnCount(DEFAULT_COLUMNS);this._activeTab().device_columns={...DEFAULT_DEVICE_COLUMNS};this._activeTab().device_layouts={};this._activeTab().locked_positions={};this._layout={};if(this._record(before)){this._render();this._save();}}}));
        actions.append(button('⟳ Reload saved',()=>{if(this._busy||this._profileBusy)return;this._dirty=false;this._histories.delete(this._activeProfile);this._fetch();}));
      }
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
          input.type='checkbox';input.checked=visible;
          input.disabled=m.required||(included&&state.locked&&state.lock_device===currentDevice);
          input.title='Show on '+currentDevice;input.setAttribute('aria-label','Show '+m.name+' on '+currentDevice);
          input.addEventListener('change',()=>{
            if(m.required||(included&&this._state(i).locked&&this._state(i).lock_device===currentDevice))return;
            const all=['desktop','tablet','mobile'];
            if(!selected.has(m.id)){
              if(!input.checked)return;
              selected.add(m.id);
              activeTab.selected=[...selected];
              this._layout[m.id]={...this._state(i),hidden:false,hidden_devices:all.filter(d=>d!==currentDevice)};
              this._render();this._save();
              return;
            }
            const latest=this._state(i);
            let hiddenDevices=latest.hidden?all.filter(d=>d!==currentDevice):[...latest.hidden_devices];
            if(input.checked)hiddenDevices=hiddenDevices.filter(d=>d!==currentDevice);
            else if(!hiddenDevices.includes(currentDevice))hiddenDevices.push(currentDevice);
            this._update(i,{hidden:false,hidden_devices:hiddenDevices},currentDevice);
          });
          opt.append(input,el('span','em-option-name',m.name+(m.required?' (required on primary)':'')));
          options.append(opt);entries.push({opt,name:m.name.toLocaleLowerCase()});
        }
        const filter=()=>{const q=this._pickerSearch.trim().toLocaleLowerCase();for(const entry of entries)entry.opt.hidden=!!q&&!entry.name.includes(q);};
        search.addEventListener('input',()=>{this._pickerSearch=search.value;filter();});filter();
        panel.append(options);root.append(panel);
      }
      const canArrange=this._editing&&this._canArrange();
      const columns=el('div','em-columns');columns.style.setProperty('--em-columns',String(this._columnCount()));root.append(columns);
      const count=this._columnCount(),lists=this._columnIds().map(col=>this._ordered(col));
      const spanning=lists.some((items,col)=>items.some(i=>this._geometry(i,col).span>1||this._state(i).locked));
      if(spanning)columns.classList.add('em-spanning');
      const rows=Array.from({length:count},()=>[]);
      const bottoms=[];
      for(let col=0;col<count;col++){
        const column=el('div','em-column');column.dataset.column=String(col);columns.append(column);
        const fixed=this._fixed(col);
        if(fixed.length){
          const noticeArea=el('div','em-column-notices');column.append(noticeArea);
          for(const i of fixed){const tile=el('div','em-row'),slot=el('div','em-card');slot.style.gridColumn='span '+this._defaultWidth(i);this._mountCard(i,slot);tile.append(slot);noticeArea.append(tile);}
          if(spanning){noticeArea.classList.add('em-row');for(const child of noticeArea.children){child.style.position='static';}rows[col].push({node:noticeArea,span:1});}
        }
        let row=[],used=0,rowSpan=1;
        const flush=()=>{
          if(!row.length)return;
          const rowEl=el('div','em-row');rowEl.dataset.column=String(col);rowEl.dataset.before=String(row[0]);
          for(const idx of row){
            const geometry=this._geometry(idx,col);
            const state=this._state(idx),m=this._meta(idx),tile=el('div','em-tile');tile.style.gridColumn=`span ${geometry.width}`;const pin=state.locked?this._pins()[m.id]:null;if(pin&&geometry.span===1)tile.style.gridColumn=`${Math.min(pin.x,12-geometry.width)+1} / span ${geometry.width}`;tile.dataset.id=m.id;const head=el('div','em-edithead'),grip=el('span','em-grip','⠿');grip.title=state.locked?'Unlock this card to move it':canArrange?'Drag this card':'Customise to move this card';grip.draggable=canArrange&&!state.locked;if(state.locked||!canArrange)grip.classList.add('em-locked');head.append(grip,el('span','em-title',m.name));if(this._editing&&!state.locked&&this._columnCount()>1){const select=el('select','em-span-select');select.setAttribute('aria-label','Column span for '+m.name);for(let n=1;n<=this._columnCount()-col;n++){const opt=el('option','',n+' col');opt.value=String(n);select.append(opt);}select.value=String(geometry.span);select.addEventListener('change',()=>this._setGeometry(idx,col,Number(select.value),Number(select.value)>1?12:geometry.width));head.append(select);}if(this._editing){const lock=button(state.locked?'🔒 Locked':'🔓 Lock',()=>this._update(idx,{locked:!this._state(idx).locked,lock_device:this._state(idx).locked?null:this._viewDevice()}));lock.title=state.locked?'Allow this card to be moved or resized':'Prevent moving and resizing this card';if(state.locked)lock.classList.add('em-locked-button');head.append(lock);}if(!m.required&&!(state.locked&&state.lock_device===this._viewDevice()))head.append(button('Hide',()=>this._hideOnCurrentDevice(idx)));const body=el('div','em-card');this._mountCard(idx,body);const companion=this._companion(idx);if(this._eligible(idx)&&companion>=0)this._mountCard(companion,body);tile.append(head,body);

            if(canArrange&&!state.locked){
              for(const side of ['left','right']){
                const handle=el('div','em-width-handle'+(side==='left'?' em-left':''));
                handle.title='Drag to resize across columns';handle.setAttribute('role','separator');handle.setAttribute('aria-label','Resize '+m.name+' from '+side);
                tile.append(handle);this._wireResize(handle,tile,idx,col,side,columns);
              }
              grip.addEventListener('dragstart',event=>{this._drag=idx;tile.classList.add('em-dragging');event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',m.id);});
              grip.addEventListener('dragend',()=>{tile.classList.remove('em-dragging');this._drag=null;});
            }
            rowEl.append(tile);
          }
          column.append(rowEl);rows[col].push({node:rowEl,span:rowSpan,items:[...row]});if(canArrange&&!spanning)this._wireDrop(rowEl,col,row[0]);row=[];used=0;rowSpan=1;
        };
        for(const i of lists[col]){
          const g=this._geometry(i,col);
          if(g.span>1||this._state(i).locked){flush();row=[i];rowSpan=g.span;flush();continue;}
          if(used+g.width>12)flush();row.push(i);used+=g.width;if(used>=12)flush();
        }
        flush();
        if(canArrange){const bottom=el('div','em-drop-end','Drop here to place at bottom of column');column.append(bottom);bottoms.push({node:bottom,col});if(!spanning)this._wireDrop(bottom,col,null);}
      }
      if(spanning){this._placeRows(columns,rows,bottoms);if(canArrange)this._wireGridDrop(columns);}
      if(this._editing)root.append(el('p','em-hint',`Drag ⠿ to arrange ${this._viewDevice()} cards. Drag either edge to resize or span columns. Device positions and spans are independent. Undo and Redo apply to this tab (up to 40 steps).`));
      this._restoreScroll(scroll);
      this._scrollFrame=requestAnimationFrame(()=>{this._scrollFrame=null;if(this.isConnected)this._restoreScroll(scroll);});
    }
    _packRows(entries,count,gap=9){
      const occupied=Array.from({length:count},()=>[]),result=[];
      const reserve=(r,y)=>{result.push({...r,y});for(let c=r.col;c<r.col+r.span;c++)occupied[c].push({start:y,end:y+r.height+gap});};
      const find=(r,min=0)=>{
        let y=min;
        for(;;){
          let next=y;
          for(let c=r.col;c<r.col+r.span;c++)for(const o of occupied[c])if(y<o.end&&y+r.height+gap>o.start)next=Math.max(next,o.end);
          if(next===y)return y;y=next;
        }
      };
      for(const r of entries.filter(r=>r.fixed))reserve(r,find(r));
      for(const r of entries.filter(r=>!r.fixed&&r.pin!=null).sort((a,b)=>a.pin-b.pin))reserve(r,find(r,r.pin));
      const remaining=entries.filter(r=>!r.fixed&&r.pin==null),floor=Array(count).fill(0);
      while(remaining.length){
        const heads=remaining.filter((r,i)=>remaining.findIndex(x=>x.col===r.col)===i);
        let best=null,y=Infinity;
        for(const r of heads){const candidate=find(r,floor[r.col]);if(candidate<y){best=r;y=candidate;}}
        reserve(best,y);floor[best.col]=y+best.height+gap;remaining.splice(remaining.indexOf(best),1);
      }
      return {result,heights:occupied.map(list=>Math.max(0,...list.map(o=>o.end)))};
    }
    _placeRows(columns,rows,bottoms){
      const count=rows.length,gap=9;
      const place=()=>{
        if(!columns.isConnected)return;
        const total=columns.clientWidth;if(total<=0)return;
        const pitch=(total+gap)/count,pins=this._pins(),entries=[];
        for(let c=0;c<count;c++){
          const column=columns.children[c];column.style.left=(c*pitch)+'px';column.style.width=Math.max(0,pitch-gap)+'px';
          for(const r of rows[c]){
            r.node.style.left='0';r.node.style.width=Math.max(0,r.span*pitch-gap)+'px';
            const i=r.items?.find(i=>this._state(i).locked),locked=i!==undefined,pin=locked?pins[this._meta(i).id]:null;
            entries.push({...r,col:c,height:r.node.getBoundingClientRect().height,fixed:!r.items,pin:pin&&pin.col===c?pin.y:null,locked,index:i});
          }
        }
        const packed=this._packRows(entries,count,gap),heights=packed.heights;
        for(const r of packed.result){r.node.style.top=r.y+'px';}
        if(entries.some(r=>r.locked&&r.pin==null)&&this._activeTab()){
          const tab=this._activeTab(),device=this._viewDevice(),positions={...this._pins()};
          for(const r of packed.result.filter(r=>r.locked&&r.pin==null)){
            const id=this._meta(r.index).id,g=this._geometry(r.index,r.col);
            positions[id]={col:r.col,span:g.span,width:g.width,x:0,y:Math.max(0,Math.round(r.y))};
          }
          tab.locked_positions={...tab.locked_positions,[device]:positions};
        }
        for(const {node,col} of bottoms){node.style.left='0';node.style.width=Math.max(0,pitch-gap)+'px';node.style.top=heights[col]+'px';heights[col]+=node.getBoundingClientRect().height+gap;}
        columns.style.height=Math.max(0,...heights.map(h=>h-gap))+'px';
      };
      const schedule=()=>{if(this._placementFrame!=null)return;this._placementFrame=requestAnimationFrame(()=>{this._placementFrame=null;place();});};
      place();
      this._placementObserver=new ResizeObserver(schedule);
      this._placementObserver.observe(columns);
      for(const list of rows)for(const {node} of list)this._placementObserver.observe(node);
    }
    _wireGridDrop(columns){
      let marker=null;
      const clear=()=>{marker?.remove();marker=null;};
      const locate=e=>{
        const bounds=columns.getBoundingClientRect(),count=this._columnCount(),pitch=(bounds.width+9)/count;
        const col=Math.max(0,Math.min(count-1,Math.floor((e.clientX-bounds.left)/pitch)));
        const rows=[...columns.querySelectorAll('.em-row[data-column][data-before]')].filter(n=>Number(n.dataset.column)===col).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top);
        const next=rows.find(n=>n.getBoundingClientRect().top+n.getBoundingClientRect().height/2>e.clientY);
        const y=next?next.getBoundingClientRect().top-bounds.top:Math.max(0,e.clientY-bounds.top);
        return {col,before:next?Number(next.dataset.before):null,y,pitch};
      };
      columns.addEventListener('dragover',e=>{
        if(this._drag===null||this._state(this._drag).locked)return;
        e.preventDefault();e.dataTransfer.dropEffect='move';
        const p=locate(e);
        const oldCol=this._columnIds().find(c=>this._ordered(c).includes(this._drag));
        if(oldCol===undefined){clear();return;}
        const span=Math.min(this._geometry(this._drag,oldCol).span,this._columnCount()-p.col);
        if(this._lockedOverlap(this._drag,p.col,span,p.y)){e.dataTransfer.dropEffect='none';clear();return;}
        if(!marker){marker=el('div','em-resize-preview');columns.append(marker);}
        Object.assign(marker.style,{left:p.col*p.pitch+'px',top:p.y+'px',width:Math.max(0,p.pitch-9)+'px',height:'6px',padding:'0'});
      });
      columns.addEventListener('dragleave',e=>{if(!columns.contains(e.relatedTarget))clear();});
      columns.addEventListener('drop',e=>{if(this._drag===null){clear();return;}e.preventDefault();const i=this._drag,p=locate(e);this._drag=null;clear();if(i!==p.before&&!this._state(i).locked){const oldCol=this._columnIds().find(c=>this._ordered(c).includes(i));if(oldCol===undefined)return;const span=Math.min(this._geometry(i,oldCol).span,this._columnCount()-p.col);if(this._lockedOverlap(i,p.col,span,p.y)){this._error='A locked card occupies this space.';this._render();return;}this._move(i,p.col,p.before);}});
      columns.addEventListener('dragend',clear);
    }
    _wireResize(handle,tile,i,col,side,columns){
      handle.addEventListener('pointerdown',event=>{
        if(event.button!==0||this._state(i).locked||this._profileBusy)return;
        event.preventDefault();event.stopPropagation();
        const original=this._geometry(i,col),count=this._columnCount(),gap=9;
        const bounds=columns.getBoundingClientRect(),pitch=(bounds.width+gap)/count;
        if(pitch<=gap)return;
        const rect=tile.getBoundingClientRect(),startX=event.clientX;
        const overlay=el('div','em-resize-preview');columns.style.position='relative';columns.append(overlay);
        let requested={...original},moved=false;
        const preview=()=>{
          const start=requested.col===col&&requested.span===1&&original.span===1?rect.left-bounds.left:requested.col*pitch;
          const width=requested.span*pitch-gap;
          overlay.style.left=start+'px';overlay.style.top=(rect.top-bounds.top)+'px';
          overlay.style.width=Math.max(0,Math.min(bounds.width-start,requested.width===12?width:(width+gap)*requested.width/12-gap))+'px';
          overlay.style.height=rect.height+'px';overlay.textContent=requested.span+' column'+(requested.span===1?'':'s')+' · '+requested.width+'/12';
        };
        tile.classList.add('em-resizing');handle.setPointerCapture(event.pointerId);preview();
        const move=e=>{
          if(e.pointerId!==event.pointerId)return;
          const dx=e.clientX-startX;if(Math.abs(dx)>3)moved=true;
          if(!moved)return;
          const direction=side==='left'?-1:1,delta=dx*direction;
          let span=original.span,width=original.width,start=col;
          if(original.span===1&&delta<=0){
            width=Math.max(1,Math.min(12,original.width+Math.round(delta/(pitch/12))));
          }else if(original.span===1&&original.width<12&&side==='right'&&delta<(12-original.width)*pitch/12+pitch/2){
            width=Math.max(1,Math.min(12,original.width+Math.round(delta/(pitch/12))));
          }else{
            const available=side==='left'?col+original.span:count-col;
            span=Math.max(1,Math.min(available,original.span+Math.round((delta-(original.span===1&&side==='right'?(12-original.width)*pitch/12:0))/pitch)));
            width=12;if(side==='left')start=col+original.span-span;
          }
          requested={col:start,span,width};preview();
        };
        const finish=(e,cancelled=false)=>{
          if(e.pointerId!==event.pointerId)return;
          handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',up);handle.removeEventListener('pointercancel',cancel);handle.removeEventListener('lostpointercapture',cancel);
          overlay.remove();tile.classList.remove('em-resizing');
          if(cancelled||!moved||!tile.isConnected)return;
          const y=rect.top+rect.height/2;
          const before=[...columns.querySelectorAll('.em-row[data-column][data-before]')].find(node=>Number(node.dataset.column)===requested.col&&node.getBoundingClientRect().bottom>y);
          this._setGeometry(i,requested.col,requested.span,requested.width,before?Number(before.dataset.before):null);
        };
        const up=e=>finish(e),cancel=e=>finish(e,true);
        handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',up);handle.addEventListener('pointercancel',cancel);handle.addEventListener('lostpointercapture',cancel);
      });
    }
    _wireDrop(target,col,before){target.addEventListener('dragover',event=>{if(this._drag===null||this._state(this._drag).locked)return;event.preventDefault();event.dataTransfer.dropEffect='move';target.classList.add('em-target');});target.addEventListener('dragleave',()=>target.classList.remove('em-target'));target.addEventListener('drop',event=>{event.preventDefault();event.stopPropagation();target.classList.remove('em-target');const i=this._drag;this._drag=null;if(i===null||i===before||this._state(i).locked)return;this._move(i,col,before);});}
    _move(i,col,before){
      if(!this._editing||!this._canArrange()||this._profileBusy||!this._columnIds().includes(col)||this._state(i).locked)return;
      const device=this._viewDevice(),desktop=device==='desktop',snapshot=this._snapshot();
      const previous=this._columnIds().map(c=>this._ordered(c,desktop));
      if(!previous.some(arr=>arr.includes(i)))return;
      const all=previous.map(arr=>arr.filter(index=>index!==i));
      const dest=all[col],pos=before===null?dest.length:dest.indexOf(before);
      dest.splice(pos<0?dest.length:pos,0,i);
      
      if(desktop){
        all.forEach((arr,c)=>arr.forEach((index,order)=>{const m=this._meta(index);this._layout[m.id]={...this._state(index),col:c,order};}));
      }else{
        const layouts=this._deviceLayouts(),positions=Object.assign(Object.create(null),layouts[device]||{});
        all.forEach((arr,c)=>arr.forEach((index,order)=>{const id=this._meta(index).id;positions[id]={...positions[id],col:c,order};}));
        this._activeTab().device_layouts={...layouts,[device]:positions};
      }
      if(this._record(snapshot)){this._render();this._save();}
    }
    _hideOnCurrentDevice(i){const st=this._state(i),device=this._viewDevice();if(st.locked&&st.lock_device===device)return;const hiddenDevices=st.hidden?DEVICES.filter(d=>d!==device):[...st.hidden_devices];if(!hiddenDevices.includes(device))hiddenDevices.push(device);this._update(i,{hidden:false,hidden_devices:hiddenDevices},device);}
    _update(i,update,visibilityDevice=this._viewDevice()){if(this._profileBusy||this._state(i).locked&&('width' in update||'col' in update||'order' in update))return;if(this._state(i).locked&&this._state(i).lock_device===visibilityDevice&&('hidden' in update||'hidden_devices' in update))return;const snapshot=this._snapshot();const m=this._meta(i);const next={...this._state(i),...update};if(typeof update.locked==='boolean')this._pinCard(i,update.locked);if(update.locked===true){const current=visibilityDevice;const all=['desktop','tablet','mobile'];next.hidden_devices=next.hidden?all.filter(d=>d!==current):[...next.hidden_devices];next.hidden=false;next.hidden_devices=next.hidden_devices.filter(d=>d!==current);}if(next.locked&&next.lock_device){next.hidden_devices=next.hidden_devices.filter(d=>d!==next.lock_device);}
      this._layout[m.id]=next;if(this._record(snapshot)){this._render();this._save();}}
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
      this._activeProfile=id;this._layout=structuredClone(tab.cards||{});this._picker=false;this._catalogueOpen=false;this._render();
    }
    async _fetch(){
      if(!this.isConnected||!this._config||!this._hass)return;
      const generation=++this._generation;this._fetching=true;
      try{
        if(!this._hass.callWS)throw new Error('Home Assistant connection unavailable');
        const response=await this._hass.callWS({type:'em_dashboard_tabs/get'});
        if(generation!==this._generation||!this.isConnected||this._dirty)return;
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
      if(this._busy||this._profileBusy)return;
      const previous=structuredClone(this._profiles);
      const oldId=this._activeProfile;
      const active=this._profiles.find(t=>t.id===this._activeProfile);
      if(!active)return;
      if(action==='create'){
        if(this._profiles.length>=8)return;
        const name=params.name?.trim();if(!name||name.length>50)return;
        const id='tab-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
        const cards={};for(let i=0;i<this._configs.length;i++){
          const m=this._meta(i);if(!m.fixed)cards[m.id]={col:m.defaultColumn,order:m.defaultOrder,width:this._defaultWidth(i),hidden:true,hidden_devices:[],locked:false,lock_device:null};
        }
        this._profiles.push({id,name,columns:DEFAULT_COLUMNS,device_columns:{...DEFAULT_DEVICE_COLUMNS},cards,selected:[]});this._activeProfile=id;this._layout=structuredClone(cards);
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
    _exportLayout(){
      if(this._busy||this._profileBusy){this._error='Finish saving the layout before exporting.';this._render();return;}
      const name=this._profiles.find(p=>p.id===this._activeProfile)?.name||'Overview';
      const data={format:'energy-manager-layout-profile',version:2,name,columns:this._baseColumnCount(),device_columns:this._deviceColumns(),device_layouts:this._deviceLayouts(),locked_positions:this._activeTab()?.locked_positions||{},cards:this._payload()};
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
        if(!data||Array.isArray(data)||typeof data!=='object'||data.format!=='energy-manager-layout-profile'||![1,2].includes(data.version)||!data.cards||Array.isArray(data.cards)||typeof data.cards!=='object')
          throw new Error('Not a supported Energy Manager layout export (format version 1 or 2).');
        const columns=data.columns===undefined?DEFAULT_COLUMNS:data.columns;
        if(!validColumns(columns))throw new Error('Invalid column count (must be 1–8).');
        if(data.device_columns!==undefined&&!validDeviceColumns(data.device_columns))throw new Error('Invalid tablet/mobile column count (must be 1–8).');
        const device_columns=deviceColumns(data.device_columns,columns);
        if(data.device_layouts!==undefined&&!validDeviceLayouts(data.device_layouts))throw new Error('Invalid device card positions.');
        const device_layouts=data.device_layouts||{};
        if(data.locked_positions!==undefined&&!this._validPins(data.locked_positions))throw new Error('Invalid locked card positions.');
        const locked_positions=data.locked_positions||{};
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
        for(const positions of [...Object.values(device_layouts),...Object.values(locked_positions)])for(const id of Object.keys(positions))if(!Object.hasOwn(cards,id))delete positions[id];
        this._profiles.push({id,name,columns,device_columns,device_layouts,locked_positions,cards,selected:Object.keys(cards)});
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
    async _save(){this._dirty=true;if(this._busy)return;this._busy=true;let failure=null;while(this._dirty){this._dirty=false;try{const current=this._profiles.find(t=>t.id===this._activeProfile);if(current){current.columns=this._baseColumnCount();current.device_columns=this._deviceColumns();current.cards={...this._layout,...this._payload()};}const result=await this._hass.callWS({type:'em_dashboard_tabs/save',tabs:this._profiles,revision:this._rev});this._rev=result.revision;this._error='';}catch(e){failure=e;this._error='Save failed: '+(e.message||e);break;}}this._busy=false;const status=this.querySelector('.em-status');if(status)status.textContent=this._error||'';else if(this._error)this._render();if(failure)throw failure;}
  }
  customElements.define(TAG,Layout);
})();
