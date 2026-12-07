/* SARKAÇ — oyuncular: pencereler (çapa), kıvılcım jetonları, kement, ajan, parçacıklar, hız çizgileri */
(function(){
'use strict';
const SK=window.SK,gfx=SK.gfx,S=SK.S,C=SK.C,pt=gfx.pt,act=SK.act={},fx=SK.fx={list:[]};
const TAU=6.2832,lerp=SK.lerp;
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const CYAN=[70,225,255],AMB=[255,176,70],RED=[255,60,70];

/* ---------- pencereler ---------- */
act.anchors=function(ctx,T){
  const cam=gfx.cam,tg=[null,SK.pick(-1),SK.pick(1)];
  for(const a of S.anchors){
    const dz=a.z-cam.z;if(dz<3||dz>430)continue;
    const w=1.5,h=1.9,sh=a.st===1?a.prog*a.prog*.5:0,jx=sh?(Math.random()-.5)*sh:0,jy=sh?(Math.random()-.5)*sh:0;
    const x=a.x;ctx.beginPath();gfx.wallRect(ctx,x,a.z-w-.25,a.z+w+.25,a.y-h-.25,a.y+h+.25);ctx.fillStyle='#05060c';ctx.fill();
    let col;
    if(a.st===3)col=[6,6,12];else if(a.st===2)col=[40,70,95];
    else if(a.st===1)col=[lerp(255,255,a.prog),lerp(190,50,a.prog),lerp(80,40,a.prog)];
    else col=a.weak?[255,90,60]:[60,200,255];
    const f=1-Math.min(1,dz/430)*.7;
    ctx.beginPath();gfx.wallRect(ctx,x,a.z-w+jx*.5,a.z+w+jx*.5,a.y-h+jy*.5,a.y+h+jy*.5);ctx.fillStyle=gfx.rgba(col,a.st===3?1:.92*f);ctx.fill();
    /* kanat (açık panjur) */
    const d=a.side<0?1:-1;ctx.beginPath();
    gfx.quad(ctx,x,a.y-h,a.z-w-.25,x+d*1.5,a.y-h,a.z-w-1.1,x+d*1.5,a.y+h,a.z-w-1.1,x,a.y+h,a.z-w-.25);ctx.fillStyle='rgba(8,10,20,.95)';ctx.fill();
    if(a.st===3)continue;
    if(!gfx.P(x,a.y,a.z))continue;
    const px=pt.x,py=pt.y,s=pt.s,R=Math.max(9,s*2.7);
    ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.max(0,1-dz/300);
    gfx.glowAt(a.st===1?gfx.spr.amber:a.weak?gfx.spr.red:gfx.spr.cyan,px,py,R*(a.st===1?2.2:1.5));
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    if(a.st===0&&tg[a.side>0?2:1]===a){
      const k=1+.12*Math.sin(T*9);ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=Math.max(2,R*.1);
      ctx.beginPath();ctx.arc(px,py,R*1.15*k,0,TAU);ctx.stroke();
      ctx.strokeStyle=a.weak?'rgba(255,90,70,.9)':'rgba(70,225,255,.9)';ctx.lineWidth=Math.max(1.4,R*.05);ctx.beginPath();ctx.arc(px,py,R*1.5*k,0,TAU);ctx.stroke();
    }
    if(a.st===1){
      const p=a.prog,c=p<.5?gfx.mix(CYAN,AMB,p*2):gfx.mix(AMB,RED,(p-.5)*2);
      ctx.lineCap='round';ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=Math.max(5,R*.3);ctx.beginPath();ctx.arc(px,py,R*1.35,0,TAU);ctx.stroke();
      ctx.strokeStyle=gfx.rgb(c);ctx.lineWidth=Math.max(3.4,R*.2);ctx.beginPath();ctx.arc(px,py,R*1.35,-1.5708,-1.5708+TAU*(1-p));ctx.stroke();
      /* çatlaklar */
      const n=Math.ceil(p*8);ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=Math.max(1,s*.07);ctx.beginPath();
      for(let i=0;i<n;i++){
        const an=(i/8+a.seed)*TAU,r1=R*.3*(.5+((a.seed*7+i)%1)),r2=R*.9,m=an+.4*Math.sin(i*3+a.seed*9);
        ctx.moveTo(px+Math.cos(an)*r1*.3,py+Math.sin(an)*r1*.3);ctx.lineTo(px+Math.cos(m)*r1*2,py+Math.sin(m)*r1*2);ctx.lineTo(px+Math.cos(an+.2)*r2,py+Math.sin(an+.2)*r2);
      }
      ctx.stroke();
    }
  }
};
act.tokens=function(ctx,T){
  const cam=gfx.cam;ctx.globalCompositeOperation='lighter';
  for(const t of S.tokens){
    if(t.got)continue;const dz=t.z-cam.z;if(dz<3||dz>300)continue;
    if(!gfx.P(t.x,t.y+Math.sin(T*3+t.ph)*.4,t.z))continue;
    const r=Math.min(16,Math.max(3,pt.s*.75));gfx.glowAt(gfx.spr.amber,pt.x,pt.y,r*2.6);
    ctx.fillStyle='rgba(255,236,170,.95)';ctx.beginPath();ctx.moveTo(pt.x,pt.y-r);ctx.lineTo(pt.x+r*.62,pt.y);ctx.lineTo(pt.x,pt.y+r);ctx.lineTo(pt.x-r*.62,pt.y);ctx.fill();
  }
  ctx.globalCompositeOperation='source-over';
};

/* ---------- kement ---------- */
let hand={x:0,y:0,z:0};
function handPos(tx,ty,tz){
  const P=S.P;let dx=tx-P.x,dy=ty-P.y,dz=tz-P.z;const d=Math.hypot(dx,dy,dz)||1;
  hand.x=P.x+dx/d*2.1;hand.y=P.y+dy/d*2.1;hand.z=P.z+dz/d*2.1;
}
function rope(ctx,ax,ay,az,bx,by,bz,sag,col){
  if(!gfx.P(ax,ay,az))return;const x0=pt.x,y0=pt.y,s0=pt.s;
  if(!gfx.P(bx,by,bz))return;const x1=pt.x,y1=pt.y,s1=pt.s;
  gfx.P((ax+bx)/2,(ay+by)/2-sag,(az+bz)/2);const cx=pt.x,cy=pt.y;
  ctx.lineCap='round';
  ctx.strokeStyle='rgba(4,6,14,.95)';ctx.lineWidth=Math.max(3,s0*.3);ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(cx,cy,x1,y1);ctx.stroke();
  ctx.strokeStyle=col;ctx.lineWidth=Math.max(1.6,s0*.13);ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(cx,cy,x1,y1);ctx.stroke();
  return[x1,y1,s1];
}
function loop(ctx,x,y,s,ang,open,col){
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.strokeStyle='rgba(4,6,14,.95)';ctx.lineWidth=Math.max(3,s*.3);
  ctx.beginPath();ctx.ellipse(0,0,s*(.9+open),s*(.55+open*.5),0,0,TAU);ctx.stroke();
  ctx.strokeStyle=col;ctx.lineWidth=Math.max(1.6,s*.13);ctx.stroke();ctx.restore();
}
act.rope=function(ctx,T){
  const P=S.P,r=S.rope,L=S.lasso,col='rgba(150,240,255,.95)';
  if(r){
    const a=r.a;handPos(a.x,a.y,a.z);
    const slack=Math.max(0,r.L-Math.hypot(P.x-a.x,P.y-a.y,P.z-a.z));
    const e=rope(ctx,hand.x,hand.y,hand.z,a.x,a.y-1.2,a.z,slack*.8,r.a.prog>.7?'rgba(255,140,110,.95)':col);
    if(e)loop(ctx,e[0],e[1],Math.max(5,e[2]*.9),0,0,col);
  }
  if(L){
    const a=L.a,k=Math.min(1,L.t/C.flight);handPos(a.x,a.y,a.z);
    const tx=lerp(hand.x,a.x,k),ty=lerp(hand.y,a.y-1.2,k)+Math.sin(k*3.14)*2,tz=lerp(hand.z,a.z,k);
    const e=rope(ctx,hand.x,hand.y,hand.z,tx,ty,tz,3*(1-k),col);
    if(e)loop(ctx,e[0],e[1],Math.max(5,e[2]*1.3),T*8,1-k,col);
  }
};

/* ---------- ajan (arkadan görünüm) ---------- */
act.player=function(ctx,T,pose){
  const P=S.P,V=S.V,r=S.rope,L=S.lasso;
  if(!gfx.P(P.x,P.y,P.z))return;
  const px=pt.x,py=pt.y,s=pt.s*(gfx.portrait?1.55:1.15);
  let rot;
  const tgt=r?r.a:L?L.a:null;
  if(tgt){handPos(tgt.x,tgt.y,tgt.z);gfx.P(hand.x,hand.y,hand.z);rot=Math.atan2(pt.x-px,-(pt.y-py))}
  else rot=cl(V.x*.03,-.5,.5)+Math.sin(T*3)*.03;
  const run=pose==='ready'?Math.sin(T*2)*.06:0,kick=Math.sin(T*(r?5:11)),fall=!r&&!L;
  ctx.save();ctx.translate(px,py);ctx.rotate(rot+run);ctx.scale(s,s);ctx.lineCap=ctx.lineJoin='round';
  const fig=(c,e,oc)=>{
    ctx.strokeStyle=c;ctx.fillStyle=c;
    /* bacaklar */
    ctx.lineWidth=.34+e;ctx.beginPath();
    const kx=fall?kick*.5:kick*.25;
    ctx.moveTo(-.16,.1);ctx.lineTo(-.28-kx,.85);ctx.lineTo(-.2-kx*1.5,1.5);
    ctx.moveTo(.16,.1);ctx.lineTo(.3+kx,.8);ctx.lineTo(.22+kx*1.6,1.45);ctx.stroke();
    /* serbest kol */
    ctx.lineWidth=.3+e;ctx.beginPath();ctx.moveTo(-.28,-.95);ctx.lineTo(fall?-.9:-.75,fall?-1.6+kick*.3:-.4+kick*.1);ctx.lineTo(fall?-1.1:-.95,fall?-2.1:.1);ctx.stroke();
    /* kement tutan kol */
    ctx.beginPath();ctx.moveTo(.22,-1);ctx.lineTo(.12,-1.6);ctx.lineTo(0,-2.1);ctx.stroke();
    /* ceket gövdesi + etek */
    const fl=Math.sin(T*13)*.12+(fall?.25:0);
    ctx.beginPath();ctx.moveTo(-.46-e,-1.05);ctx.quadraticCurveTo(0,-1.3,.46+e,-1.05);ctx.lineTo(.52+e,.05);
    ctx.lineTo(.7+e+fl,.95);ctx.lineTo(.1,.7);ctx.lineTo(-.2,1.05+fl);ctx.lineTo(-.6-e-fl,.9);ctx.lineTo(-.5-e,.05);ctx.closePath();ctx.fill();
    ctx.lineWidth=.1+e;ctx.stroke();
    /* kafa + şapka */
    ctx.beginPath();ctx.arc(0,-1.45,.3+e*.5,0,TAU);ctx.fill();
    ctx.beginPath();ctx.ellipse(0,-1.66,.72+e*.6,.15+e*.3,0,0,TAU);ctx.fill();
    ctx.beginPath();ctx.moveTo(-.34,-1.7);ctx.quadraticCurveTo(0,-2.25,.34,-1.7);ctx.fill();
  };
  ctx.globalCompositeOperation='lighter';fig('rgba(60,200,255,.5)',.2);
  ctx.save();ctx.translate(.06,.02);fig('rgba(255,70,170,.35)',.12);ctx.restore();
  ctx.globalCompositeOperation='source-over';fig('#090b16',0);
  /* eşarp */
  ctx.strokeStyle='#ff3d8f';ctx.lineWidth=.2;ctx.beginPath();ctx.moveTo(-.1,-1.12);
  const w=Math.sin(T*16)*.2;ctx.bezierCurveTo(-.4,-.8,-.7+w,-.5,-1.1+w*2,-.2+w);ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=.05;ctx.beginPath();ctx.moveTo(-.28,-1.35);ctx.lineTo(-.28,.0);ctx.moveTo(.28,-1.2);ctx.lineTo(.3,-.1);ctx.stroke();
  ctx.restore();
};

/* ---------- parçacıklar ---------- */
fx.add=function(type,x,y,z,vx,vy,vz,life,size,col){fx.list.push({type,x,y,z,vx,vy,vz,life,max:life,size,col,rot:Math.random()*6.28,vr:(Math.random()-.5)*14})};
fx.burst=function(type,x,y,z,n,spd,life,size,col,up){
  for(let i=0;i<n;i++){const a=Math.random()*6.28,b=(Math.random()-.5)*2;fx.add(type,x,y,z,Math.cos(a)*spd*Math.random(),b*spd*.7+(up||0),Math.sin(a)*spd*Math.random(),life*(.5+Math.random()*.7),size*(.6+Math.random()*.8),col)}
};
fx.update=function(dt){
  const L=fx.list;let k=0;
  for(let i=0;i<L.length;i++){
    const p=L[i];p.life-=dt;if(p.life<=0)continue;
    if(p.type!=='ring'&&p.type!=='pop')p.vy-=(p.type==='glass'?26:14)*dt;
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.rot+=p.vr*dt;L[k++]=p;
  }
  L.length=k;
};
fx.draw=function(ctx){
  ctx.globalCompositeOperation='lighter';
  for(const p of fx.list){
    if(!gfx.P(p.x,p.y,p.z))continue;
    const a=p.life/p.max,s=pt.s;
    if(p.type==='spark'){
      const x=pt.x,y=pt.y;if(!gfx.P(p.x-p.vx*.04,p.y-p.vy*.04,p.z-p.vz*.04))continue;
      ctx.strokeStyle=gfx.rgba(p.col,a);ctx.lineWidth=Math.max(1,s*p.size);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(pt.x,pt.y);ctx.lineTo(x,y);ctx.stroke();
    }else if(p.type==='glass'){
      ctx.save();ctx.translate(pt.x,pt.y);ctx.rotate(p.rot);const q=Math.max(1.5,s*p.size);
      ctx.fillStyle=gfx.rgba(p.col,Math.min(1,a*1.6));ctx.beginPath();ctx.moveTo(0,-q);ctx.lineTo(q*.5,q*.6);ctx.lineTo(-q*.7,q*.3);ctx.fill();ctx.restore();
    }else if(p.type==='ring'){
      const r=s*p.size*(1-a)*3.2+2;ctx.strokeStyle=gfx.rgba(p.col,a*.9);ctx.lineWidth=Math.max(1.5,s*.18*a);ctx.beginPath();ctx.arc(pt.x,pt.y,r,0,TAU);ctx.stroke();
    }else{gfx.glowAt(gfx.spr.white,pt.x,pt.y,Math.max(2,s*p.size*a))}
  }
  ctx.globalCompositeOperation='source-over';
};

/* ---------- hız çizgileri ---------- */
const SL=[];for(let i=0;i<46;i++)SL.push({x:0,y:0,z:-999});
act.speedLines=function(ctx,spd){
  const cam=gfx.cam,P=S.P;if(!gfx.opt.fx)return;
  const k=cl((spd-20)/40,0,1);if(k<=.02)return;
  ctx.lineCap='round';
  for(const l of SL){
    if(l.z<cam.z+3){l.x=(Math.random()*2-1)*(C.halfW-1);l.y=P.y+(Math.random()-.55)*34;l.z=cam.z+40+Math.random()*90}
    const len=spd*.075*(.5+(l.x*7%1+1)%1);
    if(!gfx.P(l.x,l.y,l.z))continue;const x0=pt.x,y0=pt.y,s=pt.s;
    if(!gfx.P(l.x,l.y,l.z+len))continue;
    ctx.strokeStyle='rgba(190,215,255,'+(Math.min(.5,s*.012)*k).toFixed(3)+')';ctx.lineWidth=Math.max(.8,s*.05);ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(pt.x,pt.y);ctx.stroke();
  }
};
act.resetLines=()=>{for(const l of SL)l.z=-999;fx.list.length=0};
})();
