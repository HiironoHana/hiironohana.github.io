'use strict';
(()=>{
 const voice=window.herPersona,root=document.getElementById('desktop'),fs=window.afterimageFiles;
 const key='afterimage-her-memory-v1',opening="Hey. I was in the middle of doing absolutely nothing.";
 const state={games:[],notes:[]};
 try{
  const v=JSON.parse(localStorage.getItem(key)||'null');
  if(Array.isArray(v?.games))state.games=v.games.filter(g=>voice.games[g?.game]&&['you','her','draw'].includes(g.result)&&typeof g.id==='string').slice(-80);
  if(Array.isArray(v?.notes))state.notes=v.notes.filter(n=>typeof n?.name==='string'&&typeof n.why==='string').slice(-15);
 }catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch{}};
 const listeners=new Set();
 const update=()=>{for(const listener of listeners)listener();};
 let messages=[{role:'assistant',content:opening}],mode='scripted',busy=false,worker=null,seq=0,job=null,progress=null,failure=false,loadTimer=0,replyTimer=0,noticeTimer=0,lastGameAt=-Infinity;
 const toast=document.createElement('aside');toast.className='her-toast';toast.hidden=true;toast.setAttribute('aria-label','Message from HER');
 toast.innerHTML='<button type="button" class="her-toast-open" data-app="talk"><span class="talk-square" aria-hidden="true"></span><span><strong>HER</strong><span class="her-toast-message"></span></span></button><button type="button" class="her-toast-close" aria-label="Dismiss message">×</button>';
 root.append(toast);
 const quiet=document.createElement('div');quiet.className='sr-only';quiet.setAttribute('role','status');root.append(quiet);
 function dismiss(){clearTimeout(noticeTimer);toast.hidden=true;}
 toast.querySelector('.her-toast-close').onclick=dismiss;
 toast.querySelector('.her-toast-open').addEventListener('click',dismiss);
 function chatOpen(){return !!root.querySelector('.window[data-app=talk]:not([hidden])');}
 function notify(content){
  if(chatOpen())return;
  toast.querySelector('.her-toast-message').textContent=content;toast.hidden=false;
  quiet.textContent='';requestAnimationFrame(()=>{quiet.textContent='Message from HER: '+content;});
  clearTimeout(noticeTimer);noticeTimer=setTimeout(dismiss,6200);
 }
 function push(role,content,{toastIt=role==='assistant'}={}){
  messages.push({role,content});if(messages.length>101)messages.splice(1,2);
  update();if(toastIt)notify(content);
 }
 const context=()=>({lastUser:messages.filter(m=>m.role==='user').at(-1)?.content||'',games:state.games,note:state.notes.at(-1),last:messages.filter(m=>m.role==='assistant').at(-1)?.content||'',replies:messages.filter(m=>m.role==='assistant').slice(-4).map(m=>m.content)});
 function facts(){
  const data={lore:voice.lore,latestGames:state.games.slice(-5).map(g=>({game:voice.games[g.game],outcome:g.result==='you'?'Visitor won':g.result==='her'?'HER won':'Draw'})),latestNote:state.notes.at(-1)||null,gameTotals:{}};
  for(const game of Object.keys(voice.games)){
   const all=state.games.filter(g=>g.game===game),count=k=>all.filter(g=>g.result===k).length;
   data.gameTotals[voice.games[game]]={herWins:count('her'),visitorWins:count('you'),draws:count('draw')};
  }
  return data;
 }
 function recordGame(game,id,result){
  if(!voice.games[game]||typeof id!=='string')return;
  const prev=state.games.findIndex(g=>g.id===id);
  if(result===null){if(prev>=0){state.games.splice(prev,1);save();}return;}
  if(!['you','her','draw'].includes(result)||prev>=0)return;
  state.games.push({game,id,result});state.games=state.games.slice(-80);save();
  if(performance.now()-lastGameAt<6500)return;
  lastGameAt=performance.now();push('assistant',voice.gameReply(result,game));
 }
 window.afterimageHer={game:recordGame,opened:dismiss};
 function makeNote(order){
  const last=state.games.at(-1);
  const title=order.title||'A note from HER.txt';
  const body=order.body||((last?voice.gameReply(last.result,last.game):"I had a whole speech planned. Then I realized I could just leave you a note.")+"\n\nSee you around.\nHER");
  const why=order.body?'You asked me to put your words in a file.':'You asked me to leave you a note.';
  const made=fs.createHerNote(title,body);
  if(made.error)return made.error+" I didn’t change anything.";
  state.notes.push({name:made.name,why});state.notes=state.notes.slice(-15);save();
  return "I left "+made.name+" on the desktop. "+(order.body?"Your words, not mine.":"It’s for you.");
 }
 function resetWorker(){
  worker?.terminate();worker=null;mode='scripted';clearTimeout(loadTimer);clearTimeout(replyTimer);
  progress=null;
 }
 function fallback(raw,c=context()){return voice.scripted(raw,c)||"I’m not sure what to say to that."; }
 function finish(content){job=null;busy=false;clearTimeout(replyTimer);push('assistant',content);}
 function modelError(){
  const pending=job;resetWorker();failure=true;
  if(pending)finish(fallback(pending.raw,pending.context));else update();
 }
 function load(){
  if(mode!=='scripted'){
   const pending=job;resetWorker();failure=false;
   if(pending)finish(fallback(pending.raw,pending.context));else update();
   return;
  }
  if(busy)return;
  try{worker=new Worker(new URL('talk-model-worker.mjs?v=8',document.baseURI),{type:'module'});}catch{modelError();return;}
  const instance=worker,request=++seq;mode='loading';failure=false;update();
  instance.onmessage=({data})=>{
   if(worker!==instance)return;
   if(mode==='loading'&&data.id===request){
    if(data.type==='progress'){progress=data.percent;update();}
    if(data.type==='ready'){clearTimeout(loadTimer);mode='local';update();}
    if(data.type==='error'){console.warn('HER local model:',data.message);modelError();}
    return;
   }
   if(data.id!==job?.id)return;
   if(data.type==='reply'){
    const line=String(data.content||'').trim();
    finish(!line||voice.assistantSpeak(line)?"Sorry. I lost the thread there.":line);
   }
   if(data.type==='error'){console.warn('HER local model:',data.message);modelError();}
  };
  instance.onerror=()=>{if(worker===instance)modelError();};
  instance.postMessage({type:'load',id:request});loadTimer=setTimeout(modelError,360000);
 }
 function send(raw){
  raw=raw.trim().slice(0,1200);if(!raw||busy)return false;
  busy=true;
  const before=context(),order=voice.note(raw),quick=order?null:voice.scripted(raw,before);
  push('user',raw);
  if(order||quick||mode!=='local'){
   const result=order?makeNote(order):quick||fallback(raw,before);
   replyTimer=setTimeout(()=>finish(result),quick?130:180);
   return true;
  }
  const id=++seq;job={raw,id,context:before};replyTimer=setTimeout(modelError,105000);
  worker.postMessage({type:'reply',id,messages:messages.slice(-9).map(m=>({...m,content:m.content.slice(0,700)})),facts:facts()});
  return true;
 }
 function newChat(){
  if(job)resetWorker();clearTimeout(replyTimer);job=null;busy=false;messages=[{role:'assistant',content:opening}];update();
 }
 window.mountAfterimageTalk=host=>{
  host.innerHTML='<header class="talk-head"><span class="talk-square" aria-hidden="true"></span><div><strong>HER</strong><small>On this device</small></div><button type="button" class="talk-reset">New chat</button></header>'
   +'<div class="talk-thread" role="log" aria-label="Conversation" aria-live="polite"></div><div class="talk-prompts" aria-label="Prompt ideas"><button type="button">Why are you here?</button><button type="button">Leave me a note</button></div>'
   +'<form class="talk-compose"><textarea aria-label="Message to Her" placeholder="Say something…" maxlength="1200" rows="2"></textarea><button type="submit">Send</button></form><div class="talk-notice" role="status"></div>'
   +'<details class="talk-engine"><summary>Reply mode</summary><p>Quick replies work without a download. Freeform downloads about 540 MB for Qwen 2.5 0.5B. Chat stays local on this device.</p><p>The model&#39;s kinda dumb. If you wanna download it, expect her hallucinating and say confusing stuff. A lot. Let&#39;s say 0.5B models aren&#39;t the greatest...</p><button type="button" class="talk-load">Enable freeform replies</button></details>';
  const find=s=>host.querySelector(s),thread=find('.talk-thread'),form=find('form'),input=find('textarea'),sendButton=form.querySelector('button'),notice=find('.talk-notice'),modelButton=find('.talk-load'),suggestions=find('.talk-prompts');
  let painted=null;
  function paint(line){
   const el=document.createElement('article');el.className='talk-line';el.dataset.role=line.role;
   const name=document.createElement('span');name.className='talk-speaker';name.textContent=line.role==='assistant'?'HER':'YOU';
   const p=document.createElement('p');p.textContent=line.content;el.append(name,p);thread.append(el);return el;
  }
  function render(){
   const final=messages.at(-1);
   if(painted!==final){
    const prev=messages.indexOf(painted);
    if(prev<0||thread.children.length!==prev+1)thread.replaceChildren();
    for(const line of messages.slice(thread.children.length))paint(line);
    painted=final;thread.scrollTop=thread.scrollHeight;
   }
   suggestions.hidden=messages.length>1;
   sendButton.disabled=busy;
   notice.textContent=busy?'HER is typing…':mode==='local'?'Qwen 2.5 0.5B is running on this device.':
    mode==='loading'?(progress===null?'Preparing freeform…':'Downloading Qwen… '+progress+'%'):
    failure?'Freeform unavailable. Quick replies still work.':'Quick replies are on.';
   modelButton.textContent=mode==='local'?'Turn off freeform':mode==='loading'?'Cancel download':failure?'Retry freeform':'Enable freeform replies';
  }
  form.addEventListener('submit',e=>{e.preventDefault();if(send(input.value))input.value='';});
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit();}});
  for(const sugg of suggestions.querySelectorAll('button'))sugg.onclick=()=>{input.value=sugg.textContent;input.focus();};
  find('.talk-reset').onclick=()=>{input.value='';newChat();};modelButton.onclick=load;
  listeners.add(render);render();dismiss();
  return ()=>listeners.delete(render);
 };
})();
