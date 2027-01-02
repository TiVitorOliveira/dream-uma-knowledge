/* ===== Unique Effect dos support cards =====
   D.UQ[id] = efeitos condicionais (código do jogo + 5 valores). Os incondicionais ficam em D.C[..][11] e já vêm somados em D.C[..][9]. */
const UQK={1:'friendship_bonus',2:'motivation_bonus',3:'speed_bonus',4:'stamina_bonus',5:'power_bonus',6:'guts_bonus',7:'wisdom_bonus',8:'training_bonus',14:'initial_bond',15:'race_bonus',19:'specialty_priority',28:'energy_cost_reduction',30:'skill_point_bonus',31:'wisdom_friendship_recovery'};
const UQM=['friendship_bonus','failure_protection','energy_cost_reduction'],UQS=['speed_bonus','stamina_bonus','power_bonus','guts_bonus','wisdom_bonus'];
const uqPct=(k,v)=>'+'+v+(PCT.includes(k)?'%':''),uqN=(k,v)=>`${BN[k]} ${uqPct(k,v)}`;
/* um efeito condicional → texto e o máximo que ele soma em cada status */
function uqOne([t,a,b,c,d,e]){const add={},put=(k,v)=>{for(const x of k==41?UQS:[UQK[k]])if(x)add[x]=(add[x]||0)+v},lst=()=>Object.keys(add).length>4?[uqN('skill_point_bonus',add.skill_point_bonus||1),`Bônus de todos os status +1`].join(', '):Object.entries(add).map(([k,v])=>uqN(k,v)).join(', ');let x='';
if(t==101){put(b,c);if(d)put(d,e);x=`Com vínculo ${a} ou mais: ${lst()}.`}
else if(t==102){put(8,b);x=`Com vínculo ${a} ou mais, em treino fora da especialidade do card: ${lst()}.`}
else if(t==103){put(8,b);x=`Deck com ${a} ou mais tipos de card: ${lst()}.`}
else if(t==104){put(8,b);x=`Cada ${fmt(a)} fãs somam +1% de eficácia de treino, até +${b}%.`}
else if(t==105)x=`Status inicial conforme o deck: cada card soma +${a} no status do seu tipo; Friend e Group somam +${b} em todos.`;
else if(t==106){put(b,a*c);x=`Cada treino de amizade com este card soma +${c}% de bônus de amizade, até ${a} vezes (+${a*c}%).`}
else if(t==107){put(1,d);x=`Quanto menos energia, maior o bônus de amizade: de +${e}% até +${d}% com ${c} de energia ou menos. Não vale acima de ${b*10} de energia.`}
else if(t==108){put(8,e);x=`Quanto maior a energia máxima, maior a eficácia de treino: de +${d}% até +${e}%.`}
else if(t==109){put(8,20);x=`Cada ${b} de vínculo somado entre os cards do deck dá +1% de eficácia de treino, até +20%.`}
else if(t==110){put(8,b*5);x=`Cada support card no mesmo treino soma +${b}% de eficácia de treino.`}
else if(t==111){put(8,b*5);x=`Cada nível da instalação de treino soma +${b}% de eficácia de treino, até +${b*5}%.`}
else if(t==112)x=`${a}% de chance de zerar o risco de falha do treino em que participa.`;
else if(t==113){put(a,b);x=`Em treino com amizade ativa: ${lst()}.`}
else if(t==114){put(8,c);x=`Quanto mais energia, maior a eficácia de treino, até +${c}%.`}
else if(t==115)x=`Todos os cards do deck começam com +${b} de vínculo.`;
else if(t==116){put(b,c*d);x=`Cada skill ${['','de velocidade','de aceleração','de recuperação'][a]} que a cavala tem soma ${uqN(UQK[b],c)}, no máximo ${d} skills.`}
else if(t==117){put(8,c);x=`Quanto maior a soma dos níveis das instalações, maior a eficácia de treino, até +${c}%.`}
else if(t==118)x=`Com vínculo ${b} ou mais, pode aparecer em 2 treinos no mesmo turno.`;
else if(t==119)x=`Com vínculo ${c} ou mais, os outros cards do deck aparecem mais nos treinos.`;
else if(t==120)x=`Com vínculo ${b} ou mais, soma bônus de status e de skill points conforme o deck, até +${d} em cada.`;
else if(t==121)x='O vínculo sobe mais rápido ao treinar; junto com a presidente, sobe mais ainda.';
else if(t==122)x='Os cards que treinam junto têm mais prioridade de especialidade no turno seguinte.';
else if(t==900)x='O evento da acupuntura da Anshinzawa aparece com mais frequência.';
return{x,add}}
/* tudo sobre o Unique Effect de um card: incondicional, condicional, textos e quanto soma por status */
const uqMemo=new Map();
function uqOf(c){if(uqMemo.has(c))return uqMemo.get(c);const u=c[11],on=(u?.[1]||[]).filter(([n,v])=>n&&v),sp=(D.UQ?.[c[0]]||[]).map(uqOne),add={};
for(const[k,v]of on)add[k]=(add[k]||0)+v;const fixo={...add};for(const s of sp)for(const k in s.add)add[k]=(add[k]||0)+s.add[k];
/* mesma condição em dois efeitos vira uma frase só */
const fr=[];for(const s of sp){const[p,...q]=s.x.split(': '),n=fr.findIndex(t=>q.length&&t.startsWith(p+': '));if(n<0)fr.push(s.x);else fr[n]=fr[n].replace(/\.$/,', ')+q.join(': ')}
const r={lv:u?.[0]||0,on,fixo,add,tx:[...on.length?[on.map(([k,v])=>uqN(k,v)).join(', ')+'.']:[],...fr],has:!!u||c[2]!='R',miss:!on.length&&!sp.length&&(!!u||c[2]!='R')};uqMemo.set(c,r);return r}
/* valor do próprio card, sem o Unique Effect; 'l' é a chave de nível ("lv50") */
const uqOnAt=(c,l)=>+l.slice(2)>=(uqOf(c).lv||0);
function uqBase(c,k,l){const v=c[9][k]?.[l]||0,u=uqOnAt(c,l)?uqOf(c).fixo[k]||0:0;return!u||!v?v:UQM.includes(k)?Math.round((100+v)/(100+u)*100-100):v-u}
const uqBox=c=>{const u=uqOf(c);return u.has?`<section class="uqbox"><h4>Unique Effect${u.lv>1?` <small>a partir do Lv ${u.lv}</small>`:''}</h4>${u.miss?'<p>A fonte ainda não descreve este efeito.</p>':u.tx.map(t=>`<p>${esc(t)}</p>`).join('')}</section>`:''};
/* eventos do card; skills de evento que nenhum deles mostra vêm de eventos que as fontes não trazem */
const mx=(c,n=0)=>'lv'+(CAP[c[2]]+20-n);
function cardEvs(c){const l=D.EV['C'+c[0]]||[],t=JSON.stringify(l),f=[...new Set(c[8])].filter(i=>!t.includes(JSON.stringify(sn(i)).slice(1,-1)+' +'));return(l.length?evs(l)+(l.some(e=>e[2].some(o=>o[1].length>1))?'<p class="hint">"ou" separa resultados possíveis. A fonte não informa a chance de cada um.</p>':''):'<p class="hint">As fontes ainda não trazem os eventos deste card.</p>')+(l.length&&/friend|group/.test(c[3])?`<p class="hint">${['event_recovery','event_effectiveness'].every(k=>c[9][k]?.[mx(c)]===c[9][k]?.[mx(c,5)])?'Valores com o card em 3 ou 4 limit breaks, já com os bônus de evento dele.':'Valores com o card no limit break máximo, já com os bônus de evento dele.'}</p>`:'')+(f.length?`<h4>${l.length?'Skills de outros eventos, sem detalhes na fonte':'Skills que ele dá em eventos'}</h4>${chips(f)}`:'')}
