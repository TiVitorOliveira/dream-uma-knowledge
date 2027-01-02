const T=/*IMGS*/;
/* as imagens chegam em pacotes depois que o site abre; até lá o lugar fica reservado (data-img) */
const temImg=key=>!!T[key]||IMGK.has(key),pic=(key,at='src')=>T[key]?`${at}="data:image/webp;base64,${T[key]}"`:`data-img="${key}"`;
const img=(k,id)=>temImg(k+id)?`<img alt="" ${pic(k+id)}>`:`<span class="ph">${id?'sem foto':'+'}</span>`;
const LB={speed:'Speed',stamina:'Stamina',power:'Power',guts:'Guts',wisdom:'Wit',intelligence:'Wit',friend:'Friend',group:'Group'},
BN={friendship_bonus:'Bônus de amizade',motivation_bonus:'Efeito de humor',training_bonus:'Eficácia de treino',initial_bond:'Vínculo inicial',specialty_priority:'Prioridade de especialidade',hint_levels:'Nível das dicas',hint_frequency:'Frequência de dicas',race_bonus:'Bônus de corrida',fan_bonus:'Bônus de fãs',event_recovery:'Recuperação em eventos',event_effectiveness:'Eficácia em eventos',failure_protection:'Proteção contra falha',energy_cost_reduction:'Redução de custo de energia',wisdom_friendship_recovery:'Recuperação no treino de Wit com amizade',skill_point_bonus:'Bônus de skill points'};
for(const[k,n]of[['speed','Speed'],['stamina','Stamina'],['power','Power'],['guts','Guts'],['wisdom','Wit']]){BN[k+'_bonus']='Bônus de '+n;BN['initial_'+k]=n+' inicial'}
let lim=120;
const F={},NA={na:true,jp:true},badge=v=>`<span class="bd">${v?'NA · JP':'JP'}</span>`,rar=s=>s[2]==6?'Evoluída':s[2]>=3?'Única':s[2]==2?'Dourada':'Branca',cl=s=>s[2]==6?6:Math.min(s[2],3);
const GR={U:{'Distância':['Sprint','Mile','Medium','Long'],'Estratégia':['Front','Pace','Late','End'],Pista:['Turf','Dirt']},
C:{Raridade:['SSR','SR','R'],Tipo:[...new Set(D.C.map(c=>c[3]))],'Skill que ensina':['Velocidade','Aceleração','Recuperação','Passiva','Debuff']},
S:{Raridade:['Branca','Dourada','Evoluída','Única'],Efeito:['Velocidade','Aceleração','Recuperação','Passiva','Debuff'],'Estratégia':['Front','Pace','Late','End'],'Distância':['Sprint','Mile','Medium','Long'],Pista:['Turf','Dirt']}};
function tags(x){if(lib=='C')return[x[2],x[3],...x[5].concat(x[8]).flatMap(i=>D.S[i]?.[10]||[])];if(lib=='S')return[rar(x),...x[10]];const a=x[6].flat();return['Turf','Dirt','Sprint','Mile','Medium','Long','Front','Pace','Late','End'].filter((n,i)=>'SA'.includes(a[i]))}
const tile=(k,x,act)=>`<div class="tile" tabindex="0" ${act=='card'?`data-info="${k}.${x[0]}"`:`data-${act}="${x[0]}"`}>${img(k,x[0])}<b>${esc(x[1])}</b><small>${esc(k=='U'?x[2]:LB[x[3]]||x[3])}</small>${badge(k=='U'?x[3]:x[4])}<button data-info="${k}.${x[0]}">Detalhes</button></div>`;
let pg=1,pkg=1,lastKey='',found=0;
const stars=(u,sel,attr)=>`<div class="seg">${Object.keys(u[15]).sort().map(n=>`<button data-${attr}="${n}" class="${n==sel?'on':''}">${n}★</button>`).join('')}</div>`;
const star=(u,n)=>u[15][n]?n:+Object.keys(u[15]).sort()[0];
function pager(page,total){if(total<2)return'';const s=new Set([1,total,page-2,page-1,page,page+1,page+2]),a=[...s].filter(n=>n>0&&n<=total).sort((x,y)=>x-y);let h='',last=0;
const b=(n,t,l)=>`<button data-pg="${n}" aria-label="${l}" ${n<1||n>total?'disabled':''} class="${t===n&&n==page?'on':''}">${t}</button>`;
for(const n of a){if(n-last>1)h+='<span>…</span>';h+=b(n,n,'Página '+n);last=n}
return`<nav class="pager" aria-label="Páginas">${b(page-1,'‹','Página anterior')}${h}${b(page+1,'›','Próxima página')}<label>Ir para<input type="number" data-go="1" min="1" max="${total}" value="${page}"></label></nav>`}
const SORT={U:{k:'',asc:false},C:{k:'',asc:false},S:{k:'',asc:false}};
const has=(id,f)=>!!D.F[id]?.[1].some(a=>a[3].some(f));
const when=(id,f)=>!!D.F[id]?.[1].some(a=>[a[1],a[2]].filter(Boolean).join('&').split('@').some(b=>f(b.split('&'))));
const any=re=>cl=>cl.some(c=>re.test(c));
const TIPO=[['vel','Velocidade',[21,22,27],v=>v>0],['acc','Aceleração',[31,48],v=>v>0],['rec','Recuperação de HP',[9],v=>v>0],['sta','Aumento de atributos',[1,2,3,4,5,32],v=>v>0],['lar','Largada',[10,14],v=>true],['nav','Faixa e campo de visão',[8,28,35],v=>true]].map(([k,n,t,ok])=>['t'+k,n,id=>has(id,e=>t.includes(e[0])&&e[2]==1&&ok(e[1]))]);
TIPO.push(['tdeb','Debuff nas rivais',id=>has(id,e=>![1,2,11].includes(e[2])&&e[1]<0)]);
const MOM=[['ini','Início da corrida',any(/^phase\w*==0$/)],['mei','Meio da corrida',any(/^phase\w*==1$/)],['fim','Fase final',any(/^phase\w*(==|>=)2$/)],['spu','Last spurt',any(/^(is_lastspurt==1|phase\w*(==|>=)3)$/)],
['cur','Qualquer curva',any(/^(all_corner_random==1|corner_random==\d|phase_corner_random==\d|corner!=0|corner==[1-4])$/)],
['ucu','Última curva (final corner)',cl=>cl.some(c=>/^is_finalcorner(_random|_laterhalf)?==1$/.test(c))&&!cl.some(c=>/^(corner==0|is_last_straight(_onetime)?==1)$/.test(c))],
['ret','Reta',any(/^(corner==0|straight_random==1|\w*_straight_random==\d|straight_front_type==\d)$/)],
['rfi','Reta final',cl=>cl.some(c=>/^(is_last_straight(_onetime)?|last_straight_random)==1$/.test(c))||(cl.includes('is_finalcorner==1')&&cl.includes('corner==0'))],
['sub','Subida',any(/^(slope==1|up_slope_random\w*==1)$/)],['des','Descida',any(/^(slope==2|down_slope_random==1)$/)]].map(([k,n,f])=>['m'+k,n,id=>when(id,f)]);
const durOf=id=>Math.max(0,...(D.F[id]?.[1]||[]).map(a=>a[0]).filter(v=>v<3e6))/1e4;
const baseStar=x=>Math.min(...Object.keys(x[15]).map(Number)),GRD='GFEDCBAS';
const RAR={SSR:3,SR:2,R:1};
function sortOpts(){if(lib=='S')return[['Duração',[['dur','Duração',x=>durOf(x.id)]]],['Tipo de efeito (mostrar primeiro)',TIPO.map(([k,n,f])=>[k,n,x=>+f(x.id)])],['Quando ativa (mostrar primeiro)',MOM.map(([k,n,f])=>[k,n,x=>+f(x.id)])]];
if(lib=='U')return[relOpt(),['Status inicial (estrela base)',ST.map((s,i)=>['s'+i,s,x=>x[15][baseStar(x)][i]])],['Bônus de treino',ST.map((s,i)=>['g'+i,'Treino de '+s,x=>x[5][i],v=>'+'+v+'%'])],['Aptidão',[['Turf',0,0],['Dirt',0,1],['Sprint',1,0],['Mile',1,1],['Medium',1,2],['Long',1,3],['Front',2,0],['Pace',2,1],['Late',2,2],['End',2,3]].map(([n,r,i])=>['a'+r+i,n,x=>GRD.indexOf(x[6][r][i]),v=>GRD[v]])]];
const keys=[...new Set(D.C.flatMap(c=>Object.keys(c[9])))],first=['friendship_bonus','motivation_bonus','training_bonus'];
keys.sort((a,b)=>(first.indexOf(a)+1||9)-(first.indexOf(b)+1||9));
return[relOpt(),['Efeito no limit break máximo',keys.map(k=>['e'+k,BN[k]||k,c=>c[9][k]?.['lv'+(CAP[c[2]]+20)]||0,v=>(k=='hint_levels'?'Lv ':'')+v+(PCT.includes(k)?'%':'')])]]}
/* lançamento: [Japão, Global]. Só com o Global marcado vale a data do Global; senão, a do Japão */
const dtOf=(x,g)=>+(D.DT?.[x[0]]?.[g]||'0').replace(/-/g,''),dtTxt=s=>s?new Date(s+'T12:00:00').toLocaleDateString('Página inicial'=='Ho'+'me'?'en-US':'pt-BR',{day:'numeric',month:'short',year:'numeric'}):'';
const dtNum=v=>v?dtTxt(String(v).replace(/(\d{4})(\d\d)(\d\d)/,'$1-$2-$3')):'sem data';
const relInfo=id=>{const d=D.DT?.[id];return d?`<div class="rel"><b>Lançamento</b><span>Global: ${dtTxt(d[1])||'ainda não saiu'}</span><span>Japão: ${dtTxt(d[0])}</span></div>`:''};
const relOpt=()=>['Lançamento',[['rj','Lançamento no Japão',x=>dtOf(x,0),dtNum],['rg','Lançamento no Global',x=>dtOf(x,1),dtNum],['star',lib=='U'?'Estrelas':'Raridade',lib=='U'?baseStar:x=>RAR[x[2]],v=>lib=='U'?v+'★':['','R','SR','SSR'][v]]]];
const relSort=()=>!SORT[lib].k||SORT[lib].k[0]=='r';
const sortSel=()=>SORT[lib]&&sortOpts().flatMap(g=>g[1]).find(o=>o[0]==SORT[lib].k);
function sortTag(id){const o=sortSel();if(!o)return'';if(o[0]=='dur'){const d=durOf(id);return d?`<small class="sortv">Duração base: <b>${n2(d)} s</b></small>`:''}return o[2]({id})?`<small class="sortv">✓ ${esc(o[1])}</small>`:''}
function sorted(r){if(lib=='S'){const o=sortSel();if(!o)return r;if(o[0]!='dur')return[...r].sort((a,b)=>o[2](b)-o[2](a));const dir=SORT.S.asc?1:-1;return[...r].sort((a,b)=>{const x=durOf(a.id),y=durOf(b.id);return!x-!y||dir*(x-y)})}const o=sortSel(),dir=SORT[lib].asc?1:-1,base=lib=='U'?baseStar:x=>RAR[x[2]];
const g=o?o[0]=='rg':NA.na&&!NA.jp;if(relSort())return[...r].sort((a,b)=>{const x=dtOf(a,+g),y=dtOf(b,+g);return!x-!y||dir*(x-y)||base(b)-base(a)||a[0]-b[0]});return[...r].sort((a,b)=>dir*(o[2](a)-o[2](b))||base(b)-base(a)||dtOf(b,0)-dtOf(a,0))}
function sortedTile(x){const h=tile(lib,x,'card'),o=sortSel();if(!o)return h;const v=o[2](x);return h.replace('<button',`<small class="sortv">${esc(o[1])}: <b>${o[3]?o[3](v):v}</b></small><button`)}
function sortUI(){if(!SORT[lib])return'';const s=SORT[lib];return`<span class="sortpill"><select data-sort="1" aria-label="Ordenar por"><option value="">${{U:'Padrão (por lançamento)',C:'Padrão (por lançamento)',S:'Padrão (ordem do jogo)'}[lib]}</option>${sortOpts().map(([g,o])=>`<optgroup label="${g}">${o.map(([k,n])=>`<option value="${k}" ${k==s.k?'selected':''}>${esc(n)}</option>`).join('')}</optgroup>`).join('')}</select></span>${lib!='S'||s.k=='dur'?`<button data-dir="1" class="dirbtn">${lib!='S'&&relSort()?(s.asc?'↑ Mais antigos':'↓ Mais novos'):s.asc?'↑ Menor primeiro':'↓ Maior primeiro'}</button>`:''}`}
function resort(focus){pg=1;libRows();$(focus)?.focus()}
document.addEventListener('change',e=>{if(!e.target.dataset.sort)return;SORT[lib].k=e.target.value;resort('[data-sort]')});
document.addEventListener('click',e=>{if(!e.target.closest('[data-dir]'))return;SORT[lib].asc=!SORT[lib].asc;resort('[data-dir]')});
const nf=()=>Object.values(GR[lib]).flat().filter(o=>F[lib+o]).length+!NA.na+!NA.jp;
const orig=s=>s[12]?`<span class="orig" lang="en">${esc(s[12])}</span>`:'';
function libRows(){if(lib=='R')return an.i==null?anRows():null;const m=q.toLowerCase(),na=lib=='C'?4:3,all=lib=='S'?Object.entries(D.S).map(([i,s])=>Object.assign([...s],{id:i})):D[lib];
const r=all.filter(x=>(x[na]?NA.na:NA.jp)&&Object.values(GR[lib]).every(g=>{const on=g.filter(o=>F[lib+o]);return!on.length||on.some(o=>tags(x).includes(o))})&&(lib=='S'?x[0]+x[4]+x[9]+(x[12]||''):lib=='U'?x[1]+x[2]+x[8]:x[1]+x[10]+x[5].concat(x[8]).map(sn)).toLowerCase().includes(m));
if(lastKey!=lib+'|'+q){lastKey=lib+'|'+q;pg=1}
const per=lib=='S'?40:35,total=Math.max(1,Math.ceil(r.length/per));pg=Math.min(Math.max(pg,1),total);found=r.length;
const part=sorted(r).slice((pg-1)*per,pg*per);
$('#list').innerHTML=`<div class="tool"><p>${r.length} resultados, página ${pg} de ${total}. Clique para ver os detalhes.</p><div class="tools">${sortUI()}<button data-filters="1" class="fbtn">Filtros${nf()?` (${nf()})`:''}</button></div></div>`+(lib=='S'?`<div class="grid wide">${part.map(s=>`<div class="tile r${cl(s)}" tabindex="0" data-info="S.${s.id}"><b>${sic(s.id)} ${esc(s[0])}</b><small>${esc(s[9])}${orig(s)}</small><small>${[s[10].join(', '),s[1]?s[1]+' SP':''].filter(Boolean).join(' · ')}</small>${sortTag(s.id)}${badge(s[3])}<button data-info="S.${s.id}">Detalhes</button></div>`).join('')}</div>`:`<div class="grid">${part.map(sortedTile).join('')}</div>`)+(r.length?pager(pg,total):'<p>Nada encontrado. Ajuste a busca ou os filtros.</p>')}
function libView(){if(lib=='R')return anView();return`<div class="row"><input id="q" placeholder="Buscar nome, japonês ou skill" value="${esc(q)}"></div><div id="list"></div>`}
function drawFilters(){pop(`<div class="row">${['na','jp'].map(k=>`<label class="ck"><input type="checkbox" data-srv="${k}" ${NA[k]?'checked':''}>${k=='na'?'NA (no Global)':'JP (só no Japão)'}</label>`).join('')}</div>${Object.entries(GR[lib]).map(([g,o])=>`<h4>${g}</h4><div class="row">${o.map(v=>`<button data-f="${lib+v}" class="${F[lib+v]?'on':''}">${LB[v]||v}</button>`).join('')}</div>`).join('')}<div class="row apply"><button data-fclear="1">Limpar filtros</button><button class="on" data-x="1">Ver <span id="found">${found}</span> resultados</button></div>`,'Filtros')}

const evs=l=>l.map(([n,t,o])=>`<details class="ev"><summary><span><b>${esc(n)}</b>${t?`<small>${esc(t)}</small>`:''}</span><i class="inf">i</i></summary>${o.map(([k,r])=>`<div class="opt"><b>${o.length>1?'Opção '+esc(k):'Resultado'}</b><span>${r.map(esc).join('<br><i>ou</i> ')}</span></div>`).join('')}</details>`).join('');
const none='<p>Ainda não há dados de eventos deste item nas fontes usadas.</p>';
const dlg=$('#dlg'),pop=(h,title)=>{$('#dbody').innerHTML=h;$('#dtitle').textContent=title;$('#back').hidden=!hist.length;if(!dlg.open){opened=Date.now();dlg.showModal()}};
let cur=null,hist=[];
function show(v){if(v.t=='d')drawDetail(v);else if(v.t=='skills')skillPop();else if(v.t=='edit')editParent(v.n);else if(v.t=='deb')drawDeb();else if(v.t=='lob')drawLob(v);else if(v.t=='filters')drawFilters();else if(v.t=='rsk')drawRaceSkills(v);else if(v.t=='addsk')drawAddSkill();else drawPicker(v);setTab(v.tab||0);dlg.scrollTop=v.y||0}
function go(v){if(dlg.open&&cur){cur.y=dlg.scrollTop;hist.push(cur)}else hist=[];cur=v;show(v)}
const detail=(k,id)=>go({t:'d',k,id});
function setTab(n){dlg.querySelectorAll('[data-tb]').forEach((x,i)=>x.classList.toggle('on',i==n));dlg.querySelectorAll('.pane').forEach((x,i)=>x.hidden=i!=n)}
const tabs=list=>`<div class="tabs" role="tablist">${list.map(([n],i)=>`<button role="tab" data-tb="${i}">${n}</button>`).join('')}</div>${list.map(([,h])=>`<div class="pane">${h}</div>`).join('')}`;
const sic=i=>temImg('S'+D.S[i]?.[11])?`<img class="sic" alt="" ${pic('S'+D.S[i][11])}>`:'<span class="sic"></span>';
const sk=(i,hint)=>`<button class="sk k${cl(D.S[i])}" data-open="S.${i}">${hint?`<em>Hint Lvl ${hint}</em>`:''}${sic(i)}<span>${esc(sn(i))}</span></button>`;
const chips=a=>a.length?`<div class="skg">${a.map(i=>sk(i)).join('')}</div>`:'<p>Sem dados</p>';
const table=rows=>`<div class="scroll"><table>${rows.map(r=>'<tr>'+r.map(c=>'<td>'+c).join('')).join('')}</table></div>`;
const gr=g=>`<i class="gr g${g}">${g}</i>`;
const rank=v=>{const t=[[1150,'SS+'],[1100,'SS'],[1050,'S+'],[1000,'S'],[900,'A+'],[800,'A'],[700,'B+'],[600,'B'],[500,'C+'],[400,'C'],[350,'D+'],[300,'D'],[250,'E+'],[200,'E'],[150,'F+'],[100,'F'],[50,'G+'],[0,'G']].find(x=>v>=x[0])[1];return`<i class="gr g${t[0]}">${t}</i>`};
/* todo bônus acima de 0% vira uma aba presa embaixo do quadro de status (uma coluna por atributo) */
const bonusTabs=v=>v&&v.some(n=>n>0)?`<div class="btabs">${v.map(n=>`<div>${n>0?`<span class="btab"><b>+${n}%</b><small>treino</small></span>`:''}</div>`).join('')}</div>`:'';
const stats=(a,g)=>`<div class="stats">${ST.map((s,i)=>`<div><b>${s}</b><span>${rank(a[i])}<strong>${a[i]}</strong><small>/1200</small></span></div>`).join('')}</div>${bonusTabs(g)}`;
const aptTable=(a,side)=>`<div class="apt">${[['Pista',['Turf','Dirt']],['Distância',['Sprint','Mile','Medium','Long']],['Estratégia',['Front','Pace','Late','End']]].map(([l,n],r)=>`<b>${l}</b>${[0,1,2,3].map(i=>n[i]?`<div>${n[i]} ${gr(a[r][i])}</div>`:side&&!r?(i==2?side:''):'<span></span>').join('')}`).join('')}</div>`;
const tiles=(k,a)=>a.length?`<div class="grid">${(k=='C'?[...a].sort(byRar):a).map(x=>tile(k,x,'card')).join('')}</div>`:'<p>Nenhum</p>';
const PCT=['friendship_bonus','motivation_bonus','training_bonus','race_bonus','fan_bonus','hint_frequency','event_recovery','event_effectiveness','failure_protection','energy_cost_reduction'];
const DS={friendship_bonus:'Aumenta a eficácia do treino de amizade',motivation_bonus:'Amplia o efeito do humor ao treinar junto',training_bonus:'Aumenta os ganhos do treino feito junto',initial_bond:'Aumenta o medidor de amizade no início da carreira',specialty_priority:'Aparece mais vezes no treino da sua especialidade',hint_levels:'Aumenta o nível das dicas recebidas',hint_frequency:'Aumenta a chance de receber dicas',race_bonus:'Aumenta os status ganhos em corridas',fan_bonus:'Aumenta os fãs ganhos em corridas',event_recovery:'Aumenta a energia recuperada nos eventos deste card',event_effectiveness:'Aumenta os status ganhos nos eventos deste card',failure_protection:'Reduz a chance de falha no treino feito junto',energy_cost_reduction:'Reduz a energia gasta no treino feito junto',wisdom_friendship_recovery:'Recupera mais energia no treino de Wit com amizade',skill_point_bonus:'Aumenta os skill points ganhos no treino feito junto'};
for(const n of ['Speed','Stamina','Power','Guts','Wit']){const k=n=='Wit'?'wisdom':n.toLowerCase();DS[k+'_bonus']=`Aumenta o ganho de ${n} ao treinar junto`;DS['initial_'+k]=`Aumenta o ${n} no início da carreira`}
const fx=(n,v)=>`<div class="fx"><b>✦ ${esc(BN[n]||'Efeito especial')} ${n=='hint_levels'?'Lv '+v:v+(PCT.includes(n)?'%':'')}</b><span>${esc(DS[n]||'A fonte não descreve este efeito')}</span></div>`;
const evoOf=id=>Object.keys(D.EVO).filter(e=>D.EVO[e][0]==id);
function owners(id){if(D.EVO[id])return D.U.filter(u=>u[0]==D.EVO[id][1]);const par=Object.keys(D.S).find(i=>D.S[i][8]==id);const un_=i=>u=>u[10]==D.S[i][0]||D.S[i][2]>=3&&D.S[i][2]<6&&D.S[i][7]?.includes(u[0]);return D.U.filter(u=>par?un_(par)(u):un_(id)(u)||u[11].concat(u[12]).includes(+id))}
function drawDetail(v){const{k,id}=v;if(k=='S'){const s=D.S[id];return pop(`<div class="dcols"><div><div class="skg one">${sk(id)}</div><p>${esc(s[4])}</p><p class="hov" tabindex="0">${esc(s[9])}${orig(s)}</p><h3>Como age na corrida</h3>${formulas(id,1)}<p>${rar(s)}${s[1]?', '+s[1]+' SP':''}. ${s[10].join(', ')}</p>${badge(s[3])}<small class="idn">ID ${id}</small>${D.EVO[id]&&D.S[D.EVO[id][0]]?`<h3>Evolui de</h3>${chips([D.EVO[id][0]])}`:''}${evoOf(id).length?`<h3>Evolui para</h3>${chips(evoOf(id))}`:''}${tab=='camp'&&calc().H[id]?`<h3>Fontes nesta receita</h3><p>${calc().H[id].src.map(esc).join('<br>')}</p>`:''}</div><div><h3>Cavalas que têm esta skill</h3>${D.EVO[id]&&!D.EVO[id][1]?'<p>Evolução de cenário, não pertence a uma cavala específica.</p>':tiles('U',owners(id))}<h3>Cards que dão esta skill</h3>${tiles('C',D.C.filter(c=>c[5].concat(c[8]).includes(+id)))}</div></div>`,'Detalhes da skill')}
const x=D[k].find(y=>y[0]==id);
if(k=='U'){const own=Object.keys(D.S).filter(i=>D.S[i][2]>=3&&D.S[i][2]<6&&(D.S[i][0]==x[10]||D.S[i][7]?.includes(+id))),her=[...new Set(own.map(i=>D.S[i][8]))].filter(i=>D.S[i]),e=D.EV['U'+id],st=star(x,v.st);
return pop(`<div class="dcols"><div><div class="head">${img(k,id)}<div><small>[${esc(x[2])}]</small><h3>${esc(x[1])}</h3><p>${esc(x[8])}</p>${badge(x[3])}<small class="idn">ID ${id}</small></div></div>${stars(x,st,'st')}${stats(x[15][st],x[5])}${aptTable(x[6])}${relInfo(id)}</div><div>`+tabs([['Skills',`<h4>Única</h4>${chips(own)}<h4>Inatas</h4>${chips(x[11])}<h4>Potencial (Lv 2 a 5)</h4>${chips(x[12])}<h4>Evoluídas</h4>${chips(Object.keys(D.EVO).filter(e=>D.EVO[e][1]==id))}<h4>Versão herdada</h4>${chips(her)}`],['Eventos',(e?evs(e):none)+`<h4>Comuns a todas as cavalas</h4>${evs(D.GEN)}`],['Objetivos',x[14].length?`<ol>${x[14].map(o=>'<li>'+esc(o)).join('')}</ol>`:'<p>Sem dados</p>']])+'</div></div>','Detalhes da cavala')}
const lv=[...new Set(Object.values(x[9]).flatMap(Object.keys))].sort((a,b)=>a.slice(2)-b.slice(2)),l=v.lv||lv.at(-1),uq=x[11];
pop(`<div class="dcols"><div><div class="head">${img(k,id)}<div><p><i class="rb ${x[2]}">${x[2]}</i> ${esc(LB[x[3]]||x[3])}</p><small>[${esc(x[1].split('[')[1]?.split(']')[0]||'')}]</small><h3>${esc(x[1].split(' [')[0])}</h3><p>${esc(x[10])}</p>${badge(x[4])}<small class="idn">ID ${id}</small></div></div><h4>Efeito único${uq?` (a partir do Lv ${uq[0]}, já somado nos efeitos abaixo)`:''}</h4>${uq?`<div class="fxg">${uq[1].map(([n,val])=>fx(n,val)).join('')}</div>`:'<p>Nenhum</p>'}${relInfo(id)}</div><div>`+tabs([['Efeitos',`<div class="seg">${lv.map(n=>`<button data-lv="${n}" class="${n==l?'on':''}">Lv ${n.slice(2)}</button>`).join('')}</div><div class="fxg">${Object.entries(x[9]).filter(([,o])=>o[l]).map(([n,o])=>fx(n,o[l])).join('')}</div>`],['Skills',`<h4>Dicas</h4>${chips(x[5])}<h4>Eventos</h4>${chips(x[8])}`],...(D.EV['C'+id]?[['Eventos',evs(D.EV['C'+id])]]:[])])+'</div></div>','Card de suporte')}

let slot,pq='';
/* filtros da janela de escolha: servidor (NA/JP) e status (tipo do card ou bônus de treino da cavala) */
const byRar=(a,b)=>['R','SR','SSR'].indexOf(b[2])-['R','SR','SSR'].indexOf(a[2]);
const PF={na:true,jp:true,U:new Set(),C:new Set()},CTYPES=['speed','stamina','power','guts','wisdom','friend','group'];
const pickPass=(k,x)=>(x[k=='C'?4:3]?PF.na:PF.jp)&&(!PF[k].size||[...PF[k]].some(v=>k=='C'?x[3]==v:x[5]?.[+v]>0));
const pickFilters=k=>`<div class="pfil"><div class="row">${['na','jp'].map(v=>`<label class="ck"><input type="checkbox" data-psrv="${v}" ${PF[v]?'checked':''}>${v=='na'?'NA (no Global)':'JP (só no Japão)'}</label>`).join('')}</div><div class="row"><span>${k=='C'?'Tipo':'Bônus de treino'}</span>${(k=='C'?CTYPES.map(v=>[v,LB[v]||v]):ST.map((n,i)=>[String(i),n])).map(([v,n])=>`<button type="button" data-pst="${v}" class="${PF[k].has(v)?'on':''}" aria-pressed="${PF[k].has(v)}">${n}</button>`).join('')}</div></div>`;
document.addEventListener('change',e=>{const v=e.target.dataset.psrv;if(!v)return;PF[v]=e.target.checked;pkg=1;picker()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-pst]');if(!b)return;const S=PF[slot[0]],v=b.dataset.pst;S.has(v)?S.delete(v):S.add(v);b.classList.toggle('on',S.has(v));b.setAttribute('aria-pressed',S.has(v));pkg=1;picker()});
function picker(){const[k,w]=slot,m=pq.toLowerCase();const now=find[k].get(get(w)),r=D[k].filter(x=>(x[1]+' '+x[2]+' '+x[3]).toLowerCase().includes(m)&&(x===now||pickPass(k,x)));if(k=='C')r.sort(byRar);if(now){const i=r.indexOf(now);if(i>=0)r.splice(i,1);r.unshift(now)}const t=Math.max(1,Math.ceil(r.length/35));pkg=Math.min(Math.max(pkg,1),t);$('#pl').innerHTML=r.slice((pkg-1)*35,pkg*35).map(x=>x===now?tile(k,x,'pick').replace('class="tile"','class="tile now" aria-pressed="true"').replace('<button','<small class="rm">Selecionado. Clique para remover.</small><button'):pickTile(k,x,w)).join('');$('#pp').innerHTML=r.length?pager(pkg,t):'<p>Nada encontrado. Ajuste a busca ou os filtros.</p>'}
const openPicker=(k,w)=>{pq='';pkg=1;go({t:'pick',k,w})};
function drawPicker({k,w}){slot=[k,w];pop(`<div class="row"><input id="pq" placeholder="Buscar" value="${esc(pq)}"><button data-clear="1">Deixar vazio</button></div>${pickFilters(k)}<div class="grid" id="pl"></div><div id="pp"></div>`,k=='U'?'Escolher cavala':'Escolher support card');picker()}
function choose(id){const[k,w]=slot,x=id&&D[k].find(y=>y[0]==id);set(w,x?(k=='U'?un(x):`${x[1]} #${x[0]}`):'');if(w=='plan.uma')plan.star=null;if(w.startsWith('race')){const i=+w.includes('rival');sideObj(i).fresh=!sideObj(i).skills.length;raceUma(i,x?un(x):'')}if(w.startsWith('cmp'))cmp.lb[+w.split('.')[2]]=4;const cs=w.match(/cards\.(\d)/);if(cs)(plan.lb||(plan.lb=[4,4,4,4,4,4]))[cs[1]]=4;const gp=w.match(/parents\.(\d)\.gp\.(\d)/);if(gp){plan.parents[gp[1]].gp[gp[2]].green=ownUnique(x);cur=hist.pop();show(cur);keep();return}const p=w.match(/parents\.(\d)/);if(p){const g=x&&[...find.S].find(([n,i])=>D.S[i][0]==x[10]);plan.parents[p[1]].green=g?g[0]:''}dlg.close();keep()}
const face=(k,key,path,extra='',info='')=>{const x=find[k].get(key);return`<div class="tile" data-slot="${k}|${path}" title="${x?'Trocar':'Escolher'}">${img(k,x?.[0])}<b>${esc(x?x[1]:'Vazio')}</b><small>${esc(x?(k=='U'?x[2]:LB[x[3]]||x[3]):'')}</small>${info?`<small class="spark">${esc(info)}</small>`:''}<button data-slot="${k}|${path}">${x?'Trocar':'Escolher'}</button>${extra}</div>`};
function sparkFields(k,p,white,rm){const s=[1,2,3].map(x=>[x,x+'★']);return`<div class="row">${sel(k+'blue','Azul',ST.map((x,i)=>[i,x]),p.blue)}${sel(k+'bs','★',s,p.bs)}</div><div class="row">${sel(k+'pink','Rosa',APT.map((x,i)=>[i,x]),p.pink)}${sel(k+'ps','★',s,p.ps)}</div><div class="row">${pick(k+'green','Verde (única)','dS',p.green)}${sel(k+'gs','★',s,p.gs)}</div><div class="row"><label>Adicionar branca<input list="dS" ${white}></label></div><p>${p.white.map((w,i)=>`<button data-${rm}.${i}">${esc(sn(w.id))} ✕</button>`).join(' ')}</p><div class="row"><label>Branca de corrida<select data-raceadd="${k}"><option value="">Escolher corrida…</option>${RSP.map((x,i)=>`<option value="${i}">${esc(x[0])}</option>`).join('')}</select></label>${sel(k+'rs','★',s,p.rs||2)}</div>${(p.races||[]).map((x,i)=>{const[n,sk,st]=RSP[x.r];return`<p class="rsp"><button type="button" data-racerm="${k}|${i}">${esc(n)} ${x.s}★ ✕</button> <small>${sk?`<span>Dica</span>: ${esc(sn(sk))} · `:''}${[...st].map(j=>ST[j]).join(' / ')} +${[3,6,9][x.s-1]} <span>na inspiração</span></small></p>`}).join('')}${(p.races||[]).length?'<p class="hint">O status da branca de corrida só vem na inspiração, durante a carreira, por isso não entra nos status iniciais.</p>':''}`}
function editParent(n){const p=plan.parents[n],k=`plan.parents.${n}.`;p.gp||(p.gp=[gpar(),gpar()]);const A=affinity();pop(`${A.t&&A.ps[n].id?`<p class="affline">Afinidade deste parente: <b>${A.ps[n].total}</b> (com a cavala ${A.ps[n].pair}, avó 1 ${A.ps[n].gp[0]||0}, avó 2 ${A.ps[n].gp[1]||0})</p>`:''}<h3>Sparks do parente</h3>${sparkFields(k,p,`data-white="${n}"`,`rm="${n}`)}<h3>Avós</h3><div class="gps">${p.gp.map((g,m)=>`<section><h4>Avó ${m+1}</h4>${face('U',g.uma,`${k}gp.${m}.uma`)}${g.uma&&sameAsMe(g.uma)?'<p class="warn">Igual à cavala: não soma afinidade.</p>':''}${g.uma||g.on?'':'<p class="hint">Só conta depois de escolher a avó ou ajustar uma spark.</p>'}${sparkFields(`${k}gp.${m}.`,g,`data-gwhite="${n}.${m}"`,`grm="${n}.${m}`)}</section>`).join('')}</div>`,`Parente ${n+1}: sparks e avós`)}
const ownUnique=x=>{const g=x&&[...find.S].find(([n,i])=>D.S[i][0]==x[10]);return g?g[0]:''};
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;if(!d.gwhite)return;const id=find.S.get(t.value);if(!id)return;const[n,m]=d.gwhite.split('.'),g=plan.parents[n].gp[m];g.white.push({id,s:2});g.on=1;keep();editParent(+n)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-grm]');if(!b)return;const[n,m,i]=b.dataset.grm.split('.');plan.parents[n].gp[m].white.splice(i,1);keep();editParent(+n)});
function skillPop(){const c=calc(),ids=Object.keys(c.H).sort((a,b)=>c.H[b].src.length-c.H[a].src.length),y=dlg.open?dlg.scrollTop:0;pop(`<p>${ids.length} skills. SP marcado: <b>${c.total}</b></p><div class="skg">${ids.map(i=>`<div class="pickrow">${sk(i,c.H[i].lv)}<label class="ck"><input type="checkbox" data-buy="${i}" ${plan.buy[i]?'checked':''}>Comprar por ${c.cost(i)} SP</label><details><summary>${c.H[i].src.length} fonte(s)</summary>${c.H[i].src.map(esc).join('<br>')}</details></div>`).join('')}</div>`,'Skills disponíveis');dlg.scrollTop=y}
let onlySel=false;
const STRAT=['Nige','Senkou','Sasi','Oikomi'];
const finalApt=c=>c.apt.map((v,i)=>plan.finalApt?.[i]||LV[v]);
function applyApt(){const a=race.apt,r=D.R[race.name||0];if(!a)return;race.surf=a[r[4]==1?0:1];race.dist=a[2+(r[3]<=1400?0:r[3]<=1800?1:r[3]<=2400?2:3)];race.style=a[6+STRAT.indexOf(race.strategy)]}
const finalAptTable=(c,side)=>{const a=finalApt(c);return`<div class="apt fapt">${[['Pista',['Turf','Dirt'],0],['Distância',['Sprint','Mile','Medium','Long'],2],['Estratégia',['Front','Pace','Late','End'],6]].map(([l,n,o])=>`<b>${l}</b>${[0,1,2,3].map(i=>n[i]?`<div>${n[i]} ${gr(a[o+i])}<select data-fapt="${o+i}" aria-label="Aptidão final ${n[i]}">${[...LV].reverse().map(x=>`<option ${x==a[o+i]?'selected':''}>${x}</option>`).join('')}</select></div>`:side&&!o?(i==2?side:''):'<span></span>').join('')}`).join('')}</div>`};
document.addEventListener('change',e=>{const t=e.target,i=t.dataset.fapt,k=t.dataset.k;if(i!=null){(plan.finalApt||(plan.finalApt=[]))[i]=t.value;keep();$(`[data-fapt="${i}"]`)?.focus()}else if((k=='race.name'||k=='race.strategy')&&race.apt){applyApt();keep()}});
document.addEventListener('click',e=>{if(e.target.closest('[data-fareset]')){plan.finalApt=[];keep()}});
const hsort={k:'',asc:false};
const uniqueOf=c=>{if(!c.u)return;const l=Object.keys(D.S).filter(i=>D.S[i][7].includes(c.u[0])&&D.S[i][2]>=3&&D.S[i][2]<6).sort((a,b)=>D.S[a][2]-D.S[b][2]);return star(c.u,plan.star)>=3?l.at(-1):l[0]};
const evosOf=c=>c.u?Object.keys(D.EVO).filter(e=>D.EVO[e][1]==c.u[0]&&c.H[D.EVO[e][0]]&&D.S[e]):[];
const whitesOf=(c,g)=>Object.keys(c.H).filter(i=>famOf(i)==famOf(g)&&tier(i)==0&&!sn(i).includes('×'));
const upOf=(c,g)=>{const e=plan.up?.[g];return e&&evosOf(c).includes(e)&&D.EVO[e][0]==g?e:''};
const merged=(c,g)=>!!(plan.merge?.[g]||upOf(c,g));
/* a branca exigida pela dourada: a ○ quando existe ○ e ◎ */
const reqOf=(c,g)=>{const l=whitesOf(c,g),o=l.filter(i=>sn(i).includes('○'));return o.length?o:l};
const sync=(c,g)=>{const req=reqOf(c,g);for(const w of whitesOf(c,g))if(plan.buy[g]&&req.includes(w))plan.buy[w]=1;else delete plan.buy[w]};
const baseOf=i=>D.EVO[i]?.[0]||i,famOf=i=>Math.floor(baseOf(i)/10);
const tier=i=>{const r=D.S[i][2];return r==6?2:r>=3?4:r==2?1:0};
function families(c,ids){const g=new Map();for(const i of ids){const k=famOf(i);if(!g.has(k))g.set(k,[]);g.get(k).push(i)}
const val=i=>{if(D.EVO[i])i=D.EVO[i][0];return hsort.k=='sp'?c.cost(i):hsort.k=='hint'?c.lv(i):hsort.k=='rar'?tier(i):c.H[i]?.src.length||0};
const best=l=>(hsort.asc?Math.min:Math.max)(...l.filter(i=>!D.EVO[i]||l.length==1).map(val)),uni=l=>+l.some(i=>tier(i)==4),dir=hsort.asc?1:-1;
return[...g.values()].sort((a,b)=>uni(b)-uni(a)||dir*(best(a)-best(b))).map(l=>l.sort((a,b)=>tier(b)-tier(a)||a-b))}
const hsortUI=()=>`<div class="tools hs"><button type="button" class="on tosp" data-tosp="1" ${plan.uma?'':'disabled title="Escolha a cavala antes"'}>Levar ao otimizador de SP</button>${fastBox('plan',plan.fast)}<span class="sortpill"><select data-hsort="1" aria-label="Ordenar skills">${[['','Padrão (por fontes)'],['sp','Custo em SP'],['hint','Nível da dica'],['rar','Raridade']].map(([k,n])=>`<option value="${k}" ${k==hsort.k?'selected':''}>${n}</option>`).join('')}</select></span><button data-hdir="1" class="dirbtn">${hsort.asc?'↑ Menor primeiro':'↓ Maior primeiro'}</button></div>`;
let statTab='A';const help={ptA:false,ptB:false};
const HELP={ptA:'Calculado com o que você escolheu: a cavala, os support cards e os parentes. É de onde ela começa, antes do treino.',ptB:'Informe como a cavala terminou de verdade, para levar à corrida. Vão junto as skills compradas. Campo vazio usa o valor inicial. A avaliação (rank) usa a conta da calculadora da UmaTools: status, nível da única e skills compradas.'};
const helpBtn=k=>`<button type="button" class="inf help" data-help="${k}" aria-expanded="${help[k]}" aria-label="Explicação">i</button>`;
const helpText=k=>help[k]?`<p class="hint">${HELP[k]}</p>`:'';
document.addEventListener('click',e=>{const b=e.target.closest('[data-help]');if(b){help[b.dataset.help]=!help[b.dataset.help];keep();$(`[data-help="${b.dataset.help}"]`)?.focus({preventScroll:true})}});
/* skills ganhas em eventos aleatórios, adicionadas à mão */
let aq='';
function drawAddSkill(){pop(`<input id="aq" placeholder="Buscar" value="${esc(aq)}" style="width:100%"><p class="hint" id="amsg" role="status">Toque numa skill para adicioná-la às disponíveis.</p><div class="rskills" id="al"></div>`,'Adicionar skill');addList()}
function addList(){const m=aq.toLowerCase(),sp=tab=='sp',H=sp?{}:calc().H,l=Object.keys(D.S).filter(k=>(D.S[k][2]<3||D.S[k][2]==6)&&!(sp?race.shop?.some(x=>x.id==k):H[k])&&(D.S[k][0]+D.S[k][4]+D.S[k][9]+(D.S[k][12]||'')).toLowerCase().includes(m));
$('#al').innerHTML=l.slice(0,amax).map(k=>`<button type="button" class="sk k${cl(D.S[k])}" data-xadd="${k}" data-tip="${k}">${sic(k)}<span>${esc(sn(k))}</span></button>`).join('')+(l.length>amax?`<button type="button" class="add" data-amore="1">Mostrar mais (${l.length-amax})</button>`:'')||'<p>Nada encontrado.</p>'}
document.addEventListener('input',e=>{if(e.target.id=='aq'){aq=e.target.value;amax=40;addList()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-addsk],[data-xadd],[data-xdel]');if(!b)return;const d=b.dataset;
if(d.addsk){aq='';amax=40;go({t:'addsk'})}
else if(d.xadd&&tab=='sp'){shopAdd(+d.xadd);keep();hideTip();$('#amsg').textContent=sn(d.xadd)+' ✓';addList()}
else if(d.xadd){(plan.extra||(plan.extra=[])).push(+d.xadd);delete plan.skip?.[d.xadd];keep();hideTip();$('#amsg').textContent=sn(d.xadd)+' ✓';addList()}
else{plan.extra=plan.extra.filter(i=>i!=d.xdel);if(!calc().H[d.xdel])delete plan.buy[d.xdel];keep()}});
/* status iniciais e finais são duas abas no mesmo espaço */
const statTabs=()=>{const tab=(k,t)=>`<button type="button" class="fold${statTab==k?' on':''}" data-stab="${k}" aria-pressed="${statTab==k}">${t}</button>`;return`<div class="fhead stabs">${tab('A','Status iniciais / Aptidão')}${helpBtn('pt'+statTab)}${tab('B','Status finais / Aptidão')}<button class="on go" data-act="send">Levar para a corrida</button></div>${helpText('pt'+statTab)}`};
document.addEventListener('click',e=>{const b=e.target.closest('[data-stab]');if(b){statTab=b.dataset.stab;keep();$(`[data-stab="${statTab}"]`)?.focus({preventScroll:true})}});
const finalBox=c=>`${evalCard('p')}<div class="stats final">${ST.map((s,i)=>`<div><b>${s}</b><span>${rank(+plan.final?.[i]||c.stats[i])}<input type="number" min="1" max="2500" inputmode="numeric" data-final="${i}" aria-label="${s} final" placeholder="${c.stats[i]||race.stats[i]}" value="${plan.final?.[i]??''}"></span></div>`).join('')}</div>`;
document.addEventListener('input',e=>{const t=e.target,i=t.dataset.final;if(i==null)return;(plan.final||(plan.final=['','','','','']))[i]=t.value;const tmp=document.createElement('span');tmp.innerHTML=rank(+t.value||calc().stats[i]);t.previousElementSibling.replaceWith(tmp.firstChild)});
document.addEventListener('change',e=>{if(!e.target.dataset.hsort)return;hsort.k=e.target.value;keep();$('[data-hsort]')?.focus()});
document.addEventListener('click',e=>{if(e.target.closest('[data-hdir]')){hsort.asc=!hsort.asc;keep();$('[data-hdir]')?.focus()}const b=e.target.closest('[data-mg],[data-up]');if(!b)return;const c=calc(),g=b.dataset.mg||b.dataset.up;plan.merge||(plan.merge={});plan.up||(plan.up={});
if(b.dataset.mg){plan.merge[g]=!plan.merge[g];if(plan.merge[g])sync(c,g)}else{const l=['',...evosOf(c).filter(x=>D.EVO[x][0]==g)];plan.up[g]=l[(l.indexOf(upOf(c,g))+1)%l.length];if(plan.up[g])sync(c,g)}keep()});
const CAP={R:20,SR:25,SSR:30},cardLv=(c,n)=>'lv'+(CAP[c[2]]+5*(plan.lb?.[n]??4));
const slotCard=(v,n)=>{const c=find.C.get(v);if(!c)return`<div class="cslot">${face('C',v,'plan.cards.'+n)}</div>`;const cur_=+(plan.lb?.[n]??4);return`<div class="cslot">${face('C',v,'plan.cards.'+n)}<select data-k="plan.lb.${n}" aria-label="Limit break do card ${n+1}">${[0,1,2,3,4].map(i=>`<option value="${i}" ${i==cur_?'selected':''}>${'◆'.repeat(i)+'◇'.repeat(4-i)} Lv ${CAP[c[2]]+5*i}</option>`).join('')}</select><button data-cfx="${n}">Ver efeitos</button></div>`};
const incUI=()=>`<fieldset class="inc"><legend>Skills na lista</legend>${[['par','Parentes','herança, depende de sorte'],['sce','Cenário',''],['sup','Support cards','']].map(([k,n,t])=>`<label${t?` title="${t}"`:''}><input type="checkbox" data-inc="${k}" ${plan.inc?.[k]!==false?'checked':''}>${n}</label>`).join('')}</fieldset>`;
document.addEventListener('change',e=>{const k=e.target.dataset.inc;if(!k)return;(plan.inc||(plan.inc={}))[k]=e.target.checked;keep();$(`[data-inc="${k}"]`)?.focus()});
/* afinidade: soma dos pontos das relações que todos os membros compartilham */
const chara=label=>{const x=find.U.get(label);return x?Math.floor(x[0]/100):0};
function aff(...ids){if(ids.some(i=>!i)||new Set(ids).size<ids.length)return 0;const l=ids.map(i=>D.AFF.m[i]);if(l.some(x=>!x))return 0;return l[0].filter(t=>l.every(x=>x.includes(t))).reduce((a,t)=>a+D.AFF.p[t],0)}
function affinity(){const t=chara(plan.uma),ps=plan.parents.map(p=>{const id=chara(p.uma),gp=(p.gp||[]).map(g=>aff(t,id,chara(g.uma)));return{id,pair:aff(t,id),gp,total:aff(t,id)+gp.reduce((a,b)=>a+b,0)}}),both=aff(ps[0].id,ps[1].id);
const all=[plan.uma,...plan.parents.flatMap(p=>[p.uma,...(p.gp||[]).map(g=>g.uma)])].filter(Boolean),missing=[...new Set(all.filter(l=>chara(l)&&!D.AFF.m[chara(l)]).map(l=>find.U.get(l)[1]))];
return{t,ps,both,total:ps[0].total+ps[1].total+both,missing}}
const affMark=v=>v>150?'◎':v>50?'○':'△';
function affBox(){const a=affinity(),ready=a.t&&a.ps.some(p=>p.id);return`<div class="affbox"><h3>Afinidade</h3>${ready?`<p class="big"><b>${affMark(a.total)}</b> ${a.total}</p><small>Parente 1: ${a.ps[0].total} · Parente 2: ${a.ps[1].total} · entre eles: ${a.both}</small>${plan.parents.some(p=>(p.gp||[]).some(g=>g.uma&&sameAsMe(g.uma)))?'<small class="warn">Avó igual à cavala não soma afinidade.</small>':''}${a.missing.length?`<small class="warn">Sem dados de afinidade: ${a.missing.map(esc).join(', ')}.</small>`:''}<small>Sem o bônus de vitórias em G1.</small>`:'<small>Escolha a cavala e os parentes.</small>'}</div>`}
/* regra do jogo: nenhum card da própria cavala, e no máximo um card por personagem */
const cname=x=>x[1].split(' [')[0].replace(/ (SSR|SR|R)$/,'');
function cardBlock(x,slot){const me=find.U.get(plan.uma);if(me&&me[1]==cname(x))return'Mesma personagem da cavala';return plan.cards.some((v,n)=>n!=slot&&find.C.get(v)&&cname(find.C.get(v))==cname(x))?'Personagem já está no deck':''}
let deckNote='';
/* parente direto nunca é a própria cavala; avó pode ser, mas não soma afinidade */
const sameAsMe=label=>{const t=chara(plan.uma);return!!t&&chara(label)==t};
function umaNote(x,w){const me=find.U.get(plan.uma);if(!me||me[0]/100>>0!=(x[0]/100>>0))return null;if(/parents\.\d\.uma$/.test(w))return{block:true,t:'Mesma personagem da cavala'};return w.includes('.gp.')?{t:'Igual à cavala: não soma afinidade'}:null}
let parentNote='';
function cleanParents(){const out=[];plan.parents.forEach((p,n)=>{if(p.uma&&sameAsMe(p.uma)){out.push('Parente '+(n+1));p.uma='';p.green=''}});if(out.length)parentNote=`${out.join(' e ')} removido: não pode ser a mesma personagem da cavala.`}
const pickTile=(k,x,w)=>{const h=tile(k,x,'pick'),n=w.startsWith('cmp')?null:k=='C'?(b=>b?{block:true,t:b}:null)(cardBlock(x,+w.split('.')[2])):umaNote(x,w);if(!n)return h;const r=h.replace('<button',`<small class="warn">${n.t}</small><button`);return n.block?r.replace(`data-pick="${x[0]}"`,'aria-disabled="true"').replace('class="tile"','class="tile off"'):r};
function cleanDeck(){const me=find.U.get(plan.uma),seen=new Set(me?[me[1]]:[]),out=[];plan.cards=plan.cards.map(v=>{const x=find.C.get(v);if(!x)return v;if(seen.has(cname(x))){out.push(cname(x));return''}seen.add(cname(x));return v});if(out.length)deckNote=`Card removido do deck: ${[...new Set(out)].join(', ')}. Não é permitido card da própria cavala nem personagem repetida.`}
function syncAll(){cleanDeck();cleanParents();const c=calc();for(const g in plan.merge||{})if(plan.buy[g]&&c.H[g]&&merged(c,g))sync(c,g)}
/* reabre na aba de criação uma receita salva em JSON */
const PLAN0=JSON.stringify(plan);let cmsg='',cerr=false;
document.addEventListener('change',async e=>{const t=e.target;if(!t.dataset.cimp||!t.files[0])return;
try{const j=JSON.parse(await t.files[0].text()),p=j.plan;if(!p||!Array.isArray(p.cards)||!Array.isArray(p.parents))throw 0;
const old=JSON.stringify(plan);Object.assign(plan,JSON.parse(PLAN0),p);try{calc()}catch(x){Object.assign(plan,JSON.parse(old));throw x}cerr=false;cmsg='Receita importada.'}
catch(x){cerr=true;cmsg='Arquivo inválido: use uma receita salva em JSON nesta aba.'}keep()});
function campaign(){syncAll();setTimeout(()=>deckNote=parentNote=cmsg='');const c=calc(),all=Object.keys(c.H).sort((a,b)=>c.H[b].src.length-c.H[a].src.length),marked=all.filter(i=>plan.buy[i]),list=onlySel?marked:all,uq=uniqueOf(c),evos=evosOf(c).filter(e=>!onlySel||plan.buy[e]&&plan.buy[D.EVO[e][0]]);
const fixed=(i,cls,attr,note)=>`<div class="srow ${cls}"><button class="sk k${cl(D.S[i])}" ${attr}>${sic(i)}<span>${esc(sn(i))}</span></button><small class="note">${note}</small><button class="inf" data-open="S.${i}" aria-label="Detalhes">i</button></div>`;
const row=(i,child)=>{const gold=tier(i)==1,w=gold?whitesOf(c,i):[],ev=gold?evosOf(c).filter(e=>D.EVO[e][0]==i):[],up=gold?upOf(c,i):'',m=gold&&merged(c,i),show=up||i,extra=m&&plan.cost?.[i]==null?reqOf(c,i):[],parts=[i,...extra].map(x=>c.cost(x));
const btn=(w.length&&!up?`<button data-mg="${i}" aria-label="${m?'Mostrar a skill branca':'Ocultar a skill branca e somar o custo'}" title="${m?'Mostrar a branca':'Ocultar a branca e somar o SP'}">${m?'+':'−'}</button>`:'')+(ev.length?`<button data-up="${i}" aria-label="${up?'Voltar para a dourada':'Evoluir a skill'}" title="${up?'Voltar para a dourada':'Evoluir'}">${up?'↓':'↑'}</button>`:'');
const x=plan.extra?.includes(+i)?`<button data-xdel="${i}" aria-label="Remover" title="Remover">×</button>`:'';
return`<div class="srow${plan.buy[i]?' sel':''}${child?' child':''}"><div class="skw${btn||x?' has':''}"><button class="sk k${cl(D.S[show])}" data-sk="${i}" data-tip="${show}" aria-pressed="${!!plan.buy[i]}" >${sic(show)}<span>${esc(sn(show))}</span></button><span class="fbtns">${btn}${x}</span></div><div class="step"><button data-hl="${i}:-1" aria-label="Diminuir nível de dica" ${c.lv(i)<1?'disabled':''}>−</button><span>Lv ${c.lv(i)}</span><button data-hl="${i}:1" aria-label="Aumentar nível de dica" ${c.lv(i)>4?'disabled':''}>+</button><label class="an" title="Entra na análise de compra"><input type="checkbox" data-an="${i}" ${plan.skip?.[i]?'':'checked'}>Selecionada</label></div><b class="sp">${parts.reduce((x,y)=>x+y,0)} SP${extra.length?`<small>${parts.join(' + ')}</small>`:''}</b><button class="inf" data-open="S.${show}" aria-label="Detalhes">i</button></div>`};
const famRows=l=>{const golds=l.filter(i=>tier(i)==1),g0=golds[0],hide=g0&&merged(c,g0)?whitesOf(c,g0):[];return l.filter(i=>!hide.includes(i)).map(i=>row(i,tier(i)==0&&g0&&!sn(i).includes('×'))).join('')};
const rows=()=>(uq?fixed(uq,'uq',`data-open="S.${uq}"`,'Única · já inclusa'):'')+families(c,list).map(l=>`<div class="fam">${famRows(l)}</div>`).join('');
return`<div class="dream"><div class="dleft">
${parentNote?`<p class="warn" role="status">${esc(parentNote)}</p>`:''}<div class="clearrow"><button type="button" data-clearall="1">${clearArm?'Toque de novo para limpar tudo':'Limpar tudo'}</button></div><div class="who"><section><h3>Cavala</h3>${face('U',plan.uma,'plan.uma')}</section><section class="opts">${c.u?`<h3>Estrelas</h3>${stars(c.u,star(c.u,plan.star),'star')}`:''}${sel('plan.sce','Cenário',[[-1,'Nenhum'],...SCE.map((s,i)=>[i,s])],plan.sce)}${affBox()}</section></div><div class="parents">${plan.parents.map((p,n)=>`<section><h3>Parente ${n+1}</h3>${face('U',p.uma,`plan.parents.${n}.uma`,`<button data-edit="${n}">Sparks e avós</button>`,[p.uma||p.on?`${ST[p.blue]} ${p.bs}★, ${APT[p.pink]} ${p.ps}★`:'',(n=>n?`+ ${n} avó${n>1?'s':''}`:'')((p.gp||[]).filter(g=>g.uma||g.on).length),c.u&&p.uma?`Afinidade ${affinity().ps[n].total}`:''].filter(Boolean).join(' · '))}</section>`).join('')}</div>
<h3>Support cards</h3>${deckNote?`<p class="warn" role="status">${esc(deckNote)}</p>`:''}<div class="deck">${plan.cards.map(slotCard).join('')}</div>
</div><div class="dright">
<div class="pair"><section>${statTabs()}${statTab=='A'?`<div class="stats">${ST.map((s,i)=>`<div><b>${s}</b><span>${rank(c.stats[i])}<strong>${c.stats[i]}</strong></span></div>`).join('')}</div>${bonusTabs(c.u?.[5])}${aptTable([c.apt.slice(0,2),c.apt.slice(2,6),c.apt.slice(6)].map(r=>r.map(i=>LV[i])),incUI())}`:`${finalBox(c)}${finalAptTable(c,incUI())}${plan.finalApt?.some(Boolean)?'<button data-fareset="1" class="reset">Voltar às aptidões iniciais</button>':''}<div class="row saverow"><button data-act="export">Salvar receita em JSON</button><label class="filebtn">Importar JSON<input type="file" accept=".json" data-cimp="1"></label></div>${cmsg?`<p class="${cerr?'warn':'hint'}" role="status">${cmsg}</p>`:''}`}</section></div>
<button type="button" class="skbtn" data-skopen="1"><b>Skills (${all.length})</b><span>Compradas: ${marked.length} · Total: ${c.total} SP</span><em>Abrir</em></button><aside class="panel skfloat${skOpen?' open':''}">${skHead(all.length)}${incUI()}${hsortUI()}<div class="seg"><button data-only="0" class="${onlySel?'':'on'}">Disponíveis (${all.length})</button><button data-only="1" class="${onlySel?'on':''}">Compradas (${marked.length})</button></div>
<div class="row"><button type="button" class="addsk" data-addsk="1">+ Adicionar skill</button></div>
<div class="scroll">${rows()||`<p>${onlySel?'Nenhuma skill comprada. Clique no nome de uma skill para comprar.':'Escolha a cavala, um cenário, cards ou parentes para ver as skills.'}</p>`}</div>
<div class="total"><span>${marked.length} skills</span><strong>Total: ${c.total} SP</strong></div></aside></div></div>`}
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.classList?.contains('tile'))e.target.click()});
let opened=0;dlg.addEventListener('click',e=>{if(e.detail>1&&Date.now()-opened<500)e.stopPropagation()},true);
document.addEventListener('click',e=>{const t=e.target.closest('[data-info],[data-open],[data-pick],[data-slot],[data-edit],[data-f],[data-clear],[data-x],[data-filters],[data-fclear]'),d=t?.dataset;if(!d)return;
if(d.info||d.open)detail(...(d.info||d.open).split('.'));else if(d.pick)choose(t.classList.contains('now')?undefined:d.pick);else if(d.clear)choose();else if(d.slot)openPicker(...d.slot.split('|'));else if(d.edit)go({t:'edit',n:+d.edit});else if(d.filters)go({t:'filters'});else if(d.f||d.fclear){if(d.f)F[d.f]=!F[d.f];else{Object.values(GR[lib]).flat().forEach(o=>F[lib+o]=false);NA.na=NA.jp=true}pg=1;libRows();cur.y=dlg.scrollTop;show(cur)}else dlg.close()});
document.addEventListener('input',e=>{if(e.target.id=='pq'){pq=e.target.value;pkg=1;picker()}});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;if(d.srv){NA[d.srv]=t.checked;pg=1;libRows();$('#found').textContent=found}else if(dlg.open){if(d.buy)skillPop();const n=(d.white??d.k?.split('.')[2]);if(n!=null&&!d.buy){const gm=d.k?.match(/\.gp\.(\d)/);if(gm)plan.parents[+n].gp[gm[1]].on=1;else if(!d.gwhite)plan.parents[+n].on=1}if(n!=null&&!d.buy)editParent(+n)}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-tb],[data-back],[data-st],[data-lv],[data-rm]');if(!b)return;const d=b.dataset;
if(d.tb){cur.tab=+d.tb;setTab(cur.tab)}else if(d.back){cur=hist.pop();show(cur)}else if(d.rm){if(dlg.open)editParent(+d.rm.split('.')[0])}else{if(d.lv)cur.lv=d.lv;else cur.st=+d.st;cur.y=dlg.scrollTop;show(cur)}});
dlg.addEventListener('close',()=>{if(!dlg.open){cur=null;hist=[]}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-pg],[data-star]');if(!b)return;const d=b.dataset;
if(d.star){plan.star=+d.star;keep()}else if(dlg.open&&cur?.t=='pick'){pkg=+d.pg;picker();dlg.scrollTop=0}else{pg=+d.pg;libRows();$('#list').scrollIntoView()}});
document.addEventListener('change',e=>{if(!e.target.dataset.go)return;const n=+e.target.value||1;if(dlg.open&&cur?.t=='pick'){pkg=n;picker()}else{pg=n;libRows();$('#list').scrollIntoView()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-sk],[data-hl],[data-only]');if(!b)return;const d=b.dataset;
if(d.sk){if(plan.buy[d.sk])delete plan.buy[d.sk];else plan.buy[d.sk]=1;if(tier(d.sk)==1){const c=calc();if(merged(c,d.sk))sync(c,d.sk)}}else if(d.hl){const[i,n]=d.hl.split(':');plan.hint[i]=Math.max(0,Math.min(5,calc().lv(i)+ +n))}else onlySel=d.only=='1';keep()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-cfx]');if(!b)return;const n=+b.dataset.cfx,c=find.C.get(plan.cards[n]);if(c)go({t:'d',k:'C',id:c[0],lv:cardLv(c,n),tab:0})});
const tip=$('#tip');let tipId=null;
let hostTip=null;const tipKey=t=>{hostTip=t.closest?.('dialog');const s=t.closest?.('.sk');if(s){const i=s.dataset.tip||s.dataset.rpick||s.dataset.sk||s.dataset.open?.split('.')[1];return i?[s,'S.'+i]:null}const c=t.closest?.('.tile'),i=c&&c.querySelector('[data-info]')?.dataset.info;return i&&/^[UC]\./.test(i)?[c,i]:null};
const hideTip=()=>{tip.hidden=true;tipId=null};
const n2=v=>(+v.toFixed(3)).toLocaleString('pt-BR'),sg=v=>(v>0?'+':v<0?'−':'')+n2(Math.abs(v));
const STAT={1:'Speed',2:'Stamina',3:'Power',4:'Guts',5:'Wit',32:'Todos os atributos'};
const ALVO={2:'quem tem a skill Sympathy',4:'rivais no campo de visão',7:'as 4 primeiras colocadas',9:'rivais à frente',10:'rivais atrás',11:'companheiras de equipe',18:'rivais de um estilo específico',19:'rivais ansiosas à frente',20:'rivais ansiosas atrás',21:'rivais ansiosas de um estilo específico',23:'rivais que usam recuperação'};
function efeito([t,m,a]){const v=m/1e4;let s;
if(STAT[t])s=`${STAT[t]} ${sg(v)}`;
else if(t==9)s=`${v<0?'Drena':'Recupera'} ${n2(Math.abs(v)/100)}% do HP máximo`;
else if(t==27)s=`Velocidade alvo ${sg(v)} m/s`;
else if(t==21)s=`Velocidade atual ${sg(v)} m/s`;
else if(t==22)s=`Velocidade atual ${sg(v)} m/s, com desaceleração natural`;
else if(t==31)s=`Aceleração ${sg(v)} m/s²`;
else if(t==48)s=`Aceleração no Zenkai Spurt ${sg(v)} m/s²`;
else if(t==28)s=`Velocidade de troca de faixa ${sg(v)} m/s`;
else if(t==35)s=`Muda de faixa (valor ${n2(v)})`;
else if(t==8)s=`Campo de visão ${sg(v)}`;
else if(t==10)s=`Atraso na largada × ${n2(v)}`;
else if(t==14)s=`Atraso na largada definido em ${n2(v)} s`;
else if(t==29)s=`Chance de ansiedade (kakari) ${sg(v)}%`;
else if(t==13)s=`Duração da ansiedade (valor ${n2(v)})`;
else if(t==37)s=`Ativa ${n2(v)} skill(s) dourada(s) aleatória(s)`;
else if(t==42)s=`Duração desta e das próximas evoluídas × ${n2(v)}`;
else if(t==41)s='Ativa a skill Sympathy';
else if(t==6)s='Muda o estilo para Runaway';
else s=`Efeito sem fórmula documentada (tipo ${t}, valor ${n2(v)})`;
return a!=1?`${s} (alvo: ${ALVO[a]||'outras corredoras'})`:s}
const VN={phase:'Fase',phase_random:'Ponto aleatório na fase',phase_firsthalf:'Primeira metade da fase',phase_laterhalf:'Segunda metade da fase',phase_firsthalf_random:'Ponto aleatório na 1ª metade da fase',phase_laterhalf_random:'Ponto aleatório na 2ª metade da fase',phase_firstquarter_random:'Ponto aleatório no 1º quarto da fase',order:'Posição',order_rate:'Posição no pelotão (% a partir da frente)',distance_rate:'Percurso completado (%)',remain_distance:'Metros restantes',hp_per:'HP restante (%)',corner:'Curva número',corner_random:'Ponto aleatório na curva',all_corner_random:'Ponto aleatório em qualquer curva',straight_random:'Ponto aleatório numa reta',last_straight_random:'Ponto aleatório na reta final',is_finalcorner:'Na última curva ou depois',is_finalcorner_random:'Ponto aleatório na última curva',is_last_straight:'Na reta final',is_last_straight_onetime:'Ao entrar na reta final',is_lastspurt:'Em last spurt',slope:'Terreno',up_slope_random:'Ponto aleatório numa subida',down_slope_random:'Ponto aleatório numa descida',distance_type:'Distância',running_style:'Estilo',ground_type:'Pista',ground_condition:'Condição da pista',rotation:'Sentido da pista',season:'Estação',weather:'Clima',track_id:'Hipódromo (código)',course_distance:'Distância do percurso (m)',is_basis_distance:'Distância múltipla de 400 m',is_overtake:'Disputando ultrapassagem',change_order_onetime:'Mudança de posição (negativo = ultrapassou)',change_order_up_end_after:'Ultrapassagens depois do meio da corrida',change_order_up_finalcorner_after:'Ultrapassagens após a última curva',change_order_up_middle:'Ultrapassagens no meio da corrida',bashin_diff_infront:'Distância para a da frente (corpos)',bashin_diff_behind:'Distância para a de trás (corpos)',distance_diff_top:'Metros atrás da líder',distance_diff_rate:'Posição relativa entre líder e última (%)',near_count:'Corredoras por perto',blocked_front:'Bloqueada pela frente',blocked_front_continuetime:'Segundos bloqueada pela frente',blocked_side_continuetime:'Segundos bloqueada pelos lados',is_surrounded:'Cercada',is_behind_in:'Há alguém por dentro atrás',temptation_count:'Vezes que ficou ansiosa',is_temptation:'Ansiosa agora',is_badstart:'Largou mal',popularity:'Popularidade',post_number:'Número da baia',motivation:'Motivação',grade:'Grau da corrida (código)',accumulatetime:'Segundos de corrida',activate_count_all:'Skills já ativadas',activate_count_heal:'Recuperações já ativadas',activate_count_start:'Skills ativadas no início',activate_count_middle:'Skills ativadas no meio',activate_count_end_after:'Skills ativadas na fase final',is_activate_any_skill:'Alguma skill ativa',is_used_skill_id:'Já usou a skill',is_move_lane:'Mudando de faixa',lane_type:'Faixa',always:'Sempre',base_speed:'Speed base',base_stamina:'Stamina base',base_power:'Power base',base_guts:'Guts base',base_wiz:'Wit base',running_style_count_same:'Corredoras com o mesmo estilo',same_skill_horse_count:'Corredoras com a mesma skill'};
const VV={phase:{0:'início',1:'meio',2:'final',3:'último arranque'},distance_type:{1:'curta',2:'milha',3:'média',4:'longa'},running_style:{1:'Front',2:'Pace',3:'Late',4:'End'},ground_type:{1:'turfa',2:'terra'},ground_condition:{1:'firme',2:'boa',3:'macia',4:'pesada'},slope:{0:'plano',1:'subida',2:'descida'},rotation:{1:'direita',2:'esquerda'},season:{1:'primavera',2:'verão',3:'outono',4:'inverno',5:'primavera (sakura)'},weather:{1:'sol',2:'nublado',3:'chuva',4:'neve'}};
for(const k of ['phase_random','phase_firsthalf','phase_laterhalf','phase_firsthalf_random','phase_laterhalf_random','phase_firstquarter_random'])VV[k]=VV.phase;
const OP={'==':': ','!=':' diferente de ','>=':' ≥ ','<=':' ≤ ','>':' > ','<':' < '};
function clausula(c){const m=c.match(/^(\w+)(==|!=|>=|<=|>|<)(-?[\d.]+)$/);if(!m)return c;const[,k,o,v]=m,n=VN[k]||k;
if(k=='always')return n;
if(o=='=='&&v=='1'&&/^(is_|blocked_front$)/.test(k))return n;
if(o=='=='&&v=='0'&&/^(is_|blocked_front$)/.test(k))return'Não: '+n.toLowerCase();
if(o=='=='&&/_random$/.test(k)&&!VV[k])return v=='1'?n:`${n} (${v})`;
return n+OP[o]+(VV[k]?.[v]??v.replace('.',','))}
const cond=s=>s.split('@').map(p=>p.split('&').map(clausula).join(' e ')).join(' OU ');
function formulas(id,full){const f=D.F[id];if(!f)return'<p>Sem dados de fórmula na fonte para esta skill.</p>';
const[wit,alts]=f;
return alts.map(([dur,pre,c,ef,cd],n)=>`<div class="frm">${alts.length>1?`<i>Variação ${n+1} de ${alts.length}</i>`:''}
${pre?`<p><b>Antes precisa:</b> ${esc(cond(pre))}</p>`:''}<p><b>Ativa quando:</b> ${esc(c?cond(c):'sempre')}</p>
<p><b>Efeito:</b> ${ef.map(e=>esc(efeito(e))).join('<br>')}</p>
<p><b>Duração:</b> ${dur<0||dur>=3e6?'a corrida inteira':dur==0?'instantâneo':`${n2(dur/1e4)} s × distância ÷ 1000 (em 2000 m: ${n2(dur/5e3)} s)`}${cd>0&&cd<5e6?`<br><b>Recarga:</b> ${n2(cd/1e4)} s × distância ÷ 1000`:''}</p>
${full?`<code>${esc([pre&&'pré: '+pre,c].filter(Boolean).join(' | '))}</code>`:''}</div>`).join('')
+(full&&alts.some(x=>x[3].some(e=>e[0]==9))?'<p class="wit">HP máximo = distância + 0,8 × coeficiente do estilo × Stamina (Front 0,95; Pace 0,89; Late 1; End 0,995).</p>':'')+`<p class="wit">${wit===0?'Ativação garantida (sem teste de Wit).':wit?'Chance de poder ativar: máx(100 − 9000 ÷ Wit; 20)%. Com 600 de Wit: 85%.':''}</p>`}
const names=a=>a.filter(i=>D.S[i]).map(i=>esc(sn(i))).join(', ')||'Nenhuma';
const fxs=(n,v)=>`<li><span>${esc(BN[n]||'Efeito especial')}</span><b>${n=='hint_levels'?'Lv '+v:v+(PCT.includes(n)?'%':'')}</b></li>`;
function tipHTML(key){const[k,id]=key.split(/\.(.*)/s);
if(k=='S'){const s=D.S[id];return`<b>${sic(id)}${esc(sn(id))}</b><p>${esc(s[9]||'Sem descrição na fonte.')}${orig(s)}</p><small>${[rar(s),s[10].join(', ')].filter(Boolean).join(' · ')}</small>${formulas(id)}`}
const x=D[k].find(y=>y[0]==id);
if(k=='U'){const st=star(x),own=Object.keys(D.S).filter(i=>D.S[i][0]==x[10]&&D.S[i][2]>=3);
return`<b>${esc(x[1])}</b><small>[${esc(x[2])}] · ${st}★</small>${stats(x[15][st],x[5])}${aptTable(x[6])}<h4>Skill única</h4><p>${names(own)}</p><h4>Skills inatas</h4><p>${names(x[11])}</p>`}
const top='lv'+(CAP[x[2]]+20);
return`<b>${esc(x[1])}</b><small>${esc(LB[x[3]]||x[3])} · efeitos no Lv ${CAP[x[2]]+20} (limit break máximo)</small><ul>${Object.entries(x[9]).filter(([,o])=>o[top]).map(([n,o])=>fxs(n,o[top])).join('')}</ul><h4>Dicas de skills</h4><p>${names(x[5])}</p><h4>Skills de eventos</h4><p>${names(x[8])}</p>`}
function showTip(key,x,y){if(tipId!=key){tipId=key;tip.innerHTML=tipHTML(key);tip.classList.toggle('big',key[0]!='S')}
const host=hostTip||document.body;if(tip.parentNode!=host)host.append(tip);tip.hidden=false;const w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=(x-w-16>=8?x-w-16:Math.max(8,Math.min(x+16,innerWidth-w-8)))+'px';tip.style.top=Math.max(8,Math.min(y-h/2,innerHeight-h-8))+'px'}
document.addEventListener('pointermove',e=>{if(e.pointerType!='mouse')return;const b=tipKey(e.target);b?showTip(b[1],e.clientX,e.clientY):tipId&&hideTip()});
document.addEventListener('pointerout',e=>{if(!e.relatedTarget)hideTip()});
document.addEventListener('focusin',e=>{const b=tipKey(e.target);if(b&&e.target.matches(':focus-visible')){const r=b[0].getBoundingClientRect();showTip(b[1],r.left,r.top+r.height/2)}else hideTip()});
document.addEventListener('scroll',hideTip,true);
document.addEventListener('click',e=>{if(!tipKey(e.target))hideTip()},true);
/* ===== Corrida: duas cavalas, sempre 10 corridas ===== */
const VEN={'札幌':'Sapporo','函館':'Hakodate','新潟':'Niigata','福島':'Fukushima','中山':'Nakayama','東京':'Tokyo','中京':'Chukyo','京都':'Kyoto','阪神':'Hanshin','小倉':'Kokura','大井':'Ooi','川崎':'Kawasaki','船橋':'Funabashi','盛岡':'Morioka','ロンシャン':'Longchamp','サンタアニタパーク':'Santa Anita','サンタアニタ':'Santa Anita','デルマー':'Del Mar'};
const NR=10,SIDE=['#2f8fe0','#f08a24'],GL={Nige:'Front',Senkou:'Pace',Sasi:'Late',Oikomi:'End'};
let rside=0,rres=null,rview=0,rtab='cmp',rq='',rpg=1,rmsg='';
const sideObj=i=>i?race.rival:race,sidePath=i=>i?'race.rival':'race';
function aptOf(s){if(!s.apt){s.apt=Array(10).fill('A');const r=D.R[race.name||0];s.apt[r[4]==1?0:1]=s.surf||'A';s.apt[distIdx()]=s.dist||'A';s.apt[6+Math.max(0,STRAT.indexOf(s.strategy))]=s.style||'A'}return s.apt}
const distIdx=()=>{const d=D.R[race.name||0][3];return 2+(d<=1400?0:d<=1800?1:d<=2400?2:3)};
function raceUma(i,label){const s=sideObj(i),x=find.U.get(label);if(!x){s.uma='';return}
const old=s.uniq,l=Object.keys(D.S).filter(k=>D.S[k][7].includes(x[0])&&D.S[k][2]>=3&&D.S[k][2]<6).sort((a,b)=>D.S[b][2]-D.S[a][2]);
s.apt=x[6].flat();s.uniq=l[0]?+l[0]:null;s.skills=s.skills.filter(k=>+k!==+old);if(s.uniq&&!s.skills.includes(s.uniq))s.skills.unshift(s.uniq);
const g=s.apt.slice(6).map(a=>LV.indexOf(a));s.strategy=STRAT[g.indexOf(Math.max(...g))];const st=x[15][Object.keys(x[15]).sort()[0]];if(s.stats.every(v=>!+v)||s.fresh){s.stats=[...st];s.fresh=false}}
const newRival=()=>({uma:'',stats:[...race.stats],strategy:race.strategy,mood:race.mood,skills:[...race.skills],apt:[...aptOf(race)],uniq:race.uniq,star:race.star,ulv:race.ulv});
/* carrega uma receita do Dream Uma numa das cavalas, sem mexer na receita aberta */
function loadPlan(i,p){const keepPlan=plan,keepTab=tab,first={...race};plan=p;const c=calc();send(c);const got={uma:plan.uma,stats:[...race.stats],strategy:race.strategy,skills:[...race.skills],apt:race.apt?[...race.apt]:null,uniq:+uniqueOf(c)||null,star:c.u?star(c.u,plan.star):3,ulv:plan.ulv||3};plan=keepPlan;tab=keepTab;Object.assign(race,first);
const t=i?(race.rival||(race.rival=newRival())):race;Object.assign(t,got);if(t.shop)t.shop=t.shop.filter(x=>!got.skills.map(Number).includes(x.id));aptOf(t);rside=i;rres=null;keep()}
function sidePanel(i){const s=sideObj(i),k=sidePath(i)+'.',a=aptOf(s),L=[...LV].reverse().map(x=>[x,x]),r=D.R[race.name||0],surf=r[4]==1?0:1,di=distIdx(),si=6+Math.max(0,STRAT.indexOf(s.strategy));
return`<div class="rhead">${evalCard(i)}<div class="rstats"><div class="stats final">${ST.map((n,j)=>`<div><b>${n}</b><span>${rank(+s.stats[j])}<input type="number" min="1" max="2500" data-k="${k}stats.${j}" aria-label="${n}" value="${s.stats[j]}"></span></div>`).join('')}</div>
<div class="row">${sel(k+'apt.'+surf,'Apt. '+(surf?'Dirt':'Turf'),L,a[surf])}${sel(k+'apt.'+di,'Apt. '+['Sprint','Mile','Medium','Long'][di-2],L,a[di])}${sel(k+'strategy','Estilo',STRAT.map(x=>[x,GL[x]]),s.strategy)}${sel(k+'apt.'+si,'Apt. estilo',L,a[si])}${sel(k+'mood','Humor',[[2,'Great'],[1,'Good'],[0,'Normal'],[-1,'Bad'],[-2,'Awful']],s.mood??race.mood)}</div></div></div>
<div class="row"><button data-rplan="${i}">Usar a cavala criada</button><label class="filebtn">Carregar JSON<input type="file" accept=".json" data-rimp="${i}"></label>${i&&tab=='race'?`<button data-rcopy="1">Copiar a cavala 1</button><button data-rdrop="1">Remover</button>`:''}</div>
<button type="button" class="skbtn" data-skopen="1"><b>Skills (${s.skills.length})</b><em>Abrir</em></button><div class="skfloat${skOpen?' open':''}">${skHead(s.skills.length)}<h3>Skills (${s.skills.length})</h3><div class="rskills">${s.skills.map((id,n)=>`<div class="rsk"><button class="sk k${cl(D.S[id])}" data-open="S.${id}">${sic(id)}<span>${esc(sn(id))}</span></button><button class="x" data-rdel="${i}.${n}" aria-label="Remover ${esc(sn(id))}">×</button></div>`).join('')}<button class="add" data-radd="${i}">+ Adicionar skill</button></div></div>`}
const sig=()=>JSON.stringify([race,race.seed]);
/* filtro por tipo de corrida: 1 Sprint (até 1400 m), 2 Mile (até 1800), 3 Medium (até 2400), 4 Long */
let rcat=0;const catOf=x=>x[3]<=1400?1:x[3]<=1800?2:x[3]<=2400?3:4;
document.addEventListener('click',e=>{const b=e.target.closest('[data-rcat]');if(!b)return;rcat=+b.dataset.rcat;const now=D.R[race.name||0];if(rcat&&catOf(now)!=rcat){let i=D.R.findIndex(x=>x[2]==now[2]&&catOf(x)==rcat);if(i<0)i=D.R.findIndex(x=>catOf(x)==rcat);race.name=i;if(race.apt)applyApt()}keep();$(`[data-rcat="${rcat}"]`)?.focus({preventScroll:true})});
function raceCtl(){const r=D.R[race.name||0],venues=[...new Set(D.R.filter(x=>!rcat||catOf(x)==rcat).map(x=>x[2]))];return`<div class="rcat" role="group" aria-label="Tipo de corrida"><span>Tipo de corrida</span>${['Todas','Sprint','Mile','Medium','Long'].map((n,i)=>`<button type="button" data-rcat="${i}" class="${i==rcat?'on':''}" aria-pressed="${i==rcat}">${n}</button>`).join('')}</div><label>Hipódromo<select data-venue="1">${venues.map(v=>`<option value="${esc(v)}" ${v==r[2]?'selected':''}>${esc(VEN[v]||v)}</option>`).join('')}</select></label>${sel('race.name','Corrida',D.R.map((x,i)=>[i,`${x[0]} (${x[3]}m ${x[4]==1?'turf':'dirt'})`]).filter(([i])=>D.R[i][2]==r[2]&&(!rcat||catOf(D.R[i])==rcat)),race.name||0)}${sel('race.ground','Terreno',[[1,'Firm'],[2,'Good'],[3,'Soft'],[4,'Heavy']],race.ground)}${sel('race.weather','Clima',[[1,'Sol'],[2,'Nublado'],[3,'Chuva'],[4,'Neve']],race.weather)}${sel('race.season','Temporada',[[1,'Primavera'],[2,'Verão'],[3,'Outono'],[4,'Inverno']],+race.season||(r[5]==5?1:r[5]||1))}`}
/* guia própria para decidir o que comprar: mesma cavala e corrida da simulação, sem a pista */
function spView(){race.seed??=2026;race.spot??=true;race.wit??=true;race.weather??=1;aptOf(race);if(rcat&&catOf(D.R[race.name||0])!=rcat)rcat=0;
return`<div class="race spt"><aside class="rleft">${sidePanel(0)}</aside><div class="rright"><div class="row rctl">${raceCtl()}</div>${rmsg?`<p class="warn">${esc(rmsg)}</p>`:''}${race.deb?.length?`<p class="warn debsp">Os debuffers do teste de corrida estão valendo aqui. <button type="button" data-debclear="1">Tirar debuffers</button></p>`:''}${optBox()}</div></div>`}
function raceView(){race.seed??=2026;race.spot??=true;race.wit??=true;race.weather??=1;aptOf(race);if(rcat&&catOf(D.R[race.name||0])!=rcat)rcat=0;
return`<div class="race"><aside class="rleft"><div class="seg"><button data-rside="0" class="${rside?'':'on'}">Cavala 1</button><button data-rside="1" class="${rside?'on':''}">${race.rival?'Cavala 2':'+ Comparar com outra'}</button></div>${sidePanel(rside&&race.rival?1:0)}</aside>
<div class="rright"><div class="row rctl">${raceCtl()}<label>Semente<input type="number" data-k="race.seed" value="${race.seed}"></label><button data-rdice="1" title="Sortear outra semente" aria-label="Sortear outra semente">🎲</button><label class="ck"><input type="checkbox" data-wit="1" ${race.wit?'checked':''}>Teste de Wit nas skills</label><label class="ck" title="Só afeta o estilo Front: considera que há outra Front por perto no início"><input type="checkbox" data-spot="1" ${race.spot?'checked':''}>Spot Struggle</label><button class="on run" data-act="run">Simular ${NR} corridas</button></div>${debPanel()}${lobPanel()}
${rmsg?`<p class="warn">${esc(rmsg)}</p>`:''}${rres&&rres.sig!=sig()?'<p class="warn">Algo mudou desde a última simulação. Simule de novo para atualizar.</p>':''}${chart()}${results()}
<div class="row"><button data-act="export">Salvar em JSON</button><label class="filebtn">Importar JSON<input type="file" accept=".json" id="imp"></label></div><div id="out"></div></div></div>`}
/* i: lado (0/1) ou uma cavala solta do lobby; semDeb: true tira os debuffs, uma lista usa só esses */
function simulate(i,list,N=NR,semDeb){const lite=N!=NR;const s=typeof i=='object'?i:sideObj(i),sd=+(s.seed??race.seed)||1,r=D.R[race.name||0],a=aptOf(s),miss=[],ids=[];
const make=()=>new UMA.RaceSolverBuilder(N).seed(mix(sd)).course(r[1]).ground(+race.ground).weather(+race.weather).mood(+(s.mood??race.mood)).season(+race.season||r[5]||1).numUmas(s.num||r[6]).horse({speed:+s.stats[0],stamina:+s.stats[1],power:+s.stats[2],guts:+s.stats[3],wisdom:+s.stats[4],strategy:s.strategy,distanceAptitude:a[distIdx()],surfaceAptitude:a[r[4]==1?0:1],strategyAptitude:a[6+STRAT.indexOf(s.strategy)]}).useDefaultPacer();
let b=make();[...new Set((list||s.skills).map(Number))].forEach(id=>{try{const t=b.fork();t.addSkill(''+id);t.build().next();b.addSkill(''+id);ids.push(id)}catch(e){miss.push(id)}});
const deb=semDeb===true?[]:debLoad(s.strategy,semDeb||race.deb),hit=(+(race.debHit??100))/100;let dr=mix(sd^0x5bd1e995);const drand=()=>(dr=mix(dr))/4294967296;
if(deb.length){b.otherRawWisdom(+(race.debWit??1000),2);deb.forEach(x=>b.addSkill(x.key,2))}
if(race.wit)b.withWisdomChecks(new Map([...ids.map(id=>[''+id,[mix(id^mix(sd)),mix(id+sd)]]),...deb.map((x,n)=>[x.key,[mix(x.id^mix(sd+n*7919+1)),mix(x.id+n*104729+sd)]])]));
let cur,open;b.onSkillActivate((st,id)=>{const dx=deb.find(x=>x.key==id);if(dx){cur.deb.push({id:dx.id,a:st.pos});cur.drain+=dx.hp*st.hp.maxHp;return}const n=parseInt(id);if(!ids.includes(n))return;const h={id:n,a:st.pos,b:st.pos};cur.act.push(h);open[id]=h});b.onSkillDeactivate((st,id)=>{if(open[id]){open[id].b=st.pos;delete open[id]}});
const g=b.build(),runs=[],runaway=ids.some(id=>D.F[id]?.[1].some(x=>x[3].some(e=>e[0]==6))),spotOn=race.spot&&s.strategy=='Nige',guts=+s.stats[3],spotV=Math.pow(500*guts,.6)*1e-4,spotT=Math.pow(700*guts,.5)*.012;
for(let n=0;n<N;n++){cur={act:[],deb:[],drain:0,tr:[[0,0,0]],kak:false,out:false,spot:null};open={};const st=g.next().value,dist=st.course.distance;let k=0,px=0,pt=0;if(deb.length&&hit<1)st.pendingSkills=st.pendingSkills.filter(x=>!deb.some(y=>y.key==x.skillId)||drand()<hit);
let t0=0;const hp0=st.hp.tick.bind(st.hp);let mult=1;st.hp.tick=(a,dt)=>hp0(a,dt*mult);
while(st.pos<dist&&k<12000){
if(spotOn){const L=st.sectionLength;if(!cur.spot&&st.pos>=150&&st.pos<5*L){cur.spot={a:st.pos,b:null};t0=st.accumulatetime.t;st.modifiers.targetSpeed.add(spotV)}
if(cur.spot&&cur.spot.b==null){mult=runaway?(st.isKakari?7.7:3.5):(st.isKakari?3.6:1.4);if(st.accumulatetime.t-t0>=spotT||st.pos>=8*L){cur.spot.b=st.pos;mult=1;st.modifiers.targetSpeed.add(-spotV)}}}px=st.pos;pt=st.accumulatetime.t;st.step(1/15);k++;if(st.isKakari)cur.kak=true;if(st.hp.hp<=0)cur.out=true;if(!lite&&!(k%3))cur.tr.push([st.accumulatetime.t,st.pos,st.currentSpeed])}
const tEnd=pt+(st.accumulatetime.t-pt)*Math.min(1,(dist-px)/Math.max(.001,st.pos-px));Object.values(open).forEach(h=>h.b=(D.F[h.id]?.[1].every(x=>x[0]==0)?h.a:dist));cur.tr.push([tEnd,dist,st.currentSpeed]);
cur.raw=tEnd;cur.time=tEnd*1.18;cur.hp=Math.max(0,st.hp.hp);cur.max=st.hp.maxHp;cur.spurt=st.isLastSpurt&&st.lastSpurtTransition==-1;cur.top=Math.max(...cur.tr.map(p=>p[2]));runs.push(cur)}
return{runs,miss,ids,ndeb:deb.length,spotT,spotV,spotOn,name:s.uma?s.uma.split(' [')[0]:'Cavala '+(+i+1)}}
/* o gerador do motor degenera com sementes pequenas: espalha os bits antes */
function mix(n){n=(n+0x9e3779b9)|0;n=Math.imul(n^(n>>>16),0x21f0aaad);n=Math.imul(n^(n>>>15),0x735a2d97);return(n^(n>>>15))>>>0}
const posAt=(tr,t)=>{for(let i=1;i<tr.length;i++)if(tr[i][0]>=t){const[a,x]=tr[i-1],[b,y]=tr[i];return x+(y-x)*(t-a)/Math.max(.0001,b-a)}return tr.at(-1)[1]};
function run(){rmsg='';try{const r=D.R[race.name||0],sides=[simulate(0)];if(race.rival)sides.push(simulate(1));
const gaps=sides[1]?sides[0].runs.map((a,n)=>{const b=sides[1].runs[n],d=r[3];return a.raw<=b.raw?(d-posAt(b.tr,a.raw))/2.5:-(d-posAt(a.tr,b.raw))/2.5}):null;
rres={sides,gaps,gain:[],race:race.name||0,sig:sig()};rview=0;hip.t=0}catch(x){rres=null;rmsg='Não foi possível simular: '+x.message}keep();if(rres){hip.sel=null;if(hip.view=='oval')hipRestart();computeOdds(rres)}}
const f=(v,d=2)=>(Math.abs(v)<.5/10**d?0:v).toFixed(d).replace('.',','),avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const CC={};function courseOf(r){if(!(r[1] in CC))try{CC[r[1]]=new UMA.RaceSolverBuilder(1).seed(1).course(r[1]).ground(1).mood(0).season(1).numUmas(9).horse({speed:900,stamina:900,power:900,guts:900,wisdom:900,strategy:'Senkou',distanceAptitude:'A',surfaceAptitude:'A',strategyAptitude:'A'}).useDefaultPacer().build().next().value.course}catch(e){CC[r[1]]=null}return CC[r[1]]}
function speedChart(){const r=D.R[race.name||0],d=r[3],C=courseOf(r);if(!C)return'';const tel=telaEstreita(),W=tel?520:1000,X=p=>p/d*W,H=tel?300:200,same=rres&&rres.race==(race.name||0),sides=same?rres.sides:[];
const band=(y,list,h=22)=>list.map(([a,b,c,t])=>`<rect x="${X(a)}" y="${y}" width="${Math.max(0,X(b)-X(a))}" height="${h}" fill="${c}"/>${X(b)-X(a)>t.length*(tel?8:6.5)?`<text x="${(X(a)+X(b))/2}" y="${y+15}" text-anchor="middle" class="bt">${t}</text>`:''}`).join('');
const Y=v=>H-8-Math.max(0,v-12)/14*(H-16);
let lanes=[],blocks='';sides.forEach((s,i)=>s.runs[rview].act.forEach(h=>{const x=X(h.a),w=Math.max(X(h.b)-x,tel?112:70),bx=Math.min(x,W-w);let l=0;while((lanes[l]||0)>bx)l++;lanes[l]=bx+w+2;const n=sn(h.id);blocks+=`<g><title>${esc(s.name)}: ${esc(n)}, ${Math.round(h.a)} m</title><rect x="${bx}" y="${H-18-l*19}" width="${w}" height="17" rx="3" fill="${SIDE[i]}" opacity=".9"/><text x="${bx+4}" y="${H-6-l*19}" class="st">${esc(n.length>w/6.2?n.slice(0,Math.floor(w/6.2))+'…':n)}</text></g>`}));
sides.forEach((s,i)=>{const h=s.runs[rview].spot;if(!h)return;const x=X(h.a),w=Math.max(X(h.b??d)-x,tel?112:70);let l=0;while((lanes[l]||0)>x)l++;lanes[l]=x+w+2;blocks+=`<g><title>${esc(s.name)}: Spot Struggle, ${Math.round(h.a)} a ${Math.round(h.b??d)} m</title><rect x="${x}" y="${H-18-l*19}" width="${w}" height="17" rx="3" fill="#c2326b"/><text x="${x+4}" y="${H-6-l*19}" class="st">Spot ${i+1}</text></g>`});
const lines=sides.map((s,i)=>`<polyline fill="none" stroke="${SIDE[i]}" stroke-width="2.5" points="${s.runs[rview].tr.slice(1).map(p=>X(p[1]).toFixed(1)+','+Y(p[2]).toFixed(1)).join(' ')}"/>`).join('');
const ph=[[0,d/6,'#35b98a','Início'],[d/6,d*2/3,'#f0e36a','Meio'],[d*2/3,d*5/6,'#e58ab5','Final'],[d*5/6,d,'#cf6aa0','Last spurt']];
const geo=[...C.straights.map(s=>[s.start,s.end,'#bfe0ff','Reta']),...C.corners.map((c,i)=>[c.start,c.start+c.length,i%2?'#ffe0cc':'#ffc8a8','Curva'])];
const sl=C.slopes.map(s=>[s.start,s.start+s.length,s.slope>0?'#e8c77a':'#6fd0c4',s.slope>0?'Subida':'Descida']);
return`<div class="scrollx"><svg viewBox="0 0 ${W} ${H+92}" role="img" aria-label="Percurso, velocidade e ativação das skills">${[16,20,24].map(v=>`<line x1="0" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" class="gl"/><text x="3" y="${Y(v)-3}" class="ax">${v} m/s</text>`).join('')}${lines}${blocks}${band(H,sl)}${band(H+23,geo)}${band(H+46,ph)}${[0,.25,.5,.75,1].map(q=>`<text x="${q*W}" y="${H+84}" text-anchor="${q==0?'start':q==1?'end':'middle'}" class="ax">${Math.round(q*d)} m</text>`).join('')}</svg></div>`}
function results(){if(!rres)return`<p class="hint">Monte a cavala, escolha a corrida e clique em Simular ${NR} corridas. Para comparar, abra a segunda cavala.</p>`;
const{sides,gaps}=rres,tabs=[['cmp',sides[1]?'Comparação':'Resumo'],['skl','Ativação das skills'],['gain','Corpos por skill'],['run','Corrida a corrida']];let h='';
if(rtab=='cmp'){const rows=[['Tempo médio',s=>f(avg(s.runs.map(x=>x.time)),3)+' s'],['Melhor tempo',s=>f(Math.min(...s.runs.map(x=>x.time)),3)+' s'],['Pior tempo',s=>f(Math.max(...s.runs.map(x=>x.time)),3)+' s'],['Velocidade máxima média',s=>f(avg(s.runs.map(x=>x.top)))+' m/s'],['HP restante médio',s=>Math.round(avg(s.runs.map(x=>x.hp)))],['HP zerou antes do fim',s=>s.runs.filter(x=>x.out).length+'/'+NR],['Last spurt completo',s=>s.runs.filter(x=>x.spurt).length+'/'+NR],['Ficou ansiosa (kakari)',s=>s.runs.filter(x=>x.kak).length+'/'+NR],['Spot Struggle',s=>{const h=s.runs.filter(x=>x.spot);return h.length?`${h.length}/${NR} (+${f(s.spotV)} m/s por ${f(s.spotT,1)} s)`:s.spotOn?'não começou':'não se aplica'}],['Skills ativadas por corrida',s=>f(avg(s.runs.map(x=>x.act.length)),1)],...(sides.some(s=>s.ndeb)?[['Debuffs que pegaram por corrida',s=>f(avg(s.runs.map(x=>x.deb.length)),1)],['HP tirado pelos debuffs',s=>Math.round(avg(s.runs.map(x=>x.drain)))]]:[])];
if(gaps){const w=gaps.filter(g=>g>0).length,l=gaps.filter(g=>g<0).length,m=avg(gaps);h+=`<p class="verdict">${Math.abs(m)<.005?'Empate na média':`<b style="color:${SIDE[m>0?0:1]}">${esc(sides[m>0?0:1].name)} (cavala ${m>0?1:2})</b> chega em média <b>${f(Math.abs(m))} corpos</b> à frente`}. Vitórias: cavala 1 ${w}, cavala 2 ${l}${NR-w-l?`, empates ${NR-w-l}`:''}.</p>`}
h+=`<div class="scrollx"><table class="rt"><tr><th></th>${sides.map((s,i)=>`<th style="color:${SIDE[i]}">${i+1}. ${esc(s.name)}</th>`).join('')}</tr>${rows.map(([n,fn])=>`<tr><th>${n}</th>${sides.map(s=>`<td>${fn(s)}</td>`).join('')}</tr>`).join('')}</table></div>${debResult()}`}
if(rtab=='skl')h=sides.map((s,i)=>`<h4 style="color:${SIDE[i]}">${i+1}. ${esc(s.name)}</h4><div class="scrollx"><table class="rt"><tr><th>Skill</th><th>Ativou</th><th>Posição média</th><th>Faixa</th><th>Duração média</th></tr>${s.ids.map(id=>{const hit=s.runs.map(x=>x.act.filter(a=>a.id==id)),n=hit.filter(x=>x.length).length,all=hit.flat();return`<tr><th><button class="lnk" data-open="S.${id}">${esc(sn(id))}</button></th><td><span class="bar_"><i style="width:${n*10}%;background:${SIDE[i]}"></i></span> ${n}/${NR}</td><td>${all.length?Math.round(avg(all.map(a=>a.a)))+' m':'não ativou'}</td><td>${all.length?Math.round(Math.min(...all.map(a=>a.a)))+' a '+Math.round(Math.max(...all.map(a=>a.a)))+' m':''}</td><td>${all.length?Math.round(avg(all.map(a=>a.b-a.a)))+' m':''}</td></tr>`}).join('')}</table></div>${s.miss.length?`<p class="warn">O motor não simula: ${esc(s.miss.map(sn).join(', '))}.</p>`:''}`).join('');
if(rtab=='gain')h=gainView();
if(rtab=='run')h=`<div class="scrollx"><table class="rt"><tr><th>Corrida</th>${sides.map((s,i)=>`<th style="color:${SIDE[i]}">Tempo ${i+1}</th><th style="color:${SIDE[i]}">Ativações ${i+1}</th>`).join('')}${gaps?'<th>Na frente</th>':''}</tr>${Array.from({length:NR},(_,n)=>`<tr><th><button class="lnk" data-rview="${n}">${n+1}</button></th>${sides.map(s=>{const x=s.runs[n];return`<td>${f(x.time,3)} s</td><td class="wrap">${x.act.map(a=>`${esc(sn(a.id))} (${Math.round(a.a)} m)`).join(', ')||'nenhuma'}</td>`}).join('')}${gaps?`<td>${Math.abs(gaps[n])<.005?'empate':`cavala ${gaps[n]>0?1:2}, ${f(Math.abs(gaps[n]))} c.`}</td>`:''}</tr>`).join('')}</table></div>`;
return`<div class="seg">${tabs.map(([k,n])=>`<button data-rtab="${k}" class="${rtab==k?'on':''}">${n}</button>`).join('')}</div>${h}`}
const gapOf=(a,b,d)=>a.raw<=b.raw?(d-posAt(b.tr,a.raw))/2.5:-(d-posAt(a.tr,b.raw))/2.5;
let gsort='len',gbusy=false;
async function computeGain(){if(!rres||gbusy)return;if(rres.sig!=sig())run();const res=rres;gbusy=true;try{const d=D.R[res.race][3];
for(let i=0;i<res.sides.length;i++){const s=sideObj(i),base=[...new Set(res.sides[i].ids)],c=calc(),rows=[],fromPlan=s.uma&&s.uma==plan.uma,baseSim=simulate(i);
const cand=fromPlan?Object.keys(c.H).map(Number).filter(id=>!base.includes(id)&&D.S[id]&&tier(id)<2&&!base.some(b=>famOf(b)==famOf(id)&&tier(b)>tier(id))):[];
const jobs=[...base.map(id=>({id,own:true})),...cand.map(id=>({id,own:false}))];
for(let n=0;n<jobs.length;n++){const{id,own}=jobs[n],p=$('#gprog');if(p)p.textContent=`Calculando cavala ${i+1}: ${n+1} de ${jobs.length}…`;await new Promise(z=>setTimeout(z));if(rres!==res||res.sig!=sig())return;
let without,withS;if(own){const rest=base.filter(x=>x!=id);without=simulate(i,rest);withS=simulate(i,[...rest,id])}else{const white=tier(id)==1?base.filter(x=>famOf(x)==famOf(id)&&tier(x)==0):[],rest=base.filter(x=>!white.includes(x));without=white.length?simulate(i,[...rest,...white]):baseSim;withS=simulate(i,[...rest,id])}
if(withS.miss.includes(id))continue;const g=withS.runs.map((r,k)=>gapOf(r,without.runs[k],d)),uniq=+id===+s.uniq||tier(id)==4,sp=uniq?0:c.H[id]?c.cost(id):D.S[id][1];
rows.push({id,own,mean:avg(g),min:Math.min(...g),max:Math.max(...g),act:withS.runs.filter(r=>r.act.some(a=>a.id==id)).length,sp,per:sp?avg(g)/sp*100:0})}
res.gain[i]=rows}}finally{gbusy=false;keep()}}
function gainView(){const{sides,gain}=rres;const head=`<div class="row"><button class="on" data-rgain="1">${gain.length?'Recalcular':'Calcular'} corpos por skill</button>${gain.length?`<label>Ordenar<select data-gsort="1"><option value="len" ${gsort=='len'?'selected':''}>Mais corpos</option><option value="per" ${gsort=='per'?'selected':''}>Mais corpos por SP</option></select></label>`:''}<span id="gprog" role="status"></span></div><p class="hint">Cada skill é testada nas mesmas ${NR} corridas, com e sem ela. 1 corpo = 2,5 m. Positivo quer dizer que ela faz chegar na frente. Skill de recuperação fica em 0 quando a cavala já termina com HP de sobra.</p>`;
const tb=(rows,i,title)=>{if(!rows.length)return'';const l=[...rows].sort((a,b)=>gsort=='per'?b.per-a.per:b.mean-a.mean),top=Math.max(.01,...l.map(x=>Math.abs(x.mean)));return`<h4 style="color:${SIDE[i]}">${i+1}. ${esc(sides[i].name)}: ${title}</h4><div class="scrollx"><table class="rt"><tr><th>Skill</th><th>Corpos (média)</th><th>Pior / melhor</th><th>Ativou</th><th>SP</th><th>Corpos por 100 SP</th></tr>${l.map(x=>`<tr><th><button class="lnk" data-open="S.${x.id}">${esc(sn(x.id))}</button></th><td><span class="bar_"><i style="width:${Math.abs(x.mean)/top*100}%;background:${x.mean<0?'#c2326b':SIDE[i]}"></i></span> ${f(x.mean)}</td><td>${f(x.min)} / ${f(x.max)}</td><td>${x.act}/${NR}</td><td>${x.sp||'única'}</td><td>${x.sp?f(x.per):'-'}</td></tr>`).join('')}</table></div>`};
return head+gain.map((rows,i)=>tb(rows.filter(x=>x.own),i,'o que cada skill equipada rende')+tb(rows.filter(x=>!x.own),i,'o que renderia comprar (lista da cavala criada)')).join('')}
document.addEventListener('click',e=>{if(e.target.closest('[data-rgain]'))computeGain()});
document.addEventListener('change',e=>{if(e.target.dataset.gsort){gsort=e.target.value;keep()}});
function drawRaceSkills({i}){pop(`<div class="row"><input id="rq" placeholder="Buscar skill" value="${esc(rq)}"></div><div id="rl" class="skg"></div><div id="rp"></div>`,'Adicionar skill à cavala '+(i+1));raceSkillList()}
function raceSkillList(){const m=rq.toLowerCase(),s=sideObj(cur.i),l=Object.keys(D.S).filter(k=>!s.skills.includes(+k)&&(D.S[k][0]+D.S[k][4]+D.S[k][9]+(D.S[k][12]||'')).toLowerCase().includes(m)),t=Math.max(1,Math.ceil(l.length/40));rpg=Math.min(Math.max(rpg,1),t);
$('#rl').innerHTML=l.slice((rpg-1)*40,rpg*40).map(k=>`<button class="sk k${cl(D.S[k])}" data-rpick="${k}" data-tip="${k}">${sic(k)}<span>${esc(sn(k))}</span></button>`).join('')||'<p>Nada encontrado</p>';$('#rp').innerHTML=`<div class="row">${rpg>1?'<button data-rpg="-1">‹ Anterior</button>':''}<span>Página ${rpg} de ${t}</span>${rpg<t?'<button data-rpg="1">Próxima ›</button>':''}</div>`}
document.addEventListener('input',e=>{if(e.target.id=='rq'){rq=e.target.value;rpg=1;raceSkillList()}});
document.addEventListener('change',async e=>{const t=e.target,d=t.dataset;if(d.venue){race.name=D.R.findIndex(x=>x[2]==t.value&&(!rcat||catOf(x)==rcat));if(race.apt)applyApt();keep()}else if(d.wit){race.wit=t.checked;keep()}else if(d.spot){race.spot=t.checked;keep()}else if(d.rimp!=null){try{const j=JSON.parse(await t.files[0].text());if(j.plan)loadPlan(+d.rimp,{...plan,merge:{},up:{},extra:[],skip:{},final:[],finalApt:[],...j.plan});else if(j.race){const i=+d.rimp,o=j.race,tg=i?(race.rival||(race.rival=newRival())):race;for(const k of['uma','stats','strategy','mood','skills','apt','uniq'])if(o[k]!==undefined)tg[k]=o[k];rres=null;keep()}else throw 0}catch(x){rmsg='Arquivo JSON inválido.';keep()}}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-rside],[data-rdel],[data-radd],[data-rpick],[data-rpg],[data-rplan],[data-rcopy],[data-rdrop],[data-rdice],[data-rview],[data-rtab]');if(!b)return;const d=b.dataset;
if(d.rside!=null){rside=+d.rside;if(rside&&!race.rival){race.rival=newRival()}}
else if(d.rdel){const[i,n]=d.rdel.split('.');sideObj(+i).skills.splice(+n,1)}
else if(d.radd!=null){rq='';rpg=1;return go({t:'rsk',i:+d.radd})}
else if(d.rpick){const s=sideObj(cur.i);s.skills.push(+d.rpick);raceSkillList();keep();return}
else if(d.rpg){rpg+=+d.rpg;return raceSkillList()}
else if(d.rplan!=null){if(!plan.uma){rmsg='Você ainda não escolheu a cavala em Faça uma cavala.';return keep()}rmsg='';loadPlan(+d.rplan,plan);if(tab=='sp'){shopFromPlan();keep()}return}
else if(d.rcopy){race.rival={...newRival(),uma:race.uma||''}}
else if(d.rdrop){delete race.rival;rside=0;rres=null}
else if(d.rdice)race.seed=1+Math.floor(Math.random()*1e9);
else if(d.rview!=null){rview=+d.rview;keep();if(hip.view=='oval')hipRestart();return}else if(d.rtab)rtab=d.rtab;
keep()});
/* ===== Hipódromo animado (esquema do percurso, não o mapa real) ===== */
const hip={view:'oval',t:0,play:false,rate:4,raf:0,last:0},HW=1000,HH=440,HCX=500,HCY=220,HS=520,HR=160;
/* cada trecho do percurso vira um pedaço do oval, contado de trás para frente a partir da chegada */
function hipSegs(C){const d=C.distance,cs=[...C.corners].sort((a,b)=>a.start-b.start),n=cs.length,seg=[];if(!n)return[{a:0,b:d,k:'line',s0:0,s1:1,lap:0}];
const last=cs[n-1],fin=Math.max(1,d-(last.start+last.length));let prev=0;
cs.forEach((c,i)=>{const back=n-1-i,q=3-(back%4),lap=-Math.floor(back/4),k=['c1','c2','c3','c4'][q];let a=c.start;const gap=a-prev;
if(gap>1){if(q==0||q==2||i==0){const side=q<2?'home':'back',full=side=='home'?fin/.9:Math.max(gap,fin),f=i==0?Math.min(1,gap/full):1;seg.push({a:prev,b:a,k:side,s0:1-f,s1:1,lap:q==0?lap-1:lap})}else a=prev}
seg.push({a,b:c.start+c.length,k,lap});prev=c.start+c.length});
if(d>prev)seg.push({a:prev,b:d,k:'home',s0:0,s1:.9,lap:0});return seg}
const segAt=(seg,p)=>seg.find(s=>p<=s.b)||seg.at(-1);
/* ponto no oval (sentido anti-horário); off>0 = mais para fora */
function hipXY(C,seg,p,off=0){const s=segAt(seg,p),u=Math.max(0,Math.min(1,(p-s.a)/Math.max(1,s.b-s.a)));let x,y;const r=HR+off;
if(s.k=='line'){x=80+u*840;y=HCY+off}
else if(s.k=='home'){x=HCX-HS/2+HS*(s.s0+(s.s1-s.s0)*u);y=HCY+r}
else if(s.k=='back'){x=HCX+HS/2-HS*(s.s0+(s.s1-s.s0)*u);y=HCY-r}
else{const q=+s.k[1],from=[Math.PI/2,0,-Math.PI/2,-Math.PI][q-1],th=from-u*Math.PI/2,cx=q<3?HCX+HS/2:HCX-HS/2;x=cx+r*Math.cos(th);y=HCY+r*Math.sin(th)}
if(C.turn==1)x=HW-x;return[x,y]}
const hipPath=(C,seg,a,b,off)=>{const n=Math.max(2,Math.ceil((b-a)/12));return'M'+Array.from({length:n+1},(_,i)=>hipXY(C,seg,a+(b-a)*i/n,off).map(v=>v.toFixed(1)).join(' ')).join('L')};
const hipSides=()=>rres&&rres.race==(race.name||0)?rres.sides:[];
const hipEnd=()=>Math.max(0,...hipSides().map(s=>s.runs[rview].raw));
const stateAt=(tr,t)=>{for(let i=1;i<tr.length;i++)if(tr[i][0]>=t){const[a,x]=tr[i-1],[b,y,v]=tr[i];return[x+(y-x)*(t-a)/Math.max(.0001,b-a),v]}return[tr.at(-1)[1],tr.at(-1)[2]]};
function hipFrame(){const C=courseOf(D.R[race.name||0]),seg=hipSegs(C),d=C.distance,sides=hipSides(),st=sides.map(s=>stateAt(s.runs[rview].tr,hip.t)),lead=sides.length?Math.max(...st.map(x=>x[0])):0,gapTo=s=>lead<s.a?s.a-lead:lead>s.b?lead-s.b:0,near={};seg.forEach(s=>{if(!near[s.k]||gapTo(s)<gapTo(near[s.k]))near[s.k]=s});const vis=s=>near[s.k]==s;
let h='';const inLap=(a,b)=>seg.filter(s=>vis(s)&&s.b>a&&s.a<b).map(s=>[Math.max(a,s.a),Math.min(b,s.b)]);
const strip=(a,b,off,col,w,title)=>inLap(a,b).map(([x,y])=>`<path d="${hipPath(C,seg,x,y,off)}" fill="none" stroke="${col}" stroke-width="${w}"><title>${title}</title></path>`).join('');
[[0,d/6,'#35b98a','Início'],[d/6,d*2/3,'#f0e36a','Meio'],[d*2/3,d*5/6,'#e58ab5','Final'],[d*5/6,d,'#c2326b','Last spurt']].forEach(([a,b,c,t])=>h+=strip(a,b,-36,c,9,t));
C.slopes.forEach(s=>h+=strip(s.start,s.start+s.length,36,s.slope>0?'#e8a93a':'#35c6c6',9,s.slope>0?'Subida':'Descida'));
sides.forEach((s,i)=>{const sp=s.runs[rview].spot;if(sp&&st[i][0]>=sp.a)h+=strip(sp.a,Math.min(sp.b??d,st[i][0]),i?13:-13,'#ff4f9a',5,'Spot Struggle')});
const line=(p,cls,t)=>{const[x1,y1]=hipXY(C,seg,p,-32),[x2,y2]=hipXY(C,seg,p,32),[tx,ty]=hipXY(C,seg,p,54);return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}"/><text x="${tx}" y="${ty+4}" text-anchor="middle" class="ax">${t}</text>`};
h+=line(d,'fin','Chegada');if(vis(segAt(seg,0)))h+=line(0,'ini','Largada');
/* zona onde a skill escolhida costuma ativar */
const sel=hip.sel&&hip.sel.split('.').map(Number),od=sel&&rres.odds?.[sel[0]]?.[sel[1]];if(od&&od.pos.length){const W=d/80,bins=[];od.pos.forEach(p=>{const k=Math.min(79,Math.floor(p/W));bins[k]=(bins[k]||0)+1});const top=Math.max(...bins.filter(Boolean));bins.forEach((c,k)=>{if(c)h+=`<path d="${hipPath(C,seg,k*W,(k+1)*W,0)}" fill="none" stroke="#fff" stroke-width="56" opacity="${(.18+.55*c/top).toFixed(2)}"><title>${Math.round(k*W)} a ${Math.round((k+1)*W)} m: ${f(c/od.total*100,0)}%</title></path>`})}
/* ponto numerado em cada ativação (o número é o da lista ao lado) */
sides.forEach((s,i)=>hipList(i).forEach(e=>{if(e.at==null)return;const on=hip.sel==i+'.'+e.id;if(!on&&(timeAt(s.runs[rview].tr,e.at)>hip.t||!vis(segAt(seg,e.at))))return;const[x,y]=hipXY(C,seg,e.at,i?46:-48),[px,py]=hipXY(C,seg,e.at,i?16:-16),R=on?17:11;h+=`<g class="hpin" data-hsel="${i}.${e.id}"><title>${esc(e.name)}, ${Math.round(e.at)} m</title><line x1="${px}" y1="${py}" x2="${x}" y2="${y}" stroke="${SIDE[i]}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${R}" fill="${SIDE[i]}" stroke="#fff" stroke-width="${on?4:1.5}"/><text x="${x}" y="${y+5}" text-anchor="middle" class="num">${e.n}</text></g>`}));
sides.forEach((s,i)=>{const[x,y]=hipXY(C,seg,st[i][0],sides[1]?(i?13:-13):0),x0=find.U.get(sideObj(i)?.uma);h+=`<g><circle cx="${x}" cy="${y}" r="17" fill="#fff" stroke="${SIDE[i]}" stroke-width="4"/>${x0&&temImg('U'+x0[0])?`<image x="${x-15}" y="${y-15}" width="30" height="30" preserveAspectRatio="xMidYMin slice" clip-path="circle(50%)" ${pic('U'+x0[0],'href')}/>`:`<text x="${x}" y="${y+5}" text-anchor="middle" class="num">${i+1}</text>`}</g>`});
/* miolo: tempo, distância, diferença e últimas skills */
const top=C.corners.length?170:70;
if(!sides.length)h+=`<text x="${HCX}" y="${HCY}" text-anchor="middle" class="hbig">${d} m</text><text x="${HCX}" y="${HCY+28}" text-anchor="middle" class="hsm" style="fill:#fff">Simule para ver a corrida</text>`;
else{h+=`<text x="${HCX}" y="${top}" text-anchor="middle" class="hbig">${f(hip.t*1.18,1)} s · faltam ${Math.max(0,Math.round(d-lead))} m</text>`;
if(sides[1]){const g=(st[0][0]-st[1][0])/2.5;h+=`<text x="${HCX}" y="${top+36}" text-anchor="middle" class="hmid" style="fill:${SIDE[g>=0?0:1]}">${Math.abs(g)<.05?'lado a lado':`${esc(sides[g>0?0:1].name)} à frente por ${f(Math.abs(g),1)} corpos`}</text>`}
sides.forEach((s,i)=>h+=`<text x="${HCX}" y="${top+72+i*26}" text-anchor="middle" class="hsm" style="fill:${SIDE[i]}">${i+1}. ${esc(s.name)}: ${f(st[i][1])} m/s</text>`)}
return h}
const timeAt=(tr,p)=>{for(let i=1;i<tr.length;i++)if(tr[i][1]>=p){const[a,x]=tr[i-1],[b,y]=tr[i];return a+(b-a)*(p-x)/Math.max(.0001,y-x)}return tr.at(-1)[0]};
function hipChart(){const r=D.R[race.name||0],C=courseOf(r);if(!C)return'';const seg=hipSegs(C),sides=hipSides(),end=hipEnd();hip.t=Math.min(hip.t,end);
const dirt=r[4]!=1,whole=[...new Set(seg.map(s=>s.lap))].map(l=>seg.filter(s=>s.lap==l).map(s=>hipPath(C,seg,s.a,s.b,0)).join('')).join('');
const base=C.corners.length?`<rect x="${HCX-HS/2-HR}" y="${HCY-HR}" width="${HS+2*HR}" height="${2*HR}" rx="${HR}" fill="none" stroke="${dirt?'#9a6b42':'#3f8f3a'}" stroke-width="64"/><rect x="${HCX-HS/2-HR}" y="${HCY-HR}" width="${HS+2*HR}" height="${2*HR}" rx="${HR}" fill="none" stroke="#fff6" stroke-width="1" stroke-dasharray="6 8"/>`:`<path d="${whole}" stroke="${dirt?'#9a6b42':'#3f8f3a'}" stroke-width="64" fill="none"/>`;
const turn=C.corners.length?(C.turn==1?'Sentido horário (direita)':'Sentido anti-horário (esquerda)'):'Pista reta',laps=seg.length>new Set(seg.map(s=>s.k)).size;
return`<div class="hipwrap"><div class="hipmain"><div class="scrollx"><svg class="hip" viewBox="0 0 ${HW} ${HH}" role="img" aria-label="Hipódromo com a posição das cavalas">${base}<g id="hdyn">${hipFrame()}</g></svg></div>
${sides.length?`<div class="row hctl"><button data-hplay="1" class="on" id="hplay">${hip.play?'❚❚ Pausar':hip.t>=end?'↻ Repetir':'▶ Correr'}</button><input type="range" id="hrange" min="0" max="${end.toFixed(2)}" step="0.1" value="${hip.t.toFixed(1)}" aria-label="Momento da corrida"><label>Velocidade<select data-hrate="1">${[1,2,4,8,16].map(v=>`<option ${v==hip.rate?'selected':''} value="${v}">${v}x</option>`).join('')}</select></label></div>`:''}${sides.length?`</div><aside id="hside" aria-label="Skills desta corrida">${hipPanel()}</aside>`:'</div>'}</div>
<p class="hint legend">${esc(VEN[r[2]]||r[2])} · ${r[3]} m · ${turn}${laps?' · o percurso repete trechos: cada lado mostra a passagem atual':''}. Borda de dentro: <b style="color:#35b98a">início</b>, <b style="color:#d9c93a">meio</b>, <b style="color:#e58ab5">final</b>, <b style="color:#e0508a">last spurt</b>. Borda de fora: <b style="color:#e8a93a">subida</b> e <b style="color:#35c6c6">descida</b>. Desenho em esquema, não é o mapa real.</p>`}
const racePick=()=>{const s=hipSides();return s.length?`<div class="row racepick"><span>Ver corrida</span>${Array.from({length:NR},(_,n)=>`<button data-rview="${n}" class="${n==rview?'on':''}">${n+1}</button>`).join('')}${s.map((x,i)=>`<em style="color:${SIDE[i]}">■ ${i+1}. ${esc(x.name)}</em>`).join('')}</div>`:''};
function chart(){return`<div class="chartbox"><div class="row viewpick">${[['oval','Hipódromo'],['speed','Velocidade']].map(([k,n])=>`<button data-hview="${k}" class="${hip.view==k?'on':''}">${n}</button>`).join('')}</div>${racePick()}${hip.view=='oval'?hipChart():speedChart()}</div>`}
function hipStop(){hip.play=false;cancelAnimationFrame(hip.raf)}
function hipPlay(){cancelAnimationFrame(hip.raf);hip.play=true;hip.last=0;const step=now=>{const g=$('#hdyn');if(!g||!hip.play||!$('#hrange'))return hipStop();const end=hipEnd();hip.t=Math.min(end,hip.t+(hip.last?Math.min(.1,(now-hip.last)/1000):0)*hip.rate/1.18);hip.last=now;g.innerHTML=hipFrame();hipDim();$('#hrange').value=hip.t;if(hip.t>=end){hip.play=false;$('#hplay').textContent='↻ Repetir';return}$('#hplay').textContent='❚❚ Pausar';hip.raf=requestAnimationFrame(step)};hip.raf=requestAnimationFrame(step)}
const hipRestart=()=>{hipStop();hip.t=0;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)hipPlay()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-hview],[data-hplay]');if(!b)return;if(b.dataset.hview){hip.view=b.dataset.hview;hipStop();keep();if(hip.view=='oval'&&hipSides().length)hipPlay()}else if(hip.play){hipStop();b.textContent='▶ Correr'}else{if(hip.t>=hipEnd())hip.t=0;hipPlay()}});
document.addEventListener('input',e=>{if(e.target.id!='hrange')return;hipStop();hip.t=+e.target.value;$('#hdyn').innerHTML=hipFrame();hipDim();$('#hplay').textContent='▶ Correr'});
document.addEventListener('change',e=>{if(e.target.dataset.hrate)hip.rate=+e.target.value});
/* ===== Barra lateral: onde cada skill ativou e com que chance ===== */
const ODDS=200;
function computeOdds(res){setTimeout(()=>{if(rres!==res||res.sig!=sig())return;try{res.odds=res.sides.map((s,i)=>{const big=simulate(i,null,ODDS),o={};big.ids.forEach(id=>{const pos=big.runs.map(r=>r.act.find(a=>a.id==id)?.a).filter(v=>v!=null);o[id]={pos,total:ODDS}});(res.big||(res.big=[]))[i]=big.runs.map(debLite);if(big.ndeb)(res.sem||(res.sem=[]))[i]=simulate(i,null,ODDS,true).runs.map(debLite);return o});const g=$('#debres');if(g)g.innerHTML=debResultIn()}catch(e){res.odds=null;res.oddsFail=true}hipRefresh()},60)}
function hipRefresh(){const a=$('#hside');if(!a)return;const y=a.scrollTop;a.innerHTML=hipPanel();a.scrollTop=y;const g=$('#hdyn');if(g)g.innerHTML=hipFrame();hipDim()}
/* nome do trecho do percurso onde fica a posição p */
function hipPlace(C,seg,p){const d=C.distance;if(!C.corners.length)return p<d/6?'Início':p<d*2/3?'Meio':p<d*5/6?'Trecho final':'Last spurt';const s=segAt(seg,p),same=seg.filter(x=>x.k==s.k&&(x.k!='home'||(x.b>=d)==(s.b>=d))),pass=same.length>1?` (${same.indexOf(s)+1}ª vez)`:'';return(s.k[0]=='c'?'Curva '+s.k[1]:s.k=='back'?'Reta oposta':s.b>=d?'Reta final':s.a==0?'Reta da largada':'Reta principal')+pass}
function hipList(i){const s=hipSides()[i];if(!s)return[];const run=s.runs[rview],l=s.ids.map(id=>({id,name:sn(id),at:run.act.find(a=>a.id==id)?.a??null}));l.sort((a,b)=>(a.at??1e9)-(b.at??1e9)||a.name.localeCompare(b.name));l.forEach((e,n)=>e.n=n+1);return l}
const POSDEP=/order|blocked|overtake|near|behind|infront|bashin|compete|visible|surround|change_order|move_lane/;
function hipPanel(){const C=courseOf(D.R[race.name||0]),seg=hipSegs(C),sides=hipSides();let h=`<p class="hint">Corrida ${rview+1}. Chance calculada em ${ODDS} corridas. Toque numa skill para ver na pista onde ela pode ativar.</p>`;
sides.forEach((s,i)=>{const run=s.runs[rview];h+=`<h4 style="color:${SIDE[i]}">${i+1}. ${esc(s.name)}</h4>`;
if(run.spot)h+=`<div class="hsk spot"><b class="hn" style="background:#c2326b">S</b><span><strong>Spot Struggle</strong><small>${Math.round(run.spot.a)} a ${Math.round(run.spot.b??C.distance)} m</small></span></div>`;
if(!s.ids.length)h+=`<p class="hint">Nenhuma skill equipada.</p>`;
hipList(i).forEach(e=>{const od=rres.odds?.[i]?.[e.id],key=i+'.'+e.id,on=hip.sel==key,dep=(D.F[e.id]?.[1]||[]).some(x=>POSDEP.test((x[1]||'')+'&'+(x[2]||''))),wit=race.wit&&D.F[e.id]?.[0],pc=od?od.pos.length/od.total*100:null,sure=pc==100;
const chip=od?`<em class="chip ${sure?'ok':pc>=50?'mid':'low'}">${sure?(dep?'100% no simulador':'Garantida'):pc>0&&pc<1?'menos de 1%':Math.round(pc)+'% de chance'}</em>`:`<em class="chip">${rres.oddsFail?'sem cálculo':'calculando…'}</em>`;
let where=e.at==null?'não ativou nesta corrida':`aos ${Math.round(e.at)} m · ${hipPlace(C,seg,e.at)}`,more='';
if(od){const by={};od.pos.forEach(p=>{const k=hipPlace(C,seg,p);by[k]=by[k]||{n:0,a:p,b:p};const z=by[k];z.n++;z.a=Math.min(z.a,p);z.b=Math.max(z.b,p)});
if(e.at!=null){const z=by[hipPlace(C,seg,e.at)];if(z&&z.n<od.pos.length)where+=`<br>${Math.max(1,Math.round(z.n/od.total*100))}% de chance neste trecho`}
if(on){const rows=Object.entries(by).sort((a,b)=>a[1].a-b[1].a);more=`<div class="hmore">${rows.map(([k,z])=>`<div><span>${k}<small>${Math.round(z.a)}${z.b-z.a>5?' a '+Math.round(z.b):''} m</small></span><i><u style="width:${z.n/od.total*100}%;background:${SIDE[i]}"></u></i><b>${Math.round(z.n/od.total*100)}%</b></div>`).join('')||'<p>Não ativou em nenhuma das corridas.</p>'}${wit?`<p>Passa antes pelo teste de Wit: ${Math.round(Math.max(20,100-9000/sideObj(i).stats[4]))}% com ${sideObj(i).stats[4]} de Wit.</p>`:''}${dep?'<p>Depende da posição ou das rivais: o simulador supõe ou sorteia essa parte, então na corrida real a chance tende a ser menor.</p>':''}<button class="lnk" data-open="S.${e.id}">Ver o que a skill faz</button></div>`}}
h+=`<div class="hsk${on?' on':''}" data-at="${e.at==null?'':timeAt(run.tr,e.at).toFixed(2)}"><button data-hsel="${key}" aria-expanded="${on}"><b class="hn" style="background:${e.at==null?'#667':SIDE[i]}">${e.n}</b>${sic(e.id)}<span><strong>${esc(e.name)}${dep?' *':''}</strong><small>${where}</small></span>${chip}</button>${more}</div>`})});
if(sides.some(s=>s.ids.some(id=>(D.F[id]?.[1]||[]).some(x=>POSDEP.test((x[1]||'')+'&'+(x[2]||''))))))h+=`<p class="hint">* depende da posição ou das outras corredoras.</p>`;
return h}
/* apaga na lista o que ainda não aconteceu na animação */
function hipDim(){document.querySelectorAll('#hside .hsk[data-at]').forEach(x=>x.classList.toggle('wait',x.dataset.at!==''&&+x.dataset.at>hip.t))}
document.addEventListener('click',e=>{const b=e.target.closest('[data-hsel]');if(!b)return;hip.sel=hip.sel==b.dataset.hsel?null:b.dataset.hsel;hipRefresh();hipDim()});
/* ===== Adicionar dados: cavalas, support cards e skills criados pelo dono ===== */
/*SEED*/
const EX={items:{},db:null,owner:false,local:true,status:'Carregando seus dados…',kind:'U',f:null,msg:'',err:false,del:''},exKey='dreamUmaExtras';
const SKX=globalThis.SKX={},added={U:[],C:[],S:[],icon:[]};
/* o simulador usa as mesmas fórmulas mostradas na tela (D.F), no lugar das que vêm dentro do motor */
for(const i in D.F){const f=D.F[i];if(D.S[i]&&f[1].every(a=>a[2]))SKX[i]={alternatives:f[1].map(a=>({baseDuration:a[0],condition:a[2],precondition:a[1]||'',effects:a[3].map(([type,modifier,target])=>({type,modifier,target}))})),rarity:D.S[i][2],wisdomCheck:f[0]?1:0}}
const FX_T=[[27,'Velocidade alvo (m/s)',1e4],[22,'Velocidade atual (m/s)',1e4],[31,'Aceleração (m/s²)',1e4],[9,'Recuperação de HP (%)',100],[1,'Speed (+pontos)',1e4],[2,'Stamina (+pontos)',1e4],[3,'Power (+pontos)',1e4],[4,'Guts (+pontos)',1e4],[5,'Wit (+pontos)',1e4]];
const CONDS=[['all_corner_random==1','Ponto aleatório de uma curva'],['straight_random==1','Ponto aleatório de uma reta'],['is_finalcorner==1&corner!=0','Na curva final'],['is_last_straight==1','Na reta final'],['phase==1','No começo do meio da corrida'],['phase_random==1','Ponto aleatório do meio'],['phase_random==2','Ponto aleatório da fase final'],['is_lastspurt==1','No last spurt'],['distance_rate>=50','Na metade da prova'],['always==1','Na largada'],['*','Outra (escrever a condição)']];
const FXKEYS=Object.keys(BN).filter(k=>D.C.some(c=>c[9][k]));
const chId=n=>{const u=D.U.find(x=>x[1]==n&&!added.U.includes(x[0]));return u?Math.floor(u[0]/100):0};
const byName=n=>{n=String(n).trim().toLowerCase();const id=Object.keys(D.S).find(i=>D.S[i][0].toLowerCase()==n);return id?+id:0};
function unapply(){added.U.forEach(id=>{const i=D.U.findIndex(x=>x[0]==id);if(i>=0){find.U.delete(un(D.U[i]));D.U.splice(i,1)}delete T['U'+id];delete D.EV['U'+id]});
added.C.forEach(id=>{const i=D.C.findIndex(x=>x[0]==id);if(i>=0){find.C.delete(`${D.C[i][1]} #${id}`);D.C.splice(i,1)}delete T['C'+id];delete D.EV['C'+id]});
added.S.forEach(id=>{if(D.S[id])find.S.delete(`${D.S[id][0]} #${id}`);delete D.S[id];delete D.F[id];delete SKX[id]});added.icon.forEach(k=>delete T[k]);for(const k in added)added[k].length=0}
const evList=t=>String(t||'').split('\n').map(l=>l.split('|').map(x=>x.trim()).filter(Boolean)).filter(l=>l.length).map(([n,...o])=>[n,'Evento',(o.length?o:['sem detalhes']).map((r,i)=>[String(i+1),[r]])]);
function apply(){unapply();const all=Object.values(EX.items);
all.filter(x=>x.kind=='S').forEach(({id,v,img})=>{const cond=v.cond=='*'?v.custom:v.cond,eff=v.fx.filter(e=>+e.v).map(e=>[+e.t,Math.round(+e.v*FX_T.find(x=>x[0]==e.t)[2]),1]),dur=eff.every(e=>e[0]<6)?-1:Math.round(+v.dur*1e4);
const tags=[...new Set(eff.map(([t,m])=>m<0?'Debuff':t<6?'Passiva':t==9?'Recuperação':t==31?'Aceleração':'Velocidade'))],icon=img?'x'+id:(D.S[byName(v.icon)]?.[11]||'');if(img){T['S'+icon]=img;added.icon.push('S'+icon)}
D.S[id]=[v.name,+v.sp||0,+v.rar,!!v.global,v.jp||'',[],[],[],0,v.desc||'',tags,icon];added.S.push(id);find.S.set(`${v.name} #${id}`,id);
D.F[id]=[+!!v.wit,[[dur,v.pre||'',cond,eff,0]]];SKX[id]={alternatives:[{baseDuration:dur,condition:cond,precondition:v.pre||'',effects:eff.map(([type,modifier,target])=>({type,modifier,target}))}],rarity:Math.min(+v.rar,3),wisdomCheck:+!!v.wit}});
all.filter(x=>x.kind=='U').forEach(({id,v,img})=>{const st={};[3,4,5].forEach(n=>{if(n>=+v.star){const a=v.stats[n].map(Number);st[n]=a.some(Boolean)?a:v.stats[v.star].map(Number)}});if(+v.star<3)st[v.star]=v.stats[v.star].map(Number);
const inn=v.innate.filter(i=>D.S[i]),pot=v.potential.filter(i=>D.S[i]),uq=D.S[byName(v.unique)],row=[id,v.name,v.title,!!v.global,st[5]||st[v.star],v.growth.map(Number),[v.apt.slice(0,2),v.apt.slice(2,6),v.apt.slice(6)],[...new Set([...inn,...pot])],v.jp||'',st[v.star],uq?uq[0]:'',inn,pot,[],String(v.goals||'').split('\n').filter(x=>x.trim()),st];
D.U.push(row);added.U.push(id);find.U.set(un(row),row);if(img)T['U'+id]=img;const ev=evList(v.events);if(ev.length)D.EV['U'+id]=ev});
all.filter(x=>x.kind=='C').forEach(({id,v,img})=>{const base=CAP[v.rar],fxo={};v.fx.forEach(e=>{const o={};let last=0;e.v.forEach((n,i)=>{last=n===''?last:+n;o['lv'+(base+5*i)]=last});o.lv1=o.lv1??0;fxo[e.k]=o});
const name=`${v.name}${v.title?` [${v.title}]`:''} ${v.rar}`,row=[id,name,v.rar,v.type,!!v.global,v.hints.filter(i=>D.S[i]),0,[0,0,0,0,0],v.events_.filter(i=>D.S[i]),fxo,v.jp||'',null];
D.C.push(row);added.C.push(id);find.C.set(`${name} #${id}`,row);if(img)T['C'+id]=img;const ev=evList(v.events);if(ev.length)D.EV['C'+id]=ev});
for(const k in CC)delete CC[k]}
/* ---- guardar ---- */
const lsGet=()=>{try{return JSON.parse(localStorage.getItem(exKey))||{}}catch(e){return{}}};
const lsPut=()=>{try{localStorage.setItem(exKey,JSON.stringify(EX.items));return true}catch(e){return false}};
function refresh(){apply();rres=null;keep()}
async function exStart(){EX.items={...(typeof SEED!='undefined'?SEED:{}),...lsGet()};
if(!window.claude){/* no site público a aba de adicionar dados não aparece; fica só no arquivo aberto do próprio computador */EX.owner=typeof location=='undefined'||location.protocol=='file:'||['localhost','127.0.0.1'].includes(location.hostname);EX.status='Os dados ficam salvos neste navegador. Baixe uma cópia de vez em quando.';return refresh()}
EX.owner=false;EX.status='';
try{const[u,db]=await Promise.all([claude.use('user'),claude.use('db')]);EX.owner=!!(await u?.isOwner());
if(db){EX.db=db;EX.local=false;db.collection('extras').onSnapshot(s=>{const o={...(typeof SEED!='undefined'?SEED:{})};s.docs.forEach(d=>{try{o[d.id]=JSON.parse(d.data().json)}catch(e){}});EX.items=o;EX.status='Salvo na sua conta: aparece em qualquer aparelho que abrir esta página.';refresh()},()=>{EX.status='Não consegui ler os dados salvos. Recarregue a página.';keep()})}
else{EX.owner=EX.owner||!u;EX.status='Salvamento na conta indisponível aqui: os dados ficam só neste navegador.';refresh()}}catch(e){EX.status='Não consegui carregar os dados salvos.';keep()}}
async function exWrite(key,item){if(item)EX.items[key]=item;else delete EX.items[key];if(EX.db){const ref=EX.db.doc('extras/'+key);await(item?ref.set({json:JSON.stringify(item)}):ref.delete())}else if(!lsPut())throw new Error('o navegador não deixou salvar')}
/* ---- formulário ---- */
const blank=k=>k=='U'?{name:'',title:'',jp:'',global:false,star:3,stats:{3:['','','','',''],4:['','','','',''],5:['','','','','']},growth:[0,0,0,0,0],apt:['A','G','C','C','A','A','C','C','C','C'],unique:'',innate:[],potential:[],goals:'',events:''}:k=='C'?{name:'',title:'',jp:'',global:false,rar:'SSR',type:'speed',hints:[],events_:[],fx:[{k:'friendship_bonus',v:['','','','','']}],events:''}:{name:'',jp:'',global:false,desc:'',rar:'1',sp:160,icon:'',wit:true,cond:'all_corner_random==1',custom:'',pre:'',dur:2.4,fx:[{t:27,v:0.15}]};
const cur_f=()=>EX.f||(EX.f={id:null,img:'',v:blank(EX.kind),copy:''});
const getP=p=>p.split('.').reduce((o,k)=>o[k],cur_f().v),setP=(p,x)=>{const a=p.split('.'),k=a.pop();a.reduce((o,y)=>o[y],cur_f().v)[k]=x};
const fi=(p,label,attr='')=>`<label>${label}<input data-a="${p}" value="${esc(String(getP(p)))}" ${attr}></label>`;
const fs=(p,label,o)=>`<label>${label}<select data-a="${p}">${o.map(([k,n])=>`<option value="${k}" ${k==getP(p)?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`;
const fc=(p,label)=>`<label class="ck"><input type="checkbox" data-a="${p}" ${getP(p)?'checked':''}>${label}</label>`;
const skillsField=(p,label)=>`<div class="fgroup"><label>${label}<input list="exS" data-addsk="${p}" placeholder="Digite o nome e escolha"></label><div class="row">${getP(p).map((id,i)=>`<button type="button" data-rmsk="${p}.${i}">${esc(sn(id))} ✕</button>`).join('')}</div></div>`;
function formU(){const v=cur_f().v;return`<div class="row">${fi('name','Nome da personagem','list="exN" required')}${fi('title','Título da roupa','required')}${fi('jp','Nome em japonês (opcional)')}${fc('global','Está no Global')}</div>
<h4>Status iniciais</h4><div class="row">${fs('star','Estrela base',[[1,'1★'],[2,'2★'],[3,'3★']])}</div>${[...new Set([+v.star,3,4,5])].filter(n=>n>=+v.star).map(n=>{if(!v.stats[n])v.stats[n]=['','','','',''];return`<div class="fnum"><b>${n}★</b>${ST.map((s,i)=>fi(`stats.${n}.${i}`,s,'type="number" min="0" max="1200"')).join('')}</div>`}).join('')}<p class="hint">Linhas 4★ e 5★ em branco repetem a estrela base.</p>
<h4>Bônus de treino (%)</h4><div class="fnum">${ST.map((s,i)=>fi('growth.'+i,s,'type="number" min="0" max="30"')).join('')}</div>
<h4>Aptidões</h4><div class="row">${['Turf','Dirt','Sprint','Mile','Medium','Long','Front','Pace','Late','End'].map((n,i)=>fs('apt.'+i,n,[...'SABCDEFG'].map(x=>[x,x]))).join('')}</div>
<h4>Skills</h4>${fi('unique','Skill única (nome)','list="exS"')}<p class="hint">Se a única ainda não existe, cadastre primeiro na aba Skill.</p>${skillsField('innate','Inatas')}${skillsField('potential','Potencial (despertar)')}
<label class="wide">Objetivos da carreira (um por linha)<textarea data-a="goals" rows="3">${esc(v.goals)}</textarea></label>`}
function formC(){const v=cur_f().v,base=CAP[v.rar];return`<div class="row">${fi('name','Nome da personagem','list="exN" required')}${fi('title','Título do card')}${fi('jp','Nome em japonês (opcional)')}</div><div class="row">${fs('rar','Raridade',[['SSR','SSR'],['SR','SR'],['R','R']])}${fs('type','Tipo',[...new Set(D.C.map(c=>c[3]))].map(k=>[k,LB[k]||k]))}${fc('global','Está no Global')}</div>
<h4>Efeitos por limit break</h4><div class="scrollx"><table class="rt fxt"><tr><th>Efeito</th>${[0,1,2,3,4].map(i=>`<th>${i}◆ Lv ${base+5*i}</th>`).join('')}<th></th></tr>${v.fx.map((e,n)=>`<tr><th><select data-a="fx.${n}.k" aria-label="Efeito">${FXKEYS.map(k=>`<option value="${k}" ${k==e.k?'selected':''}>${esc(BN[k])}</option>`).join('')}</select></th>${[0,1,2,3,4].map(i=>`<td><input type="number" data-a="fx.${n}.v.${i}" value="${esc(String(e.v[i]))}" aria-label="${BN[e.k]} no Lv ${base+5*i}"></td>`).join('')}<td><button type="button" data-fxdel="${n}" aria-label="Remover efeito">✕</button></td></tr>`).join('')}</table></div><button type="button" data-fxadd="1">+ Adicionar efeito</button><p class="hint">Coluna em branco repete o valor anterior.</p>
<h4>Skills</h4>${skillsField('hints','Dicas que o card ensina')}${skillsField('events_','Skills ganhas em eventos')}`}
function formS(){const v=cur_f().v;return`<div class="row">${fi('name','Nome da skill','required')}${fi('jp','Nome em japonês (opcional)')}${fc('global','Está no Global')}</div><label class="wide">Descrição<textarea data-a="desc" rows="2">${esc(v.desc)}</textarea></label>
<div class="row">${fs('rar','Raridade',[['1','Branca'],['2','Dourada'],['3','Única']])}${fi('sp','Custo em SP','type="number" min="0"')}${fi('icon','Usar o ícone da skill','list="exS"')}</div>
<h4>Como age na corrida</h4><div class="row">${fs('cond','Quando ativa',CONDS)}${fi('dur','Duração base (s)','type="number" step="0.1" min="0"')}${fc('wit','Precisa passar no teste de Wit')}</div>${v.cond=='*'?`<div class="row">${fi('custom','Condição (formato do jogo)','placeholder="phase==1&corner!=0" size="34"')}${fi('pre','Pré-condição (opcional)')}</div>`:''}
${v.fx.map((e,n)=>`<div class="row">${fs(`fx.${n}.t`,'Efeito',FX_T.map(x=>[x[0],x[1]]))}${fi(`fx.${n}.v`,'Valor','type="number" step="0.01"')}${v.fx.length>1?`<button type="button" data-fxdel="${n}" aria-label="Remover efeito">✕</button>`:''}</div>`).join('')}<button type="button" data-fxadd="1">+ Adicionar efeito</button><p class="hint">Ex.: velocidade 0,15 · aceleração 0,2 · recuperação 1,5 (%). Status passivo vale a prova toda.</p>`}
function addView(){if(!EX.owner)return'<p class="hint">Só o dono desta página pode adicionar dados.</p>';const k=EX.kind,x=cur_f(),v=x.v,label={U:'cavala',C:'support card',S:'skill'}[k];
const list=Object.entries(EX.items).filter(([,i])=>i.kind==k),names=k=='U'?D.U.map(un):k=='C'?D.C.map(c=>`${c[1]} #${c[0]}`):[];
return`<div class="add"><p class="hint">${esc(EX.status)}</p><div class="seg">${[['U','Cavala'],['C','Support card'],['S','Skill']].map(([a,n])=>`<button data-ak="${a}" class="${a==k?'on':''}">${n}</button>`).join('')}</div>
<div class="addgrid"><form id="exf" autocomplete="off"><h3>${x.id?'Editar':'Nova'} ${label}</h3>
${names.length&&!x.id?`<label class="wide">Começar copiando (opcional)<input list="exC" data-copy="1" placeholder="Escolha um existente para preencher os campos"></label>`:''}
<div class="row"><div class="exph">${x.img?`<img alt="Foto escolhida" src="data:image/webp;base64,${x.img}">`:'<span>sem foto</span>'}</div><label>${k=='S'?'Ícone próprio (opcional)':'Foto'}<input type="file" accept="image/*" data-exfile="1"></label>${x.img?'<button type="button" data-noimg="1">Tirar foto</button>':''}</div>
${k=='U'?formU():k=='C'?formC():formS()}
${k!='S'?`<label class="wide">Eventos (um por linha: Nome | opção 1 | opção 2)<textarea data-a="events" rows="3">${esc(v.events)}</textarea></label>`:''}
<div class="row"><button type="submit" class="on">Salvar ${label}</button><button type="button" data-exnew="1">Limpar</button></div>${EX.msg?`<p class="${EX.err?'warn':'ok'}" role="status">${esc(EX.msg)}</p>`:''}</form>
<aside><h3>Meus itens (${list.length})</h3>${list.map(([key,i])=>`<div class="myit">${i.img?`<img alt="" src="data:image/webp;base64,${i.img}">`:'<span class="ph">–</span>'}<span><b>${esc(i.v.name)}</b><small>${esc(i.v.title||i.v.rar&&i.kind=='C'&&i.v.rar||'')}</small></span><button data-exedit="${key}">Editar</button><button data-exdel="${key}">${EX.del==key?'Confirmar':'Excluir'}</button></div>`).join('')||'<p class="hint">Nada cadastrado ainda. O que você salvar aparece na Biblioteca, em Faça uma cavala e na Corrida.</p>'}
<h4>Cópia dos dados</h4><button data-exsave="1">Baixar meus-dados.json</button><label>Importar arquivo<input type="file" accept=".json,application/json" data-eximp="1"></label></aside></div>
<datalist id="exS">${Object.values(D.S).map(s=>`<option value="${esc(s[0])}">`).join('')}</datalist><datalist id="exN">${[...new Set(D.U.map(u=>u[1]).concat(D.C.map(cname)))].sort().map(n=>`<option value="${esc(n)}">`).join('')}</datalist><datalist id="exC">${names.map(n=>`<option value="${esc(n)}">`).join('')}</datalist></div>`}
function copyFrom(label){const x=cur_f(),row=find[EX.kind]?.get(label);if(!row)return;const id=row[0],v=x.v;
if(EX.kind=='U'){const st={3:['','','','',''],4:['','','','',''],5:['','','','','']};for(const n in row[15])st[n]=[...row[15][n]];Object.assign(v,{name:row[1],title:'',jp:row[8],global:row[3],star:baseStar(row),stats:st,growth:[...row[5]],apt:row[6].flat(),unique:row[10],innate:[...row[11]],potential:[...row[12]],goals:row[14].join('\n')})}
else{const b=CAP[row[2]];Object.assign(v,{name:cname(row),title:'',jp:row[10],global:row[4],rar:row[2],type:row[3],hints:[...row[5]],events_:[...row[8]],fx:Object.entries(row[9]).map(([k,o])=>({k,v:[0,1,2,3,4].map(i=>o['lv'+(b+5*i)]??'')})).filter(e=>FXKEYS.includes(e.k))})}
x.img=T[EX.kind+id]||''}
function newId(k,v){if(k=='S'){let i=9500001;while(D.S[i])i+=10;return i}if(k=='C'){let i=90001;while(D.C.some(c=>c[0]==i))i++;return i}
let ch=chId(v.name)||Math.floor((D.U.find(u=>u[1]==v.name)?.[0]||0)/100);if(!ch){ch=9000;while(D.U.some(u=>Math.floor(u[0]/100)==ch))ch++}let i=ch*100+51;while(D.U.some(u=>u[0]==i))i++;return i}
function invalid(k,x){const v=x.v;if(!v.name.trim())return'Preencha o nome.';
if(k=='U'){if(!v.title.trim())return'Preencha o título da roupa.';if(!v.stats[v.star].every(n=>+n>0))return`Preencha os cinco status de ${v.star}★.`;if(D.U.some(u=>un(u)==`${v.name} [${v.title}]`&&u[0]!=x.id))return'Já existe uma cavala com esse nome e título.';if(v.unique&&!byName(v.unique))return'Não achei a skill única. Cadastre-a na aba Skill ou escolha uma da lista.'}
if(k=='C'&&!v.fx.some(e=>e.v.some(n=>n!=='')))return'Preencha pelo menos um efeito.';
if(k=='S'){if(!v.fx.some(e=>+e.v))return'Preencha o valor de pelo menos um efeito.';if(byName(v.name)&&byName(v.name)!=x.id)return'Já existe uma skill com esse nome.';if(v.cond=='*'&&!v.custom.trim())return'Escreva a condição.';if(v.icon&&!byName(v.icon))return'Escolha o ícone a partir de uma skill da lista.'}return''}
/* a skill nova precisa ser aceita pelo motor de corrida */
function engineRejects(id){try{new UMA.RaceSolverBuilder(1).seed(1).course(D.R[0][1]).ground(1).mood(0).season(1).numUmas(9).horse({speed:900,stamina:900,power:900,guts:900,wisdom:900,strategy:'Senkou',distanceAptitude:'A',surfaceAptitude:'A',strategyAptitude:'A'}).useDefaultPacer().addSkill(''+id).build().next();return''}catch(e){return e.message}}
async function exSubmit(){const k=EX.kind,x=cur_f(),bad=invalid(k,x);EX.err=true;if(bad){EX.msg=bad;return keep()}
const isNew=!x.id,id=x.id||newId(k,x.v),key=k+id,prev=EX.items[key],item={kind:k,id,img:x.img,v:JSON.parse(JSON.stringify(x.v))};
EX.items[key]=item;apply();if(k=='S'){const why=engineRejects(id);if(why){if(prev)EX.items[key]=prev;else delete EX.items[key];apply();EX.msg='O simulador não reconhece essa condição. Confira os nomes e valores no formato do jogo.';return keep()}}
try{await exWrite(key,item);EX.err=false;EX.msg=`${x.v.name} ${isNew?'adicionada':'atualizada'}. Já está disponível no site.`;EX.f=null}catch(e){if(prev)EX.items[key]=prev;else delete EX.items[key];EX.msg='Não foi possível salvar: '+(e.message||e.code)}refresh()}
const shrink=(file,w,h)=>new Promise((ok,no)=>{const im=new Image,u=URL.createObjectURL(file);im.onload=()=>{const s=Math.min(1,w/im.width,h/im.height),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/webp',.75).split(',')[1])};im.onerror=()=>no(new Error('imagem inválida'));im.src=u});
document.addEventListener('submit',e=>{if(e.target.id!='exf')return;e.preventDefault();exSubmit()});
document.addEventListener('input',e=>{const p=e.target.dataset.a;if(p&&e.target.type!='checkbox'&&e.target.tagName!='SELECT')setP(p,e.target.value)});
document.addEventListener('change',async e=>{const t=e.target,d=t.dataset;
if(d.a&&(t.type=='checkbox'||t.tagName=='SELECT')){setP(d.a,t.type=='checkbox'?t.checked:t.value);if(['star','rar','cond'].includes(d.a))setTimeout(keep)}
else if(d.addsk){const id=byName(t.value);if(id&&!getP(d.addsk).includes(id)){getP(d.addsk).push(id);t.value='';setTimeout(()=>{keep();document.querySelector(`[data-addsk="${d.addsk}"]`)?.focus()})}}
else if(d.copy){copyFrom(t.value);t.value='';setTimeout(keep)}
else if(d.exfile&&t.files[0]){try{cur_f().img=await shrink(t.files[0],...(EX.kind=='S'?[64,64]:[180,240]));keep()}catch(x){EX.msg='Não consegui ler essa imagem.';EX.err=true;keep()}}
else if(d.eximp&&t.files[0]){try{const j=JSON.parse(await t.files[0].text()),l=Object.entries(j.extras);let n=0;for(const[key,it]of l)if(/^[UCS]\d+$/.test(key)&&it&&it.v&&'UCS'.includes(it.kind)){await exWrite(key,it);n++}EX.err=false;EX.msg=`${n} itens importados.`}catch(x){EX.err=true;EX.msg='Arquivo inválido: use um meus-dados.json baixado aqui.'}refresh()}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-ak],[data-rmsk],[data-fxadd],[data-fxdel],[data-exnew],[data-noimg],[data-exedit],[data-exdel],[data-exsave]');if(!b)return;const d=b.dataset;if(!d.exdel)EX.del='';
if(d.ak){EX.kind=d.ak;EX.f=null;EX.msg=''}
else if(d.rmsk){const a=d.rmsk.split('.'),i=+a.pop();getP(a.join('.')).splice(i,1)}
else if(d.fxadd){const v=cur_f().v;v.fx.push(EX.kind=='C'?{k:FXKEYS.find(k=>!v.fx.some(e=>e.k==k))||FXKEYS[0],v:['','','','','']}:{t:31,v:0.2})}
else if(d.fxdel!=null)cur_f().v.fx.splice(+d.fxdel,1);
else if(d.exnew){EX.f=null;EX.msg=''}
else if(d.noimg)cur_f().img='';
else if(d.exedit){const it=EX.items[d.exedit];EX.f={id:it.id,img:it.img,v:{...blank(it.kind),...JSON.parse(JSON.stringify(it.v))}};EX.msg='';keep();return scrollTo(0,0)}
else if(d.exdel){if(EX.del!=d.exdel){EX.del=d.exdel;return keep()}EX.del='';try{await exWrite(d.exdel);EX.err=false;EX.msg='Item excluído.';EX.f=null}catch(x){EX.err=true;EX.msg='Não foi possível excluir: '+(x.message||x.code)}return refresh()}
else if(d.exsave){const data=JSON.stringify({extras:EX.items}),filename='meus-dados.json';try{const dl=window.claude&&await claude.use('downloads');if(dl)await dl.save({filename,data});else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=filename;a.click()}}catch(x){}return}
keep()});
setTimeout(exStart);

/* avaliação geral (rank), mesma conta da calculadora da UmaTools (GPL-3.0) */
const RSC=(()=>{const A=[5,8,10,13,16,18,21,24,26,28,29,30,31,33,34,35,39,41,42,43,52,55,66,68,68],B=[79,80,81,83,84,85,86,88,89,90,92,93,94,96,97,98,100,101,102,103,105,106,107,109,110,111,113,114,115,117,118,119,121,122,123,124,126,127,128,130,131,132,134,135,136,138,139,140,141,143,144,145,147,148,149,151,152,153,155,156,157,159,160,161,162,164,165,166,168,169,170,172,173,174,176,177,178,179,181,182,182];
const t=[0];let r=0,i=0;for(let c=1;c<=1200;c++){if(c<=49)i=0;else if(c<=99)i=1;else if(c%50==0)i++;r+=A[i];t[c]=Math.round(r/10)}
r=38413;i=0;for(let c=1201;c<=2000;c++){if(c<=1209)i=0;else if(c<=1219)i=1;else if(c%10==0)i++;r+=B[i];t[c]=Math.round(r/10)}
r=142796;i=0;let q=183;for(let c=2001;c<=2500;c++){if(i>=25){q++;i=0}r+=q;i++;t[c]=Math.round(r/10)}return t})();
const RMUL={S:1.1,A:1.1,B:.9,C:.9,D:.8,E:.8,F:.8,G:.7},RROLE=['Sprint','Mile','Medium','Long','Front','Pace','Late','End'];
function skillPts(id,apt){const v=D.SV[id];if(v==null)return 0;if(typeof v=='number')return v;const[base,role,...by]=v,L=role.split('/').filter(x=>RROLE.includes(x)),grade=x=>apt[2+RROLE.indexOf(x)]||'G';
if(role.includes('/')){let val=Math.fround(base);for(const g of [L.filter(x=>RROLE.indexOf(x)<4),L.filter(x=>RROLE.indexOf(x)>=4)])if(g.length)val=Math.fround(val*Math.fround(Math.max(...g.map(x=>RMUL[grade(x)]))));return L.length?Math.round(val):base}
if(!L.length)return base;const m=RMUL[grade(L[0])];return by[m==1.1?0:m==.9?1:m==.8?2:3]}
/* numa mesma família vale só a melhor (dourada substitui a branca, ◎ substitui ○); a única conta pelo nível */
function evalUma({stats,apt,skills,star,ulv,uniq}){const st=stats.reduce((n,v)=>n+RSC[Math.max(0,Math.min(2500,Math.floor(+v)||0))],0),best=new Map();
for(const id of skills){if(!D.S[id]||tier(id)==4)continue;const k=famOf(id),p=skillPts(id,apt);if(!best.has(k)||p>best.get(k))best.set(k,p)}
const sk=[...best.values()].reduce((a,b)=>a+b,0),un=uniq?ulv*(star<=2?120:170):0,total=Math.max(0,st+sk+un);let n=0;while(D.RK[n+1]&&total>=D.RK[n+1][0])n++;return{st,sk,un,total,rank:D.RK[n][1],next:D.RK[n+1]}}
/* skills que a cavala criada leva: compradas, com a dourada/evoluída no lugar das anteriores */
function boughtSkills(c){const s=[...Object.keys(plan.buy).filter(i=>c.H[i]).map(Number)];for(const g of s.filter(i=>tier(i)==1)){for(const w of whitesOf(c,g)){const n=s.indexOf(+w);if(n>=0)s.splice(n,1)}const e=upOf(c,g);if(e)s[s.indexOf(g)]=+e}return[...new Set(semDuplaBolinha(s))]}
function evalInput(who){if(who=='p'){const c=calc();return{stats:c.stats.map((v,i)=>+plan.final?.[i]||v),apt:finalApt(c),skills:boughtSkills(c),star:c.u?star(c.u,plan.star):3,ulv:plan.ulv||3,uniq:!!c.u,empty:!c.u&&!plan.final?.some(Boolean)}}
const s=sideObj(+who);return{stats:s.stats,apt:aptOf(s),skills:s.skills,star:s.star||3,ulv:s.ulv||3,uniq:!!(s.uma||s.uniq),empty:false}}
const rankTone=r=>/^L/.test(r)?'l':/^U/.test(r)?'u':r.startsWith('SS')?'ss':r[0].toLowerCase();
const fmt=n=>n.toLocaleString(document.documentElement?.lang||'en');
const evalSel=(lab,attr,who,val,opts)=>`<label>${lab}<select data-${attr}="${who}">${opts.map(([v,n])=>`<option value="${v}" ${v==val?'selected':''}>${n}</option>`).join('')}</select></label>`;
/* nas telas de corrida a letra fica sobre a foto da uma, sem um quadro separado */
function evalSide(who){const x=evalInput(who),i=+who,pic=face('U',sideObj(i).uma,sidePath(i)+'.uma');if(x.empty)return`<div class="uside" data-eval="${who}">${pic}</div>`;const r=evalUma(x),tip=`Status ${fmt(r.st)} · Skills ${fmt(r.sk)} · Única ${fmt(r.un)}`+(r.next?` · Próximo rank ${r.next[1]} (+${fmt(r.next[0]-r.total)})`:'');
return`<div class="uside" data-eval="${who}">${pic}<b class="erank t-${rankTone(r.rank)}" title="${esc(tip)}">${r.rank}</b>${evalSel('Estrelas','est',who,x.star,[1,2,3,4,5].map(n=>[n,n+'★']))}${x.uniq?evalSel('Nível da única','ulv',who,x.ulv,[1,2,3,4,5,6].map(n=>[n,'Lv '+n])):''}<small title="${esc(tip)}"><span>Avaliação</span> <b>${fmt(r.total)}</b></small></div>`}
function evalCard(who){if(who!='p')return evalSide(who);const x=evalInput(who);if(x.empty)return`<div class="evalc" data-eval="${who}"><p class="hint">Escolha uma cavala para ver a avaliação.</p></div>`;const r=evalUma(x);
return`<div class="evalc" data-eval="${who}"><b class="erank t-${rankTone(r.rank)}">${r.rank}</b><div class="etxt"><span>Avaliação</span><strong>${fmt(r.total)}</strong><small><span>Status</span> ${fmt(r.st)} · <span>Skills</span> ${fmt(r.sk)} · <span>Única</span> ${fmt(r.un)}</small>${r.next?`<small><span>Próximo rank</span> ${r.next[1]} (+${fmt(r.next[0]-r.total)})</small>`:''}</div>
<div class="eopt">${who=='p'?'':evalSel('Estrelas','est',who,x.star,[1,2,3,4,5].map(n=>[n,n+'★']))}${x.uniq?evalSel('Nível da única','ulv',who,x.ulv,[1,2,3,4,5,6].map(n=>[n,'Lv '+n])):''}</div></div>`}
const evalRefresh=()=>document.querySelectorAll('[data-eval]').forEach(el=>{const t=document.createElement('template');t.innerHTML=evalCard(el.dataset.eval);el.replaceWith(t.content.firstChild)});
document.addEventListener('input',e=>{if(e.target.matches('input[data-final]'))setTimeout(evalRefresh)});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset,who=d.ulv??d.est;if(who==null)return;const o=who=='p'?plan:sideObj(+who);o[d.ulv!=null?'ulv':'star']=+t.value;keep();$(`[data-${d.ulv!=null?'ulv':'est'}="${who}"]`)?.focus({preventScroll:true})});

/* celular: a lista de skills abre numa janela flutuante; na página fica só a quantidade */
var skOpen=false;
function telaEstreita(){return !!(typeof window!='undefined'&&window.matchMedia&&window.matchMedia('(max-width:700px)')?.matches)}
const skHead=n=>`<div class="skhead"><b>Skills (${n})</b><button type="button" data-skclose="1" aria-label="Fechar">×</button></div>`;
const skSet=v=>{skOpen=v;document.querySelectorAll('.skfloat').forEach(x=>x.classList.toggle('open',v));(v?document.querySelector('.skfloat [data-skclose]'):document.querySelector('[data-skopen]'))?.focus({preventScroll:true})};
document.addEventListener('click',e=>{if(e.target.closest('[data-skopen]'))skSet(true);else if(e.target.closest('[data-skclose]'))skSet(false)});
document.addEventListener('click',e=>{if(e.target.closest('[data-tab],[data-act="send"],[data-rside],[data-tosp]'))skOpen=false},true);
/* da criação direto para o otimizador: a cavala, os status finais e as skills disponíveis com os descontos */
document.addEventListener('click',e=>{if(!e.target.closest('[data-tosp]'))return;if(OPT.busy)return;
rmsg='';tab='sp';loadPlan(0,plan);shopFromPlan();render();scrollTo(0,0)});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&skOpen&&!document.querySelector('dialog[open]'))skSet(false)});
if(typeof window!='undefined'&&window.matchMedia)window.matchMedia('(max-width:700px)')?.addEventListener?.('change',()=>keep());

/* melhor uso do SP: escolhe, entre as skills disponíveis na cavala criada, o conjunto que mais rende na corrida */
const OPT={sp:'',busy:false,msg:'',res:null,modo:'perf'};
/* o que já está comprado na criação (a melhor de cada família): entra em todas as corridas de teste */
function boughtOpts(c){const best=new Map();for(const id of Object.keys(plan.buy).map(Number).filter(i=>c.H[i]&&D.S[i])){const o={id,sim:tier(id)==1?+(upOf(c,id)||id):id,fam:famOf(id),buy:[id]},x=best.get(o.fam);if(!x||lvl(o)>lvl(x))best.set(o.fam,o)}return[...best.values()]}
const optKey=i=>JSON.stringify([OPT.modo,{...race,skills:0,rival:0},i,shopOwn(i)]);
const optSide=()=>0;
/* resultado aplicado na cavala: OPT.add guarda as skills de antes para poder desfazer */
const optAdded=i=>!!OPT.add&&OPT.add.now==JSON.stringify(sideObj(i).skills);
function optUndo(i){if(optAdded(i)){sideObj(i).skills=OPT.add.prev;rres=null}OPT.add=null}
function optAdd(r){if(optAdded(r.i))return;const s=sideObj(r.i),prev=[...s.skills];s.skills=[...r.final];OPT.add={prev,now:JSON.stringify(s.skills)};r.key2=optKey(r.i);rres=null}
function optAddRow(r){const on=optAdded(r.i),v=on&&evalUma(evalInput(r.i));return`<div class="row"><button type="button" class="on" data-optadd="1">${on?'Remover estas skills da cavala':'Adicionar estas skills à cavala'}</button><button type="button" data-optuse="1">Testar estas skills na corrida</button></div>${on?`<p class="verdict rk" role="status"><span>Rating da cavala com estas skills</span><span><b class="erank mini t-${rankTone(v.rank)}">${v.rank}</b> <b>${fmt(v.total)}</b></span></p>`:''}`}
function optOptions(c){const ids=Object.keys(c.H).map(Number).filter(i=>D.S[i]&&tier(i)<2&&!sn(i).includes('×'));
return ids.map(id=>{if(tier(id)==1){const req=plan.cost?.[id]!=null?[]:reqOf(c,id).map(Number);return{id,sim:+(upOf(c,id)||id),fam:famOf(id),buy:[id,...req],cost:[id,...req].reduce((n,x)=>n+c.cost(x),0)}}
const need=sn(id).includes('◎')?ids.find(x=>famOf(x)==famOf(id)&&tier(x)==0&&sn(x).includes('○')):undefined,buy=need?[need,id]:[id];return{id,sim:id,fam:famOf(id),need,buy,cost:buy.reduce((n,x)=>n+c.cost(x),0)}})}
/* degrau dentro da família: ○ (ou branca) < ◎ < dourada */
const lvl=o=>tier(o.id)==1?2:sn(o.id).includes('◎')?1:0;
async function optimize(){const i=optSide(),shop=sideObj(i).shop,sp=Math.floor(+OPT.sp);if(OPT.busy)return;optUndo(i);const no=m=>{OPT.msg=m;OPT.res=null;keep()};
if(!shop?.length)return no('Adicione as skills que quer avaliar.');if(OPT.sp===''||!(sp>=0))return no('Informe quantos SP você tem.');
if(OPT.modo=='rate')return optRating(i,shop,sp);
const N=30,key=optKey(i),stop={},say=t=>{OPT.msg=t;const p=$('#oprog');if(p)p.textContent=t};OPT.busy=true;OPT.res=null;say('Testando skills…');keep();
try{const own=sideObj(i).uniq,base=own?[+own]:[],mine=shopMine(i),have=new Set(shopOwn(i));
/* o custo é o que está na lista (o que aparece no jogo) */
const costOf=id=>shop.find(x=>x.id==id)?.cost??0;
const sim=async(list,n=N,seed=0)=>{await new Promise(z=>setTimeout(z));if(optKey(i)!=key)throw stop;const s=race.seed;race.seed=(+s||1)+seed;try{return simulate(i,list,n)}finally{race.seed=s}};
/* ganho em corpos, corrida a corrida com o mesmo sorteio */
const gain=(a,b)=>avg(a.runs.map((r,k)=>(b.runs[k].raw-r.raw)*r.tr.at(-1)[2]/2.5));
/* numa mesma família a dourada substitui a branca já escolhida ou comprada */
const swap=(set,o)=>[...set.filter(x=>x.fam!=o.fam),o],full=set=>set.reduce(swap,mine),price=o=>o.buy.filter(x=>!have.has(x)).reduce((n,x)=>n+costOf(x),0),cost=set=>set.reduce((n,o)=>n+price(o),0),ids=set=>[...base,...full(set).map(o=>o.sim)];
const ready=(o,set)=>!o.need||full(set).some(x=>x.id==o.need);
const zero=await sim(base),ev={},value=async set=>{const l=ids(set),k=[...l].sort().join();return ev[k]??(ev[k]=gain(await sim(l),zero))};
const start=await value([]),usable=[];let skipped=0;
const all=shopOptions(shop).filter(o=>!have.has(o.id)&&price(o)<=sp&&!mine.some(x=>x.fam==o.fam&&lvl(x)>=lvl(o)));
for(const o of all){const run=await sim([o.sim],N);if(run.miss.includes(o.sim)){skipped++;continue}usable.push(o)}
/* a cada skill escolhida, todas as que sobraram são testadas de novo junto com o que já está no conjunto */
let set=[],val=start,n=0;
for(;;){const can=usable.filter(o=>!set.includes(o)&&!set.some(x=>x.fam==o.fam&&lvl(x)>=lvl(o))&&ready(o,set)&&cost(swap(set,o))<=sp);if(!can.length)break;let best=null;
for(let k=0;k<can.length;k++){say(`Escolhendo a ${set.length+1}ª skill: teste ${k+1} de ${can.length}…`);const o=can[k],next=swap(set,o),v=await value(next),d=v-val,extra=cost(next)-cost(set),r=d/Math.max(1,extra);if(!set.length&&!o.need)o.one=d;if(d>=.03&&(!best||r>best.r))best={o,r,v}}
if(!best)break;set=swap(set,best.o);val=best.v;if(++n>60)break}
/* combinação pela soma dos ganhos individuais; fica a que render mais */
say('Comparando as combinações…');const dp=Array.from({length:sp+1},()=>({v:0,s:[]})),fams=new Map();for(const o of usable.filter(o=>!o.need&&o.one>=.03)){if(!fams.has(o.fam))fams.set(o.fam,[]);fams.get(o.fam).push(o)}
for(const g of fams.values())for(let m=sp;m>0;m--)for(const o of g){const p=price(o);if(p<=m&&dp[m-p].v+o.one>dp[m].v+1e-9&&!dp[m-p].s.some(x=>x.fam==o.fam))dp[m]={v:dp[m-p].v+o.one,s:[...dp[m-p].s,o]}}
if(dp[sp].s.length){const v=await value(dp[sp].s);if(v>val){set=dp[sp].s;val=v}}
/* tira o que não faz falta, para não gastar SP à toa */
for(const o of [...set].sort((a,b)=>price(b)-price(a))){const rest=set.filter(x=>x!=o),v=await value(rest);if(v>=val-.02){set=rest;val=v}}
/* um ◎ que não faz falta volta a ser só o ○ */
for(const o of set.filter(x=>x.need)){const lower=usable.find(x=>x.id==o.need);if(!lower)continue;const next=swap(set,lower),v=await value(next);if(v>=val-.02){set=next;val=v}}
/* ordem de compra: a cada passo, a que mais soma por SP ao que já foi comprado */
say('Definindo a ordem de compra…');const rows=[];let done=[],cur=start;const left=set.flatMap(o=>{const lower=o.need&&!have.has(o.need)&&usable.find(x=>x.id==o.need);return lower?[lower,o]:[o]});
while(left.length){let best=null;for(const o of left.filter(o=>ready(o,done))){const next=swap(done,o),v=await value(next),extra=cost(next)-cost(done),r=(v-cur)/Math.max(1,extra);if(!best||r>best.r)best={o,r,v,extra,next}}if(!best)break;rows.push({...best.o,cost:best.extra,add:best.v-cur});done=best.next;cur=best.v;left.splice(left.indexOf(best.o),1)}
/* conferência em corridas com outro sorteio */
say('Conferindo em 100 corridas novas…');const z2=await sim(ids([]),100,7919),after=await sim(ids(set),100,7919);
OPT.res={key,i,sp,used:cost(set),rows,total:gain(after,z2),hp:after.runs.filter(r=>r.out).length,skipped,base,solo:usable.filter(o=>o.one!=null).sort((a,b)=>b.one-a.one).map(o=>({sim:o.sim,cost:o.cost,one:o.one})),tested:usable.length,final:ids(set)};OPT.msg=''}
catch(x){OPT.msg=x===stop?'A cavala ou a corrida mudou. Calcule de novo.':'Não foi possível calcular: '+x.message}finally{OPT.busy=false;keep()}}
/* modo rating: soma exata dos pontos de cada skill, uma por família, sem passar do SP. A corrida não entra na conta */
function optRating(i,shop,sp){const inp=evalInput(i),mine=shopMine(i),have=new Set(shopOwn(i)),own=fam=>Math.max(0,...mine.filter(x=>x.fam==fam).map(x=>skillPts(x.sim,inp.apt)));
const all=shopOptions(shop).filter(o=>!have.has(o.id)).map(o=>({...o,one:skillPts(o.sim,inp.apt)-own(o.fam)})),ok=all.filter(o=>o.one>0&&o.cost<=sp),fams=[...new Set(ok.map(o=>o.fam))].map(k=>ok.filter(o=>o.fam==k));
let best=new Float64Array(sp+1);const pick=fams.map(g=>{const next=best.slice(),ch=new Int16Array(sp+1).fill(-1);g.forEach((o,n)=>{for(let m=o.cost;m<=sp;m++){const v=best[m-o.cost]+o.one;if(v>next[m]){next[m]=v;ch[m]=n}}});best=next;return ch});
let m=best.indexOf(best[sp]),set=[];for(let g=fams.length-1;g>=0;g--){const n=pick[g][m];if(n>=0){set.push(fams[g][n]);m-=fams[g][n].cost}}
const base=sideObj(i).uniq?[+sideObj(i).uniq]:[],final=[...new Set([...base,...mine.filter(x=>!set.some(o=>o.fam==x.fam)).map(x=>x.sim),...set.map(o=>o.sim)])],per=o=>o.one/Math.max(1,o.cost);
OPT.res={modo:'rate',key:optKey(i),i,sp,used:set.reduce((n,o)=>n+o.cost,0),rows:set.sort((a,b)=>per(b)-per(a)).map(o=>({...o,add:o.one})),total:best[sp],before:evalUma({...inp,skills:[...base,...mine.map(x=>x.sim)]}),after:evalUma({...inp,skills:final}),solo:all.sort((a,b)=>b.one-a.one).map(o=>({sim:o.sim,cost:o.cost,one:o.one})),tested:all.length,skipped:0,base,final};OPT.msg='';keep()}
const posDep=id=>(D.F[id]?.[1]||[]).some(x=>POSDEP.test((x[1]||'')+'&'+(x[2]||'')));
function optRateView(r){const nm=o=>`<button type="button" class="lnk" data-open="S.${o.sim}">${esc(sn(o.sim))}</button>`,b=x=>`<b class="erank mini t-${rankTone(x.rank)}">${x.rank}</b> ${fmt(x.total)}`,p=(n,c)=>c?f(n/c,2):'-';
return(r.rows.length?`<p class="verdict rk">${b(r.before)} <span aria-hidden="true">→</span> ${b(r.after)} <b>(+${fmt(r.after.total-r.before.total)})</b> <span><span>SP usado</span>: <b>${r.used}</b> / ${r.sp}.</span></p>${r.after.next?`<p class="hint"><span>Próximo rank</span> ${r.after.next[1]}: +${fmt(r.after.next[0]-r.after.total)}</p>`:''}${optAddRow(r)}<div class="scrollx"><table class="rt"><tr><th>Ordem de compra</th><th>SP</th><th>Pontos</th><th>Pontos por SP</th><th></th></tr>${r.rows.map((o,n)=>`<tr><th>${n+1}. ${nm(o)}</th><td>${o.cost}</td><td>+${o.add}</td><td>${p(o.add,o.cost)}</td><td><button type="button" data-optgot="${n}">Comprei</button></td></tr>`).join('')}</table></div>`:'<p class="warn">Nenhuma skill da lista aumenta a nota com esse SP.</p>')+(r.solo.length?`<h4>Cada skill sozinha</h4><div class="scrollx solo"><table class="rt"><tr><th>Skill</th><th>SP</th><th>Pontos</th><th>Pontos por SP</th></tr>${r.solo.map(o=>`<tr><th>${nm(o)}</th><td>${o.cost}</td><td>${o.one}</td><td>${p(o.one,o.cost)}</td></tr>`).join('')}</table></div>`:'')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-optm]');if(!b||OPT.busy||OPT.modo==b.dataset.optm)return;optUndo(optSide());(OPT.old||(OPT.old={}))[OPT.modo]=OPT.res;OPT.modo=b.dataset.optm;OPT.res=OPT.old[OPT.modo]||null;if(OPT.res&&(OPT.res.key!=optKey(optSide())||OPT.res.sp!=Math.floor(+OPT.sp)))OPT.res=null;OPT.msg='';keep();if(!OPT.res&&OPT.modo=='rate'&&OPT.sp!==''&&sideObj(optSide()).shop?.length)optimize()});
function optBox(){const i=optSide(),l=sideObj(i).shop||[],r=OPT.res&&OPT.res.i==i&&(OPT.res.key==optKey(i)||optAdded(i)&&OPT.res.key2==optKey(i))?OPT.res:null,mine=shopMine(i),name=o=>`<button type="button" class="lnk" data-open="S.${o.sim}">${esc(sn(o.sim))}</button>${posDep(o.sim)?' *':''}`;
return`<div class="spcols"><section class="optbox"><h3>Skills para avaliar</h3><div class="row">${shopBtn()}<button type="button" data-addsk="1" ${OPT.busy?'disabled':''}>+ Skill para avaliar</button>${fastBox('race',race.fast)}</div>${pullBar()}${shopStatus()}${l.length?shopList(i):'<p class="hint">Envie prints da tela de comprar skills do jogo, adicione uma a uma, ou use "Usar a cavala criada" para trazer as da criação.</p>'}</section>
<div class="spside"><section class="optbox"><h3>Melhor uso do SP</h3><div class="seg optm" role="group">${[['perf','Por desempenho'],['rate','Por rating']].map(([k,n])=>`<button type="button" data-optm="${k}" class="${OPT.modo==k?'on':''}" aria-pressed="${OPT.modo==k}" ${OPT.busy?'disabled':''}>${n}</button>`).join('')}</div><p class="hint">${OPT.modo=='rate'?'Escolhe as skills que mais aumentam a nota (rank) da cavala. A corrida não influencia, só as aptidões.':'Escolhe as skills que mais ajudam a chegar na frente na corrida escolhida.'}</p><div class="row"><label>SP disponível<input type="number" id="osp" min="0" max="9999" inputmode="numeric" placeholder="1800" value="${esc(OPT.sp)}"></label><button type="button" class="on" data-opt="1" ${OPT.busy?'disabled':''}>Calcular melhor compra</button></div><p id="oprog" role="status">${esc(OPT.msg)}</p>
${mine.length?`<p class="hint"><span>Já compradas</span>: ${mine.map(o=>esc(sn(o.sim))).join(', ')}.</p>`:''}
${r?.modo=='rate'?optRateView(r):r?(r.rows.length?`<p class="verdict"><span>Ganho estimado</span>: <b>${f(r.total)} corpos</b> <span>à frente de correr com o que você já comprou.</span> <span>SP usado</span>: <b>${r.used}</b> / ${r.sp}.</p>${optAddRow(r)}<div class="scrollx"><table class="rt"><tr><th>Ordem de compra</th><th>SP</th><th>Corpos a mais</th><th></th></tr>${r.rows.map((o,n)=>`<tr><th>${n+1}. ${name(o)}</th><td>${o.cost}</td><td>${f(o.add)}</td><td><button type="button" data-optgot="${n}">Comprei</button></td></tr>`).join('')}</table></div>${r.hp?`<p class="warn"><span>Ainda fica sem HP antes do fim em</span> ${r.hp}/100.</p>`:''}`:`<p class="warn">Nenhuma skill disponível fez diferença que dê para medir com esse SP nesta corrida.</p>`)+(r.solo.length?`<h4>Cada skill sozinha</h4><div class="scrollx solo"><table class="rt"><tr><th>Skill</th><th>SP</th><th>Corpos a mais</th></tr>${r.solo.map(o=>`<tr><th>${name(o)}</th><td>${o.cost}</td><td>${f(o.one)}</td></tr>`).join('')}</table></div>`:'')+`${[...r.rows,...r.solo].some(o=>posDep(o.sim))?`<p class="hint">* depende da posição ou das outras corredoras.</p>`:''}<p class="hint"><span>Skills testadas</span>: ${r.tested}. <span>É uma estimativa do simulador: não há adversárias de verdade, e skills que dependem de posição são sorteadas.</span></p>`:'<p class="hint">Escolha a corrida, confira os status da cavala, informe o SP e calcule. As melhores compras aparecem aqui.</p>'}</section>${inhBox()}</div></div>`}
document.addEventListener('input',e=>{if(e.target.id=='osp')OPT.sp=e.target.value});
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.id=='osp')optimize()});
document.addEventListener('click',e=>{const t=e.target.closest('[data-opt],[data-optuse],[data-optgot],[data-optadd]');if(!t||OPT.busy)return;const d=t.dataset,r=OPT.res;
if(d.opt)return optimize();
if(!r)return;
if(d.optgot!=null)return shopGot(r,r.rows[+d.optgot]);
if(d.optadd){optAdded(r.i)?optUndo(r.i):optAdd(r);keep();return $('[data-optadd]')?.focus({preventScroll:true})}
optAdd(r);rres=null;rside=0;tab='race';render();scrollTo(0,0)});
/* ◎ é a melhoria do ○: com os dois marcados, vale o ◎ */
function semDuplaBolinha(l){const top=new Set(l.filter(i=>sn(i).includes('◎')).map(i=>famOf(i)));return l.filter(i=>!(top.has(famOf(i))&&sn(i).includes('○')))}
document.addEventListener('change',e=>{const i=e.target.dataset.an;if(i==null)return;plan.skip||(plan.skip={});if(e.target.checked)delete plan.skip[i];else plan.skip[i]=1;keep();$(`[data-an="${i}"]`)?.focus({preventScroll:true})});

/* brancas de corrida: parente (plan.parents.N.) ou avó (plan.parents.N.gp.M.) */
function sparkOwner(k){const m=k.match(/parents\.(\d+)\.(?:gp\.(\d+)\.)?/),p=plan.parents[+m[1]];return{n:+m[1],p,o:m[2]==null?p:p.gp[+m[2]]}}
document.addEventListener('change',e=>{const k=e.target.dataset.raceadd;if(!k||e.target.value==='')return;const{n,p,o}=sparkOwner(k),r=+e.target.value,l=o.races||(o.races=[]);if(!l.some(x=>x.r==r))l.push({r,s:+o.rs||2});o.on=1;p.on=1;keep();editParent(n)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-racerm]');if(!b)return;const[k,i]=b.dataset.racerm.split('|'),{n,o}=sparkOwner(k);o.races.splice(+i,1);keep();editParent(n)});

let amax=40,clearArm=0;
document.addEventListener('click',e=>{if(e.target.closest('[data-amore]')){amax+=80;addList()}});
document.addEventListener('change',e=>{if(e.target.dataset.k=='race.name'||e.target.dataset.venue){delete race.season;keep()}});
/* limpar a criação: pede um segundo toque, para não apagar sem querer */
document.addEventListener('click',e=>{if(!e.target.closest('[data-clearall]'))return;
if(!clearArm){clearArm=setTimeout(()=>{clearArm=0;keep()},4000);return keep()}
clearTimeout(clearArm);clearArm=0;for(const k of Object.keys(plan))delete plan[k];Object.assign(plan,JSON.parse(PLAN0));statTab='A';OPT.res=null;OPT.msg='';OPT.sp='';cmsg='';parentNote='';keep();scrollTo(0,0)});
