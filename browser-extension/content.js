const api=globalThis.browser||globalThis.chrome;
const absoluteUrl=(value)=>{try{return new URL(value,location.href).href}catch{return value}};
const safeFilename=()=>"patchies-janitor-snapshot-"+(location.pathname.split("/").filter(Boolean).pop()||"profile")+"-"+new Date().toISOString().slice(0,10)+".html";
function captureSnapshot(){
  const clone=document.documentElement.cloneNode(true);
  clone.setAttribute("data-patchies-janitor-snapshot","1");
  clone.querySelectorAll("script,noscript,iframe,object,embed,[data-patchies-bridge]").forEach(node=>node.remove());
  clone.querySelectorAll("meta[http-equiv]").forEach(node=>{if(/content-security-policy|refresh/i.test(node.getAttribute("http-equiv")||""))node.remove()});
  clone.querySelectorAll("input,textarea,select").forEach(node=>{node.removeAttribute("value");if(node.tagName==="TEXTAREA")node.textContent="";if(node.type==="password")node.remove()});
  clone.querySelectorAll("*").forEach(node=>{
    for(const attr of Array.from(node.attributes)){if(/^on/i.test(attr.name)||["nonce","integrity","formaction"].includes(attr.name))node.removeAttribute(attr.name)}
    for(const name of ["src","href","poster"]){const value=node.getAttribute(name);if(value&&!value.startsWith("#")&&!value.startsWith("data:"))node.setAttribute(name,absoluteUrl(value))}
    const srcset=node.getAttribute("srcset");if(srcset)node.setAttribute("srcset",srcset.split(",").map(part=>{const bits=part.trim().split(/\s+/);bits[0]=absoluteUrl(bits[0]);return bits.join(" ")}).join(", "));
  });
  const captured=[];
  for(const sheet of Array.from(document.styleSheets)){try{const rules=Array.from(sheet.cssRules).map(rule=>rule.cssText).join("\n");if(rules)captured.push(rules)}catch{}}
  const meta=document.createElement("meta");meta.name="patchies-janitor-snapshot";meta.content=JSON.stringify({version:1,url:location.href,capturedAt:new Date().toISOString()});
  const head=clone.querySelector("head");if(head)head.prepend(meta);
  if(captured.length&&head){const style=document.createElement("style");style.setAttribute("data-patchies-captured-styles","");style.textContent=captured.join("\n");head.append(style)}
  return "<!doctype html>\n"+clone.outerHTML;
}
function downloadSnapshot(source,filename){const url=URL.createObjectURL(new Blob([source],{type:"text/html;charset=utf-8"}));const anchor=document.createElement("a");anchor.href=url;anchor.download=filename;anchor.hidden=true;document.documentElement.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}
api.runtime.onMessage.addListener((message,_sender,sendResponse)=>{
  if(!message||message.type!=="PATCHIES_CAPTURE")return;
  try{const filename=safeFilename();downloadSnapshot(captureSnapshot(),filename);sendResponse({ok:true,filename})}catch(error){sendResponse({ok:false,error:(error&&error.message)||"Snapshot failed"})}
  return true;
});
