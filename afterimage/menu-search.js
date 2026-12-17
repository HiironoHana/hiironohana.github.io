'use strict';
window.makeAfterimageMenu=(panel,fs)=>{
 const search=panel.querySelector('input'),results=panel.querySelector('#menuResults'),live=panel.querySelector('[role=status]');
 const programs=[
  ['explorer','File Explorer','ex-folder','files folders'],
  ['browser','Browser','ex-web','web internet search google'],
  ['talk','Talk with HER','ex-screen','chat conversation character girl prompt'],
  ['settings','Settings','ex-settings','wallpaper accent personalization customize calendar sound'],
  ['terminal','Terminal','term','command line shell console'],
  ['tictactoe','Tic-tac-toe','ex-game','game x o noughts crosses'],
  ['chess','Chess','ex-chess','game board checkmate knight'],
  ['mahjong','Mahjong','ex-mahjong','game solitaire tiles matching pairs'],
  ['sans-simulator','Sans Simulator','ex-game','undertale bones blasters'],
  ['janitor-tools','Profile Studio','ex-project','janitor ai creator tools css html']
 ];
 const portfolio=window.afterimagePortfolio;
 const locations=[
  [fs.desktop,'Desktop','ex-screen','', 'C:'],
  ['workspace',portfolio.name,'ex-folder','workspace', 'C:'],
  ['projects','My Projects','ex-folder','portfolio', 'C: / My Portfolio'],
  ['credits','Credits','ex-folder','license attribution', 'C:'],
  [fs.bin,'Recycle Bin','ex-bin','trash deleted restore', 'System']
 ];
 const saved=[
  ['readme','README.txt','ex-text','', 'C:'],
  ...Object.entries(portfolio.notes).map(([id,n])=>[id,n.name,'ex-text',id==='portfolio-skills'?'luau python c++ experience':id==='portfolio-welcome'?'about patchies nick':'license attribution', (id==='portfolio-credits'?'C: / Credits':'C: / My Portfolio')]),
  ...portfolio.publishedProjects.map(id=>[id,window.afterimageProjects[id].name,window.afterimageProjects[id].icon||'ex-project',window.afterimageProjects[id].keywords||'', 'C: / My Portfolio / My Projects']),
  ['display-error','display-error-07.txt','ex-text','', 'C: / Logs']
 ];
 const normalize=value=>value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 function custom(){
  const output=[], pending=[[fs.desktop,'C: / Desktop']],seen=new Set();
  while(pending.length){
   const [id,path]=pending.shift();
   if(seen.has(id))continue;seen.add(id);
   for(const e of fs.list(id))if(fs.available(e.id)){
    output.push([e.id,e.name,e.type==='folder'?'ex-folder':'ex-text','',path]);
    if(e.type==='folder')pending.push([e.id,path+' / '+e.name]);
   }
  }
  return output;
 }
 function row([id,name,icon,keywords,path],details){
  const b=document.createElement('button');b.type='button';b.className='menu-row';b.dataset.app=id;
  const pict=document.createElement('span');pict.className='menu-icon';pict.innerHTML='<svg aria-hidden="true"><use href="#'+icon+'"/></svg>';
  const labels=document.createElement('span');labels.className='menu-entry';
  const caption=document.createElement('span');caption.className='menu-name';caption.textContent=name;labels.append(caption);
  if(details&&path){const loc=document.createElement('span');loc.className='menu-location';loc.textContent=path;labels.append(loc);}
  b.append(pict,labels);return b;
 }
 function section(title,list,details){
  if(!list.length)return;
  const label=document.createElement('div');label.className='menu-group';label.textContent=title;results.append(label);
  for(const entry of list)results.append(row(entry,details));
 }
 function render(){
  const q=normalize(search.value), need=q.split(' ');
  results.replaceChildren();
  if(!q){section('Programs',programs);section('Places',locations);live.textContent='';return;}
  function match(list){
   return list.filter(([,name,,key,path])=>{const n=normalize([name,key,path].filter(Boolean).join(' '));return need.every(word=>n.includes(word));})
    .sort((a,b)=>Number(normalize(b[1]).startsWith(q))-Number(normalize(a[1]).startsWith(q)));
  }
  section('Programs',match(programs),true);section('Places',match(locations),true);section('Files and folders',match([...saved,...custom()]),true);
  const hits=[...results.querySelectorAll('button')];
  if(hits.length)hits[0].dataset.current='true';
  else{const empty=document.createElement('p');empty.className='menu-empty';empty.textContent='No matching apps or files.';results.append(empty);}
  live.textContent=hits.length+' '+(hits.length===1?'result':'results');
 }
 search.addEventListener('input',render);
 panel.addEventListener('keydown',e=>{
  if(!['ArrowDown','ArrowUp','Enter'].includes(e.key))return;
  const rows=[...results.querySelectorAll('button')],at=rows.indexOf(document.activeElement);
  if(e.target!==search&&at<0)return;
  if(e.key==='Enter'){if(e.target===search&&rows[0]){e.preventDefault();rows[0].click();}return;}
  e.preventDefault();
  const next=at<0?(e.key==='ArrowDown'?0:rows.length-1):at+(e.key==='ArrowDown'?1:-1);
  if(next<0||next>=rows.length){search.focus();return;}
  rows[next].focus();
 });
 return {open(focusSearch=true){search.value='';render();if(focusSearch)search.focus();},render};
};
