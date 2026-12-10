/* Sarkaç: tapınak koşusu. Otomatik koşu, 3 şerit, zıplama, kayma, 90° dönüşler. */
(()=>{'use strict';
const $=id=>document.getElementById(id),cv=$('c'),g=cv.getContext('2d');
let W,H,F;
const resize=()=>{const d=Math.min(devicePixelRatio||1,1.75);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);F=Math.min(H*.85,W*1.05)};
addEventListener('resize',resize);resize();

/* ---------- ses ---------- */
let ac;
function beep(f,to,t,v,type){if(!ac)return;const o=ac.createOscillator(),a=ac.createGain(),n=ac.currentTime;o.type=type||'triangle';o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+t);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(a);a.connect(ac.destination);o.start(n);o.stop(n+t)}

/* ---------- yol ---------- */
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[(Math.random()*a.length)|0];
let segs,P,state='menu',speed,dist,coins,best=0,stumble,queued,yaw,heading,time=0,fallV;
try{best=+localStorage.getItem('sarkac.best')||0}catch(e){}
const dir=d=>[Math.sin(d*Math.PI/2),Math.cos(d*Math.PI/2)];
function pos(s,u,l){const[x,z]=dir(s.d);return[s.x+x*u+z*l,s.z+z*u-x*l]}
function makeSeg(x,z,d,first){
  const s={x,z,d,len:2*((rnd(34,56))|0),turn:pick([-1,1]),obs:[],coins:[],gaps:[]};
  let u=first?36:20;
  while(u<s.len-16){
    u=2*Math.round(u/2);
    let t=first&&u===36?'swing':pick(['root','arch','block','block','gap','coin','swing','swing']);const l=pick([-1,0,1]);
    if(t==='swing'){
      if(u>s.len-32)t='root';
      else{s.gaps.push([u,u+20,true]);for(let i=1;i<8;i++)s.coins.push({u:u+i*2.5,l:0,y:.9-2.2*Math.sin(Math.PI*i/8)});u+=20+(rnd(15,21)|0);continue}
    }
    if(t==='gap')s.gaps.push([u,u+4]);
    else if(t==='block'){s.obs.push({t,u,l});if(Math.random()<.45)s.obs.push({t,u,l:pick([-1,0,1].filter(v=>v!==l))})}
    else if(t!=='coin')s.obs.push({t,u,l:0});
    const cl=t==='block'?pick([-1,0,1].filter(v=>!s.obs.some(o=>o.u===u&&o.l===v))):l;
    for(let i=-3;i<=3;i++)s.coins.push({u:u+i*1.4,l:cl,y:(t==='gap'||t==='root')?.8+1.5*(1-i*i/9):.9});
    u+=rnd(15,21);
  }
  return s;
}
function extend(){while(segs.length<4){const a=segs[segs.length-1],[x,z]=pos(a,a.len,0);segs.push(makeSeg(x,z,a.d+a.turn))}}
function reset(){
  segs=[makeSeg(0,0,0,true)];extend();
  P={hook:null,u:0,l:0,lane:0,y:0,vy:0,slide:0,jbuf:0};speed=16;dist=0;coins=0;stumble=0;queued=false;yaw=heading=0;fallV=0;
}

/* ---------- girdiler ---------- */
const hanging=()=>P.hook&&P.u>=P.hook[0]-.5;
const hookable=()=>!P.hook&&segs[0].gaps.find(q=>q[2]&&P.u>q[0]-speed*.6&&P.u<q[0]+2.5);
function act(a){
  if(state!=='run')return;
  const s=segs[0],q=(a==='hook'||a==='up')&&hookable();
  if(q){P.hook=q;beep(200,800,.18,.2,'sawtooth');return}
  if(a==='hook'||(hanging()&&(a==='up'||a==='down')))return;
  if(a==='left'||a==='right'){
    const v=a==='left'?-1:1;
    if(v===s.turn&&s.len-P.u<speed*.8){queued=true;beep(420,700,.12,.12)}
    else{P.lane=Math.max(-1,Math.min(1,P.lane+v));beep(300,360,.07,.08)}
  }else if(a==='up'){P.jbuf=.18}
  else{P.slide=.7;if(P.y>0)P.vy=-18;beep(240,90,.2,.1,'sawtooth')}
}
const KEY={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',Space:'up',ArrowDown:'down',KeyS:'down',KeyE:'hook',ShiftLeft:'hook'};
addEventListener('keydown',e=>{
  if(e.repeat)return;
  if(e.code==='Escape'||e.code==='KeyP'){pause();return}
  if(e.code==='Enter'&&state!=='run'){e.preventDefault();start();return}
  if(KEY[e.code]){e.preventDefault();act(KEY[e.code])}
});
let sw=null;
cv.addEventListener('pointerdown',e=>{sw=[e.clientX,e.clientY]});
cv.addEventListener('pointermove',e=>{if(!sw)return;const x=e.clientX-sw[0],y=e.clientY-sw[1];if(Math.max(Math.abs(x),Math.abs(y))<24)return;sw=null;act(Math.abs(x)>Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down'))});
addEventListener('pointerup',()=>{if(sw)act('hook');sw=null});
function start(){
  const A=window.AudioContext||window.webkitAudioContext;if(!ac&&A)ac=new A();if(ac)ac.resume();
  if(state!=='pause')reset();state='run';$('ov').classList.add('off');
}
function pause(){if(state!=='run')return;state='pause';show('Mola','Hazır olunca devam et.','Devam')}
function show(t,p,b){$('ot').textContent=t;$('op').textContent=p;$('go').textContent=b;$('ov').classList.remove('off');$('hint').textContent=''}
$('go').onclick=e=>{e.target.blur();start()};$('pb').onclick=e=>{e.target.blur();pause()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});

/* ---------- oyun ---------- */
function die(why,fall){
  state='dead';fallV=fall?1:0;beep(180,40,.6,.3,'sawtooth');
  const sc=score();if(sc>best){best=sc;try{localStorage.setItem('sarkac.best',best)}catch(e){}}
  setTimeout(()=>{if(state==='dead')show(why,sc+' puan, '+(dist|0)+' m. Rekor '+best+'.','Tekrar koş')},700);
}
const score=()=>(dist|0)+coins*10;
function step(dt){
  let s=segs[0];
  speed=Math.min(32,speed+dt*.17);
  const v=speed*dt;P.u+=v;dist+=v;
  P.l+=(P.lane*2-P.l)*Math.min(1,dt*16);
  P.slide-=dt;P.jbuf-=dt;stumble-=dt;
  if(P.jbuf>0&&P.y<=0){P.vy=11.5;P.y=.01;P.slide=0;P.jbuf=0;beep(260,520,.15,.12)}
  if(hanging()){
    const q=P.hook,t=Math.max(0,Math.min(1,(P.u-q[0])/20));P.y=-2.2*Math.sin(Math.PI*t);P.vy=0;P.slide=0;P.jbuf=0;
    if(t>=1){P.hook=null;P.y=.01;P.vy=7;coins+=5;beep(500,1000,.2,.15)}
  }else if(P.y>0){P.vy-=34*dt;P.y=Math.max(0,P.y+P.vy*dt)}
  if(queued&&P.u>=s.len){
    const n=segs[1],u=s.turn*P.l,l=-s.turn*(P.u-s.len);
    heading+=s.turn*Math.PI/2;segs.shift();extend();P.u=u;P.l=l;P.lane=0;queued=false;s=n;
  }
  if(P.u>s.len+2.8)return die('Köşeyi kaçırdın',true);
  if(s.gaps.some(q=>q[2]?P.hook!==q&&P.u>q[0]+2.5&&P.u<q[1]-.3:!P.hook&&P.y<=0&&P.u>q[0]+.3&&P.u<q[1]-.3))return die('Boşluğa düştün',true);
  for(const o of s.obs){
    if(o.done||Math.abs(o.u-P.u)>.7)continue;
    if(o.t==='block'&&Math.abs(P.l-o.l*2)<1.4)return die('Sütuna çarptın');
    if(o.t==='arch'&&P.slide<=0)return die('Kemere çarptın');
    if(o.t==='root'&&P.y<.6){
      o.done=true;if(stumble>0)return die('Gölge seni yakaladı');
      stumble=6;speed=Math.max(15,speed-4);beep(140,60,.3,.3,'square');
    }
  }
  for(const c of s.coins)if(!c.got&&Math.abs(c.u-P.u)<.9&&Math.abs(c.l*2-P.l)<1&&Math.abs(c.y-P.y-.9)<1.2){c.got=true;coins++;beep(900,1500,.09,.08,'sine')}
}

/* ---------- çizim ---------- */
let cx,cz,cy,cos,sin;
const FOG=[190,214,196];
const col=(c,d)=>{const t=Math.max(0,Math.min(1,(d-25)/85));return'rgb('+c.map((v,i)=>(v+(FOG[i]-v)*t)|0)+')'};
const cam=(x,y,z)=>{const a=x-cx,b=z-cz;return[a*cos-b*sin,cy-y,a*sin+b*cos]};
const scr=p=>[W/2+p[0]*F/p[2],H*.34+p[1]*F/p[2]];
function poly(pts,c){
  const q=[];
  for(let i=0;i<pts.length;i++){
    const a=pts[i],b=pts[(i+1)%pts.length],ia=a[2]>.6,ib=b[2]>.6;
    if(ia)q.push(a);
    if(ia!==ib){const k=(.6-a[2])/(b[2]-a[2]);q.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,.6])}
  }
  if(q.length<3)return;
  g.fillStyle=c;g.beginPath();q.forEach((p,i)=>{const[x,y]=scr(p);i?g.lineTo(x,y):g.moveTo(x,y)});g.fill();
}
function box(s,u,l,y,w,h,d,c){
  const v=[];for(const dy of[0,h])for(const[du,dl]of[[-d/2,-w/2],[-d/2,w/2],[d/2,w/2],[d/2,-w/2]]){const[x,z]=pos(s,u+du,l+dl);v.push(cam(x,y+dy,z))}
  const dep=v.reduce((a,p)=>a+p[2],0)/8;if(dep<0||dep>125)return;
  [[0,1,5,4,1],[1,2,6,5,.78],[2,3,7,6,.9],[3,0,4,7,.7],[4,5,6,7,1.18]]
    .map(f=>({f,z:f.slice(0,4).reduce((a,i)=>a+v[i][2],0)}))
    .sort((a,b)=>b.z-a.z).forEach(({f})=>poly(f.slice(0,4).map(i=>v[i]),col(c.map(n=>Math.min(255,n*f[4])),dep)));
}
function draw(){
  const s0=segs[0],[px,pz]=pos(s0,P.u,P.l);
  cos=Math.cos(yaw);sin=Math.sin(yaw);cx=px-sin*6.2;cz=pz-cos*6.2;cy=4.6;
  const sky=g.createLinearGradient(0,0,0,H*.34);sky.addColorStop(0,'#4e93a0');sky.addColorStop(1,'rgb('+FOG+')');
  g.fillStyle=sky;g.fillRect(0,0,W,H);
  const sea=g.createLinearGradient(0,H*.34,0,H);sea.addColorStop(0,'rgb('+FOG+')');sea.addColorStop(.25,'#38807d');sea.addColorStop(1,'#143f45');
  g.fillStyle=sea;g.fillRect(0,H*.34,W,H);
  const tiles=[],things=[],depth=(s,u,l)=>{const[x,z]=pos(s,u,l);return cam(x,0,z)[2]};
  segs.slice(0,3).forEach((s,n)=>{
    for(let u=n?4:-6;u<s.len+3;u+=2){
      if(s.gaps.some(q=>u>=q[0]&&u<q[1]))continue;
      const z=depth(s,u+1,0);if(z>-4&&z<125)tiles.push({s,u,z});
    }
    for(let u=6;u<s.len;u+=14)for(const side of[-1,1])things.push({z:depth(s,u,side*3.5),f:()=>{
      const h=1.6+((u*7+side*3+9)%5)*.5;box(s,u,side*3.5,-7,.9,7+h,.9,[138,132,104]);box(s,u,side*3.5,h,1.3,.35,1.3,[110,138,84])}});
    for(const o of s.obs)things.push({z:depth(s,o.u,o.l*2),f:()=>{
      if(o.t==='block'){box(s,o.u,o.l*2,0,1.7,2.8,1,[150,136,104]);box(s,o.u,o.l*2,2.8,1.9,.3,1.2,[104,130,76])}
      else if(o.t==='root')box(s,o.u,0,0,6,.65,.7,[112,76,44]);
      else{box(s,o.u,-3,0,.5,3,.8,[128,116,90]);box(s,o.u,3,0,.5,3,.8,[128,116,90]);box(s,o.u,0,1.35,6.6,1.4,.8,[160,145,110])}
    }});
    for(const c of s.coins)if(!c.got){const[x,z]=pos(s,c.u,c.l*2),p=cam(x,c.y,z);if(p[2]>1&&p[2]<90)things.push({z:p[2],f:()=>{
      const[a,b]=scr(p),r=.32*F/p[2];g.fillStyle='#ffc93c';g.strokeStyle='#a86f12';g.lineWidth=r*.22;g.beginPath();g.ellipse(a,b,r*Math.max(.2,Math.abs(Math.cos(time*5+c.u))),r,0,0,7);g.fill();g.stroke()}})}
    for(const q of s.gaps)if(q[2])things.push({z:depth(s,q[0]+10,0),f:()=>{
      for(const e of[-4.2,4.2])box(s,q[0]+10,e,-7,.7,16.3,.7,[120,98,66]);box(s,q[0]+10,0,9,9.4,.6,.7,[150,112,66])}});
    /* köşe duvarı: dönüşü uzaktan belli eder */
    things.push({z:depth(s,s.len+3.6,0),f:()=>box(s,s.len+3.6,0,-7,7.2,10,.8,[126,116,92])});
  });
  tiles.sort((a,b)=>b.z-a.z);
  for(const{s,u,z}of tiles){
    const q=(a,l,y)=>{const[x,w]=pos(s,a,l);return cam(x,y,w)},odd=(u/2)&1;
    for(const l of[-3,3])poly([q(u,l,0),q(u+2,l,0),q(u+2,l,-7),q(u,l,-7)],col(odd?[104,90,66]:[94,82,60],z));
    poly([q(u,-3,-7),q(u,3,-7),q(u,3,0),q(u,-3,0)],col([112,98,72],z));
    poly([q(u,-3,0),q(u,3,0),q(u+2.03,3,0),q(u+2.03,-3,0)],col(odd?[204,184,138]:[188,168,124],z));
    for(const l of[-2.85,2.85])poly([q(u,l-.15,.01),q(u,l+.15,.01),q(u+2,l+.15,.01),q(u+2,l-.15,.01)],col([112,140,80],z));
    const j=odd?-1:1;poly([q(u,j-.04,.01),q(u,j+.04,.01),q(u+2,j+.04,.01),q(u+2,j-.04,.01)],col([150,132,96],z));
  }
  const pz0=cam(px,0,pz)[2];
  things.sort((a,b)=>b.z-a.z);
  things.filter(t=>t.z>=pz0).forEach(t=>t.f());
  runner(px,pz);
  things.filter(t=>t.z<pz0&&t.z>1.5).forEach(t=>t.f());
  if(stumble>0&&state==='run')chaser();
}
function limb(c,w,...p){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()}
function runner(x,z){
  const p=cam(x,P.y-(state==='dead'?(1-fallV)*0:0),z),[a,b]=scr(p),k=F/p[2],low=P.slide>0&&P.y<=0,r=Math.sin(time*speed*.85),hang=hanging(),air=P.y>0||hang;
  if(state==='dead'&&fallV)return;
  const at=(dx,dy)=>[a+dx*k,b-dy*k];
  if(!air){g.fillStyle='#0004';g.beginPath();g.ellipse(a,b,.55*k,.16*k,0,0,7);g.fill()}
  if(hang){const[x,w]=pos(segs[0],P.hook[0]+10,0),q=cam(x,9,w);if(q[2]>1)limb('#6b3f22',.07*k,at(0,2.15),scr(q))}
  const hip=low?.35:.85,top=low?.8:1.65;
  for(const e of[-1,1]){const lift=air?.4:Math.max(0,r*e)*.55;
    limb('#33404a',.2*k,at(e*.14,hip),at(e*.24,low?.18:.42+lift*.4),at(e*.18,low?.08:lift));
    limb('#c98c62',.13*k,at(e*.28,top-.1),...(hang?[at(e*.2,top+.25),at(0,2.15)]:[at(e*.52,top-.42),at(e*.46,top-.55-r*e*.3)]))}
  limb('#efe6d2',.46*k,at(0,hip+.05),at(0,top-.15));
  g.fillStyle='#4a3022';g.beginPath();g.arc(...at(0,top+.22),.23*k,0,7);g.fill();
  limb('#d9482f',.14*k,at(0,top),at(.25+r*.08,top-.3),at(.4+r*.15,top-.65));
}
function chaser(){
  const y=H*1.02-Math.min(1,(6-stumble)*4,stumble)*H*.16+Math.sin(time*14)*6,r=Math.min(W*.22,130);
  g.fillStyle='#10211fee';g.beginPath();g.ellipse(W/2,y+r*.5,r,r*1.1,0,0,7);g.fill();
  g.fillStyle='#ff9b3d';for(const e of[-1,1]){g.beginPath();g.ellipse(W/2+e*r*.32,y,r*.11,r*.06,e*.4,0,7);g.fill()}
}

let last=0;
function loop(t){
  requestAnimationFrame(loop);
  const dt=Math.min(.05,(t-last)/1000||0);last=t;
  if(state==='run'){time+=dt;const n=Math.ceil(dt/.012);for(let i=0;i<n&&state==='run';i++)step(dt/n)}
  yaw+=(heading-yaw)*Math.min(1,dt*13);
  draw();
  $('sc').textContent=score();$('dm').textContent=(dist|0)+' m';$('cn').textContent='● '+coins;
  const s=segs[0];$('hint').textContent=state!=='run'?'':hookable()?'Dokun!':!queued&&s.len-P.u<speed*.8?(s.turn<0?'⮜':'⮞'):'';
}
reset();requestAnimationFrame(loop);
})();
