// Busparkplatz: Inseln, Themen und deren Grafiken (realistischer Stil, alles im Code gezeichnet)
(function(G){
const SIZES=[5,9,6,12,7,14,8,11,6,13,9,15,7,10,12,8,14,6,11,9,13,15];   // 22 Inseln, zusammen 220 Level
const ORDER=['stadt','strand','wald','hafen','wueste','herbst','schnee','tropen','berge','vulkan','nacht'];
const NAMES=['Sonnenstadt','Muschelstrand','Tannenwald','Leuchtturmhafen','Kaktuswüste','Ahornhügel','Schneedorf','Palmenbucht','Alpental','Feuerberg','Lichterstadt',
             'Abendstadt','Abendstrand','Dämmerwald','Abendhafen','Dünenabend','Herbstabend','Winterabend','Tropenabend','Alpenglühen','Glutberg','Morgenstadt'];

// Grundfarben und Belag je Thema
const T={
  stadt: {ground:'#5f7a43',sky:['#7fb6d9','#a9d3ea'],stop:'pave',walk:['#ebe5d6','#f7f3ea'],bay:'#3f444d',tools:['#2c3440','#1d232c'],deco:['tree','tree','bush'],land:'city'},
  strand:{ground:'#dcc58f',sky:['#5fb8e8','#a8e0f5'],stop:'wood',walk:['#c69a5e','#dcb57a'],bay:'#4a4f57',tools:['#1f5672','#143c50'],deco:['palm','umbrella','shell'],land:'beach'},
  wald:  {ground:'#3d6531',sky:['#86b9cf','#bcdbe6'],stop:'gravel',walk:['#b8a785','#d6c9ab'],bay:'#3c4038',tools:['#2e3d2a','#1f2a1c'],deco:['pine','tree','pine'],land:'forest'},
  hafen: {ground:'#7b858d',sky:['#7aa9c9','#b5d3e4'],stop:'cobble',walk:['#c3c6c9','#e0e2e4'],bay:'#3b4047',tools:['#23384d','#172636'],deco:['crate','bollard','crate'],land:'lighthouse'},
  wueste:{ground:'#d6ad6c',sky:['#79b7e0','#cfe6f1'],stop:'sandstone',walk:['#d3b17c','#ead0a2'],bay:'#55504a',tools:['#6b4a2a','#4d331c'],deco:['cactus','rock','cactus'],land:'desert'},
  herbst:{ground:'#6d7334',sky:['#8fb3c9','#d3e1e6'],stop:'pave',walk:['#e2d6bf','#f2eadb'],bay:'#45423c',tools:['#5a3420','#3e2416'],deco:['autumn','autumn','bush'],land:'autumn'},
  schnee:{ground:'#e9f0f5',sky:['#9cc2dc','#dde9f1'],stop:'ice',walk:['#c9dbe6','#f1f7fb'],bay:'#4b5560',tools:['#3a5670','#27405a'],deco:['snowpine','snowpine','rock'],land:'snow'},
  tropen:{ground:'#4b8f3a',sky:['#4fb4e6','#a4def3'],stop:'wood',walk:['#b78a52','#cfa56c'],bay:'#3f4640',tools:['#0f5e5a','#0a4542'],deco:['palm','flower','palm'],land:'tropic'},
  berge: {ground:'#76845f',sky:['#6fa7d1','#c6dceb'],stop:'stone',walk:['#b3b6b0','#d3d5cf'],bay:'#40453f',tools:['#3d4650','#2a3138'],deco:['rock','pine','rock'],land:'mountain'},
  vulkan:{ground:'#3a3230',sky:['#8a9bab','#c9c2b8'],stop:'basalt',walk:['#6b6360','#8a817d'],bay:'#2f2b2a',tools:['#4a1f14','#33150d'],deco:['lava','rock','lava'],land:'volcano'},
  nacht: {ground:'#2f3d2f',sky:['#141b33','#2d3a63'],stop:'pave',walk:['#8f8a80','#b3ad9f'],bay:'#2c3038',tools:['#1a1f33','#10131f'],deco:['lamp','tree','lamp'],land:'citynight',tint:'rgba(15,25,80,.22)',clouds:'#7d8aa8'}};
const VAR={
  tag:{},
  abend:{sky:['#f08a52','#ffd08f'],tint:'rgba(255,120,40,.12)',clouds:'#ffe0c4'},
  morgen:{sky:['#e9a9c2','#cde2f5'],tint:'rgba(255,170,200,.08)',clouds:'#fff0f5'}};

const ISLANDS=[];{let first=1;SIZES.forEach((n,i)=>{const theme=ORDER[i%11],v=i<11?'tag':theme==='nacht'?'morgen':'abend';
  ISLANDS.push({i,name:NAMES[i],theme,v,first,last:first+n-1,size:n});first+=n})}
const islandOf=n=>ISLANDS.find(x=>n>=x.first&&n<=x.last);
function look(isl){const t=T[isl.theme],v=VAR[isl.v];return {...t,...v,sky:v.sky||t.sky,tint:v.tint||t.tint||'',clouds:v.clouds||t.clouds||'#ffffff'}}

// ---------- Zeichenbausteine (SVG, Ansicht von oben) ----------
function rng(a){return()=>{a=a*16807%2147483647;return a/2147483647}}
let uid=0;
const sh=(x,y,r,o=.28)=>`<ellipse cx="${x+r*.25}" cy="${y+r*.35}" rx="${r*1.05}" ry="${r*.95}" fill="#000" opacity="${o}"/>`;
function crown(x,y,r,c1,c2,c3){const id='g'+(uid++);return `<defs><radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${c1}"/><stop offset=".6" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></radialGradient></defs>`+sh(x,y,r)+
  `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/><circle cx="${x-r*.35}" cy="${y-r*.1}" r="${r*.55}" fill="${c1}" opacity=".35"/><circle cx="${x+r*.3}" cy="${y+r*.3}" r="${r*.5}" fill="${c3}" opacity=".35"/>`}
const DECO={
  tree:(x,y,r)=>crown(x,y,r,'#8fc46a','#4f8a35','#2c5420'),
  bush:(x,y,r)=>crown(x,y,r*.6,'#9acb73','#5a9440','#33602a'),
  autumn:(x,y,r,R)=>{const c=[['#ffc36b','#e8801c','#9a4510'],['#ff8a6b','#d0401c','#7a1f0c'],['#f5dd6b','#d1a21c','#7f5a0c']][R()*3|0];return crown(x,y,r,...c)},
  pine:(x,y,r,R,snow)=>{let s=sh(x,y,r*.9);for(let k=0;k<3;k++){const rr=r*(1-k*.28),n=9;let d='';for(let i=0;i<n*2;i++){const a=i*Math.PI/n+k*.3,q=i%2?rr*.55:rr;d+=(i?'L':'M')+(x+q*Math.cos(a)).toFixed(1)+' '+(y+q*Math.sin(a)).toFixed(1)}
    s+=`<path d="${d}z" fill="${['#24542d','#2f6a38','#3c7f45'][k]}"/>`+(snow?`<path d="${d}z" fill="#fff" opacity="${.3+k*.2}" transform="translate(${x} ${y}) scale(.72) translate(${-x} ${-y})"/>`:'')}return s+`<circle cx="${x}" cy="${y}" r="${r*.12}" fill="${snow?'#fff':'#4a7d3f'}"/>`},
  snowpine:(x,y,r,R)=>DECO.pine(x,y,r,R,true),
  palm:(x,y,r,R)=>{let s=sh(x,y,r*.8,.22);const n=7,o=R()*6;for(let i=0;i<n;i++){const a=o+i*2*Math.PI/n;s+=`<ellipse cx="${x+Math.cos(a)*r*.55}" cy="${y+Math.sin(a)*r*.55}" rx="${r*.55}" ry="${r*.17}" transform="rotate(${a*180/Math.PI} ${x+Math.cos(a)*r*.55} ${y+Math.sin(a)*r*.55})" fill="${i%2?'#3f8a2e':'#5aa83d'}"/>`}return s+`<circle cx="${x}" cy="${y}" r="${r*.16}" fill="#7a5a30"/>`},
  umbrella:(x,y,r,R)=>{const c=['#e03131','#1971c2','#f08c00'][R()*3|0];let s=sh(x,y,r*.8,.25);for(let i=0;i<8;i++){const a1=i*Math.PI/4,a2=a1+Math.PI/4;s+=`<path d="M${x} ${y}L${x+r*.8*Math.cos(a1)} ${y+r*.8*Math.sin(a1)}A${r*.8} ${r*.8} 0 0 1 ${x+r*.8*Math.cos(a2)} ${y+r*.8*Math.sin(a2)}z" fill="${i%2?'#fff':c}"/>`}return s+`<rect x="${x+r*.9}" y="${y-r*.2}" width="${r*.9}" height="${r*.45}" rx="2" fill="#f4f1e8" opacity=".9"/>`},
  shell:(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r*.18}" fill="#f6e7d8"/><circle cx="${x+r*.4}" cy="${y+r*.2}" r="${r*.12}" fill="#f2c9b0"/>`,
  flower:(x,y,r,R)=>{let s='';for(let i=0;i<6;i++){const c=['#ff6fb1','#ffd43b','#ff8a1f','#fff'][R()*4|0];s+=`<circle cx="${x+(R()-.5)*r*1.6}" cy="${y+(R()-.5)*r*1.6}" r="${r*.13}" fill="${c}"/>`}return crown(x,y,r*.5,'#7cc35a','#3f8a2e','#25561c')+s},
  cactus:(x,y,r)=>{const id='g'+(uid++);return `<defs><radialGradient id="${id}" cx=".35" cy=".3"><stop offset="0" stop-color="#8fc47a"/><stop offset="1" stop-color="#2f6b3a"/></radialGradient></defs>`+sh(x,y,r*.5)+
    `<circle cx="${x}" cy="${y}" r="${r*.45}" fill="url(#${id})"/><circle cx="${x-r*.55}" cy="${y+r*.1}" r="${r*.25}" fill="url(#${id})"/><circle cx="${x+r*.5}" cy="${y-r*.15}" r="${r*.25}" fill="url(#${id})"/>`+
    `<path d="M${x-r*.45} ${y}h${r*.9}M${x} ${y-r*.45}v${r*.9}" stroke="#2a5a30" stroke-width="1" opacity=".6"/>`},
  rock:(x,y,r)=>{const id='g'+(uid++);return `<defs><radialGradient id="${id}" cx=".35" cy=".3"><stop offset="0" stop-color="#d9d6cf"/><stop offset=".6" stop-color="#8f8b84"/><stop offset="1" stop-color="#5a5650"/></radialGradient></defs>`+sh(x,y,r*.6)+
    `<path d="M${x-r*.6} ${y+r*.1}Q${x-r*.5} ${y-r*.5} ${x} ${y-r*.55}Q${x+r*.6} ${y-r*.45} ${x+r*.6} ${y+r*.05}Q${x+r*.4} ${y+r*.5} ${x-r*.1} ${y+r*.45}Q${x-r*.55} ${y+r*.45} ${x-r*.6} ${y+r*.1}z" fill="url(#${id})"/>`},
  lava:(x,y,r)=>`<path d="M${x-r} ${y}q${r*.4} ${-r*.3} ${r*.7} 0t${r*.6} ${r*.2}t${r*.7} ${-r*.4}" stroke="#ff7a1a" stroke-width="${r*.12}" fill="none" opacity=".9"/><path d="M${x-r} ${y}q${r*.4} ${-r*.3} ${r*.7} 0t${r*.6} ${r*.2}t${r*.7} ${-r*.4}" stroke="#ffd35a" stroke-width="${r*.04}" fill="none"/>`,
  lamp:(x,y,r)=>{const id='g'+(uid++);return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="#fff3b0" stop-opacity=".9"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r*1.3}" fill="url(#${id})"/><circle cx="${x}" cy="${y}" r="${r*.16}" fill="#2a2f3a"/><circle cx="${x}" cy="${y}" r="${r*.09}" fill="#fff8d0"/>`},
  crate:(x,y,r)=>sh(x,y,r*.5)+`<rect x="${x-r*.45}" y="${y-r*.45}" width="${r*.9}" height="${r*.9}" fill="#a47148" stroke="#6b4426" stroke-width="1.2"/><path d="M${x-r*.45} ${y-r*.15}h${r*.9}M${x-r*.45} ${y+r*.15}h${r*.9}" stroke="#7d5330" stroke-width="1"/>`,
  bollard:(x,y,r)=>sh(x,y,r*.25)+`<circle cx="${x}" cy="${y}" r="${r*.22}" fill="#30353c"/><circle cx="${x-r*.06}" cy="${y-r*.06}" r="${r*.09}" fill="#6b737c"/>`};
const noise=(op,freq=.9)=>`<filter id="n"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${op} 0"/></filter>`;
const uri=svg=>`url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

// Untergrund um den Parkplatz: Grundfarbe, Struktur und Deko (wiederholt)
function groundBg(lk,seed){
  uid=0;const R=rng(seed*97+11),W=200;let s='';
  const spots=[[40,45,22],[150,140,18],[150,40,12],[60,160,14]];
  spots.forEach(([x,y,r],i)=>{s+=DECO[lk.deco[i%lk.deco.length]](x,y,r,R)});
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}">${noise(.18,.6)}<rect width="${W}" height="${W}" fill="${lk.ground}"/><rect width="${W}" height="${W}" filter="url(#n)"/>${s}</svg>`);
}
// Belag der Haltestelle
function stopBg(lk){
  const t=lk.stop,k={
    pave:'repeating-linear-gradient(90deg,transparent 0 31px,rgba(0,0,0,.07) 31px 32px),repeating-linear-gradient(transparent 0 31px,rgba(0,0,0,.07) 31px 32px),linear-gradient(#d8d2c4,#c9c1b0)',
    wood:'repeating-linear-gradient(transparent 0 15px,rgba(60,30,10,.35) 15px 16px),repeating-linear-gradient(90deg,rgba(255,255,255,.05) 0 40px,rgba(0,0,0,.05) 40px 80px),linear-gradient(#b98a57,#9c6f40)',
    gravel:'radial-gradient(circle,rgba(0,0,0,.12) 1px,transparent 1.6px) 0 0/7px 7px,radial-gradient(circle,rgba(255,255,255,.25) 1px,transparent 1.6px) 3px 4px/9px 9px,linear-gradient(#c9bfa7,#b5aa90)',
    cobble:'radial-gradient(circle at 50% 50%,#b3b6ba 40%,#8c9096 42%,#7c8086 70%) 0 0/16px 14px,#8c9096',
    sandstone:'repeating-linear-gradient(90deg,transparent 0 47px,rgba(90,50,10,.18) 47px 48px),repeating-linear-gradient(transparent 0 23px,rgba(90,50,10,.18) 23px 24px),linear-gradient(#e3c48f,#cfa970)',
    ice:'linear-gradient(115deg,rgba(255,255,255,.5),transparent 40%,rgba(255,255,255,.35) 60%,transparent),linear-gradient(#e3eef5,#c6d9e5)',
    stone:'repeating-linear-gradient(90deg,transparent 0 39px,rgba(0,0,0,.12) 39px 41px),repeating-linear-gradient(transparent 0 25px,rgba(0,0,0,.12) 25px 27px),linear-gradient(#b8bab4,#9c9f98)',
    basalt:'repeating-linear-gradient(60deg,transparent 0 18px,rgba(0,0,0,.25) 18px 19px),repeating-linear-gradient(-60deg,transparent 0 18px,rgba(0,0,0,.25) 18px 19px),linear-gradient(#5b5350,#433d3b)'}[t];
  return k;
}
// Weiche Wolken in Themenfarbe
function cloudsBg(col){
  const c=(x,y,s,o)=>`<g opacity="${o}"><g fill="${col}" filter="url(#b)">${[[0,6,26,13],[-18,10,18,10],[20,10,20,10],[-6,-2,16,12],[10,0,14,11]].map(([dx,dy,rx,ry])=>`<ellipse cx="${x+dx*s}" cy="${y+dy*s}" rx="${rx*s}" ry="${ry*s}"/>`).join('')}</g><ellipse cx="${x}" cy="${y+16*s}" rx="${34*s}" ry="${7*s}" fill="#5c6f80" opacity=".25" filter="url(#c)"/></g>`;
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" width="560" height="100"><filter id="b" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="3.2"/></filter><filter id="c" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>${c(150,26,1,.95)+c(330,40,.75,.85)+c(470,22,1.15,.9)+c(40,48,.6,.7)}</svg>`);
}

// ---------- Inselkarte ----------
// Insel als unregelmäßige Form: Flachwasser, Strand, Land mit Deko und Wahrzeichen
function islandSVG(isl,locked){
  uid=0;const lk=look(isl),R=rng(isl.i*131+7),W=170,H=130,cx=W/2,cy=H/2+4;
  const blob=(rx,ry,jit)=>{let d='';const n=14;const off=Array.from({length:n},()=>1+(R()-.5)*jit);for(let i=0;i<=n;i++){const a=i/n*2*Math.PI,k=off[i%n];d+=(i?'L':'M')+(cx+Math.cos(a)*rx*k).toFixed(1)+' '+(cy+Math.sin(a)*ry*k).toFixed(1)}return d+'z'};
  const shallow=blob(76,54,.18),beach=blob(62,44,.16),land=blob(52,36,.18);
  let s=`<defs><radialGradient id="sw${isl.i}"><stop offset=".6" stop-color="#7fe0e6" stop-opacity=".9"/><stop offset="1" stop-color="#7fe0e6" stop-opacity="0"/></radialGradient>
    <linearGradient id="sd${isl.i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7e7bd"/><stop offset="1" stop-color="#d9bd84"/></linearGradient>
    <filter id="bl${isl.i}"><feGaussianBlur stdDeviation="4"/></filter></defs>`+
    `<path d="${shallow}" fill="url(#sw${isl.i})" filter="url(#bl${isl.i})"/>`+
    `<path d="${beach}" fill="url(#sd${isl.i})"/><path d="${land}" fill="${lk.ground}"/>`+
    `<path d="${land}" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="2"/>`;
  for(let k=0;k<6;k++){const a=R()*6.28,d=.45+R()*.4;s+=DECO[lk.deco[k%lk.deco.length]](cx+Math.cos(a)*46*d,cy+Math.sin(a)*30*d,7+R()*3,R)}
  s+=landmark(lk.land,cx,cy-4,R);
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"${locked?' style="filter:grayscale(.85) brightness(.85)"':''}>${s}</svg>`;
}
function landmark(k,x,y,R){
  const bld=(bx,by,w,h,c,roof)=>`<rect x="${bx+3}" y="${by+4}" width="${w}" height="${h}" fill="#000" opacity=".3"/><rect x="${bx}" y="${by}" width="${w}" height="${h}" fill="${c}"/><rect x="${bx+2}" y="${by+2}" width="${w-4}" height="${h-4}" fill="${roof}"/>`;
  switch(k){
    case 'city':case 'citynight':{let s=bld(x-22,y-14,16,22,'#cfd4d8','#aeb5bb')+bld(x-3,y-20,14,30,'#e3dccf','#c8bda9')+bld(x+13,y-8,12,16,'#b9c3cc','#97a3ae');
      if(k==='citynight')for(let i=0;i<9;i++)s+=`<rect x="${x-20+(i%5)*9}" y="${y-12+(i/5|0)*12}" width="3" height="3" fill="#ffe27a"/>`;return s}
    case 'beach':return DECO.umbrella(x-10,y,12,R)+DECO.palm(x+14,y-6,16,R);
    case 'forest':return DECO.pine(x-12,y-2,15,R)+DECO.pine(x+10,y+4,13,R)+DECO.tree(x+4,y-12,10,R);
    case 'lighthouse':return `<circle cx="${x+3}" cy="${y+4}" r="11" fill="#000" opacity=".3"/><circle cx="${x}" cy="${y}" r="11" fill="#fff"/><path d="M${x-11} ${y}a11 11 0 0 0 22 0z" fill="#e03131"/><circle cx="${x}" cy="${y}" r="5" fill="#ffe27a"/><circle cx="${x}" cy="${y}" r="11" fill="none" stroke="#7d858d" stroke-width="1.5"/>`;
    case 'desert':return DECO.cactus(x-8,y,16,R)+DECO.rock(x+14,y+4,12,R);
    case 'autumn':return DECO.autumn(x-8,y,14,R)+DECO.autumn(x+10,y-4,12,R);
    case 'snow':return DECO.snowpine(x-8,y,15,R)+`<rect x="${x+4}" y="${y-6}" width="16" height="13" fill="#8a5a36"/><path d="M${x+2} ${y-6}h20l-3 -5h-14z" fill="#fff"/>`;
    case 'tropic':return DECO.palm(x-8,y-2,17,R)+DECO.palm(x+12,y+4,13,R)+DECO.flower(x,y+10,8,R);
    case 'mountain':return `<path d="M${x-26} ${y+12}L${x-4} ${y-20}L${x+20} ${y+12}z" fill="#7d7f7a"/><path d="M${x-4} ${y-20}L${x+20} ${y+12}H${x+2}z" fill="#5e605b"/><path d="M${x-4} ${y-20}l-7 10 4-2 3 3 4-3 4 2z" fill="#fff"/>`;
    case 'volcano':return `<ellipse cx="${x}" cy="${y+2}" rx="24" ry="17" fill="#4a3f3b"/><ellipse cx="${x}" cy="${y}" rx="14" ry="10" fill="#2e2624"/><ellipse cx="${x}" cy="${y}" rx="8" ry="5.5" fill="#ff6a1a"/><ellipse cx="${x}" cy="${y}" rx="4" ry="2.5" fill="#ffd35a"/>`+DECO.lava(x+6,y+10,10);
  }
  return '';
}

// Für die Inselkarte: einzelne Deko-Objekte und Wahrzeichen (uid-Präfix vermeidet doppelte Verlaufs-IDs)
function deco(kind,x,y,r,seed){const R=rng(seed+1);return DECO[kind](x,y,r,R)}
function mark(kind,x,y,seed){return landmark(kind,x,y,rng(seed+3))}
function resetIds(p){uid=p}
G.WORLD={ISLANDS,islandOf,look,groundBg,stopBg,cloudsBg,islandSVG,deco,mark,resetIds,THEMES:T};
})(self);
