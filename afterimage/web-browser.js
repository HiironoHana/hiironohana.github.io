'use strict';
function afterimageDestination(value,searchOnly=false){
 const text=String(value).trim();if(!text||text.length>2048)return null;
 const explicit=/^https?:\/\//i.test(text);
 const domain=/^(?:[\p{L}\p{N}\-]+\.)+[\p{L}\p{N}\-]{2,}(?::\d+)?(?:[\/?#][^\s]*)?$/u.test(text);
 if(!searchOnly&&(explicit||domain)){
  try{
   const url=new URL(explicit?text:'https://'+text);
   if(!['http:','https:'].includes(url.protocol)||!url.hostname||url.username||url.password)return null;
   return {type:'site',label:url.hostname,url:url.href};
  }catch{return null;}
 }
 if(!searchOnly&&/^[a-z][\w+.-]*:(?:\/\/|[^\s])/i.test(text))return null;
 const url=new URL('https://www.google.com/search');url.searchParams.set('q',text);
 return {type:'search',label:text,url:url.href};
}
if(typeof module!=='undefined')module.exports={afterimageDestination};
if(typeof window!=='undefined')window.mountAfterimageBrowser=host=>{
 const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
 host.innerHTML='<div class="web-tabstrip"><span class="web-tab">'+icon('ex-web')+'<span>New tab</span></span></div><div class="web-bar"><button type="button" class="web-back" aria-label="Browser back" title="Back">'+icon('ex-back')+'</button><button type="button" class="web-forward" aria-label="Browser forward" title="Forward">'+icon('ex-next')+'</button><button type="button" class="web-home" aria-label="Browser home" title="Home">'+icon('ex-home')+'</button><form class="web-address">'+icon('ex-web')+'<input type="text" aria-label="Address or search" placeholder="Search or enter an address" spellcheck="false" autocomplete="off" maxlength="2048"><button type="submit" class="web-go">Go</button></form></div><section class="web-page" aria-label="Browser page"><div class="web-start"><h1>New tab</h1><form class="web-search" role="search">'+icon('ex-search')+'<input type="search" aria-label="Search Google" placeholder="Search the web" spellcheck="false" autocomplete="off" maxlength="2048"><button type="submit">Search</button></form><div class="web-links"><button type="button" data-app="workspace">'+icon('ex-folder')+'My Portfolio</button><button type="button" data-app="projects">'+icon('ex-screen')+'My Projects</button></div><p>Web pages open in a separate tab.</p></div><div class="web-visited" hidden><div class="web-destination">'+icon('ex-web')+'</div><h1></h1><p></p><a target="_blank" rel="noopener noreferrer">Open in a new tab ↗</a></div></section><p class="web-status" role="status"></p>';
 const $=s=>host.querySelector(s),field=$('.web-address input'),query=$('.web-search input'),label=$('.web-tab span'),status=$('[role=status]'),back=$('.web-back'),forward=$('.web-forward'),landing=$('.web-start'),visited=$('.web-visited'),link=$('.web-visited a');
 const trail=[null];let at=0;
 function initializeView(){
  const item=trail[at];back.disabled=at===0;forward.disabled=at===trail.length-1;
  landing.hidden=!!item;visited.hidden=!item;status.textContent='';
  label.textContent=item?(item.type==='search'?'Web search':item.label):'New tab';
  field.value=item?item.url:'';
  if(item){
   visited.querySelector('h1').textContent=item.label;
   visited.querySelector('p').textContent=item.type==='search'?'Google Search opens in a separate tab.':'This website opens in a separate tab.';
   link.href=item.url;
  }
 }
 function submit(value,onlySearch){
  const next=afterimageDestination(value,onlySearch);
  if(!next){status.textContent=value.trim()?'Enter a valid web address or a search.':'Type an address or search first.';return;}
  trail.splice(at+1);trail.push(next);at=trail.length-1;initializeView();link.click();
 }
 $('.web-address').onsubmit=e=>{e.preventDefault();submit(field.value,false);};
 $('.web-search').onsubmit=e=>{e.preventDefault();submit(query.value,true);};
 back.onclick=()=>{if(at>0){at--;initializeView();}};
 forward.onclick=()=>{if(at<trail.length-1){at++;initializeView();}};
 $('.web-home').onclick=()=>{if(trail[at]){trail.splice(at+1);trail.push(null);at++;initializeView();}field.focus();};
 initializeView();
};
