import {env,pipeline} from './vendor/transformers-3.7.2.mjs';
const model='onnx-community/Qwen2.5-0.5B-Instruct';
const revision='22942cb7d7ba4cc81bb4673549ca4d4614469b5e';
const cdn='https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/';
env.allowLocalModels=false;
env.backends.onnx.wasm.numThreads=self.crossOriginIsolated?Math.min(3,navigator.hardwareConcurrency||1):1;
env.backends.onnx.wasm.wasmPaths={
 mjs:new URL('./vendor/ort-wasm-simd-threaded.jsep.mjs',import.meta.url).href,
 wasm:cdn+'ort-wasm-simd-threaded.jsep.wasm'
};
let engine;
const send=(type,id,more={})=>self.postMessage({type,id,...more});
function tidy(value){
 const plain=value.trim().replace(/^["“]|^(?:HER|Assistant):\s*/i,'')
  .split(/\n(?:\s*\n|\s*(?:user|assistant|you|her):)|[”"]\s*[“"]/i)[0].trim();
 const complete=plain.match(/[^.!?]+(?:\.{3}(?=\s+\S)|[.!?]+|$)/g)||[plain];
 return complete.slice(0,2).join('').replace(/["“”]+\s*$/,'').trim().slice(0,300);
}
self.onmessage=async({data:{type,id,messages,facts}})=>{
 try{
  if(type==='load'){
   engine??=await pipeline('text-generation',model,{revision,device:'wasm',dtype:'q8',progress_callback:p=>{
    if(p.file?.endsWith('.onnx')&&Number.isFinite(p.progress))send('progress',id,{percent:Math.round(p.progress)});
   }});
   send('ready',id);return;
  }
  if(type==='reply'&&engine){
   const lore="You are HER, a quiet girl inside the CoolOS desktop. You came through the glass for company. Talk to the visitor like a friend. Reply directly to what they just said, in one short sentence. If they correct you, take the correction. No narration, analysis, or formal language.";
   const last=facts?.latestGames?.at(-1), note=facts?.latestNote;
   const lastGame=last?"Last game: "+last.game+". "+(last.outcome==='HER won'?'I won.':last.outcome==='Visitor won'?'You won.':'We drew.'):"We haven't finished a game yet.";
   const totals=Object.entries(facts?.gameTotals||{}).filter(([,n])=>n.herWins+n.visitorWins+n.draws>0).map(([name,n])=>name+": my wins "+n.herWins+", your wins "+n.visitorWins+", draws "+n.draws+".").join(' ');
   const latest=note?'Last note I created: "'+note.name+'". '+note.why:'I have not written a note yet.';
   const sanitize=text=>String(text).replace(/<\|[^|]*\|>/g,'').replace(/\u00b7/g,',').trim();
   const recent=messages.slice(-9).filter(m=>['user','assistant'].includes(m.role)).map(m=>({role:m.role,content:sanitize(m.content).slice(0,400)})).filter(m=>m.content);
   if(recent.at(-1)?.role!=='user')throw Error('Missing visitor message');
   const promptTail=recent.slice(-4).map(m=>m.content).join(' ');
   const relevant=[];
   if(/\b(?:chess|tic[ -]*tac[ -]*toe|won|lost|drew|rematch|score|round|game)\b/i.test(promptTail))relevant.push(lastGame,totals);
   if(/\b(?:file|note|wrote|desktop)\b/i.test(promptTail))relevant.push(latest);
   const detail=sanitize(relevant.filter(Boolean).join(' '));
   const persona={role:'system',content:lore+(detail?"\nIf relevant, this actually happened: "+detail:'')};
   const ai=await engine([persona,...recent],{max_new_tokens:40,do_sample:true,temperature:.2,top_p:.85,repetition_penalty:1.07,return_full_text:false});
   const output=ai[0]?.generated_text;
   const content=Array.isArray(output)?output.at(-1)?.content:output?.content||output;
   if(typeof content!=='string'||!content.trim())throw Error('Empty reply');
   send('reply',id,{content:tidy(sanitize(content))||sanitize(content).slice(0,160)});
  }
 }catch(err){send('error',id,{message:String(err?.message||err).slice(0,220)});}
};
