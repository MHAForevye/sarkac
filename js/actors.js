/* SARKAÇ — oyuncular: pencereler (çapa), kıvılcım jetonları, kement, ajan, parçacıklar, hız çizgileri */
(function(){
'use strict';
const SK=window.SK,gfx=SK.gfx,S=SK.S,C=SK.C,pt=gfx.pt,act=SK.act={},fx=SK.fx={list:[]};
const TAU=6.2832,lerp=SK.lerp;
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const WHT=[232,240,255],AMB=[255,190,90],RED=[255,70,60];

/* ---------- pencereler ---------- */
act.anchors=function(ctx,T){
  const cam=gfx.cam,tg=[null,SK.pick(-1),SK.pick(1)];
  for(const a of S.anchors){
    const dz=a.z-cam.z;if(dz<3||dz>430)continue;
    const w=1.5,h=1.9,sh=a.st===1?a.prog*a.prog*.5:0,jx=sh?(Math.random()-.5)*sh:0,jy=sh?(Math.random()-.5)*sh:0;
    const x=a.x,d=a.side<0?1:-1,f=1-Math.min(1,dz/430)*.7;
    /* yığındaki pencereler: yangın merdiveni platformu + basamak (tırmanış hattı) */
    if(a.stk&&dz<260){
      const xo=x+d*1.6,fy=a.y-h-.45;ctx.fillStyle='rgba(8,10,16,.92)';ctx.beginPath();
      gfx.quad(ctx,x,fy,a.z-w-.3,xo,fy,a.z-w-.3,xo,fy,a.z+w+.3,x,fy,a.z+w+.3);ctx.fill();
      ctx.fillStyle='rgba(8,10,16,.4)';ctx.beginPath();gfx.wallRect(ctx,xo,a.z-w-.3,a.z+w+.3,fy,fy+1.1);ctx.fill();
      if(a.k>0&&gfx.P(xo,fy,a.z+(a.k&1?w:-w))){const ax=pt.x,ay=pt.y;if(gfx.P(xo,fy-C.stkDy+h*2+.1,a.z+(a.k&1?-w:w))){ctx.strokeStyle='rgba(8,10,16,.9)';ctx.lineWidth=Math.max(1.5,pt.s*.12);ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(pt.x,pt.y);ctx.stroke()}}
    }
    ctx.beginPath();gfx.wallRect(ctx,x,a.z-w-.25,a.z+w+.25,a.y-h-.25,a.y+h+.25);ctx.fillStyle='#05060c';ctx.fill();
    /* taş söve: lento + denizlik */
    ctx.fillStyle='rgba(150,150,166,'+(.75*f).toFixed(2)+')';ctx.beginPath();
    gfx.wallRect(ctx,x,a.z-w-.55,a.z+w+.55,a.y+h+.25,a.y+h+.8);gfx.wallRect(ctx,x,a.z-w-.55,a.z+w+.55,a.y-h-.6,a.y-h-.25);ctx.fill();
    let col;
    if(a.st===3)col=[6,6,12];else if(a.st===2)col=[40,52,70];
    else if(a.st===1)col=[255,lerp(236,60,a.prog),lerp(190,40,a.prog)];
    else col=a.weak?[255,110,70]:[214,234,255];
    ctx.beginPath();gfx.wallRect(ctx,x,a.z-w+jx*.5,a.z+w+jx*.5,a.y-h+jy*.5,a.y+h+jy*.5);ctx.fillStyle=gfx.rgba(col,a.st===3?1:.92*f);ctx.fill();
    if(a.st!==3){ctx.strokeStyle='rgba(8,10,20,.55)';ctx.lineWidth=1.4;ctx.beginPath();if(gfx.P(x,a.y,a.z-w)){ctx.moveTo(pt.x,pt.y);if(gfx.P(x,a.y,a.z+w))ctx.lineTo(pt.x,pt.y)}ctx.stroke()}  /* orta çıta */
    /* kanat (açık pencere kanadı) */
    ctx.beginPath();
    gfx.quad(ctx,x,a.y-h,a.z-w-.25,x+d*1.5,a.y-h,a.z-w-1.1,x+d*1.5,a.y+h,a.z-w-1.1,x,a.y+h,a.z-w-.25);ctx.fillStyle='rgba(30,34,46,.96)';ctx.fill();
    if(a.st===3)continue;
    if(!gfx.P(x,a.y,a.z))continue;
    const px=pt.x,py=pt.y,s=pt.s,R=Math.max(9,s*2.7);
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=Math.max(0,.2*(1-dz/300));
    gfx.glowAt(a.st===1?gfx.spr.amber:a.weak?gfx.spr.red:gfx.spr.cool,px,py,R*.8);
    ctx.globalAlpha=1;
    if(a.st===0&&tg[a.side>0?2:1]===a){
      const k=1+.12*Math.sin(T*9),cm=a.stk&&S.rope&&S.rope.a.stk===a.stk;
      ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=Math.max(2,R*.1);
      ctx.beginPath();ctx.arc(px,py,R*1.15*k,0,TAU);ctx.stroke();
      ctx.strokeStyle=a.weak?'rgba(255,110,70,.9)':cm?'rgba(255,196,110,.95)':'rgba(205,226,255,.9)';ctx.lineWidth=Math.max(1.4,R*.05);ctx.beginPath();ctx.arc(px,py,R*1.5*k,0,TAU);ctx.stroke();
    }
    if(a.st===1){
      const p=a.prog,c=p<.5?gfx.mix(WHT,AMB,p*2):gfx.mix(AMB,RED,(p-.5)*2);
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
    const r=Math.min(12,Math.max(3,pt.s*.62));gfx.glowAt(gfx.spr.amber,pt.x,pt.y,r*1.5);
    ctx.fillStyle='rgba(255,236,170,.95)';ctx.beginPath();ctx.moveTo(pt.x,pt.y-r);ctx.lineTo(pt.x+r*.62,pt.y);ctx.lineTo(pt.x,pt.y+r);ctx.lineTo(pt.x-r*.62,pt.y);ctx.fill();
  }
  ctx.globalCompositeOperation='source-over';
};

/* ---------- kement ---------- */
let hand={x:0,y:0,z:0};
function handPos(tx,ty,tz){
  const P=S.P;let dx=tx-P.x,dy=ty-P.y,dz=tz-P.z;const d=Math.hypot(dx,dy,dz)||1;
  const hd=2.1*(gfx.portrait?1.55:1.15);hand.x=P.x+dx/d*hd;hand.y=P.y+dy/d*hd;hand.z=P.z+dz/d*hd;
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
  const P=S.P,r=S.rope,L=S.lasso,col='rgba(246,232,200,.96)';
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

/* ---------- ajan (arkadan görünüm): palto, şapka, atkı, kement kangalı; sallanırken bacaklar geride kalır ---------- */
const trail=[],sa=[0,0,0,0,0];let lg=0;
act.player=function(ctx,T,pose){
  const P=S.P,V=S.V,r=S.rope,L=S.lasso;
  if(!gfx.P(P.x,P.y,P.z))return;
  const px=pt.x,py=pt.y,sc=gfx.portrait?1.55:1.15,s=pt.s*sc,spd=Math.hypot(V.x,V.y,V.z);
  /* iz: hızlıyken ve fırlatmadan sonra arkada ince ışık şeridi */
  if(S.mode==='play'){trail.push(P.x,P.y,P.z);if(trail.length>42)trail.splice(0,3)}
  const tk=cl((spd-26)/24,0,1)*.4+S.flyT*.5;
  if(tk>.03&&trail.length>6){
    ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
    for(let i=3;i<trail.length;i+=3){
      if(!gfx.P(trail[i-3],trail[i-2],trail[i-1]))continue;const x0=pt.x,y0=pt.y;if(!gfx.P(trail[i],trail[i+1],trail[i+2]))continue;
      const q=i/trail.length;ctx.strokeStyle='rgba(255,236,200,'+(q*q*tk).toFixed(3)+')';ctx.lineWidth=Math.max(1,pt.s*.45*q);ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(pt.x,pt.y);ctx.stroke();
    }
    ctx.globalCompositeOperation='source-over';gfx.P(P.x,P.y,P.z);
  }
  let rot;const tgt=r?r.a:L?L.a:null;
  if(tgt){handPos(tgt.x,tgt.y,tgt.z);gfx.P(hand.x,hand.y,hand.z);rot=Math.atan2(pt.x-px,-(pt.y-py))}
  else rot=cl(V.x*.03,-.5,.5)+Math.sin(T*3)*.03;
  const fall=!r&&!L&&!S.grounded,climb=r&&r.a.stk&&r.age<.5,kick=Math.sin(T*(climb?14:r?5:11));
  const crouched=pose==='crouch'||S.crouch;
  const run=pose==='ready'?Math.sin(T*2)*.02:pose==='run'?-.035:0;
  /* bacak gecikmesi + atkı kuyruğu (yerel uzayda rüzgâr yönü) */
  lg+=(cl(-(V.x*Math.cos(rot)+V.y*Math.sin(rot))*.016,-.55,.55)-lg)*.14;
  const vx=V.x,vy=-V.y,c=Math.cos(-rot-run),n=Math.sin(-rot-run),wx=-(vx*c-vy*n),wy=-(vx*n+vy*c),wa=Math.atan2(wy+.6,wx+.01);
  for(let i=0;i<5;i++)sa[i]+=(wa+Math.sin(T*(11+i*2)+i)*.25*(.3+Math.min(1,spd/30))-sa[i])*(.32/(i*.6+1));
  ctx.save();ctx.translate(px,py);ctx.rotate(rot+run);ctx.scale(s,s);if(crouched)ctx.scale(1,.66);ctx.lineCap=ctx.lineJoin='round';
  /* okunurluk için yumuşak koyu hale */
  const hg=ctx.createRadialGradient(0,-.6,.2,0,-.6,2.4);hg.addColorStop(0,'rgba(2,3,8,.42)');hg.addColorStop(1,'rgba(2,3,8,0)');ctx.fillStyle=hg;ctx.fillRect(-3,-3.2,6,6.4);
  const fig=(col,e)=>{
    ctx.strokeStyle=col;ctx.fillStyle=col;
    /* bacaklar: uyluk-diz-bilek, bot */
    ctx.lineWidth=.36+e;ctx.beginPath();
    const kx=crouched?0:fall?kick*.5:climb?kick*.4:kick*.2;
    ctx.moveTo(-.17,.1);ctx.lineTo(-.26-kx+lg*.5,.82);ctx.lineTo(-.2-kx*1.4+lg,1.5);
    ctx.moveTo(.17,.1);ctx.lineTo(.28+kx+lg*.5,.8);ctx.lineTo(.2+kx*1.5+lg,1.46);ctx.stroke();
    ctx.lineWidth=.3+e;ctx.beginPath();ctx.moveTo(-.2-kx*1.4+lg,1.5);ctx.lineTo(-.34-kx*1.4+lg,1.66);ctx.moveTo(.2+kx*1.5+lg,1.46);ctx.lineTo(.36+kx*1.5+lg,1.62);ctx.stroke();
    /* serbest kol */
    ctx.lineWidth=.3+e;ctx.beginPath();ctx.moveTo(-.34,-.98);
    if(fall){ctx.lineTo(-.9,-1.55+kick*.3);ctx.lineTo(-1.05,-2.05)}else if(climb){ctx.lineTo(-.8,-.7+kick*.15);ctx.lineTo(-1,-.2)}else{ctx.lineTo(-.72+lg*.4,-.42+kick*.08);ctx.lineTo(-.86+lg*.7,.12)}
    ctx.stroke();
    /* kement tutan kol */
    ctx.beginPath();ctx.moveTo(.3,-1);ctx.lineTo(.16,-1.6);ctx.lineTo(.02,-2.08);ctx.stroke();
    /* palto: omuz, gövde, kuyruklar */
    const fl=Math.sin(T*13)*.1+(fall?.28:0)+Math.min(.3,spd*.006);
    ctx.beginPath();ctx.moveTo(-.5-e,-1.02);ctx.quadraticCurveTo(0,-1.32,.5+e,-1.02);ctx.lineTo(.54+e,.05);
    ctx.lineTo(.74+e+fl+lg*.4,1.0);ctx.lineTo(.12,.72);ctx.lineTo(-.2,1.08+fl);ctx.lineTo(-.64-e-fl+lg*.4,.94);ctx.lineTo(-.52-e,.05);ctx.closePath();ctx.fill();
    ctx.lineWidth=.1+e;ctx.stroke();
    /* kafa + fötr şapka */
    ctx.beginPath();ctx.arc(0,-1.46,.29+e*.5,0,TAU);ctx.fill();
    ctx.beginPath();ctx.ellipse(0,-1.67,.72+e*.6,.15+e*.3,0,0,TAU);ctx.fill();
    ctx.beginPath();ctx.moveTo(-.36,-1.72);ctx.quadraticCurveTo(-.3,-2.2,0,-2.22);ctx.quadraticCurveTo(.3,-2.2,.36,-1.72);ctx.fill();
  };
  /* sıcak pencere ışığı kenar parlaması (altta), asıl siluet, soğuk ay ışığı kenarı (üstte) */
  ctx.globalCompositeOperation='lighter';ctx.save();ctx.translate(.05,.05);fig('rgba(255,170,90,.28)',.1);ctx.restore();ctx.globalCompositeOperation='source-over';
  fig('#0c101b',0);
  ctx.strokeStyle='rgba(200,215,240,.4)';ctx.lineWidth=.05;ctx.beginPath();ctx.moveTo(-.5,-1.02);ctx.quadraticCurveTo(0,-1.32,.5,-1.02);ctx.moveTo(-.36,-1.74);ctx.quadraticCurveTo(-.3,-2.2,0,-2.22);ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.14)';ctx.lineWidth=.04;ctx.beginPath();ctx.moveTo(0,-1.0);ctx.lineTo(.02,.55);ctx.moveTo(-.28,-.2);ctx.lineTo(.28,-.2);ctx.stroke();   /* sırt dikişi + kemer */
  /* şapka bandı, eldiven, kement kangalı */
  ctx.strokeStyle='#7a2a22';ctx.lineWidth=.1;ctx.beginPath();ctx.ellipse(0,-1.74,.36,.07,0,.15*TAU,.85*TAU);ctx.stroke();
  ctx.fillStyle='#3a2c24';ctx.beginPath();ctx.arc(.02,-2.1,.15,0,TAU);ctx.fill();
  ctx.strokeStyle='#d8c8a0';ctx.lineWidth=.055;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(.46,.1,.16+i*.02,.2,0,0,TAU);ctx.stroke()}
  /* atkı (kırmızı) + rüzgârda savrulan kuyruk */
  ctx.strokeStyle='#b5392d';ctx.lineWidth=.2;ctx.beginPath();ctx.moveTo(-.3,-1.2);ctx.quadraticCurveTo(0,-1.06,.3,-1.2);ctx.stroke();
  let sx=-.12,sy=-1.14;ctx.lineWidth=.19;ctx.beginPath();ctx.moveTo(sx,sy);
  for(let i=0;i<5;i++){sx+=Math.cos(sa[i])*.27;sy+=Math.sin(sa[i])*.27;ctx.lineWidth=.19-i*.025;ctx.lineTo(sx,sy)}
  ctx.stroke();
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
    if(p.type==='dust'){p.vy+=3*dt;p.vx*=1-1.8*dt;p.vz*=1-1.8*dt}else if(p.type!=='ring'&&p.type!=='pop')p.vy-=(p.type==='glass'?26:14)*dt;
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.rot+=p.vr*dt;L[k++]=p;
  }
  L.length=k;
};
fx.draw=function(ctx){
  ctx.globalCompositeOperation='lighter';
  for(const p of fx.list){
    if(!gfx.P(p.x,p.y,p.z))continue;
    const a=p.life/p.max,s=pt.s;
    if(p.type==='dust'){ctx.globalCompositeOperation='source-over';ctx.globalAlpha=a*.5;gfx.glowAt(gfx.spr.dust,pt.x,pt.y,Math.max(3,s*p.size*(1.6-a*.6)));ctx.globalAlpha=1;ctx.globalCompositeOperation='lighter'}
    else if(p.type==='spark'){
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
const SL=[];for(let i=0;i<28;i++)SL.push({x:0,y:0,z:-999});
act.speedLines=function(ctx,spd){
  const cam=gfx.cam,P=S.P;if(!gfx.opt.fx)return;
  const k=cl((spd-20)/40,0,1);if(k<=.02)return;
  ctx.lineCap='round';
  for(const l of SL){
    if(l.z<cam.z+3){l.x=(Math.random()*2-1)*(C.halfW-1);l.y=P.y+(Math.random()-.55)*34;l.z=cam.z+40+Math.random()*90}
    const len=spd*.075*(.5+(l.x*7%1+1)%1);
    if(!gfx.P(l.x,l.y,l.z))continue;const x0=pt.x,y0=pt.y,s=pt.s;
    if(!gfx.P(l.x,l.y,l.z+len))continue;
    ctx.strokeStyle='rgba(177,196,215,'+(Math.min(.22,s*.006)*k).toFixed(3)+')';ctx.lineWidth=Math.max(.8,s*.05);ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(pt.x,pt.y);ctx.stroke();
  }
};
act.resetLines=()=>{for(const l of SL)l.z=-999;fx.list.length=0;trail.length=0};
})();
