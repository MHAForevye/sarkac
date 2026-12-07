/* SARKAÇ — oyun akışı: giriş, menüler, ayarlar, rekor, ana döngü */
(function(){
'use strict';
const SK=window.SK,S=SK.S,gfx=SK.gfx,rd=SK.render,au=SK.audio,cam=gfx.cam;
const $=id=>document.getElementById(id);
let state='menu',diedAt=0,last=0,best=0,shown={},ema=16,slow=0,prev='',tt=0;
const CFG={sfx:true,mus:true,fx:true,bl:true,vb:true,hq:true};
try{Object.assign(CFG,JSON.parse(localStorage.getItem('sarkac.cfg')||'{}'));best=+localStorage.getItem('sarkac.best')||0}catch(e){}
const save=()=>{try{localStorage.setItem('sarkac.cfg',JSON.stringify(CFG))}catch(e){}};
function apply(){
  gfx.opt.bloom=CFG.bl;gfx.opt.fx=CFG.fx;gfx.opt.quality=CFG.hq?1:0;rd.settings.fx=CFG.fx;rd.settings.vibe=CFG.vb;
  au.setSfx(CFG.sfx);au.setMusic(CFG.mus);
}
apply();
gfx.init($('c'));

/* ---------- arayüz ---------- */
const show=(id,on)=>$(id).classList.toggle('on',on);
const hud=(on)=>{$('hud').classList.toggle('hide',!on);$('btns').classList.toggle('hide',!on)};
function txt(id,v){if(shown[id]!==v){shown[id]=v;$(id).textContent=v}}
let toastT=0;
const ui={
  hud(){
    const sc=SK.score();txt('sc',sc);txt('dm',Math.floor(S.dist)+' m');txt('cv',S.coins);txt('bs','REKOR '+Math.max(best,sc));
  },
  toast(m,cls){const t=$('toast');t.textContent=m;t.className=cls;void t.offsetWidth;t.classList.add('show')},
  died(){
    state='dead';diedAt=performance.now();au.stopMusic();
    const sc=SK.score(),nb=sc>best;if(nb){best=sc;try{localStorage.setItem('sarkac.best',best)}catch(e){}}
    $('ovs').textContent=sc;$('ovd').textContent=Math.floor(S.dist)+' m';$('ovc').textContent=S.coins+' kıvılcım';$('ovh').textContent=S.hooks+' kanca';
    $('ovr').textContent='REKOR '+best;$('ovb').classList.toggle('on',nb);
    $('ovt').textContent=S.why==='trafik'?'DÜŞTÜN':'DÜŞTÜN';
    setTimeout(()=>{if(state==='dead'){show('ov',true);hud(false)}},850);
  }
};
rd.bind(ui);

/* ---------- oyun durumu ---------- */
function snap(){
  gfx.prep();const P=S.P;
  cam.z=P.z-cam.dist;cam.y=P.y+cam.up;cam.x=P.x*.62;cam.pitch=gfx.portrait?.27:.21;cam.fov=1.24;
}
function newGame(){
  SK.reset();SK.scene.reset();SK.act.resetLines();snap();shown={};
  state='ready';show('ov',false);show('ts',false);hud(true);$('tb').textContent='REKOR '+best;
}
function begin(side){
  au.init();au.startMusic();
  if(state==='menu'){newGame();}
  state='play';show('ts',false);hud(true);SK.throw(side);
}
function pause(on){
  if(on&&(state==='play'||state==='ready')){prev=state;state='pause';show('ps',true);au.stopMusic()}
  else if(!on&&state==='pause'){state=prev;show('ps',false);if(state==='play')au.startMusic()}
}
function sideOf(x){return x<innerWidth/2?-1:1}
function autoSide(){
  const a=SK.pick(-1),b=SK.pick(1);
  if(a&&b)return a.z<=b.z?-1:1;return a?-1:b?1:(S.P.x>0?-1:1);
}
function press(side){
  if(state==='menu'||state==='ready'){begin(side);return}
  if(state==='dead'){if(performance.now()-diedAt>800){newGame();ui.toast(S.anchors[1]&&S.anchors[1].side>0?'SAĞA DOKUN':'SOLA DOKUN','chain')}return}
  if(state==='play')SK.throw(side);
}
addEventListener('pointerdown',e=>{
  if(e.target.closest('button,label'))return;
  if(state==='pause'||$('st').classList.contains('on'))return;
  e.preventDefault();press(sideOf(e.clientX));
},{passive:false});
addEventListener('keydown',e=>{
  if(e.repeat)return;const k=e.code;
  if(k==='Escape'||k==='KeyP'){pause(state!=='pause');return}
  if($('st').classList.contains('on'))return;
  if(k==='ArrowLeft'||k==='KeyA')press(-1);
  else if(k==='ArrowRight'||k==='KeyD')press(1);
  else if(k==='Space'||k==='ArrowUp'||k==='KeyW'||k==='Enter'){e.preventDefault();press(autoSide())}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});
addEventListener('blur',()=>pause(true));

/* ---------- butonlar + ayarlar ---------- */
$('bp').onclick=()=>{au.init();pause(true)};
$('br').onclick=()=>pause(false);
$('bq').onclick=()=>{show('ps',false);state='menu';newGame();au.startMusic();ui.toast('HAZIR','chain')};
let from='';
function openSettings(f){from=f;show('st',true);au.init()}
$('bs1').onclick=()=>openSettings('ts');$('bs2').onclick=()=>openSettings('ov');$('bs3').onclick=()=>openSettings('ps');
$('bx').onclick=()=>{show('st',false);au.play('ui')};
const map={o_sfx:'sfx',o_mus:'mus',o_fx:'fx',o_bl:'bl',o_vb:'vb',o_hq:'hq'};
for(const id in map){
  const el=$(id);el.checked=!!CFG[map[id]];
  el.onchange=()=>{CFG[map[id]]=el.checked;save();apply();if(map[id]==='hq')gfx.resize();if(map[id]==='mus'&&el.checked&&state==='play')au.startMusic();au.play('ui')};
}

/* ---------- döngü ---------- */
function loop(ts){
  requestAnimationFrame(loop);
  let dt=(ts-last)/1000;last=ts;if(!(dt>0))dt=.016;
  ema+=(dt*1000-ema)*.05;
  dt=Math.min(dt,.05);
  if(state==='pause')dt=0;
  else SK.step(dt);
  rd.frame(dt,S.t);
  /* kendini ayarlayan kalite: kasıyorsa parlamayı, sonra çözünürlüğü düşür */
  if(state==='play'){
    slow=ema>27?slow+dt:Math.max(0,slow-dt);
    if(slow>2.5){slow=0;if(CFG.bl){CFG.bl=false;$('o_bl').checked=false;apply()}else if(CFG.hq){CFG.hq=false;$('o_hq').checked=false;apply();gfx.resize()}}
  }
}
SK.reset();SK.scene.reset();snap();$('tb').textContent='REKOR '+best;
requestAnimationFrame(t=>{last=t;loop(t)});
})();
