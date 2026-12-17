import { chooseMove } from './chess-engine.mjs';
self.onmessage=({data:{fen,level,ticket}})=>{
 try{self.postMessage({ticket,move:chooseMove(fen,level)});}
 catch{self.postMessage({ticket,move:null});}
};
