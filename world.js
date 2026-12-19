// Busparkplatz: Inseln, Themen und deren Grafiken (realistischer Stil, alles im Code gezeichnet)
(function(G){
const SIZES=self.BP.SIZES;   // 22 Inseln, zusammen 220 Level (aus logic.js)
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

function shade(h,f){const n=parseInt(h.slice(1),16),t=f<0?0:255,p=Math.abs(f);const m=v=>Math.round((t-v)*p+v);return '#'+((1<<24)+(m(n>>16)<<16)+(m(n>>8&255)<<8)+m(n&255)).toString(16).slice(1)}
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

// ================= Inselkarte in Schrägansicht (realistischer Luftbild-Stil) =================
// Gemeinsame Filter und Verläufe (einmal pro Karte einfügen)
function mapDefs(){
  const disp=(id,f,sc,seed)=>`<filter id="${id}" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="4" seed="${seed}" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="${sc}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
  const tex=(id,f,oct,m,seed)=>`<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="${oct}" seed="${seed}"/><feColorMatrix values="${m}"/><feComposite in2="SourceGraphic" operator="in" result="n"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="n"/></feMerge></filter>`;
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<filter id="mCoast" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="3" seed="5" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="40" xChannelSelector="R" yChannelSelector="G" result="a"/><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="15" result="t2"/><feDisplacementMap in="a" in2="t2" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="mCoastS" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="3" seed="5" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="40" xChannelSelector="R" yChannelSelector="G" result="a"/><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="2" seed="27" result="t2"/><feDisplacementMap in="a" in2="t2" scale="16" xChannelSelector="R" yChannelSelector="G" result="b"/><feGaussianBlur in="b" stdDeviation=".8"/></filter>
<filter id="mCoastIn" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="3" seed="5" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="40" xChannelSelector="R" yChannelSelector="G" result="a"/><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="3" seed="33" result="t2"/><feDisplacementMap in="a" in2="t2" scale="20" xChannelSelector="R" yChannelSelector="G" result="b"/><feGaussianBlur in="b" stdDeviation="2.2"/></filter>${disp('mForest',.05,34,11)}${disp('mField',.06,10,13)}
${tex('mSand',.85,2,'0 0 0 0 .5  0 0 0 0 .42  0 0 0 0 .3  0 0 0 .4 0',2)}
${tex('mWet',.6,3,'0 0 0 0 .3  0 0 0 0 .26  0 0 0 0 .2  0 0 0 .35 0',6)}
${tex('mLum',.09,5,'0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 -.12',4)}
${tex('mLight',.2,4,'0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .35 -.12',14)}
${tex('mCan',.32,4,'0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.1 -.3',21)}
${tex('mField2',.9,2,'0 0 0 0 .4  0 0 0 0 .35  0 0 0 0 .15  0 0 0 .4 0',8)}
${tex('mAsph',1.3,2,'0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .14 0',3)}
<filter id="mRelief" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="5" seed="31" result="h"/><feDiffuseLighting in="h" surfaceScale="9" lighting-color="#ffffff" result="l"><feDistantLight azimuth="225" elevation="38"/></feDiffuseLighting><feComposite in="l" in2="SourceGraphic" operator="in" result="lc"/><feBlend in="SourceGraphic" in2="lc" mode="multiply"/></filter>
<filter id="mDeep" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".004 .03" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 .6  0 0 0 0 .8  0 0 0 0 .95  0 0 0 .5 -.12"/></filter>
<filter id="mReef" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="4" seed="17"/><feColorMatrix values="0 0 0 0 .05  0 0 0 0 .3  0 0 0 0 .35  0 0 0 2.2 -1.15"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="mSoft"><feGaussianBlur stdDeviation="10"/></filter><filter id="mSoft4"><feGaussianBlur stdDeviation="4"/></filter><filter id="mSh"><feGaussianBlur stdDeviation="1.8"/></filter>
<filter id="mFoam" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="3" seed="5" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="40" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feMorphology in="d" operator="dilate" radius="2.5" result="b1"/><feComposite in="b1" in2="d" operator="out" result="r1"/>
  <feMorphology in="d" operator="dilate" radius="11" result="b2"/><feMorphology in="d" operator="dilate" radius="9.5" result="b3"/><feComposite in="b2" in2="b3" operator="out" result="r2"/>
  <feTurbulence type="fractalNoise" baseFrequency=".06 .2" numOctaves="2" seed="40" result="br"/><feColorMatrix in="br" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 2.4 -.8" result="brk"/>
  <feComposite in="r2" in2="brk" operator="in" result="r2b"/><feComponentTransfer in="r2b" result="r2c"><feFuncA type="linear" slope=".45"/></feComponentTransfer>
  <feMerge result="m"><feMergeNode in="r1"/><feMergeNode in="r2c"/></feMerge><feGaussianBlur in="m" stdDeviation="1.1"/></filter>
<radialGradient id="mDeepG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#1f86a8"/><stop offset=".55" stop-color="#11587f"/><stop offset=".92" stop-color="#0b3a5e"/></radialGradient>
<pattern id="mPave" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="none" stroke="#000" stroke-opacity=".12" stroke-width=".6"/></pattern>
<pattern id="mTile" width="3" height="2.2" patternUnits="userSpaceOnUse"><path d="M0 2.2q1.5 -1.4 3 0" fill="none" stroke="#000" stroke-opacity=".28" stroke-width=".45"/><path d="M0 .6h3" stroke="#fff" stroke-opacity=".12" stroke-width=".3"/></pattern>
<pattern id="mLog" width="4" height="1.6" patternUnits="userSpaceOnUse"><rect width="4" height="1.6" fill="#7a4e2c"/><rect width="4" height=".5" y="1.1" fill="#4e3018"/><rect width="4" height=".3" fill="#9a6a40"/></pattern>
<linearGradient id="mGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfe6f4"/><stop offset=".45" stop-color="#5f86a3"/><stop offset="1" stop-color="#2b4459"/></linearGradient>
<linearGradient id="mGlassN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2b8"/><stop offset="1" stop-color="#f2b84a"/></linearGradient>
<linearGradient id="mSolar" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5d7fb8"/><stop offset="1" stop-color="#1c2f56"/></linearGradient>
<linearGradient id="mWall" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
${['#6d9a48:#335f24:#1a3a12','#ffb36b:#d0601c:#7a2f0c','#e8c35a:#b8861c:#6b4a0c','#5f8f52:#2f5a2c:#173416'].map((c,i)=>{const [a,b,d]=c.split(':');return `<radialGradient id="mCr${i}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="${a}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></radialGradient>`}).join('')}
</defs></svg>`;
}
// Themenwerte für die Karte
const MT={
  stadt: {land:'#5a7f3a',can:'#2f5a22',beach:'#e8d7ab',wet:'#c9b285',tree:'round',houses:7,roofs:'ABC',animals:'cows',field:1},
  strand:{land:'#cdb88a',can:'#3f7a2c',beach:'#efe0b8',wet:'#cdb889',tree:'palm',houses:3,roofs:'CA',animals:'beach',field:0},
  wald:  {land:'#3f6531',can:'#1f4419',beach:'#e0cfa2',wet:'#bda983',tree:'pine',houses:2,roofs:'B',animals:'deer',field:0},
  hafen: {land:'#62744a',can:'#2f5a22',beach:'#d9cba5',wet:'#b9ab86',tree:'round',houses:3,roofs:'B',animals:'harbor',field:0},
  wueste:{land:'#d2a868',can:'#7d8a4a',beach:'#ecd7a6',wet:'#cdb27f',tree:'cactus',houses:3,roofs:'F',animals:'camel',field:0},
  herbst:{land:'#6f7436',can:'#9a4b18',beach:'#e3d2a6',wet:'#c3b084',tree:'autumn',houses:4,roofs:'AC',animals:'cows',field:1},
  schnee:{land:'#e9eff4',can:'#2c4a33',beach:'#dfe7ec',wet:'#c3cfd6',tree:'snowpine',houses:4,roofs:'S',animals:'people',field:0},
  tropen:{land:'#4b8f3a',can:'#2a6a22',beach:'#f1e3bb',wet:'#d2c193',tree:'palm',houses:2,roofs:'C',animals:'beach',field:0},
  berge: {land:'#76845f',can:'#2c4d26',beach:'#cfc6ae',wet:'#ada48e',tree:'pine',houses:3,roofs:'BA',animals:'sheep',field:1},
  vulkan:{land:'#3d3532',can:'#2e3a26',beach:'#6a605a',wet:'#4e4642',tree:'round',houses:1,roofs:'B',animals:'lava',field:0},
  nacht: {land:'#40573a',can:'#24401c',beach:'#cbbd98',wet:'#a99c7c',tree:'round',houses:8,roofs:'ABC',animals:'lamps',field:0}};
function smoothPath(p){let d=`M${p[0].x} ${p[0].y}`;for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;d+=`C${(b.x+(c.x-a.x)/6).toFixed(1)} ${(b.y+(c.y-a.y)/6).toFixed(1)} ${(c.x-(e.x-b.x)/6).toFixed(1)} ${(c.y-(e.y-b.y)/6).toFixed(1)} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`}return d}
// Bausteine für Objekte mit Höhe (Karte und Spielhintergrund)
function objKit(isl,m,R,P,add){
  const sh=(x,y,rx,ry,o=.35)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#000" opacity="${o}" filter="url(#mSh)"/>`;
  const crownId={round:0,autumn:1,pine:3,snowpine:3}[m.tree]??0;
  const tree=(x0,y0,r)=>{const [x,y]=P(x0,y0);
    if(m.tree==='pine'||m.tree==='snowpine'){const h=r*3.2;let t=sh(x+r*1.2,y,r*1.4,r*.45,.4)+`<rect x="${x-.6}" y="${y-r*.8}" width="1.2" height="${r*.8}" fill="#5b3d22"/>`;
      for(let k=0;k<3;k++){const yy=y-r*.6-k*h*.26,ww=r*(1.2-k*.3);t+=`<polygon points="${x-ww},${yy} ${x+ww},${yy} ${x},${yy-h*.42}" fill="${['#1f4a26','#275a2e','#2f6a36'][k]}"/><polygon points="${x},${yy} ${x+ww},${yy} ${x},${yy-h*.42}" fill="#000" opacity=".18"/>`+(m.tree==='snowpine'?`<polygon points="${x-ww*.5},${yy-h*.2} ${x+ww*.3},${yy-h*.24} ${x},${yy-h*.42}" fill="#fff" opacity=".85"/>`:'')}
      add(y,t);return}
    if(m.tree==='palm'){const h=r*2.6;let t=sh(x+r*1.5,y,r*1.6,r*.5,.35)+`<path d="M${x} ${y}q${r*.4} ${-h*.5} ${r*.2} ${-h}" stroke="#8a6a44" stroke-width="1.4" fill="none"/>`;
      for(let k=0;k<7;k++){const a=k/7*6.28;t+=`<ellipse cx="${x+r*.2+Math.cos(a)*r*.7}" cy="${y-h+Math.sin(a)*r*.35}" rx="${r*.8}" ry="${r*.22}" transform="rotate(${a*57.3} ${x+r*.2+Math.cos(a)*r*.7} ${y-h+Math.sin(a)*r*.35})" fill="${k%2?'#3f8a2e':'#5aa83d'}"/>`}
      add(y,t);return}
    if(m.tree==='cactus'){const h=r*2.2;add(y,sh(x+r,y,r,r*.35,.35)+`<rect x="${x-r*.35}" y="${y-h}" width="${r*.7}" height="${h}" rx="${r*.35}" fill="#3f7a3a"/><rect x="${x-r*.35}" y="${y-h}" width="${r*.25}" height="${h}" rx="${r*.12}" fill="#6aa35a"/><path d="M${x+r*.3} ${y-h*.5}h${r*.4}v${-h*.3}" stroke="#3f7a3a" stroke-width="${r*.45}" fill="none" stroke-linecap="round"/>`);return}
    const h=r*1.3,cy=y-h-r*.6,cl=[[0,0,1],[-.55,.15,.68],[.55,.12,.72],[-.15,-.45,.62],[.3,-.35,.55]];
    let t=sh(x+r*1.1,y,r*1.5,r*.55,.42)+`<rect x="${x-.7}" y="${y-h}" width="1.4" height="${h}" fill="#5b3d22"/><ellipse cx="${x}" cy="${cy+r*.55}" rx="${r*1.05}" ry="${r*.45}" fill="#000" opacity=".22"/>`;
    for(const [dx,dy,k] of cl)t+=`<circle cx="${x+dx*r}" cy="${cy+dy*r}" r="${r*k}" fill="url(#mCr${crownId})"/>`;
    t+=`<circle cx="${x-r*.35}" cy="${cy-r*.55}" r="${r*.32}" fill="#fff" opacity=".16"/><circle cx="${x+r*.1}" cy="${cy-r*.7}" r="${r*.2}" fill="#fff" opacity=".12"/>`;
    add(y,t)};
  const roofs={A:['#b5523a','#8a3a27'],B:['#7f8890','#5a6269'],C:['#cfc8b8','#a39d8f'],S:['#f4f7f9','#cdd6dc'],F:['#d8b98a','#c4a274']};
  const WALLS=['#efe7d6','#f4f1ea','#ead6b6','#dccbb0','#f1e3c8','#e7ddd0'],SHUT=['#3f6b4a','#3d5f86','#7a3b2e'];
  // Haus in Schrägansicht. kind: g = Satteldach, m = modernes Flachdach, c = Blockhütte (Schnee), f = Lehmhaus (Wüste)
  const house=(x0,y0,w,d,st,rf,kind)=>{
    const [x,yf]=P(x0,y0+d/2),[,yb]=P(x0,y0-d/2),sx=d*.3,hg=st*7+2.5,lit=isl.theme==='nacht'||isl.v!=='tag';
    const wall=kind==='c'?'url(#mLog)':kind==='f'?'#d9b98a':kind==='m'?'#f3f4f2':WALLS[(R()*6)|0],wallC=kind==='c'?'#7a4e2c':kind==='f'?'#d9b98a':kind==='m'?'#f3f4f2':wall;
    const side=shade(wallC,-.24),L=x-w/2,Rr=x+w/2,et=yf-hg,eb=yb-hg,[c1,c2]=roofs[rf];
    let v='';
    // Garten mit Hecke und Weg (Bodenebene, liegt unter dem Haus)
    if(kind!=='f'&&kind!=='c'){const gx=L-5,gw=w+sx+10,gy=yb-3,gh=yf-yb+11;v+=`<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="2" fill="#7fa65a" opacity=".55"/><rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="2" fill="none" stroke="#2f5a22" stroke-width="1.6" stroke-dasharray="${gw*.4} 4" opacity=".8"/><rect x="${x-1.6}" y="${yf}" width="3.2" height="8" fill="#cfc6b2"/>`}
    // Schatten
    v+=`<polygon points="${L},${yf} ${Rr+sx},${yb} ${Rr+sx+hg*1.15},${yb+hg*.12} ${Rr+hg*1.15},${yf+hg*.18}" fill="#000" opacity=".34" filter="url(#mSh)"/>`;
    // Seitenwand mit Fenster
    v+=`<polygon points="${Rr},${yf} ${Rr+sx},${yb} ${Rr+sx},${eb} ${Rr},${et}" fill="${kind==='c'?'url(#mLog)':side}"/>${kind==='c'?`<polygon points="${Rr},${yf} ${Rr+sx},${yb} ${Rr+sx},${eb} ${Rr},${et}" fill="#000" opacity=".25"/>`:''}`;
    for(let k=0;k<st;k++)v+=`<polygon points="${Rr+sx*.35},${et+2.2+k*7-sx*.35*(yf-yb)/sx*0} ${Rr+sx*.65},${et+2.2+k*7-(yf-yb)*.3} ${Rr+sx*.65},${et+5.2+k*7-(yf-yb)*.3} ${Rr+sx*.35},${et+5.2+k*7}" fill="${lit?'url(#mGlassN)':'#3e5a70'}" opacity=".9"/>`;
    // Vorderwand: Putz/Holz, Sockel, Lichtverlauf, Kontaktschatten
    v+=`<rect x="${L}" y="${et}" width="${w}" height="${hg}" fill="${wall}"/><rect x="${L}" y="${et}" width="${w}" height="${hg}" fill="url(#mWall)"/>`;
    v+=`<rect x="${L}" y="${yf-1.4}" width="${w}" height="1.4" fill="${kind==='m'?'#b9bcbf':'#8f8576'}"/><rect x="${L}" y="${et}" width="${w}" height="1.3" fill="#000" opacity=".22"/>`;
    // Fenster je Stockwerk
    const nWin=Math.max(2,Math.floor(w/6.5)),gap=w/nWin;
    for(let k=0;k<st;k++)for(let i=0;i<nWin;i++){const wx=L+gap*i+gap/2,wy=et+2.4+k*7;
      if(k===0&&Math.abs(wx-x)<gap*.5)continue;
      if(kind==='m'){v+=`<rect x="${wx-gap*.42}" y="${wy-.6}" width="${gap*.84}" height="5" fill="${lit&&(i+k)%2?'url(#mGlassN)':'url(#mGlass)'}"/><rect x="${wx-gap*.42}" y="${wy+4.4}" width="${gap*.84}" height=".5" fill="#9aa0a5"/>`;continue}
      if(kind==='f'){v+=`<path d="M${wx-1.3} ${wy+3.6}v-2.2a1.3 1.3 0 0 1 2.6 0v2.2z" fill="#3a2a1c"/>`;continue}
      const on=lit&&(i+k+isl.i)%2;
      v+=`<rect x="${wx-1.9}" y="${wy-.4}" width="3.8" height="4.3" fill="#f6f3ec"/><rect x="${wx-1.5}" y="${wy}" width="3" height="3.5" fill="${on?'url(#mGlassN)':'url(#mGlass)'}"/><line x1="${wx}" y1="${wy}" x2="${wx}" y2="${wy+3.5}" stroke="#f6f3ec" stroke-width=".35"/><rect x="${wx-2.2}" y="${wy+3.8}" width="4.4" height=".6" fill="#c9c2b4"/>`;
      if(kind==='g'&&(isl.i+i)%3===0){const sc=SHUT[(isl.i+k)%3];v+=`<rect x="${wx-3}" y="${wy-.2}" width="1" height="4" fill="${sc}"/><rect x="${wx+2}" y="${wy-.2}" width="1" height="4" fill="${sc}"/>`}}
    // Haustür mit Vordach und Stufe
    v+=`<rect x="${x-1.6}" y="${yf-5}" width="3.2" height="5" fill="${kind==='m'?'#3c4148':'#6b4a2e'}"/><rect x="${x-1.6}" y="${yf-5}" width="3.2" height=".5" fill="#000" opacity=".3"/><circle cx="${x+.9}" cy="${yf-2.4}" r=".3" fill="#e0c060"/><rect x="${x-2.4}" y="${yf-.2}" width="4.8" height=".9" fill="#bdb5a4"/>`;
    if(kind==='g'||kind==='c')v+=`<polygon points="${x-3},${yf-5.2} ${x+3},${yf-5.2} ${x+2.2},${yf-6.6} ${x-2.2},${yf-6.6}" fill="${c2}"/>`;
    // Dach
    if(kind==='m'||kind==='f'){
      v+=`<polygon points="${L-.4},${et} ${Rr+.4},${et} ${Rr+sx+.4},${eb} ${L+sx-.4},${eb}" fill="${kind==='m'?'#d3d6d8':'#cfae7c'}"/>`;
      v+=`<polygon points="${L-.4},${et} ${Rr+.4},${et} ${Rr+.4},${et+1.3} ${L-.4},${et+1.3}" fill="${kind==='m'?'#e9ebec':'#c4a274'}"/><polygon points="${Rr+.4},${et} ${Rr+sx+.4},${eb} ${Rr+sx+.4},${eb+1.3} ${Rr+.4},${et+1.3}" fill="${kind==='m'?'#b9bcbf':'#a98a5f'}"/>`;
      if(kind==='m')for(let i=0;i<2;i++)v+=`<polygon points="${L+3+i*7},${et-1.5} ${L+9+i*7},${et-1.5} ${L+9+i*7+sx*.4},${et-1.5-(yf-yb)*.4} ${L+3+i*7+sx*.4},${et-1.5-(yf-yb)*.4}" fill="url(#mSolar)" stroke="#c9d2dc" stroke-width=".3"/>`;
    }else{
      const rg=(et+eb)/2-d*.36,ov=1.4,snow=kind==='c';
      const back=`${L+sx-ov},${eb} ${Rr+sx+ov},${eb} ${Rr+sx/2+ov},${rg} ${L+sx/2-ov},${rg}`,front=`${L-ov},${et+1} ${Rr+ov},${et+1} ${Rr+sx/2+ov},${rg} ${L+sx/2-ov},${rg}`;
      v+=`<polygon points="${Rr},${et} ${Rr+sx},${eb} ${Rr+sx/2},${rg}" fill="${kind==='c'?'#6b4426':side}"/>`;
      if(st>1||w>18)v+=`<rect x="${Rr+sx/2-1}" y="${(et+eb)/2-1.6}" width="2" height="2.4" fill="${lit?'url(#mGlassN)':'#3e5a70'}"/>`;
      v+=`<polygon points="${back}" fill="${snow?'#eef3f7':shade(c1,.1)}"/><polygon points="${front}" fill="${snow?'#f8fbfd':c2}"/>`;
      if(!snow)v+=`<polygon points="${front}" fill="url(#mTile)"/><polygon points="${back}" fill="url(#mTile)" opacity=".6"/>`;
      else v+=`<polygon points="${front}" fill="#a9c2d6" opacity=".25"/>`;
      v+=`<line x1="${L-ov}" y1="${et+1}" x2="${Rr+ov}" y2="${et+1}" stroke="#000" stroke-opacity=".35" stroke-width=".7"/><line x1="${L+sx/2-ov}" y1="${rg}" x2="${Rr+sx/2+ov}" y2="${rg}" stroke="${snow?'#fff':shade(c1,.35)}" stroke-width="1.2" stroke-linecap="round"/>`;
      if(w>19&&!snow){const dx=x-w*.15;v+=`<rect x="${dx-2.2}" y="${rg+(et-rg)*.35}" width="4.4" height="3.6" fill="${wallC}"/><polygon points="${dx-2.8},${rg+(et-rg)*.35} ${dx+2.8},${rg+(et-rg)*.35} ${dx},${rg+(et-rg)*.35-2.2}" fill="${c2}"/><rect x="${dx-1.2}" y="${rg+(et-rg)*.35+.8}" width="2.4" height="2.2" fill="${lit?'url(#mGlassN)':'url(#mGlass)'}"/>`}
      const cx2=x+w*.22,cy2=rg+(et-rg)*.2;v+=`<rect x="${cx2}" y="${cy2-4.6}" width="2.6" height="5" fill="#9a5a44"/><rect x="${cx2-.3}" y="${cy2-5}" width="3.2" height=".9" fill="#5e4034"/><rect x="${cx2+1.6}" y="${cy2-4.6}" width="1" height="5" fill="#000" opacity=".2"/>`;
    }
    add(yf,v);
    // manchmal ein Auto vor dem Haus
    if(kind!=='f'&&R()<.4){const ax=Rr+sx+5,ay=yf-1;add(ay,`<rect x="${ax-4}" y="${ay-1}" width="8" height="3.6" rx="1" fill="#000" opacity=".3" filter="url(#mSh)"/><rect x="${ax-4}" y="${ay-3.2}" width="8" height="3.6" rx="1" fill="${['#c0392b','#2f6fd6','#e9ecef','#2c3e50'][(R()*4)|0]}"/><rect x="${ax-2}" y="${ay-3.2}" width="3.6" height="3.6" rx=".6" fill="#26374c" opacity=".75"/>`)}
  };
  const kindOf=()=>isl.theme==='schnee'?'c':isl.theme==='wueste'?'f':(isl.theme==='stadt'||isl.theme==='nacht')&&R()<.35?'m':'g';
  const skin=['#f2cfb3','#c08458','#8a5a3c','#e3b08a'],shirt=['#ef4444','#2f80ed','#f6c90e','#3a9a1f','#ff6fb1','#8e5bd9','#fff'];
  const human=(x0,y0,i)=>{const [x,y]=P(x0,y0),c=shirt[i%7],sk=skin[i%4];add(y,sh(x+2,y,2.8,1)+`<line x1="${x-.7}" y1="${y}" x2="${x-.7}" y2="${y-3.2}" stroke="#2b3a55" stroke-width="1.1"/><line x1="${x+.7}" y1="${y}" x2="${x+.7}" y2="${y-3.2}" stroke="#2b3a55" stroke-width="1.1"/>`+
    `<line x1="${x-1.7}" y1="${y-6.2}" x2="${x-2}" y2="${y-3.6}" stroke="${sk}" stroke-width=".8"/><line x1="${x+1.7}" y1="${y-6.2}" x2="${x+2}" y2="${y-3.6}" stroke="${sk}" stroke-width=".8"/><ellipse cx="${x}" cy="${y-5}" rx="1.75" ry="2.3" fill="${c}"/><ellipse cx="${x-.5}" cy="${y-5.6}" rx=".7" ry="1.2" fill="#fff" opacity=".2"/><circle cx="${x}" cy="${y-8.1}" r="1.3" fill="${sk}"/><path d="M${x-1.3} ${y-8.3}a1.3 1.3 0 0 1 2.6 0z" fill="${['#2a1e17','#5e3b22','#c89a4a','#141414'][i%4]}"/>`)};
  const cow=(x0,y0)=>{const [x,y]=P(x0,y0),f=R()<.5?-1:1;add(y,sh(x+2,y,4,1.2)+[-2.2,-1,1,2.2].map(d=>`<line x1="${x+d}" y1="${y}" x2="${x+d}" y2="${y-1.8}" stroke="#3a2e26" stroke-width=".7"/>`).join('')+`<ellipse cx="${x}" cy="${y-3}" rx="3.4" ry="1.8" fill="#f4f1ea"/><ellipse cx="${x-1}" cy="${y-3.3}" rx="1.2" ry=".8" fill="#2a2522"/><circle cx="${x+f*3.6}" cy="${y-3.6}" r="1.15" fill="#2a2522"/>`)};
  const sheep=(x0,y0)=>{const [x,y]=P(x0,y0);add(y,sh(x+1.5,y,2.6,.9,.3)+`<circle cx="${x-1}" cy="${y-2.3}" r="1.5" fill="#f3f1ea"/><circle cx="${x+.8}" cy="${y-2.5}" r="1.6" fill="#ece9e0"/><circle cx="${x}" cy="${y-3.3}" r="1.4" fill="#fafaf6"/><circle cx="${x+2.4}" cy="${y-2.6}" r=".8" fill="#2a2522"/>`)};
  const deer=(x0,y0)=>{const [x,y]=P(x0,y0);add(y,sh(x+2,y,3,1)+[-1.6,1.6].map(d=>`<line x1="${x+d}" y1="${y}" x2="${x+d}" y2="${y-2.4}" stroke="#5a3a22" stroke-width=".7"/>`).join('')+`<ellipse cx="${x}" cy="${y-3.2}" rx="2.6" ry="1.4" fill="#a8743f"/><circle cx="${x+2.6}" cy="${y-4.4}" r=".9" fill="#a8743f"/><path d="M${x+2.4} ${y-5}l-.6 -1.6M${x+2.9} ${y-5}l.6 -1.6" stroke="#5a3a22" stroke-width=".5"/>`)};
  const camel=(x0,y0)=>{const [x,y]=P(x0,y0);add(y,sh(x+2,y,4,1.2)+[-2,-.8,.8,2].map(d=>`<line x1="${x+d}" y1="${y}" x2="${x+d}" y2="${y-2.8}" stroke="#8a6a44" stroke-width=".7"/>`).join('')+`<ellipse cx="${x}" cy="${y-3.6}" rx="3.2" ry="1.6" fill="#c49a5c"/><circle cx="${x-.4}" cy="${y-5}" r="1.3" fill="#c49a5c"/><path d="M${x+2.8} ${y-3.6}l1.2 -2.4" stroke="#c49a5c" stroke-width="1.1"/><circle cx="${x+4.2}" cy="${y-6.2}" r=".8" fill="#c49a5c"/>`)};
  return {sh,tree,house,kindOf,human,cow,sheep,deer,camel};
}
// Kaufbare Inselbauten (Schrägansicht, Fußpunkt x,y)
const DECO_ORDER=['windrad','riesenrad','ballon','spielplatz','cafe','leuchtturm'];
function buildDeco(k,x,y,add,sh){
  if(k==='windrad'){add(y,sh(x+12,y,14,2.5,.3)+`<path d="M${x-1.6} ${y}L${x-.7} ${y-40}h1.4L${x+1.6} ${y}z" fill="#eef1f3"/><path d="M${x+.2} ${y}L${x+.7} ${y-40}h.0L${x+1.6} ${y}z" fill="#c4cad0"/><rect x="${x-1.8}" y="${y-42}" width="4.6" height="3" rx="1" fill="#e2e6ea"/>`+
    [0,120,240].map(a=>`<path d="M${x} ${y-40.5}l0 -19" stroke="#f4f6f8" stroke-width="2.4" stroke-linecap="round" transform="rotate(${a+15} ${x} ${y-40.5})"/>`).join('')+`<circle cx="${x}" cy="${y-40.5}" r="1.4" fill="#9aa3ab"/>`)}
  if(k==='riesenrad'){let w=`<ellipse cx="${x+10}" cy="${y+1}" rx="22" ry="4" fill="#000" opacity=".3" filter="url(#mSh)"/><path d="M${x-12} ${y}L${x} ${y-24}L${x+12} ${y}" stroke="#7d868f" stroke-width="2" fill="none"/>`;
    w+=`<circle cx="${x}" cy="${y-26}" r="20" fill="none" stroke="#e9edf0" stroke-width="1.6"/><circle cx="${x}" cy="${y-26}" r="17" fill="none" stroke="#c4cad0" stroke-width=".7"/>`;
    for(let i=0;i<12;i++){const a=i*Math.PI/6,cx=x+Math.cos(a)*20,cy=y-26+Math.sin(a)*20;w+=`<line x1="${x}" y1="${y-26}" x2="${cx}" y2="${cy}" stroke="#c4cad0" stroke-width=".6"/><rect x="${cx-2}" y="${cy}" width="4" height="3.6" rx="1" fill="${['#e03131','#1c7ed6','#f59f00','#37b24d'][i%4]}"/>`}
    add(y,w+`<circle cx="${x}" cy="${y-26}" r="2" fill="#7d868f"/>`)}
  if(k==='ballon'){add(y+60,`<ellipse cx="${x+14}" cy="${y}" rx="8" ry="2.6" fill="#000" opacity=".25" filter="url(#mSh)"/>`+
    `<g transform="translate(${x} ${y-52})"><path d="M0 -14c9 0 13 6 13 12c0 8-7 12-9 17h-8c-2-5-9-9-9-17c0-6 4-12 13-12z" fill="#e8590c"/><path d="M0 -14c4 0 5 6 5 12c0 8-2 12-3 17h-4c-1-5-3-9-3-17c0-6 1-12 5-12z" fill="#ffd43b"/><path d="M-9 -2c3 4 15 4 18 0" stroke="#fff" stroke-opacity=".5" fill="none"/><line x1="-4" y1="15" x2="-2.4" y2="21" stroke="#5a3a22" stroke-width=".6"/><line x1="4" y1="15" x2="2.4" y2="21" stroke="#5a3a22" stroke-width=".6"/><rect x="-3" y="21" width="6" height="4.4" rx="1" fill="#8a5a36"/></g>`)}
  if(k==='spielplatz'){add(y,`<rect x="${x-16}" y="${y-8}" width="32" height="14" rx="3" fill="#e8d7ab"/><rect x="${x-16}" y="${y-8}" width="32" height="14" rx="3" fill="none" stroke="#8a5a36" stroke-width="1.2"/>`+
    `<path d="M${x-12} ${y+2}V${y-12}M${x-2} ${y+2}V${y-12}M${x-13} ${y-12}h12" stroke="#d6336c" stroke-width="1.3"/><line x1="${x-9}" y1="${y-12}" x2="${x-9}" y2="${y-4}" stroke="#555" stroke-width=".5"/><rect x="${x-10.5}" y="${y-4}" width="3" height="1" fill="#2f2f2f"/>`+
    `<path d="M${x+4} ${y+2}V${y-12}h4l6 14" stroke="#1c7ed6" stroke-width="1.6" fill="none"/><path d="M${x+8} ${y-12}l6 14" stroke="#ffd43b" stroke-width="2.4"/>`)}
  if(k==='cafe'){add(y,sh(x+8,y,16,3,.3)+`<rect x="${x-10}" y="${y-12}" width="20" height="12" fill="#f4ede0"/><rect x="${x-11}" y="${y-15}" width="22" height="4" fill="#2b8a3e"/><path d="M${x-11} ${y-11}h22" stroke="#fff" stroke-dasharray="2 2"/><rect x="${x-6}" y="${y-8}" width="5" height="5" fill="#5f86a3"/><rect x="${x+2}" y="${y-7}" width="3" height="7" fill="#6b4a2e"/>`+
    [[-18,6,'#e03131'],[16,8,'#1c7ed6'],[0,12,'#f59f00']].map(([dx,dy,c])=>`<line x1="${x+dx}" y1="${y+dy}" x2="${x+dx}" y2="${y+dy-9}" stroke="#ddd" stroke-width=".8"/><ellipse cx="${x+dx}" cy="${y+dy-9}" rx="6" ry="2.6" fill="${c}"/><rect x="${x+dx-2}" y="${y+dy-3}" width="4" height="1.2" fill="#8a5a36"/>`).join(''))}
  if(k==='leuchtturm'){add(y,sh(x+14,y,16,3,.32)+`<path d="M${x-6} ${y}L${x-3.5} ${y-44}h7L${x+6} ${y}z" fill="#f4f6f7"/>`+[0,1,2].map(i=>`<path d="M${x-6+i*.85+.4} ${y-8-i*14}L${x-5.3+i*.85} ${y-14-i*14}h${10.6-i*1.7}L${x+6-i*.85-.4} ${y-8-i*14}z" fill="#d6336c"/>`).join('')+
    `<path d="M${x+1} ${y}L${x+2.8} ${y-44}h.7L${x+6} ${y}z" fill="#000" opacity=".15"/><rect x="${x-5}" y="${y-50}" width="10" height="6" rx="1" fill="#2c3e50"/><rect x="${x-3.4}" y="${y-49}" width="6.8" height="4" fill="#ffe27a"/><path d="M${x-6} ${y-50}h12l-6 -5z" fill="#d6336c"/><circle cx="${x}" cy="${y-47}" r="10" fill="#fff3b0" opacity=".25"/>`)}
}
// Eine Insel als eigenes SVG. Gibt {svg,h,nodes:[{n,x,y}]} zurück (y = Höhe des Plakettenmittelpunkts).
function scene(isl,Wd,locked,deco=[]){
  uid=isl.i*1000+100000;
  const m=MT[isl.theme],lk=look(isl),R=rng(isl.i*733+19),K=.78,OY=36,step=72,P=(x,y)=>[x,y*K+OY];
  const amp=Wd*(.12+.16*R()),cx=Wd*(.5+(R()-.5)*.14),ph=R()*6,fr=.65+R()*.45;
  const road=[];for(let i=0;i<isl.size;i++)road.push({x:cx+amp*Math.sin(i*fr+ph),y:80+i*step,n:isl.first+i});
  const Hg=80*2+(isl.size-1)*step,H=Math.ceil(Hg*K+OY+40);
  const samp=[];for(let i=0;i<road.length;i++){samp.push(road[i]);if(road[i+1])for(let t=1;t<6;t++)samp.push({x:road[i].x+(road[i+1].x-road[i].x)*t/6,y:road[i].y+(road[i+1].y-road[i].y)*t/6})}
  samp.push({x:road[0].x,y:road[0].y-34},{x:road[road.length-1].x,y:road[road.length-1].y+34});
  const lobes=[];for(let i=0;i<Math.ceil(isl.size*.6)+2;i++){const p=samp[R()*samp.length|0],sd=R()<.5?-1:1;lobes.push([p.x+sd*(30+R()*50),p.y+(R()-.5)*40,30+R()*26])}
  const blob=(r,ex)=>samp.map(p=>`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}"/>`).join('')+lobes.map(([x,y,rr])=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(rr+ex).toFixed(1)}"/>`).join('');
  const inLand=(x,y)=>samp.some(p=>Math.hypot(p.x-x,p.y-y)<34)||lobes.some(([lx,ly,lr])=>Math.hypot(lx-x,ly-y)<lr-12);
  const id='lm'+isl.i;
  let g=`<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-40" y="-40" width="${Wd+80}" height="${Hg+80}"><g filter="url(#mCoastIn)" fill="#fff">${blob(46,-6)}</g></mask></defs>`;
  // Wasser und Küste
  g+=`<rect x="0" y="${-OY/K}" width="${Wd}" height="${H/K}" fill="url(#mDeepG)"/>`;
  g+=`<g filter="url(#mSoft)"><g fill="#3fb3bf" opacity=".85" filter="url(#mCoast)">${blob(92,34)}</g></g><g filter="url(#mSoft4)"><g fill="#8fd9d2" opacity=".8" filter="url(#mCoast)">${blob(70,18)}</g></g>`;
  g+=`<g opacity=".5"><g fill="#000" filter="url(#mReef)"><g filter="url(#mCoast)">${blob(86,30)}</g></g></g>`;
  // Nasser Sand am Wasser, trockener Sand mit wechselnder Breite, weiche Brandung
  g+=`<g filter="url(#mCoast)"><g fill="${m.wet}" filter="url(#mWet)">${blob(58,8)}</g></g>`+
     `<g filter="url(#mCoastS)"><g fill="${m.beach}" filter="url(#mSand)">${blob(55,6)}</g></g>`+
     `<g fill="#fff" opacity=".8" filter="url(#mFoam)">${blob(58,8)}</g>`;
  // Land mit Relief: Grundfläche, helle Flecken, Felder, Wald
  let land=`<rect x="-40" y="-40" width="${Wd+80}" height="${Hg+80}" fill="${m.land}"/><rect x="-40" y="-40" width="${Wd+80}" height="${Hg+80}" fill="${m.land}" filter="url(#mLum)"/>`;
  land+=`<g opacity=".5" filter="url(#mForest)"><g filter="url(#mSoft4)"><g fill="${m.land}" filter="url(#mLight)">${lobes.slice(0,2).map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r*.7}"/>`).join('')}</g></g></g>`;
  const fields=[];if(m.field)for(let i=0;i<2;i++){const l=lobes[(i*3+1)%lobes.length];fields.push([l[0]-26,l[1]-16,52,32])}
  land+=fields.map(([x,y,w,h],i)=>`<g filter="url(#mField)"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${i?'#8a9a4a':'#a9a35c'}" filter="url(#mField2)"/></g>`).join('');
  const forests=lobes.filter((_,i)=>i%2===0).map(([x,y,r])=>[x,y,r*.95]);
  if(m.tree!=='cactus'&&isl.theme!=='strand')land+=`<g filter="url(#mForest)">${forests.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${m.can}"/>`).join('')}</g><g filter="url(#mForest)" opacity=".9">${forests.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${m.can}" filter="url(#mCan)"/>`).join('')}</g>`;
  if(isl.theme==='vulkan')land+=lobes.slice(1,3).map(([x,y])=>`<path d="M${x-30} ${y}q15 -10 30 0t30 4" stroke="#ff6a1a" stroke-width="3" fill="none" opacity=".9"/><path d="M${x-30} ${y}q15 -10 30 0t30 4" stroke="#ffd35a" stroke-width="1" fill="none"/>`).join('');
  g+=`<g mask="url(#${id})"><g filter="url(#mRelief)">${land}</g>${locked?`<rect x="-40" y="-40" width="${Wd+80}" height="${Hg+80}" fill="#3c4650" opacity=".5"/>`:''}</g>`;
  // Steg
  const pier=lobes.find(([x])=>x<Wd*.3)||lobes[0],pdir=pier[0]<Wd/2?-1:1,px0=pier[0]+pdir*Math.max(10,pier[2]-24),py0=pier[1];
  g+=`<g><rect x="${pdir<0?px0-95:px0}" y="${py0}" width="95" height="7" fill="#000" opacity=".3" transform="translate(2 3)"/><rect x="${pdir<0?px0-95:px0}" y="${py0}" width="95" height="7" fill="#9a7650"/>${Array.from({length:23},(_,i)=>`<line x1="${(pdir<0?px0-95:px0)+2+i*4}" y1="${py0}" x2="${(pdir<0?px0-95:px0)+2+i*4}" y2="${py0+7}" stroke="#6e5236" stroke-width=".7"/>`).join('')}</g>`;
  // Straße
  const rd=smoothPath(road);
  g+=`<path d="${rd}" stroke="#000" stroke-opacity=".3" stroke-width="20" fill="none" stroke-linecap="round" filter="url(#mSh)" transform="translate(1.5 2.5)"/><path d="${rd}" stroke="${isl.theme==='schnee'?'#d6dde2':'#a69e88'}" stroke-width="20" fill="none" stroke-linecap="round"/>`+
     `<path d="${rd}" stroke="#f3f1ea" stroke-width="13" fill="none" stroke-linecap="round" opacity=".9"/><g filter="url(#mAsph)"><path d="${rd}" stroke="#44474c" stroke-width="11.6" fill="none" stroke-linecap="round"/></g>`+
     `<path d="${rd}" stroke="#f1eee4" stroke-opacity=".9" stroke-width=".9" stroke-dasharray="5 6" fill="none"/>`;
  const ground=`<g transform="matrix(1 0 0 ${K} 0 ${OY})">${g}</g>`;
  // ---- Objekte mit Höhe ----
  const obj=[],add=(y,v)=>obj.push([y,v]);
  const {sh,tree,house,kindOf,human,cow,sheep,deer,camel}=objKit(isl,m,R,P,add),placed=[];
  const trees=[];for(const [cx0,cy0,r] of forests)for(let i=0;i<10;i++){const a=R()*6.28,d=r*(.85+R()*.3);trees.push([cx0+Math.cos(a)*d,cy0+Math.sin(a)*d*.9,3.3+R()*3])}
  for(let i=0;i<isl.size*2;i++){const p=samp[R()*samp.length|0],sd=R()<.5?-1:1;trees.push([p.x+sd*(18+R()*24),p.y+(R()-.5)*30,3.5+R()*2.5])}
  trees.filter(([x,y])=>inLand(x,y)&&!samp.some(p=>Math.hypot(p.x-x,p.y-y)<13)).forEach(t=>tree(...t));
  // Häuser
  for(let i=0;i<m.houses+Math.floor(isl.size/5);i++){for(let tr=0;tr<12;tr++){const p=samp[R()*samp.length|0],sd=R()<.5?-1:1,x=p.x+sd*(30+R()*18),y=p.y+(R()-.5)*20;
      if(inLand(x,y)&&!samp.some(q=>Math.hypot(q.x-x,q.y-y)<26)&&!placed.some(([px,py])=>Math.hypot(px-x,py-y)<34)){placed.push([x,y]);const rf=m.roofs[R()*m.roofs.length|0],k=kindOf();house(x,y,16+R()*10,14+R()*5,k==='c'||k==='f'?1:(R()<.45?2:1),rf,k);break}}}
  if(isl.theme==='hafen'){const [x,y]=P(px0+pdir*70,py0-6);add(y,`<line x1="${x}" y1="${y}" x2="${x}" y2="${y-30}" stroke="#e8a317" stroke-width="2"/><line x1="${x-18}" y1="${y-28}" x2="${x+10}" y2="${y-30}" stroke="#e8a317" stroke-width="1.6"/><line x1="${x-15}" y1="${y-28}" x2="${x-15}" y2="${y-16}" stroke="#333" stroke-width=".6"/>`+
     [0,1,2].map(k=>`<rect x="${x+8+k*9}" y="${y-5}" width="8" height="5" fill="${['#c0392b','#2f80ed','#27ae60'][k]}"/>`).join(''))}
  // Laternen
  for(let i=3;i<samp.length-3;i+=6){const p=samp[i],q=samp[i+1],nx=-(q.y-p.y),ny=q.x-p.x,l=Math.hypot(nx,ny)||1,[x,y]=P(p.x+nx/l*12,p.y+ny/l*12),glow=isl.theme==='nacht'||isl.v!=='tag';
    add(y,`<line x1="${x}" y1="${y}" x2="${x}" y2="${y-11}" stroke="#3b4047" stroke-width="1"/>`+(glow?`<circle cx="${x}" cy="${y-11.5}" r="5" fill="#fff1b0" opacity=".35"/>`:'')+`<circle cx="${x}" cy="${y-11.5}" r="1.4" fill="#fff6cf"/>`)}
  // Fahrzeuge
  const vehicle=(t,col,len=10,bus=false,lane=1)=>{const i=Math.min(samp.length-3,Math.floor(t)),p=samp[i],q=samp[i+1];const [x1,y1]=P(p.x,p.y),[x2,y2]=P(q.x,q.y),a=Math.atan2(y2-y1,x2-x1),f=t-Math.floor(t);
    const nx=-(y2-y1),ny=x2-x1,l=Math.hypot(nx,ny)||1,x=x1+(x2-x1)*f+nx/l*3*lane,y=y1+(y2-y1)*f+ny/l*3*lane,wd=bus?5:4.4,ht=bus?4:2.2,dg=a*57.3,lt=(c,v)=>shade(c,v);
    add(y,`<g transform="translate(${x} ${y})"><g transform="rotate(${dg})"><rect x="${-len/2+1.5}" y="${-wd/2+1.5}" width="${len}" height="${wd}" rx="1.2" fill="#000" opacity=".35" filter="url(#mSh)"/><rect x="${-len/2}" y="${-wd/2}" width="${len}" height="${wd}" rx="1.2" fill="${lt(col,-.35)}"/></g>`+
      `<g transform="translate(0 ${-ht}) rotate(${dg})"><rect x="${-len/2}" y="${-wd/2}" width="${len}" height="${wd}" rx="1.3" fill="${col}"/>`+
      (bus?`<rect x="${-len/2+1}" y="${-wd/2+.6}" width="${len-2}" height="${wd-1.2}" rx=".8" fill="${lt(col,.3)}"/><rect x="${len/2-1.7}" y="${-wd/2+.5}" width="1.3" height="${wd-1}" fill="#26374c"/>`:
      `<rect x="${len*.2}" y="${-wd/2+.45}" width="1.9" height="${wd-.9}" rx=".5" fill="#26374c"/><rect x="${len*.2+.3}" y="${-wd/2+.6}" width=".6" height="${wd-1.2}" fill="#9ec3dd" opacity=".6"/><rect x="${-len*.36}" y="${-wd/2+.6}" width="1.4" height="${wd-1.2}" rx=".4" fill="#26374c"/><rect x="${-len*.2}" y="${-wd/2+.45}" width="${len*.4}" height="${wd-.9}" rx=".7" fill="${lt(col,.22)}"/><rect x="${-len*.2}" y="${-wd/2+.45}" width="${len*.4}" height=".7" fill="#fff" opacity=".35"/>`)+`</g></g>`)};
  const vc=['#d63a2f','#2f6fd6','#f2f2ee','#3a9a1f','#222831'];
  for(let i=0;i<Math.max(1,Math.floor(isl.size/3));i++)vehicle(2+R()*(samp.length-6),vc[i%5],10,false,R()<.5?1:-1);
  vehicle(3+R()*(samp.length-8),'#f6c90e',17,true,-1);
  // Boote
  const boat=(x0,y0,rot,len)=>{const [x,y]=P(x0,y0);add(y,`<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M${-len*3} -2L0 0L${-len*3} 2" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.2"/><ellipse cx="0" cy="0" rx="${len*.55}" ry="${len*.2}" fill="#f4f4f2"/><ellipse cx="0" cy="-1.2" rx="${len*.35}" ry="${len*.13}" fill="#dfe3e6"/><rect x="${-len*.12}" y="${-len*.12-1.5}" width="${len*.24}" height="${len*.2}" fill="#3d6a8a"/></g>`)};
  boat(px0+pdir*88,py0+12,pdir<0?6:186,9);boat(pdir<0?Wd-30:30,road[0].y+40,-25,13);
  // Menschen und Tiere
  const spot=()=>{for(let t=0;t<20;t++){const p=samp[R()*samp.length|0],sd=R()<.5?-1:1,x=p.x+sd*(16+R()*28),y=p.y+(R()-.5)*30;if(inLand(x,y)&&!samp.some(q=>Math.hypot(q.x-x,q.y-y)<12))return [x,y]}return null};
  for(let i=0;i<3+isl.size/3;i++){const sp=spot();if(sp)human(sp[0],sp[1],i+isl.i)}
  human(px0+pdir*60,py0+3,isl.i+2);
  const herd=(fn,c)=>{const sp=spot();if(!sp)return;for(let i=0;i<c;i++){const x=sp[0]+(R()-.5)*20,y=sp[1]+(R()-.5)*12;if(inLand(x,y))fn(x,y)}};
  if(m.animals==='cows')herd(cow,4);if(m.animals==='sheep')herd(sheep,6);if(m.animals==='deer')herd(deer,3);if(m.animals==='camel')herd(camel,3);
  if(m.animals==='beach'){for(let k=0;k<2;k++){const l=lobes[(k*2+1)%lobes.length],x0=l[0]+(l[0]<cx?-l[2]+14:l[2]-14),y0=l[1];const [x,y]=P(x0,y0),c=['#e03131','#1971c2'][k];
    add(y,`<line x1="${x}" y1="${y}" x2="${x}" y2="${y-8}" stroke="#ddd" stroke-width=".8"/><ellipse cx="${x}" cy="${y-8}" rx="5.5" ry="2.6" fill="${c}"/><path d="M${x-5.5} ${y-8}a5.5 2.6 0 0 0 11 0" fill="#fff" opacity=".35"/>`);human(x0+5,y0+4,k+3)}}
  // Gekaufte Inselbauten an festen, freien Stellen
  {const R2=rng(isl.i*55+3),spots=[];
   for(const k of DECO_ORDER){if(!deco.includes(k))continue;
     for(let t=0;t<60;t++){const p=samp[R2()*samp.length|0],sd=R2()<.5?-1:1,x=p.x+sd*(34+R2()*26),y=p.y+(R2()-.5)*24;
       if(inLand(x,y)&&!samp.some(q=>Math.hypot(q.x-x,q.y-y)<26)&&!spots.some(([a,b])=>Math.hypot(a-x,b-y)<50)&&!placed.some(([a,b])=>Math.hypot(a-x,b-y)<30)){spots.push([x,y]);buildDeco(k,...P(x,y),add,sh);break}}}}
  // Levelstationen: Pfosten mit Schatten (die Plakette selbst ist ein HTML-Knopf)
  const nodes=road.map(p=>{const [x,y]=P(p.x,p.y);add(y+.5,sh(x+6,y+1,6,1.8,.4)+`<rect x="${x-1}" y="${y-18}" width="2" height="18" fill="#7a828b"/><rect x="${x-1}" y="${y-18}" width=".8" height="18" fill="#b9c0c7"/>`);return {n:p.n,x,y:y-20}});
  obj.sort((a,b)=>a[0]-b[0]);
  let svg=ground+obj.map(o=>o[1]).join('');

  return {svg,h:H,nodes,first:nodes[0],last:nodes[nodes.length-1]};
}

// Hintergrund rund um den Parkplatz im Spiel: Boden mit Relief, Gehweg, Bäume, Häuser, Bänke, Laternen, Menschen
function backdrop(isl,W,H,ex){
  const m=MT[isl.theme],R=rng(isl.i*97+31),P=(x,y)=>[x,y],obj=[],add=(y,v)=>obj.push([y,v]);
  const {sh,tree,house,kindOf,human,cow,sheep,deer,camel}=objKit(isl,m,R,P,add);
  const pad=26,free=(x,y,r=0)=>x>-10&&x<W+10&&y>-10&&y<H+10&&!(x>ex.x-pad-r&&x<ex.x+ex.w+pad+r&&y>ex.y-pad-r&&y<ex.y+ex.h+pad+r);
  let g=`<rect width="${W}" height="${H}" fill="${m.land}"/><rect width="${W}" height="${H}" fill="${m.land}" filter="url(#mLum)"/>`;
  // Waldflächen und helle Wiesen am Rand
  const blobs=[];for(let i=0;i<5;i++){for(let t=0;t<30;t++){const x=R()*W,y=R()*H;if(free(x,y,30)){blobs.push([x,y,30+R()*40]);break}}}
  if(m.tree!=='cactus'&&isl.theme!=='strand')g+=`<g filter="url(#mForest)">${blobs.slice(0,3).map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${m.can}"/>`).join('')}</g><g filter="url(#mForest)" opacity=".9">${blobs.slice(0,3).map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${m.can}" filter="url(#mCan)"/>`).join('')}</g>`;
  g+=`<g opacity=".45" filter="url(#mForest)"><g filter="url(#mSoft4)"><g fill="${m.land}" filter="url(#mLight)">${blobs.slice(3).map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g></g></g>`;
  // Gehweg um den Parkplatz
  const pw=12,sw=isl.theme==='schnee'?'#dfe5ea':isl.theme==='wueste'?'#d8c39a':'#c9c3b5';
  g+=`<rect x="${ex.x-pw}" y="${ex.y-pw}" width="${ex.w+2*pw}" height="${ex.h+2*pw}" rx="10" fill="#000" opacity=".2" transform="translate(2 3)"/><rect x="${ex.x-pw}" y="${ex.y-pw}" width="${ex.w+2*pw}" height="${ex.h+2*pw}" rx="10" fill="${sw}"/><rect x="${ex.x-pw}" y="${ex.y-pw}" width="${ex.w+2*pw}" height="${ex.h+2*pw}" rx="10" fill="url(#mPave)"/>`;
  // Laternen und Bänke am Gehweg
  for(let i=0;i<6;i++){const side=i%4,t=(i*.37+.15)%1;let x,y;
    if(side===0){x=ex.x+ex.w*t;y=ex.y-pw-6}else if(side===1){x=ex.x+ex.w+pw+6;y=ex.y+ex.h*t}else if(side===2){x=ex.x+ex.w*t;y=ex.y+ex.h+pw+6}else{x=ex.x-pw-6;y=ex.y+ex.h*t}
    if(i%2)add(y,`<line x1="${x}" y1="${y}" x2="${x}" y2="${y-14}" stroke="#3b4047" stroke-width="1.4"/><circle cx="${x}" cy="${y-14.5}" r="2" fill="#fff6cf"/>${isl.theme==='nacht'||isl.v!=='tag'?`<circle cx="${x}" cy="${y-14.5}" r="8" fill="#fff1b0" opacity=".35"/>`:''}`);
    else add(y,sh(x+2,y,7,2)+`<rect x="${x-7}" y="${y-5}" width="14" height="2.2" fill="#8a5a36"/><rect x="${x-7}" y="${y-8}" width="14" height="1.6" fill="#a06a40"/><line x1="${x-6}" y1="${y-3}" x2="${x-6}" y2="${y}" stroke="#333" stroke-width="1"/><line x1="${x+6}" y1="${y-3}" x2="${x+6}" y2="${y}" stroke="#333" stroke-width="1"/>`)}
  // Bäume, Häuser, Menschen, Tiere außerhalb des Parkplatzes
  const spot=r=>{for(let t=0;t<40;t++){const x=R()*W,y=R()*H;if(free(x,y,r))return [x,y]}return null};
  const n=Math.round(W*H/2600);
  for(let i=0;i<n;i++){const p=spot(6);if(p)tree(p[0],p[1],6+R()*4)}
  for(const [x,y,r] of blobs.slice(0,3))for(let i=0;i<8;i++){const a=R()*6.28,x2=x+Math.cos(a)*r,y2=y+Math.sin(a)*r;if(free(x2,y2,4))tree(x2,y2,5+R()*3)}
  const placed=[];for(let i=0;i<3;i++){for(let t=0;t<30;t++){const p=spot(22);if(p&&!placed.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<48)){placed.push(p);const k=kindOf();house(p[0],p[1],22+R()*10,18+R()*6,k==='c'||k==='f'?1:(R()<.5?2:1),m.roofs[R()*m.roofs.length|0],k);break}}}
  for(let i=0;i<5;i++){const p=spot(3);if(p)human(p[0],p[1],i+isl.i)}
  const herd=(fn,c)=>{const p=spot(14);if(!p)return;for(let i=0;i<c;i++){const x=p[0]+(R()-.5)*26,y=p[1]+(R()-.5)*16;if(free(x,y))fn(x,y)}};
  if(m.animals==='cows')herd(cow,3);if(m.animals==='sheep')herd(sheep,5);if(m.animals==='deer')herd(deer,2);if(m.animals==='camel')herd(camel,2);
  obj.sort((a,b)=>a[0]-b[0]);
  return `<g filter="url(#mRelief)">${g}</g>`+obj.map(o=>o[1]).join('');
}
// Für die Inselkarte: einzelne Deko-Objekte und Wahrzeichen (uid-Präfix vermeidet doppelte Verlaufs-IDs)
function deco(kind,x,y,r,seed){const R=rng(seed+1);return DECO[kind](x,y,r,R)}
function mark(kind,x,y,seed){return landmark(kind,x,y,rng(seed+3))}
function resetIds(p){uid=p}
G.WORLD={DECO_ORDER,buildDeco,ISLANDS,islandOf,look,groundBg,stopBg,cloudsBg,islandSVG,deco,mark,resetIds,mapDefs,scene,backdrop,THEMES:T};
})(self);
