/* Dream Uma: escolhe o idioma, carrega o app e mostra os créditos. GPL-3.0-or-later. */
(()=>{
let lang='en',saved=null;
try{lang=localStorage.getItem('dreamUmaLang')||lang}catch(e){}
if(/^du:/.test(window.name))lang=window.name.slice(3);
try{saved=JSON.parse(sessionStorage.getItem('dreamUmaState'))}catch(e){}
const en=lang=='en';
if(en){
 const R=[[/Energia máxima/g,'Max energy'],[/Energia/g,'Energy'],[/Humor/g,'Mood'],[/Vínculo/g,'Bond'],[/Condição/g,'Condition'],[/Dica/g,'Hint'],[/Todos os status/g,'All stats'],[/Aleatório/g,'Random'],[/Especial/g,'Special'],[/Sequência, parte/g,'Chain, part'],[/% de chance/g,'% chance'],[/cura uma condição negativa/g,'heals a negative status'],[/Sem efeito/g,'No effect'],[/Abre os passeios/g,'Unlocks the outings'],[/Encerra a sequência de eventos/g,'Ends the event chain'],[/Performance que você menos tem/g,'Performance token you have the least of'],[/Com Pure Passion ativo/g,'With Pure Passion active'],[/Cura (?=Night Owl|Slacker|[A-Z])/g,'Heals '],[/Passeio antes do primeiro Ano Novo/g,'Outing before the first New Year'],[/Libera os passeios/g,'Unlocks the outings'],[/Passeio (\d+) de (\d+)/g,'Outing $1 of $2'],[/Evento aleatório/g,'Random event'],[/Depois do primeiro treino/g,'After the first training'],[/Às vezes depois do treino, pode repetir/g,'Sometimes after training, can repeat'],[/Depois das finais, com vínculo no máximo/g,'After the finals, with bond maxed'],[/Depois das finais, com vínculo abaixo do máximo/g,'After the finals, with bond not maxed'],[/Cura todas as condições negativas/g,'Heals all negative conditions'],[/Ativa o estado Pure Passion/g,'Activates the Pure Passion status'],[/Ganha um fragmento vermelho/g,'Gains a red fragment'],[/Ganha um fragmento azul/g,'Gains a blue fragment'],[/Ganha um fragmento amarelo/g,'Gains a yellow fragment'],[/A fonte não detalha este resultado/g,'The source does not detail this result'],[/(part \d+) de (\d+)/g,'$1 of $2']];
 const tr=v=>typeof v=='string'?R.reduce((s,[a,b])=>s.replace(a,b),v):Array.isArray(v)?v.map(tr):v;
 for(const k in D.EV)D.EV[k]=tr(D.EV[k]);D.GEN=tr(D.GEN);
 const TAG={Velocidade:'Speed','Aceleração':'Acceleration','Recuperação':'Recovery',Passiva:'Passive'};
 for(const k in D.S){const s=D.S[k];s[0]=s[0].replace(' (herdada)',' (inherited)');s[10]=s[10].map(t=>TAG[t]||t)}
 document.documentElement.lang='en';
 const b=document.querySelector('#back');b.title='Back';b.setAttribute('aria-label','Back');
 const x=document.querySelector('.x');x.title='Close';x.setAttribute('aria-label','Close');
 document.querySelector('#nav').setAttribute('aria-label','Main');
}else{
 /* descrições em português; o original em inglês fica em s[12] e aparece ao passar o mouse */
 for(const k in D.S){const s=D.S[k];if(D.PT[k]){s[12]=s[9];s[9]=D.PT[k]}}
}
const s=document.createElement('script');s.textContent=document.getElementById(en?'app-en':'app-pt').textContent;document.body.appendChild(s);
if(saved){Object.assign(plan,saved.plan);Object.assign(race,saved.race);tab=saved.tab;lib=saved.lib;render();try{sessionStorage.removeItem('dreamUmaState')}catch(e){}}
const btn=document.createElement('button');btn.id='langbtn';btn.type='button';const muda=en?'Change to Portuguese':'Mudar para inglês';
/* no celular aparece só a bandeira do idioma atual */
const faixas=[1,3,5,7,9,11].map(y=>`<path d="M0 ${y*20/13+20/26}H30" stroke="#fff" stroke-width="${20/13}"/>`).join('');
const band=en?`<rect width="30" height="20" fill="#b22234"/>${faixas}<rect width="13" height="${20*7/13}" fill="#3c3b6e"/>${[2.2,5.4,8.6].map(y=>[2,5,8,11].map(x=>`<circle cx="${x}" cy="${y}" r=".75" fill="#fff"/>`).join('')).join('')}`:'<rect width="30" height="20" fill="#009c3b"/><path d="M15 2 28 10 15 18 2 10Z" fill="#ffdf00"/><circle cx="15" cy="10" r="4.500" fill="#002776"/><path d="M10.800 8.900Q15 8 19.200 11.300" stroke="#fff" stroke-width="1" fill="none"/>';
btn.innerHTML=`<span>${muda}</span><svg viewBox="0 0 30 20" width="27" height="18" aria-hidden="true">${band}</svg>`;btn.title=muda;btn.setAttribute('aria-label',muda);
btn.onclick=()=>{const next=en?'pt':'en';let ok=false;try{localStorage.setItem('dreamUmaLang',next);ok=localStorage.getItem('dreamUmaLang')==next}catch(e){}
 window.name=ok?'':'du:'+next;try{sessionStorage.setItem('dreamUmaState',JSON.stringify({plan,race,tab,lib}))}catch(e){}location.reload()};
document.querySelector('header .hin').appendChild(btn);
/* ---- créditos ---- */
const a=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t||u.replace('https://','')}</a>`,L=(pt,eng)=>en?eng:pt;
const items=[
 [L('Leitura de prints','Screenshot reading'),`tesseract.js, Apache-2.0. ${L('Baixado do jsDelivr só ao importar fotos.','Downloaded from jsDelivr only when importing screenshots.')} ${a('https://github.com/naptha/tesseract.js')}`],
 [L('Motor de corrida','Race engine'),`uma-skill-tools, Copyright © 2022 pecan (alpha123), GPL-3.0-or-later. ${L('Modificado para o Dream Uma (skills próprias e Spot Struggle), em 2026.','Modified for Dream Uma (custom skills and Spot Struggle) in 2026.')} ${a('https://github.com/alpha123/uma-skill-tools')}`],
 [L('Cavalas, skills, cards, corridas e avaliação (rank)','Umas, skills, cards, races and rating (rank)'),`UmaTools (daftuyda), GPL-3.0. ${a('https://github.com/daftuyda/UmaTools')}. ${L('Dados originais de','Original data from')} ${a('https://gametora.com/umamusume','GameTora')} ${L('e','and')} ${a('https://gamewith.jp','GameWith')}.`],
 [L('Unique Effect dos cards e a qual card cada evento pertence','Card Unique Effects and which card each event belongs to'),`${a('https://github.com/SimpleSandman/UmaMusumeMetaMasterMDB','SimpleSandman')}. ${L('Dados do jogo, propriedade da Cygames.','Game data, property of Cygames.')}`],
 [L('Ganho por treino (Deck Maker)','Training gains (Deck Maker)'),`umamusumedb, MIT. ${a('https://github.com/shiyuzi-ship-it/umamusumedb')}`],
 [L('Afinidade','Affinity'),`${a('https://gametora.com/umamusume/compatibility','GameTora')}. ${L('Dados do jogo, propriedade da Cygames.','Game data, property of Cygames.')}`],
 [L('Imagens e ícones','Images and icons'),`umamusumedb (MIT, © 2025 UmamusumeDB Contributors) ${a('https://github.com/shiyuzi-ship-it/umamusumedb')}. ${L('As artes são da Cygames e vieram do GameTora; a licença MIT não vale para elas.','The artwork belongs to Cygames and came from GameTora; the MIT license does not cover it.')}`],
 [L('Números do Spot Struggle','Spot Struggle numbers'),a('https://umamusu.wiki','umamusu.wiki')],
 [L('Fonte das letras','Font'),`M PLUS Rounded 1c, SIL Open Font License, ${a('https://fonts.google.com','Google Fonts')}`]];
const f=document.createElement('footer');f.id='credits';
f.innerHTML=`<button type="button" id="credbtn" aria-expanded="false" aria-controls="credbox"><i></i><span>${L('Créditos','Credits')}</span></button><small id="credhint">${L('Projeto de fã, não oficial, sem vínculo com a Cygames.','Unofficial fan project, not affiliated with Cygames.')}</small><p id="support">${L('Projeto em teste: pode apresentar falhas, e os resultados das simulações podem ser diferentes dos do jogo.','Test project: it may have bugs, and simulation results may differ from the game.')}<br>${L('Suporte, sugestões, reviews e melhorias:','Support, suggestions, reviews and improvements:')} <a href="mailto:vaprivateworkout@gmail.com">vaprivateworkout@gmail.com</a></p><div id="credbox" hidden><h2>${L('Créditos e direitos autorais','Credits and copyright')}</h2><p><b>Uma Musume: Pretty Derby © Cygames, Inc.</b> ${L('Personagens, artes, nomes e dados do jogo pertencem à Cygames. Este é um projeto de fã, não oficial, sem fins lucrativos, sem vínculo, patrocínio ou aprovação da Cygames.','Characters, artwork, names and game data belong to Cygames. This is an unofficial, non-commercial fan project, not affiliated with, sponsored or endorsed by Cygames.')} ${a('https://umamusume.com/fan-createdguide/',L('Regras da Cygames para obras de fãs','Cygames fan-created content guidelines'))}</p><ul>${items.map(([k,v])=>`<li><b>${k}:</b> ${v}</li>`).join('')}</ul><p>${L('O código do Dream Uma é distribuído sob a GPL-3.0-or-later, sem qualquer garantia.','The Dream Uma code is distributed under GPL-3.0-or-later, without any warranty.')} ${a('https://www.gnu.org/licenses/gpl-3.0.html',L('Texto da licença','License text'))}.</p><p>${L('Detentores de direitos: peçam a remoção de qualquer conteúdo abrindo um pedido em','Rights holders: request the removal of any content by opening an issue at')} ${a('https://github.com/TiVitorOliveira/dream-uma-knowledge/issues',L('Issues do projeto','project Issues'))}. ${L('O conteúdo será retirado.','It will be taken down.')}</p></div>`;
document.querySelector('main').after(f);
/* tira a tela de carregamento depois que o site foi desenhado */
/* baixa os pacotes de imagens um por vez; primeiro o que tem mais imagens esperando na tela */
const falta=(window.duPacks||[]).map((f,i)=>({f,r:(window.duFaixas||[])[i]||['','']}));
(function next(){if(!falta.length)return;const k=[...document.querySelectorAll('[data-img]')].map(e=>e.getAttribute('data-img')),n=falta.map(p=>k.filter(x=>x>=p.r[0]&&x<=p.r[1]).length),m=n.indexOf(Math.max(...n)),p=falta.splice(m,1)[0];
const s=document.createElement('script');s.src=p.f;s.onload=s.onerror=next;document.body.appendChild(s)})();
const sp=document.getElementById('splash');if(sp)requestAnimationFrame(()=>requestAnimationFrame(()=>{sp.classList.add('gone');setTimeout(()=>sp.remove(),170)}));
/* um clique mostra ou recolhe os créditos */
const cb=f.querySelector('#credbtn'),box=f.querySelector('#credbox');
cb.addEventListener('click',()=>{const v=box.hidden;box.hidden=!v;cb.setAttribute('aria-expanded',v);cb.classList.toggle('open',v);if(v)box.scrollIntoView({behavior:'smooth',block:'nearest'})});
})();
