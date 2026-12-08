/* SARKAÇ — çeşitli şehir cepheleri, oynanabilir çatılar ve yumuşak gece ışığı */
(function(){
'use strict';
const SK=window.SK,gfx=SK.gfx,C=SK.C,H_=SK.hash,sc=SK.scene={};
/* gözü yormayan gece paleti: mat taş, beton, tuğla ve ölçülü pencere ışığı */
const HAZE=[57,64,78],S_=SK.S;
const BASE=[[[64,48,43],[73,54,47],[57,43,40]],[[52,62,75],[60,70,82],[47,55,66]],[[72,76,84],[82,84,91],[65,68,77]],[[75,58,47],[83,65,52],[66,51,44]],[[43,57,66],[50,66,74],[38,49,59]],[[61,65,67],[72,73,72],[53,58,60]],[[82,66,56],[91,73,60],[71,57,49]],[[57,63,72],[67,72,80],[49,55,64]]];
const TRIM=[[103,78,66],[91,102,116],[116,119,128],[113,91,74],[92,112,123],[105,107,103],[128,101,78],[101,111,122]];
const WIN=[[208,177,132],[219,203,172],[207,207,196],[194,151,111],[183,197,205],[174,190,207]];
const NEON=[[172,154,124],[157,136,108],[143,102,91]];
const LANE_X=[-8.5,-5.1,-1.7,1.7,5.1,8.5],LANE_V=[-17,-14,-11,11,14,17];
const CARS=[[26,30,48],[44,22,30],[22,38,44],[40,40,52],[18,18,26]];
let stars=[];
for(let i=0;i<110;i++)stars.push([Math.random(),Math.random(),Math.random()]);
sc.reset=function(){};
const pt=gfx.pt;
function fogT(dz){const t=Math.min(1,Math.max(0,(dz-35)/480));return t*t*(3-2*t)}

/* ---------- gökyüzü + uzak şehir ---------- */
function sky(ctx,W,H,T){
  const hy=gfx.horizonY(),g=ctx.createLinearGradient(0,Math.min(hy-H*.9,0),0,Math.max(hy+20,H*.25));
  g.addColorStop(0,'#03050b');g.addColorStop(.5,'#0b1222');g.addColorStop(.82,'#202833');g.addColorStop(1,'#343c45');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#fff';
  for(const s of stars){const y=s[1]*hy*.9;if(y>hy-8)continue;ctx.globalAlpha=.14+.28*Math.abs(Math.sin(T*.55+s[2]*30));ctx.fillRect(s[0]*W-(gfx.cam.x*.2)%W*0+0,y,1.4,1.4)}
  ctx.globalAlpha=1;
  const mx=W*.62-gfx.cam.x*3,my=hy-H*.3,mr=Math.min(W,H)*.075;
  ctx.globalCompositeOperation='source-over';
  ctx.fillStyle='#b9b7b0';ctx.beginPath();ctx.arc(mx,my,mr*.72,0,6.283);ctx.fill();
  ctx.fillStyle='rgba(150,140,120,.3)';ctx.beginPath();ctx.arc(mx-mr*.3,my-mr*.2,mr*.28,0,6.283);ctx.arc(mx+mr*.35,my+mr*.3,mr*.2,0,6.283);ctx.fill();
}
function farTowers(ctx,T){
  const cam=gfx.cam,step=38,k0=Math.ceil((cam.z+590)/step);
  for(let k=k0+15;k>=k0;k--){
    const z=k*step,r=a=>H_(k,a,77),zc=z-cam.z,x=(r(1)-.5)*150,w=16+r(2)*30,h=135+r(3)*285,f=fogT(zc-60)*.96+.04;
    const col=gfx.mix([22,26,40],HAZE,f);
    if(!gfx.P(x-w/2,0,z))continue;const ax=pt.x,ay=pt.y,s=pt.s;
    const wp=w*s,hp=h*s;
    ctx.fillStyle=gfx.rgb(col);ctx.fillRect(ax,ay-hp,wp,hp);
    ctx.fillStyle=gfx.rgba(WIN[(r(4)*3)|0],.27*(1-f));
    for(let i=0;i<14;i++){ctx.fillRect(ax+r(10+i)*wp*.85,ay-r(30+i)*hp*.9,Math.max(1,s*1.2),Math.max(1,s*1.5))}
    if(r(5)<.12){ctx.fillStyle='rgba(180,125,98,.45)';ctx.fillRect(ax+wp/2-1,ay-hp-2,1.5,1.5)}
  }
}
/* ---------- cadde + trafik ---------- */
function street(ctx,W,H,T){
  const cam=gfx.cam,hw=C.halfW,z0=cam.z-30,z1=cam.z+900,hy=gfx.horizonY();
  const g=ctx.createLinearGradient(0,hy,0,H);g.addColorStop(0,'#34353d');g.addColorStop(.18,'#181a22');g.addColorStop(1,'#08090f');
  ctx.fillStyle=g;ctx.beginPath();gfx.quad(ctx,-hw,0,z0,hw,0,z0,hw,0,z1,-hw,0,z1);ctx.fill();
  ctx.fillStyle='rgba(64,68,76,.34)';ctx.beginPath();
  gfx.quad(ctx,-hw,0,z0,-10.2,0,z0,-10.2,0,z1,-hw,0,z1);gfx.quad(ctx,10.2,0,z0,hw,0,z0,hw,0,z1,10.2,0,z1);ctx.fill();
  const zs=Math.max(z0,cam.z+30),a=Math.ceil(zs/6)*6,p=new Path2D(),y2=new Path2D();
  for(let z=a;z<cam.z+520;z+=6)for(const x of[-6.8,-3.4,3.4,6.8])gfx.quad(p,x-.12,0,z,x+.12,0,z,x+.12,0,z+3,x-.12,0,z+3);
  for(let z=Math.ceil((cam.z+30)/140)*140;z<cam.z+700;z+=140)for(let j=0;j<13;j++){const x=-9.6+j*1.6;gfx.quad(p,x,0,z,x+.8,0,z,x+.8,0,z+4,x,0,z+4)}
  ctx.fillStyle='rgba(174,174,166,.26)';ctx.fill(p);
  gfx.quad(y2,-.35,0,z0,-.15,0,z0,-.15,0,z1,-.35,0,z1);gfx.quad(y2,.15,0,z0,.35,0,z0,.35,0,z1,.15,0,z1);
  ctx.fillStyle='rgba(188,153,105,.22)';ctx.fill(y2);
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
  ctx.globalCompositeOperation='source-over';
  const sp=gfx.spr;
  for(let i=0;i<lights.length;i+=4){
    const x=lights[i],z=lights[i+1],tw=lights[i+2];
    const zz=tw?z:z+4.4;if(!gfx.P(x,1,zz))continue;
    const r=Math.max(1.2,pt.s*(tw?1.0:.8)),s=tw?sp.white:sp.red,px=pt.x,py=pt.y,dx=pt.s*.55;
    gfx.glowAt(s,px-dx,py,r*.55);gfx.glowAt(s,px+dx,py,r*.55);
  }
  for(let z=Math.ceil((cam.z+60)/48)*48;z<cam.z+360;z+=48)for(const x of[-19.5,19.5]){if(gfx.P(x,6.5,z))gfx.glowAt(sp.amber,pt.x,pt.y,Math.max(2,pt.s*2.2))}
  ctx.globalCompositeOperation='source-over';
}
/* ---------- bina cepheleri ---------- */
/* ---------- bina cepheleri (S.city: çekirdekten gelen New York / Washington tarzı binalar) ---------- */
const offAt=(b,y)=>{let o=0;for(const t of b.sb)if(y>=t[0])o=t[1];return o};
function walls(ctx,T){
  const cam=gfx.cam,hw=C.halfW,AL=[.46,.32,.18],city=S_.city;
  const dark=[new Path2D(),new Path2D(),new Path2D()],lit=[],trim=[],feP=new Path2D(),feR=new Path2D(),feS=new Path2D(),wtP=new Path2D(),balP=new Path2D(),balR=new Path2D();
  for(let i=0;i<18;i++)lit.push(new Path2D());for(let i=0;i<24;i++)trim.push(new Path2D());
  const signs=[];
  for(let s=0;s<2;s++){
    const x=s?hw:-hw,d=s?-1:1,wxo=o=>s?hw+o:-(hw+o);
    for(let bi=city[s].length-1;bi>=0;bi--){
      const b=city[s][bi];
      if(b.z1<cam.z-4||b.z0>cam.z+560)continue;
      const dzm=Math.min(Math.max(b.z0,cam.z)+20,b.z1)-cam.z,f=fogT(Math.max(0,dzm)),bk=f<.25?0:f<.55?1:2;
      const col=gfx.mix(BASE[b.kind][b.ci],HAZE,f*.92);
      /* iç cepheye ek olarak dış yan kütle: bloklar tek bir duvar gibi görünmesin */
      const outer=wxo(b.depth),mass=gfx.mix(BASE[b.kind][b.ci],[8,11,16],.48);
      ctx.fillStyle=gfx.rgb(gfx.mix(mass,HAZE,f*.7));ctx.beginPath();gfx.wallRect(ctx,outer,b.z0,b.z1,-4,b.h);ctx.fill();
      /* gövde + geri çekilmeli katlar */
      let y0=-4,off=0;
      for(const t of b.sb.concat([[b.h,0]])){
        ctx.fillStyle=gfx.rgb(gfx.mix(col,[255,214,160],off?.03:0));ctx.beginPath();gfx.wallRect(ctx,wxo(off),b.z0,b.z1,y0,t[0]);ctx.fill();
        const tp=trim[b.kind*3+bk];gfx.wallRect(tp,wxo(off)+d*.45,b.z0,b.z1,t[0]-1.5,t[0]);         /* korniş */
        gfx.wallRect(dark[bk],wxo(off),b.z0,b.z1,t[0]-2.3,t[0]-1.5);                              /* korniş gölgesi */
        y0=t[0];off=t[1];
      }
      const dn=Math.max(b.z0-cam.z,4),df=Math.min(b.z1-cam.z,320);
      if(df<=4)continue;
      const lod=dn>230?3:dn>130?2:dn>70?1:0,rs=[1,2,3,4][lod],cs=lod>=2?2:1;
      const yr=gfx.yRange(df,30),r0=Math.max(0,Math.floor(yr[0]/4)),r1=Math.min(Math.floor((b.h-3)/4),Math.ceil(yr[1]/4));
      const tp=trim[b.kind*3+bk];
      for(let r=r0-(r0%rs);r<=r1;r+=rs){
        const wy=r*4+1;let skip=false;for(const t of b.sb)if(t[0]>wy-1.5&&t[0]<wy+4.2)skip=true;if(skip)continue;
        const wx=wxo(offAt(b,wy));
        for(let i=0;i<b.cols;i+=cs){
          const zc=b.z0+.6+(i+.5)*3.2,hh=SK.hash(b.id,i,r+s*200),zz=.95*cs,hy=wy+(lod?2.3*Math.min(rs,2):2.3);
          if(lod<=1)gfx.wallRect(dark[bk],wx,zc-zz,zc+zz,wy,hy);
          if(hh<b.dens*(dn<55?.45:1)){
            const ci=(SK.hash(b.id,r,i+s*50)*6)|0,ci2=ci<4?ci%3:ci===4?(hh*3|0):5;
            gfx.wallRect(lit[bk*6+(SK.hash(i,r,b.id)<.04&&((T*2+hh*9|0)&1)?5:ci2)],wx,zc-zz,zc+zz,wy,hy);
          }
          if(lod===0&&b.kind>0){gfx.wallRect(tp,wx,zc-1.2,zc+1.2,hy,hy+.4);gfx.wallRect(tp,wx,zc-1.2,zc+1.2,wy-.35,wy)}   /* lento + denizlik */
        }
        if(lod<=1&&b.kind===0&&r%3===0)gfx.wallRect(tp,wx,b.z0,b.z1,wy-.9,wy-.6);                        /* kat kuşağı */
      }
      /* dikey payandalar: deco her bölme, neoklasik iki bölmede bir (sütun) */
      if((b.kind===1||b.kind===2||b.kind===4||b.kind===7)&&dn<260){
        const st=(b.kind===1||b.kind===4)?1:2,pw=(b.kind===1||b.kind===4)?.28:.55;y0=-4;off=0;
        for(const t of b.sb.concat([[b.h,0]])){
          for(let i=0;i<=b.cols;i+=st){const zb=b.z0+.6+i*3.2;if(zb<b.z1-.3)gfx.wallRect(tp,wxo(off),zb-pw,zb+pw,y0,t[0]-1.5)}
          y0=t[0];off=t[1];
        }
      }
      /* farklı bloklarda seyrek balkon çıkmaları ve korkuluklar */
      if(b.bal&&dn<190){
        const bx=wxo(1.05),step=b.kind===7?3:4,from=Math.max(3,r0),to=Math.min(r1,Math.floor(b.h/4)-2);
        for(let rr=from;rr<to;rr+=step){
          const yy=rr*4+1.2,zc=b.z0+.6+(2+((rr*3+b.id)%Math.max(2,b.cols-4)))*3.2;
          gfx.quad(balP,x,yy,zc-1.35,bx,yy,zc-1.35,bx,yy,zc+1.35,x,yy,zc+1.35);
          gfx.wallRect(balR,bx,zc-1.35,zc+1.35,yy,yy+1.15);
        }
      }
      /* yangın merdiveni (New York) */
      if(b.fe&&dn<150){
        for(const ci of[Math.floor(b.cols*.3),Math.floor(b.cols*.72)]){
          const zc=b.z0+.6+(ci+.5)*3.2;let alt=0;
          for(let r=Math.max(r0,2);r<=Math.min(r1,(b.sb.length?b.sb[0][0]/4:b.h/4)-1);r++){
            const fy=r*4+.2,xo=x+d*1.4;
            gfx.quad(feP,x,fy,zc-1.3,xo,fy,zc-1.3,xo,fy,zc+1.3,x,fy,zc+1.3);
            gfx.wallRect(feR,xo,zc-1.3,zc+1.3,fy,fy+1);
            if(gfx.P(xo,fy+4,zc+(alt?-1.2:1.2))){const ax=pt.x,ay=pt.y;if(gfx.P(xo,fy,zc+(alt?1.2:-1.2))){feS.moveTo(ax,ay);feS.lineTo(pt.x,pt.y)}}
            alt^=1;
          }
        }
      }
      /* su deposu (çatıda siluet) */
      if(b.wt&&dn<420){
        const xt=wxo(b.sb.length?b.sb[b.sb.length-1][1]+7:7),zc=(b.z0+b.z1)/2,h=b.h;
        gfx.wallRect(wtP,xt,zc-2.1,zc+2.1,h+3.2,h+8.4);gfx.wallRect(wtP,xt,zc-1.9,zc-1.6,h,h+3.2);gfx.wallRect(wtP,xt,zc+1.6,zc+1.9,h,h+3.2);
        gfx.poly(wtP,[xt,h+8.4,zc-2.4,xt,h+10.6,zc,xt,h+8.4,zc+2.4],3);
      }
      /* tabela (sıcak, dikey) */
      if(b.kind!==1&&b.kind!==2&&SK.hash(b.id,20,s)<.45)signs.push(s,b);
    }
  }
  /* boyama */
  const tc=[0,1,2,3].map(k=>gfx.rgb(TRIM[k]));
  for(let k=0;k<24;k++){ctx.fillStyle=gfx.rgba(TRIM[(k/3)|0],[.42,.3,.18][k%3]);ctx.fill(trim[k])}
  for(let k=0;k<3;k++){ctx.fillStyle='rgba(6,8,16,'+[.62,.45,.25][k]+')';ctx.fill(dark[k])}
  for(let k=0;k<18;k++){ctx.fillStyle=gfx.rgba(WIN[k%6],AL[(k/6)|0]);ctx.fill(lit[k])}
  ctx.fillStyle='rgba(10,12,18,.88)';ctx.fill(feP);ctx.fill(wtP);ctx.fill(balP);ctx.fillStyle='rgba(10,12,18,.38)';ctx.fill(feR);ctx.fill(balR);
  ctx.strokeStyle='rgba(10,12,18,.9)';ctx.lineWidth=1.6;ctx.stroke(feS);
  /* seyrek, mat tabelalar: bloom yok; yalnızca küçük sıcak işaretler */
  for(let i=0;i<signs.length;i+=2){
    const s=signs[i],b=signs[i+1],x=s?hw:-hw,d=s?-1:1,zc=b.z0+3.4+(b.v*7|0)*3.2,y=70+SK.hash(b.id,21,s)*50,w=.9,h=4.5,f=1-fogT(zc-cam.z)*.85;
    if(zc-cam.z<3||zc>b.z1-2||zc-cam.z>260)continue;
    const c=NEON[(SK.hash(b.id,22,s)*3)|0];ctx.fillStyle=gfx.rgba(c,.28*f);ctx.beginPath();gfx.quad(ctx,x,y,zc,x+d*w,y,zc,x+d*w,y+h,zc,x,y+h,zc);ctx.fill();
  }
  for(let s=0;s<2;s++)for(const b of city[s]){
    if(!(b.beacon||b.spire)||b.z0<cam.z+20||b.z0>cam.z+420)continue;
    const top=b.h+(b.spire?24:.5),xo=b.sb.length?b.sb[b.sb.length-1][1]:0;
    if(gfx.P(s?hw+xo:-(hw+xo),top,(b.z0+b.z1)/2)){ctx.fillStyle='rgba(177,130,105,.48)';ctx.fillRect(pt.x-1,pt.y-2,2,3)}
  }
  /* cephe dışındaki hacim ve çatı düzlemi, sokak siluetine derinlik verir */
  ctx.strokeStyle='rgba(170,174,177,.16)';ctx.lineWidth=1;ctx.beginPath();
  for(let s=0;s<2;s++)for(const b of city[s]){
    if(b.z1<cam.z+3||b.z0>cam.z+360)continue;
    const x=s?hw:-hw,d=s?1:-1,xo=x+d*b.depth;
    ctx.fillStyle='rgba(18,21,28,.48)';ctx.beginPath();gfx.quad(ctx,x,b.h,b.z0,xo,b.h,b.z0,xo,b.h,b.z1,x,b.h,b.z1);ctx.fill();
    if(gfx.P(xo,b.h,b.z0)){const ax=pt.x,ay=pt.y;if(gfx.P(xo,0,b.z0)){ctx.moveTo(ax,ay);ctx.lineTo(pt.x,pt.y)}}
  }
  ctx.stroke();
  /* bina araları (ince çizgi) */
  ctx.lineWidth=1;ctx.strokeStyle='rgba(160,170,200,.16)';ctx.beginPath();
  for(let s=0;s<2;s++)for(const b of city[s]){
    if(b.z1<cam.z+2||b.z0>cam.z+500)continue;
    const x=s?hw:-hw;
    if(gfx.P(x,b.h,b.z0)){ctx.moveTo(pt.x,pt.y);if(gfx.P(x,-4,b.z0))ctx.lineTo(pt.x,pt.y)}
  }
  ctx.stroke();
}
/* ---------- oynanabilir çatılar: beton teraslar, parapetler ve okunaklı engeller ---------- */
function box(ctx,x,y,z,w,h,d,top,front,side){
  const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2;
  ctx.beginPath();gfx.quad(ctx,x0,y+h,z0,x1,y+h,z0,x1,y+h,z1,x0,y+h,z1);ctx.fillStyle=top;ctx.fill();
  ctx.beginPath();gfx.quad(ctx,x0,y,z0,x1,y,z0,x1,y+h,z0,x0,y+h,z0);ctx.fillStyle=front;ctx.fill();
  ctx.beginPath();gfx.quad(ctx,x1,y,z0,x1,y,z1,x1,y+h,z1,x1,y+h,z0);ctx.fillStyle=side;ctx.fill();
}
function parkourRoofs(ctx){
  const roofs=S_.roofs||[];
  for(let i=roofs.length-1;i>=0;i--){
    const r=roofs[i];if(r.z1<gfx.cam.z-15||r.z0>gfx.cam.z+180)continue;
    const x0=r.x-r.w/2,x1=r.x+r.w/2,y=r.y,z0=r.z0,z1=r.z1;
    const palette=[['#343941','#242a32','#1c222a'],['#3b3d3e','#292e32','#20252a'],['#373a40','#252a31','#1e242b'],['#403e39','#2b2c2d','#202326'],['#323d42','#242e33','#1c252a']][r.kind%5];
    /* çatıların altında gerçek bina kütlesi: öndeki cephe ve yan cepheler */
    const base=3,bodyTop=y-2.8;
    ctx.beginPath();gfx.quad(ctx,x0,base,z0,x1,base,z0,x1,bodyTop,z0,x0,bodyTop,z0);ctx.fillStyle=palette[2];ctx.fill();
    ctx.beginPath();gfx.quad(ctx,x0,base,z0,x0,base,z1,x0,bodyTop,z1,x0,bodyTop,z0);ctx.fillStyle=palette[1];ctx.fill();
    ctx.beginPath();gfx.quad(ctx,x1,base,z0,x1,base,z1,x1,bodyTop,z1,x1,bodyTop,z0);ctx.fillStyle='rgba(17,21,26,.82)';ctx.fill();
    /* cephede seyrek ve loş kat pencereleri */
    ctx.fillStyle='rgba(190,174,145,.19)';ctx.beginPath();
    for(let fy=9;fy<bodyTop-5;fy+=10){
      for(let fz=z0+5;fz<z1-3;fz+=8){
        if(SK.hash(r.id,fy|0,fz|0)<.58)continue;
        gfx.quad(ctx,x0+1,fy,fz,x1-1,fy,fz,x1-1,fy+2.5,fz,x0+1,fy+2.5,fz);
        gfx.wallRect(ctx,x0,fz,fz+2.2,fy,fy+2.4);gfx.wallRect(ctx,x1,fz,fz+2.2,fy,fy+2.4);
      }
    }
    ctx.fill();
    ctx.beginPath();gfx.quad(ctx,x0,y,z0,x1,y,z0,x1,y,z1,x0,y,z1);ctx.fillStyle=palette[0];ctx.fill();
    /* öne bakan kalın çatı kenarı ve yan parapet */
    ctx.beginPath();gfx.quad(ctx,x0,y-2.8,z0,x1,y-2.8,z0,x1,y,z0,x0,y,z0);ctx.fillStyle=palette[1];ctx.fill();
    ctx.beginPath();gfx.quad(ctx,x0,y-1.2,z0,x0,y-1.2,z1,x0,y,z1,x0,y,z0);ctx.fillStyle=palette[2];ctx.fill();
    ctx.strokeStyle='rgba(174,181,184,.22)';ctx.lineWidth=1.1;ctx.beginPath();
    if(gfx.P(x0,y+.22,z0)){ctx.moveTo(pt.x,pt.y);if(gfx.P(x1,y+.22,z0))ctx.lineTo(pt.x,pt.y)}
    if(gfx.P(x0,y+.22,z0)){ctx.moveTo(pt.x,pt.y);if(gfx.P(x0,y+.22,z1))ctx.lineTo(pt.x,pt.y)}
    ctx.stroke();
    /* beton derzleri */
    ctx.strokeStyle='rgba(8,11,16,.34)';ctx.lineWidth=1;ctx.beginPath();
    for(let z=z0+8;z<z1;z+=9){if(gfx.P(x0+1,y+.04,z)){ctx.moveTo(pt.x,pt.y);if(gfx.P(x1-1,y+.04,z))ctx.lineTo(pt.x,pt.y)}}ctx.stroke();
    /* çatının dekoratif mekanik ekipmanları */
    const decoX=r.x+(r.id%2?-.28:.28)*r.w,decoZ=z0+Math.min(9,(z1-z0)*.2);
    if(r.kind%3===0)box(ctx,decoX,y+.05,decoZ,3.4,1.1,2.5,'#646765','#3b4143','#2a3033');
    if(r.kind%3===1)box(ctx,decoX,y+.05,decoZ,2.8,2.2,2.8,'#565d61','#343b40','#252d31');
    if(r.kind%3===2){box(ctx,decoX,y+.05,decoZ,3.8,.65,2.4,'#68655d','#3c3d3b','#292e30');}
    /* oynanış engelleri: boru (eğil), havalandırma kutusu (zıpla) */
    for(const o of r.obstacles){
      if(o.type==='pipe'){
        box(ctx,o.x,y+.25,o.z,o.w,1.9,o.d,'#77756c','#494b4a','#32383a');
        ctx.strokeStyle='rgba(189,183,164,.45)';ctx.lineWidth=2;
        if(gfx.P(o.x-o.w*.42,y+2.05,o.z)){const ax=pt.x,ay=pt.y;if(gfx.P(o.x+o.w*.42,y+2.05,o.z)){ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(pt.x,pt.y);ctx.stroke()}}
      }else{
        box(ctx,o.x,y+.05,o.z,o.w,.95,o.d,'#777b78','#4b5251','#333a3a');
        ctx.strokeStyle='rgba(190,194,184,.3)';ctx.lineWidth=1;ctx.beginPath();
        if(gfx.P(o.x-o.w*.35,y+1.02,o.z-o.d*.35)){ctx.moveTo(pt.x,pt.y);if(gfx.P(o.x+o.w*.35,y+1.02,o.z+o.d*.35))ctx.lineTo(pt.x,pt.y)}ctx.stroke();
      }
    }
  }
}
sc.draw=function(ctx,T){
  const W=gfx.W,H=gfx.H;
  sky(ctx,W,H,T);farTowers(ctx,T);street(ctx,W,H,T);walls(ctx,T);parkourRoofs(ctx);
  /* ufuk sisi */
  const hy=gfx.horizonY(),g=ctx.createLinearGradient(0,hy-H*.28,0,hy+H*.22);
  g.addColorStop(0,'rgba(160,143,123,0)');g.addColorStop(.5,'rgba(160,143,123,.08)');g.addColorStop(1,'rgba(100,100,108,0)');
  ctx.fillStyle=g;ctx.fillRect(0,hy-H*.28,W,H*.5);
};
})();
