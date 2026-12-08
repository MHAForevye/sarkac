/* SARKAÇ — kare çizimi: kamera takibi, olay→efekt/ses eşlemesi, katmanların sırası */
(function(){
'use strict';
const SK=window.SK,gfx=SK.gfx,S=SK.S,C=SK.C,act=SK.act,fx=SK.fx,au=SK.audio,cam=gfx.cam,rd=SK.render={};
const cl=SK.cl;
let punch=0,flash=0,flashC='255,255,255',scrapeT=0,ui=null,roll=0;
rd.settings={fx:true,vibe:true};
rd.bind=u=>{ui=u};
const vib=n=>{if(rd.settings.vibe&&navigator.vibrate)try{navigator.vibrate(n)}catch(e){}};

function events(){
  const E=S.ev;
  for(const e of E){
    const t=e[0];
    if(t==='throw')au.play('throw');
    else if(t==='jump'){au.play('jump');fx.burst('dust',S.P.x,S.P.y-C.playerH,S.P.z,7,3,.45,.9,[150,145,132],.4)}
    else if(t==='landRoof'){au.play('land');S.shake=Math.max(S.shake,.18);fx.burst('dust',S.P.x,S.P.y-C.playerH,S.P.z,5,2,.35,.75,[130,128,120],.2)}
    else if(t==='edge'){S.shake=Math.max(S.shake,.12)}
    else if(t==='miss')au.play('miss');
    else if(t==='hook'){
      const a=e[1],saved=e[3]>.25;
      au.play('hook');vib(14);S.shake=Math.max(S.shake,.35);
      fx.burst('spark',a.x,a.y,a.z,10,14,.4,.06,[255,220,150],2);fx.add('ring',a.x,a.y,a.z,0,0,0,.45,2.4,[255,236,200]);
      if(saved){au.play('save');flash=.16;flashC='235,229,212';ui&&ui.toast('KURTULDUN','save');S.shake=.8}
      else if(e[2]>=3&&e[2]%5===0){ui&&ui.toast('SERİ ×'+e[2],'chain')}
    }else if(t==='climb'){
      const a=e[1],top=e[2]===e[3]-1;
      au.play('climb',e[2]);vib(top?[20,30,40]:18);S.shake=Math.max(S.shake,top?.9:.55);punch=Math.max(punch,top?.16:.08);
      fx.burst('dust',a.x,a.y,a.z,top?14:9,5,.9,1.7,[0,0,0],1);fx.burst('glass',a.x,a.y,a.z,top?12:6,9,1,.22,[200,225,255],3);
      fx.burst('spark',a.x,a.y,a.z,top?26:14,16,.45,.06,[255,214,150],3);fx.add('ring',a.x,a.y,a.z,0,0,0,.5,top?4:2.8,[255,236,200]);
      if(top){flash=.3;flashC='255,236,205'}
      ui&&ui.toast(top?'TEPE ×'+e[3]:'TIRMANIŞ ×'+(e[2]+1),'chain');
    }else if(t==='launch'){
      au.play('launch');vib([25,20,50]);flash=Math.max(flash,.18);flashC='225,217,198';punch=Math.max(punch,e[2]?.3:.2);S.shake=Math.max(S.shake,.9);
      fx.burst('spark',S.P.x,S.P.y,S.P.z,e[2]?34:20,20,.6,.07,[255,230,170],3);fx.add('ring',S.P.x,S.P.y,S.P.z,0,0,0,.6,5,[255,240,210]);
      ui&&ui.toast(e[2]?'ZİRVE +40':'FIRLAT','save');
    }else if(t==='crack'){au.play('crack',e[2]);fx.burst('spark',e[1].x,e[1].y,e[1].z,6,8,.3,.05,[255,150,90],1);vib(8)}
    else if(t==='break'){
      const a=e[1];au.play('break');au.play('fall');vib([30,40,60]);S.shake=.55;flash=.2;flashC='220,211,194';
      fx.burst('glass',a.x,a.y,a.z,26,10,1.4,.28,[190,230,255],4);fx.burst('spark',a.x,a.y,a.z,16,16,.6,.07,[255,200,120],2);
      ui&&ui.toast('PENCERE KIRILDI','warn');
    }else if(t==='coin'){au.play('coin',S.coins);const k=e[1];fx.burst('spark',k.x,k.y,k.z,6,6,.35,.05,[255,230,140],0)}
    else if(t==='scrape'){if(performance.now()-scrapeT>140){scrapeT=performance.now();au.play('scrape');fx.burst('spark',S.P.x+e[1]*1.2,S.P.y,S.P.z,5,9,.3,.05,[255,200,140],1)}}
    else if(t==='die'){au.play('die');fx.burst('spark',S.P.x,8,S.P.z,40,22,.9,.09,[255,120,100],10);fx.add('ring',S.P.x,8,S.P.z,0,0,0,.8,6,[255,90,90]);vib([80,40,120]);flash=.4;flashC='170,69,66';S.shake=.85;if(ui)ui.died()}
  }
  E.length=0;
}

rd.frame=function(dt,T){
  const P=S.P,V=S.V,play=S.mode==='play'&&!S.dead,spd=Math.hypot(V.x,V.y,V.z);
  events();fx.update(dt);
  /* kamera takibi */
  const fall=play&&!S.grounded&&!S.rope&&V.y<0?Math.min(1,S.fall*1.1):0,k=Math.min(1,dt*(S.dead?2:6));
  const ready=S.mode==='ready';
  const tz=P.z-cam.dist-(play?spd*.04:0),ty=P.y+cam.up-(fall*2.2),tx=P.x*.5+(ready?Math.sin(T*.5)*.35:0);
  cam.z+=(tz-cam.z)*Math.min(1,dt*(ready?20:9));cam.y+=(ty-cam.y)*k*.9;cam.x+=(tx-cam.x)*k*.8;
  const basePitch=gfx.portrait?.2:.16,tp=basePitch+fall*.36+(S.dead?.1:0)+(ready?Math.sin(T*.4)*.01:0);
  cam.pitch+=(tp-cam.pitch)*Math.min(1,dt*3);
  cam.fov+=((1.2+Math.min(.12,spd*.0025)*(rd.settings.fx?1:0)+(rd.settings.fx?punch*.45:0))-cam.fov)*Math.min(1,dt*2.5);
  const tr=rd.settings.fx?cl(-V.x*.0055,-.1,.1):0;roll+=(tr-roll)*Math.min(1,dt*4);
  const sh=rd.settings.fx?S.shake*.014:0,shx=(Math.random()-.5)*sh*gfx.W*.5,shy=(Math.random()-.5)*sh*gfx.H*.5;
  flash=Math.max(0,flash-dt*2.2);punch=Math.max(0,punch-dt*.45);
  gfx.prep();gfx.begin(shx,shy,roll);
  const ctx=gfx.ctx;
  SK.scene.draw(ctx,S.t);
  act.tokens(ctx,S.t);
  act.anchors(ctx,S.t);
  act.speedLines(ctx,spd);
  act.rope(ctx,S.t);
  if(!S.dead)act.player(ctx,S.t,S.crouch?'crouch':S.rope?'hook':!S.grounded?'air':ready?'ready':'run');
  fx.draw(ctx);
  gfx.post(flash,flashC,S.t);
  if(ui)ui.hud(spd);
  au.setSpeed(spd,play?1:.35);
};
})();
