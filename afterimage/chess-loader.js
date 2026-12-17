'use strict';
window.mountAfterimageChess=host=>{
 let dispose=null,closed=false;
 host.innerHTML='<p class="chess-loading" role="status">Setting up the board…</p>';
 import('./chess.mjs?v=3').then(({mountChess})=>{if(!closed)dispose=mountChess(host);}).catch(()=>{
  if(!closed)host.querySelector('.chess-loading').textContent='Chess couldn’t load. Close this window and try again.';
 });
 return ()=>{closed=true;dispose?.();};
};
