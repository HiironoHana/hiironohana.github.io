'use strict';
(()=>{
 const names={c:'Circles',b:'Bamboo',m:'Characters',h:'Honor'};
 const honors=[['E','東','East wind'],['S','南','South wind'],['W','西','West wind'],['N','北','North wind'],['R','中','Red dragon'],['G','發','Green dragon'],['P','□','White dragon']];
 const all=[...['c','b','m'].flatMap(s=>Array.from({length:9},(_,i)=>s+(i+1))),...honors.map(([v])=>'h'+v)];
 const randomize=(list,rand)=>{
  for(let i=list.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[list[i],list[j]]=[list[j],list[i]];}
  return list;
 };
 function layout(kind='terrace'){
  const positions=[];
  function row(y,x,n,z){for(let i=0;i<n;i++)positions.push({id:positions.length,x:x+i,y,z,face:'',gone:false});}
  if(kind==='courtyard'){
   for(let y=1;y<=4;y++)row(y,1,6,0);
   for(let y=2;y<=3;y++)row(y,2,4,1);
  }else{
   for(let y=0;y<6;y++)row(y,y===0||y===5?1:0,y===0||y===5?6:8,0);
   for(let y=1;y<=4;y++)row(y,2,4,1);
   for(let y=2;y<=3;y++)row(y,3,2,2);
  }
  return positions;
 }
 function free(t,tiles){
  if(t.gone)return false;
  let left=false,right=false;
  for(const a of tiles){
   if(a.gone||a.y!==t.y)continue;
   if(a.x===t.x&&a.z>t.z)return false;
   if(a.z!==t.z)continue;
   if(a.x===t.x-1)left=true;
   if(a.x===t.x+1)right=true;
  }
  return !left||!right;
 }
 function solveGeometry(tiles,rand=Math.random){
  const initial=tiles.filter(t=>!t.gone);
  for(let trial=0;trial<32;trial++){
   const work=initial.map(t=>({...t})),plan=[];
   while(plan.length*2<work.length){
    const choices=randomize(work.filter(t=>free(t,work)),rand);
    if(choices.length<2)break;
    const [a,b]=choices;a.gone=b.gone=true;plan.push([a.id,b.id]);
   }
   if(plan.length*2===initial.length)return plan;
  }
  return null;
 }
 function deal(tiles,rand=Math.random){
  const plan=solveGeometry(tiles,rand);
  if(!plan)return null;
  const pool=randomize([...all],rand),faces=pool.slice(0,plan.length);
  for(let i=faces.length;i<plan.length;i++)faces.push(pool[i%pool.length]);
  const shuffled=randomize(faces,rand),byId=new Map(tiles.map(t=>[t.id,t]));
  plan.forEach(([a,b],i)=>{byId.get(a).face=byId.get(b).face=shuffled[i];});
  return plan;
 }
 function available(tiles){
  const groups=new Map();
  for(const t of tiles)if(free(t,tiles)){const g=groups.get(t.face)||[];g.push(t.id);groups.set(t.face,g);}
  return [...groups.values()].flatMap(ids=>ids.flatMap((id,i)=>ids.slice(i+1).map(other=>[id,other])));
 }
 const patterns=[[],[[2,2]],[[1,1],[3,3]],[[1,1],[2,2],[3,3]],[[1,1],[3,1],[1,3],[3,3]],[[1,1],[3,1],[2,2],[1,3],[3,3]],[[1,1],[3,1],[1,2],[3,2],[1,3],[3,3]],[[1,1],[3,1],[1,2],[2,2],[3,2],[1,3],[3,3]],[[1,1],[2,1],[3,1],[1,2],[3,2],[1,3],[2,3],[3,3]],Array.from({length:9},(_,i)=>[i%3+1,(i/3|0)+1])];
 const glyphs='一二三四五六七八九';
 function artwork(face){
  const s=face[0],n=Number(face[1]);
  if(s==='h'){
   const [label,glyph,name]=honors.find(a=>a[0]===face[1]);
   return ['<span class="mah-honor" data-honor="'+label+'">'+glyph+'</span><small>'+label+'</small>',name];
  }
  if(s==='m')return ['<span class="mah-char">'+glyphs[n-1]+'<i>萬</i></span><small>'+n+'</small>',n+' '+names[s]];
  const ink=['#294b68','#a34333','#336854'];
  const paths=patterns[n].map(([x,y],i)=>{
   const a=x*10,b=y*12,c=ink[(i+2+n)%3];
   return s==='c'?'<circle cx="'+a+'" cy="'+b+'" r="'+(n===1?8:3.7)+'" fill="none" stroke="'+c+'" stroke-width="'+(n===1?2.9:2.5)+'"/><circle cx="'+a+'" cy="'+b+'" r="'+(n===1?3.5:1)+'" fill="'+c+'"/>':
    '<path d="M'+a+' '+(b-4)+'v8m-2 -4h4" fill="none" stroke="'+c+'" stroke-width="'+(n===1?4:2.7)+'" stroke-linecap="round"/>';
  }).join('');
  return ['<svg viewBox="0 0 40 48" aria-hidden="true">'+paths+'</svg><small>'+n+'</small>',n+' '+names[s]];
 }
 if(typeof module!=='undefined')module.exports={layout,free,deal,available};
 if(typeof window==='undefined')return;
 window.mountAfterimageMahjong=host=>{
  host.innerHTML='<div class="mah-top"><div><strong>Mahjong</strong><span>Solitaire</span></div><div class="mah-count" aria-live="polite"></div></div><div class="mah-mat"><div class="mah-table" role="group" aria-label="Mahjong tiles"></div></div><div class="mah-bottom"><p role="status">Match two free tiles.</p><div class="mah-controls"><label>Board <select><option value="terrace">Terrace (64 tiles)</option><option value="courtyard">Courtyard (32 tiles)</option></select></label><button data-mah="hint">Hint</button><button data-mah="undo">Undo</button><button data-mah="shuffle">Shuffle</button><button data-mah="new">New deal</button></div><details><summary>How to play</summary><p>Match identical tiles. A tile is free when nothing is stacked above it and at least one of its left or right edges is open.</p></details></div>';
  const grid=host.querySelector('.mah-table'),message=host.querySelector('[role=status]'),count=host.querySelector('.mah-count'),boardPicker=host.querySelector('select');
  const control=key=>host.querySelector('[data-mah="'+key+'"]');
  let tiles,solution,selected=null,hint=[],notice='',history=[],buttons=[];
  function create(){
   grid.replaceChildren();
   buttons=tiles.map(t=>{
    const b=document.createElement('button');b.type='button';b.className='mah-tile';b.dataset.tile=t.id;
    b.style.setProperty('--x',t.x);b.style.setProperty('--y',t.y);b.style.setProperty('--z',t.z);
    b.onclick=()=>pick(t.id);grid.append(b);return b;
   });
  }
  function paint(focus){
   const moves=available(tiles),total=tiles.filter(t=>!t.gone).length;
   for(const t of tiles){
    const b=buttons[t.id],open=free(t,tiles);
    if(b.dataset.face!==t.face){const [art,name]=artwork(t.face);b.innerHTML=art;b.dataset.face=t.face;b.dataset.name=name;}
    b.hidden=t.gone;b.dataset.free=String(open);b.classList.toggle('mah-hint',hint.includes(t.id));
    b.setAttribute('aria-pressed',String(selected===t.id));b.setAttribute('aria-disabled',String(!open));
    b.setAttribute('aria-label',b.dataset.name+(open?', free':', blocked'));
    b.tabIndex=open?0:-1;
   }
   count.textContent=total+' tiles left, '+moves.length+' '+(moves.length===1?'match':'matches');
   message.textContent=notice||(!total?'Board cleared.':!moves.length?'No free pairs. Undo or shuffle.':'Match two free tiles.');
   control('hint').disabled=!moves.length;control('undo').disabled=!history.length;control('shuffle').disabled=!total;
   if(focus){(buttons.find(b=>!b.hidden&&b.dataset.free==='true')||control('new')).focus({preventScroll:true});}
  }
  function newGame(){
   tiles=layout(boardPicker.value);solution=deal(tiles);selected=null;notice='';hint=[];history=[];create();paint(false);
  }
  function record(){history.push({tiles:tiles.map(t=>({...t})),solution});}
  function pick(id){
   const t=tiles[id];
   if(!free(t,tiles)){notice='That tile is blocked.';paint(false);return;}
   hint=[];
   if(id===selected){selected=null;notice='';paint(false);return;}
   if(selected!==null&&tiles[selected].face===t.face){
    const from=selected;record();tiles[from].gone=t.gone=true;selected=null;notice='';
    paint(document.activeElement===buttons[id]&&buttons[id].matches(':focus-visible'));return;
   }
   notice=selected===null?'Choose its matching tile.':'Tiles don’t match. New tile selected.';
   selected=id;paint(false);
  }
  control('hint').onclick=()=>{
   const pairs=available(tiles);
   const planned=solution?.find(([a,b])=>pairs.some(([i,j])=>i===a&&j===b||i===b&&j===a));
   hint=planned||pairs[0]||[];selected=null;notice=hint.length?'A matching pair is marked.':'';paint(false);
  };
  control('undo').onclick=()=>{const old=history.pop();if(!old)return;tiles=old.tiles;solution=old.solution;selected=null;hint=[];notice='Last move undone.';paint(false);};
  control('shuffle').onclick=()=>{
   const candidate=tiles.map(t=>({...t})),next=deal(candidate);
   if(!next){notice='This shape can’t be shuffled. Undo a pair first.';paint(false);return;}
   record();tiles=candidate;solution=next;selected=null;hint=[];notice='Remaining tiles shuffled.';paint(false);
  };
  control('new').onclick=newGame;boardPicker.onchange=newGame;newGame();
 };
})();
