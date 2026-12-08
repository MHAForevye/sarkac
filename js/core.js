/* SARKAÇ — otomatik çatı parkuru, sıçrama, eğilme ve kement simülasyonu
   Eksenler: X yanal, Y yukarı, Z ileri. Birim: metre. */
(function(){
'use strict';
const SK=window.SK=window.SK||{};
const C=SK.C={
  halfW:30, yMin:62,yMax:116,yTop:126, dead:6, g:31,
  v0:18.5,vMax:25.5, jump:13.4, lateral:34,lateralMax:10.8,lateralDamp:8.5,
  assist:28,drag:.055,yank:58,hang0:1.35,hang1:.88,
  flight:.11,reach:64,dzMin:5,lead:380,Lmin:14,shorten:.68,reel:24,
  stkP:.42,stkDy:8,stkReach:-18,climbKick:1.45,topKick:2.1,climbUp:5,topKickFwd:2.2,
  launchUp:6.5,launchFwd:7,apexVy:6,playerH:1.65,playerRadius:.62
};
const cl=SK.cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=SK.lerp=(a,b,t)=>a+(b-a)*t;
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let R=mul(1);const rn=(a,b)=>a+R()*(b-a);
SK.hash=(a,b,c)=>{let h=(Math.imul(a|0,374761393)+Math.imul(b|0,668265263)+Math.imul(c|0,2147483647))|0;h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;return(h>>>0)/4294967296};
const S=SK.S={};let nid=1,roofId=1;

/* ---------- şehir: farklı dönem ve işlevlerden binalar ---------- */
const BAY=3.2,BAY0=.6;
function mkB(s){
  const id=S.bid[s]++,z0=S.cz[s],r=k=>SK.hash(id,k,s*7+S.seed*131+11),L=26+r(1)*36,q=r(2);
  const kind=q<.22?0:q<.39?1:q<.53?2:q<.68?3:q<.79?4:q<.88?5:q<.95?6:7;
  const b={id,s,z0,z1:z0+L,kind,ci:(r(3)*3)|0,cols:Math.floor((L-1.2)/BAY),dens:.22+r(4)*.27,beacon:r(5)<.18,sb:[],fe:0,wt:0,spire:0,v:r(8),h:0,depth:12+r(10)*17,bal:r(11)<.27,roofKind:(r(12)*4)|0};
  if(kind===0){b.h=145+r(6)*50;b.fe=r(7)<.72?1:0;b.wt=r(9)<.58?1:0}
  else if(kind===1){b.h=205+r(6)*90;const y1=Math.max(150,b.h*.55),y2=Math.max(y1+26,b.h*.78),y3=Math.max(y2+22,b.h*.9);b.sb=[[y1,3],[y2,6],[y3,9]];b.spire=b.h>258?1:0}
  else if(kind===2){b.h=155+r(6)*30;b.sb=[[b.h-9,1.6]]}
  else if(kind===3){b.h=160+r(6)*58;b.sb=r(7)<.55?[[Math.max(145,b.h*.8),3.5]]:[];b.wt=r(9)<.34?1:0}
  else if(kind===4){b.h=190+r(6)*88;b.sb=[[b.h*.72,2.2],[b.h*.88,5.5]];b.spire=r(7)<.35?1:0}
  else if(kind===5){b.h=115+r(6)*36;b.fe=r(7)<.3?1:0;b.wt=r(9)<.75?1:0}
  else if(kind===6){b.h=125+r(6)*42;b.fe=1;b.wt=r(9)<.42?1:0}
  else{b.h=175+r(6)*55;b.sb=[[b.h*.64,2.5]];b.bal=true}
  S.cz[s]=b.z1;return b;
}
function city(){
  for(let s=0;s<2;s++){const B=S.city[s];while(S.cz[s]<S.P.z+700)B.push(mkB(s));while(B.length>2&&B[0].z1<S.P.z-100)B.shift()}
}

/* ---------- oynanabilir çatı segmentleri ---------- */
function makeRoof(prev){
  const gap=rn(6,10.5),z0=prev.z1+gap,len=rn(43,62);
  const x=cl(prev.x+rn(-4.8,4.8),-9.5,9.5),y=cl(prev.y+rn(-3.5,3.5),70,93),w=rn(18,23);
  const roof={id:roofId++,x,y,z0,z1:z0+len,w,obstacles:[],kind:(R()*5)|0,edgeLights:R()<.35};
  const count=R()<.42?1:R()<.76?2:0;
  for(let i=0;i<count;i++){
    const type=R()<.52?'pipe':'vent';
    roof.obstacles.push({type,x:x+rn(-w*.31,w*.31),z:z0+rn(13,len-7),w:type==='pipe'?rn(3.8,5.8):rn(1.5,2.5),d:type==='pipe'?1.2:rn(2,3.2),h:type==='pipe'?1.8:1.0});
  }
  return roof;
}
function roofs(){
  while(S.roofEnd<S.P.z+560){const prev=S.roofs[S.roofs.length-1],r=makeRoof(prev);S.roofs.push(r);S.roofEnd=r.z1}
  let k=0;for(let i=0;i<S.roofs.length;i++)if(S.roofs[i].z1>S.P.z-100)S.roofs[k++]=S.roofs[i];S.roofs.length=k;
}
function roofUnder(x,z){
  for(let i=S.roofs.length-1;i>=0;i--){const r=S.roofs[i];if(z>=r.z0&&z<=r.z1&&Math.abs(x-r.x)<=r.w*.5-C.playerRadius*.3)return r}
  return null;
}

/* ---------- pencereler / kement hedefleri ---------- */
function mkA(side,z,y,weak,stk,k,n){
  return{id:nid++,side,x:side*(C.halfW-.15),y:4*Math.round((y-2.15)/4)+2.15,z,bk:0,st:0,prog:0,weak:!!weak,seed:R(),stk:stk||0,k:k||0,n:n||1};
}
function tok(a){
  const p=S.prevMain;if(p)for(let i=1;i<=3;i++){const t=i/4;S.tokens.push({x:lerp(p.x,a.x,t*t*(3-2*t))*.45,y:lerp(p.y,a.y,t)-7-Math.sin(t*Math.PI)*2,z:lerp(p.z,a.z,t),got:false,ph:R()*6.28})}
}
function gen(){
  const A=S.anchors;city();roofs();
  while(S.genZ<S.P.z+C.lead){
    const l=S.lvl,rt=S.ret,wk=()=>R()<l*.27;let side,z,y,stk=false;
    if(rt){side=-rt.side;z=rt.z+rn(19,28)+l*10;y=cl(rt.y+rn(-5,7),C.yMin,C.yTop);S.ret=null}
    else{
      side=(A.length===0||R()<.72)?-S.lastSide:S.lastSide;z=S.genZ+rn(23,31)+l*11;
      y=cl(lerp(S.genY,S.P.y,.32)+rn(-9,9),C.yMin,C.yMax);stk=S.sinceStk>=2&&R()<C.stkP*(.65+l*.35);
    }
    S.lastSide=side;
    if(stk){
      const n=[2,2,3,3,4,4,5][(R()*7)|0],dy=C.stkDy,y0=Math.min(y,C.yTop-(n-1)*dy),id=++S.stkId,ws=[];
      for(let k=0;k<n;k++)A.push(ws[k]=mkA(side,z,y0+k*dy,R()<l*.17,id,k,n));
      const e=ws[cl(Math.round((y-y0)/dy),0,n-1)],top=ws[n-1];tok(e);S.prevMain=top;S.genZ=e.z;S.genY=top.y;S.ret={side,z:e.z,y:top.y};S.sinceStk=0;
    }else{
      const a=mkA(side,z,y,wk());A.push(a);S.genZ=a.z;S.genY=a.y;S.sinceStk++;
      if(!rt&&R()<.34)A.push(mkA(-side,z+rn(-9,9),cl(y+rn(-11,11),C.yMin,C.yMax),wk()));tok(a);
    }
  }
  let k=0;for(let i=0;i<A.length;i++)if(A[i].z>S.P.z-70)A[k++]=A[i];A.length=k;
  k=0;const T=S.tokens;for(let i=0;i<T.length;i++)if(T[i].z>S.P.z-70)T[k++]=T[i];T.length=k;
}

SK.reset=function(seed){
  const sd=seed||(Math.random()*1e9|0);R=mul(sd);nid=1;roofId=1;
  Object.assign(S,{seed:sd%997,city:[[],[]],bid:[0,0],cz:[-150,-150],P:{x:0,y:83.65,z:-4}});city();
  const start={id:roofId++,x:0,y:82,z0:-42,z1:50,w:22,obstacles:[],kind:0,edgeLights:false};
  Object.assign(S,{mode:'ready',t:0,V:{x:0,y:0,z:0},anchors:[],tokens:[],roofs:[start],roofEnd:start.z1,ground:start,grounded:true,crouch:false,inputX:0,
    genZ:16,genY:88,lastSide:1,prevMain:null,rope:null,lasso:null,buf:null,dist:0,lvl:0,chain:0,maxChain:0,coins:0,ev:[],hangT:C.hang0,vT:C.v0,dead:false,why:'',fall:0,hooks:0,shake:0,
    bonus:0,climbs:0,apexes:0,sinceStk:1,ret:null,stkId:0,flyT:0});
  const a=mkA(1,24,94,false);S.anchors.push(a);S.genZ=a.z;S.genY=a.y;S.prevMain=a;gen();
};

SK.pick=function(side){
  const P=S.P,cur=S.rope&&S.rope.a;let best=null,bs=1e9;
  for(const a of S.anchors){
    if(a.side!==side||a.st!==0)continue;const dz=a.z-P.z,dy=a.y-P.y;let score;
    if(cur&&cur.stk&&a.stk===cur.stk&&a.k===cur.k+1){if(dz<C.stkReach||dy<-10||dy>30)continue;score=-9}
    else{if(dz<C.dzMin||dz>C.reach||dy<-28||dy>34||Math.hypot(a.x-P.x,dy,dz)>C.reach)continue;score=dz+Math.abs(dy)*.4+(a.stk?a.k*1.2:0)}
    if(score<bs){bs=score;best=a}
  }
  return best;
};
function tryThrow(side){const a=SK.pick(side);if(!a)return false;a.st=4;S.lasso={a,t:0};S.ev.push(['throw',a,side]);return true}
SK.throw=function(side){
  if(S.dead)return;if(S.mode==='ready')S.mode='play';if(S.mode!=='play')return;
  if(S.lasso){S.buf={side,t:.22};return}if(!tryThrow(side)){S.buf={side,t:.3};S.ev.push(['miss',side])}
};
SK.hook=function(){
  const l=SK.pick(-1),r=SK.pick(1);if(!l&&!r){SK.throw(S.P.x<0?1:-1);return}
  if(!l){SK.throw(1);return}if(!r){SK.throw(-1);return}
  const dl=Math.hypot(l.x-S.P.x,l.y-S.P.y,l.z-S.P.z),dr=Math.hypot(r.x-S.P.x,r.y-S.P.y,r.z-S.P.z);SK.throw(dl<=dr?-1:1);
};
SK.start=()=>{if(!S.dead)S.mode='play'};
SK.move=dir=>{S.inputX=cl(+dir,-1,1)};
SK.crouch=on=>{S.crouch=!!on};
SK.jump=function(){
  if(S.dead)return;if(S.mode==='ready')S.mode='play';if(S.mode!=='play'||!S.grounded)return;
  S.grounded=false;S.ground=null;S.V.y=C.jump;S.V.z=Math.max(S.V.z,S.vT)+1.2;S.ev.push(['jump']);
};
function land(L){
  const a=L.a,old=S.rope,oa=old&&old.a,P=S.P,V=S.V;S.lasso=null;
  const climb=!!(oa&&oa.stk&&a.stk===oa.stk&&a.k===oa.k+1),leave=!!(oa&&oa.stk&&oa.k===oa.n-1&&a.side!==oa.side);
  if(oa&&oa.st===1)oa.st=2;a.st=1;a.prog=0;const wf=S.fall;S.fall=0;
  const d0=Math.hypot(P.x-a.x,P.y-a.y,P.z-a.z),top=climb&&a.k===a.n-1;
  S.rope={a,L:d0,Lt:Math.max(climb?C.Lmin*.7:C.Lmin,d0*(climb?.55:C.shorten)),age:0,kick:climb?(top?C.topKick:C.climbKick):1};
  S.grounded=false;S.ground=null;S.chain++;S.hooks++;S.maxChain=Math.max(S.maxChain,S.chain);
  if(climb){V.y+=C.climbUp;S.climbs++;S.bonus+=10*a.k+(top?30:0);S.ev.push(['climb',a,a.k,a.n])}
  else S.ev.push(['hook',a,S.chain,wf]);
  if(leave){const apex=Math.abs(V.y)<C.apexVy;V.y+=C.launchUp;V.z+=C.launchFwd;S.flyT=1;if(apex){S.apexes++;S.bonus+=40}S.ev.push(['launch',a,apex,oa])}
}
function die(why){if(S.dead)return;S.dead=true;S.why=why;S.rope=null;S.lasso=null;S.ev.push(['die',why])}
function obstacleCheck(){
  if(!S.ground)return;const r=S.ground,P=S.P;
  for(const o of r.obstacles){
    if(Math.abs(P.z-o.z)>o.d*.5+1.05||Math.abs(P.x-o.x)>o.w*.5+C.playerRadius)continue;
    const clearance=P.y-(r.y+C.playerH);
    if(o.type==='pipe'&&!S.crouch&&clearance<2.7) {die('engel');return}
    if(o.type==='vent'&&clearance<o.h+.25){die('engel');return}
  }
}
function sub(dt){
  const P=S.P,V=S.V;S.t+=dt;S.dist=Math.max(S.dist,P.z);S.lvl=cl(S.dist/3500,0,1);S.vT=lerp(C.v0,C.vMax,Math.pow(S.lvl,.8));S.hangT=lerp(C.hang0,C.hang1,S.lvl);
  if(S.buf){S.buf.t-=dt;if(S.buf.t<=0)S.buf=null;else if(!S.lasso&&tryThrow(S.buf.side))S.buf=null}
  if(S.lasso){S.lasso.t+=dt;if(S.lasso.t>=C.flight)land(S.lasso)}
  const wasGround=S.grounded,prevFoot=P.y-C.playerH;
  if(wasGround&&S.ground){P.y=S.ground.y+C.playerH;V.y=0}
  else V.y-=C.g*dt;
  const airFactor=S.grounded?1:.78;
  V.x+=S.inputX*C.lateral*airFactor*dt;
  if(!S.inputX)V.x*=Math.max(0,1-C.lateralDamp*dt);
  V.x=cl(V.x,-C.lateralMax,C.lateralMax);
  V.z+=(S.vT-V.z)*Math.min(1,dt*(S.rope?1.5:5.5));
  const dr=1-C.drag*dt;V.z*=dr;
  if(S.rope){
    const a=S.rope.a,r=S.rope;r.age+=dt;
    if(r.age<.3){const dx=P.x-a.x,dy=P.y-a.y,dz=P.z-a.z,d=Math.hypot(dx,dy,dz)||1,k=C.yank*(r.kick||1)*(1-r.age/.3)*dt;V.x-=dx/d*k;V.y-=dy/d*k;V.z-=dz/d*k}
    r.L=Math.max(r.Lt,r.L-(r.age<.6?C.reel:2.2)*dt);const T=S.hangT*(a.weak?.62:1);a.prog=r.age/T;
    if(a.prog>=.45&&!r.c1){r.c1=1;S.ev.push(['crack',a,1])}if(a.prog>=.75&&!r.c2){r.c2=1;S.ev.push(['crack',a,2])}
    if(a.prog>=1){a.st=3;S.rope=null;S.chain=0;S.ev.push(['break',a])}
  }
  P.x+=V.x*dt;P.y+=V.y*dt;P.z+=V.z*dt;
  if(S.rope){const r=S.rope,a=r.a,dx=P.x-a.x,dy=P.y-a.y,dz=P.z-a.z,d=Math.hypot(dx,dy,dz)||1;if(d>r.L){const nx=dx/d,ny=dy/d,nz=dz/d;P.x=a.x+nx*r.L;P.y=a.y+ny*r.L;P.z=a.z+nz*r.L;const vr=V.x*nx+V.y*ny+V.z*nz;if(vr>0){V.x-=vr*nx;V.y-=vr*ny;V.z-=vr*nz}}}
  /* Çatı üzerinde kalma / boşlukta düşme / yeni çatıya iniş */
  if(S.grounded&&S.ground){const r=S.ground,on=P.z<=r.z1&&P.z>=r.z0&&Math.abs(P.x-r.x)<=r.w*.5-C.playerRadius*.3;
    if(on){P.y=r.y+C.playerH;V.y=0}else{S.grounded=false;S.ground=null;S.fall=0;S.ev.push(['edge'])}}
  if(!S.grounded&&!S.rope){
    const foot=P.y-C.playerH;let hit=null;
    if(V.y<=0){for(const r of S.roofs){if(P.z<r.z0||P.z>r.z1||Math.abs(P.x-r.x)>r.w*.5-C.playerRadius*.25)continue;if(prevFoot>=r.y-.1&&foot<=r.y+.1){if(!hit||r.y>hit.y)hit=r}}}
    if(hit){P.y=hit.y+C.playerH;V.y=0;S.grounded=true;S.ground=hit;S.rope=null;S.fall=0;S.chain=0;S.ev.push(['landRoof',hit])}
    else if(!S.rope&&V.y<0)S.fall+=dt;
  }
  obstacleCheck();
  if(Math.abs(P.x)>C.halfW-2){die('düştün')}
  for(const t of S.tokens){if(t.got||Math.abs(t.z-P.z)>7)continue;const d=Math.hypot(t.x-P.x,t.y-P.y,t.z-P.z);if(d<3.8){t.got=true;S.coins++;S.ev.push(['coin',t])}}
  if(P.y<C.dead)die('düştün');gen();
}
SK.step=function(dt){S.shake=Math.max(0,S.shake-dt*3);S.flyT=Math.max(0,S.flyT-dt*1.6);if(S.mode==='ready'||S.dead){S.t+=dt;return}const n=Math.ceil(dt/.0167),h=dt/n;for(let i=0;i<n&&!S.dead;i++)sub(h)};
SK.score=()=>Math.floor(S.dist)+S.coins*10+S.bonus;
SK.reset(1);
})();
