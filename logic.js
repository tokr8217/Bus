// Busparkplatz: Spiellogik ohne Darstellung (Level bauen, Züge, Lösungssuche)
// Version 3: vier Bustypen, Baustellen, Schranken, Fluss mit Fähre, verdeckte Busse
(function(G){
const D={r:[1,0],l:[-1,0],d:[0,1],u:[0,-1]};
const LEVELS=220,NCOL=8,LVER=5,MAXEXTRA=2;
const TYPES=[
  {len:2,cap:8,name:'Kleinbus'},
  {len:3,cap:16,name:'Linienbus'},
  {len:4,cap:24,name:'Gelenkbus'},
  {len:4,cap:32,name:'Doppeldecker'}];

function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffle(a,R){for(let i=a.length-1;i>0;i--){const j=R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
const horiz=b=>b.dir==='r'||b.dir==='l';
function cellsOf(b){const o=[];for(let i=0;i<b.len;i++)o.push(horiz(b)?[b.c+i,b.r]:[b.c,b.r+i]);return o}
function front(b){const c=cellsOf(b);return b.dir==='r'||b.dir==='d'?c[c.length-1]:c[0]}
function pathOf(b,cols,rows){const [dx,dy]=D[b.dir];let [x,y]=front(b);const o=[];for(;;){x+=dx;y+=dy;if(x<0||y<0||x>=cols||y>=rows)return o;o.push([x,y])}}

// ---------- Inseln und Schwierigkeit ----------
// 22 Inseln (wie in world.js). Grundschwierigkeit steigt je Insel. Innerhalb einer Insel:
// letztes Level super schwierig, ca. 20 % schwierig, ca. 10 % super schwierig (aufgerundet), Rest normal.
const SIZES=[5,9,6,12,7,14,8,11,6,13,9,15,7,10,12,8,14,6,11,9,13,15];
const ISL=[];{let f=1;SIZES.forEach((s,k)=>{ISL.push({k,first:f,size:s});f+=s})}
function where(n){for(const x of ISL)if(n>=x.first&&n<x.first+x.size)return {k:x.k,i:n-x.first,s:x.size};return {k:21,i:0,s:1}}
const TIERS=ISL.map(({size:s})=>{
  const t=Array(s).fill(0),sup=Math.ceil(s*.1),hard=Math.round(s*.2);t[s-1]=2;
  const kinds=[...Array(hard).fill(1),...Array(sup-1).fill(2)],m=kinds.length;
  for(let j=0;j<m;j++){let p=Math.round((j+1)*(s-1)/(m+1));
    while(p>0&&(t[p]||t[p-1]||t[p+1]))p--;if(p<=0){p=Math.round((j+1)*(s-1)/(m+1));while(p<s-2&&(t[p]||t[p-1]||t[p+1]))p++}
    t[p]=kinds[j]}
  return t});
const tierOf=n=>{const {k,i}=where(n);return TIERS[k][i]};
// Spielelemente je Insel: Baustelle ab Insel 3, Schranke ab Insel 5, verdeckte Busse ab Insel 7,
// Fluss mit Fähre ab Insel 9, danach gemischt. Super schwierige Level bekommen ein Element mehr.
const INTRO=[['obs',2],['gate',4],['hidden',6],['river',8]];
const FIRST={};INTRO.forEach(([f,k])=>FIRST[f]=ISL[k].first);
function features(n){
  const {k}=where(n),tier=tierOf(n),R=rng(n*4243+7),f={};
  const known=INTRO.filter(([,kk])=>kk<=k).map(([x])=>x);
  if(!known.length)return f;
  const newest=INTRO.filter(([,kk])=>kk<=k).pop();
  if(k<10){if(newest[1]===k||R()<.6)f[newest[0]]=1;else f[known[R()*known.length|0]]=1}
  else{shuffle(known,R);known.slice(0,1+(R()*(k>15?2:1.6)|0)).forEach(x=>f[x]=1)}
  if(tier===2){const rest=known.filter(x=>!f[x]);if(rest.length)f[rest[R()*rest.length|0]]=1}
  return f;
}

// Zwei Wege: feste Regel ab Insel 4 (k=3), Weiche ab Insel 6 (k=5), danach in etwa jedem dritten Level
const LANE_INTRO={fixed:3,switch:5};
function lanesOf(n){
  const {k,i}=where(n),R=rng(n*911+3);
  if(k===3)return i===0?null:'fixed';
  if(k===5)return i===0?null:'switch';
  if(k<3||R()>.34)return null;
  return k>5&&R()<.5?'switch':'fixed';
}
// Schwierigkeit pro Level: Insel bestimmt die Grundstufe, die Stufe im Level legt drauf
function params(n){
  const {k}=where(n),tier=tierOf(n),g=k/21;
  const cols=Math.min(12,6+Math.round(6*Math.min(1,g*1.3))+tier),rows=Math.min(14,8+Math.round(6*Math.min(1,g*1.3))+tier);
  const w=g<.05?[.6,.4,0,0]:g<.12?[.45,.35,.2,0]:g<.3?[.38,.32,.18,.12]:[.3,.3,.22,.18];
  return {cols,rows,w,tier,
    dens:Math.min(.94,.72+.18*g+.04*tier),
    cap:Math.round((9+g*34)*(1+.2*tier)),
    colors:Math.min(8,3+Math.floor(g*7)+tier),
    bays:k<1?4:5,
    group:Math.min(5,1+Math.floor(g*4.5)),
    streets:g<.1?0:g<.45?1:2,
    cut:g<.12?0:g<.5?1:2,
    f:features(n),lanes:lanesOf(n)};
}

// Parkplatzform: Rechteck mit Durchfahrten (Straßen) und abgeschnittenen Ecken
function makeMask(p,R){
  const {cols,rows}=p,m=new Uint8Array(cols*rows).fill(1);
  for(let i=0;i<p.streets;i++){
    if(R()<.5&&cols>=8){const x=3+(R()*(cols-6)|0);for(let y=0;y<rows;y++)m[y*cols+x]=0}
    else if(!p.f.river){const y=3+(R()*(rows-6)|0);for(let x=0;x<cols;x++)m[y*cols+x]=0}
  }
  for(let i=0;i<p.cut;i++){
    const w=2+(R()*Math.max(1,cols/3)|0),h=2+(R()*Math.max(1,rows/4)|0),c=R()*4|0;
    const x0=c&1?cols-w:0,y0=c&2?rows-h:0;
    for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)m[y*cols+x]=0;
  }
  return m;
}

// ---------- Zeitabhängige Elemente (abhängig vom Zugzähler s.mv) ----------
const obsActive=(o,s)=>s.mv<o.t;
const gateOpen=(g,s)=>s.mv%g.k===g.k-1;          // offen bei jedem k-ten Zug
const ferryBank=s=>s.mv%2;                         // 0 = oberes Ufer, 1 = unteres Ufer
const riverSide=(b,L)=>b.r<L.river.r0?0:1;
function gateFor(b,L){
  for(const g of L.gates){if(g.side!==b.dir)continue;const v=horiz(b)?b.r:b.c;if(v>=g.a&&v<=g.b)return g}
  return null;
}
// Was hält den Bus auf? Andere Busse, aktive Baustelle, Fähre am falschen Ufer, geschlossene Schranke.
function blockAt(b,occ,L,s){
  const {cols,rows}=L.p,p=pathOf(b,cols,rows);
  for(let i=0;i<p.length;i++){
    const [x,y]=p[i],v=occ[y*cols+x];
    if(v>=0)return {k:i,id:v,len:p.length};
    if(s){
      for(const o of L.obs)if(obsActive(o,s)&&o.set.has(y*cols+x))return {k:i,obs:o,len:p.length};
      if(L.river&&(y===L.river.r0||y===L.river.r1)&&ferryBank(s)!==riverSide(b,L))return {k:i,ferry:true,len:p.length};
    }
  }
  if(s&&L.gates.length){const g=gateFor(b,L);if(g&&!gateOpen(g,s))return {k:p.length,gate:g,len:p.length}}
  return {k:-1,len:p.length};
}

// ---------- Levelbau ----------
// Jeder neue Bus braucht beim Platzieren freien Weg (nur andere Busse zählen) bis zum Rand.
// Rückwärts ausgeparkt ist das Level ohne Spielelemente immer lösbar; mit Elementen
// prüft die Lösungssuche jedes Level, bevor es verwendet wird.
function build(n,p,at){
  const R=rng(n*7919+at*104729+LVER*31);
  const {cols,rows}=p,mask=makeMask(p,R);
  let river=null;
  if(p.f.river){const r0=Math.floor(rows/2)-1;for(let x=0;x<cols;x++){mask[r0*cols+x]=0;mask[(r0+1)*cols+x]=0}river={r0,r1:r0+1}}
  const obs=[],gates=[],block=new Set();
  if(p.f.obs){
    const cnt=1+(R()*2|0)+(p.tier||0);
    for(let i=0;i<cnt;i++)for(let tr=0;tr<30;tr++){
      const w=1+(R()*2|0),h=w===1?2:1+(R()*2|0),x0=R()*(cols-w+1)|0,y0=R()*(rows-h+1)|0,set=new Set();
      let ok=true;for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){const k=y*cols+x;if(!mask[k]||block.has(k))ok=false;set.add(k)}
      if(!ok)continue;set.forEach(k=>block.add(k));obs.push({x:x0,y:y0,w,h,set,t:3+(R()*6|0)});break;
    }
  }
  if(p.f.gate){
    const cnt=1+(p.tier===2&&R()<.6?1:0);
    for(let i=0;i<cnt;i++){
      const side='rldu'[R()*4|0],along=side==='r'||side==='l'?rows:cols,len=3+(R()*3|0),a=R()*Math.max(1,along-len)|0;
      gates.push({side,a,b:Math.min(along-1,a+len-1),k:2+(R()*3|0)+(p.tier===2?1:0)});
    }
  }
  const cells=mask.reduce((a,v)=>a+v,0)-block.size;
  const avg=p.w.reduce((a,v,i)=>a+v*TYPES[i].len,0);
  const target=Math.min(Math.floor(cells*p.dens/avg),p.cap);
  const occ=new Array(cols*rows).fill(-1),buses=[];
  // Gewünschte Typen vorher auslosen, dann jeden Bus bis zu 400 Mal zu platzieren versuchen
  const pickType=()=>{let r=R();for(let i=0;i<4;i++){r-=p.w[i];if(r<0)return i}return 0};
  const want=Array.from({length:Math.ceil(target*1.15)},pickType);
  for(let wi=0,t=0;wi<want.length&&buses.length<target;t++){
    if(t>=400){wi++;t=0;continue}
    const ty=want[wi],len=TYPES[ty].len,dir='rldu'[R()*4|0],h=dir==='r'||dir==='l';
    const b={c:R()*(cols-(h?len-1:0))|0,r:R()*(rows-(h?0:len-1))|0,len,dir,type:ty};
    if(cellsOf(b).some(([x,y])=>!mask[y*cols+x]||block.has(y*cols+x)||occ[y*cols+x]>=0))continue;
    if(pathOf(b,cols,rows).some(([x,y])=>occ[y*cols+x]>=0))continue;
    b.id=buses.length;cellsOf(b).forEach(([x,y])=>occ[y*cols+x]=b.id);buses.push(b);wi++;t=-1;
  }
  const pal=shuffle([...Array(NCOL).keys()],R).slice(0,p.colors);
  const cl=shuffle(buses.map((_,i)=>pal[i%pal.length]),R);
  buses.forEach((b,i)=>{b.color=cl[i];b.cap=TYPES[b.type].cap;b.hidden=false});
  // Verdeckte Busse: ein Teil der anfangs zugeparkten Busse
  if(p.f.hidden){
    const blocked=buses.filter(b=>pathOf(b,cols,rows).some(([x,y])=>occ[y*cols+x]>=0));
    for(const b of blocked)if(R()<.45)b.hidden=true;
    if(blocked.length&&!blocked.some(b=>b.hidden))blocked[0].hidden=true;
  }
  // Fahrgäste: Busse in Ausparkreihenfolge, je "group" Busse gemischt, in Gruppen von 2–6
  const order=[...buses].reverse(),queue=[];
  for(let g=0;g<order.length;g+=p.group){
    const runs=[];
    order.slice(g,g+p.group).forEach(b=>{let l=b.cap;while(l>0){const s=Math.min(l,2+(R()*5|0));runs.push([b.color,s]);l-=s}});
    shuffle(runs,R).forEach(([c,s])=>{for(let i=0;i<s;i++)queue.push(c)});
  }
  let lanes=null;
  if(p.lanes==='fixed')lanes={mode:'fixed',pat:[1+(R()*4|0),1+(R()*4|0)]};
  if(p.lanes==='switch'){const A=[],B=[];let i=0;while(i<queue.length){let j=i;while(j<queue.length&&queue[j]===queue[i]&&j-i<6)j++;(R()<.5?A:B).push(...queue.slice(i,j));i=j}
    if(!A.length||!B.length){A.push(...B.splice(0,Math.floor(B.length/2)))}lanes={mode:'switch',A,B}}
  const shape=rng(n*271+at)()*6|0;
  return {n,v:LVER,p,mask,buses,queue,obs,gates,river,target,lanes,shape};
}
// Gültiger Bauversuch pro Level (vorab mit generateSlow berechnet, damit das Laden schnell ist).
// Zeichen = Versuchsnummer in Basis 36, "-" = Notfall ohne zeitabhängige Elemente.
// Nach jeder Änderung an build/params/features/solve neu berechnen (siehe tools/attempts.js).
const AT="000000000000000000000000000010000000000000000000010000000000000000000010000001000101000010000000000100040100010010000012180115011100410b017110080201402821141631002000200b0301b43120742103h0711d702519860256f007001g53b3a422";
function generateSlow(n){
  const p=params(n),feat=Object.keys(p.f).some(k=>k!=='hidden')||p.lanes==='switch';
  let best=-1,bestN=-1;
  for(let at=0;at<40;at++){
    const L=build(n,p,at);
    if(L.buses.length<L.target*.9&&at<39){if(!feat&&L.buses.length>bestN){best=at;bestN=L.buses.length}continue}
    if(feat){const r=solve(fresh(L),L,60000,Infinity);if(!r.path)continue}
    return at;
  }
  return feat?-1:best;
}
// Sonderlevel (Wochenevent, tägliche Herausforderung): Schwierigkeit wie Level "base", eigener Startwert "key".
// Ohne zeitabhängige Elemente und ohne Weiche, damit sie ohne Vorabprüfung immer lösbar sind.
function generateAlt(base,key,lanes){
  base=Math.max(1,Math.min(LEVELS,base));
  const p={...params(base),f:{},lanes:lanes||null};
  if(params(base).f.hidden)p.f.hidden=1;
  const L=build(base,p,1000+key);L.alt=key;return L;
}
function generate(n){
  const p=params(n),c=AT.length===LEVELS?AT[n-1]:null;
  const at=c===null?generateSlow(n):c==='-'?-1:parseInt(c,36);
  if(at>=0)return build(n,p,at);
  return build(n,{...p,f:p.f.hidden?{hidden:1}:{},lanes:p.lanes==='switch'?'fixed':p.lanes},0);
}

// ---------- Spielstand ----------
// gone[id]=1: Bus weg vom Parkplatz; bays[i]=[busId,besetzt]|null; qi: nächster Fahrgast;
// mv: Zugzähler; q (optional): geänderte Warteschlange nach einem Bonus
const Qof=(s,L)=>s.q||L.queue;
const isSw=L=>!!L.lanes&&L.lanes.mode==='switch';
const laneArr=(s,L,k)=>k?(s.qb||L.lanes.B):(s.qa||L.lanes.A);
const laneIdx=(s,k)=>k?s.ib:s.ia;
// Farbe des nächsten Fahrgasts (bei Weiche: vorne in der aktiven Schlange)
function fcol(s,L){if(isSw(L)){const a=laneArr(s,L,s.act),i=laneIdx(s,s.act);return i<a.length?a[i]:undefined}const Q=Qof(s,L);return Q[s.qi]}
const total=(s,L)=>isSw(L)?laneArr(s,L,0).length+laneArr(s,L,1).length:Qof(s,L).length;
// Feste Regel: Position j gehört zur Schlange (0 links, 1 rechts) nach dem Muster a links, b rechts
function laneOfPos(j,L){const [a,b]=L.lanes.pat,m=j%(a+b);return m<a?0:1}
function fresh(L){const s={gone:L.buses.map(()=>0),bays:Array(L.p.bays).fill(null),qi:0,mv:0};if(isSw(L)){s.ia=0;s.ib=0;s.act=0}normalize(s,L);return s}
const clone=s=>{const c={gone:s.gone.slice(),bays:s.bays.map(x=>x&&x.slice()),qi:s.qi,mv:s.mv};if(s.q)c.q=s.q;if(s.act!==undefined){c.ia=s.ia;c.ib=s.ib;c.act=s.act;if(s.qa)c.qa=s.qa;if(s.qb)c.qb=s.qb}return c};
function valid(s,L){return !!s&&Array.isArray(s.gone)&&s.gone.length===L.buses.length&&Array.isArray(s.bays)&&s.bays.length>=L.p.bays&&s.bays.length<=L.p.bays+MAXEXTRA&&(!s.q||Array.isArray(s.q))&&Number.isInteger(s.mv)&&s.qi>=0&&s.qi<=total(s,L)&&(!isSw(L)||(Number.isInteger(s.ia)&&Number.isInteger(s.ib)&&(s.act===0||s.act===1)))}
function occOf(s,L){const o=new Int16Array(L.p.cols*L.p.rows).fill(-1);for(const b of L.buses)if(!s.gone[b.id])for(const [x,y] of cellsOf(b))o[y*L.p.cols+x]=b.id;return o}
function anyExit(s,L){const occ=occOf(s,L);return L.buses.some(b=>!s.gone[b.id]&&blockAt(b,occ,L,s).k<0)}
// Kann gerade kein Bus fahren (nur wegen Schranke, Fähre oder Baustelle), vergehen Wartezüge.
function normalize(s,L){let w=0;while(w<24&&s.gone.includes(0)&&s.bays.includes(null)&&!anyExit(s,L)){s.mv++;w++}return w}

// Einsteigen bis niemand mehr passt; volle Busse fahren sofort ab
function settle(st,L,ev){
  const sw=isSw(L);
  for(;;){
    if(sw){const a=laneArr(st,L,st.act);if(laneIdx(st,st.act)>=a.length){const o=laneArr(st,L,1-st.act);if(laneIdx(st,1-st.act)<o.length){st.act^=1;ev.push(['s'])}else break}}
    const c=fcol(st,L);if(c===undefined)break;
    const i=st.bays.findIndex(x=>x&&L.buses[x[0]].color===c&&x[1]<L.buses[x[0]].cap);
    if(i<0)break;
    st.bays[i][1]++;st.qi++;
    if(sw){if(st.act)st.ib++;else st.ia++}
    ev.push(['b',i,sw?st.act:0]);
    if(st.bays[i][1]===L.buses[st.bays[i][0]].cap){st.bays[i]=null;ev.push(['d',i])}
  }
}
// Weiche umstellen (nur bei zwei Wegen mit Weiche); kostet keinen Zug
function toggleLane(s,L){
  if(!isSw(L))return null;
  const st=clone(s),ev=[['s']];st.act^=1;settle(st,L,ev);
  return {st,ev};
}
function apply(s,id,L){
  const st=clone(s),ev=[],slot=st.bays.indexOf(null);
  if(slot<0||st.gone[id])return null;
  st.gone[id]=1;st.bays[slot]=[id,0];settle(st,L,ev);st.mv++;
  const wait=normalize(st,L);
  return {st,ev,slot,wait};
}
const won=(s,L)=>s.qi>=total(s,L);
// Verloren: alle Buchten belegt und niemand kann einsteigen (bei Weiche auch nicht aus der anderen Schlange)
function otherCanBoard(s,L){if(!isSw(L))return false;const k=1-s.act,a=laneArr(s,L,k),i=laneIdx(s,k);return i<a.length&&s.bays.some(x=>x&&L.buses[x[0]].color===a[i]&&x[1]<L.buses[x[0]].cap)}
const lost=(s,L)=>!won(s,L)&&!s.bays.includes(null)&&!otherCanBoard(s,L);

// ---------- Boni (ohne Zug; geben {st,ev} oder null zurück) ----------
function addBay(s,L){
  if(s.bays.length>=L.p.bays+MAXEXTRA)return null;
  const st=clone(s);st.bays.push(null);normalize(st,L);return {st,ev:[]};
}
// Bus verschwindet samt seinen (noch nicht eingestiegenen) Fahrgästen: die vordersten seiner Farbe
function removeBus(s,id,L){
  const st=clone(s),b=L.buses[id],bi=st.bays.findIndex(x=>x&&x[0]===id);
  let need;
  if(bi>=0){need=b.cap-st.bays[bi][1];st.bays[bi]=null}
  else if(!st.gone[id]){need=b.cap;st.gone[id]=1}
  else return null;
  if(isSw(L)){
    for(const k of[st.act,1-st.act]){const A=laneArr(st,L,k).slice();for(let j=laneIdx(st,k);j<A.length&&need>0;)if(A[j]===b.color){A.splice(j,1);need--}else j++;if(k)st.qb=A;else st.qa=A}
  }else{
    const Q=Qof(s,L).slice();
    for(let j=st.qi;j<Q.length&&need>0;)if(Q[j]===b.color){Q.splice(j,1);need--}else j++;
    st.q=Q;
  }
  const ev=[];settle(st,L,ev);normalize(st,L);
  return {st,ev,bay:bi};
}
// Wartende (aus den nächsten "win"), die in geparkte Busse passen, rücken nach vorn
function sortQueue(s,L,win=60){
  const st=clone(s),sw=isSw(L),k=sw?st.act:0,Q=sw?laneArr(s,L,k):Qof(s,L),start=sw?laneIdx(st,k):st.qi,free={},head=[],rest=[];
  for(const x of st.bays)if(x){const b=L.buses[x[0]];free[b.color]=(free[b.color]||0)+b.cap-x[1]}
  for(let j=start;j<Q.length;j++){const c=Q[j];if(j<start+win&&free[c]>0){free[c]--;head.push(c)}else rest.push(c)}
  if(!head.length)return null;
  const nq=Q.slice(0,start).concat(head,rest);
  if(sw){if(k)st.qb=nq;else st.qa=nq}else st.q=nq;const ev=[];settle(st,L,ev);normalize(st,L);
  return {st,ev};
}

// ---------- Lösungssuche ----------
// Schnellweg: Busse in umgekehrter Bau-Reihenfolge, sofern sie gerade fahren dürfen.
// Sonst Tiefensuche: Ziel ist ein Bus in der Farbe des nächsten Fahrgasts samt allen Bussen
// in seinem Weg; zusätzlich andere fahrbare Busse, damit Zeit vergehen kann.
// Weiche: stellt um, wenn vorne in der anderen Schlange jemand sofort einsteigen kann
function greedyToggle(s,L,path){
  if(!isSw(L))return s;
  for(let g=0;g<200&&!won(s,L);g++){
    const k=1-s.act,a=laneArr(s,L,k),i=laneIdx(s,k);if(i>=a.length)break;
    const c=a[i];if(!s.bays.some(x=>x&&L.buses[x[0]].color===c&&x[1]<L.buses[x[0]].cap))break;
    const ac=fcol(s,L);if(ac!==undefined&&s.bays.some(x=>x&&L.buses[x[0]].color===ac&&x[1]<L.buses[x[0]].cap))break;
    s=toggleLane(s,L).st;path.push('S');
  }
  return s;
}
// Lösungssuche. Ein Schritt ist eine Busnummer oder 'S' (Weiche umstellen).
// Schnellwege: umgekehrte Bau-Reihenfolge bzw. zuletzt gefundener Weg, jeweils mit Weichen-Automatik.
function solve(s0,L,budget=400000,ms=2500){
  const fast=order=>{let s=greedyToggle(s0,L,[]);const path=[];s=s0;s=greedyToggle(s,L,path);
    for(const i of order){if(!s||won(s,L))break;if(i==='S'){s=toggleLane(s,L).st;path.push('S');continue}if(s.gone[i])continue;
      if(blockAt(L.buses[i],occOf(s,L),L,s).k>=0)return null;const r=apply(s,i,L);if(!r)return null;s=r.st;path.push(i);s=greedyToggle(s,L,path)}
    return s&&won(s,L)?path:null};
  {const p=fast(L.buses.map(b=>b.id).reverse());if(p)return {path:p,exhausted:false}}
  if(L.sol){const p=fast(L.sol.filter(x=>x!=='S'));if(p)return {path:p,exhausted:false}}
  const sw=isSw(L),seen=new Set(),{cols,rows}=L.p,t0=Date.now();let nodes=0;
  const paths=L.buses.map(b=>pathOf(b,cols,rows));
  function rec(s){
    if(won(s,L))return [];
    const free=s.bays.filter(x=>!x).length;
    if(++nodes>budget||(nodes%2000===0&&Date.now()-t0>ms&&(nodes=budget+1)))return null;
    const k=s.gone.join('')+'|'+s.qi+'|'+s.mv+'|'+s.bays.join(';')+(sw?'|'+s.ia+','+s.ib+','+s.act:'');
    if(seen.has(k))return null;seen.add(k);
    const fc=fcol(s,L);
    // Bei Weiche: erst prüfen, ob Umstellen sofort hilft
    const tryToggle=()=>{if(!sw)return null;const o=1-s.act;if(laneIdx(s,o)>=laneArr(s,L,o).length)return null;const r=rec(toggleLane(s,L).st);if(r){r.unshift('S');return r}return null};
    if(sw){const o=1-s.act,a=laneArr(s,L,o),i=laneIdx(s,o);if(i<a.length&&s.bays.some(x=>x&&L.buses[x[0]].color===a[i]&&x[1]<L.buses[x[0]].cap)){const r=tryToggle();if(r)return r}}
    if(!free){return sw?tryToggle():null}
    const occ=occOf(s,L),targets=[],Q=sw?laneArr(s,L,s.act):Qof(s,L),q0=sw?laneIdx(s,s.act):s.qi,N=Q.length;
    const seats={},soon={},cnt={};
    for(const x of s.bays)if(x){const b=L.buses[x[0]];seats[b.color]=(seats[b.color]||0)+b.cap-x[1]}
    for(let j=q0;j<N&&j<q0+200;j++){const c=Q[j];cnt[c]=(cnt[c]||0)+1;if(soon[c]===undefined&&cnt[c]>(seats[c]||0))soon[c]=j-q0}
    const cost=v=>{const c=L.buses[v].color;return c===fc?0:1+(soon[c]===undefined?200:soon[c])/40};
    const can=id=>blockAt(L.buses[id],occ,L,s).k<0;
    for(const b of L.buses){
      if(s.gone[b.id]||b.color!==fc)continue;
      const vis=new Set([b.id]),st=[b.id],ready=[];let other=0,w=0;
      while(st.length){const id=st.pop();let blocked=false;
        for(const [x,y] of paths[id]){const v=occ[y*cols+x];if(v>=0){blocked=true;if(!vis.has(v)){vis.add(v);st.push(v);if(L.buses[v].color!==fc)other++;w+=cost(v)}}}
        if(!blocked&&can(id))ready.push(id)}
      if(other<free)targets.push([w,ready]);
    }
    if(!targets.length&&!sw)return null;
    targets.sort((a,b)=>a[0]-b[0]);
    const tried=new Set();
    const tryId=id=>{if(tried.has(id))return null;tried.add(id);const r=rec(apply(s,id,L).st);if(r){r.unshift(id);return r}return null};
    for(const [,ready] of targets){ready.sort((a,b)=>cost(a)-cost(b));for(const id of ready){const r=tryId(id);if(r)return r}}
    if(sw){const r=tryToggle();if(r)return r}
    if(L.obs.length||L.gates.length||L.river||sw){
      const rest=L.buses.filter(b=>!s.gone[b.id]&&!tried.has(b.id)&&can(b.id)).map(b=>b.id).sort((a,b)=>cost(a)-cost(b));
      for(const id of rest){const r=tryId(id);if(r)return r}
    }
    return null;
  }
  const r=rec(s0);
  if(r&&!s0.q&&!s0.qa&&!s0.qb)L.sol=r;
  return {path:r,exhausted:nodes>budget};
}

G.BP={generateAlt,isSw,laneArr,laneIdx,fcol,total,laneOfPos,toggleLane,LANE_INTRO,SIZES,ISL,where,tierOf,TIERS,generateSlow,LVER,D,LEVELS,NCOL,MAXEXTRA,TYPES,FIRST,features,params,generate,cellsOf,pathOf,horiz,Qof,fresh,clone,valid,occOf,blockAt,anyExit,apply,won,lost,solve,addBay,removeBus,sortQueue,obsActive,gateOpen,gateFor,ferryBank};
})(typeof self!=='undefined'?self:globalThis);
