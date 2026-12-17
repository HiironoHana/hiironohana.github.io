'use strict';
(()=>{
 const key='afterimage-settings-v1';
 const defaults=Object.freeze({wallpaper:'original',accent:'lavender',character:true,calendar:true,icons:true,sound:false,opening:true,clock:'24'});
 const palettes={wallpaper:[['original','Original'],['slate','Blue Slate'],['pine','Pine']],accent:[['lavender','Lavender'],['amber','Amber'],['mint','Mint'],['steel','Steel']]};
 const choices={wallpaper:palettes.wallpaper.map(a=>a[0]),accent:palettes.accent.map(a=>a[0]),clock:['24','12']};
 const valid=(name,value)=>Object.hasOwn(defaults,name)&&(choices[name]?choices[name].includes(value):typeof value==='boolean');
 function normalized(value){
  const result={...defaults};
  for(const name of Object.keys(defaults))if(valid(name,value?.[name]))result[name]=value[name];
  return result;
 }
 if(typeof module!=='undefined')module.exports={normalized,defaults};
 if(typeof window==='undefined')return;
 const desk=document.getElementById('desktop');
 let state={...defaults},canSave=true;
 try{
  const previous=JSON.parse(localStorage.getItem(key)||'null');
  state=normalized(previous||{sound:localStorage.getItem('afterimage-sound')==='1'});
 }catch{}
 function apply(){
  desk.dataset.wallpaper=state.wallpaper;desk.dataset.accent=state.accent;
  desk.dataset.character=String(state.character);
  desk.dataset.calendar=String(state.calendar);
  desk.dataset.desktopIcons=String(state.icons);
 }
 function write(next,name){
  state=next;
  try{localStorage.setItem(key,JSON.stringify(state));canSave=true;}catch{canSave=false;}
  apply();
  window.dispatchEvent(new CustomEvent('afterimage-settings',{detail:{name}}));
 }
 function set(name,value){
  if(valid(name,value)&&state[name]!==value)write({...state,[name]:value},name);
 }
 const prefs={get:()=>({...state}),set,reset:()=>write({...defaults},'reset')};
 window.afterimageSettings=prefs;apply();
 const check=(name,title,sub)=>'<label class="pref-row"><span><strong>'+title+'</strong><small>'+sub+'</small></span><input type="checkbox" class="pref-switch" name="'+name+'"></label>';
 const palette=(name,label,css)=>'<fieldset class="pref-palette"><legend>'+label+'</legend><div class="'+css+'">'+palettes[name].map(([value,title])=>'<label class="pref-option"><input type="radio" name="'+name+'" value="'+value+'"><span class="pref-sample" data-sample="'+value+'"></span><span>'+title+'</span></label>').join('')+'</div></fieldset>';
 window.mountAfterimageSettings=(host,{arrange})=>{
  host.innerHTML='<div class="pref-scroll"><h1>Personalization</h1><section class="pref-section" aria-label="Appearance"><h2>Appearance</h2>'
   +palette('wallpaper','Wallpaper','pref-wallpapers')+palette('accent','Accent color','pref-accents')
   +check('character','HER on the desktop','Show her in the background.')
   +'</section><section class="pref-section" aria-label="Desktop and taskbar"><h2>Desktop &amp; taskbar</h2>'
   +check('icons','Desktop icons','Hide shortcuts without moving or deleting anything.')
   +check('calendar','Desktop calendar','Show the little calendar.')
   +'<label class="pref-row"><span><strong>Clock format</strong></span><select name="clock"><option value="24">24-hour</option><option value="12">12-hour</option></select></label>'
   +'<div class="pref-row"><span><strong>Icon layout</strong><small>Put shortcuts back in their default grid.</small></span><button type="button" data-pref-action="arrange">Arrange icons</button></div>'
   +'</section><section class="pref-section" aria-label="Startup"><h2>Startup</h2>'
   +check('sound','Sound effects','Play sound when the screen breaks.')
   +check('opening','Opening animation','Play the intro when you open the site.')
   +'</section></div><footer class="pref-footer"><span role="status">Saved in this browser</span><button type="button" data-pref-action="reset">Restore defaults</button></footer>';
  const fields=[...host.querySelectorAll('input,select')], status=host.querySelector('[role=status]');
  function render(){
   const current=prefs.get();
   for(const input of fields){
    if(input.type==='checkbox')input.checked=current[input.name];
    else if(input.type==='radio')input.checked=current[input.name]===input.value;
    else input.value=current[input.name];
   }
   status.textContent=canSave?'Saved in this browser':'Changes couldn’t be saved on this browser';
  }
  host.addEventListener('change',e=>{
   const f=e.target;if(!fields.includes(f))return;
   if(f.type!=='radio'||f.checked)set(f.name,f.type==='checkbox'?f.checked:f.value);
  });
  host.querySelector('[data-pref-action=reset]').onclick=()=>{
   prefs.reset();if(canSave)status.textContent='Defaults restored';
  };
  host.querySelector('[data-pref-action=arrange]').onclick=()=>{arrange();status.textContent='Icons arranged';};
  window.addEventListener('afterimage-settings',render);render();
  return ()=>window.removeEventListener('afterimage-settings',render);
 };
})();
