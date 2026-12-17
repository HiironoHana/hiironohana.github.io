'use strict';
window.afterimageFiles=(()=>{
 const key='afterimage-files-v1', desktop='desktop-files', bin='recycle', MAX=150;
 const fixed=new Set([desktop,'root','workspace','logs','games']);
 const reserved={[desktop]:['credits'],root:['desktop','games','my portfolio','credits','logs','readme.txt'],workspace:['my projects','read me.txt','skills.txt'],logs:['display-error-07.txt'],games:['tic-tac-toe','chess','mahjong','sans simulator']};
 let records=[],clipboard=null,lastStored=null;
 try{
  lastStored=localStorage.getItem(key);
  const saved=JSON.parse(lastStored||'[]');
  if(Array.isArray(saved))records=saved.filter(e=>e&&/^u-[\da-f-]+$/.test(e.id)&&typeof e.name==='string'&&typeof e.parent==='string'&&['text','folder'].includes(e.type)).slice(0,MAX);
 }catch{}
 const byId=id=>records.find(e=>e.id===id);
 const trim=(v,type)=>{
  let n=v.trim();if(type==='text'&&!/\.txt$/i.test(n))n+='.txt';
  return n.length>70||!n||n==='.'||n==='..'||n==='.txt'||/[\\/:*?"<>|\x00-\x1f]/.test(n)?null:n;
 };
 const unique=(name,parent,skip)=>!(reserved[parent]||[]).includes(name.toLowerCase())&&!records.some(e=>e.parent===parent&&!e.deleted&&e.id!==skip&&e.name.toLowerCase()===name.toLowerCase());
 function spare(name,parent,skip){
  if(unique(name,parent,skip))return name;
  const ext=byId(skip)?.type==='text'||/\.txt$/i.test(name)?'.txt':'';
  const base=ext?name.slice(0,-4):name;
  for(let n=2;n<=MAX+2;n++){const suffix=' ('+n+')'+ext, candidate=base.slice(0,70-suffix.length)+suffix;if(unique(candidate,parent,skip))return candidate;}
 }
 function persist({notify=true}={}){
  try{const next=JSON.stringify(records);localStorage.setItem(key,next);lastStored=next;}catch{return 'Couldn’t save. Check your browser storage.'}
  if(notify)window.dispatchEvent(new Event('afterimage-files-changed'));
  return '';
 }
 function add(parent,type,name){
  if(!writable(parent))return 'This folder is read-only.';
  if(records.length>=MAX)return 'No more room for files. Try emptying the Recycle Bin.';
  name=trim(name,type);if(!name)return 'Enter a valid name, up to 70 characters.';
  if(!unique(name,parent))return 'That name is already in use.';
  const id='u-'+crypto.randomUUID();
  records.push({id,parent,type,name,text:'',deleted:false});
  const err=persist();if(err)records.pop();return err;
 }
 // The chat has only this create-new-note entry point; no edit or delete.
 function createHerNote(title,body){
  if(typeof title!=='string'||typeof body!=='string')return {error:'I need a plain text note.'};
  if(records.length>=MAX)return {error:'The desktop is full.'};
  const proposed=trim(title,'text');
  if(!proposed)return {error:'That isn’t a valid note name.'};
  const name=spare(proposed,desktop),id='u-'+crypto.randomUUID();
  records.push({id,parent:desktop,type:'text',name,text:body.slice(0,2000),deleted:false});
  const error=persist();
  if(error){records.pop();return {error};}
  return {id,name};
 }
 function rename(id,name){
  const e=byId(id);if(!e||e.deleted)return 'This item is no longer available.';
  name=trim(name,e.type);if(!name)return 'Enter a valid name, up to 70 characters.';
  if(!unique(name,e.parent,id))return 'That name is already in use.';
  const old=e.name;e.name=name;const err=persist();if(err)e.name=old;return err;
 }
 function remove(id){
  const e=byId(id);if(!e||e.deleted)return;
  e.deleted=true;const err=persist();if(err)e.deleted=false;return err;
 }
 function restore(id){
  const e=byId(id);if(!e?.deleted)return;
  const old={name:e.name,parent:e.parent};
  if(!writable(e.parent))e.parent=desktop;
  e.name=spare(e.name,e.parent,id);e.deleted=false;
  const err=persist();if(err)Object.assign(e,old,{deleted:true});return err;
 }
 function available(id){
  const seen=new Set();let e=byId(id);
  if(!e)return false;
  while(e){if(e.deleted||seen.has(e.id))return false;seen.add(e.id);if(fixed.has(e.parent))return true;e=byId(e.parent);}
  return false;
 }
 function writable(id){return fixed.has(id)||(byId(id)?.type==='folder'&&available(id));}
 function moveIssue(id,parent){
  const entry=byId(id);
  if(!entry||!available(id))return 'This item can no longer be moved.';
  if(!writable(parent))return 'This folder is read-only.';
  for(let ancestor=byId(parent);ancestor;ancestor=byId(ancestor.parent)){
   if(ancestor.id===id)return 'A folder can’t go inside itself.';
   if(!available(ancestor.id))return 'This folder is not available.';
  }
  if(!unique(entry.name,parent,id))return 'An item with that name is already there.';
  return '';
 }
 function move(id,parent){
  const issue=moveIssue(id,parent);if(issue)return issue;
  const entry=byId(id),old=entry.parent;
  if(old===parent)return '';
  entry.parent=parent;
  const err=persist();if(err)entry.parent=old;
  return err;
 }
 function setClipboard(id){
  clipboard=id&&available(id)?id:null;
  window.dispatchEvent(new Event('afterimage-clipboard'));
 }
 function cut(id){
  if(!available(id))return 'This item can’t be cut.';
  setClipboard(id);document.getElementById('fileFeedback').textContent=byId(id).name+' cut. Paste it in another folder.';
  return '';
 }
 function paste(parent){
  if(!clipboard)return '';
  const err=move(clipboard,parent);if(!err)setClipboard(null);
  return err;
 }
 function pasteAction(parent){
  return clipboard&&available(clipboard)&&writable(parent)?[['Paste',()=>paste(parent),'ex-text']]:[];
 }
 function update(id,value){
  const e=byId(id);if(!e||!available(id))return 'This file is in the Recycle Bin.';
  const old=e.text;e.text=value.slice(0,16000);
  const err=persist({notify:false});if(err)e.text=old;return err;
 }
 const list=parent=>records.filter(e=>parent===bin?e.deleted:e.parent===parent&&!e.deleted);
 const dialog=document.getElementById('fileDialog'), form=dialog.querySelector('form'), field=form.querySelector('input'), error=form.querySelector('[role=status]');
 const purgeDialog=document.getElementById('emptyBinDialog'),purgeForm=purgeDialog.querySelector('form'),
  purgeMessage=purgeDialog.querySelector('.purge-message'),purgeError=purgeDialog.querySelector('[role=status]'),
  purgeConfirm=purgeForm.querySelector('[type=submit]');
 let purgeSnapshot=null;
 function trashedIds(){
  const ids=new Set(records.filter(e=>e.deleted).map(e=>e.id));
  // Folders take their children with them, even though only the folder has a bin row.
  let added;
  do{
   added=false;
   for(const e of records)if(ids.has(e.parent)&&!ids.has(e.id)){ids.add(e.id);added=true;}
  }while(added);
  return ids;
 }
 function askEmpty(){
  if(purgeDialog.open)return;
  const ids=trashedIds();if(!ids.size)return;
  purgeSnapshot=ids;
  purgeMessage.textContent='Permanently delete '+ids.size+(ids.size===1?' item':' items')+' from the Recycle Bin? You can’t undo this.';
  purgeError.textContent='';purgeConfirm.disabled=false;purgeDialog.showModal();
  purgeForm.querySelector('[data-cancel]').focus();
 }
 purgeForm.querySelector('[data-cancel]').onclick=()=>purgeDialog.close();
 purgeDialog.addEventListener('close',()=>{purgeSnapshot=null;});
 purgeForm.addEventListener('submit',e=>{
  e.preventDefault();if(!purgeSnapshot)return;
  const ids=trashedIds();
  try{
   if(localStorage.getItem(key)!==lastStored||ids.size!==purgeSnapshot.size||[...ids].some(id=>!purgeSnapshot.has(id))){
    purgeError.textContent='The bin changed. Refresh the page and check it before trying again.';purgeConfirm.disabled=true;return;
   }
  }catch{purgeError.textContent='Couldn’t read this browser’s storage. Nothing was deleted.';return;}
  const old=records;records=records.filter(e=>!ids.has(e.id));
  const issue=persist({notify:false});
  if(issue){records=old;purgeError.textContent=issue;return;}
  if(ids.has(clipboard))setClipboard(null);
  purgeSnapshot=null;purgeDialog.close();window.dispatchEvent(new Event('afterimage-files-changed'));
  document.getElementById('fileFeedback').textContent='Recycle Bin emptied.';
 });
 function emptyAction(){return ['Empty Recycle Bin',askEmpty,'ex-bin',!list(bin).length];}
 const menu=document.getElementById('fileContext');let onSave=null,priorFocus=null;
 function ask(kind,initial,action){
  form.querySelector('h2').textContent=kind;field.value=initial;error.textContent='';onSave=action;dialog.showModal();field.focus();
  const end=/\.txt$/i.test(initial)?initial.length-4:initial.length;field.setSelectionRange(0,end);
 }
 form.addEventListener('submit',e=>{e.preventDefault();const issue=onSave?.(field.value);
  if(issue){error.textContent=issue;return;}dialog.close();});
 form.querySelector('[data-cancel]').onclick=()=>dialog.close();
 let base=null, sub=null, anchor=null;
 function closeSub(focus=false){
  if(!sub||sub.hidden)return;
  sub.hidden=true;anchor?.setAttribute('aria-expanded','false');
  if(focus)anchor?.focus();
 }
 function hide(returnFocus=false){
  if(menu.hidden)return;
  closeSub();menu.hidden=true;
  if(returnFocus&&priorFocus?.isConnected)priorFocus.focus();priorFocus=null;
 }
 function position(panel,x,y){
  panel.style.left=Math.max(4,Math.min(innerWidth-panel.offsetWidth-5,x))+'px';
  panel.style.top=Math.max(4,Math.min(innerHeight-panel.offsetHeight-5,y))+'px';
 }
 function listPanel(options,isSub=false){
  const panel=document.createElement('div');panel.className='context-list'+(isSub?' context-sub':'');
  panel.setAttribute('role','menu');panel.setAttribute('aria-label',isSub?'New item':'File actions');
  if(isSub)panel.id='newItemMenu';
  for(const opt of options){
   if(!opt){const rule=document.createElement('div');rule.className='context-separator';rule.setAttribute('role','separator');panel.append(rule);continue;}
   const [label,action,icon,disabled]=opt, nested=Array.isArray(action);
   const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.tabIndex=-1;b.disabled=!!disabled;
   const pict=document.createElement('span');pict.className='context-icon';
   if(icon)pict.innerHTML='<svg aria-hidden="true"><use href="#'+icon+'"/></svg>';
   const text=document.createElement('span');text.textContent=label;b.append(pict,text);
   if(nested){
    const arrow=document.createElement('span');arrow.className='context-arrow';arrow.textContent='›';arrow.setAttribute('aria-hidden','true');b.append(arrow);
    b.setAttribute('aria-haspopup','menu');b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','newItemMenu');
    function open(focus=false){
     if(anchor!==b){sub?.remove();anchor=b;sub=listPanel(action,true);menu.append(sub);}
     sub.hidden=false;b.setAttribute('aria-expanded','true');
     const r=b.getBoundingClientRect(),box=panel.getBoundingClientRect(),w=sub.offsetWidth;
     const right=innerWidth>=box.right+w+4,left=box.left>=w+4;
     position(sub,right?box.right-1:left?box.left-w+1:box.left+15,right||left?r.top-4:r.bottom+2);
     if(focus)sub.querySelector('button')?.focus();
    }
    b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')open();});
    b.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();open(true);}});
    b.onclick=()=>open(true);
   }else{
    if(!isSub)b.addEventListener('pointerenter',()=>closeSub());
    b.onclick=()=>{hide(true);const issue=action();if(typeof issue==='string'&&issue)document.getElementById('fileFeedback').textContent=issue;};
   }
   panel.append(b);
  }
  return panel;
 }
 function show(event,options){
  event.preventDefault();event.stopPropagation();hide();priorFocus=document.activeElement;
  base=listPanel(options);sub=null;anchor=null;menu.replaceChildren(base);menu.hidden=false;
  const r=event.target.getBoundingClientRect(),fallback=event.clientX===0&&event.clientY===0;
  position(base,fallback?r.left:event.clientX,fallback?r.bottom:event.clientY);
  (base.querySelector('button:not(:disabled)')||base).focus();
 }
 document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target))hide();},true);
 window.addEventListener('resize',()=>hide());
 document.addEventListener('keydown',e=>{
  if(purgeDialog.open&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();purgeDialog.close();return;}
  if(dialog.open&&e.key==='Escape'){e.stopPropagation();dialog.close();return;}
  if(menu.hidden)return;
  const inSub=sub&&!sub.hidden&&sub.contains(e.target);
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(inSub)closeSub(true);else hide(true);return;}
  if(e.key==='ArrowLeft'&&inSub){e.preventDefault();closeSub(true);return;}
  if(e.key==='Tab'){hide(true);return;}
  if(menu.contains(e.target)&&['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
   e.preventDefault();const bs=[...(inSub?sub:base).querySelectorAll('button:not(:disabled)')],i=bs.indexOf(document.activeElement);if(!bs.length)return;
   bs[e.key==='Home'?0:e.key==='End'?bs.length-1:(i+(e.key==='ArrowDown'?1:bs.length-1))%bs.length].focus();
  }
 },true);
 function creation(parent){
  return [['New folder',()=>ask('New folder',spare('New folder',parent),name=>add(parent,'folder',name)),'ex-folder'],
   ['New text document',()=>ask('New text document',spare('New text document.txt',parent),name=>add(parent,'text',name)),'ex-text']];
 }
 function actions(id,open){
  const e=byId(id);if(!e)return [];
  if(e.deleted)return [['Restore',()=>restore(id),'replay-icon']];
  return [['Open',()=>open(id),e.type==='folder'?'ex-folder':'ex-text'],null,['Cut',()=>cut(id)],...pasteAction(id),['Rename',()=>ask('Rename',e.name,name=>rename(id,name))],['Move to Recycle Bin',()=>remove(id),'ex-bin']];
 }
 return {desktop,bin,get:byId,list,available,update,creation,actions,askEmpty,emptyAction,show,hide,restore,remove,writable,moveIssue,move,cut,paste,pasteAction,clipboard:()=>clipboard,clearCut:()=>setClipboard(null),createHerNote};
})();
