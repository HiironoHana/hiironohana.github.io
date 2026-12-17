'use strict';
const byId=id=>document.getElementById(id);
const desktop=byId('desktop'),boot=byId('boot'),layers=byId('layers'),menu=byId('appMenu'),menuToggle=byId('menuToggle'),soundToggle=byId('soundToggle');
const phone=matchMedia('(max-width:680px), (max-width:950px) and (max-height:520px) and (pointer:coarse)');
const preferences=window.afterimageSettings;
const portfolio=window.afterimagePortfolio;
const titles={talk:'Talk with HER',settings:'Settings',mahjong:'Mahjong',browser:'Browser',chess:'Chess',tictactoe:'Tic-tac-toe',explorer:'File Explorer',readme:'README.txt','display-error':'display-error-07.txt',terminal:'Terminal'};
const readmeDoc=byId('readme').content;
const lines=items=>[...items].map(n=>n.textContent.trim()).join('\n\n');
const fs=window.afterimageFiles,running=byId('runningApps'),icons=byId('desktopIcons'),launcher=window.makeAfterimageMenu(menu,fs);
const fileText={
 ...Object.fromEntries(Object.entries(portfolio.notes).map(([id,n])=>[id,n.text])),
 readme:lines(readmeDoc.querySelectorAll('h1,p:not(.label)')),
 'display-error':byId('display-error').content.textContent.trim()
};
let z=1,active=null,audio=null,sound=preferences.get().sound;
function soundLabel(){soundToggle.setAttribute('aria-pressed',String(sound));soundToggle.querySelector('b').textContent=sound?'SOUND ON':'SOUND OFF'}
soundLabel();
function soundAt(mode='grip'){
 if(!audio||audio.state!=='running'||!sound)return;
 mode=mode===true?'tear':mode;
 const impact=mode==='impact',tear=mode==='tear',rate=audio.sampleRate,dur=impact?.62:tear?.39:.18,n=Math.floor(rate*dur);
 const buffer=audio.createBuffer(1,n,rate),out=buffer.getChannelData(0);
 let prev=0;
 const chips=[.026,.041,.067,.095,.134,.188,.243,.287];
 for(let i=0;i<n;i++){
  const t=i/rate,white=Math.random()*2-1;
  const diff=(white-prev)*.46;prev=white;
  let v;
  if(impact){
   const bass=.61*Math.sin(2*Math.PI*(58*t-49*t*t))*Math.exp(-t*14);
   const snap=.57*diff*Math.exp(-t*94)+.23*white*Math.exp(-t*52),ring=.13*Math.sin(2*Math.PI*138*t)*Math.exp(-t*26);
   let scatter=0;
   for(let j=0;j<chips.length;j++){let q=t-chips[j];if(q>=0&&q<.16){const hz=1680+(j*739)%3300;scatter+=(.11/(1+j*.21))*Math.sin(2*Math.PI*hz*q)*Math.exp(-q*58)*Math.min(1,q*1500)}}
   v=bass+snap+ring+scatter;
  }else if(tear){v=(.48*diff+.27*white+.12*Math.sin(2*Math.PI*93*t))*Math.exp(-t*9)*(0.65+0.35*Math.sin(2*Math.PI*37*t)**2);}
  else{v=(.28*diff+.15*Math.sin(2*Math.PI*260*t))*Math.exp(-t*23);}
  out[i]=Math.tanh(v)*Math.min(1,t*1200)*Math.min(1,(dur-t)*50);
 }
 const src=audio.createBufferSource(),gain=audio.createGain();gain.gain.value=impact?.84:tear?.48:.35;src.buffer=buffer;src.connect(gain).connect(audio.destination);src.start();
}
soundToggle.onclick=()=>preferences.set('sound',!sound);
async function syncSound(preview=false){
 sound=preferences.get().sound;soundLabel();
 if(preview&&sound){
  const Ac=window.AudioContext||window.webkitAudioContext;
  if(Ac){audio??=new Ac();try{await audio.resume();soundAt(true)}catch{}}
 }
}
let intro;
function enter(){intro?.stop();boot.hidden=true;desktop.inert=false;}
intro=makeAfterimageIntro(byId('tear-stage'),boot,enter,soundAt);
function play(){closeMenu();fs.hide();desktop.inert=true;boot.hidden=false;if(matchMedia('(prefers-reduced-motion: reduce)').matches){enter();return}intro.play()}
byId('skip').onclick=()=>{enter();(preferences.get().icons?desktop.querySelector('.shortcut'):menuToggle).focus()};
byId('replay').onclick=async()=>{const Ac=window.AudioContext||window.webkitAudioContext;if(sound&&Ac){audio??=new Ac();try{await audio.resume()}catch{}}play()};
function closeMenu(){menu.hidden=true;menuToggle.setAttribute('aria-expanded','false')}
menuToggle.onclick=()=>{const open=menu.hidden;menu.hidden=!open;menuToggle.setAttribute('aria-expanded',String(open));if(open){fs.hide();launcher.open(!phone.matches)}};
function syncTasks(){
 for(const pin of desktop.querySelectorAll('[data-pin]')){
  const w=[...layers.children].find(w=>w.dataset.app===pin.dataset.pin);
  pin.dataset.running=String(!!w);pin.setAttribute('aria-current',String(!!w&&w===active&&!w.hidden));
 }
 for(const task of running.children){
  const w=[...layers.children].find(w=>w.dataset.app===task.dataset.task);
  if(!w){task.remove();continue;}
  task.setAttribute('aria-current',String(w===active&&!w.hidden));task.firstChild.textContent=w.dataset.title;
 }
}
function topWindow(){return [...layers.children].filter(x=>!x.hidden).sort((a,b)=>Number(b.style.zIndex)-Number(a.style.zIndex))[0]||null;}
function focusWindow(w){w.hidden=false;w.style.zIndex=++z;active=w;if(w.dataset.app==='talk')window.afterimageHer?.opened();syncTasks();}
function focusAppContent(w){((!phone.matches&&w.querySelector('textarea,input'))||w.querySelector('[data-close]')).focus();}
function pinToggle(w,source){
 if(w===active&&!w.hidden){w.hidden=true;active=topWindow();syncTasks();source?.focus();}
 else{focusWindow(w);focusAppContent(w);}
}
function closeWindow(w){
 const id=w.dataset.app;w.dispose?.();w.remove();
 running.querySelector('[data-task="'+id+'"]')?.remove();
 active=topWindow();syncTasks();
 if(active)focusAppContent(active);
 else (desktop.querySelector('.shortcut[data-app="'+id+'"]')||desktop.querySelector('[data-pin="'+id+'"]')||desktop.querySelector('[data-pin=explorer]')).focus();
}
function openApp(id){
 const entry=fs.get(id);
 if(entry&&!fs.available(id))return;
 const initial=['workspace','projects','credits'].includes(id)?id:id===fs.bin?fs.bin:id===fs.desktop?fs.desktop:entry?.type==='folder'?entry.id:'root';
 if(initial!=='root')id='explorer';
 const project=(portfolio.desktopApps.includes(id)||portfolio.publishedProjects.includes(id))?window.afterimageProjects[id]:null;
 const title=Object.hasOwn(titles,id)?titles[id]:portfolio.notes[id]?.name||project?.name||entry?.name;
 if(!title)return;
 closeMenu();fs.hide();const old=layers.querySelector('[data-app="'+id+'"]');
 if(old){if(initial!=='root')old.explorer?.go(initial);focusWindow(old);focusAppContent(old);return;}
 const w=document.createElement('section');
 w.className='window';if(project){w.dataset.project=id;if(project.embed)w.dataset.projectEmbed='';}w.dataset.app=id;w.dataset.title=title;w.setAttribute('aria-label',title);
 const bar=document.createElement('header');bar.className='titlebar';
 const label=document.createElement('span');label.textContent=title;if(id==='talk')label.insertAdjacentHTML('afterbegin','<i class="talk-square" aria-hidden="true"></i>');if(id==='settings')label.insertAdjacentHTML('afterbegin','<svg aria-hidden="true"><use href="#ex-settings"/></svg>');if(id==='browser'||project)label.insertAdjacentHTML('afterbegin','<svg aria-hidden="true"><use href="#'+(project?'ex-project':'ex-web')+'"/></svg>');if(['tictactoe','chess','mahjong'].includes(id))label.insertAdjacentHTML('afterbegin','<svg aria-hidden="true"><use href="#'+({mahjong:'ex-mahjong',chess:'ex-chess',tictactoe:'ex-game'}[id])+'"/></svg>');if(id==='explorer')label.insertAdjacentHTML('afterbegin','<svg aria-hidden="true"><use href="#ex-folder"/></svg>');const controls=document.createElement('div');controls.className='title-actions';
 const minimize=document.createElement('button');minimize.type='button';minimize.textContent='−';minimize.dataset.minimize='';minimize.setAttribute('aria-label','Minimize '+title);minimize.onclick=()=>pinToggle(w,desktop.querySelector('[data-pin="'+id+'"],[data-task="'+id+'"]'));
 const close=document.createElement('button');close.type='button';close.dataset.close='';close.textContent='×';close.setAttribute('aria-label','Close '+title);close.onclick=()=>closeWindow(w);
 controls.append(minimize,close);bar.append(label,controls);const content=document.createElement('div');content.className='win-content';
if(id==='explorer')w.explorer=window.mountAfterimageExplorer(content,openApp,initial,fileText);
 else if(id==='browser')window.mountAfterimageBrowser(content);
 else if(id==='talk')w.dispose=window.mountAfterimageTalk(content);
 else if(id==='settings')w.dispose=window.mountAfterimageSettings(content,{arrange:()=>iconLayout.reset()});
 else if(project)w.dispose=window.mountAfterimageProject(content,project);
 else if(id==='mahjong')window.mountAfterimageMahjong(content);
 else if(id==='chess')w.dispose=window.mountAfterimageChess(content);
 else if(id==='tictactoe')w.dispose=window.mountAfterimageTicTacToe(content);
 else if(entry?.type==='text'){
  w.classList.add('text-viewer');const area=document.createElement('textarea'), state=document.createElement('div');
  area.className='note-editor';area.setAttribute('aria-label','Document text');area.maxLength=16000;area.value=entry.text||'';
  state.className='note-state';state.setAttribute('role','status');state.textContent='Saved in this browser';
  area.oninput=()=>{state.textContent=fs.update(id,area.value)||'Saved in this browser';};content.append(area,state);
 }
 else if(id==='readme'&&window.mountAfterimageReadme){w.classList.add('text-viewer');window.mountAfterimageReadme(content,openApp);}
 else if(Object.hasOwn(fileText,id)){
  w.classList.add('text-viewer');const pre=document.createElement('pre');pre.textContent=fileText[id];content.append(pre);
  if(portfolio.notes[id]?.sources){
   const links=document.createElement('nav');links.className='portfolio-sources';links.setAttribute('aria-label','License files');
   for(const [label,href] of portfolio.notes[id].sources){const a=document.createElement('a');a.textContent=label;a.href=href;a.target='_blank';a.rel='noopener noreferrer';links.append(a);}
   content.append(links);
  }
 }
 else content.append(byId(id).content.cloneNode(true));w.append(bar,content);layers.append(w);
 if(!desktop.querySelector('[data-pin="'+id+'"]')){
  const task=document.createElement('button'), caption=document.createElement('span');task.type='button';task.dataset.task=id;caption.textContent=title;task.append(caption);task.onclick=()=>pinToggle(w,task);running.append(task);
 }
 focusWindow(w);
 w.addEventListener('pointerdown',()=>focusWindow(w));
 let drag=null;
 bar.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button!==0||phone.matches)return; const r=w.getBoundingClientRect(), l=layers.getBoundingClientRect();drag={dx:e.clientX-r.left,dy:e.clientY-r.top,l};bar.setPointerCapture(e.pointerId)});
 bar.addEventListener('pointermove',e=>{if(!drag)return;w.style.left=Math.max(0,Math.min(drag.l.width-w.offsetWidth,e.clientX-drag.l.left-drag.dx))+'px';w.style.top=Math.max(0,Math.min(drag.l.height-w.offsetHeight,e.clientY-drag.l.top-drag.dy))+'px'});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])bar.addEventListener(event,()=>drag=null);
 if(id==='terminal'){const form=content.querySelector('form'),input=form.querySelector('input'),log=content.querySelector('[role=log]');form.onsubmit=e=>{e.preventDefault();const cmd=input.value.trim().toLowerCase();input.value='';if(!cmd)return;if(cmd==='clear'){log.textContent='';return}
 const outputs={help:'Commands: help, ls, open explorer, open browser, open talk, open settings, open portfolio, open credits, open tictactoe, open chess, open mahjong, open readme, open projects, whoami, look, clear',ls:'README.txt   Desktop/   Games/   My Portfolio/   Credits/   Logs/',whoami:'guest',look:'She was already looking.'};
 let result=Object.hasOwn(outputs,cmd)?outputs[cmd]:null;
 if(/^open (explorer|browser|talk|settings|portfolio|workspace|credits|tictactoe|chess|mahjong|readme|projects)$/.test(cmd)){const target=cmd.split(' ')[1];openApp(target==='portfolio'?'workspace':target);result='Opened.'}
 log.textContent+='\n> '+cmd+'\n'+(result||'Command not found. Type help.');log.scrollTop=log.scrollHeight;};if(phone.matches)close.focus();else input.focus()}else if(id==='browser'){if(phone.matches)close.focus();else content.querySelector('.web-address input').focus();}else if(entry?.type==='text'||id==='talk')focusAppContent(w);else if(id==='tictactoe')content.querySelector('[data-cell]').focus();else close.focus()
}
desktop.addEventListener('click',e=>{
 const pin=e.target.closest('[data-pin]'),app=e.target.closest('button[data-app]');
 if(pin){closeMenu();const existing=layers.querySelector('[data-app="'+pin.dataset.pin+'"]');if(existing)pinToggle(existing,pin);else openApp(pin.dataset.pin);}
 else if(app)openApp(app.dataset.app);
 else if(!e.target.closest('#appMenu,#menuToggle'))closeMenu();
});
function renderDesktopFiles(){
 const focused=icons.contains(document.activeElement)?document.activeElement.dataset.app:null;
 for(const el of icons.querySelectorAll('[data-user]'))el.remove();
 for(const f of fs.list(fs.desktop)){
  const b=document.createElement('button'),n=document.createElement('span');b.type='button';b.className='shortcut';b.dataset.app=f.id;b.dataset.user='';b.title=f.name;
  b.innerHTML='<svg aria-hidden="true"><use href="#'+(f.type==='folder'?'ex-folder':'ex-text')+'"/></svg>';
  n.textContent=f.name;b.append(n);icons.append(b);
 }
 icons.querySelector('[data-app=recycle]').dataset.full=String(fs.list(fs.bin).length>0);
 if(focused)icons.querySelector('[data-app="'+focused+'"]')?.focus();
}
renderDesktopFiles();
const iconLayout=window.afterimageDrag({desktop,icons,fs,phone});
window.afterimageMarquee?.desktop({desktop,icons});
window.addEventListener('afterimage-files-changed',()=>{
 renderDesktopFiles();iconLayout.refresh();if(!menu.hidden)launcher.render();
 for(const w of [...layers.children]){
  const id=w.dataset.app, entry=fs.get(id);
  if(entry&&!fs.available(id)){closeWindow(w);continue;}
  if(entry){w.dataset.title=entry.name;w.setAttribute('aria-label',entry.name);w.querySelector('.titlebar>span').textContent=entry.name;w.querySelector('[data-close]').setAttribute('aria-label','Close '+entry.name);w.querySelector('[data-minimize]').setAttribute('aria-label','Minimize '+entry.name);}
  w.explorer?.refresh();
 }
 syncTasks();
});
desktop.addEventListener('contextmenu',e=>{
 if(e.target.closest('.window,.dock,#appMenu,#fileContext,#fileDialog'))return;
 const id=e.target.closest('button[data-app]')?.dataset.app;
 const icon=e.target.closest('.shortcut');
 const builtIn=id&&icon&&!icon.hasAttribute('data-user');
 const glyph=icon?.querySelector('use')?.getAttribute('href')?.slice(1)||'ex-folder';
 const opts=builtIn?[['Open',()=>openApp(id),glyph],...(id===fs.bin?[null,fs.emptyAction()]:fs.pasteAction(id))]:id?fs.actions(id,openApp):[
  ['Open File Explorer',()=>openApp('explorer'),'ex-folder'],
  ['Refresh',()=>renderDesktopFiles(),'replay-icon'],
  ['Arrange Icons',()=>iconLayout.reset()],
  ['Personalize',()=>openApp('settings'),'ex-settings'],
  ...fs.pasteAction(fs.desktop),null,['New',fs.creation(fs.desktop)]
 ];
 if(opts.length){closeMenu();fs.show(e,opts);}
});
byId('newDesktopFolder').onclick=()=>{closeMenu();fs.creation(fs.desktop)[0][1]();};
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!boot.hidden){enter();return}if(!menu.hidden){closeMenu();menuToggle.focus();return}if(active)closeWindow(active)});
window.addEventListener('resize',()=>{for(const w of layers.children){w.style.removeProperty('left');w.style.removeProperty('top')}});
let calendarDay='';
function clock(){
 const now=new Date(),date=now.toLocaleDateString();
 byId('clock').textContent=new Intl.DateTimeFormat(undefined,{hour:'2-digit',minute:'2-digit',hourCycle:preferences.get().clock==='12'?'h12':'h23'}).format(now);
 if(calendarDay===date)return;
 calendarDay=date;
 const time=byId('deskDate'),grid=byId('deskDays'),year=now.getFullYear(),month=now.getMonth(),day=now.getDate();
 time.dateTime=[year,String(month+1).padStart(2,'0'),String(day).padStart(2,'0')].join('-');
 time.textContent=now.toLocaleDateString(undefined,{month:'long',year:'numeric'});
 time.setAttribute('aria-label',now.toLocaleDateString(undefined,{dateStyle:'long'}));
 grid.replaceChildren();
 const append=(label,cls)=>{const s=document.createElement('span');s.textContent=label;if(cls)s.className=cls;grid.append(s);};
 for(let i=0;i<7;i++)append(new Date(2026,0,5+i).toLocaleDateString(undefined,{weekday:'narrow'}),'desk-week');
 const offset=(new Date(year,month,1).getDay()+6)%7,days=new Date(year,month+1,0).getDate();
 for(let i=0;i<offset;i++)append('');
 for(let i=1;i<=days;i++)append(i,i===day?'desk-today':'');
}
clock();setInterval(clock,30000);
window.addEventListener('afterimage-settings',({detail})=>{
 if(detail.name==='sound'||detail.name==='reset')syncSound(detail.name==='sound');
 if(detail.name==='clock'||detail.name==='reset')clock();
 if((detail.name==='icons'||detail.name==='reset')&&preferences.get().icons)iconLayout.refresh();
 if(detail.name==='character'||detail.name==='reset')window.dispatchEvent(new Event('afterimage-appearance'));
});
if(!preferences.get().opening)enter();
else Promise.all([intro.ready,window.afterimageCharacterReady]).then(()=>{if(!boot.hidden)play()});
