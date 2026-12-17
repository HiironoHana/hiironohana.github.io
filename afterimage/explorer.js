'use strict';
window.mountAfterimageExplorer=(host,openFile,initial='root',fileText={})=>{
 const fs=window.afterimageFiles, portfolio=window.afterimagePortfolio;
 const folders={
  root:{name:'Local Disk (C:)',parent:null,items:[['desktop-files','Desktop','folder'],['games','Games','folder'],['workspace',portfolio.name,'folder'],['credits','Credits','folder'],['logs','Logs','folder'],['readme','README.txt','text']]},
  games:{name:'Games',parent:'root',items:[['tictactoe','Tic-tac-toe','app'],['chess','Chess','app'],['mahjong','Mahjong','app'],['sans-simulator','Sans Simulator','app']]},
  workspace:{name:portfolio.name,parent:'root',items:[
   ['portfolio-welcome',portfolio.notes['portfolio-welcome'].name,'text'],
   ['portfolio-skills',portfolio.notes['portfolio-skills'].name,'text'],
   ['projects','My Projects','folder']
  ]},
  credits:{name:'Credits',parent:'root',items:[['portfolio-credits',portfolio.notes['portfolio-credits'].name,'text']]},
  projects:{name:'My Projects',parent:'workspace',items:portfolio.publishedProjects.map(id=>[id,window.afterimageProjects[id].name,'project'])},
  logs:{name:'Logs',parent:'root',items:[['display-error','display-error-07.txt','text']]}
 };
 const encoder=new TextEncoder();
 const userItems=id=>fs.list(id).map(f=>[f.id,f.name,f.type,f.type==='text'?encoder.encode(f.text||'').length:null]);
 const safe=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function getFolder(id){
  if(Object.hasOwn(folders,id))return {...folders[id],items:[...folders[id].items,...userItems(id)]};
  const e=fs.get(id),fixed=id===fs.desktop||id===fs.bin;
  if(!fixed&&(!e||e.type!=='folder'||!fs.available(id)))return null;
  const items=id===fs.desktop?[['credits','Credits','folder'],...userItems(id)]:userItems(id);
  return {name:id===fs.desktop?'Desktop':id===fs.bin?'Recycle Bin':e.name,parent:fixed?'root':e.parent,items};
 }
 const writable=fs.writable;
 for(const f of Object.values(folders))for(const e of f.items)if(e[2]==='text')e[3]=encoder.encode(fileText[e[0]]||'').length;
 const icon=(name,size=16)=>'<svg width="'+size+'" height="'+size+'" aria-hidden="true"><use href="#'+name+'"/></svg>';
 host.innerHTML='<div class="ex-toolbar"><div class="ex-arrows"><button type="button" data-act="back" title="Back" aria-label="Back">'+icon('ex-back')+'</button><button type="button" data-act="forward" title="Forward" aria-label="Forward">'+icon('ex-next')+'</button><button type="button" data-act="up" title="Up one folder" aria-label="Up one folder">'+icon('ex-up')+'</button></div><nav class="ex-path" aria-label="Current path"></nav><label class="ex-search">'+icon('ex-search')+'<input type="search" autocomplete="off" spellcheck="false" aria-label="Search current folder"></label></div><div class="ex-body"><nav class="ex-tree" aria-label="Folders"><div class="ex-tree-title">This PC</div><div class="ex-tree-items"></div></nav><section class="ex-main" aria-label="Files"><div class="ex-columns" role="group" aria-label="Sort files"><button type="button" data-sort="1">Name</button><button type="button" data-sort="2">Type</button><button type="button" data-sort="3">Size</button></div><div class="ex-files"></div></section></div><div class="ex-status"><span role="status"></span><div class="ex-status-actions"><button type="button" data-act="empty" hidden disabled>Empty Recycle Bin</button><button type="button" data-act="open" disabled>Open</button></div></div>';
 const find=s=>host.querySelector(s), files=find('.ex-files'), tree=find('.ex-tree-items'), path=find('.ex-path'), search=find('input'), status=find('[role=status]'), statusOpen=find('[data-act=open]'), statusEmpty=find('[data-act=empty]'), touch=matchMedia('(pointer:coarse)');
 let history=['root'], cursor=0, selected=null, selectedIds=new Set(), sortField=1, sortDir=1, entries=[];
 if(initial!=='root'&&getFolder(initial)){history.push(initial);cursor=1;}
 const current=()=>history[cursor];
 const typeOf=e=>e[0]===fs.bin?'System folder':e[2]==='project'?'Project':e[2]==='app'?'Application':e[2]==='folder'?'File folder':'Text document';
 const iconOf=e=>e[0]===fs.desktop?'ex-screen':e[0]===fs.bin?'ex-bin':e[2]==='project'?(window.afterimageProjects[e[0]]?.icon||'ex-project'):e[2]==='app'?({chess:'ex-chess',mahjong:'ex-mahjong'}[e[0]]||'ex-game'):e[2]==='folder'?'ex-folder':'ex-text';
 function selectMany(ids){
  selectedIds=ids;selected=ids.size===1?[...ids][0]:null;
  for(const row of files.querySelectorAll('[data-entry]'))row.setAttribute('aria-pressed',String(ids.has(row.dataset.entry)));
  const inBin=current()===fs.bin;
  statusOpen.disabled=!selected;statusOpen.textContent=inBin?'Restore':'Open';
  statusEmpty.hidden=!inBin;statusEmpty.disabled=!inBin||!fs.list(fs.bin).length;
  status.textContent=entries.length+' '+(entries.length===1?'item':'items')+(ids.size?', '+ids.size+' selected':'');
 }
 const select=id=>selectMany(new Set(id?[id]:[]));
 const marquee=window.afterimageMarquee?.attach({surface:files,overlay:host,bounds:()=>{
  const r=files.getBoundingClientRect();return {left:r.left,top:r.top,right:r.left+files.clientWidth,bottom:r.top+files.clientHeight};
 },items:()=>[...files.querySelectorAll('[data-entry]')],id:row=>row.dataset.entry,selected:()=>selectedIds,set:selectMany,blank:el=>!el.closest('button,input,textarea,a,[contenteditable]')});
 function renderRows(){
  const q=search.value.trim().toLowerCase();
  entries=(getFolder(current())||folders.root).items.filter(e=>e[1].toLowerCase().includes(q)).sort((a,b)=>{
   const group=Number(b[2]==='folder')-Number(a[2]==='folder');
   if(group)return group;
   const value=sortField===3?(a[3]||0)-(b[3]||0):sortField===2?typeOf(a).localeCompare(typeOf(b)):a[1].localeCompare(b[1],undefined,{numeric:true});
   return sortDir*(value||a[1].localeCompare(b[1]));
  });
  for(const b of host.querySelectorAll('[data-sort]')){
   const on=Number(b.dataset.sort)===sortField;
   b.dataset.direction=on?(sortDir===1?'asc':'desc'):'';
   b.setAttribute('aria-label',b.textContent.trim()+(on?(sortDir===1?', sorted ascending':', sorted descending'):''));
  }
  const projectCards=current()==='projects'&&entries.length>0&&entries.every(e=>e[2]==='project');
  files.parentElement.dataset.projects=String(projectCards);
  if(projectCards){
   const head='<header class="ex-portfolio-header"><h1>My Projects</h1><p>Games and tools by Patchies.</p></header>';
   files.innerHTML=head+(entries.length?entries.map(e=>{
    const f=window.afterimageProjects[e[0]];
    return '<button type="button" class="ex-file ex-portfolio-row" data-entry="'+e[0]+'" aria-pressed="false" aria-label="Open '+safe(e[1])+'">'+icon(iconOf(e))+'<span><span class="project-row-title">'+safe(e[1])+'</span><span class="project-row-meta">'+safe(f.type)+'</span><span class="project-row-summary">'+safe(f.summary)+'</span></span><span class="project-row-next" aria-hidden="true">›</span></button>';
   }).join(''):'<p class="ex-empty">No items match your search.</p>');
   for(const svg of files.querySelectorAll('button>svg'))svg.classList.add('project-row-icon');
  }else files.innerHTML=entries.length?entries.map(e=>'<button type="button" class="ex-file" data-entry="'+e[0]+'" aria-pressed="false" title="'+safe(e[1])+'"><span class="ex-name">'+icon(iconOf(e))+'<span>'+safe(e[1])+'</span></span><span class="ex-type">'+typeOf(e)+'</span><span class="ex-size">'+(e[3]!=null?e[3]+' B':'')+'</span></button>').join(''):(!q?'<p class="ex-empty">'+(current()===fs.bin?'The Recycle Bin is empty.':'This folder is empty.')+'</p>':'<p class="ex-empty">No items match your search.</p>');
  files.dataset.dropFolder=current();
  for(const row of files.querySelectorAll('[data-entry]')){
   const id=row.dataset.entry;row.dataset.movable=String(fs.available(id));
   if(writable(id)||id===fs.bin)row.dataset.dropFolder=id;
   row.classList.toggle('file-cut',fs.clipboard()===id);
  }
  selectMany(new Set(entries.filter(e=>selectedIds.has(e[0])).map(e=>e[0])));
 }
 function folderTrail(id){
  const trail=[];const seen=new Set();let part=id;
  while(part&&part!=='root'&&!seen.has(part)){seen.add(part);trail.unshift(part);part=getFolder(part)?.parent;}
  return trail;
 }
 function show(){
  const id=current(), f=getFolder(id), trail=folderTrail(id);
  path.innerHTML='<button type="button" data-go="root" title="Local Disk (C:)">'+icon('ex-drive')+'<span>C:</span></button>'+trail.map(key=>'<span class="ex-divider" aria-hidden="true">›</span><button type="button" data-go="'+key+'">'+safe(getFolder(key)?.name||'')+'</button>').join('');
  path.lastChild.setAttribute('aria-current','location');
  tree.innerHTML=['root',fs.desktop,'workspace','projects','credits','games','logs',fs.bin].map(key=>{
   const f=getFolder(key);
   return '<button type="button" data-go="'+key+'" class="'+(key==='projects'?'ex-child ex-grandchild':f.parent?'ex-child':'')+'"'+(key===id?' aria-current="location"':'')+'>'+icon(key===fs.desktop?'ex-screen':key===fs.bin?'ex-bin':f.parent?'ex-folder':'ex-drive')+'<span>'+safe(f.name)+'</span></button>';
  }).join('');
  find('[data-act=back]').disabled=cursor===0;find('[data-act=forward]').disabled=cursor===history.length-1;find('[data-act=up]').disabled=!f.parent;
  search.value='';search.placeholder=id==='root'?'Search Local Disk':'Search '+f.name;
  marquee?.cancel();selectedIds.clear();selected=null;renderRows();
 }
 function go(id){if(!getFolder(id)||current()===id)return;history=history.slice(0,cursor+1);history.push(id);cursor++;show();}
 function activate(id){
  const entry=entries.find(e=>e[0]===id);if(!entry)return;
  if(current()===fs.bin){const err=fs.restore(id);if(err)document.getElementById('fileFeedback').textContent=err;return;}
  if(entry[2]==='folder'){go(id);files.querySelector('button')?.focus();}
  else openFile(id);
 }
 host.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||!host.contains(b))return;
  const {act,entry,go:target,sort}=b.dataset;
  if(entry){if(e.ctrlKey||e.metaKey){const next=new Set(selectedIds);if(next.has(entry))next.delete(entry);else next.add(entry);selectMany(next);return;}select(entry);if(touch.matches||e.detail===0||entries.some(row=>row[0]===entry&&row[2]==='project'))activate(entry);return;}
  if(target){const inTree=tree.contains(b);go(target);(inTree?tree:path).querySelector('[data-go="'+target+'"]')?.focus();return;}
  if(sort){const next=Number(sort);sortDir=sortField===next?-sortDir:1;sortField=next;renderRows();return;}
  if(act==='open')activate(selected);
  if(act==='empty'&&current()===fs.bin)fs.askEmpty();
  if(act==='up'&&getFolder(current())?.parent)go(getFolder(current()).parent);
  if(act==='back'&&cursor>0){cursor--;while(cursor>0&&!getFolder(current()))cursor--;show();}
  if(act==='forward'&&cursor<history.length-1){let next=cursor+1;while(next<history.length&&!getFolder(history[next]))next++;if(next<history.length){cursor=next;show();}}
 });
 files.addEventListener('dblclick',e=>{const b=e.target.closest('[data-entry]');if(b&&!e.ctrlKey&&!e.metaKey&&!touch.matches&&!entries.some(row=>row[0]===b.dataset.entry&&row[2]==='project'))activate(b.dataset.entry);});
 files.addEventListener('keydown',e=>{
  const rows=[...files.querySelectorAll('button')], i=rows.indexOf(document.activeElement);
  if(i<0||!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
  e.preventDefault();const n=e.key==='Home'?0:e.key==='End'?rows.length-1:Math.max(0,Math.min(rows.length-1,i+(e.key==='ArrowDown'?1:-1)));
  rows[n].focus();select(rows[n].dataset.entry);
 });
 host.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&!e.target.closest('input,textarea,[contenteditable]')){
   if(e.key.toLowerCase()==='a'&&files.contains(e.target)){e.preventDefault();selectMany(new Set(entries.map(row=>row[0])));return;}
   if(e.key.toLowerCase()==='x'&&selected&&fs.available(selected)){e.preventDefault();fs.cut(selected);}
   if(e.key.toLowerCase()==='v'&&fs.pasteAction(current()).length){e.preventDefault();const issue=fs.paste(current());if(issue)document.getElementById('fileFeedback').textContent=issue;}
  }
  if(e.ctrlKey&&e.key.toLowerCase()==='f'){e.preventDefault();search.focus();}
  if(e.key==='Escape'&&e.target===search&&search.value){e.stopPropagation();search.value='';renderRows();}
 });
 files.addEventListener('contextmenu',e=>{
  const id=e.target.closest('[data-entry]')?.dataset.entry;
  const opts=id?(fs.get(id)?fs.actions(id,activate):[...fs.pasteAction(id)]):current()===fs.bin?[fs.emptyAction()]:writable(current())?[...fs.pasteAction(current()),['New',fs.creation(current())]]:[];
  if(opts.length)fs.show(e,opts);
 });
 search.addEventListener('input',renderRows);
 show();
 return {go,current,refresh:()=>{
  if(!getFolder(current())){
   history=['root',fs.desktop];cursor=1;show();
  }else if(current()!=='root'&&folderTrail(current()).map(id=>id+':'+getFolder(id)?.name).join('|')!==[...path.querySelectorAll('[data-go]:not([data-go=root])')].map(b=>b.dataset.go+':'+b.textContent.trim()).join('|')){
   const q=search.value;show();search.value=q;renderRows();
  }else renderRows();
 }};
};
