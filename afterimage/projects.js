'use strict';
// Keep folder IDs stable so existing local files and icon positions survive the rename.
window.afterimagePortfolio=Object.freeze({
 name:'My Portfolio',
 publishedProjects:Object.freeze([]),
 desktopApps:Object.freeze(['sans-simulator','janitor-tools']),
 notes:Object.freeze({
  'portfolio-welcome':{
   name:'Read Me.txt',
   text:`Hi! You can call me Patchies, or Nick.
Yes, this website is supposed to be a portfolio, but instead of making a normal looking portfolio I decided "Why not make it look creative?"
And so I got to work, and came up with this. In this folder you can find My Projects that I've worked on for quite some time!
And please, refrain from insulting the girl in the background, which I have no name for!`
  },
  'portfolio-skills':{
   name:'Skills.txt',
   text:`WHAT I WORK WITH

Luau / Roblox Studio: 10 years
Python: 4 years
C++: 2 years

I mainly build games and tools for making games.

- Gameplay and multiplayer scripting in Roblox
- Native game and engine development with C++17, raylib, OpenGL, and CMake
- Rhythm-game systems, chart editors, and beatmap import
- Python tools for automation and working with game files
- Game modding and building tools around existing games`
  },
  'portfolio-credits':{
   name:'Third-party credits.txt',
   text:`CHESS
Piece artwork: Colin M. L. Burnett (Cburnett), used unmodified under CC BY-SA 3.0.
Chess rules: chess.js by Jeff Hlywa, BSD 2-Clause.

MAHJONG
Tile lettering uses a subset of Noto CJK, SIL Open Font License 1.1.

TALK WITH HER (OPTIONAL FREEFORM MODE)
Qwen2.5-0.5B-Instruct by the Qwen Team and Transformers.js are available under Apache 2.0. The ONNX conversion is from onnx-community. ONNX Runtime is distributed under the MIT license.`,
   sources:[
    ['Chess artwork credit and license','chess-pieces/credits.txt'],
    ['chess.js license','vendor/chess-rules-license.txt'],
    ['Noto CJK license','mahjong-font-license.txt'],
    ['Qwen and model sources','vendor/her-model-notices.txt'],
    ['Transformers.js license','vendor/transformers-license.txt'],
    ['ONNX Runtime license','vendor/onnxruntime-license.txt']
   ]
  }
 })
});
const patchiesSource='https://github.com/HiironoHana/hiironohana.github.io/tree/main/app/';
const appRoute='/apps/patchies';
window.afterimageProjects=Object.freeze({
 'sans-simulator':{
  name:'Sans Simulator',type:'Browser game',keywords:'undertale sans bones blasters co-op',icon:'ex-game',
  summary:'Dodge bones and blasters in my Undertale-inspired boss fight. Play solo or make a co-op room.',
  embed:{source:patchiesSource+'sans-simulator',pages:[['Sans Simulator','/sans-simulator/?v=silent']]}
 },
 'janitor-tools':{
  name:'Profile Studio',type:'JanitorAI creator tool',keywords:'janitor ai profile studio css html editor',icon:'ex-project',
  summary:'Edit your Janitor.AI profile visually, then take the HTML and CSS with you.',
  embed:{source:patchiesSource+'janitor',pages:[['Profile Studio','/janitor/profile-studio/']]}
 },
 lunarys:{
  name:'Lunarys',type:'Rhythm game engine',tag:'Built in C++17 with raylib and OpenGL',
  summary:'A rhythm game engine and chart editor that can import osu!mania charts.',
  sections:[
   ['Engine','Timing, input, and note rendering are built in C++17 with raylib and OpenGL.'],
   ['Chart editor','Import an osu!mania beatmap, then work on its notes and timing in Lunarys’s own editor.']
  ]
 },
 ember:{
  name:'Ember Sandbox',type:'Dark Souls III modding tool',tag:'Challenge runs and boss practice',
  summary:'A Dark Souls III launcher for setting up challenge runs and boss practice.',
  sections:[
   ['Run rules','Set up SL1, no-hit, no-healing, or no-bonfire runs without rebuilding the setup each time.'],
   ['Boss practice','Use world rules and boss presets to set up a specific fight, like NG+20 Gael.']
  ]
 }
});
window.mountAfterimageProject=(host,project)=>{
 if(project.embed){
  const {pages,source}=project.embed, frames=new Map();
  host.classList.add('project-embed');
  const controls=document.createElement('div'),navigation=document.createElement('nav'),actions=document.createElement('div'),stage=document.createElement('div');
  controls.className='project-embed-toolbar';navigation.className='project-embed-tabs';navigation.setAttribute('aria-label','Project pages');
  actions.className='project-embed-actions';stage.className='project-embed-stage';
  const link=(label,href)=>{
   const a=document.createElement('a');a.textContent=label;a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a;
  };
  const website=link('Open full page',appRoute+pages[0][1]),code=link('Source',source);
  const expand=document.createElement('button');
  expand.type='button';expand.className='project-expand';expand.textContent='Expand';expand.setAttribute('aria-pressed','false');
  expand.onclick=()=>{const on=host.closest('.window').toggleAttribute('data-project-expanded');expand.textContent=on?'Restore window':'Expand';expand.setAttribute('aria-pressed',String(on));};
  code.setAttribute('aria-label','View source on GitHub');actions.append(code,website,expand);
  const tabs=pages.map(([label],i)=>{
   const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>show(i);navigation.append(b);return b;
  });
  if(pages.length===1)navigation.hidden=true;
  const status=document.createElement('p');status.className='project-embed-loading';status.setAttribute('role','status');stage.append(status);
  let current=-1,timer;
  function show(i){
   if(current===i)return;
   current=i;clearTimeout(timer);
   const [label,path]=pages[i],url=appRoute+path;
   website.href=url;
   tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
   for(const [j,frame] of frames)frame.hidden=j!==i;
   let frame=frames.get(i);
   if(!frame){
    frame=document.createElement('iframe');frame.title=label;
    // First-party application build. The frame keeps each app’s styles,
    // keyboard focus, and viewport isolated from the desktop shell.
    frame.referrerPolicy='no-referrer';
    frame.addEventListener('load',()=>{frame.dataset.loaded='true';if(current===i){clearTimeout(timer);status.hidden=true;}});
    frame.src=url;frames.set(i,frame);stage.append(frame);
   }
   status.hidden=frame.dataset.loaded==='true';
   if(!status.hidden){
    status.textContent='Loading '+label+'…';
    timer=setTimeout(()=>{if(current===i)status.textContent='Still loading. You can also use Open full page.';},12000);
   }
  }
  controls.append(navigation,actions);host.append(controls,stage);show(0);
  return ()=>clearTimeout(timer);
 }
 host.classList.add('project-view');
 const name=document.createElement('h1'),type=document.createElement('p'),intro=document.createElement('p'),stack=document.createElement('p'),body=document.createElement('div');
 type.className='project-type';type.textContent=project.type;
 name.textContent=project.name;intro.className='project-summary';intro.textContent=project.summary;stack.className='project-stack';stack.textContent=project.tag;
 const media=document.createElement('div');media.className='project-media';media.hidden=true;
 if(project.image?.src){const image=document.createElement('img');image.src=project.image.src;image.alt=project.image.alt||'';image.loading='lazy';media.hidden=false;media.append(image);}
 for(const [caption,copy] of project.sections){
  const block=document.createElement('section'),h=document.createElement('h2'),p=document.createElement('p');h.textContent=caption;p.textContent=copy;block.append(h,p);body.append(block);
 }
 body.className='project-copy';host.append(type,name,intro,stack,media,body);
};
