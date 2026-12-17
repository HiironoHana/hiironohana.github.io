import { Chess } from './vendor/chess-rules.mjs';
const types={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
const files='abcdefgh';
const art=(c,t)=>'chess-pieces/'+c+t.toUpperCase()+'.svg';
const color=c=>c==='w'?'White':'Black';
export function mountChess(host) {
 host.innerHTML='<div class="chess-layout"><div class="chess-tabletop"><div class="chess-player" data-owner="her"><span class="chess-light"></span><strong>Her</strong><small></small></div><div class="chess-stage"><div class="chess-grid" role="group" aria-label="Chess board"></div><div class="chess-promotion" role="group" aria-label="Choose a promotion piece" hidden><div><strong>Promote pawn</strong><div class="chess-choices"></div><button type="button" class="chess-cancel">Cancel</button></div></div></div><div class="chess-player" data-owner="you"><span class="chess-light"></span><strong>You</strong><small></small></div></div><aside class="chess-panel"><div class="chess-status" role="status" aria-live="polite"></div><div class="chess-setup"><label>Difficulty <select class="chess-level"><option value="casual">Casual</option><option value="club" selected>Standard</option><option value="sharp">Sharp</option></select></label><label>Play as <select class="chess-color"><option value="w">White</option><option value="b">Black</option></select></label></div><div class="chess-log"><div class="chess-log-head"><span>#</span><span>White</span><span>Black</span></div><ol aria-label="Move history"></ol></div><div class="chess-buttons"><button type="button" class="chess-undo">Take back</button><button type="button" class="chess-new">New game</button></div><a class="chess-credits" href="chess-pieces/credits.txt" target="_blank" rel="noopener noreferrer">Cburnett’s pieces (CC BY-SA 3.0)</a></aside></div>';
 const find=s=>host.querySelector(s), grid=find('.chess-grid'), log=find('.chess-log ol'), overlay=find('.chess-promotion');
 const level=find('.chess-level'), side=find('.chess-color'), undo=find('.chess-undo');
 const cells=[], undoOn=()=>game.history().some((_,i)=>i%2===(you==='w'?0:1));
 let game=new Chess(), you='w', selected='', choices=[], pending=null, focusAt=52, last=null, worker=null,ticket=0,timer=0,thinking=false,dragSource=null;
 function img(c,t){
  const image=document.createElement('img');image.src=art(c,t);image.alt='';return image;
 }
 for(let i=0;i<64;i++){
  const b=document.createElement('button');b.type='button';b.className='chess-square';
  const picture=img('w','p');picture.hidden=true;picture.draggable=false;
  b.innerHTML='<span class="chess-rank"></span><span class="chess-file"></span>';
  b.append(picture);grid.append(b);cells.push(b);
  b.addEventListener('focus',()=>setFocus(i));
  b.addEventListener('click',()=>pick(b.dataset.square));
  b.addEventListener('keydown',e=>{
   const dx=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0,dy=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;
   if(dx||dy){e.preventDefault();cells[8*Math.max(0,Math.min(7,(i>>3)+dy))+Math.max(0,Math.min(7,i%8+dx))].focus();}
   if(e.key==='Escape'){selected='';choices=[];board();}
  });
  b.addEventListener('dragstart',e=>{
   if(!canSelect(b.dataset.square)){e.preventDefault();return;}
   dragSource=b.dataset.square;select(dragSource);e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',dragSource);
  });
  b.addEventListener('dragover',e=>{if(dragSource){e.preventDefault();e.dataTransfer.dropEffect='move';}});
  b.addEventListener('drop',e=>{if(dragSource){e.preventDefault();const start=dragSource;dragSource=null;if(start!==b.dataset.square)pick(b.dataset.square);}});
  b.addEventListener('dragend',()=>{dragSource=null;});
 }
 function setFocus(i){focusAt=i;cells.forEach((b,j)=>b.tabIndex=i===j?0:-1);}
 function board(){
  const marks=new Set(choices.map(m=>m.to)), data=game.board(), check=game.isCheck();
  cells.forEach((b,i)=>{
   const x=i%8,y=i>>3,f=you==='w'?x:7-x,r=you==='w'?y:7-y;
   const square=files[f]+(8-r),p=data[r][f],picture=b.lastElementChild;
   b.dataset.square=square;
   b.dataset.tone=(f+r)%2?'dark':'light';
   b.dataset.mark=selected===square?'selected':check&&p?.type==='k'&&p.color===game.turn()?'check':last&&(last.from===square||last.to===square)?'last':'';
   b.dataset.target=marks.has(square)?p?'capture':'move':'';
   b.classList.toggle('can-grab',canSelect(square,p));
   b.draggable=canSelect(square,p);
   b.getElementsByClassName('chess-rank')[0].textContent=x===0?8-r:'';
   b.getElementsByClassName('chess-file')[0].textContent=y===7?files[f]:'';
   b.setAttribute('aria-label',square+(p?', '+color(p.color)+' '+types[p.type]:'')+(marks.has(square)?', legal move':''));
   if(p){const src=art(p.color,p.type);if(picture.getAttribute('src')!==src)picture.src=src;}
   picture.hidden=!p;
  });
 }
 function render(){
  const mate=game.isCheckmate(), drawn=game.isDraw(), who=game.turn();
  board();
  for(const whoIs of ['you','her']){
   const p=find('[data-owner='+whoIs+']'), c=whoIs==='you'?you:you==='w'?'b':'w';
   p.dataset.active=String(!mate&&!drawn&&who===c);p.querySelector('small').textContent=color(c);
  }
  find('.chess-status').textContent=mate?(who===you?'Checkmate. She wins.':'Checkmate. You win.') :
   drawn?(game.isStalemate()?'Stalemate.':game.isThreefoldRepetition()?'Draw by repetition.':game.isInsufficientMaterial()?'Draw: insufficient material.':'Draw by fifty-move rule.') :
   who===you?(game.isCheck()?'You’re in check.':'Your move'):(game.isCheck()?'She’s in check':'She’s thinking…');
  const moves=game.history();log.replaceChildren();
  if(!moves.length){const li=document.createElement('li');li.className='chess-empty';li.textContent='No moves yet';log.append(li);}
  for(let i=0;i<moves.length;i+=2){
   const li=document.createElement('li');
   [String(i/2+1)+'.',moves[i],moves[i+1]||''].forEach(text=>{const span=document.createElement('span');span.textContent=text;li.append(span);});log.append(li);
  }
  log.scrollTop=log.scrollHeight;undo.disabled=!undoOn();
 }
 function canSelect(s,p=game.get(s)){return !thinking&&!pending&&game.turn()===you&&p?.color===you&&!game.isGameOver();}
 function select(s){selected=s;choices=game.moves({square:s,verbose:true});board();}
 function pick(s){
  if(thinking||pending||game.isGameOver()||game.turn()!==you)return;
  if(s===selected){selected='';choices=[];board();return;}
  const options=choices.filter(m=>m.to===s);
  if(options.length>1){promote(options);return;}
  if(options.length===1){commit(options[0]);return;}
  if(canSelect(s))select(s);else{selected='';choices=[];board();}
 }
 function promote(options){
  pending=options;overlay.hidden=false;
  const row=find('.chess-choices');row.replaceChildren();
  for(const t of ['q','r','b','n']){
   const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Promote to '+types[t]);b.append(img(you,t));
   b.onclick=()=>{const m=pending.find(m=>m.promotion===t);dismiss();commit(m);cells[focusAt].focus();};row.append(b);
  }
  row.firstElementChild.focus();
 }
 function dismiss(){pending=null;overlay.hidden=true;}
 find('.chess-cancel').onclick=()=>{dismiss();cells[focusAt].focus();};
 overlay.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();dismiss();cells[focusAt].focus();}});
 let roundId;
 function commit(m){
  if(!m)return;
  try{last=game.move({from:m.from,to:m.to,...(m.promotion?{promotion:m.promotion}:{})});}catch{return;}
  selected='';choices=[];thinking=false;render();
  if(game.isGameOver()){
   const outcome=game.isCheckmate()?(game.turn()===you?'her':'you'):'draw';
   window.afterimageHer?.game('chess',roundId,outcome);
  }
  reply();
 }
 function stop(){ticket++;clearTimeout(timer);worker?.terminate();worker=null;thinking=false;}
 function reply(){
  if(game.turn()===you||game.isGameOver())return;
  thinking=true;
  const current=++ticket, began=performance.now();
  function finish(move){
   if(current!==ticket)return;
   worker?.terminate();worker=null;clearTimeout(timer);
   timer=setTimeout(()=>{
    if(current!==ticket)return;
    const legal=game.moves({verbose:true});
    const reply=legal.find(m=>m.from===move?.from&&m.to===move?.to&&m.promotion===move?.promotion)||
     legal.find(m=>m.san.includes('#'))||legal.sort((a,b)=>Number(!!b.captured)-Number(!!a.captured))[0];
    commit(reply);
   },Math.max(0,330-(performance.now()-began)));
  }
  try{
   worker=new Worker(new URL('./chess-worker.mjs',import.meta.url),{type:'module'});
   worker.onmessage=({data})=>{if(data.ticket===current)finish(data.move);};
   worker.onerror=()=>finish(null);
   worker.postMessage({fen:game.fen(),level:level.value,ticket:current});
   timer=setTimeout(()=>finish(null),1700);
  }catch{finish(null);}
 }
 function reset(){
  stop();dismiss();roundId=crypto.randomUUID();game=new Chess();you=side.value;last=null;selected='';choices=[];setFocus(52);render();reply();
 }
 find('.chess-new').onclick=()=>{reset();cells[focusAt].focus();};
 undo.onclick=()=>{
  if(game.isGameOver())window.afterimageHer?.game('chess',roundId,null);
  stop();dismiss();do{game.undo();}while(game.history().length&&game.turn()!==you);
  last=game.history({verbose:true}).at(-1)||null;selected='';choices=[];render();reply();cells[focusAt].focus();
 };
 reset();
 return stop;
}
