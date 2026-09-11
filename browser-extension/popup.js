const api=globalThis.browser||globalThis.chrome;
const capture=document.querySelector("#capture");
const status=document.querySelector("#status");
const studio=document.querySelector("#studio");
const setStatus=(message,error=false)=>{status.textContent=message;status.classList.toggle("error",error)};
capture.addEventListener("click",async()=>{
  capture.disabled=true;setStatus("Capturing the rendered page…");
  try{
    const tabs=await api.tabs.query({active:true,currentWindow:true});const tab=tabs[0];
    if(!tab||!tab.id||!/^https:\/\/([^.]+\.)?janitorai\.com\//i.test(tab.url||""))throw new Error("Open a Janitor profile in this tab first.");
    const response=await api.tabs.sendMessage(tab.id,{type:"PATCHIES_CAPTURE"});
    if(!response||!response.ok)throw new Error((response&&response.error)||"The page did not return a snapshot.");
    setStatus("Saved "+response.filename+". Import it in Profile Studio.");
  }catch(error){setStatus((error&&error.message)||"Capture failed.",true)}
  finally{capture.disabled=false}
});
studio.addEventListener("click",()=>api.tabs.create({url:"http://localhost:3000/janitor/profile-studio/"}));
