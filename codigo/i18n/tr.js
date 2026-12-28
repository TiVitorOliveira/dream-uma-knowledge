const acorn=require('./acorn'),fs=require('fs');
const [,,src,out]=process.argv;let js=fs.readFileSync(src,'utf8');
// ajustes de código que dependem da ordem das palavras ou do formato dos números
const code=[["BN[k+'_bonus']='Bônus de '+n;BN['initial_'+k]=n+' inicial'","BN[k+'_bonus']=n+' bonus';BN['initial_'+k]='Initial '+n"],
["`Aumenta o ganho de ${n} ao treinar junto`","`Increases ${n} gain when training together`"],["`Aumenta o ${n} no início da carreira`","`Increases ${n} at the start of the career`"],
["'Treino de '+s","s+' training'"],["toLocaleString('pt-BR')","toLocaleString('en-US')"],[".toFixed(d).replace('.',',')",".toFixed(d)"],["v.replace('.',',')","v"],["{Raridade:['SSR'","{Rarity:['SSR'"],[",Tipo:[",",Type:["],[",Efeito:[",",Effect:["],["Pista:[","Surface:["]];
for(const[a,b]of code){if(js.includes(a))js=js.split(a).join(b);else console.error('ajuste não encontrado:',a)}
const dict=new Map(fs.readFileSync(__dirname+'/en.tsv','utf8').split('\n').filter(Boolean).map(l=>{const p=l.split('|');return p.length==2?p:(()=>{const h=p.length/2;return[p.slice(0,h).join('|'),p.slice(h).join('|')]})()}));
const exact=JSON.parse(fs.readFileSync(__dirname+'/exact.json','utf8'));
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const L='[\\p{L}\\p{N}_]';
const keys=[...dict.keys()].sort((a,b)=>b.length-a.length);
const re=new RegExp(keys.map(k=>(/^[\p{L}\p{N}]/u.test(k)?`(?<!${L})`:'')+esc(k)+(/[\p{L}\p{N}]$/u.test(k)?`(?!${L})`:'')).join('|'),'gu');
const used=new Set;
const t=v=>v in exact?exact[v]:v.replace(re,m=>{used.add(m);return dict.get(m)});
const edits=[];
(function w(n){if(!n||typeof n!='object')return;if(Array.isArray(n))return n.forEach(w);
if(n.type=='Literal'&&typeof n.value=='string'){const v=t(n.value);if(v!=n.value)edits.push([n.start,n.end,JSON.stringify(v).replace(/</g,'\\x3c')])}
else if(n.type=='TemplateElement'){const raw=js.slice(n.start,n.end),v=n.value.raw,nv=v in exact?exact[v]:v.replace(re,m=>{used.add(m);return dict.get(m).replace(/[`\\]|\$\{/g,'\\$&')});if(nv!=v)edits.push([n.start,n.end,nv])}
if(!n.regex)for(const k in n)if(k!='type'&&k!='value'||(k=='value'&&n.type=='Property'))w(n[k])})(acorn.parse(js,{ecmaVersion:'latest'}));
edits.sort((a,b)=>b[0]-a[0]);for(const[a,b,v]of edits)js=js.slice(0,a)+v+js.slice(b);
acorn.parse(js,{ecmaVersion:'latest'});
fs.writeFileSync(out,js);
// sobras com cara de português
const left=new Set;(function w(n){if(!n||typeof n!='object')return;if(Array.isArray(n))return n.forEach(w);const v=n.type=='Literal'&&typeof n.value=='string'?n.value:n.type=='TemplateElement'?n.value.raw:null;
if(v&&/[áàâãéêíóôõúç]|\b(cavala|corrida|parente|dica|nenhum|para|com|sem|não|uma? [a-z]+ção)\b/i.test(v))left.add(v.slice(0,90));for(const k in n)if(k!='type'&&!n.regex)w(n[k])})(acorn.parse(js,{ecmaVersion:'latest'}));
if(process.env.SHOW)console.error('sobras:',JSON.stringify([...left]),'\nnão usadas:',keys.filter(k=>!used.has(k)).length);
