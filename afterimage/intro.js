'use strict';
// Two 3×2 atlases of individually illustrated animation poses.
function makeAfterimageIntro(canvas, overlay, done, sound) {
 const images={};
 function load(key,src){return new Promise(resolve=>{const img=new Image();img.onload=()=>{images[key]=img;resolve()};img.onerror=resolve;img.src=src})}
 const ready=Promise.race([Promise.all([
  load('punch','ink-punch-poses.webp'),load('grip','ink-grip-poses.webp')]),
  new Promise(resolve=>setTimeout(resolve,2200))]);
 const ctx=canvas.getContext('2d',{alpha:true});
 let raf=0,start=null,w=1,h=1,lastBeat=-1;
 const impact=.54,tear=1.94,total=2.91;
 const beats=[impact,1.16,1.31,1.74,tear];
 const clamp=x=>Math.min(1,Math.max(0,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const easeOut=x=>1-Math.pow(1-clamp(x),3);
 const interpolate=(a,b,x)=>a+(b-a)*x;
 function size(){const d=Math.min(devicePixelRatio||1,2),x=canvas.clientWidth,y=canvas.clientHeight;if(!x||!y)return;w=x;h=y;const px=Math.round(x*d),py=Math.round(y*d);if(canvas.width!==px||canvas.height!==py){canvas.width=px;canvas.height=py;}ctx.setTransform(d,0,0,d,0,0);}
 const edge=[[-.008,-.075],[-.009,0],[.021,.073],[-.029,.13],[-.006,.187],[-.045,.262],[.014,.327],[-.028,.393],[.030,.442],[-.015,.491],[.025,.552],[-.036,.594],[.006,.669],[-.030,.733],[.022,.799],[-.002,.868],[.028,.923],[-.013,1],[-.018,1.075]];
 const rand=(n)=>{const a=Math.sin(n*127.1+311.7)*43758.5467;return a-Math.floor(a)};
 const count=21, angles=Array.from({length:count},(_,i)=>(i+(rand(i)-.5)*.8)*Math.PI*2/count);
 const glass=angles.map((a,i)=>[0,.13,.26,.45,.68,1].map((r,j)=>{
  const th=a+(rand(i*13+j+51)-.5)*.16;
  const rr=r*(.69+.38*rand(i*19+j+2));
  return [Math.cos(th)*rr,Math.sin(th)*rr*.74];
 }));
 function seam(half,sign,t){const twist=Math.max(0,(half-22)/w)*22;
  const reach=interpolate(.07,.61,smooth((t-.58)/1.07));
  return edge.map(([x,y])=>{const dy=y-.5,local=smooth((reach+.12-Math.abs(dy))/.14);
    return [w*.5+x*Math.min(w,790)+sign*(half*local+dy*twist),h*y];
  });
 }
 function trace(points){ctx.moveTo(points[0][0],points[0][1]);for(const [x,y] of points.slice(1))ctx.lineTo(x,y)}
 function glassMap(x,y,r,t){
  const u=t-impact;if(u<0)return;
  const spread=easeOut(u/.36),bright=1-.33*smooth(u/.54);ctx.save();ctx.translate(x,y);
  function cast(points,len=1){
    const steps=Math.max(0,points.length-1)*len,whole=Math.floor(steps);
    ctx.moveTo(points[0][0]*r,points[0][1]*r);
    for(let j=1;j<=whole;j++)ctx.lineTo(points[j][0]*r,points[j][1]*r);
    if(whole<points.length-1){
      const a=points[whole],b=points[whole+1];
      ctx.lineTo(interpolate(a[0],b[0],steps-whole)*r,interpolate(a[1],b[1],steps-whole)*r);
    }
  }
  ctx.beginPath();
  for(let i=0;i<count;i++){
    cast(glass[i],clamp(spread*(1.04+rand(i+11)*.19)));
    if(u>.065&&i%2===0){
      const p=glass[i][2+(i%3)],q=glass[i][3+(i%2)];
      cast([p,[(p[0]+q[0])*.46-.062,p[1]*.83+q[1]*.18], [q[0]-.12*Math.sin(angles[i]),q[1]+.14*Math.cos(angles[i])]],easeOut((u-.065)/.23));
    }
  }
  ctx.lineWidth=2.7;ctx.strokeStyle='rgba(134,117,166,'+(bright*.24)+')';ctx.stroke();
  ctx.lineWidth=.85;ctx.strokeStyle='rgba(234,221,250,'+(bright*.89)+')';ctx.stroke();
  for(let i=0;i<count;i++){
   const j=(i+1)%count;
   for(let k=1;k<=4;k++){
    let at=.04+k*.038+rand(i*k+112)*.035;if(u<at||rand(i*10+k+112)<.37)continue;
    const a=glass[i][k],b=glass[j][k],c=glass[j][k+1],d=glass[i][k+1],kink=[interpolate(a[0],b[0],.46)*.91,interpolate(a[1],b[1],.46)*.94];const op=easeOut((u-at)/.09);
    ctx.beginPath();cast([a,kink,b],op);ctx.lineWidth=k===1?1.12:.65;ctx.strokeStyle='rgba(203,189,228,'+(op*(k===1?.7:.46)*bright)+')';ctx.stroke();
    if(rand(i*6+k+90)>.61){ctx.beginPath();cast([a,kink,b,c,d,a]);ctx.fillStyle='rgba(133,114,165,'+(op*(k<2?.13:.052))+')';ctx.fill();}
   }
  }
  ctx.restore();
 }
 // The glitch is generated on a tiny surface. It only gets painted through
 // a pane's clip; the clean opening is never sampled or drawn into.
 let noiseSurface,noiseContext,noisePixels,lastField=-1;
 const noiseW=192,noiseH=108;
 function getNoise(field){
   if(!noiseSurface){
     noiseSurface=document.createElement('canvas');noiseSurface.width=noiseW;noiseSurface.height=noiseH;
     noiseContext=noiseSurface.getContext('2d',{alpha:false});
     noisePixels=noiseContext.createImageData(noiseW,noiseH);
   }
   if(lastField===field)return noiseSurface;
   lastField=field;
   let seed=(Math.imul(field+273,0x9e3779b9)^0x38414ef3)>>>0;
   const pixels=noisePixels.data;
   for(let y=0,i=0;y<noiseH;y++){
     const gain=.62+rand(y+field*9)*.54;
     for(let x=0;x<noiseW;x++,i+=4){
       seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
       let n=seed&255;if(n>172)n=172+(n-172)*.52;
       n*=gain;
       pixels[i]=n*.86;pixels[i+1]=n*.88;pixels[i+2]=n;pixels[i+3]=255;
     }
   }
   noiseContext.putImageData(noisePixels,0,0);
   return noiseSurface;
 }
 function paneStatic(t,side,mid,cy,unit){
   const u=t-impact,tail=1-smooth((t-tear-.09)/.65);
   if(u<0||tail<=0)return;
   const hit=Math.exp(-u*3.4),tearSurge=t>=tear?Math.exp(-(t-tear)*7):0;
   const energy=clamp(.24+hit*.72+tearSurge*.32)*tail;
   const field=Math.floor(u*38),salt=side>0?17:0,tile=getNoise(field);
   ctx.save();ctx.imageSmoothingEnabled=false;
   // Constant mean brightness; strong motion comes from the grain and
   // torn horizontal bands, not an all-screen light/dark strobe.
   ctx.globalAlpha=energy*.44;
   ctx.drawImage(tile,-28,-24,w+56,h+48);
   for(let j=0;j<10;j++){
     const r=field*47+j*7+salt;
     const sy=Math.floor(rand(r+23)*(noiseH-9)),rows=1+Math.floor(rand(r+37)*7);
     const y=(sy/noiseH)*h,th=Math.max(2,rows/noiseH*h);
     const x=(rand(r+61)*1.3-.45)*w,len=w*(.15+rand(r+83)*.83);
     ctx.globalAlpha=energy*(.3+rand(r+21)*.35);
     ctx.drawImage(tile,Math.floor(rand(r+4)*38),sy,noiseW-40,rows,x,y,len,th);
     if(j%3===0){
       ctx.fillStyle=side<0?'#ada3ca':'#9aabc3';ctx.globalAlpha=energy*.12;
       ctx.fillRect(x-19,y+th-2,len*.8,1+Math.floor(rand(r+75)*3));
     }
   }
   ctx.restore();
   if(u<.36){
     const glow=Math.exp(-u*12)*.26,spread=unit*1.12;
     const g=ctx.createRadialGradient(mid,cy,0,mid,cy,spread);
     g.addColorStop(0,'rgba(200,181,232,'+glow+')');
     g.addColorStop(.38,'rgba(173,146,209,'+(glow*.65)+')');g.addColorStop(1,'rgba(151,123,208,0)');
     ctx.fillStyle=g;ctx.fillRect(mid-spread,cy-spread,spread*2,spread*2);
   }
 }
 function panel(points,side,light,offset,x,cy,r,t,spread,mid,unit){
   ctx.save();
   ctx.beginPath();trace(points);ctx.lineTo(side,h+40);ctx.lineTo(side,-40);ctx.closePath();
   ctx.fillStyle='#020204';ctx.fill();ctx.clip();
   // Back to front: panel interference, fist behind the pane, crack lines.
   paneStatic(t,offset,mid,cy,unit);
   punch(t,mid,cy,unit,.62);
   glassMap(x,cy,r,t);
   ctx.restore();
   if(light<=0)return;
   ctx.save();ctx.beginPath();ctx.rect(-40,cy-h*spread,w+80,h*spread*2);ctx.clip();
   ctx.translate(offset,0);ctx.beginPath();trace(points);ctx.lineJoin='round';ctx.lineCap='round';
   ctx.strokeStyle='rgba(62,55,78,'+(light*.44)+')';ctx.lineWidth=5;ctx.stroke();
   ctx.strokeStyle='rgba(212,197,236,'+(light*.79)+')';ctx.lineWidth=1.35;ctx.stroke();ctx.restore();
 }
 function shardField(cx,cy,t,trigger,dir,quantity){
   let u=t-trigger;if(u<0||u>1.3)return;
   for(let i=0;i<quantity;i++){
    const seed=i+quantity*13,life=.35+rand(seed+19)*.91;if(u>life)continue;
    const fade=Math.pow(1-u/life,.5),a=2.399963*i+(dir?dir*.61:0),speed=(88+rand(seed+42)*680)*(w<600?.73:1);
    const sx=cx+Math.cos(a)*(8+rand(seed+2)*26+speed*u)+dir*95*u,sy=cy+Math.sin(a)*(8+rand(seed+1)*25+speed*u)+300*u*u;
    const large=rand(seed+36)>.81,r=(large?8+rand(seed+21)*13:1+rand(seed+21)*5.5)*(1+u*.44);
    const flip=Math.sin(seed+u*(8+rand(seed+50)*21));const gleam=Math.abs(flip);
    ctx.save();ctx.translate(sx,sy);ctx.rotate(i+u*(8+rand(seed+13)*22));ctx.scale(.27+.73*gleam,1);
    ctx.beginPath();ctx.moveTo(-r*.64,-r*.28);ctx.lineTo(r*.88,-r*.58);ctx.lineTo(r*.36,r*1.12);ctx.lineTo(-r*.3,r*.56);ctx.closePath();
    ctx.fillStyle='rgba(123,103,158,'+(fade*(.2+.49*gleam))+')';ctx.fill();
    ctx.lineWidth=large?1.1:.65;ctx.strokeStyle='rgba(225,210,249,'+(fade*(.29+gleam*.65))+')';ctx.stroke();
    if(large){ctx.beginPath();ctx.moveTo(-r*.64,-r*.28);ctx.lineTo(r*.36,r*1.12);ctx.strokeStyle='rgba(243,231,255,'+(fade*.79)+')';ctx.stroke();}
    ctx.restore();
   }
 }
 const sprites=new Map();
 function spriteFrame(key,i){
   const img=images[key];if(!img)return null;
   const cols=3,rows=2,id=key+':'+i;
   if(sprites.has(id))return sprites.get(id);
   const sw=img.naturalWidth/cols,sh=img.naturalHeight/rows;
   const surface=()=>{const c=document.createElement('canvas');c.width=Math.round(sw);c.height=Math.round(sh);return c};
   const main=surface(),mask=main.getContext('2d');const {width,height}=main;
   mask.drawImage(img,(i%cols)*sw,Math.floor(i/cols)*sh,sw,sh,0,0,width,height);
   // Trail off the edge of the arm into the void, never the fingertips.
   const gradient=key==='grip'?mask.createLinearGradient(width*.285,height*.66,width*.145,height*.865):mask.createLinearGradient(0,height*.68,0,height*.95);
   gradient.addColorStop(0,'rgba(0,0,0,1)');gradient.addColorStop(.48,'rgba(0,0,0,.81)');gradient.addColorStop(1,'rgba(0,0,0,0)');
   mask.globalCompositeOperation='destination-in';mask.fillStyle=gradient;mask.fillRect(0,0,width,height);
   const tint=color=>{const c=surface(),g=c.getContext('2d');g.drawImage(main,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=color;g.fillRect(0,0,width,height);return c};
   const packet={main,cool:tint('#7491a3'),warm:tint('#927796'),ratio:height/width};
   sprites.set(id,packet);return packet;
 }
 const punchHits=[[.48,.06,.36],[impact,.088,.83],[.75,.045,.30]];
 const gripHits=[[1.03,.047,.39],[1.30,.067,.51],[1.72,.05,.41],[tear,.09,.75],[2.25,.057,.45]];
 function signalAt(t,punch,mirror){
   for(const [at,duration,power] of punch?punchHits:gripHits){
    const u=t-at-(mirror?.037:0);if(u>=0&&u<=duration)return power*(.39+.61*Math.sin(Math.PI*u/duration));
   }
   return 0;
 }
 function paintSprite(key,i,x,y,sz,turn=0,mirror=false,op=1,t=0,squash=1){
   if(op<=0)return;const p=spriteFrame(key,i);if(!p)return;
   const dw=sz,dh=sz*p.ratio,l=-dw*.5,top=-dh*.5,alpha=clamp(op),signal=signalAt(t,key==='punch',mirror);
   ctx.save();ctx.translate(x,y);ctx.rotate(turn);ctx.scale((mirror?-1:1)*(2-squash),squash);
   if(signal){
     const delta=Math.min(5,dw*.015)*signal;
     ctx.globalAlpha=alpha*signal*.25;ctx.drawImage(p.cool,l-delta,top,dw,dh);ctx.drawImage(p.warm,l+delta,top,dw,dh);
   }
   ctx.globalAlpha=alpha;ctx.drawImage(p.main,l,top,dw,dh);ctx.restore();
 }
 // Time, drawn pose, x/y relative to impact, scale, angle, squash/stretch.
 const punchKeys=[
  [.18,0,-.43,.30,.34,-.23,1],[.31,0,-.48,.34,.49,-.29,1],
  [.40,1,-.38,.26,.58,-.16,1],[.475,2,-.20,.12,.87,-.08,1.09],
  [impact,3,-.03,.02,1.55,0,.88],[.593,3,.015,.04,1.44,.02,.96],
  [.65,4,-.052,.08,1.25,.08,1.02],[.754,4,-.12,.14,.97,-.04,1],
  [.825,5,-.22,.21,.76,-.13,1],[1.01,5,-.34,.33,.41,-.24,1]
 ];
 function punch(t,mid,cy,unit,through){
  if(t<punchKeys[0][0]||t>=punchKeys.at(-1)[0])return;
  const j=punchKeys.findIndex((k,i)=>i>0&&k[0]>t),a=punchKeys[j-1],b=punchKeys[j],q=(t-a[0])/(b[0]-a[0]);
  const f=(t>=.40&&t<.593)?q:smooth(q);
  const x=mid+unit*interpolate(a[2],b[2],f),y=cy+unit*interpolate(a[3],b[3],f);
  const op=through*Math.min(clamp((t-.18)/.12),clamp((1.01-t)/.14));
  paintSprite('punch',a[1],x,y,unit*interpolate(a[4],b[4],f),interpolate(a[5],b[5],f),false,op,t,interpolate(a[6],b[6],f));
 }
 function grip(t,mid,cy,unit,gap,side){
  const debut=side<0?.91:1.04,g=t-debut;if(g<0||t>2.76)return;
  const reach=easeOut(g/.30),load=smooth((t-1.42)/.24),slip=Math.sin(Math.PI*smooth((t-1.60)/.22)),pull=easeOut((t-tear)/.24),release=smooth((t-2.18-(side>0?.043:0))/.36);
  const pose=g<.09?0:g<.17?1:g<.25?2:t<1.53?3:t<2.18+(side>0?.043:0)?4:5;
  const lateral=.28+.38*(1-reach)+.047*load-.07*slip-.02*pull+.40*release;
  const x=mid+side*(gap+unit*lateral),y=cy+unit*(side<0?.13:.205)+unit*(.27*(1-reach)-.13*load+.07*slip+.25*release);
  const turn=side*(.21*(1-reach)+.12*load-.21*pull+.38*release);
  paintSprite('grip',pose,x,y,unit*(.88+.20*reach+.12*load-.18*release),turn,side>0,Math.min(clamp(g/.11),clamp((2.76-t)/.22)),t,1+.065*load-.09*pull);
 }
 function draw(t){
  size();ctx.clearRect(0,0,w,h);
  const unit=Math.min(w*.46,h*.52,344),mid=w*.5,cy=h*.50;
  const at=t-impact;
  if(at<0){ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);punch(t,mid,cy,unit,.26);return}
  // A single short camera jolt at contact, no flash of the whole screen.
  const recoil=at<.32?Math.exp(-at*14):0, giveWay=t<tear?0:Math.exp(-(t-tear)*12);
  ctx.save();
  ctx.translate(Math.sin(at*65)*23*recoil+6*Math.sin((t-tear)*55)*giveWay,-Math.cos(at*56)*15*recoil+4*Math.sin((t-tear)*42)*giveWay);
  const knock=17*Math.sin(clamp(at/.45)*Math.PI)*Math.exp(-at*4);
  const first=10*easeOut(at/.27),grasp=9*smooth((t-1.13)/.24),strain=w*.051*smooth((t-1.38)/.25),give=w*(.058*smooth((t-1.76)/.19)-.019*Math.sin(Math.PI*smooth((t-1.57)/.27))),rip=w*.67*easeOut((t-tear)/.78);
  const gap=first+grasp+strain+give+rip+knock;
  const l=seam(gap,-1,t),r=seam(gap,1,t),reveal=interpolate(.03,.61,easeOut(at/.74)),glassSize=Math.min(Math.max(w*.36,245),550);
  const edgeLight=.38+.32*easeOut(at/.17);
  panel(l,-40,edgeLight,1,mid-gap,cy,glassSize,t,reveal,mid,unit);
  panel(r,w+40,edgeLight,-1,mid+gap,cy,glassSize,t,reveal,mid,unit);
  shardField(mid,cy,t,impact,0,65);shardField(mid,cy,t,1.28,0,9);
  const burst= Math.min(unit*.32,w*.115);
  shardField(mid-burst,cy,t,tear,-1,30);shardField(mid+burst,cy,t,tear,1,30);
  grip(t,mid,cy,unit,gap,-1);grip(t,mid,cy,unit,gap,1);ctx.restore();

 }
 function loop(now){if(start===null)start=now; const t=(now-start)/1000;
  if(t>=total){stop();done();return}
  while(lastBeat+1<beats.length&&t>=beats[lastBeat+1]){lastBeat++;if(t-beats[lastBeat]<.11)sound(lastBeat===0?'impact':lastBeat>2?'tear':'grip')}
  draw(t);raf=requestAnimationFrame(loop);
 }
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;overlay.classList.remove('playing');ctx?.clearRect(0,0,w,h)}
 function play(){stop();if(!ctx){done();return}start=null;lastBeat=-1;overlay.classList.add('playing');draw(0);raf=requestAnimationFrame(loop)}
 return {play,stop,ready};
}
