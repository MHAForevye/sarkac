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
  flight:.085,reach:58,dzMin:7,lead:380,Lmin:13,ramp:3500,shorten:.64,reel:26,
  yTop:136,                /* yığın tepesi ve tepedeki karşı pencere için üst sınır */
  stkP:.55,stkDy:8,        /* dikey pencere yığını: olasılık, pencere aralığı (2 kat) */
  stkReach:-18,            /* yığındaki üst pencere, yığının bu kadar ilerisine geçsek de atılabilir */
  climbKick:1.5,topKick:2.2,climbUp:5,   /* tırmanış yank çarpanı, tepe çarpanı, ek dikey hız */
  launchUp:7,launchFwd:8,apexVy:6        /* tepeden karşıya fırlatma, zirve eşiği (|Vy|) */
};
const cl=SK.cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=SK.lerp=(a,b,t)=>a+(b-a)*t;
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let R=mul(1);const rn=(a,b)=>a+R()*(b-a);
SK.hash=(a,b,c)=>{let h=(Math.imul(a|0,374761393)+Math.imul(b|0,668265263)+Math.imul(c|0,2147483647))|0;h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;return(h>>>0)/4294967296};
const S=SK.S={};let nid=1;

/* ---------- şehir: iki yanda bina dizisi (çizim ve pencere yerleşimi aynı veriyi kullanır) ----------
   tür: 0 tuğla apartman (New York: yangın merdiveni, su deposu), 1 art deco kule (geri çekilmeli, sivri uç),
        2 neoklasik devlet binası (Washington: sütunlu, ağır korniş), 3 kumtaşı.
   sb: [[yükseklik, geri çekilme]] — o yükseklikten sonra cephe sokaktan bu kadar uzaklaşır (pencere bandının üstünde). */
const BAY=3.2,BAY0=.6;
function mkB(s){
  const id=S.bid[s]++,z0=S.cz[s],r=k=>SK.hash(id,k,s*7+S.seed*131+11),L=26+r(1)*32,q=r(2);
  const kind=q<.40?0:q<.70?1:q<.88?2:3;
  const b={id,s,z0,z1:z0+L,kind,ci:(r(3)*3)|0,cols:Math.floor((L-1.2)/BAY),dens:.26+r(4)*.3,beacon:r(5)<.5,sb:[],fe:0,wt:0,spire:0,v:r(8),h:0};
  if(kind===0){b.h=150+r(6)*45;b.fe=r(7)<.8?1:0;b.wt=r(9)<.55?1:0}
  else if(kind===1){b.h=205+r(6)*95;const y1=Math.max(150,b.h*.56),y2=Math.max(y1+26,b.h*.78),y3=Math.max(y2+22,b.h*.9);b.sb=[[y1,3],[y2,6],[y3,9]];b.spire=b.h>255?1:0}
  else if(kind===2){b.h=154+r(6)*28;b.sb=[[b.h-9,1.6]]}
  else{b.h=165+r(6)*50;b.sb=r(7)<.5?[[Math.max(150,b.h*.8),3]]:[];b.wt=r(9)<.3?1:0}
  S.cz[s]=b.z1;return b;
}
function city(){
  for(let s=0;s<2;s++){const B=S.city[s];
    while(S.cz[s]<S.P.z+640)B.push(mkB(s));
    while(B.length>2&&B[0].z1<S.P.z-90)B.shift()}
}
/* pencereyi binanın pencere ızgarasına oturt: z = bölme ortası, y = kat hizası */
function snapZ(s,z){for(const b of S.city[s])if(z<b.z1)return[b.z0+BAY0+(cl(Math.round((z-b.z0-BAY0)/BAY-.5),0,b.cols-1)+.5)*BAY,b.kind];return[z,0]}
const snapY=y=>4*Math.round((y-2.15)/4)+2.15;

/* stk: yığın no (0 = tek pencere), k: yığındaki sıra (alttan), n: yığındaki pencere sayısı */
function mkA(side,z,y,weak,stk,k,n){
  const sz=snapZ(side>0?1:0,z);
  return{id:nid++,side,x:side*(C.halfW-.15),y:snapY(y),z:sz[0],bk:sz[1],st:0,prog:0,weak:!!weak,seed:R(),stk:stk||0,k:k||0,n:n||1}
}
function tok(a){
  const p=S.prevMain;
  if(p)for(let i=1;i<=4;i++){const t=i/5;S.tokens.push({x:lerp(p.x,a.x,t*t*(3-2*t))*.55,y:lerp(p.y,a.y,t)-8-Math.sin(t*Math.PI)*3,z:lerp(p.z,a.z,t),got:false,ph:R()*6.28})}
  S.prevMain=a;
}

/* anchor = açık pencere. st: 0 boşta, 1 asılı, 2 kullanıldı, 3 kırıldı, 4 kement yolda
   Üretim: tek pencereler karşılıklı sıralanır; bazen aynı dikeyde 2-5 pencerelik YIĞIN gelir
   (aynı yöne art arda dokunup tırmanılır), yığının tepesinde karşı binada bir "dönüş" penceresi bulunur. */
function gen(){
  const A=S.anchors;city();
  while(S.genZ<S.P.z+C.lead){
    const l=S.lvl,rt=S.ret,wk=()=>R()<l*.3;let side,z,y,stk=false;
    if(rt){side=-rt.side;z=rt.z+rn(20,28)+l*13;y=cl(rt.y+rn(-3,8),C.yMin,C.yTop);S.ret=null}
    else{
      side=(A.length===1||R()<.74)?-S.lastSide:S.lastSide;z=S.genZ+rn(21,29)+l*13;
      y=cl(lerp(S.genY,S.P.y+10,.35)+rn(-7,7),C.yMin,C.yMax);
      stk=S.sinceStk>=2&&R()<C.stkP*(.6+l*.4);
    }
    S.lastSide=side;
    if(stk){
      const n=[2,2,3,3,3,4,5,5][(R()*8)|0],dy=C.stkDy,y0=Math.min(y,C.yTop-(n-1)*dy),id=++S.stkId,ws=[];
      for(let k=0;k<n;k++)A.push(ws[k]=mkA(side,z,y0+k*dy,R()<l*.18,id,k,n));
      const e=ws[cl(Math.round((y-y0)/dy),0,n-1)],top=ws[n-1];
      tok(e);S.prevMain=top;S.genZ=e.z;S.genY=top.y;S.ret={side,z:e.z,y:top.y};S.sinceStk=0;
    }else{
      const a=mkA(side,z,y,wk());A.push(a);S.genZ=a.z;S.genY=a.y;S.sinceStk++;
      if(!rt&&R()<.42)A.push(mkA(-side,z+rn(-10,10),cl(y+rn(-10,10),C.yMin,C.yMax),wk()));
      tok(a);
    }
  }
  let k=0;for(let i=0;i<A.length;i++)if(A[i].z>S.P.z-70)A[k++]=A[i];A.length=k;
  k=0;const T=S.tokens;for(let i=0;i<T.length;i++)if(T[i].z>S.P.z-70)T[k++]=T[i];T.length=k;
}

SK.reset=function(seed){
  const sd=seed||(Math.random()*1e9|0);R=mul(sd);nid=1;
  Object.assign(S,{seed:sd%997,city:[[],[]],bid:[0,0],cz:[-140,-140],P:{x:-8,y:86,z:-4}});city();
  const a0=mkA(-1,10,104,false);a0.st=1;
  Object.assign(S,{mode:'ready',t:0,V:{x:0,y:0,z:0},anchors:[a0],tokens:[],genZ:a0.z,genY:a0.y,lastSide:-1,prevMain:a0,
    rope:{a:a0,L:0,age:0,first:true,kick:1},lasso:null,buf:null,dist:0,lvl:0,chain:0,maxChain:0,coins:0,ev:[],hangT:C.hang0,vT:C.v0,dead:false,why:'',fall:0,hooks:0,shake:0,
    bonus:0,climbs:0,apexes:0,sinceStk:1,ret:null,stkId:0,flyT:0});
  S.rope.L=Math.hypot(S.P.x-a0.x,S.P.y-a0.y,S.P.z-a0.z);S.rope.Lt=S.rope.L;
  gen();
};

/* bu taraftaki en uygun hedef pencere (hem ipucu halkası hem gerçek atış bunu kullanır) */
SK.pick=function(side){
  const P=S.P,cur=S.rope&&S.rope.a;let best=null,bs=1e9;
  for(const a of S.anchors){
    if(a.side!==side||a.st!==0)continue;
    const dz=a.z-P.z,dy=a.y-P.y;let sc;
    if(cur&&cur.stk&&a.stk===cur.stk&&a.k===cur.k+1){      /* asılı olduğumuz yığında bir üst pencere = tırmanış */
      if(dz<C.stkReach||dy<-10||dy>30)continue;sc=-9;
    }else{
      if(dz<C.dzMin||dz>C.reach||dy<-12||dy>34||Math.hypot(a.x-P.x,dy,dz)>C.reach)continue;
      sc=dz+Math.abs(dy)*.35+(a.stk?a.k*1.5:0);               /* yığına girerken alttakileri tercih et */
    }
    if(sc<bs){bs=sc;best=a}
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
  const a=L.a,old=S.rope,oa=old&&old.a,P=S.P,V=S.V;S.lasso=null;
  const climb=!!(oa&&oa.stk&&a.stk===oa.stk&&a.k===oa.k+1);       /* aynı yığında bir üst pencere */
  const leave=!!(oa&&oa.stk&&oa.k===oa.n-1&&a.side!==oa.side);    /* yığının tepesinden karşıya geçiş */
  if(oa&&oa.st===1)oa.st=2;
  a.st=1;a.prog=0;const wf=S.fall;S.fall=0;
  const d0=Math.hypot(P.x-a.x,P.y-a.y,P.z-a.z),top=climb&&a.k===a.n-1;
  S.rope={a,L:d0,Lt:Math.max(climb?C.Lmin*.7:C.Lmin,d0*(climb?.55:C.shorten)),age:0,kick:climb?(top?C.topKick:C.climbKick):1};
  S.chain++;S.hooks++;S.maxChain=Math.max(S.maxChain,S.chain);
  if(climb){V.y+=C.climbUp;S.climbs++;S.bonus+=10*a.k+(top?30:0);S.ev.push(['climb',a,a.k,a.n])}
  else S.ev.push(['hook',a,S.chain,wf]);
  if(leave){                                                       /* zirvede karşıya kement: fırlat */
    const apex=Math.abs(V.y)<C.apexVy;V.y+=C.launchUp;V.z+=C.launchFwd;S.flyT=1;
    if(apex){S.apexes++;S.bonus+=40}
    S.ev.push(['launch',a,apex,oa])
  }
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
    if(r.age<.3){const dx=P.x-a.x,dy=P.y-a.y,dz=P.z-a.z,d=Math.hypot(dx,dy,dz)||1,k=C.yank*(r.kick||1)*(1-r.age/.3)*dt;V.x-=dx/d*k;V.y-=dy/d*k;V.z-=dz/d*k}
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
  S.shake=Math.max(0,S.shake-dt*3);S.flyT=Math.max(0,S.flyT-dt*1.6);
  if(S.mode==='ready'||S.dead){S.t+=dt;return}
  const n=Math.ceil(dt/.0167),h=dt/n;
  for(let i=0;i<n&&!S.dead;i++)sub(h);
};
SK.score=()=>Math.floor(S.dist)+S.coins*10+S.bonus;
SK.reset(1);
})();
