import { Chess } from './vendor/chess-rules.mjs';

const worth={p:100,n:315,b:330,r:500,q:900,k:0};
const keymove=({from,to,promotion})=>({from,to,...(promotion?{promotion}:{})});
function evaluate(game) {
 let score=0;
 for(const [r,row] of game.board().entries())for(const [f,p] of row.entries())if(p){
  const rank=p.color==='w'?7-r:r, center=7-Math.abs(3.5-f)-Math.abs(3.5-r);
  const position=p.type==='p'?rank*7+center*3:p.type==='n'?center*10:p.type==='b'?center*6:p.type==='k'?-center*4:0;
  score+=(p.color===game.turn()?1:-1)*(worth[p.type]+position);
 }
 return score;
}
export function chooseMove(fen,level='club',random=Math.random,now=()=>performance.now()){
 const game=new Chess(fen);
 const start=now(), limit=level==='sharp'?900:level==='club'?425:210, peak=level==='sharp'?4:level==='club'?3:2;
 const order=m=>(m.promotion?800:0)+(m.captured?10*worth[m.captured]-worth[m.piece]:0)+(m.san.includes('#')?50000:0)+(m.san.includes('+')?55:0);
 const moves=()=>game.moves({verbose:true}).sort((a,b)=>order(b)-order(a));
 const roots=moves();
 if(!roots.length)return null;
 if(roots[0].san.includes('#'))return keymove(roots[0]);
 const timeout=Symbol();
 function search(depth,alpha,beta,ply) {
  if(now()-start>limit)throw timeout;
  if(depth===0&&!game.isCheck())return game.isInsufficientMaterial()?0:evaluate(game);
  const legal=moves();
  if(!legal.length)return game.isCheck()?ply-100000:0;
  if(!depth)return evaluate(game);
  let best=-Infinity;
  for(const m of legal){
   game.move(keymove(m));
   let v;
   try{v=-search(depth-1,-beta,-alpha,ply+1);}finally{game.undo();}
   best=Math.max(best,v);alpha=Math.max(alpha,v);
   if(alpha>=beta)break;
  }
  return best;
 }
 let ranked=roots.map(m=>({m,v:-Infinity}));
 for(let depth=1;depth<=peak;depth++){
  const next=[];
  try{
   for(const {m} of ranked){
    game.move(keymove(m));
    try{next.push({m,v:-search(depth-1,-Infinity,Infinity,1)});}finally{game.undo();}
   }
  }catch(error){if(error!==timeout)throw error;if(depth===1&&next.length)ranked=next.sort((a,b)=>b.v-a.v);break;}
  ranked=next.sort((a,b)=>b.v-a.v);
 }
 const limitLoss=level==='casual'?65:level==='club'?20:0;
 const shortlist=ranked.filter((x,i)=>i===0||x.v>=ranked[0].v-limitLoss).slice(0,level==='casual'?5:level==='club'?3:1);
 return keymove(shortlist[Math.min(shortlist.length-1,Math.floor(random()*shortlist.length))].m);
}
