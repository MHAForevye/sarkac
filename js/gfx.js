/* SARKAÇ — grafik altyapısı: tuval, kamera, perspektif izdüşüm, ışık sprite'ları */
(function(){
'use strict';
const SK=window.SK,gfx=SK.gfx={};
const NEAR=.6;
let cv,ctx,W=1,H=1,DPR=1,cp=1,sp=0,F=500,CX=0,CY=0;
const cam=gfx.cam={x:0,y:100,z:-20,pitch:.18,fov:1.2,roll:0,dist:17,up:8.5};
const pt=gfx.pt={x:0,y:0,s:0,z:0};
gfx.opt={bloom:false,fx:true,quality:1};

gfx.init=function(canvas){
  cv=canvas;ctx=gfx.ctx=cv.getContext('2d',{alpha:false});
  gfx.resize();addEventListener('resize',gfx.resize);
  mkSprites();mkGrain();
};
gfx.resize=function(){
  const q=gfx.opt.quality;
  W=innerWidth;H=innerHeight;
  DPR=Math.min(devicePixelRatio||1,q>=1?2:1.25);
  if(W*H*DPR*DPR>2600000)DPR=Math.max(1,Math.sqrt(2600000/(W*H)));
  cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
  gfx.W=W;gfx.H=H;gfx.DPR=DPR;gfx.portrait=H>W*1.1;
  cam.dist=gfx.portrait?14:18;
  bw=Math.max(64,Math.round(W/7));bh=Math.max(64,Math.round(H/7));
  bloomCv.width=bw;bloomCv.height=bh;
  mkVignette();
};
/* kamerayı hazırla (her karede çağrılır) */
gfx.prep=function(){
  cp=Math.cos(cam.pitch);sp=Math.sin(cam.pitch);
  const hv=cam.fov/2,m=Math.min(H/2/Math.tan(hv),(W/2)/Math.tan(hv*1.18));
  F=gfx.portrait?Math.min(m*1.0,(W/2)/Math.tan(.74)):m;
  CX=W/2;CY=H*(gfx.portrait?.54:.58);
  gfx.F=F;gfx.CX=CX;gfx.CY=CY;gfx.cp=cp;gfx.sp=sp;
};
gfx.P=function(X,Y,Z){
  const dx=X-cam.x,dy=Y-cam.y,dz=Z-cam.z,zc=-dy*sp+dz*cp;
  if(zc<NEAR)return false;
  const s=F/zc;pt.s=s;pt.z=zc;pt.x=CX+dx*s;pt.y=CY-(dy*cp+dz*sp)*s;return true;
};
/* ekrandan dünyaya: verilen yükseklikteki (Y) düzlemde, ekran dikey ofseti için uzaklık */
const tx=new Float64Array(32),ty=new Float64Array(32),tz=new Float64Array(32),ox=new Float64Array(32),oy=new Float64Array(32),oz=new Float64Array(32);
/* çokgen ekle: a=[x,y,z,...] dünya koordinatı; hedef=ctx veya Path2D. Yakın düzlemde keser. */
gfx.poly=function(t,a,n){
  let allIn=true;
  for(let i=0;i<n;i++){const dx=a[i*3]-cam.x,dy=a[i*3+1]-cam.y,dz=a[i*3+2]-cam.z;tx[i]=dx;ty[i]=dy*cp+dz*sp;const z=-dy*sp+dz*cp;tz[i]=z;if(z<NEAR)allIn=false}
  let X=tx,Y=ty,Z=tz;
  if(!allIn){
    let m=0;
    for(let i=0;i<n;i++){
      const j=(i+1)%n,zi=tz[i],zj=tz[j],a1=zi>=NEAR,a2=zj>=NEAR;
      if(a1){ox[m]=tx[i];oy[m]=ty[i];oz[m]=zi;m++}
      if(a1!==a2){const k=(NEAR-zi)/(zj-zi);ox[m]=tx[i]+(tx[j]-tx[i])*k;oy[m]=ty[i]+(ty[j]-ty[i])*k;oz[m]=NEAR;m++}
    }
    if(m<3)return false;X=ox;Y=oy;Z=oz;n=m;
  }
  t.moveTo(CX+X[0]*F/Z[0],CY-Y[0]*F/Z[0]);
  for(let i=1;i<n;i++)t.lineTo(CX+X[i]*F/Z[i],CY-Y[i]*F/Z[i]);
  t.closePath();return true;
};
const qa=new Float64Array(12);
gfx.quad=function(t,x0,y0,z0,x1,y1,z1,x2,y2,z2,x3,y3,z3){
  qa[0]=x0;qa[1]=y0;qa[2]=z0;qa[3]=x1;qa[4]=y1;qa[5]=z1;qa[6]=x2;qa[7]=y2;qa[8]=z2;qa[9]=x3;qa[10]=y3;qa[11]=z3;
  return gfx.poly(t,qa,4);
};
/* yan duvar (x sabit) üzerinde dikdörtgen: z0..z1, y0..y1 */
gfx.wallRect=(t,x,z0,z1,y0,y1)=>gfx.quad(t,x,y0,z0,x,y1,z0,x,y1,z1,x,y0,z1);
/* ekran uzayı için dünya→ekran dönüşümü başarısızsa false */
gfx.horizonY=()=>CY-(Math.tan(cam.pitch))*F;   /* sonsuzdaki ufuk çizgisi */

/* ---------- renk yardımcıları ---------- */
gfx.mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
gfx.rgb=c=>'rgb('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+')';
gfx.rgba=(c,a)=>'rgba('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+','+a.toFixed(3)+')';

/* ---------- ışık sprite'ları (önceden çizilmiş parlama dokuları) ---------- */
const spr=gfx.spr={};
function glow(rgb,sz){
  const k=document.createElement('canvas');k.width=k.height=sz;const x=k.getContext('2d'),r=sz/2;
  const g=x.createRadialGradient(r,r,0,r,r,r);
  g.addColorStop(0,'rgba('+rgb+',1)');g.addColorStop(.18,'rgba('+rgb+',.65)');g.addColorStop(.5,'rgba('+rgb+',.16)');g.addColorStop(1,'rgba('+rgb+',0)');
  x.fillStyle=g;x.fillRect(0,0,sz,sz);return k;
}
function mkSprites(){
  spr.white=glow('255,244,225',64);spr.red=glow('255,52,60',64);spr.amber=glow('255,170,70',64);
  spr.cool=glow('200,225,255',64);spr.cyan=spr.pink=spr.green=spr.violet=spr.cool;
  { /* tuğla tozu */ const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(150,130,112,.9)');q.addColorStop(.6,'rgba(110,98,90,.35)');q.addColorStop(1,'rgba(90,84,80,0)');x.fillStyle=q;x.fillRect(0,0,64,64);spr.dust=k }
}
/* parıltıyı (x,y) merkezli r yarıçapıyla çiz — çağıran 'lighter' kipini ayarlar */
gfx.glowAt=(s,x,y,r)=>ctx.drawImage(s,x-r,y-r,r*2,r*2);

/* ---------- vinyet, tane, parlama ---------- */
let vig,grain,bw=64,bh=64;const bloomCv=document.createElement('canvas'),bctx=bloomCv.getContext('2d');
function mkVignette(){
  vig=document.createElement('canvas');vig.width=Math.ceil(W/2);vig.height=Math.ceil(H/2);
  const x=vig.getContext('2d'),w=vig.width,h=vig.height,g=x.createRadialGradient(w/2,h*.46,Math.min(w,h)*.3,w/2,h*.5,Math.hypot(w,h)*.62);
  g.addColorStop(0,'rgba(2,3,10,0)');g.addColorStop(1,'rgba(2,3,10,.78)');x.fillStyle=g;x.fillRect(0,0,w,h);
}
function mkGrain(){
  const k=document.createElement('canvas');k.width=k.height=96;const x=k.getContext('2d'),d=x.createImageData(96,96);
  for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}
  x.putImageData(d,0,0);grain=ctx.createPattern(k,'repeat');
}
gfx.post=function(flash,flashRGB,t){
  ctx.setTransform(DPR,0,0,DPR,0,0);
  if(gfx.opt.bloom){
    bctx.imageSmoothingEnabled=true;bctx.drawImage(cv,0,0,bw,bh);
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.42;ctx.imageSmoothingEnabled=true;ctx.drawImage(bloomCv,0,0,W,H);ctx.restore();
  }
  ctx.drawImage(vig,0,0,W,H);
  if(gfx.opt.quality>=1){ctx.save();ctx.globalAlpha=.035;ctx.translate((Math.random()*96)|0,(Math.random()*96)|0);ctx.fillStyle=grain;ctx.fillRect(-96,-96,W+96,H+96);ctx.restore()}
  if(flash>.01){ctx.fillStyle='rgba('+flashRGB+','+Math.min(1,flash).toFixed(3)+')';ctx.fillRect(0,0,W,H)}
};
gfx.begin=function(shx,shy,roll){
  ctx.setTransform(DPR,0,0,DPR,0,0);
  if(roll||shx||shy){ctx.translate(W/2+shx,H/2+shy);ctx.rotate(roll);ctx.translate(-W/2,-H/2)}
};
/* bir dünya z uzaklığında ekranın üst/alt kenarına denk gelen dünya y aralığı */
gfx.yRange=function(dz,margin){
  const qT=(CY+margin)/F,qB=(CY-H-margin)/F;
  const f=q=>{const den=cp+q*sp;return den<=.02?(q>0?1e4:-1e4):dz*(q*cp-sp)/den};
  return[cam.y+f(qB),cam.y+f(qT)];
};
})();
