/* Dream Uma: escolhe o idioma, carrega o app e mostra os créditos. GPL-3.0-or-later. */
(()=>{
let lang='pt',saved=null;
try{lang=localStorage.getItem('dreamUmaLang')||lang}catch(e){}
if(/^du:/.test(window.name))lang=window.name.slice(3);
try{saved=JSON.parse(sessionStorage.getItem('dreamUmaState'))}catch(e){}
const en=lang=='en';
if(en){
 const R=[[/Energia máxima/g,'Max energy'],[/Energia/g,'Energy'],[/Humor/g,'Mood'],[/Vínculo/g,'Bond'],[/Condição/g,'Condition'],[/Dica/g,'Hint'],[/Todos os status/g,'All stats'],[/Aleatório/g,'Random'],[/Especial/g,'Special'],[/Sequência, parte/g,'Chain, part'],[/% de chance/g,'% chance'],[/cura uma condição negativa/g,'heals a negative status'],[/Sem efeito/g,'No effect']];
 const tr=v=>typeof v=='string'?R.reduce((s,[a,b])=>s.replace(a,b),v):Array.isArray(v)?v.map(tr):v;
 for(const k in D.EV)D.EV[k]=tr(D.EV[k]);D.GEN=tr(D.GEN);
 const TAG={Velocidade:'Speed','Aceleração':'Acceleration','Recuperação':'Recovery',Passiva:'Passive'};
 for(const k in D.S){const s=D.S[k];s[0]=s[0].replace(' (herdada)',' (inherited)');s[10]=s[10].map(t=>TAG[t]||t)}
 document.documentElement.lang='en';
 const b=document.querySelector('#back');b.title='Back';b.setAttribute('aria-label','Back');
 const x=document.querySelector('.x');x.title='Close';x.setAttribute('aria-label','Close');
 document.querySelector('#nav').setAttribute('aria-label','Main');
}
const s=document.createElement('script');s.textContent=document.getElementById(en?'app-en':'app-pt').textContent;document.body.appendChild(s);
if(saved){Object.assign(plan,saved.plan);Object.assign(race,saved.race);tab=saved.tab;lib=saved.lib;render();try{sessionStorage.removeItem('dreamUmaState')}catch(e){}}
const btn=document.createElement('button');btn.id='langbtn';btn.type='button';btn.textContent=en?'Português':'English';btn.lang=en?'pt-BR':'en';
btn.setAttribute('aria-label',en?'Mudar para português':'Switch to English');
btn.onclick=()=>{const next=en?'pt':'en';let ok=false;try{localStorage.setItem('dreamUmaLang',next);ok=localStorage.getItem('dreamUmaLang')==next}catch(e){}
 window.name=ok?'':'du:'+next;try{sessionStorage.setItem('dreamUmaState',JSON.stringify({plan,race,tab,lib}))}catch(e){}location.reload()};
document.querySelector('header .hin').appendChild(btn);
/* ---- créditos ---- */
const a=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t||u.replace('https://','')}</a>`,L=(pt,eng)=>en?eng:pt;
const items=[
 [L('Motor de corrida','Race engine'),`uma-skill-tools, Copyright © 2022 pecan (alpha123), GPL-3.0-or-later. ${L('Modificado para o Dream Uma (skills próprias e Spot Struggle), em 2026.','Modified for Dream Uma (custom skills and Spot Struggle) in 2026.')} ${a('https://github.com/alpha123/uma-skill-tools')}`],
 [L('Cavalas, skills, cards e corridas','Umas, skills, cards and races'),`UmaTools (daftuyda), GPL-3.0. ${a('https://github.com/daftuyda/UmaTools')}. ${L('Dados originais de','Original data from')} ${a('https://gametora.com/umamusume','GameTora')} ${L('e','and')} ${a('https://gamewith.jp','GameWith')}.`],
 [L('Afinidade','Affinity'),`${a('https://gametora.com/umamusume/compatibility','GameTora')}. ${L('Dados do jogo, propriedade da Cygames.','Game data, property of Cygames.')}`],
 [L('Imagens e ícones','Images and icons'),`umamusumedb (MIT, © 2025 UmamusumeDB Contributors) ${a('https://github.com/shiyuzi-ship-it/umamusumedb')}. ${L('As artes são da Cygames e vieram do GameTora; a licença MIT não vale para elas.','The artwork belongs to Cygames and came from GameTora; the MIT license does not cover it.')}`],
 [L('Números do Spot Struggle','Spot Struggle numbers'),a('https://umamusu.wiki','umamusu.wiki')],
 [L('Fonte das letras','Font'),`M PLUS Rounded 1c, SIL Open Font License, ${a('https://fonts.google.com','Google Fonts')}`]];
const f=document.createElement('footer');f.id='credits';
f.innerHTML=`<button type="button" id="credbtn" aria-expanded="false" aria-controls="credbox"><i></i><span>${L('Créditos','Credits')}</span></button><small id="credhint">${L('segure por 3 segundos','hold for 3 seconds')}</small><div id="credbox" hidden><h2>${L('Créditos e direitos autorais','Credits and copyright')}</h2><p><b>Uma Musume: Pretty Derby © Cygames, Inc.</b> ${L('Personagens, artes, nomes e dados do jogo pertencem à Cygames. Este é um projeto de fã, não oficial, sem fins lucrativos, sem vínculo, patrocínio ou aprovação da Cygames.','Characters, artwork, names and game data belong to Cygames. This is an unofficial, non-commercial fan project, not affiliated with, sponsored or endorsed by Cygames.')} ${a('https://umamusume.com/fan-createdguide/',L('Regras da Cygames para obras de fãs','Cygames fan-created content guidelines'))}</p><ul>${items.map(([k,v])=>`<li><b>${k}:</b> ${v}</li>`).join('')}</ul><p>${L('O código do Dream Uma é distribuído sob a GPL-3.0-or-later, sem qualquer garantia.','The Dream Uma code is distributed under GPL-3.0-or-later, without any warranty.')} ${a('https://www.gnu.org/licenses/gpl-3.0.html',L('Texto da licença','License text'))}.</p><p>${L('Detentores de direitos: peçam a remoção de qualquer conteúdo a quem publicou este site, e ele será retirado.','Rights holders: ask whoever published this site to remove any content and it will be taken down.')}</p></div>`;
document.querySelector('main').after(f);
/* segurar 3 s enche a barra e mostra os créditos; um toque fecha */
const cb=f.querySelector('#credbtn'),box=f.querySelector('#credbox');let timer=0,opened=false;
const show=v=>{box.hidden=!v;cb.setAttribute('aria-expanded',v)};
const start=()=>{if(timer||!box.hidden)return;cb.classList.add('holding');timer=setTimeout(()=>{timer=0;opened=true;cb.classList.remove('holding');show(true);box.scrollIntoView({behavior:'smooth',block:'nearest'})},3000)};
const stop=()=>{clearTimeout(timer);timer=0;cb.classList.remove('holding')};
cb.addEventListener('pointerdown',e=>{if(e.button)return;opened=false;start()});
for(const ev of['pointerup','pointerleave','pointercancel','blur'])cb.addEventListener(ev,stop);
cb.addEventListener('keydown',e=>{if(e.key!=' '&&e.key!='Enter')return;e.preventDefault();if(e.repeat)return;if(!box.hidden)return show(false);opened=false;start()});
cb.addEventListener('keyup',e=>{if(e.key==' '||e.key=='Enter'){e.preventDefault();stop()}});
cb.addEventListener('click',e=>{if(e.detail&&!opened&&!box.hidden)show(false);opened=false});
cb.addEventListener('contextmenu',e=>e.preventDefault());
})();
