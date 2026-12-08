/* SARKAÇ — otomatik koşu, çatı parkuru ve dokunmatik / klavye kontrolleri */
(function(){
'use strict';
const SK=window.SK,S=SK.S,gfx=SK.gfx,rd=SK.render,au=SK.audio,cam=gfx.cam;
const $=id=>document.getElementById(id);
let state='menu',diedAt=0,last=0,best=0,shown={},ema=16,slow=0,prev='';
const CFG={sfx:true,mus:true,fx:true,bl:false,vb:true,hq:true,rev:2};
try{
  const saved=JSON.parse(localStorage.getItem('sarkac.cfg')||'{}');
  if(!saved.rev)saved.bl=false;
  Object.assign(CFG,saved);CFG.bl=!!CFG.bl;CFG.rev=2;
  best=+localStorage.getItem('sarkac.best')||0;
}catch(e){}
const save=()=>{try{localStorage.setItem('sarkac.cfg',JSON.stringify(CFG))}catch(e){}};
function apply(){gfx.opt.bloom=CFG.bl;gfx.opt.fx=CFG.fx;gfx.opt.quality=CFG.hq?1:0;rd.settings.fx=CFG.fx;rd.settings.vibe=CFG.vb;au.setSfx(CFG.sfx);au.setMusic(CFG.mus)}
apply();gfx.init($('c'));
const show=(id,on)=>$(id).classList.toggle('on',on);
const hud=on=>{$('hud').classList.toggle('hide',!on);$('btns').classList.toggle('hide',!on);$('controls').classList.toggle('hide',!on)};
function txt(id,v){if(shown[id]!==v){shown[id]=v;$(id).textContent=v}}
const ui={
  hud(){const sc=SK.score();txt('sc',sc);txt('dm',Math.floor(S.dist)+' m');txt('cv',S.coins);txt('bs','REKOR '+Math.max(best,sc))},
  toast(m,cls){const t=$('toast');t.textContent=m;t.className=cls;void t.offsetWidth;t.classList.add('show')},
  died(){
    state='dead';diedAt=performance.now();au.stopMusic();hud(false);
    const sc=SK.score(),nb=sc>best;if(nb){best=sc;try{localStorage.setItem('sarkac.best',best)}catch(e){}}
    $('ovs').textContent=sc;$('ovd').textContent=Math.floor(S.dist)+' m';$('ovc').textContent=S.coins+' kıvılcım';$('ovh').textContent=S.hooks+' kanca';
    $('ovr').textContent='REKOR '+best;$('ovb').classList.toggle('on',nb);$('ovt').textContent=S.why==='engel'?'ENGELE ÇARPTIN':'DÜŞTÜN';
    setTimeout(()=>{if(state==='dead')show('ov',true)},700);
  }
};
rd.bind(ui);
function snap(){gfx.prep();const P=S.P;cam.z=P.z-cam.dist;cam.y=P.y+cam.up;cam.x=P.x*.42;cam.pitch=gfx.portrait?.2:.16;cam.fov=1.2}
function newGame(){SK.reset();SK.scene.reset();SK.act.resetLines();snap();shown={};state='ready';show('ov',false);show('ts',false);show('ps',false);hud(true);$('tb').textContent='REKOR '+best}
function begin(){
  au.init();if(state==='menu'||state==='dead')newGame();
  if(state==='ready'){state='play';SK.start();show('ts',false);show('ov',false);hud(true);au.startMusic()}
}
function pause(on){
  if(on&&(state==='play'||state==='ready')){prev=state;state='pause';S.inputX=0;S.crouch=false;SK.move(0);SK.crouch(false);show('ps',true);au.stopMusic()}
  else if(!on&&state==='pause'){state=prev;show('ps',false);syncHeld();if(state==='play')au.startMusic()}
}

/* Basılı tutulan kontroller: sol / sağ / eğil. Zıpla ve kement tek dokunuş. */
const held={left:false,right:false,crouch:false};
function syncHeld(){SK.move((held.right?1:0)-(held.left?1:0));SK.crouch(held.crouch)}
function bindHold(id,key,press,release){
  const el=$(id);
  el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(state==='dead'){restart();return}begin();el.classList.add('pressed');press();try{el.setPointerCapture(e.pointerId)}catch(_){} });
  const up=e=>{if(e)e.preventDefault();el.classList.remove('pressed');release()};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('lostpointercapture',up);
}
function restart(){if(state!=='dead'||performance.now()-diedAt<500)return;newGame();begin()}
bindHold('left','left',()=>{held.left=true;syncHeld()},()=>{held.left=false;syncHeld()});
bindHold('right','right',()=>{held.right=true;syncHeld()},()=>{held.right=false;syncHeld()});
bindHold('crouch','crouch',()=>{held.crouch=true;syncHeld()},()=>{held.crouch=false;syncHeld()});
$('jump').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(state==='dead'){restart();return}begin();SK.jump();$('jump').classList.add('pressed');try{$('jump').setPointerCapture(e.pointerId)}catch(_){}});
$('jump').addEventListener('pointerup',e=>{$('jump').classList.remove('pressed')});$('jump').addEventListener('pointercancel',e=>{$('jump').classList.remove('pressed')});
$('hook').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(state==='dead'){restart();return}begin();SK.hook();$('hook').classList.add('pressed');try{$('hook').setPointerCapture(e.pointerId)}catch(_){}});
$('hook').addEventListener('pointerup',e=>{$('hook').classList.remove('pressed')});$('hook').addEventListener('pointercancel',e=>{$('hook').classList.remove('pressed')});
$('ts').addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;begin()});
$('ov').addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;restart()});
$('ovg').addEventListener('click',restart);
addEventListener('keydown',e=>{
  if(e.repeat)return;const k=e.code;
  if(k==='Escape'||k==='KeyP'){pause(state!=='pause');return}
  if($('st').classList.contains('on')||state==='pause')return;
  if(state==='dead'){restart();return}
  if(['ArrowLeft','KeyA'].includes(k)){begin();held.left=true;syncHeld();e.preventDefault()}
  else if(['ArrowRight','KeyD'].includes(k)){begin();held.right=true;syncHeld();e.preventDefault()}
  else if(['ArrowDown','KeyS'].includes(k)){begin();held.crouch=true;syncHeld();e.preventDefault()}
  else if(['Space','ArrowUp','KeyW'].includes(k)){begin();SK.jump();e.preventDefault()}
  else if(['KeyE','ShiftLeft','ShiftRight'].includes(k)){begin();SK.hook();e.preventDefault()}
  else if(k==='Enter'&&state==='menu')begin();
});
addEventListener('keyup',e=>{
  const k=e.code;if(['ArrowLeft','KeyA'].includes(k)){held.left=false;syncHeld()}
  else if(['ArrowRight','KeyD'].includes(k)){held.right=false;syncHeld()}
  else if(['ArrowDown','KeyS'].includes(k)){held.crouch=false;syncHeld()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});addEventListener('blur',()=>{held.left=held.right=held.crouch=false;syncHeld();pause(true)});

/* menü / duraklatma / ayarlar */
$('bp').onclick=()=>{au.init();pause(true)};$('br').onclick=()=>pause(false);
$('bq').onclick=()=>{show('ps',false);newGame();begin();ui.toast('KOŞU BAŞLADI','chain')};
function openSettings(){show('st',true);au.init()}
$('bs1').onclick=openSettings;$('bs2').onclick=openSettings;$('bs3').onclick=openSettings;
$('bx').onclick=()=>{show('st',false);au.play('ui')};
const map={o_sfx:'sfx',o_mus:'mus',o_fx:'fx',o_bl:'bl',o_vb:'vb',o_hq:'hq'};
for(const id in map){const el=$(id);el.checked=!!CFG[map[id]];el.onchange=()=>{CFG[map[id]]=el.checked;save();apply();if(map[id]==='hq')gfx.resize();if(map[id]==='mus'&&el.checked&&state==='play')au.startMusic();au.play('ui')}}

/* ana döngü */
function loop(ts){
  requestAnimationFrame(loop);let dt=(ts-last)/1000;last=ts;if(!(dt>0))dt=.016;ema+=(dt*1000-ema)*.05;dt=Math.min(dt,.05);
  if(state==='pause')dt=0;else SK.step(dt);rd.frame(dt,S.t);
  if(state==='play'){slow=ema>27?slow+dt:Math.max(0,slow-dt);if(slow>2.5){slow=0;if(CFG.bl){CFG.bl=false;$('o_bl').checked=false;apply();save()}else if(CFG.hq){CFG.hq=false;$('o_hq').checked=false;apply();gfx.resize();save()}}}
}
SK.reset();SK.scene.reset();snap();$('tb').textContent='REKOR '+best;requestAnimationFrame(t=>{last=t;loop(t)});
})();
