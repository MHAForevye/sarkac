/* SARKAÇ — çekirdek simülasyon (DOM'suz; Node'da da test edilebilir)
   Eksenler: X yanal (sağ +), Y yukarı, Z ileri. Birim: metre. */
(function(){
'use strict';
const SK=window.SK=window.SK||{};
const C=SK.C={
  halfW:15,            /* cadde yarı genişliği (bina cepheleri x=±15) */
  yMin:62,yMax:124,    /* pencerelerin bulunduğu yükseklik bandı */
  g:32,dead:7,         /* yerçekimi, trafiğe çarpma yüksekliği */
  v0:24,vMax:50,       /* başlangıç / maksimum ileri hız */
  assist:34,drag:.08,yank:60,
  hang0:2.4,hang1:1.0, /* pencere dayanma süresi (sn): kolaydan zora */
  flight:.085,reach:58,dzMin:7,lead:380,Lmin:13,ramp:3500,shorten:.64,reel:26
};
const cl=SK.cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=SK.lerp=(a,b,t)=>a+(b-a)*t;
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let R=mul(1);const rn=(a,b)=>a+R()*(b-a);
SK.hash=(a,b,c)=>{let h=(Math.imul(a|0,374761393)+Math.imul(b|0,668265263)+Math.imul(c|0,2147483647))|0;h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;return(h>>>0)/4294967296};
const S=SK.S={};let nid=1;

function mkA(side,z,y,weak){return{id:nid++,side,x:side*(C.halfW-.15),y,z,st:0,prog:0,weak:!!weak,seed:R()}}

/* anchor = açık pencere. st: 0 boşta, 1 asılı, 2 kullanıldı, 3 kırıldı, 4 kement yolda */
function gen(){
  const A=S.anchors;
  while(S.genZ<S.P.z+C.lead){
    const l=S.lvl,z=S.genZ+rn(21,29)+l*13,side=(A.length===1||R()<.74)?-S.lastSide:S.lastSide;
    S.genZ=z;S.lastSide=side;S.genY=cl(lerp(S.genY,S.P.y+10,.35)+rn(-7,7),C.yMin,C.yMax);
    const a=mkA(side,z,S.genY,R()<l*.3);A.push(a);
    if(R()<.42)A.push(mkA(-side,z+rn(-10,10),cl(S.genY+rn(-10,10),C.yMin,C.yMax),R()<l*.3));
    const p=S.prevMain;
    if(p)for(let i=1;i<=4;i++){const t=i/5;S.tokens.push({x:lerp(p.x,a.x,t*t*(3-2*t))*.55,y:lerp(p.y,a.y,t)-8-Math.sin(t*Math.PI)*3,z:lerp(p.z,a.z,t),got:false,ph:R()*6.28})}
    S.prevMain=a;
  }
  let k=0;for(let i=0;i<A.length;i++)if(A[i].z>S.P.z-70)A[k++]=A[i];A.length=k;
  k=0;const T=S.tokens;for(let i=0;i<T.length;i++)if(T[i].z>S.P.z-70)T[k++]=T[i];T.length=k;
}

SK.reset=function(seed){
  R=mul(seed||(Math.random()*1e9|0));nid=1;
  const a0=mkA(-1,10,104,false);a0.st=1;
  Object.assign(S,{mode:'ready',t:0,P:{x:-8,y:86,z:-4},V:{x:0,y:0,z:0},anchors:[a0],tokens:[],genZ:10,genY:104,lastSide:-1,prevMain:a0,
    rope:{a:a0,L:0,age:0,first:true},lasso:null,buf:null,dist:0,lvl:0,chain:0,maxChain:0,coins:0,ev:[],hangT:C.hang0,vT:C.v0,dead:false,why:'',fall:0,hooks:0,shake:0});
  S.rope.L=Math.hypot(S.P.x-a0.x,S.P.y-a0.y,S.P.z-a0.z);S.rope.Lt=S.rope.L;
  gen();
};

/* bu taraftaki en uygun hedef pencere (hem ipucu halkası hem gerçek atış bunu kullanır) */
SK.pick=function(side){
  const P=S.P;let best=null,bs=1e9;
  for(const a of S.anchors){
    if(a.side!==side||a.st!==0)continue;
    const dz=a.z-P.z;if(dz<C.dzMin||dz>C.reach)continue;
    const dy=a.y-P.y;if(dy<-12||dy>34)continue;
    if(Math.hypot(a.x-P.x,dy,dz)>C.reach)continue;
    const sc=dz+Math.abs(dy)*.35;if(sc<bs){bs=sc;best=a}
  }
  return best;
};
function tryThrow(side){
  const a=SK.pick(side);if(!a)return false;
  a.st=4;S.lasso={a,t:0};S.ev.push(['throw',a,side]);return true;
}
SK.throw=function(side){
  if(S.dead)return;
  if(S.mode==='ready')S.mode='play';
  if(S.mode!=='play')return;
  if(S.lasso){S.buf={side,t:.22};return}
  if(!tryThrow(side)){S.buf={side,t:.32};S.ev.push(['miss',side])}
};
function land(L){
  const a=L.a,old=S.rope,P=S.P;S.lasso=null;
  if(old&&old.a.st===1)old.a.st=2;
  a.st=1;a.prog=0;const wf=S.fall;S.fall=0;
  const d0=Math.hypot(P.x-a.x,P.y-a.y,P.z-a.z);S.rope={a,L:d0,Lt:Math.max(C.Lmin,d0*C.shorten),age:0};
  S.chain++;S.hooks++;S.maxChain=Math.max(S.maxChain,S.chain);S.ev.push(['hook',a,S.chain,wf]);
}
function die(why){if(S.dead)return;S.dead=true;S.why=why;S.rope=null;S.lasso=null;S.ev.push(['die',why])}

function sub(dt){
  const P=S.P,V=S.V;S.t+=dt;
  S.dist=Math.max(S.dist,P.z);S.lvl=cl(S.dist/C.ramp,0,1);
  S.vT=lerp(C.v0,C.vMax,Math.pow(S.lvl,.8));S.hangT=lerp(C.hang0,C.hang1,S.lvl);
  if(S.buf){S.buf.t-=dt;if(S.buf.t<=0)S.buf=null;else if(!S.lasso&&tryThrow(S.buf.side))S.buf=null}
  if(S.lasso){S.lasso.t+=dt;if(S.lasso.t>=C.flight)land(S.lasso)}
  V.y-=C.g*dt;
  const r=S.rope;
  if(r){
    const a=r.a;r.age+=dt;
    if(V.z<S.vT)V.z+=C.assist*dt*(V.z<0?2:1);
    if(r.age<.3){const dx=P.x-a.x,dy=P.y-a.y,dz=P.z-a.z,d=Math.hypot(dx,dy,dz)||1,k=C.yank*(1-r.age/.3)*dt;V.x-=dx/d*k;V.y-=dy/d*k;V.z-=dz/d*k}
    r.L=Math.max(r.Lt,r.L-(r.age<.6?C.reel:2.2)*dt);
    const T=S.hangT*(a.weak?.6:1)*(r.first?1.7:1);a.prog=r.age/T;
    if(a.prog>=.45&&!r.c1){r.c1=1;S.ev.push(['crack',a,1])}
    if(a.prog>=.75&&!r.c2){r.c2=1;S.ev.push(['crack',a,2])}
    if(a.prog>=1){a.st=3;S.rope=null;S.chain=0;S.ev.push(['break',a])}
  }
  const dr=1-C.drag*dt;V.x*=dr;V.z*=dr;
  const sp=Math.hypot(V.x,V.y,V.z),cap=S.vT*1.18;   /* hız regülatörü: kaçak hızlanmayı frenler */
  if(sp>cap){const k=Math.min(1,(sp/cap-1)*5*dt+.4*dt);V.x*=1-k;V.y*=1-k;V.z*=1-k}
  P.x+=V.x*dt;P.y+=V.y*dt;P.z+=V.z*dt;
  const r2=S.rope;
  if(r2){
    const a=r2.a,dx=P.x-a.x,dy=P.y-a.y,dz=P.z-a.z,d=Math.hypot(dx,dy,dz)||1;
    if(d>r2.L){
      const nx=dx/d,ny=dy/d,nz=dz/d;P.x=a.x+nx*r2.L;P.y=a.y+ny*r2.L;P.z=a.z+nz*r2.L;
      const vr=V.x*nx+V.y*ny+V.z*nz;if(vr>0){V.x-=vr*nx;V.y-=vr*ny;V.z-=vr*nz}
    }
  }else S.fall+=dt;
  const w=C.halfW-1.3;
  if(P.x>w||P.x<-w){const s=P.x>0?1:-1;if(Math.abs(V.x)>6)S.ev.push(['scrape',s]);P.x=s*w;V.x=-s*Math.abs(V.x)*.25}
  for(const t of S.tokens){
    if(t.got||Math.abs(t.z-P.z)>9)continue;
    const dx=t.x-P.x,dy=t.y-P.y,dz=t.z-P.z,d=Math.hypot(dx,dy,dz);
    if(d<3.6){t.got=true;S.coins++;S.ev.push(['coin',t])}
  }
  if(P.y<C.dead)die('trafik');
  gen();
}
SK.step=function(dt){
  S.shake=Math.max(0,S.shake-dt*3);
  if(S.mode==='ready'||S.dead){S.t+=dt;return}
  const n=Math.ceil(dt/.0167),h=dt/n;
  for(let i=0;i<n&&!S.dead;i++)sub(h);
};
SK.score=()=>Math.floor(S.dist)+S.coins*10;
SK.reset(1);
})();
