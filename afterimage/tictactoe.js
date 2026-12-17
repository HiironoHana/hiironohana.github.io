'use strict';
const tttLines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function tttResult(board){
 for(const line of tttLines){const mark=board[line[0]];if(mark&&line.every(i=>board[i]===mark))return {mark,line};}
 return board.every(Boolean)?{mark:null,line:[]}:null;
}
function tttOther(mark){return mark==='X'?'O':'X';}
function tttMove(board,her,random=Math.random){
 if(tttResult(board))return -1;
 const free=board.flatMap((v,i)=>v?[]:[i]),you=tttOther(her);
 const chance=values=>values[Math.min(values.length-1,Math.floor(random()*values.length))];
 const immediate=mark=>free.find(i=>tttLines.some(line=>line.includes(i)&&line.every(j=>i===j||board[j]===mark)));
 const win=immediate(her), block=immediate(you);
 if(win!==undefined)return win;
 if(block!==undefined)return block;
 if(free.length>=8){
  const center=free.includes(4)?[4,4]:[],corners=free.filter(i=>[0,2,6,8].includes(i));
  return chance([...center,...corners,...free.filter(i=>[1,3,5,7].includes(i))]);
 }
 const score=(next,depth)=>{
  const end=tttResult(board);
  if(end)return end.mark===her?10-depth:end.mark===you?depth-10:0;
  let best=next===her?-Infinity:Infinity;
  for(let i=0;i<9;i++)if(!board[i]){
   board[i]=next;const n=score(tttOther(next),depth+1);board[i]='';
   best=next===her?Math.max(best,n):Math.min(best,n);
  }
  return best;
 };
 const moves=free.map(i=>{board[i]=her;const s=score(you,1);board[i]='';return {i,s};});
 const best=Math.max(...moves.map(m=>m.s));
 // She spots immediate threats, but doesn't calculate every fork in every round.
 const shortlist=random()<.22?moves:moves.filter(m=>m.s===best);
 return chance(shortlist).i;
}
if(typeof module!=='undefined')module.exports={tttResult,tttMove};
if(typeof window!=='undefined')window.mountAfterimageTicTacToe=host=>{
 const coordinates=['Top left','Top center','Top right','Middle left','Center','Middle right','Bottom left','Bottom center','Bottom right'];
 const mark=(letter)=>letter==='X'
  ?'<svg class="ttt-piece ttt-x" viewBox="0 0 32 32" aria-hidden="true"><path pathLength="1" d="M7 6Q16 15 25.5 26"/><path pathLength="1" d="M25 6.5Q17 14 6 25.5"/></svg>'
  :'<svg class="ttt-piece ttt-o" viewBox="0 0 32 32" aria-hidden="true"><path pathLength="1" d="M16.4 4.8C22.8 4.7 27 9.6 27.1 15.9c.1 6.2-4.7 11.4-11 11.3C9.7 27.1 4.9 22.4 5 16 5 9.4 9.9 4.7 16.4 4.8Z"/></svg>';
 const rows=coordinates.map((label,i)=>'<button type="button" class="ttt-square" data-cell="'+i+'" aria-label="'+label+', empty">'+mark('X')+mark('O')+'</button>').join('');
 host.innerHTML='<div class="ttt-score" aria-label="Score this session"><div class="ttt-player" data-player="you"><i aria-hidden="true"></i><span>You</span><strong data-score="you">0</strong></div><div class="ttt-draw"><span>Draws</span><strong data-score="draw">0</strong></div><div class="ttt-player" data-player="her"><i aria-hidden="true"></i><span>Her</span><strong data-score="her">0</strong></div></div><div class="ttt-play"><div class="ttt-frame"><div class="ttt-board" role="group" aria-label="Tic-tac-toe board"><svg class="ttt-marking" viewBox="0 0 100 100" aria-hidden="true"><path d="M33.2 2l.2 96M66.6 2l.1 96M2 33.2l96 .1M2 66.7l96-.2"/></svg>'+rows+'<svg class="ttt-win-line" viewBox="0 0 100 100" aria-hidden="true"><path pathLength="1"/></svg></div></div></div><div class="ttt-footer"><span class="ttt-turn" role="status" aria-live="polite"></span><button type="button" class="ttt-reset"><svg aria-hidden="true"><use href="#replay-icon"/></svg><span>New game</span></button></div>';
 const cells=[...host.querySelectorAll('[data-cell]')],status=host.querySelector('[role=status]'),reset=host.querySelector('.ttt-reset'),grid=host.querySelector('.ttt-board'),winLine=host.querySelector('.ttt-win-line');
 const players={you:host.querySelector('[data-player=you]'),her:host.querySelector('[data-player=her]')};
 const tally={you:0,draw:0,her:0};
 let board=[],you,her,turn,result,roundId,round=0,timer=0,token=0,focusAt=0;
 function render(){
  const blocked=!!result||turn!==you;
  cells.forEach((b,i)=>{
   b.classList.toggle('winning',!!result?.line.includes(i));
   b.dataset.mark=board[i];b.setAttribute('aria-label',coordinates[i]+', '+(board[i]||'empty'));
   b.setAttribute('aria-disabled',String(blocked||!!board[i]));b.tabIndex=i===focusAt?0:-1;
  });
  for(const name of ['you','her']){
   const p=players[name], pieceName=name==='you'?you:her;
   const symbol=p.querySelector('i');if(symbol.dataset.piece!==pieceName){symbol.dataset.piece=pieceName;symbol.innerHTML=mark(pieceName);}
   p.dataset.active=String(!result&&turn===pieceName);p.setAttribute('aria-label',(name==='you'?'You':'Her')+' ('+pieceName+')');
  }
  grid.dataset.next=blocked?'':you;
  const line=result?.line||[];
  if(line.length){
   const center=i=>[(i%3+.5)*100/3,(Math.floor(i/3)+.5)*100/3];
   const [x,y]=center(line[0]),[u,v]=center(line[2]),len=Math.hypot(u-x,v-y);
   const dx=9*(u-x)/len,dy=9*(v-y)/len;
   winLine.querySelector('path').setAttribute('d','M'+(x-dx)+' '+(y-dy)+'L'+(u+dx)+' '+(v+dy));
  }
  winLine.dataset.shown=String(!!line.length);
  for(const key in tally)host.querySelector('[data-score='+key+']').textContent=tally[key];
  status.dataset.state=result?'end':turn===you?'ready':'waiting';
  status.textContent=result?(result.mark===you?'You win.':result.mark===her?'She wins.':'Draw.'):turn===you?'Your turn.':'Her turn.';
  reset.querySelector('span').textContent=result?'Play again':'New game';
 }
 function schedule(){
  const current=token;
  timer=setTimeout(()=>{
   if(current!==token||result||turn!==her)return;
   const move=tttMove(board,her);if(move>=0)apply(move,her);
  },440+Math.floor(Math.random()*330));
 }
 function apply(i,mark){
  if(result||turn!==mark||board[i])return;
  board[i]=mark;result=tttResult(board);
  if(result){
   const outcome=result.mark===you?'you':result.mark===her?'her':'draw';
   tally[outcome]++;
   window.afterimageHer?.game('tictactoe',roundId,outcome);
  }else turn=tttOther(mark);
  render();if(!result&&turn===her)schedule();
 }
 function start(){
  clearTimeout(timer);token++;roundId=crypto.randomUUID();board=Array(9).fill('');result=null;focusAt=0;you=round%2?'O':'X';her=tttOther(you);turn='X';round++;
  render();if(turn===her)schedule();
 }
 cells.forEach((c,i)=>{
  c.onclick=()=>apply(i,you);
  c.onfocus=()=>{focusAt=i;cells.forEach((b,j)=>b.tabIndex=i===j?0:-1);};
  c.onkeydown=e=>{
   const dx=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0,dy=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;
   if(!dx&&!dy)return;
   e.preventDefault();const x=Math.max(0,Math.min(2,i%3+dx)),y=Math.max(0,Math.min(2,Math.floor(i/3)+dy));cells[y*3+x].focus();
  };
 });
 reset.onclick=()=>{start();cells[0].focus();};
 start();
 return ()=>{clearTimeout(timer);token++;};
};
