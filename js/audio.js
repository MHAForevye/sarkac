/* SARKAÇ — ses: tamamen WebAudio ile üretilir (dosya yok) */
(function(){
'use strict';
const SK=window.SK,au=SK.audio={sfxOn:true,musOn:true};
let ac,master,sfxG,musG,wind,windG,windF,nbuf,timer,step=0,nextT=0,speed=0;
const N=f=>440*Math.pow(2,(f-69)/12);
au.init=function(){
  if(ac){if(ac.state==='suspended')ac.resume();return}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  ac=new AC();master=ac.createGain();master.gain.value=.85;master.connect(ac.destination);
  sfxG=ac.createGain();sfxG.gain.value=au.sfxOn?1:0;sfxG.connect(master);
  musG=ac.createGain();musG.gain.value=au.musOn?.5:0;musG.connect(master);
  nbuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  wind=ac.createBufferSource();wind.buffer=nbuf;wind.loop=true;windF=ac.createBiquadFilter();windF.type='bandpass';windF.frequency.value=500;windF.Q.value=.7;
  windG=ac.createGain();windG.gain.value=0;wind.connect(windF);windF.connect(windG);windG.connect(sfxG);wind.start();
  const city=ac.createBufferSource();city.buffer=nbuf;city.loop=true;const cf=ac.createBiquadFilter();cf.type='lowpass';cf.frequency.value=260;const cg=ac.createGain();cg.gain.value=.08;
  city.connect(cf);cf.connect(cg);cg.connect(sfxG);city.start();
};
au.setSfx=v=>{au.sfxOn=v;if(sfxG)sfxG.gain.value=v?1:0};
au.setMusic=v=>{au.musOn=v;if(musG)musG.gain.value=v?.5:0};
au.setSpeed=(v,k)=>{speed=v;if(!ac)return;const t=ac.currentTime;windG.gain.setTargetAtTime(Math.min(.5,v/110)*k,t,.1);windF.frequency.setTargetAtTime(350+v*22,t,.1)};
function tone(type,f0,f1,dur,vol,dly,dest){
  if(!ac)return;const t=ac.currentTime+(dly||0),o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(dest||sfxG);o.start(t);o.stop(t+dur+.05);
}
function hiss(dur,vol,type,f0,f1,q,dly){
  if(!ac)return;const t=ac.currentTime+(dly||0),s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
  s.buffer=nbuf;f.type=type;f.Q.value=q||1;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(40,f1),t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(sfxG);s.start(t,Math.random());s.stop(t+dur+.05);
}
au.play=function(n,a){
  if(!ac||!au.sfxOn)return;
  switch(n){
    case'throw':hiss(.16,.5,'bandpass',500,2600,2);tone('sawtooth',300,700,.1,.05);break;
    case'jump':tone('triangle',190,430,.18,.16);hiss(.09,.16,'bandpass',500,1600,2);break;
    case'land':tone('sine',110,55,.12,.2);hiss(.07,.12,'lowpass',420,150,1);break;
    case'hook':tone('sine',150,45,.22,.7);hiss(.07,.5,'highpass',1800,4000,1);tone('square',880,440,.05,.08);break;
    case'miss':hiss(.18,.28,'bandpass',1800,500,3);break;
    case'crack':{const p=a||1;hiss(.06,.55,'highpass',2500+p*800,5000,2);tone('square',380+p*220,300+p*160,.07,.12)}break;
    case'break':hiss(.7,.9,'highpass',2000,9000,.6);for(let i=0;i<7;i++)tone('triangle',2400+Math.random()*3500,1500+Math.random()*1500,.2,.07,Math.random()*.25);tone('sine',120,40,.4,.6);break;
    case'coin':{const b=660+Math.min(a||0,10)*45;tone('sine',b,b,.12,.18);tone('sine',b*1.5,b*1.5,.18,.15,.06)}break;
    case'scrape':hiss(.12,.3,'bandpass',2800,1200,4);break;
    case'save':tone('sine',330,990,.35,.3);tone('triangle',660,1320,.4,.2,.08);break;
    case'die':hiss(.5,.7,'lowpass',1800,80,1);tone('sine',140,30,.7,.9);tone('sawtooth',420,418,.45,.15,.15);tone('sawtooth',500,498,.45,.15,.15);break;
    case'climb':{const b=300+Math.min(a||0,6)*90;tone('triangle',b,b*1.8,.14,.3);hiss(.08,.5,'highpass',1500,5000,1);tone('sine',120,50,.16,.5)}break;
    case'launch':hiss(.5,.55,'bandpass',400,3800,1.5);tone('sawtooth',200,900,.35,.12);tone('sine',90,40,.3,.6);break;
    case'fall':tone('sine',1200,160,1.1,.12);break;
    case'ui':tone('triangle',520,780,.09,.15);break;
  }
};
/* hafif synthwave dizisi: bas + hi-hat + arpej (La minör) */
const BASS=[45,45,45,45,48,48,43,43,41,41,41,41,43,43,43,43],ARP=[69,72,76,72,69,72,76,79];
function sched(){
  while(nextT<ac.currentTime+.12){
    const st=step%16,t=nextT,sp=.5/(2+0);
    const bpm=112+Math.min(34,speed*.6),dur=60/bpm/4;
    if(au.musOn){
      const o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();o.type='sawtooth';o.frequency.value=N(BASS[st]);f.type='lowpass';f.frequency.value=380+speed*9;
      g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.001,t+dur*1.7);o.connect(f);f.connect(g);g.connect(musG);o.start(t);o.stop(t+dur*2);
      if(st%2===0||speed>34){const h=ac.createBufferSource(),hf=ac.createBiquadFilter(),hg=ac.createGain();h.buffer=nbuf;hf.type='highpass';hf.frequency.value=7000;hg.gain.setValueAtTime(st%4===2?.22:.1,t);hg.gain.exponentialRampToValueAtTime(.001,t+.05);h.connect(hf);hf.connect(hg);hg.connect(musG);h.start(t,Math.random());h.stop(t+.06)}
      if(st%4===0){const k=ac.createOscillator(),kg=ac.createGain();k.frequency.setValueAtTime(140,t);k.frequency.exponentialRampToValueAtTime(40,t+.12);kg.gain.setValueAtTime(.8,t);kg.gain.exponentialRampToValueAtTime(.001,t+.16);k.connect(kg);kg.connect(musG);k.start(t);k.stop(t+.2)}
      if(speed>26){const a=ac.createOscillator(),ag=ac.createGain();a.type='square';a.frequency.value=N(ARP[(step>>1)%8]+(step>>5&1?-2:0));ag.gain.setValueAtTime(.12,t);ag.gain.exponentialRampToValueAtTime(.001,t+dur*1.5);a.connect(ag);ag.connect(musG);a.start(t);a.stop(t+dur*2)}
    }
    nextT+=dur;step++;
  }
}
au.startMusic=function(){if(!ac||timer)return;nextT=ac.currentTime+.05;step=0;timer=setInterval(sched,40)};
au.stopMusic=function(){clearInterval(timer);timer=null};
})();
