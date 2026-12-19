// Berechnet die Tabelle AT in logic.js neu: node tools/attempts.js
const fs=require('fs'),path=require('path'),f=path.join(__dirname,'..','logic.js');
let src=fs.readFileSync(f,'utf8');
src=src.replace(/const AT="[^"]*";/,'const AT="";');fs.writeFileSync(f,src);
delete require.cache[require.resolve(f)];require(f);const BP=globalThis.BP;
let at='';for(let n=1;n<=BP.LEVELS;n++){const a=BP.generateSlow(n);at+=a<0?'-':a.toString(36)}
src=src.replace(/const AT="[^"]*";/,`const AT="${at}";`);fs.writeFileSync(f,src);
console.log('AT',at);
