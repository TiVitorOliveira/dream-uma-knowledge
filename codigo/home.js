/* ---- página inicial: banners atuais e log de versões ----
   Os textos vêm de banners.json e versoes.json, na raiz do site. Uma cópia vai dentro do index.html,
   e no site publicado o arquivo da raiz é lido na hora: basta editar o JSON para a página mudar. */
const EN='Página inicial'=='Ho'+'me',txt2=v=>!v?'':typeof v=='string'?v:(EN?v.en||v.pt:v.pt||v.en)||'';
let BAN=typeof BANNERS!='undefined'?BANNERS:{},VER=typeof VERSOES!='undefined'?VERSOES:[];
/* Global: horários em UTC. JP: horário do Japão. É como os avisos oficiais de cada servidor informam */
const hora=(s,srv)=>{const m=String(s||'').match(/^(\d{4}-\d\d-\d\d)(?:[ T](\d\d:\d\d))?/);return m?Date.parse(m[1]+'T'+(m[2]||'00:00')+':00'+(srv=='jp'?'+09:00':'Z')):NaN};
function banNow(srv,now=Date.now()){const l=(Array.isArray(BAN[srv])?BAN[srv]:[]).map(b=>({...b,a:hora(b.inicio,srv),z:hora(b.fim,srv)})).filter(b=>b.a&&b.z).sort((x,y)=>x.a-y.a);
return{on:l.filter(b=>b.a<=now&&now<=b.z).at(-1),next:l.find(b=>b.a>now),old:l.filter(b=>b.z<now).at(-1)}}
const dias=ms=>{const d=Math.floor(ms/864e5),h=Math.floor(ms/36e5);return d>1?d+' dias':h>1?h+' horas':'menos de 2 horas'};
const quando=t=>new Date(t).toLocaleString(EN?'en-US':'pt-BR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
const banPic=(k,id)=>{const x=D[k].find(y=>y[0]==id);return x?`<button type="button" class="bp ${k}" data-open="${k}.${id}"><img alt="" data-front="${k+id}" src="${T[k+id]?'data:image/webp;base64,'+T[k+id]:`img/id/${k+id}.webp`}"><b>${esc(k=='U'?x[1]:x[1].replace(/ \[.*| (SSR|SR|R)$/g,''))}</b><small>${esc(k=='U'?x[2]:x[2]+' '+(LB[x[3]]||x[3]))}</small></button>`:''};
function banner(srv){const{on,next,old}=banNow(srv),b=on||next||old,now=Date.now(),nome=srv=='jp'?'Japão':'Global';
if(!b)return`<article class="hban ${srv}"><header><h2>${nome}</h2></header><p class="hint">Nenhum banner cadastrado.</p></article>`;
const st=b==on?`<em class="live">Termina em ${dias(b.z-now)}</em>`:b==next?`<em>Começa em ${dias(b.a-now)}</em>`:'<em class="off">Encerrado</em>';
return`<article class="hban ${srv}"><header><h2>${nome}</h2>${st}</header><div class="bus">${(b.umas||[]).map(i=>banPic('U',i)).join('')}</div>${b.cards?.length?`<div class="bcs">${b.cards.map(i=>banPic('C',i)).join('')}</div>`:''}
${b.nota?`<p>${esc(txt2(b.nota))}</p>`:''}<footer>${quando(b.a)} até ${quando(b.z)} <span>(no seu horário)</span>${on&&next?`<br>Próximo: ${(next.umas||[]).map(i=>esc(D.U.find(u=>u[0]==i)?.[1]||'')).filter(Boolean).join(', ')}, ${quando(next.a)}`:''}</footer></article>`}
/* notícias da Cygames: a página é feita para celular e não abre dentro de outro site; no PC abre numa janela com largura de celular */
const NEWS='https://webview.games.umamusume.com/umamusume/contents/v/index.html#/info?p=4&c=0';
let newsWin=null;
document.addEventListener('click',e=>{const l=e.target.closest('[data-news]');if(!l||innerWidth<=700||e.ctrlKey||e.metaKey||e.shiftKey)return;const h=Math.min(920,screen.availHeight-80),w=480;
if(newsWin&&!newsWin.closed){e.preventDefault();return newsWin.focus()}
let j=null;try{j=window.open('','umanews',`popup=yes,width=${w},height=${h},left=${Math.max(0,(screen.availLeft||0)+screen.availWidth-w-60)},top=${(screen.availTop||0)+30}`)}catch(x){}
if(!j)return;e.preventDefault();try{j.opener=null}catch(x){}j.location.href=l.href;newsWin=j;j.focus()});
const homeView=()=>`<div class="home"><div class="hnews"><h3>Banners atuais</h3><a href="${NEWS}" target="_blank" rel="noopener" data-news="1">Notícias oficiais (Global)<span aria-hidden="true"> ↗</span></a></div><div class="hbs">${banner('global')}${banner('jp')}</div><h3>Ferramentas</h3><div class="hgo">${[['lib','Biblioteca','Umas, cards e skills, com filtros'],['camp','Faça uma cavala','Monte a carreira ou importe do jogo'],['race','Teste de corrida','Simule e veja onde cada skill ativa'],['sp','Otimização de SP','Descubra quais skills comprar'],['deck','Deck Maker','Monte o deck para a corrida e o cenário'],['cmp','Comparador de cards','Até 6 cards lado a lado']].map(([k,t,d])=>`<button type="button" data-go="${k}"><b>${t}</b><small>${d}</small></button>`).join('')}</div></div>`;
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){tab=g.dataset.go;render();scrollTo(0,0)}else if(e.target.closest('#verbtn'))verLog()});
function verLog(){const d=$('#verdlg');d.innerHTML=`<div class="vh"><b>Alterações do site</b><button type="button" class="vx" aria-label="Fechar">×</button></div><div class="vb">${VER.map((v,i)=>`<section><h4>v${esc(v.versao)}${i?'':' <em>versão atual</em>'}<small>${esc(v.data.split('-').reverse().join('/'))}</small></h4><ul>${(EN?v.en||v.pt:v.pt||v.en).map(t=>`<li>${esc(t)}</li>`).join('')}</ul></section>`).join('')}</div>`;
if(!d.open)d.showModal()}
const verBtn=()=>{const b=$('#verbtn');if(b&&VER[0])b.textContent='v'+VER[0].versao};
if(typeof location!='undefined'&&/^http/.test(location.protocol))for(const[f,ok,put]of[['banners.json',j=>j&&(Array.isArray(j.global)||Array.isArray(j.jp)),j=>{BAN=j;if(tab=='home')keep()}],['versoes.json',j=>Array.isArray(j)&&j[0]?.versao,j=>{VER=j;verBtn()}]])(f=='banners.json'&&window.duBan||fetch(f,{cache:'no-cache'}).then(r=>r.ok?r.json():null)).then(j=>{if(ok(j))put(j)}).catch(()=>{});
/* se o arquivo da imagem não existir, usa a do pacote */
document.addEventListener('error',e=>{const k=e.target.dataset?.front;if(!k)return;delete e.target.dataset.front;if(T[k])e.target.src='data:image/webp;base64,'+T[k];else if(IMGK.has(k)){e.target.removeAttribute('src');e.target.setAttribute('data-img',k)}},true);
$('#verdlg')?.addEventListener('click',e=>{if(e.target.id=='verdlg'||e.target.closest('.vx'))$('#verdlg').close()});
verBtn();
/* ---- reportar erro: monta o texto; quem envia é a pessoa, pelo GitHub ou por e-mail ---- */
const BUGREPO='https://github.com/TiVitorOliveira/dream-uma-knowledge/issues/new',BUGMAIL='vaprivateworkout@gmail.com';
const bugInfo=()=>`v${VER[0]?.versao||'?'} · ${tab} · ${EN?'en':'pt'} · ${innerWidth}x${innerHeight} · ${navigator.userAgent}`;
const bugText=()=>`${$('#bugtx').value.trim()}\n\n---\n${bugInfo()}`;
function bugLinks(){const t=$('#bugtx').value.trim(),ti='[bug] '+(t.split('\n')[0].slice(0,70)||tab),q=encodeURIComponent;$('#buggh').href=`${BUGREPO}?title=${q(ti)}&body=${q(bugText().slice(0,5000))}`;$('#bugml').href=`mailto:${BUGMAIL}?subject=${q('Dream Uma '+ti)}&body=${q(bugText().slice(0,1500))}`;
document.querySelectorAll('#bugdlg .bsend').forEach(x=>{x.toggleAttribute('data-off',!t);x.setAttribute('aria-disabled',!t)})}
function bugOpen(){const d=$('#bugdlg'),old=$('#bugtx')?.value||'';d.innerHTML=`<div class="vh"><b>Reportar erro</b><button type="button" class="vx" aria-label="Fechar">×</button></div><div class="vb"><label for="bugtx">O que aconteceu? Diga o que você fez e o que esperava ver.</label><textarea id="bugtx" rows="5"></textarea><p class="hint">Vai junto no texto: ${esc(bugInfo())}</p><div class="row"><a class="bsend" id="buggh" target="_blank" rel="noopener">Enviar pelo GitHub</a><a class="bsend alt" id="bugml">Enviar por e-mail</a><button type="button" id="bugcp">Copiar texto</button></div><p class="hint">O GitHub pede uma conta, e o relato fica público. E-mail: <b class="mail">${BUGMAIL}</b></p><p id="bugmsg" role="status"></p></div>`;
$('#bugtx').value=old;bugLinks();if(!d.open)d.showModal();$('#bugtx').focus()}
document.addEventListener('click',e=>{if(e.target.closest('#bugbtn'))return bugOpen();const s=e.target.closest('.bsend');if(s?.hasAttribute('data-off')){e.preventDefault();$('#bugmsg').textContent='Escreva o que aconteceu antes de enviar.';$('#bugtx').focus();return}
if(e.target.closest('#bugcp')){const ok=()=>$('#bugmsg').textContent='Texto copiado.',ruim=()=>{$('#bugtx').select();$('#bugmsg').textContent='Não consegui copiar. Copie o texto manualmente.'};try{navigator.clipboard.writeText(bugText()).then(ok,ruim)}catch(x){ruim()}}
if(e.target.id=='bugdlg'||e.target.closest('#bugdlg .vx'))$('#bugdlg').close()});
document.addEventListener('input',e=>{if(e.target.id=='bugtx'){$('#bugmsg').textContent='';bugLinks()}});
/* ---- celular: menu recolhido numa linha, com o nome da aba atual ---- */
const menuSet=v=>{const h=$('header');h.classList.toggle('open',v);$('#menubtn').setAttribute('aria-expanded',v)};
const menuNome=()=>{const b=$('#menubtn')?.querySelector('b'),on=$('#nav').querySelector('.on');if(b&&on)b.textContent=on.textContent};
if(typeof MutationObserver!='undefined')new MutationObserver(menuNome).observe($('#nav'),{childList:true});
document.addEventListener('click',e=>{if(e.target.closest('#menubtn'))menuSet(!$('header').classList.contains('open'));else if(!e.target.closest('header')||e.target.closest('#nav button,#logo'))menuSet(false);if(e.target.closest('#logo'))scrollTo(0,0)});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&$('header').classList.contains('open')){menuSet(false);$('#menubtn').focus()}});
