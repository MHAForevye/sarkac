/* SARKAÇ — sahne: gece gökyüzü, uzak kuleler, bina cepheleri, pencereler, neon, cadde ve trafik */
(function(){
'use strict';
const SK=window.SK,gfx=SK.gfx,C=SK.C,H_=SK.hash,sc=SK.scene={};
const HAZE=[84,38,108],BASE=[[16,21,40],[19,24,44],[14,19,34],[22,20,42],[17,25,46],[24,22,38]];
const WIN=[[255,196,120],[235,238,255],[90,220,255],[255,90,170],[130,255,200],[255,150,70]];
const NEON=[[70,225,255],[255,70,170],[255,170,70],[150,110,255],[110,255,170]];
const LANE_X=[-8.5,-5.1,-1.7,1.7,5.1,8.5],LANE_V=[-17,-14,-11,11,14,17];
const CARS=[[26,30,48],[44,22,30],[22,38,44],[40,40,52],[18,18,26]];
let bl=[[],[]],ids=[0,0],stars=[];
for(let i=0;i<110;i++)stars.push([Math.random(),Math.random(),Math.random()]);

function mk(side,z0){
  const id=ids[side]++,r=k=>H_(id,k,side+11),L=24+r(1)*34;
  return{id,z0,z1:z0+L,h:130+r(2)*120,ci:(r(3)*6)|0,dens:.2+r(4)*.32,cols:Math.floor((L-1.2)/3.2),
    sign:r(5)<.4?{y:66+r(6)*56,c:NEON[(r(7)*5)|0],h:4+r(8)*4,w:2+r(9)*2}:null,
    band:r(10)<.34?{y:30+r(11)*90,c:NEON[(r(12)*5)|0]}:null,beacon:r(13)<.5};
}
sc.reset=function(){bl=[[],[]];ids=[0,0]};
function ensure(){
  const cz=gfx.cam.z;
  for(let s=0;s<2;s++){
    const a=bl[s];
    if(!a.length)a.push(mk(s,cz-90));
    while(a[a.length-1].z1<cz+620)a.push(mk(s,a[a.length-1].z1));
    while(a.length>2&&a[0].z1<cz-70)a.shift();
  }
}
const pt=gfx.pt;
function fogT(dz){const t=Math.min(1,Math.max(0,(dz-35)/480));return t*t*(3-2*t)}

/* ---------- gökyüzü + uzak şehir ---------- */
function sky(ctx,W,H,T){
  const hy=gfx.horizonY(),g=ctx.createLinearGradient(0,Math.min(hy-H*.9,0),0,Math.max(hy+20,H*.25));
  g.addColorStop(0,'#02030a');g.addColorStop(.5,'#0a1030');g.addColorStop(.82,'#2b1650');g.addColorStop(1,'#7a2d70');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#fff';
  for(const s of stars){const y=s[1]*hy*.9;if(y>hy-8)continue;ctx.globalAlpha=.25+.55*Math.abs(Math.sin(T*.8+s[2]*40));ctx.fillRect(s[0]*W-(gfx.cam.x*.2)%W*0+0,y,1.4,1.4)}
  ctx.globalAlpha=1;
  const mx=W*.62-gfx.cam.x*3,my=hy-H*.3,mr=Math.min(W,H)*.075;
  ctx.globalCompositeOperation='lighter';gfx.glowAt(gfx.spr.violet,mx,my,mr*5);gfx.glowAt(gfx.spr.white,mx,my,mr*2.6);ctx.globalCompositeOperation='source-over';
  ctx.fillStyle='#e9e4ff';ctx.beginPath();ctx.arc(mx,my,mr,0,6.283);ctx.fill();
  ctx.fillStyle='rgba(120,110,170,.35)';ctx.beginPath();ctx.arc(mx-mr*.3,my-mr*.2,mr*.28,0,6.283);ctx.arc(mx+mr*.35,my+mr*.3,mr*.2,0,6.283);ctx.fill();
}
function farTowers(ctx,T){
  const cam=gfx.cam,step=64,k0=Math.ceil((cam.z+560)/step);
  for(let k=k0+9;k>=k0;k--){
    const z=k*step,r=a=>H_(k,a,77),zc=z-cam.z,x=(r(1)-.5)*150,w=16+r(2)*30,h=150+r(3)*260,f=fogT(zc-60)*.96+.04;
    const col=gfx.mix([22,22,46],HAZE,f);
    if(!gfx.P(x-w/2,0,z))continue;const ax=pt.x,ay=pt.y,s=pt.s;
    const wp=w*s,hp=h*s;
    ctx.fillStyle=gfx.rgb(col);ctx.fillRect(ax,ay-hp,wp,hp);
    ctx.fillStyle=gfx.rgba(WIN[(r(4)*3)|0],.5*(1-f));
    for(let i=0;i<14;i++){ctx.fillRect(ax+r(10+i)*wp*.85,ay-r(30+i)*hp*.9,Math.max(1,s*1.2),Math.max(1,s*1.5))}
    if(r(5)<.5){ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,60,80,'+(.5+.5*Math.sin(T*3+k)).toFixed(2)+')';ctx.fillRect(ax+wp/2-1,ay-hp-2,2.5,2.5);ctx.globalCompositeOperation='source-over'}
  }
}
/* ---------- cadde + trafik ---------- */
function street(ctx,W,H,T){
  const cam=gfx.cam,hw=C.halfW,z0=cam.z-30,z1=cam.z+900,hy=gfx.horizonY();
  const g=ctx.createLinearGradient(0,hy,0,H);g.addColorStop(0,'#46225f');g.addColorStop(.18,'#1a1634');g.addColorStop(1,'#08090f');
  ctx.fillStyle=g;ctx.beginPath();gfx.quad(ctx,-hw,0,z0,hw,0,z0,hw,0,z1,-hw,0,z1);ctx.fill();
  ctx.fillStyle='rgba(60,62,96,.55)';ctx.beginPath();
  gfx.quad(ctx,-hw,0,z0,-10.2,0,z0,-10.2,0,z1,-hw,0,z1);gfx.quad(ctx,10.2,0,z0,hw,0,z0,hw,0,z1,10.2,0,z1);ctx.fill();
  const zs=Math.max(z0,cam.z+30),a=Math.ceil(zs/6)*6,p=new Path2D(),y2=new Path2D();
  for(let z=a;z<cam.z+520;z+=6)for(const x of[-6.8,-3.4,3.4,6.8])gfx.quad(p,x-.12,0,z,x+.12,0,z,x+.12,0,z+3,x-.12,0,z+3);
  for(let z=Math.ceil((cam.z+30)/140)*140;z<cam.z+700;z+=140)for(let j=0;j<13;j++){const x=-9.6+j*1.6;gfx.quad(p,x,0,z,x+.8,0,z,x+.8,0,z+4,x,0,z+4)}
  ctx.fillStyle='rgba(210,205,190,.5)';ctx.fill(p);
  gfx.quad(y2,-.35,0,z0,-.15,0,z0,-.15,0,z1,-.35,0,z1);gfx.quad(y2,.15,0,z0,.35,0,z0,.35,0,z1,.15,0,z1);
  ctx.fillStyle='rgba(255,190,70,.55)';ctx.fill(y2);
  /* arabalar: durumsuz, her şerit için zamandan hesaplanır */
  const body=CARS.map(()=>new Path2D()),lights=[];
  for(let l=0;l<6;l++){
    const v=LANE_V[l],spc=21+H_(l,0,5)*16,zA=cam.z+55,zB=cam.z+470;
    for(let i=Math.ceil((zA-v*T)/spc);i<=Math.floor((zB-v*T)/spc);i++){
      const r=k=>H_(l,i,k),z=i*spc+v*T+(r(1)-.5)*spc*.5;if(r(2)<.12)continue;
      const x=LANE_X[l]+(r(3)-.5)*.6,len=4.4+r(4)*1.2,toward=v<0;
      gfx.quad(body[(r(5)*5)|0],x-.95,1.5,z,x+.95,1.5,z,x+.95,1.5,z+len,x-.95,1.5,z+len);
      lights.push(x,z,toward,r(6));
    }
  }
  CARS.forEach((c,i)=>{ctx.fillStyle=gfx.rgb(c);ctx.fill(body[i])});
  ctx.globalCompositeOperation='lighter';
  const sp=gfx.spr;
  for(let i=0;i<lights.length;i+=4){
    const x=lights[i],z=lights[i+1],tw=lights[i+2];
    const zz=tw?z:z+4.4;if(!gfx.P(x,1,zz))continue;
    const r=Math.max(2,pt.s*(tw?1.5:1.1)),s=tw?sp.white:sp.red,px=pt.x,py=pt.y,dx=pt.s*.65;
    gfx.glowAt(s,px-dx,py,r);gfx.glowAt(s,px+dx,py,r);
  }
  for(let z=Math.ceil((cam.z+40)/20)*20;z<cam.z+450;z+=20)for(const x of[-10.7,10.7]){if(gfx.P(x,6.5,z))gfx.glowAt(sp.amber,pt.x,pt.y,Math.max(3,pt.s*4.5))}
  ctx.globalCompositeOperation='source-over';
}
/* ---------- bina cepheleri ---------- */
const WP=[];for(let i=0;i<18;i++)WP.push(null);
function walls(ctx,T){
  const cam=gfx.cam,hw=C.halfW,paths=WP.map(()=>new Path2D()),AL=[.62,.5,.3];
  const neon=[],signs=[];
  for(let s=0;s<2;s++){
    const x=s?hw:-hw;
    for(const b of bl[s]){
      if(b.z1<cam.z-4||b.z0>cam.z+560)continue;
      const dzm=Math.min(Math.max(b.z0,cam.z)+20,b.z1)-cam.z,f=fogT(Math.max(0,dzm));
      ctx.fillStyle=gfx.rgb(gfx.mix(BASE[b.ci],HAZE,f*.92));
      ctx.beginPath();gfx.wallRect(ctx,x,b.z0,b.z1,-4,b.h);ctx.fill();
      const dn=Math.max(b.z0-cam.z,4),df=Math.min(b.z1-cam.z,320);
      if(df<=4)continue;
      const lod=dn>230?3:dn>130?2:dn>70?1:0,rs=[1,2,3,4][lod],cs=lod>=2?2:1;
      const yr=gfx.yRange(df,30),r0=Math.max(0,Math.floor(yr[0]/4)),r1=Math.min(Math.floor((b.h-3)/4),Math.ceil(yr[1]/4));
      const bk=f<.25?0:f<.55?1:2;
      for(let r=r0-(r0%rs);r<=r1;r+=rs){
        const y0=r*4+1;
        for(let i=0;i<b.cols;i+=cs){
          const hh=H_(b.id,i,r+s*200);if(hh>b.dens*(dn<55?.45:1))continue;
          const zc=b.z0+.6+(i+.5)*3.2,ci=(H_(b.id,r,i+s*50)*6)|0,fl=H_(i,r,b.id)<.05?((T*3+hh*20|0)&1):0;
          gfx.wallRect(paths[bk*6+(fl?(ci+2)%6:ci)],x,zc-.95*cs,zc+.95*cs,y0,y0+(lod?2.3*Math.min(rs,2):2.3));
        }
      }
      if(b.band)neon.push(x,b);
      if(b.sign)signs.push(s,b);
    }
  }
  for(let k=0;k<18;k++){const c=WIN[k%6];ctx.fillStyle=gfx.rgba(c,AL[(k/6)|0]);ctx.fill(paths[k])}
  /* neon şerit + tabela + sinyal ışığı: parlayan katman */
  ctx.globalCompositeOperation='lighter';
  for(let i=0;i<neon.length;i+=2){
    const x=neon[i],b=neon[i+1],dz=Math.max(b.z0-cam.z,10),f=1-fogT(dz)*.85;
    ctx.fillStyle=gfx.rgba(b.band.c,.55*f);ctx.beginPath();gfx.wallRect(ctx,x,b.z0+.8,b.z1-.8,b.band.y,b.band.y+.45);ctx.fill();
  }
  for(let i=0;i<signs.length;i+=2){
    const s=signs[i],b=signs[i+1],x=s?hw:-hw,d=s?-1:1,zc=(b.z0+b.z1)/2,sg=b.sign,f=1-fogT(zc-cam.z)*.85;
    if(zc-cam.z<3)continue;
    ctx.fillStyle=gfx.rgba(sg.c,.8*f);ctx.beginPath();
    gfx.quad(ctx,x,sg.y,zc,x+d*sg.w,sg.y,zc,x+d*sg.w,sg.y+sg.h,zc,x,sg.y+sg.h,zc);ctx.fill();
    if(gfx.P(x+d*sg.w/2,sg.y+sg.h/2,zc)){const c=sg.c,sp=gfx.spr;gfx.glowAt(c===NEON[0]?sp.cyan:c===NEON[1]?sp.pink:c===NEON[2]?sp.amber:c===NEON[3]?sp.violet:sp.green,pt.x,pt.y,Math.max(6,pt.s*sg.h*1.4)*f)}
  }
  for(let s=0;s<2;s++)for(const b of bl[s]){
    if(!b.beacon||b.z0<cam.z+20||b.z0>cam.z+420)continue;
    if(gfx.P(s?hw:-hw,b.h+.5,(b.z0+b.z1)/2))gfx.glowAt(gfx.spr.red,pt.x,pt.y,Math.max(4,pt.s*3)*(.35+.65*Math.max(0,Math.sin(T*3+b.id))))
  }
  ctx.globalCompositeOperation='source-over';
  /* çatı kenarı parıltısı + bina araları */
  ctx.lineWidth=1;ctx.strokeStyle='rgba(150,130,255,.22)';ctx.beginPath();
  for(let s=0;s<2;s++)for(const b of bl[s]){
    if(b.z1<cam.z+2||b.z0>cam.z+500)continue;
    const x=s?hw:-hw,za=Math.max(b.z0,cam.z+1);
    if(gfx.P(x,b.h,za)){ctx.moveTo(pt.x,pt.y);if(gfx.P(x,b.h,b.z1))ctx.lineTo(pt.x,pt.y)}
    if(gfx.P(x,b.h,b.z0)){ctx.moveTo(pt.x,pt.y);if(gfx.P(x,-4,b.z0))ctx.lineTo(pt.x,pt.y)}
  }
  ctx.stroke();
}
sc.draw=function(ctx,T){
  const W=gfx.W,H=gfx.H;ensure();
  sky(ctx,W,H,T);farTowers(ctx,T);street(ctx,W,H,T);walls(ctx,T);
  /* ufuk sisi */
  const hy=gfx.horizonY(),g=ctx.createLinearGradient(0,hy-H*.28,0,hy+H*.22);
  g.addColorStop(0,'rgba(150,60,150,0)');g.addColorStop(.5,'rgba(190,70,150,.34)');g.addColorStop(1,'rgba(90,40,120,0)');
  ctx.fillStyle=g;ctx.fillRect(0,hy-H*.28,W,H*.5);
};
})();
