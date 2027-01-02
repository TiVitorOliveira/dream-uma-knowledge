/* ===== Deck Maker =====
   Junta duas notas: skills (quanto cada skill que os cards dão rende nesta corrida, medido no simulador) e
   treino (uma carreira simplificada, turno a turno, com os efeitos e o Unique Effect de cada card).
   Serve para comparar decks entre si; não prevê o resultado exato de uma carreira. */
/* ess: cards ligados ao cenário, do melhor para o mais simples. corr: corridas na carreira. rb: bônus de corrida mínimo */
const DKSC=[
{k:'gm',n:'Grandmasters',ess:['Ancestors & Guides'],corr:12,why:'É o card ligado a este cenário.'},
{k:'gl',n:'Grand Concert',ess:['Light Hello'],corr:12,why:'Card obrigatório neste cenário.'},
{k:'tb',n:'Trackblazer',ess:["The Throne's Assemblage"],corr:30,rb:50,why:'Forte em bônus de corrida e skill points. Aqui, tente somar 50% ou mais de bônus de corrida no deck.'},
{k:'uc',n:'Unity Cup',ess:['Riko Kashimoto'],corr:12,base:1,why:'Está na maioria dos decks deste cenário.'},
{k:'ura',n:'URA Finale',ess:['Tazuna Hayakawa'],corr:12,why:'Ajuda com energia, humor e chance de falha.'}];
/* treino por nível da instalação (Speed, Stamina, Power, Guts, Wit): [status ganhos, energia] */
const DKT=[[[[11,0,6,0,0],[12,0,6,0,0],[13,0,6,0,0],[14,0,7,0,0],[15,0,8,0,0]],[[0,10,0,6,0],[0,11,0,6,0],[0,12,0,6,0],[0,13,0,7,0],[0,14,0,8,0]],[[0,6,9,0,0],[0,6,10,0,0],[0,6,11,0,0],[0,7,12,0,0],[0,8,13,0,0]],[[5,0,5,8,0],[5,0,5,9,0],[5,0,5,10,0],[6,0,5,11,0],[6,0,5,13,0]],[[2,0,0,0,10],[2,0,0,0,11],[2,0,0,0,12],[3,0,0,0,13],[4,0,0,0,14]]],
[[[8,0,4,0,0],[9,0,4,0,0],[10,0,4,0,0],[11,0,5,0,0],[12,0,6,0,0]],[[0,8,0,6,0],[0,9,0,6,0],[0,10,0,6,0],[0,11,0,7,0],[0,12,0,8,0]],[[0,4,9,0,0],[0,4,10,0,0],[0,4,11,0,0],[0,5,12,0,0],[0,6,13,0,0]],[[3,0,3,6,0],[3,0,3,7,0],[3,0,3,8,0],[4,0,3,9,0],[4,0,4,10,0]],[[2,0,0,0,6],[2,0,0,0,7],[2,0,0,0,8],[3,0,0,0,9],[4,0,0,0,10]]]];
const DKE=[[21,22,23,25,27],[19,20,21,23,25],[20,21,22,24,26],[22,23,24,26,28],[-5,-5,-5,-5,-5]];
const DKTY=['speed','stamina','power','guts','wisdom'],DKLS='dream-uma-cards';
const dk={sc:'gm',w:50,mode:'all',lb:4,na:true,sel:['','','','','',''],own:{},busy:false,msg:'',err:false,res:null,med:null,ess:true,ty:'',rar:'SSR',got:false};
try{const j=JSON.parse(localStorage.getItem(DKLS)||'{}');for(const k of['sc','w','mode','lb','na','ess'])if(k in j)dk[k]=j[k];if(j.own&&typeof j.own=='object')dk.own=j.own;if(!DKSC.some(s=>s.k==dk.sc))dk.sc='gm'}catch(e){}
const dkSave=()=>{try{const{sc,w,mode,lb,na,ess,own}=dk;localStorage.setItem(DKLS,JSON.stringify({sc,w,mode,lb,na,ess,own}))}catch(e){}};
const dkSc=()=>DKSC.find(s=>s.k==dk.sc),dkKey=c=>`${c[1]} #${c[0]}`,dkOwn=c=>dk.own[c[0]]!=null,dkName=c=>c[1].split(' [')[0].replace(/ (SSR|SR|R)$/,'');
const dkLb=c=>dk.mode=='mine'?(dkOwn(c)?+dk.own[c[0]]:4):+dk.lb;
const dkEssAll=s=>D.C.filter(c=>s.ess.includes(dkName(c))&&c[4]).sort(byRar);
/* entre as versões do card do cenário: a que você tem, senão a melhor (emprestada) */
const dkEss=s=>{const l=dkEssAll(s);return dk.mode=='mine'&&l.find(c=>dkOwn(c)&&c[2]=='SSR')||l[0]};
function dkSetEss(on){const all=new Set(DKSC.flatMap(s=>dkEssAll(s).map(dkKey)));dk.sel=dk.sel.map(v=>all.has(v)?'':v);dk.ess=on;if(!on)return;const c=dkEss(dkSc());if(!c)return;let n=dk.sel.lastIndexOf('');if(n<0)n=5;dk.sel[n]=dkKey(c)}
const dkMe=()=>{const u=find.U.get(race.uma);return u?u[1]:''};
function dkBlock(x,n){if(dkMe()&&dkMe()==dkName(x))return'Mesma personagem da cavala';return dk.sel.some((v,i)=>i!=n&&find.C.get(v)&&dkName(find.C.get(v))==dkName(x))?'Personagem já está no deck':''}
/* --- efeitos prontos para a conta --- */
function dkCard(c,lb=dkLb(c)){const l='lv'+(CAP[c[2]]+5*lb),e={};for(const k in c[9])e[k]=c[9][k][l]||0;const on=uqOnAt(c,l),sb=UQS.map(k=>e[k]||0);
return{c,lb,id:c[0],nm:dkName(c),ty:DKTY.indexOf(c[3]),grp:c[3]=='group',fb:e.friendship_bonus||0,mo:e.motivation_bonus||0,tr:e.training_bonus||0,sb,sp:e.skill_point_bonus||0,sy:e.specialty_priority||0,b0:e.initial_bond||0,rb:e.race_bonus||0,hf:e.hint_frequency||0,en:e.energy_cost_reduction||0,fp:e.failure_protection||0,wr:e.wisdom_friendship_recovery||0,ini:DKTY.map(k=>e['initial_'+k]||0),uq:on?D.UQ?.[c[0]]||[]:[]}}
const DKO={fb:0,mo:0,tr:0,sb:[0,0,0,0,0],sp:0,en:0,wr:0};
const dkPut=(k,v)=>{const o=DKO;if(k==1)o.fb+=v;else if(k==2)o.mo+=v;else if(k>=3&&k<=7)o.sb[k-3]+=v;else if(k==8)o.tr+=v;else if(k==30)o.sp+=v;else if(k==41)for(let i=0;i<5;i++)o.sb[i]+=v;else if(k==28)o.en+=v;else if(k==31)o.wr+=v};
/* efeitos condicionais do Unique Effect neste treino; n: cards no treino, fr: amizade ativa */
function dkDyn(x,i,S,f,n,fr){const o=DKO;o.fb=o.mo=o.tr=o.sp=o.en=o.wr=0;o.sb.fill(0);for(const u of x.uq){const t=u[0],a=u[1],b=u[2],c=u[3],d=u[4],e=u[5];
if(t==101){if(S.bond[i]>=a){dkPut(b,c);if(d)dkPut(d,e)}}
else if(t==102){if(S.bond[i]>=a&&f!=x.ty)o.tr+=b}else if(t==103){if(S.types>=a)o.tr+=b}else if(t==104)o.tr+=b*S.t/S.T;else if(t==106)dkPut(b,Math.min(a,S.fr[i])*c);
else if(t==107){if(S.en<=b*10)o.fb+=S.en<=c?d:d-(d-e)*(S.en-c)/Math.max(1,b*10-c)}else if(t==108)o.tr+=d+2;else if(t==109){let z=0;for(const q of S.bond)z+=q;o.tr+=Math.min(20,z/b|0)}
else if(t==110)o.tr+=b*(n-1);else if(t==111)o.tr+=b*S.lv[f];else if(t==113){if(fr)dkPut(a,b)}else if(t==114)o.tr+=Math.min(c,S.en/b);else if(t==116)dkPut(b,c*Math.min(d,S.t/S.T*d*1.3|0));else if(t==117){let z=0;for(const q of S.lv)z+=q;o.tr+=c*Math.min(1,z/a)}
else if(t==120&&S.bond[i]>=b){for(const q of S.deck)if(q.ty>=0){if(o.sb[q.ty]<d)o.sb[q.ty]++}else if(o.sp<d)o.sp++}}return o}
/* quanto vale chegar a v com objetivo n: o começo vale mais que o fim, para o deck não ignorar um status */
const dkGain=(v,n)=>v<n?v*(1.6-.6*v/n):n+(v-n)*.25;
/* carreira simplificada: cada card cai em um treino, escolhe o melhor, descansa quando compensa */
function dkTrain(deck,X,N){const{sc,grow,need,W}=X,T=72-sc.corr,tab=DKT[sc.base||0],L=deck.length,tot=[0,0,0,0,0],app=Array(L).fill(0);let SP=0,rb=0,extra=0;const types=new Set;
const ini=[0,0,0,0,0];for(const x of deck){rb+=x.rb;types.add(x.c[3]);for(let i=0;i<5;i++)ini[i]+=x.ini[i];for(const u of x.uq)if(u[0]==115)extra+=u[2];else if(u[0]==105)for(const q of deck)if(q.ty>=0)ini[q.ty]+=u[1];else for(let i=0;i<5;i++)ini[i]+=u[2]}
const at=[[],[],[],[],[]],sb=[0,0,0,0,0],out=[0,0,0,0,0],bout=[0,0,0,0,0],isF=Array(L).fill(false);
for(let r=0;r<N;r++){let q=mix(7919*(r+1));const S={deck,bond:deck.map(x=>Math.min(100,x.b0+extra)),fr:Array(L).fill(0),lv:[1,1,1,1,1],en:100,t:0,T,types:types.size},cnt=[0,0,0,0,0],g=[...ini],B=S.bond;
for(let t=0;t<T;t++){S.t=t;for(const l of at)l.length=0;
for(let i=0;i<6;i++){const p=(q=mix(q))/4294967296,p2=(q=mix(q))/4294967296;if(i>=L)continue;const x=deck[i],own=100+(x.ty>=0?x.sy:0);let v=p*((x.ty>=0?450:550)+own);if(v<own){at[x.ty>=0?x.ty:p2*5|0].push(i);continue}let k=(v-own)/100|0;if(k>3)continue;if(x.ty>=0&&k>=x.ty)k++;at[k].push(i)}
let bf=-1,bosp=0,bcost=0,bv=S.en<100?Math.min(50,100-S.en)*.75:0;
for(let f=0;f<5;f++){const here=at[f],n=here.length,lv=S.lv[f]-1,b=tab[f][lv];let fm=1,mo=0,tr=0,sp=f==4?5:4,en=0,wr=0,fp=0,bo=0,any=false;sb.fill(0);
for(const i of here){const x=deck[i];isF[i]=x.fb>0&&B[i]>=80&&(x.ty==f||x.grp&&(t*7+i)%3==0);any||=isF[i]}
for(const i of here){const x=deck[i],F=isF[i],d=x.uq.length?dkDyn(x,i,S,f,n,any):null;if(F){fm*=1+x.fb/100;wr+=x.wr}mo+=x.mo;tr+=x.tr;sp+=x.sp;en+=x.en;fp+=x.fp;for(let s=0;s<5;s++)sb[s]+=x.sb[s];if(d){if(F){fm*=1+d.fb/100;wr+=d.wr}mo+=d.mo;tr+=d.tr;sp+=d.sp;en+=d.en;for(let s=0;s<5;s++)sb[s]+=d.sb[s]}if(B[i]<80)bo++}
const m=fm*(1.2+.002*mo)*(1+tr/100)*(1+.05*n);let v=0;for(let s=0;s<5;s++){if(!b[s]){out[s]=0;continue}const z=Math.min(100,Math.floor((b[s]+sb[s])*m*(1+grow[s]/100)));out[s]=z;v+=W[s]*(dkGain(g[s]+z,need[s])-dkGain(g[s],need[s]))}
const osp=Math.floor(sp*m),c=DKE[f][lv],cost=c>0?c*(1-Math.min(70,en)/100):c-wr;v+=osp*.45+bo*(t<T*.5?7:2)-cost*.75;
if(f<4&&S.en<52){const fail=Math.min(.9,(52-S.en)*.022)*(1-Math.min(80,fp)/100);v=v*(1-fail)-fail*40}
if(v>bv){bv=v;bf=f;bosp=osp;bcost=cost;for(let s=0;s<5;s++)bout[s]=out[s]}}
if(bf<0){S.en=Math.min(100,S.en+50);continue}
for(let s=0;s<5;s++)g[s]+=bout[s];SP+=bosp;S.en=Math.max(0,Math.min(100,S.en-bcost));for(const i of at[bf]){B[i]=Math.min(100,B[i]+7);app[i]++;if(isF[i])S.fr[i]++}if(++cnt[bf]%4==0&&S.lv[bf]<5)S.lv[bf]++}
for(let s=0;s<5;s++)tot[s]+=g[s]+sc.corr*2*(1+rb/100);SP+=sc.corr*35*(1+rb/100)}
const st=tot.map(v=>v/N);let v=0,all=0;for(let s=0;s<5;s++){v+=W[s]*dkGain(st[s],need[s]);all+=W[s]*need[s]}return{st,sp:SP/N,rb,app:app.map(v=>v/N),v:v/all}}
/* chance de ter cada skill e o que elas somam, comprando as que mais rendem por SP */
const DKEV=.85;
function dkSkills(deck,tr,X){const p=new Map(),de=new Map();deck.forEach((x,i)=>{const put=(id,q,s)=>{if(!X.med.has(id))return;p.set(id,1-(1-(p.get(id)||0))*(1-q));(de.get(id)||de.set(id,[]).get(id)).push([x.id,s])};const ev=new Set(x.c[8]);for(const id of ev)put(id,DKEV,'★');const h=x.c[5];if(h.length){const q=1-Math.exp(-tr.app[i]*.075*(1+x.hf/100)/h.length);for(const id of new Set(h))if(!ev.has(id))put(id,q,'●')}});
const fam=new Map();for(const[id,q]of p){const m=X.med.get(id),v=m.v*q,k=famOf(id),o=fam.get(k);if(v>.005&&(!o||v>o.v))fam.set(k,{id,v,q,one:m.v,h:m.h,cost:m.cost,de:de.get(id)})}
let sp=(tr.sp+500)*.7,v=0,cura=X.cura;const l=[...fam.values()].sort((a,b)=>b.v/b.cost-a.v/a.cost),buy=[];for(const o of l)if(o.cost*o.q<=sp){let z=o.v;if(o.h){z=Math.min(z,cura);if(z<.05)continue;cura-=z;o.v=z}sp-=o.cost*o.q;v+=z;buy.push(o)}
return{v,buy:buy.sort((a,b)=>b.v-a.v)}}
function dkEval(deck,X,N){const tr=dkTrain(deck,X,N),sk=X.med.size?dkSkills(deck,tr,X):{v:0,buy:[]},w=X.sb?X.w:0;let t=w==1?sk.v/(X.sb||1):(1-w)*tr.v/(X.tb||1)+w*sk.v/(X.sb||1);if(X.sc.rb&&tr.rb<X.sc.rb&&deck.length==6)t-=(X.sc.rb-tr.rb)*.008;return{t,tr,sk}}
const dkSig=()=>JSON.stringify([race.uma,race.name,race.strategy,race.stats,race.apt,race.ground,race.weather,race.season,race.mood,race.uniq,dk.sc,dk.w,dk.mode,dk.mode=='mine'?dk.own:dk.lb,dk.na,dk.sel]);
const dkRaceSig=()=>JSON.stringify([race.uma,race.name,race.strategy,race.stats,race.apt,race.ground,race.weather,race.season,race.mood,race.uniq,race.seed,dk.na]);
/* só o que dá para comparar: personagem diferente da cavala e entre si */
const dkPool=()=>D.C.filter(c=>(!dk.na||c[4])&&c[3]!='friend'&&c[3]!='group'&&dkName(c)!=dkMe());
async function dkRun(){if(dk.busy||OPT.busy||LOB.busy)return;const fixed=dk.sel.map((v,n)=>({n,c:find.C.get(v)})).filter(x=>x.c),no=m=>{dk.msg=m;dk.err=true;keep()};
if(!find.U.get(race.uma))return no('Escolha a cavala antes.');
if(dk.mode=='mine'){const fora=fixed.filter(x=>!dkOwn(x.c));if(!Object.keys(dk.own).length)return no('Marque os seus cards em "Meus cards", ou troque para "Todos os cards".');if(fora.length>1)return no(`Só dá para pegar 1 card emprestado, e você fixou ${fora.length} que não tem: ${fora.map(x=>dkName(x.c)).join(', ')}.`)}
const sig=dkSig(),rs=dkRaceSig(),stop={},say=async t=>{dk.msg=t;const p=$('#dkmsg');if(p)p.textContent=t;await new Promise(z=>setTimeout(z));if(dkSig()!=sig)throw stop};dk.busy=true;dk.err=false;dk.msg='Preparando…';keep();
try{const u=find.U.get(race.uma),sc=dkSc(),pool=dkPool(),inn=new Set([...u[11],...u[12]].map(Number));aptOf(race);
/* 1. quanto rende cada skill que os cards podem dar */
if(dk.med?.key!=rs){const was=PULL.na;PULL.na=dk.na;let ok;try{ok=new Set(raceSkills())}finally{PULL.na=was}const ids=[...new Set([...pool,...D.C.filter(c=>(!dk.na||c[4])&&(c[3]=='friend'||c[3]=='group'))].flatMap(c=>[...c[5],...c[8]]).map(Number))].filter(i=>ok.has(i)&&!inn.has(i)&&!debFx(i).length);
const s={...race,skills:race.uniq?[+race.uniq]:[]};delete s.deb;/* velocidade é medida com HP de sobra; cura, com os status de verdade e até o que o HP que falta custa */
const N=14;let S2=s;for(let e=+s.stats[1];;e=Math.min(2500,e+200)){S2={...s,stats:s.stats.map((v,i)=>i==1?e:v)};if(e>=2500||simulate(S2,null,N,true).runs.every(r=>r.spurt&&!r.out))break}
const z=simulate(s,null,N,true).runs,z2=simulate(S2,null,N,true).runs,dif=(a,b)=>avg(b.map((x,i)=>(a[i].raw-x.raw)*x.tr.at(-1)[2]/2.5)),cura=Math.max(0,dif(z,z2)),m=new Map();
for(let n=0;n<ids.length;n++){if(!(n%4))await say(`Medindo as skills dos cards: ${n+1} de ${ids.length}…`);const h=lobHeal(ids[n])>0,w=simulate(h?s:S2,[...s.skills,ids[n]],N,true);if(w.miss.includes(ids[n]))continue;const v=dif(h?z:z2,w.runs);if(v>.03)m.set(ids[n],{v,h,cost:lobCost(ids[n])})}/* peso de cada status: corpos perdidos com 200 a menos nele, nesta corrida */
await say('Medindo o peso de cada status…');const perde=race.stats.map((v,i)=>{const S=i==1?s:S2,q={...S,stats:S.stats.map((x,j)=>j==i?Math.max(100,x-200):x)};return Math.max(0,-dif(i==1?z:z2,simulate(q,null,N,true).runs))}),med=avg(perde)||1,W=perde.map(v=>.6+.6*Math.min(2.5,v/med));
dk.med={key:rs,m,cura,W,perde,hp:z.filter(r=>r.out).length/z.length}}
/* 2. procura o deck: primeiro o teto de cada nota, depois a mistura pedida */
const X={sc,grow:u[5],need:race.stats.map(v=>Math.max(100,+v-350)),med:dk.med.m,cura:dk.med.cura,W:dk.med.W,w:0,tb:0,sb:0},cand=pool.map(c=>({...dkCard(c),own:dk.mode!='mine'||dkOwn(c)})),fx=fixed.map(x=>({...dkCard(x.c),own:dk.mode!='mine'||dkOwn(x.c)}));
const fits=(d,x,skip)=>{let b=0;for(let i=0;i<d.length;i++){if(i==skip)continue;if(d[i].nm==x.nm)return false;if(!d[i].own)b++}return x.own||!b};
/* pré-seleção: os que mais ajudam sozinhos, mais os melhores de cada tipo */
const curto=()=>{const l=cand.filter(x=>fits(fx,x)).map(x=>({x,e:dkEval([...fx,x],X,4).t})).sort((a,b)=>b.e-a.e),s=new Set;for(const g of[l.filter(o=>o.x.own),l.filter(o=>!o.x.own)]){g.slice(0,26).forEach(o=>s.add(o.x));for(let t=0;t<5;t++)g.filter(o=>o.x.ty==t).slice(0,7).forEach(o=>s.add(o.x))}return[...s]};
const search=async(lab,np)=>{let melhor=null;const nf=fx.length,C=curto(),partidas=[null,[0,0,1,4,4,4],[0,0,2,2,4,4],[0,0,0,3,3,4]].slice(0,np);
for(let s=0;s<partidas.length;s++){const d=[...fx];while(d.length<6){await say(`${lab} ${s+1} de ${partidas.length}…`);const ty=partidas[s]?.[d.length-nf];let b=null;for(const x of C){if(ty!=null&&x.ty!=ty||!fits(d,x))continue;const e=dkEval([...d,x],X,3).t;if(!b||e>b.e)b={e,x}}if(!b)for(const x of[...C,...cand])if(fits(d,x)){b={x};break}if(!b)break;d.push(b.x)}
if(d.length<6&&melhor)continue;let now=dkEval(d,X,12).t;
/* troca um por vez enquanto melhorar, testando os mais promissores */
for(let pass=0;pass<4;pass++){let mudou=false;for(let n=nf;n<d.length;n++){await say(`${lab} ${s+1} de ${partidas.length}…`);const l=C.filter(x=>fits(d,x,n)&&x!==d[n]).map(x=>{const q=[...d];q[n]=x;return{x,e:dkEval(q,X,3).t}}).sort((a,b)=>b.e-a.e).slice(0,7);let b=null;for(const o of l){const q=[...d];q[n]=o.x;const e=dkEval(q,X,12).t;if(e>now+.0015&&(!b||e>b.e))b={e,x:o.x}}if(b){d[n]=b.x;now=b.e;mudou=true}}if(!mudou)break}
if(!melhor||now>melhor.e)melhor={e:now,d}}return melhor};
if(fx.length<6){X.w=0;X.tb=1;const a=await search('Melhor treino possível: tentativa',2);X.tb=dkEval(a.d,X,40).tr.v;if(X.med.size){X.w=1;X.sb=1;const b=await search('Melhores skills possíveis: tentativa',2);X.sb=dkEval(b.d,X,40).sk.v}X.w=dk.w/100}
else{const e=dkEval(fx,X,40);X.tb=e.tr.v;X.sb=e.sk.v;X.w=dk.w/100}
const m=fx.length<6?await search('Montando o deck: tentativa',4):{d:fx};let fim=dkEval(m.d,X,60);
/* 3. trocas que custam pouco, para quem não tem o card */
let alt=[];for(let volta=0;volta<7;volta++){alt=[];let up=null;for(let n=0;n<m.d.length;n++){if(n<fx.length){alt.push([]);continue}await say(`Procurando trocas: ${n+1} de 6…`);const l=cand.filter(x=>fits(m.d,x,n)&&x!==m.d[n]).map(x=>{const q=[...m.d];q[n]=x;return{x,e:dkEval(q,X,3).t}}).sort((a,b)=>b.e-a.e).slice(0,8).map(o=>{const q=[...m.d];q[n]=o.x;return{x:o.x,id:o.x.id,own:o.x.own,d:dkEval(q,X,40).t-fim.t}}).sort((a,b)=>b.d-a.d).slice(0,3);if(l[0]?.d>.002&&(!up||l[0].d>up.d))up={n,...l[0]};alt.push(l.map(({id,own,d})=>({id,own,d})))}
if(!up||volta==6)break;m.d[up.n]=up.x;fim=dkEval(m.d,X,60)}
/* devolve cada card ao seu espaço: fixos onde estavam, o resto por tipo */
const slots=Array(6).fill(null);fixed.forEach((x,i)=>slots[x.n]={id:x.c[0],lb:fx[i].lb,own:fx[i].own,fix:1,alt:[]});const rest=m.d.slice(fx.length).map((x,i)=>({id:x.id,lb:x.lb,own:x.own,ty:x.ty,alt:alt[i+fx.length]})).sort((a,b)=>a.ty-b.ty);for(let n=0;n<6;n++)if(!slots[n])slots[n]=rest.shift()||null;
dk.res={sig,slots,st:fim.tr.st.map(Math.round),sp:Math.round(fim.tr.sp),rb:fim.tr.rb,tr:Math.min(100,Math.round(fim.tr.v/X.tb*100)),sk:X.sb?Math.min(100,Math.round(fim.sk.v/X.sb*100)):null,len:fim.sk.v,buy:fim.sk.buy,nmed:X.med.size,hp:dk.med.hp,cheio:m.d.length==6};dk.msg=''}
catch(x){if(x!==stop)console.error(x);dk.err=true;dk.msg=x===stop?'Algo mudou durante o cálculo. Monte de novo.':'Não foi possível montar: '+x.message}dk.busy=false;keep()}
/* --- tela --- */
const dkDia=(lb,at='')=>`<span class="dkdia" aria-label="Limit break ${lb}"${at}>${'◆'.repeat(lb)}${'◇'.repeat(4-lb)}</span>`;
function dkSlot(n){const v=dk.sel[n],fix=find.C.get(v),r=dk.res?.slots[n],c=fix||r&&D.C.find(x=>x[0]==r.id);if(!c)return`<div class="dks vazio"><button type="button" class="dkpic" data-slot="C|dk.sel.${n}" ${dk.busy?'disabled':''}><span class="ph">+</span></button><b>Livre</b><small>O site escolhe, ou toque para fixar</small></div>`;
const own=dk.mode!='mine'||dkOwn(c),alt=!fix&&r?.alt||[];return`<div class="dks${fix?' fix':''}"><button type="button" class="dkpic" data-slot="C|dk.sel.${n}" title="Trocar" ${dk.busy?'disabled':''}>${img('C',c[0])}</button>${own?'':'<i class="dkemp">Emprestado</i>'}<b>${esc(dkName(c))}</b><small>${esc(c[2])} ${esc(LB[c[3]]||c[3])}<br>${dkDia(fix?dkLb(c):r.lb)}</small>
<div class="dkb"><button type="button" data-dkfix="${n}" aria-pressed="${!!fix}" ${dk.busy?'disabled':''}>${fix?'Soltar':'Fixar'}</button><button type="button" data-info="C.${c[0]}">Ver</button></div>${alt.length?`<details class="dkalt"><summary>Trocar por</summary>${alt.map(a=>{const x=D.C.find(y=>y[0]==a.id);return`<button type="button" data-dkalt="${n}.${a.id}">${img('C',a.id)}<span>${esc(dkName(x))} <small>${esc(LB[x[3]]||x[3])}</small></span><em>${a.d>-.0005?'=':f(a.d*100,1)}</em></button>`}).join('')}</details>`:''}</div>`}
const dkBar=(n,v,t)=>`<div class="dkbar"><span>${n}</span><div><i style="width:${Math.max(2,Math.min(100,v))}%"></i></div><b>${t}</b></div>`;
function dkRes(){const r=dk.res;if(!r)return'';const old=r.sig!=dkSig(),sc=dkSc(),top=Math.max(...r.st,1);
return`<section class="optbox dkres"><h3>Como este deck se sai</h3>${old?'<p class="warn">Algo mudou desde a última montagem. Monte de novo para atualizar.</p>':''}${r.cheio?'':'<p class="warn">Faltaram cards para completar o deck. Marque mais em "Meus cards".</p>'}
<div class="dkcols"><div>${dkBar('Treino',r.tr,r.tr+'%')}${r.sk==null?'<p class="hint">Nenhuma skill dos cards rendeu nesta corrida.</p>':dkBar('Skills',r.sk,r.sk+'%')}<p class="hint">100% é o melhor que qualquer deck conseguiu em cada nota, com as mesmas regras.</p>
<p class="${sc.rb&&r.rb<sc.rb?'warn':'hint'}"><span>Bônus de corrida somado</span>: <b>${r.rb}%</b>${sc.rb?` <span>(recomendado: ${sc.rb}% ou mais)</span>`:''}</p>
<h4>Para onde vai o treino</h4>${r.st.map((v,i)=>dkBar(ST[i],v/top*100,'+'+v)).join('')}<p class="hint"><span>Skill points do treino e das corridas</span>: <b>~${r.sp}</b>. <span>Sem contar herança, eventos e itens do cenário.</span></p></div>
<div><h4>Skills que mais ajudam nesta corrida</h4>${r.buy.length?`<ol class="dksk">${r.buy.slice(0,12).map(o=>`<li><button type="button" class="sk k${cl(D.S[o.id])}" data-open="S.${o.id}">${sic(o.id)}<span>${esc(sn(o.id))}</span></button><span class="dkde">${o.de.map(([id,s])=>`<i title="${esc(D.C.find(x=>x[0]==id)?.[1]||'')}">${img('C',id)}${s}</i>`).join('')}</span><small>+${f(o.one)} <span>corpos</span><br><span>chance</span> ${Math.round(o.q*100)}%</small></li>`).join('')}</ol><p class="hint">● dica · ★ evento. A chance é estimada.</p>`:'<p class="hint">Nenhuma.</p>'}${r.hp>.2?'<p class="warn">Com estes status falta HP no fim, então recuperação rende mais.</p>':''}</div></div>
<div class="row"><button type="button" class="on" data-dkuse="1">Levar para "Faça uma cavala"</button><button type="button" data-dkcmp="1">Comparar estes cards</button></div></section>`}
function deckView(){race.seed??=2026;race.spot??=true;race.wit??=true;race.weather??=1;aptOf(race);if(rcat&&catOf(D.R[race.name||0])!=rcat)rcat=0;if(!dk.got){dk.got=true;if(dk.ess&&!dk.sel.some(Boolean))dkSetEss(true)}
const sc=dkSc(),e=dkEss(sc),dis=dk.busy?'disabled':'',no=Object.keys(dk.own).length;
return`<div class="race spt dkw"><aside class="rleft">${sidePanel(0)}</aside><div class="rright"><div class="row rctl">${raceCtl()}</div>${rmsg?`<p class="warn">${esc(rmsg)}</p>`:''}
<section class="optbox"><h3>Cenário</h3><div class="seg dksc" role="group" aria-label="Cenário">${DKSC.map(s=>`<button type="button" data-dksc="${s.k}" class="${s.k==dk.sc?'on':''}" aria-pressed="${s.k==dk.sc}" ${dis}>${s.n}</button>`).join('')}</div>
${e?`<label class="ck dkess"><input type="checkbox" data-dkess="1" ${dk.ess?'checked':''} ${dis}><span><b>${esc(dkName(e))}</b> <span>no deck.</span> ${sc.why}</span></label>`:''}</section>
<section class="optbox"><h3>Cards</h3><div class="row"><div class="seg" role="group">${[['all','Todos os cards'],['mine','Só os meus + 1 emprestado']].map(([k,t])=>`<button type="button" data-dkmode="${k}" class="${dk.mode==k?'on':''}" aria-pressed="${dk.mode==k}" ${dis}>${t}</button>`).join('')}</div><button type="button" data-dkmine="1">Meus cards (${no})</button>${dk.mode=='all'?`<label>Limit break<select data-dklb="1" ${dis}>${[0,1,2,3,4].map(i=>`<option value="${i}" ${i==dk.lb?'selected':''}>${'◆'.repeat(i)+'◇'.repeat(4-i)}</option>`).join('')}</select></label>`:''}<label class="ck"><input type="checkbox" data-dkna="1" ${dk.na?'checked':''} ${dis}>Só o que já saiu no Global</label></div>
<label class="dkw"><span>Prioridade</span><span>Treino</span><input type="range" min="0" max="100" step="10" value="${dk.w}" data-dkw="1" aria-label="Prioridade entre treino e skills" ${dis}><span>Skills</span></label>
<div class="dkdeck">${[0,1,2,3,4,5].map(dkSlot).join('')}</div>
<div class="row"><button type="button" class="on dkgo" data-dkrun="1" ${dis}>Montar deck</button>${dk.sel.some(Boolean)||dk.res?`<button type="button" data-dkclear="1" ${dis}>Limpar deck</button>`:''}</div><p id="dkmsg" role="status" class="${dk.err?'warn':''}">${esc(dk.msg)}</p></section>${dkRes()}
<details class="optbox dkhow"><summary>Como a conta é feita</summary><p>Skills: cada skill que os cards dão é testada no simulador com a sua cavala, na corrida e no estilo escolhidos. Skill de evento conta com 85% de chance; dica depende de quantas vezes o card aparece no treino.</p><p>Treino: uma carreira simplificada, turno a turno, com amizade, humor, eficácia, bônus de status, bônus de corrida e o Unique Effect de cada card. Os status da cavala ao lado são o objetivo.</p><p>Não entram: eventos com escolha, passeios, mecânicas próprias de cada cenário, herança e itens. Por isso Friend e Group só entram quando você fixa. Use para comparar decks, não para prever o status final.</p></details></div></div>`}
/* --- meus cards --- */
function drawOwn(){const l=D.C.filter(c=>(!dk.na||c[4])&&(!dk.ty||c[3]==dk.ty)&&(dk.rar=='own'?dkOwn(c):c[2]==dk.rar)).sort((a,b)=>CTYPES.indexOf(a[3])-CTYPES.indexOf(b[3])||b[0]-a[0]),y=dlg.open?dlg.scrollTop:0;
pop(`<p class="hint">Toque na foto para marcar que você tem. Os losangos são o limit break. Fica salvo neste navegador.</p><div class="row"><div class="seg" role="group" aria-label="Raridade">${[['SSR','SSR'],['SR','SR'],['R','R'],['own','Marcados']].map(([k,t])=>`<button type="button" data-dkrar="${k}" class="${dk.rar==k?'on':''}" aria-pressed="${dk.rar==k}">${t}</button>`).join('')}</div><div class="seg" role="group" aria-label="Tipo">${[['','Todos'],...CTYPES.map(v=>[v,LB[v]])].map(([k,t])=>`<button type="button" data-dkty="${k}" class="${dk.ty==k?'on':''}" aria-pressed="${dk.ty==k}">${t}</button>`).join('')}</div></div>
<div class="row"><button type="button" data-dkall="1">Marcar os que aparecem</button><button type="button" data-dkall="0">Desmarcar os que aparecem</button><b><span>Marcados</span>: ${Object.keys(dk.own).length}</b></div>
<div class="dkown">${l.map(c=>{const on=dkOwn(c),lb=+dk.own[c[0]]||0;return`<div class="${on?'on':''}"><button type="button" data-dkhave="${c[0]}" aria-pressed="${on}" aria-label="${esc(c[1])}" title="${esc(c[1])}">${img('C',c[0])}</button><small>${esc(dkName(c))}</small><span role="group" aria-label="Limit break">${[1,2,3,4].map(i=>`<button type="button" data-dkhlb="${c[0]}.${i}" aria-label="Limit break ${i}" aria-pressed="${on&&lb>=i}">${on&&lb>=i?'◆':'◇'}</button>`).join('')}</span></div>`}).join('')||'<p class="hint">Nenhum card aqui.</p>'}</div>`,'Meus cards');dlg.scrollTop=y;dk.list=l.map(c=>c[0])}
document.addEventListener('change',e=>{const d=e.target.dataset,t=e.target;if(d.dkess){dkSetEss(t.checked)}else if(d.dkna)dk.na=t.checked;else if(d.dklb)dk.lb=+t.value;else if(d.dkw)dk.w=+t.value;else return;dkSave();keep()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-dksc],[data-dkmode],[data-dkmine],[data-dkrun],[data-dkclear],[data-dkfix],[data-dkalt],[data-dkuse],[data-dkcmp],[data-dkrar],[data-dkty],[data-dkall],[data-dkhave],[data-dkhlb]');if(!b||b.disabled)return;const d=b.dataset;
if(d.dkrar||d.dkty!=null||d.dkall||d.dkhave||d.dkhlb){if(dk.busy&&!d.dkrar&&d.dkty==null)return;if(d.dkrar)dk.rar=d.dkrar;else if(d.dkty!=null)dk.ty=d.dkty;else if(d.dkall)for(const id of dk.list){if(d.dkall=='1')dk.own[id]??=0;else delete dk.own[id]}
else if(d.dkhave){if(dk.own[d.dkhave]!=null)delete dk.own[d.dkhave];else dk.own[d.dkhave]=0}else{const[id,i]=d.dkhlb.split('.').map(Number);dk.own[id]=dk.own[id]==i?i-1:i}dkSave();drawOwn();keep();return}
if(d.dkmine)return go({t:'own'});if(d.dkrun)return dkRun();if(dk.busy)return;
if(d.dksc){dk.sc=d.dksc;dk.res=null;if(dk.ess)dkSetEss(true)}else if(d.dkmode){dk.mode=d.dkmode;if(dk.ess)dkSetEss(true)}else if(d.dkclear){dk.sel=['','','','','',''];dk.res=null;dk.msg='';if(dk.ess)dkSetEss(true)}
else if(d.dkfix!=null){const n=+d.dkfix;if(dk.sel[n]){const c=find.C.get(dk.sel[n]);dk.sel[n]='';if(c&&dkEssAll(dkSc()).includes(c))dk.ess=false;if(dk.res?.slots[n]?.id!=c?.[0]&&dk.res)dk.res.slots[n]=null}else{const c=D.C.find(x=>x[0]==dk.res.slots[n].id);if(!dkBlock(c,n))dk.sel[n]=dkKey(c)}}
else if(d.dkalt){const[n,id]=d.dkalt.split('.').map(Number),c=D.C.find(x=>x[0]==id);if(!dkBlock(c,n))dk.sel[n]=dkKey(c)}
else if(d.dkuse){dk.res.slots.forEach((s,n)=>{const c=find.C.get(dk.sel[n])||s&&D.C.find(x=>x[0]==s.id);plan.cards[n]=c?dkKey(c):'';(plan.lb||(plan.lb=[4,4,4,4,4,4]))[n]=c?dkLb(c):4});if(race.uma&&plan.uma!=race.uma){plan.uma=race.uma;plan.star=null}tab='camp';dkSave();render();return scrollTo(0,0)}
else if(d.dkcmp){dk.res.slots.forEach((s,n)=>{const c=find.C.get(dk.sel[n])||s&&D.C.find(x=>x[0]==s.id);cmp.sel[n]=c?dkKey(c):'';cmp.lb[n]=c?dkLb(c):4});tab='cmp';render();return scrollTo(0,0)}
dkSave();keep()});
