/* SARKAÇ — sahne: gece gökyüzü, uzak kuleler, bina cepheleri, pencereler, neon, cadde ve trafik */
(function(){
'use strict';
const SK=window.SK,gfx=SK.gfx,C=SK.C,H_=SK.hash,sc=SK.scene={};
/* sade gece paleti: mavi-gri sis, sıcak tungsten pencereler (disko/neon yok) */
const HAZE=[66,70,92],S_=SK.S;
const BASE=[[[70,40,36],[78,46,40],[62,38,36]],[[58,62,76],[66,70,84],[52,56,70]],[[84,86,98],[92,92,102],[76,80,92]],[[78,58,46],[86,64,50],[70,52,44]]];
const TRIM=[[112,80,66],[104,108,124],[132,132,144],[124,98,76]];
const WIN=[[255,204,138],[255,226,172],[246,238,222],[236,172,98],[255,214,150],[190,208,236]];
const NEON=[[255,228,176],[255,196,120],[230,90,70]];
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
  g.addColorStop(0,'#03050b');g.addColorStop(.5,'#0b1222');g.addColorStop(.82,'#222a3c');g.addColorStop(1,'#6a4a3c');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#fff';
  for(const s of stars){const y=s[1]*hy*.9;if(y>hy-8)continue;ctx.globalAlpha=.25+.55*Math.abs(Math.sin(T*.8+s[2]*40));ctx.fillRect(s[0]*W-(gfx.cam.x*.2)%W*0+0,y,1.4,1.4)}
  ctx.globalAlpha=1;
  const mx=W*.62-gfx.cam.x*3,my=hy-H*.3,mr=Math.min(W,H)*.075;
  ctx.globalCompositeOperation='lighter';gfx.glowAt(gfx.spr.white,mx,my,mr*4);gfx.glowAt(gfx.spr.white,mx,my,mr*2.6);ctx.globalCompositeOperation='source-over';
  ctx.fillStyle='#f0ead8';ctx.beginPath();ctx.arc(mx,my,mr,0,6.283);ctx.fill();
  ctx.fillStyle='rgba(150,140,120,.3)';ctx.beginPath();ctx.arc(mx-mr*.3,my-mr*.2,mr*.28,0,6.283);ctx.arc(mx+mr*.35,my+mr*.3,mr*.2,0,6.283);ctx.fill();
}
function farTowers(ctx,T){
  const cam=gfx.cam,step=64,k0=Math.ceil((cam.z+560)/step);
  for(let k=k0+9;k>=k0;k--){
    const z=k*step,r=a=>H_(k,a,77),zc=z-cam.z,x=(r(1)-.5)*150,w=16+r(2)*30,h=150+r(3)*260,f=fogT(zc-60)*.96+.04;
    const col=gfx.mix([22,26,40],HAZE,f);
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
  const g=ctx.createLinearGradient(0,hy,0,H);g.addColorStop(0,'#4a3a32');g.addColorStop(.18,'#1b1c28');g.addColorStop(1,'#08090f');
  ctx.fillStyle=g;ctx.beginPath();gfx.quad(ctx,-hw,0,z0,hw,0,z0,hw,0,z1,-hw,0,z1);ctx.fill();
  ctx.fillStyle='rgba(72,72,84,.55)';ctx.beginPath();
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
/* ---------- bina cepheleri (S.city: çekirdekten gelen New York / Washington tarzı binalar) ---------- */
const offAt=(b,y)=>{let o=0;for(const t of b.sb)if(y>=t[0])o=t[1];return o};
function walls(ctx,T){
  const cam=gfx.cam,hw=C.halfW,AL=[.62,.5,.3],city=S_.city;
  const dark=[new Path2D(),new Path2D(),new Path2D()],lit=[],trim=[],feP=new Path2D(),feR=new Path2D(),feS=new Path2D(),wtP=new Path2D();
  for(let i=0;i<18;i++)lit.push(new Path2D());for(let i=0;i<12;i++)trim.push(new Path2D());
  const signs=[];
  for(let s=0;s<2;s++){
    const x=s?hw:-hw,d=s?-1:1,wxo=o=>s?hw+o:-(hw+o);
    for(let bi=city[s].length-1;bi>=0;bi--){
      const b=city[s][bi];
      if(b.z1<cam.z-4||b.z0>cam.z+560)continue;
      const dzm=Math.min(Math.max(b.z0,cam.z)+20,b.z1)-cam.z,f=fogT(Math.max(0,dzm)),bk=f<.25?0:f<.55?1:2;
      const col=gfx.mix(BASE[b.kind][b.ci],HAZE,f*.92);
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
      if((b.kind===1||b.kind===2)&&dn<260){
        const st=b.kind===1?1:2,pw=b.kind===1?.28:.55;y0=-4;off=0;
        for(const t of b.sb.concat([[b.h,0]])){
          for(let i=0;i<=b.cols;i+=st){const zb=b.z0+.6+i*3.2;if(zb<b.z1-.3)gfx.wallRect(tp,wxo(off),zb-pw,zb+pw,y0,t[0]-1.5)}
          y0=t[0];off=t[1];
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
  for(let k=0;k<12;k++){ctx.fillStyle=gfx.rgba(TRIM[(k/3)|0],[.5,.36,.2][k%3]);ctx.fill(trim[k])}
  for(let k=0;k<3;k++){ctx.fillStyle='rgba(6,8,16,'+[.62,.45,.25][k]+')';ctx.fill(dark[k])}
  for(let k=0;k<18;k++){ctx.fillStyle=gfx.rgba(WIN[k%6],AL[(k/6)|0]);ctx.fill(lit[k])}
  ctx.fillStyle='rgba(10,12,18,.9)';ctx.fill(feP);ctx.fill(wtP);ctx.fillStyle='rgba(10,12,18,.45)';ctx.fill(feR);
  ctx.strokeStyle='rgba(10,12,18,.9)';ctx.lineWidth=1.6;ctx.stroke(feS);
  /* tabelalar + çatı ışıkları: parlayan katman */
  ctx.globalCompositeOperation='lighter';
  for(let i=0;i<signs.length;i+=2){
    const s=signs[i],b=signs[i+1],x=s?hw:-hw,d=s?-1:1,zc=b.z0+3.4+(b.v*7|0)*3.2,y=70+SK.hash(b.id,21,s)*50,w=1.2,h=6,f=1-fogT(zc-cam.z)*.85;
    if(zc-cam.z<3||zc>b.z1-2||zc-cam.z>300)continue;
    const c=NEON[(SK.hash(b.id,22,s)*3)|0];
    ctx.fillStyle=gfx.rgba(c,.7*f);ctx.beginPath();gfx.quad(ctx,x,y,zc,x+d*w,y,zc,x+d*w,y+h,zc,x,y+h,zc);ctx.fill();
    if(gfx.P(x+d*w/2,y+h/2,zc))gfx.glowAt(c===NEON[2]?gfx.spr.red:gfx.spr.amber,pt.x,pt.y,Math.max(6,pt.s*h*1.1)*f);
  }
  for(let s=0;s<2;s++)for(const b of city[s]){
    if(!(b.beacon||b.spire)||b.z0<cam.z+20||b.z0>cam.z+420)continue;
    const top=b.h+(b.spire?34:.5),xo=b.sb.length?b.sb[b.sb.length-1][1]:0;
    if(gfx.P(s?hw+xo:-(hw+xo),top,(b.z0+b.z1)/2))gfx.glowAt(gfx.spr.red,pt.x,pt.y,Math.max(4,pt.s*3)*(.35+.65*Math.max(0,Math.sin(T*3+b.id))))
  }
  ctx.globalCompositeOperation='source-over';
  /* bina araları (ince çizgi) */
  ctx.lineWidth=1;ctx.strokeStyle='rgba(160,170,200,.16)';ctx.beginPath();
  for(let s=0;s<2;s++)for(const b of city[s]){
    if(b.z1<cam.z+2||b.z0>cam.z+500)continue;
    const x=s?hw:-hw;
    if(gfx.P(x,b.h,b.z0)){ctx.moveTo(pt.x,pt.y);if(gfx.P(x,-4,b.z0))ctx.lineTo(pt.x,pt.y)}
  }
  ctx.stroke();
}
sc.draw=function(ctx,T){
  const W=gfx.W,H=gfx.H;
  sky(ctx,W,H,T);farTowers(ctx,T);street(ctx,W,H,T);walls(ctx,T);
  /* ufuk sisi */
  const hy=gfx.horizonY(),g=ctx.createLinearGradient(0,hy-H*.28,0,hy+H*.22);
  g.addColorStop(0,'rgba(255,170,100,0)');g.addColorStop(.5,'rgba(255,170,100,.16)');g.addColorStop(1,'rgba(120,90,80,0)');
  ctx.fillStyle=g;ctx.fillRect(0,hy-H*.28,W,H*.5);
};
})();
