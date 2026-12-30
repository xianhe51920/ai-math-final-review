// node src/build.js：把公式提前画好，字体也放进去，生成一个可以单独打开的 index.html
const fs=require('fs'),path=require('path');
const kd=process.env.KATEX||path.join(__dirname,'../../../ai-math/preview-packages/node_modules/katex/dist');
const katex=require(path.join(kd,'katex.js'));
const {mods,qs,ch,fl,note,wrong,care}=require('./content');
const concept=require('./concept');
const k=(s,d)=>katex.renderToString(s,{displayMode:d,output:'html',throwOnError:true,strict:false});
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\n/g,'<br>');
const txt=s=>s.replace(/\*\*(.+?)\*\*/g,'\u0001$1\u0002').split(/(\$[^$]+\$)/).map(x=>x.startsWith('$')?k(x.slice(1,-1),false):esc(x)).join('').replace(/\u0001/g,'<strong>').replace(/\u0002/g,'</strong>');
const tree=`<svg class="tree" viewBox="0 0 520 236" role="img" aria-label="聚类图：A 和 D 先合并，再依次并入 E、B、C"><g fill="none" stroke="currentColor" stroke-width="2"><path d="M124 10V40M30 70V40H218V80M130 110V80H305V120M230 150V120H380V160M330 190V160H430V190"/>${[[30,70],[130,110],[230,150],[330,190],[430,190]].map(([x,y])=>`<rect x="${x-18}" y="${y}" width="36" height="34"/>`).join('')}</g><g fill="currentColor" font-size="18" text-anchor="middle">${[['C',30,93],['B',130,133],['E',230,173],['A',330,213],['D',430,213]].map(([t,x,y])=>`<text x="${x}" y="${y}">${t}</text>`).join('')}</g><g class="d" font-size="15">${[[50,228,44],[48,315,84],[47,390,124],[46,440,164]].map(([t,x,y])=>`<text x="${x}" y="${y}">${t}</text>`).join('')}</g></svg>`;
const blk=b=>typeof b==='string'?`<p>${txt(b)}</p>`:b.f?`<div class="fx">${b.f.map(x=>k(x,true)).join('')}</div>`:b.svg?tree:b.h?`<p class="how">${txt(b.h)}</p>`
 :`<div class="scroll"><table class="num">${b.tab.map((r,i)=>`<tr>${r.map((c,j)=>i&&j?`<td>${txt(c)}</td>`:`<th>${txt(c)}</th>`).join('')}</tr>`).join('')}</table></div>`;
const all=a=>a.map(blk).join(''),rows=a=>`<div class="scroll"><table>${a.map(c=>`<tr>${c.map(y=>`<td>${txt(y)}</td>`).join('')}</tr>`).join('')}</table></div>`;
const D={gn:concept.map(([t,a])=>[t,a.map(x=>x.map(txt))]),mods:mods.map(m=>({t:m.t,p:m.p.map(p=>({t:p.t,b:all(p.b)}))})),
 qs:qs.map(q=>({n:q.n,t:q.t,q:all(q.q),s:q.s.map(s=>[txt(s[0]),all(s[1])]),x:txt(q.x)})),
 ch:ch.map(x=>[all(x[0]),x[1].map(txt),x[2],all(x[3])]),fl:fl.map(x=>[txt(x[0]),txt(x[1]),all(x[2])]),
 note:note.map(([h,a])=>`<h2>${h}</h2>${rows(a)}`).join(''),
 wrong:wrong.map(w=>w.map(txt)),care:rows(care)};
const need=['Main-Regular','Main-Bold','Math-Italic','Size1-Regular','Size2-Regular','Size3-Regular','Size4-Regular'];
let css=fs.readFileSync(path.join(kd,'katex.min.css'),'utf8');
css=css.replace(/@font-face\{[^}]*\}/g,f=>{const n=need.find(n=>f.includes(`KaTeX_${n}.woff2`));if(!n)return'';
 const b=fs.readFileSync(path.join(kd,`fonts/KaTeX_${n}.woff2`)).toString('base64');return f.replace(/src:[^}]*/,`src:url(data:font/woff2;base64,${b}) format("woff2")`)});
const html=fs.readFileSync(path.join(__dirname,'template.html'),'utf8').replace('/*KATEX*/',()=>css).replace('/*BUY*/',()=>'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'buy67.png')).toString('base64')).replace('/*COVER*/',()=>'data:image/webp;base64,'+fs.readFileSync(path.join(__dirname,'cover67.webp')).toString('base64')).replace('/*DATA*/',()=>JSON.stringify(D).replace(/<\//g,'<\\/'));
fs.writeFileSync(path.join(__dirname,'../index.html'),html);
console.log('概念',concept.reduce((n,c)=>n+c[1].length,0),'讲解',mods.reduce((n,m)=>n+m.p.length,0),'大题',qs.length,'选择',ch.length,'填空',fl.length,'KB',Math.round(html.length/1024));
