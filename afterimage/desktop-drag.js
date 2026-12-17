'use strict';
window.afterimageDrag=({desktop,icons,fs,phone})=>{
 const SIZE=[92,80],key='afterimage-icon-positions-v1';
 const saved=new Map(),placed=new Map();
 const toast=document.createElement('div');toast.className='drag-toast';toast.hidden=true;toast.setAttribute('aria-hidden','true');desktop.append(toast);
 const ghost=document.createElement('div');ghost.className='drag-ghost';ghost.hidden=true;ghost.setAttribute('aria-hidden','true');desktop.append(ghost);
 let source=null,candidate=null,mark=null,off=0,toastTimer=0;
 try{for(const [id,p] of JSON.parse(localStorage.getItem(key)||'[]')){
  if(typeof id==='string'&&Array.isArray(p)&&p.length===2&&p.every(n=>Number.isInteger(n)&&n>=0&&n<250))saved.set(id,p);
 }}catch{}
 function persist(){try{localStorage.setItem(key,JSON.stringify([...saved]));}catch{}}
 function bounds(){
  const r=icons.getBoundingClientRect();
  return {r,cols:Math.max(1,Math.floor(r.width/SIZE[0])),rows:Math.max(1,Math.floor(icons.parentElement.clientHeight/SIZE[1]))};
 }
 function refresh(){
  const buttons=[...icons.querySelectorAll('.shortcut')];
  for(const b of buttons){b.draggable=false;b.classList.toggle('file-cut',fs.clipboard()===b.dataset.app);}
  for(const b of desktop.querySelectorAll('.ex-file'))b.classList.toggle('file-cut',fs.clipboard()===b.dataset.entry);
  if(phone.matches){for(const b of buttons){b.style.removeProperty('grid-column');b.style.removeProperty('grid-row');}return;}
  const {cols,rows}=bounds(),occupied=new Set();placed.clear();
  const code=p=>p[0]+':'+p[1];
  function assign(b,p){
   placed.set(b.dataset.app,p);occupied.add(code(p));
   b.style.gridColumn=String(p[0]+1);b.style.gridRow=String(p[1]+1);
  }
  for(const b of buttons){
   const p=saved.get(b.dataset.app);
   if(p&&p[0]<cols&&p[1]<rows&&!occupied.has(code(p)))assign(b,p);
  }
  const slots=[],left=Math.min(cols,2);
  for(let y=0;y<rows;y++)for(let x=0;x<left;x++)slots.push([x,y]);
  for(let y=0;y<rows;y++)for(let x=left;x<cols;x++)slots.push([x,y]);
  for(let y=rows;slots.length<buttons.length+placed.size;y++)for(let x=0;x<cols;x++)slots.push([x,y]);
  let i=0;
  for(const b of buttons)if(!placed.has(b.dataset.app)){
   while(occupied.has(code(slots[i])))i++;
   assign(b,slots[i++]);
  }
 }
 function place(id,event){
  const {r,cols,rows}=bounds(),x=Math.max(0,Math.min(cols-1,Math.floor((event.clientX-r.left)/SIZE[0]))),
   y=Math.max(0,Math.min(rows-1,Math.floor((event.clientY-r.top)/SIZE[1])));
  const at=[x,y],previous=placed.get(id);
  const other=[...placed].find(([name,p])=>name!==id&&p[0]===x&&p[1]===y)?.[0];
  if(other&&previous){saved.set(other,previous);}
  else if(other){saved.delete(other);}
  saved.set(id,at);persist();refresh();
 }
 function highlight(el,blocked=false){
  if(el===mark&&el?.classList.contains('file-drop-denied')===blocked)return;
  mark?.classList.remove('file-drop-ready','file-drop-denied');mark=el;
  mark?.classList.add(blocked?'file-drop-denied':'file-drop-ready');
 }
 function clear(){
  source?.el.classList.remove('file-dragging');source=null;candidate=null;ghost.hidden=true;highlight(null);
 }
 function destination(el){
  if(!el?.closest||el.closest('.dock,#appMenu,#fileContext,#fileDialog'))return null;
  const win=el.closest('.window');
  if(win){
   if(win.dataset.app!=='explorer'||!source.file)return null;
   const node=el.closest('[data-drop-folder],button[data-go]');
   if(!node)return null;
   return {id:node.dataset.dropFolder||node.dataset.go,el:node};
  }
  const shortcut=el.closest('#desktopIcons .shortcut'),id=shortcut?.dataset.app;
  if(source.file&&id&&id!==source.id&&(id===fs.bin||fs.writable(id)))return {id,el:shortcut};
  return {id:fs.desktop,el:shortcut||icons.parentElement,place:true};
 }
 function issue(target){
  if(!target)return 'Drop onto the desktop or a folder.';
  if(!source.file)return target.place?'':'Shortcuts stay on the desktop.';
  if(target.id===fs.bin)return fs.available(source.id)?'':'This item is no longer available.';
  return fs.moveIssue(source.id,target.id);
 }
 function feedback(message){
  if(message){clearTimeout(toastTimer);toast.textContent=message;toast.hidden=false;toastTimer=setTimeout(()=>{toast.hidden=true;},2200);}
  const live=document.getElementById('fileFeedback');live.textContent='';
  if(message)requestAnimationFrame(()=>{live.textContent=message;});
 }
 desktop.addEventListener('pointerdown',e=>{
  off=0;
  if(e.button!==0||!e.isPrimary||e.pointerType==='touch'||phone.matches)return;
  const icon=e.target.closest('#desktopIcons .shortcut'),row=e.target.closest('.ex-file[data-entry]');
  if(!icon&&!row)return;
  const id=icon?.dataset.app||row.dataset.entry,file=fs.available(id);
  if(!file&&!icon)return;
  candidate={id,file,el:icon||row,pid:e.pointerId,x:e.clientX,y:e.clientY};
 });
 window.addEventListener('pointermove',e=>{
  if(!candidate||candidate.pid!==e.pointerId)return;
  if(!source){
   if(Math.hypot(e.clientX-candidate.x,e.clientY-candidate.y)<6)return;
   if(!candidate.el.isConnected){clear();return;}
   source=candidate;fs.hide();source.el.classList.add('file-dragging');
   ghost.replaceChildren();
   const svg=source.el.querySelector('svg');
   if(svg)ghost.append(svg.cloneNode(true));
   ghost.append(document.createTextNode(fs.get(source.id)?.name||source.el.title||source.el.textContent.trim()));
   ghost.hidden=false;
   try{desktop.setPointerCapture(e.pointerId);}catch{}
  }
  e.preventDefault();
  ghost.style.left=Math.max(0,Math.min(innerWidth-ghost.offsetWidth-5,e.clientX+13))+'px';
  ghost.style.top=Math.max(0,Math.min(innerHeight-ghost.offsetHeight-5,e.clientY+13))+'px';
  const dest=destination(document.elementFromPoint(e.clientX,e.clientY)),err=issue(dest);
  ghost.classList.toggle('file-drop-denied',!!err);
  highlight(dest?.el||null,!!err);
 },{capture:true,passive:false});
 window.addEventListener('pointerup',e=>{
  if(!candidate||candidate.pid!==e.pointerId)return;
  if(!source){clear();return;}
  e.preventDefault();
  const dest=destination(document.elementFromPoint(e.clientX,e.clientY)),err=issue(dest),{id,file}=source,name=fs.get(id)?.name;
  if(!err){
   const result=file?(dest.id===fs.bin?fs.remove(id):fs.move(id,dest.id)):'';
   if(!result&&dest.place)place(id,e);
   if(result)feedback(result);
   else if(file){if(fs.clipboard()===id)fs.clearCut();feedback(dest.id===fs.bin?name+' sent to Recycle Bin.':name+' moved.');}
  }else feedback(err);
  clear();off=performance.now()+240;
 },{capture:true,passive:false});
 window.addEventListener('pointercancel',e=>{if(candidate?.pid===e.pointerId)clear();});
 window.addEventListener('blur',clear);
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&source){e.preventDefault();e.stopImmediatePropagation();const pid=source.pid;clear();off=performance.now()+240;if(desktop.hasPointerCapture(pid))desktop.releasePointerCapture(pid);}
 },true);
 desktop.addEventListener('click',e=>{
  if(performance.now()<off&&e.detail>0&&e.target.closest('.shortcut,.ex-file')){e.preventDefault();e.stopImmediatePropagation();}
 },true);
 desktop.addEventListener('keydown',e=>{
  if(e.target.closest('.window,input,textarea,[contenteditable]')||!(e.ctrlKey||e.metaKey))return;
  const id=e.target.closest('.shortcut')?.dataset.app;
  if(e.key.toLowerCase()==='x'&&fs.available(id)){e.preventDefault();fs.cut(id);}
  if(e.key.toLowerCase()==='v'&&fs.pasteAction(fs.desktop).length){e.preventDefault();feedback(fs.paste(fs.desktop));}
 });
 window.addEventListener('afterimage-clipboard',refresh);
 window.addEventListener('resize',refresh);phone.addEventListener('change',refresh);
 refresh();
 return {refresh,reset(){saved.clear();persist();refresh();}};
};
