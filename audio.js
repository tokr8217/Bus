// Busparkplatz: Musik (eigene Chiptune per Synthesizer), Soundeffekte und Vibration.
// Keine Audiodateien. Der AudioContext startet erst nach dem ersten Antippen (Vorgabe der Browser).
(function(G){
let ctx=null,master,mus,sfx,noiseBuf,pulse25,pulse12,timer=0,nextT=0,step=0,unlocked=false;
let st={music:true,sfx:true,vib:true,mv:.5,sv:.8};

// ---------- Song: einmalig aus Akkordfolgen erzeugt (fester Startwert) ----------
const SCALE=[0,2,4,5,7,9,11];
const ROOT={I:0,ii:1,iii:2,IV:3,V:4,vi:5};
const PROG={A:['I','V','vi','IV'],B:['vi','IV','I','V'],C:['IV','V','iii','vi'],D:['ii','V','I','I']};
const FORM=['A','A','B','C','A','B','D','D'];
const RHY=['x-x-x-..x-x-x---','x--xx-x-x---x-x-','x-x-x-x-x--x--x-','x---x-x-x-x-x---','x-.xx-.xx-x-x---','x-x-..x-x-x-x---'];
const deg2midi=(d,base)=>base+12*Math.floor(d/7)+SCALE[((d%7)+7)%7];
function rng(a){return()=>{a=a*16807%2147483647;return a/2147483647}}
const song=[];
(function build(){
  const mel={};
  for(const sec of Object.keys(PROG)){
    const R=rng(sec.charCodeAt(0)*977+13),bars=[];let d=4;
    PROG[sec].forEach((ch,bi)=>{
      const r=ROOT[ch],tones=[r,r+2,r+4,r+7,r+9],rh=RHY[(R()*RHY.length)|0],notes=[];
      for(let s=0;s<16;s++){
        if(rh[s]!=='x')continue;
        if(s%4===0){let best=tones[0];for(const t of tones)if(Math.abs(t-d)<Math.abs(best-d))best=t;d=best}
        else d+=[-2,-1,-1,1,1,2][(R()*6)|0];
        d=Math.max(0,Math.min(11,d));
        let len=1;while(s+len<16&&rh[s+len]==='-')len++;
        notes.push([s,len,d]);
      }
      if(bi===3&&sec!=='D'){const n=notes[notes.length-1];n[2]=r+(sec==='A'?4:2)}
      if(sec==='D'&&bi===3){notes.length=0;notes.push([0,8,7])}
      bars.push(notes);
    });
    mel[sec]=bars;
  }
  FORM.forEach(sec=>PROG[sec].forEach((ch,bi)=>song.push({sec,ch:ROOT[ch],lead:mel[sec][bi]})));
})();

// ---------- Audio-Grundlagen ----------
function pulseWave(d){const n=32,re=new Float32Array(n),im=new Float32Array(n);for(let k=1;k<n;k++){re[k]=Math.sin(2*Math.PI*k*d)/(k*Math.PI);im[k]=(1-Math.cos(2*Math.PI*k*d))/(k*Math.PI)}return ctx.createPeriodicWave(re,im)}
function ensure(){
  if(ctx)return true;
  const AC=self.AudioContext||self.webkitAudioContext;if(!AC)return false;
  try{ctx=new AC()}catch(e){return false}
  master=ctx.createGain();master.gain.value=.9;master.connect(ctx.destination);
  mus=ctx.createGain();sfx=ctx.createGain();mus.connect(master);sfx.connect(master);
  noiseBuf=ctx.createBuffer(1,ctx.sampleRate*.5,ctx.sampleRate);
  const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  pulse25=pulseWave(.25);pulse12=pulseWave(.125);
  apply();return true;
}
const hz=m=>440*Math.pow(2,(m-69)/12);
function tone(out,{t,f,f2,dur,type='square',wave,vol=.2,a=.004,rel=.04}){
  const o=ctx.createOscillator(),g=ctx.createGain();
  if(wave)o.setPeriodicWave(wave);else o.type=type;
  o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+a);
  g.gain.setValueAtTime(vol,t+Math.max(a,dur-rel));g.gain.linearRampToValueAtTime(0,t+dur);
  o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.02);
}
function noise(out,{t,dur,vol=.2,hp=0,lp=0}){
  const s=ctx.createBufferSource(),g=ctx.createGain();let n=s;s.buffer=noiseBuf;
  if(hp){const f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=hp;n.connect(f);n=f}
  if(lp){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;n.connect(f);n=f}
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  n.connect(g);g.connect(out);s.start(t);s.stop(t+dur+.02);
}

// ---------- Musik: Sequenzer mit Vorausplanung ----------
const BPM=140,SD=60/BPM/4;
function playStep(i,t){
  const bar=song[Math.floor(i/16)%song.length],s=i%16,root=bar.ch;
  for(const [ns,len,d] of bar.lead)if(ns===s)tone(mus,{t,f:hz(deg2midi(d,72)),dur:len*SD*.92,wave:pulse25,vol:.09});
  const bm={0:0,3:0,6:7,8:0,11:0,14:12}[s];
  if(bm!==undefined)tone(mus,{t,f:hz(deg2midi(root,36)+bm),dur:SD*1.8,type:'triangle',vol:.32,rel:.03});
  if((bar.sec==='B'||bar.sec==='C')&&s%2===0){const tn=[0,2,4,7][(s/2)%4];tone(mus,{t,f:hz(deg2midi(root+tn,60)),dur:SD*.8,wave:pulse12,vol:.035})}
  if(s===0||s===8||(bar.sec!=='A'&&s===10))tone(mus,{t,f:150,f2:40,dur:.12,type:'sine',vol:.5,rel:.05});
  if(s===4||s===12)noise(mus,{t,dur:.12,vol:.18,hp:1200});
  if(s%2===1)noise(mus,{t,dur:.03,vol:.05,hp:7000});
}
function sched(){while(nextT<ctx.currentTime+.15){playStep(step,nextT);nextT+=SD;step++}}
function startMusic(){if(!ctx||timer||!st.music||document.hidden)return;nextT=ctx.currentTime+.08;timer=setInterval(sched,25);sched()}
function stopMusic(){clearInterval(timer);timer=0}

// ---------- Soundeffekte ----------
const FX={
  drive(t){tone(sfx,{t,f:220,f2:520,dur:.11,wave:pulse25,vol:.12});noise(sfx,{t,dur:.08,vol:.05,lp:1500})},
  bump(t){tone(sfx,{t,f:160,f2:70,dur:.14,type:'triangle',vol:.35});noise(sfx,{t,dur:.06,vol:.1,lp:600})},
  board(t,n=1){tone(sfx,{t,f:hz(76+Math.min(n,12)),dur:.045,wave:pulse12,vol:.06,rel:.02})},
  horn(t){for(const f of[392,494]){tone(sfx,{t,f,dur:.13,wave:pulse25,vol:.07});tone(sfx,{t:t+.17,f,dur:.18,wave:pulse25,vol:.07})}},
  coin(t){tone(sfx,{t,f:988,dur:.06,type:'square',vol:.08});tone(sfx,{t:t+.06,f:1319,dur:.22,type:'square',vol:.08,rel:.15})},
  win(t){[72,76,79,84,79,84,88].forEach((m,i)=>tone(sfx,{t:t+i*.09,f:hz(m),dur:i===6?.5:.1,wave:pulse25,vol:.11,rel:i===6?.3:.03}));
    [48,55,60].forEach((m,i)=>tone(sfx,{t:t+i*.18,f:hz(m),dur:.2,type:'triangle',vol:.3}))},
  lose(t){[67,64,60,55].forEach((m,i)=>tone(sfx,{t:t+i*.16,f:hz(m),dur:.18,type:'triangle',vol:.3}))},
  undo(t){tone(sfx,{t,f:700,f2:330,dur:.1,wave:pulse25,vol:.08})},
  hint(t){[84,88,91].forEach((m,i)=>tone(sfx,{t:t+i*.06,f:hz(m),dur:.12,type:'sine',vol:.14}))},
  bonus(t){[72,76,79,83,86].forEach((m,i)=>tone(sfx,{t:t+i*.045,f:hz(m),dur:.08,wave:pulse12,vol:.09}))},
  crane(t){tone(sfx,{t,f:180,f2:420,dur:.45,type:'sawtooth',vol:.05});noise(sfx,{t,dur:.4,vol:.04,lp:900})},
  poof(t){noise(sfx,{t,dur:.35,vol:.2,hp:500});tone(sfx,{t,f:900,f2:200,dur:.3,type:'sine',vol:.1})},
  firework(t){noise(sfx,{t,dur:.5,vol:.16,lp:2500});tone(sfx,{t,f:120,f2:50,dur:.25,type:'sine',vol:.25})},
  click(t){tone(sfx,{t,f:1000,dur:.025,type:'square',vol:.04,a:.001,rel:.01})},
};
function play(name,arg){if(!st.sfx||!ctx||ctx.state!=='running')return;const f=FX[name];if(f)try{f(ctx.currentTime+.005,arg)}catch(e){}}

// ---------- Vibration ----------
// Android: navigator.vibrate. iPhone (ab iOS 18): Antippen eines versteckten Safari-Schalters
// erzeugt ein leichtes haptisches Feedback (inoffiziell, wirkt nur direkt nach einer Berührung).
let hl=null;
function haptic(){
  if(!st.vib)return;
  if(typeof navigator.vibrate==='function'){try{navigator.vibrate(8)}catch(e){}return}
  try{
    if(!hl){hl=document.createElement('label');hl.setAttribute('aria-hidden','true');
      hl.style.cssText='position:fixed;left:-100px;top:0;width:1px;height:1px;opacity:0;pointer-events:none';
      const i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');i.tabIndex=-1;hl.appendChild(i);document.body.appendChild(hl)}
    hl.click();
  }catch(e){}
}

// ---------- Steuerung ----------
function apply(){
  if(!ctx)return;
  const t=ctx.currentTime;
  mus.gain.setTargetAtTime(st.music?st.mv*.55:0,t,.05);
  sfx.gain.setTargetAtTime(st.sfx?st.sv:0,t,.02);
  if(st.music&&unlocked)startMusic();else if(!st.music)stopMusic();
}
function unlock(){
  if(!ensure())return;
  if(ctx.state!=='running')ctx.resume().catch(()=>{});
  if(!unlocked){unlocked=true;apply()}
}
document.addEventListener('visibilitychange',()=>{
  if(!ctx)return;
  if(document.hidden){stopMusic();ctx.suspend().catch(()=>{})}
  else if(unlocked){ctx.resume().then(()=>apply()).catch(()=>{})}
});

G.SND={
  set(s){st=Object.assign(st,s);apply()},
  get settings(){return {...st}},
  unlock,sfx:play,haptic,
};
})(self);
