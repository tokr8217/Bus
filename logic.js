// Busparkplatz: Spiellogik ohne Darstellung (Level bauen, Züge, Lösungssuche)
(function(G){
const D={r:[1,0],l:[-1,0],d:[0,1],u:[0,-1]};
const LEVELS=220, NCOL=8;

function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffle(a,R){for(let i=a.length-1;i>0;i--){const j=R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
const horiz=b=>b.dir==='r'||b.dir==='l';
function cellsOf(b){const o=[];for(let i=0;i<b.len;i++)o.push(horiz(b)?[b.c+i,b.r]:[b.c,b.r+i]);return o}
function front(b){const c=cellsOf(b);return b.dir==='r'||b.dir==='d'?c[c.length-1]:c[0]}
function pathOf(b,cols,rows){const [dx,dy]=D[b.dir];let [x,y]=front(b);const o=[];for(;;){x+=dx;y+=dy;if(x<0||y<0||x>=cols||y>=rows)return o;o.push([x,y])}}

// Schwierigkeit pro Level. Level 1–20 bleiben exakt wie in Version 1.
function params(n){
  if(n<=20){
    const cols=Math.min(5+Math.floor(n/6),7), rows=Math.min(6+Math.floor(n/4),9);
    return {cols,rows,
      target:Math.min(3+n,Math.floor(cols*rows*.85/2.4)),
      colors:Math.min(3+Math.floor((n-1)/3),8),
      bays:n<10?4:5,
      group:n<=2?1:n<=8?2:n<=14?3:4,
      long:n<4?0:Math.min(.15+n*.02,.5)};
  }
  // Level 21–220: sanft steigend, jedes Level x1 ist ein leichteres Level zum Durchatmen
  const t=(n-21)/199;
  let cols=t<.25?7:8, rows=t<.4?9:10, colors=t<.15?7:8,
      group=t<.3?3:t<.8?4:5, long=.45+.1*t, dens=.85+.1*t;
  if(n%10===1){cols=6;rows=8;colors=5;group=2;dens=.78}
  return {cols,rows,target:Math.floor(cols*rows*dens/(2+long)),colors,bays:5,group,long};
}

// Levelbau: Jeder neue Bus braucht beim Platzieren freie Ausfahrt.
// Rückwärts ausgeparkt ist damit jedes Level lösbar.
function generate(n){
  const p=params(n);let best=null;
  for(let at=0;at<60;at++){
    const R=rng(n*7919+at*104729+1);
    const occ=new Array(p.cols*p.rows).fill(-1),buses=[];
    for(let t=0;t<5000&&buses.length<p.target;t++){
      const len=R()<p.long?3:2,dir='rldu'[R()*4|0],h=dir==='r'||dir==='l';
      const b={c:R()*(p.cols-(h?len-1:0))|0,r:R()*(p.rows-(h?0:len-1))|0,len,dir};
      if(cellsOf(b).some(([x,y])=>occ[y*p.cols+x]>=0))continue;
      if(pathOf(b,p.cols,p.rows).some(([x,y])=>occ[y*p.cols+x]>=0))continue;
      b.id=buses.length;cellsOf(b).forEach(([x,y])=>occ[y*p.cols+x]=b.id);buses.push(b);
    }
    if(!best||buses.length>best.buses.length)best={buses,R};
    if(buses.length>=p.target)break;
  }
  const {buses,R}=best;
  const pal=shuffle([...Array(NCOL).keys()],R).slice(0,p.colors);
  const cl=shuffle(buses.map((_,i)=>pal[i%pal.length]),R);
  buses.forEach((b,i)=>{b.color=cl[i];b.cap=b.len*2});
  // Fahrgäste: Busse in Ausparkreihenfolge, je "group" Busse gemischt.
  // Mit bays >= group bleibt das Level lösbar.
  const order=[...buses].reverse(),queue=[];
  for(let g=0;g<order.length;g+=p.group){
    const runs=[];
    order.slice(g,g+p.group).forEach(b=>{let l=b.cap;while(l>0){const s=Math.min(l,1+(R()*3|0));runs.push([b.color,s]);l-=s}});
    shuffle(runs,R).forEach(([c,s])=>{for(let i=0;i<s;i++)queue.push(c)});
  }
  return {n,p,buses,queue};
}

// Spielstand: gone[id]=1 wenn Bus weg vom Parkplatz, bays[i]=[busId,besetzt]|null, qi=Index des nächsten Fahrgasts
// q (optional): geänderte Warteschlange nach einem Bonus; sonst gilt L.queue
const MAXEXTRA=2;
const Qof=(s,L)=>s.q||L.queue;
const fresh=L=>({gone:L.buses.map(()=>0),bays:Array(L.p.bays).fill(null),qi:0});
const clone=s=>{const c={gone:s.gone.slice(),bays:s.bays.map(x=>x&&x.slice()),qi:s.qi};if(s.q)c.q=s.q;return c};
function valid(s,L){return !!s&&Array.isArray(s.gone)&&s.gone.length===L.buses.length&&Array.isArray(s.bays)&&s.bays.length>=L.p.bays&&s.bays.length<=L.p.bays+MAXEXTRA&&(!s.q||Array.isArray(s.q))&&s.qi>=0&&s.qi<=Qof(s,L).length}
function occOf(s,L){const o=new Int16Array(L.p.cols*L.p.rows).fill(-1);for(const b of L.buses)if(!s.gone[b.id])for(const [x,y] of cellsOf(b))o[y*L.p.cols+x]=b.id;return o}
function blockAt(b,occ,L){const p=pathOf(b,L.p.cols,L.p.rows);for(let i=0;i<p.length;i++){const v=occ[p[i][1]*L.p.cols+p[i][0]];if(v>=0)return {k:i,id:v,len:p.length}}return {k:-1,len:p.length}}

// Einsteigen bis niemand mehr passt; volle Busse fahren sofort ab
function settle(st,L,ev){
  const Q=Qof(st,L);
  while(st.qi<Q.length){
    const c=Q[st.qi];
    const i=st.bays.findIndex(x=>x&&L.buses[x[0]].color===c&&x[1]<L.buses[x[0]].cap);
    if(i<0)break;
    st.bays[i][1]++;st.qi++;ev.push(['b',i]);
    if(st.bays[i][1]===L.buses[st.bays[i][0]].cap){st.bays[i]=null;ev.push(['d',i])}
  }
}
function apply(s,id,L){
  const st=clone(s),ev=[],slot=st.bays.indexOf(null);
  if(slot<0||st.gone[id])return null;
  st.gone[id]=1;st.bays[slot]=[id,0];settle(st,L,ev);
  return {st,ev,slot};
}
const won=(s,L)=>s.qi>=Qof(s,L).length;

// Boni. Jede Funktion gibt {st,ev} zurück oder null, wenn sie gerade nichts bewirkt.
// Kran: apply() prüft keinen Weg, der Bus wird also auch zugeparkt herausgehoben.
function addBay(s,L){
  if(s.bays.length>=L.p.bays+MAXEXTRA)return null;
  const st=clone(s);st.bays.push(null);return {st,ev:[]};
}
// Bus verschwindet samt seinen (noch nicht eingestiegenen) Fahrgästen.
// Entfernt werden die vordersten Wartenden seiner Farbe.
function removeBus(s,id,L){
  const st=clone(s),b=L.buses[id],bi=st.bays.findIndex(x=>x&&x[0]===id);
  let need;
  if(bi>=0){need=b.cap-st.bays[bi][1];st.bays[bi]=null}
  else if(!st.gone[id]){need=b.cap;st.gone[id]=1}
  else return null;
  const Q=Qof(s,L).slice();
  for(let j=st.qi;j<Q.length&&need>0;)if(Q[j]===b.color){Q.splice(j,1);need--}else j++;
  st.q=Q;const ev=[];settle(st,L,ev);
  return {st,ev,bay:bi};
}
// Wartende (aus den nächsten "win"), die in geparkte Busse passen, rücken nach vorn
function sortQueue(s,L,win=30){
  const st=clone(s),Q=Qof(s,L),free={},head=[],rest=[];
  for(const x of st.bays)if(x){const b=L.buses[x[0]];free[b.color]=(free[b.color]||0)+b.cap-x[1]}
  for(let j=st.qi;j<Q.length;j++){const c=Q[j];if(j<st.qi+win&&free[c]>0){free[c]--;head.push(c)}else rest.push(c)}
  if(!head.length)return null;
  st.q=Q.slice(0,st.qi).concat(head,rest);const ev=[];settle(st,L,ev);
  return {st,ev};
}
const lost=(s,L)=>!won(s,L)&&!s.bays.includes(null);

// Lösungssuche: Es wird nur geparkt, was der nächste Fahrgast braucht.
// Ziel ist ein Bus in der Farbe des nächsten Fahrgasts; vorher müssen alle
// Busse in seinem Weg (rekursiv) heraus. Kandidaten sind die gerade freien
// Busse dieser Wege. Gemerkte Zustände werden nicht doppelt untersucht.
function solve(s0,L,budget=40000){
  const Q=Qof(s0,L),N=Q.length,seen=new Set(),{cols,rows}=L.p;let nodes=0;
  const paths=L.buses.map(b=>pathOf(b,cols,rows));
  function rec(s){
    if(s.qi>=N)return [];
    const free=s.bays.filter(x=>!x).length;
    if(!free||++nodes>budget)return null;
    const k=s.gone.join('')+'|'+s.qi+'|'+s.bays.join(';');
    if(seen.has(k))return null;seen.add(k);
    const occ=occOf(s,L),fc=Q[s.qi],targets=[];
    for(const b of L.buses){
      if(s.gone[b.id]||b.color!==fc)continue;
      const vis=new Set([b.id]),st=[b.id],ready=[];let other=0;
      while(st.length){const id=st.pop();let blocked=false;
        for(const [x,y] of paths[id]){const v=occ[y*cols+x];if(v>=0){blocked=true;if(!vis.has(v)){vis.add(v);st.push(v);if(L.buses[v].color!==fc)other++}}}
        if(!blocked)ready.push(id)}
      if(other<free)targets.push([other,ready]);
    }
    targets.sort((a,b)=>a[0]-b[0]);
    const tried=new Set();
    for(const [,ready] of targets){
      ready.sort((a,b)=>(L.buses[b].color===fc)-(L.buses[a].color===fc));
      for(const id of ready){
        if(tried.has(id))continue;tried.add(id);
        const r=rec(apply(s,id,L).st);
        if(r){r.unshift(id);return r}
      }
    }
    return null;
  }
  const r=rec(s0);
  return {path:r,exhausted:nodes>budget};
}

G.BP={D,LEVELS,NCOL,MAXEXTRA,params,generate,cellsOf,pathOf,horiz,Qof,fresh,clone,valid,occOf,blockAt,apply,won,lost,solve,addBay,removeBus,sortQueue};
})(typeof self!=='undefined'?self:globalThis);
