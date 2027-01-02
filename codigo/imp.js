/* ===== Importar do jogo: lê prints do Umamusume (em inglês; celular ou PC) =====
   Tudo acontece no aparelho. A posição de cada coisa é medida a partir do cabeçalho verde
   (telas de detalhes) ou do painel de Skill Points (tela de compra), numa largura de 900 px. */
let campMode='';
const IMP={busy:false,msg:'',err:false,list:null,sp:'',reset:true,done:''};
const TES='https://cdn.jsdelivr.net/npm/';
let ocrW=null;
function ocrLib(){return typeof Tesseract!='undefined'?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=TES+'tesseract.js@5.1.1/dist/tesseract.min.js';s.onload=ok;s.onerror=()=>{s.remove();no(new Error('rede'))};document.head.appendChild(s)})}
async function ocrWorker(){if(ocrW)return ocrW;await ocrLib();let t;const w=await Promise.race([Tesseract.createWorker('eng',1,{workerPath:TES+'tesseract.js@5.1.1/dist/worker.min.js',corePath:TES+'tesseract.js-core@5.1.1'}),new Promise((_,no)=>t=setTimeout(()=>no(new Error('tempo')),90000))]);clearTimeout(t);await w.setParameters({tessedit_pageseg_mode:'6'});return ocrW=w}

/* imagem: tudo é medido num "celular de referência" de 900 px de largura. A janela do jogo pode estar em
   qualquer tamanho e posição (celular, tablet ou PC): acha-se uma peça conhecida e dela saem a escala (k)
   e o deslocamento (ox, oy). Os recortes saem sempre da resolução original. */
async function loadShot(file){const bmp=await createImageBitmap(file),cv=document.createElement('canvas');cv.width=bmp.width;cv.height=bmp.height;const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(bmp,0,0);return{cv,data:g.getImageData(0,0,cv.width,cv.height).data}}
function frame({cv,data},k,ox,oy){const px=(x,y)=>{const i=(Math.min(cv.height-1,Math.max(0,Math.round(oy+y*k)))*cv.width+Math.min(cv.width-1,Math.max(0,Math.round(ox+x*k))))*4;return[data[i],data[i+1],data[i+2]]};
return{cv,k,ox,oy,H:Math.round((cv.height-oy)/k),px}}
/* manchas verdes largas na parte de cima da imagem: cabeçalho da janela ou etiqueta "Skill Points" */
function greenBars({cv,data}){const W=cv.width,H=Math.round(cv.height*.6),m=new Uint8Array(W*H),out=[],stack=[];
for(let i=0;i<W*H;i++){const r=data[i*4],g=data[i*4+1],b=data[i*4+2];if(g>135&&g-b>60&&g-r>15)m[i]=1}
for(let i=0;i<W*H;i++){if(!m[i])continue;let x0=W,x1=0,y0=H,y1=0,n=0;m[i]=0;stack.push(i);
while(stack.length){const p=stack.pop(),x=p%W,y=(p-x)/W;n++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
for(const q of[x>0?p-1:-1,x<W-1?p+1:-1,p-W,p+W])if(q>=0&&q<W*H&&m[q]){m[q]=0;stack.push(q)}}
const w=x1-x0+1,h=y1-y0+1;if(w>=70&&h>=10&&w/h>4.5&&w/h<14)out.push({x:x0,y:y0,w,h,fill:n/(w*h)})}
return out.sort((a,b)=>b.w-a.w)}
const isGreen=([r,g,b])=>g>135&&g-b>60&&g-r>15;
const isBg=([r,g,b])=>Math.min(r,g,b)>232&&Math.max(r,g,b)-Math.min(r,g,b)<9;
const isGold=([r,g,b])=>r>215&&g>145&&b<150&&r-b>90;
const sat=([r,g,b])=>Math.max(r,g,b)-Math.min(r,g,b);
/* trechos seguidos em que o teste vale */
function runs(y0,y1,test,min){const out=[];let s=-1;for(let y=y0;y<=y1;y++){const v=y<y1&&test(y);if(v&&s<0)s=y;if(!v&&s>=0){if(y-s>=min)out.push([s,y]);s=-1}}return out}

/* recorte em preto e branco, ampliado, para o leitor. light = texto branco sobre cor */
function textCanvas(sh,x,y,w,h,light){const{cv,k,ox,oy}=sh,z=2.4,c=document.createElement('canvas'),W=Math.round(w*z),H=Math.round(h*z),P=24;c.width=W+P*2;c.height=H+P*2;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';g.drawImage(cv,ox+x*k,oy+y*k,w*k,h*k,P,P,W,H);
const im=g.getImageData(P,P,W,H),d=im.data,lum=new Uint8Array(W*H),hist=new Array(256).fill(0);for(let i=0;i<W*H;i++){const j=i*4;lum[i]=(d[j]*299+d[j+1]*587+d[j+2]*114)/1000;hist[lum[i]]++}
let acc=0,med=0;while(med<255&&(acc+=hist[med])<W*H*.6)med++;
const ink=new Uint8Array(W*H);for(let i=0;i<W*H;i++){const j=i*4,t=light==='r_dk'?lum[i]<138:light?Math.min(d[j],d[j+1],d[j+2])>188:lum[i]<med-Math.max(38,med*.27);ink[i]=t?1:0;d[j]=d[j+1]=d[j+2]=t?0:255}
g.putImageData(im,P,P);return{c,ink,W,H,z}}
async function readText(sh,x,y,w,h,light){const t=textCanvas(sh,x,y,w,h,light),wk=await ocrWorker(),r=await wk.recognize(t.c);return{text:r.data.text.replace(/\s+/g,' ').trim(),t}}
/* recorte colorido pequeno, mostrado na revisão */
function thumb(sh,x,y,w,h){const c=document.createElement('canvas');c.width=Math.round(w*.6);c.height=Math.round(h*.6);c.getContext('2d').drawImage(sh.cv,sh.ox+x*sh.k,sh.oy+y*sh.k,w*sh.k,h*sh.k,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.8)}

/* o leitor não distingue ○ de ◎: olha o último símbolo da última linha e vê se há algo no meio */
function circleMark({ink,W,H}){const rows=runs(0,H,y=>{for(let x=0;x<W;x++)if(ink[y*W+x])return true;return false},14);if(!rows.length)return'';const[y0,y1]=rows.at(-1),cols=runs(0,W,x=>{for(let y=y0;y<y1;y++)if(ink[y*W+x])return true;return false},3);if(cols.length<2)return'';
const[x0,x1]=cols.at(-1),r=runs(y0,y1,y=>{for(let x=x0;x<x1;x++)if(ink[y*W+x])return true;return false},1);if(!r.length)return'';const a=r[0][0],b=r.at(-1)[1],w=x1-x0,h=b-a;if(w<22||h<22||w/h<.8||w/h>1.25)return'';
const count=(fx,fy,s)=>{let n=0;const cx=x0+w*fx,cy=a+h*fy,rx=Math.max(1,w*s),ry=Math.max(1,h*s);for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)n+=ink[y*W+x]||0;return n};
/* cantos vazios e bordas cheias = círculo */
if(count(.08,.08,.05)||count(.92,.92,.05)||!count(.5,.05,.08)||!count(.05,.5,.08))return'';return count(.5,.5,.2)>3?'◎':'○'}

const key=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'');
function lev(a,b){let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]==b[j-1]?0:1));p=c}return p[b.length]}
const simi=(a,b)=>a&&b?1-lev(a,b)/Math.max(a.length,b.length):0;
const inhName=/\s*\((herdada|inherited)\)$/;
const bare=i=>D.S[i][0].replace(inhName,'').replace(/[○◎×]/g,'').trim();
const unbare=s=>s.replace(/\bLvl?\.?\s*\d+\s*$/i,'').replace(/\s+[Oo0©®@Q°]{1,2}\)?\s*$/,'');
/* cls: cor do card (branca, dourada, única, evoluída), comprável ou nada (qualquer) */
const clsOk={r_w:i=>D.S[i][2]==1,r_g:i=>D.S[i][2]==2,r_u:i=>D.S[i][2]>=3&&D.S[i][2]<6,r_e:i=>D.S[i][2]==6,r_buy:i=>D.S[i][1]>0};
function findSkill(text,cls,mark){const q=key(unbare(text)),full=key(text);if(q.length<3)return null;
const all=Object.keys(D.S).filter(i=>!D.S[i][0].includes('×'));
const score=i=>{const n=key(bare(i));return Math.max(simi(q,n),simi(full,n))};
const best=l=>l.reduce((b,i)=>{const v=score(i);return v>b.v?{i,v}:b},{i:null,v:0});
let r=best(cls?all.filter(clsOk[cls]):all);if(r.v<.62&&cls!='r_buy'){const o=best(all);if(o.v>r.v+.1)r=o}
if(r.v<.6)return null;
/* mesma família de nome: decide entre ○ e ◎ */
const same=all.filter(i=>bare(i)==bare(r.i)&&D.S[i][2]==D.S[r.i][2]);
let id=r.i;if(same.length>1){const want=mark||(/[©®@]\s*$/.test(text)?'◎':'○');id=same.find(i=>D.S[i][0].includes(want))||same.find(i=>D.S[i][0].includes('○'))||r.i}
return{id:+id,v:r.v}}

const PINK=[['turf',0],['dirt',1],['sprint',2],['mile',3],['medium',4],['long',5],['frontrunner',6],['pacechaser',7],['latesurger',8],['endcloser',9]];
function findRace(text){const q=key(text.replace(/\bS\.?\s*$/,'Stakes').replace(/\bC\.?\s*$/,'Cup'));let b={r:-1,v:0};RSP.forEach((x,r)=>{const n=key(x[0]),v=Math.max(simi(q,n),n.includes('japanesederby')?simi(q,'japanesederby'):0);if(v>b.v)b={r,v}});return b.v>=.82?b:null}
const scenarioSpark=t=>/finale|concert|unity\s*cup|ignited|grand\s*live|trackblazer|masters|climax\s*series|food\s*festival|l.?arc/i.test(t);

function hue([r,g,b]){const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;if(!d)return 0;const h=M==r?((g-b)/d)%6:M==g?(b-r)/d+2:(r-g)/d+4;return(h*60+360)%360}
/* letra de aptidão pela cor */
function aptLetter(sh,cx,cy){const n={};let tot=0;for(let y=cy-15;y<=cy+15;y++)for(let x=cx-13;x<=cx+13;x++){const p=sh.px(x,y);if(sat(p)<70)continue;const h=hue(p),g=h<17?'A':h<34?'A':h<62?'S':h<165?'C':h<222?'D':h<262?'F':h<312?'E':'B';n[g]=(n[g]||0)+1;tot++}
return tot<40?'G':Object.keys(n).sort((a,b)=>n[b]-n[a])[0]}

/* no PC o painel "Career Profile" também tem cabeçalho verde: volta todos os candidatos, do mais parecido ao menos */
function findDetails(raw,bars){const l=[];for(const b of bars){if(b.w/b.h<9||b.fill<.8)continue;const k=b.w/880,sh=frame(raw,k,b.x-10*k,b.y-240*k);
/* confirma pela faixa verde dos status, logo abaixo */
const n=[40,205,372,540,706].filter(x=>isGreen(sh.px(x,600))).length;if(n>=4)l.push({sh,n})}return l.sort((a,b)=>b.n-a.n).map(x=>x.sh)}
function findShop(raw,bars){for(const b of bars){if(b.w/b.h>8||b.fill<.65)continue;const k=b.w/191,sh=frame(raw,k,b.x-387.5*k,b.y-599.5*k);
/* à direita da etiqueta: painel claro com o número em laranja */
let orange=0;for(let x=660;x<800;x+=3)for(let y=603;y<=627;y+=3){const p=sh.px(x,y);if(p[0]>190&&p[2]<150&&p[1]<200)orange++}
if(orange>3&&sh.px(840,614).every(v=>v>195))return sh}return null}

function findUma(title,name){const n=key(name),t=key(title);let b={u:null,v:0};for(const u of D.U){const v=simi(n,key(u[1]))*2+simi(t,key(u[2]));if(v>b.v)b={u,v}}return b.v>=1.7?b.u:null}
/* quem é dona de uma única (serve para nomear cavala e avós pela spark verde) */
function uniqueOwner(id){const s=D.S[id];if(!s)return null;const o=s[2]>=3&&s[2]<6?id:Object.keys(D.S).find(i=>D.S[i][8]==id);const u=o&&D.S[o][7]?.[0];return D.U.find(x=>x[0]==u)||null}

async function parseDetails(sh,hy){
const out={kind:'',uma:null,name:'',stats:null,apt:null,skills:[],sparks:[],ulv:0,star:0,uniq:0};
const vet=[60,330,620].map(x=>isGreen(sh.px(x,hy+648))),career=!vet.some(Boolean)&&(isGreen(sh.px(60,hy+753))||isGreen(sh.px(870,hy+753)));
if(!vet.some(Boolean)&&!career)return null;
out.kind=career?'k_car':'k_vet';
const nm=(await readText(sh,career?420:398,hy+(career?124:92),career?350:395,career?94:102,career?'r_dk':false)).text,m=nm.match(/[\[\({|]\s*(.+?)\s*[\]\)}|]\s*(.+)/);
out.name=m?m[2].trim():nm;out.uma=findUma(m?m[1]:'',out.name);
out.stats=[];for(let i=0;i<5;i++){const t=(await readText(sh,32+i*167.5+66,hy+376,100,58,false)).text.replace(/[Oo]/g,'0').replace(/[lI|]/g,'1'),v=+(t.match(/\d{2,4}/)||[0])[0];out.stats.push(v>0&&v<=2500?v:0)}
if(!out.stats.some(Boolean))out.stats=null;
out.apt=[[336,480],[495,480],[336,530],[495,530],[654,530],[813,530],[336,580],[495,580],[654,580],[813,580]].map(([x,y])=>aptLetter(sh,x,hy+y));
if(career){let n=0;for(let i=0;i<5;i++)if(isGold(sh.px(120+i*30,hy+293)))n++;out.star=n}
const skillsTab=career?isGreen(sh.px(870,hy+753)):vet[0],inspTab=!career&&vet[1],y0=hy+(career?795:696),y1=hy+1345;
if(skillsTab){for(const col of[38,455]){/* um risco claro no meio do card (brilho) não pode parti-lo em dois */
const rows=runs(y0,y1,y=>{let n=0,t=0;for(let x=col+262;x<col+394;x+=8){t++;if(!isBg(sh.px(x,y)))n++}return n/t>.8},12).reduce((l,r)=>{const p=l.at(-1);if(p&&r[0]-p[1]<=4&&r[1]-p[0]<=80)p[1]=r[1];else l.push(r);return l},[]).filter(([a,b])=>b-a>=56);
for(const[a,b]of rows){const my=(a+b)/2,right=sh.px(col+318,b-9),left=sh.px(col+105,b-9),hr=hue(right),hl=hue(left);
let cls='r_w';if(sat(right)>45&&hr>25&&hr<60)cls='r_g';if(sat(right)>30&&(hr>300||hr<10))cls='r_e';if(hl>80&&hl<230&&sat(left)>20&&(hr>255||hr<10))cls='r_u';
const h=Math.min(b-a,74),{text,t}=await readText(sh,col+62,my-h/2+4,cls=='r_u'?262:330,h-10,false),mark=circleMark(t),f=findSkill(text,cls,mark);
if(cls=='r_u'){const l=(await readText(sh,col+322,my-20,76,40,false)).text.match(/([1-6])\s*\D*$/);if(l)out.ulv=+l[1];if(f)out.uniq=f.id}
out.skills.push({id:f?.id||0,text,got:true,thumb:thumb(sh,col,a,402,b-a),unique:cls=='r_u'})}}}
if(inspTab){for(const col of[173,520]){const rows=runs(y0,y1,y=>{let n=0,t=0;for(let x=col+8;x<col+300;x+=9){t++;if(!isBg(sh.px(x,y)))n++}return n/t>.75},46);
for(const[a,b]of rows){const p=sh.px(col+296,a+12),h=hue(p),s=sat(p),type=s<35?'white':h>180&&h<235?'blue':h>300||h<10?'pink':h>60&&h<130?'green':'white';
let stars=0;for(const dx of[-29,0,29]){let gold=false;for(let y=b-7;y<=b+5&&!gold;y++)if(isGold(sh.px(col+167+dx,y)))gold=true;if(gold)stars++}
const{text,t}=await readText(sh,col+40,a+4,290,32,type!='white');
out.sparks.push({type,s:stars||1,text,mark:type=='white'?circleMark(t):'',y:a,col,thumb:thumb(sh,col,a,335,b-a+10)})}}
out.sparks.sort((a,b)=>Math.abs(a.y-b.y)<20?a.col-b.col:a.y-b.y)}
return out}

/* etiqueta da dica: "Hint Lvl 3" (ou Max) e, na linha de baixo, "30% OFF!" */
function hintLv(t){if(/\bm[ao]x/i.test(t))return 5;const l=t.match(/L\w*\s*([1-5])\b/i);if(l)return+l[1];const p=t.match(/([1234][05])\s*%/);return p?({10:1,20:2,30:3,35:4,40:5})[p[1]]||0:0}
async function parseShop(sh,sy){
const out={kind:'k_shop',uma:null,name:'',stats:null,apt:null,skills:[],sparks:[],ulv:0,star:0,uniq:0,sp:null};
{/* o SP é laranja: isola a cor antes de ler */
const wk=await ocrWorker(),c=textCanvas(sh,640,sy-28,190,56,false),g=c.c.getContext('2d');g.drawImage(sh.cv,sh.ox+640*sh.k,sh.oy+(sy-28)*sh.k,190*sh.k,56*sh.k,24,24,c.W,c.H);const im=g.getImageData(24,24,c.W,c.H),d=im.data;
for(let i=0;i<d.length;i+=4){const on=d[i]>190&&d[i+2]<150&&d[i+1]<200;d[i]=d[i+1]=d[i+2]=on?0:255}g.putImageData(im,24,24);const t=(await wk.recognize(c.c)).data.text.replace(/[Oo]/g,'0').match(/\d+/);if(t)out.sp=+t[0]}
const icons=runs(Math.round(sy)+70,sh.H-150,y=>[72,78,140,146].filter(x=>sat(sh.px(x,y))>70).length>1,74);
for(const[a]of icons){/* a etiqueta rosa "Obtained" fica no lugar do custo */
let top=-1;for(let y=a-40;y<a+130&&top<0;y++){const p=sh.px(686,y);if(p[0]>190&&p[1]<120&&p[2]>60&&p[2]<170)top=y}
const got=top>=0,ic=got?top-30:a,{text}=await readText(sh,168,ic-52,440,42,false);
/* o card colorido (arco-íris) é a única da própria cavala; os outros são skills que se compram */
const rainbow=got&&[120,300,450,620,800].map(x=>hue(sh.px(x,ic-48))).some(h=>h>90&&h<230),f=findSkill(text,rainbow?'r_u':'r_buy',''),row={id:f?.id||0,text,got,cost:0,hint:0,thumb:thumb(sh,55,ic-58,590,56),unique:false};
if(!got){const c=(await readText(sh,694,a+20,76,44,false)).text.replace(/[Oo]/g,'0').match(/\d{2,4}/);row.cost=c?+c[0]:0;
const o=sh.px(668,a-28);if(o[0]>200&&o[1]>100&&o[1]<200&&o[2]<110){row.hint=hintLv((await readText(sh,672,a-48,128,24,true)).text)||hintLv((await readText(sh,668,a-52,136,52,true)).text)}}
else if(f&&rainbow){row.unique=true;out.uniq=f.id}
if(row.id||text.length>3)out.skills.push(row)}
return out}

async function parseShot(file){const raw=await loadShot(file),bars=greenBars(raw),p=findShop(raw,bars);if(p)return parseShop(p,614);for(const d of findDetails(raw,bars)){const r=await parseDetails(d,240);if(r)return r}return null}

/* junta as sparks de vários prints (rolagens) pelo trecho que se repete */
const spKey=x=>x.type+key(x.text).slice(0,9)+x.s;
function stitch(seqs){let l=seqs.filter(s=>s.length).map(s=>s.slice());const over=(a,b)=>{for(let n=Math.min(a.length,b.length);n>=2;n--){let same=0;for(let i=0;i<n;i++)if(simi(spKey(a[a.length-n+i]),spKey(b[i]))>.75)same++;if(same>=Math.ceil(n*.8))return n}return 0};
const inside=(a,b)=>{for(let s=0;s+b.length<=a.length;s++){let same=0;b.forEach((x,i)=>{if(simi(spKey(a[s+i]),spKey(x))>.75)same++});if(same>=Math.ceil(b.length*.8))return true}return false};
for(;;){let best=null;for(let i=0;i<l.length;i++)for(let j=0;j<l.length;j++){if(i==j)continue;if(inside(l[i],l[j])){best={i,j,n:l[j].length,sub:true};break}const n=over(l[i],l[j]);if(n&&(!best||!best.sub&&n>best.n))best={i,j,n}}
if(!best)break;if(!best.sub)l[best.i]=l[best.i].concat(l[best.j].slice(best.n));l.splice(best.j,1)}
return l.sort((a,b)=>(a[0].type=='blue'?0:1)-(b[0].type=='blue'?0:1)).flat()}
/* cada bloco começa na spark azul: 1º a própria cavala, depois as duas de origem (avós) */
function people(sparks){const out=[];for(const x of sparks){if(x.type=='blue'){out.push({uma:null,blue:-1,bs:0,pink:-1,ps:0,green:0,gs:0,white:[],races:[],skip:[]})}const p=out.at(-1);if(!p)continue;
if(x.type=='blue'){p.blue=ST.map(key).reduce((b,n,i)=>simi(key(x.text),n)>b.v?{i,v:simi(key(x.text),n)}:b,{i:-1,v:.45}).i;p.bs=x.s}
else if(x.type=='pink'){p.pink=PINK.reduce((b,[n,i])=>simi(key(x.text),n)>b.v?{i,v:simi(key(x.text),n)}:b,{i:-1,v:.45}).i;p.ps=x.s}
else if(x.type=='green'){const f=findSkill(x.text,'r_u');if(f){p.green=f.id;p.gs=x.s;p.uma=uniqueOwner(f.id)}else p.skip.push(x.text)}
else{const race=findRace(x.text),f=findSkill(x.text,'r_w',x.mark);if(race&&(!f||race.v>=f.v))p.races.push({r:race.r,s:x.s});else if(f&&f.v>.74&&!scenarioSpark(x.text))p.white.push({id:f.id,s:x.s,thumb:x.thumb});else p.skip.push(x.text)}}
return out.slice(0,3)}

/* um bloco por cavala encontrada */
function group(shots){const list=[],find_=s=>list.find(g=>s.uma&&g.uma==s.uma&&(!s.stats||!g.stats||s.stats.join()==g.stats.join()));
const ord=[...shots].sort((a,b)=>(a.kind=='k_shop')-(b.kind=='k_shop'));
for(const s of ord){if(!s.uma&&s.uniq)s.uma=uniqueOwner(s.uniq);
let g=find_(s);if(!g&&s.kind=='k_shop')g=list.find(x=>x.kind.has('k_car'))||(list.length==1&&!list[0].seqs.length?list[0]:null);
if(!g){g={uma:s.uma,name:s.name,stats:null,apt:null,skills:[],seqs:[],ulv:0,star:0,sp:null,kind:new Set()};list.push(g)}
g.kind.add(s.kind);g.uma||=s.uma;if(s.stats){g.stats||=s.stats.slice();s.stats.forEach((v,i)=>g.stats[i]||=v)}g.apt||=s.apt;g.ulv||=s.ulv;g.star||=s.star;if(s.sp!=null)g.sp=s.sp;if(s.sparks.length)g.seqs.push(s.sparks);
if(s.uniq&&!g.star&&s.kind=='k_vet')g.star=D.S[s.uniq][2]==3?1:3;
for(const k of s.skills){const old=k.id&&g.skills.find(x=>x.id==k.id);if(!old)g.skills.push({...k,on:!!k.id});else{old.got||=k.got;old.cost||=k.cost;old.hint||=k.hint}}}
const vets=list.filter(g=>g.seqs.length);let p=0;
for(const g of list){g.people=people(stitch(g.seqs));g.dest=list.length==1||g.kind.has('k_shop')||g.kind.has('k_car')?'me':g.seqs.length&&p<2&&vets.length>1?'p'+p++:'x'}
if(!list.some(g=>g.dest=='me')&&!list.some(g=>g.dest[0]=='p')&&list[0])list[0].dest='me';
return list}

async function importShots(files){if(IMP.busy)return;const l=[...files].filter(f=>/^image\//.test(f.type)).slice(0,30);if(!l.length)return;
IMP.busy=true;IMP.err=false;IMP.list=null;IMP.done='';const say=t=>{IMP.msg=t;const p=$('#iprog');if(p)p.textContent=t};say('Preparando o leitor (só na primeira vez demora mais)…');keep();
const shots=[];let bad=0;
try{await ocrWorker();for(let i=0;i<l.length;i++){say(`Lendo a foto ${i+1} de ${l.length}…`);let s=null;try{s=await parseShot(l[i])}catch(x){console.warn(x)}s?shots.push(s):bad++}
if(!shots.length){IMP.err=true;IMP.msg='Não reconheci nenhuma dessas fotos. Use prints inteiros, sem cortar, das telas listadas abaixo.'}
else{IMP.list=group(shots);IMP.sp=String(IMP.list.find(g=>g.sp!=null)?.sp??'');IMP.msg=bad?`${bad} foto(s) não reconhecida(s).`:''}}
catch(x){console.warn(x);ocrW=null;IMP.err=true;IMP.msg='O leitor de fotos não carregou. Confira a internet; neste endereço ele também pode ser bloqueado pelo navegador.'}
IMP.busy=false;keep()}

/* preenche a criação com o que foi conferido */
function applyImport(){const me=IMP.list.find(g=>g.dest=='me');
const skillName=id=>[...find.S].find(([,i])=>i==id)?.[0]||'';
if(me&&IMP.reset){for(const k of Object.keys(plan))delete plan[k];Object.assign(plan,JSON.parse(PLAN0));OPT.res=null;OPT.msg='';OPT.sp=''}
if(me){const u=me.uma;if(u){plan.uma=un(u);plan.star=me.star?star(u,me.star):null}
if(me.ulv)plan.ulv=me.ulv;if(me.stats)plan.final=me.stats.map(v=>v||'');if(me.apt)plan.finalApt=me.apt.slice();
const shop=me.kind.has('k_shop'),picked=me.skills.filter(k=>k.on&&k.id&&!k.unique),extra=plan.extra||(plan.extra=[]),imp=plan.imp||(plan.imp=[]),add=id=>{if(!calc().H[id]){if(!extra.includes(id))extra.push(id);imp.push(id)}};
const fl=fastSeen(picked);if(fl!=null)fastSet('plan',fl);
for(const k of picked){let id=k.id;const ev=D.EVO[id];if(ev){add(+ev[0]);if(k.got){plan.buy[ev[0]]=1;(plan.up||(plan.up={}))[ev[0]]=String(id)}continue}
add(id);if(k.got)plan.buy[id]=1;else if(k.cost){const lv=[0,1,2,3,4,5].find(n=>hintPrice(id,n,plan.fast)==k.cost),h=plan.hint||(plan.hint={});h[id]=k.hint||lv||0;if(hintPrice(id,h[id],plan.fast)!=k.cost)(plan.cost||(plan.cost={}))[id]=k.cost;else delete plan.cost?.[id]}}
/* na tela de compra, só o que aparece nela pode ser comprado agora */
if(shop){const seen=new Set(picked.map(k=>String(D.EVO[k.id]?.[0]||k.id)));plan.skip={};for(const i in calc().H)if(!seen.has(i)&&!plan.buy[i])plan.skip[i]=1}
if(IMP.sp!=='')OPT.sp=IMP.sp}
for(const g of IMP.list){if(g.dest[0]!='p')continue;const n=+g.dest[1],p=par();p.on=1;if(g.uma)p.uma=un(g.uma);
const fill=(o,x)=>{if(x.blue>=0){o.blue=x.blue;o.bs=x.bs}if(x.pink>=0){o.pink=x.pink;o.ps=x.ps}if(x.green){const u=x.uma,own=u&&Object.keys(D.S).filter(i=>D.S[i][7].includes(u[0])&&D.S[i][2]>=3&&D.S[i][2]<6).at(-1);o.green=skillName(own||x.green);o.gs=x.gs}o.white=x.white.map(w=>({id:w.id,s:w.s}));o.races=x.races.map(r=>({...r}))};
const[a,...gps]=g.people;if(a)fill(p,a);if(!p.green&&g.uma)p.green=skillName(Object.keys(D.S).find(i=>D.S[i][7].includes(g.uma[0])&&D.S[i][2]>=3&&D.S[i][2]<6));
gps.slice(0,2).forEach((x,m)=>{const o=p.gp[m];o.on=1;if(x.uma)o.uma=un(x.uma);fill(o,x)});plan.parents[n]=p}
IMP.list=null;campMode='manual';statTab=me?.stats?'B':'A';cmsg='Fotos importadas. Confira os dados antes de levar para a corrida.';cerr=false;keep();scrollTo(0,0)}

const iSel=(attr,val,opts)=>`<select ${attr}>${opts.map(([v,t])=>`<option value="${v}" ${String(v)==String(val)?'selected':''}>${esc(t)}</option>`).join('')}</select>`;
function impReview(){const umas=[['','Não identificada'],...D.U.map(u=>[u[0],un(u)])];
return IMP.list.map((g,n)=>{const me=g.dest=='me',par_=g.dest[0]=='p',sk=g.skills.filter(k=>!k.unique);
return`<div class="icard"><div class="ihead">${img('U',g.uma?.[0])}<div><label>Cavala${iSel(`data-iuma="${n}"`,g.uma?.[0]??'',umas)}</label><label>Usar como${iSel(`data-idest="${n}"`,g.dest,[['me','Minha cavala'],['p0','Parente 1'],['p1','Parente 2'],['x','Não usar']])}</label></div></div>
${g.dest=='x'?'':me?`${g.stats?`<h4>Status</h4><div class="istats">${ST.map((s,i)=>`<label>${s}<input type="number" min="0" max="2500" data-istat="${n}.${i}" value="${g.stats[i]||''}"></label>`).join('')}</div>`:''}${g.apt?`<h4>Aptidões</h4><div class="istats apts">${APT.map((a,i)=>`<label>${a}${iSel(`data-iapt="${n}.${i}"`,g.apt[i],[...LV].reverse().map(x=>[x,x]))}</label>`).join('')}</div>`:''}
<h4>Skills (${sk.filter(k=>k.on).length})</h4>${sk.length?`<ul class="iskills">${g.skills.map((k,i)=>k.unique?'':`<li class="${k.id?'':'miss'}"><input type="checkbox" data-ion="${n}.${i}" aria-label="Incluir" ${k.on?'checked':''} ${k.id?'':'disabled'}><img src="${k.thumb}" alt=""><span><input list="dS" data-isk="${n}.${i}" aria-label="Skill lida" value="${esc(k.id?D.S[k.id][0]:'')}" placeholder="Não reconhecida: digite"><small>${k.got?'<span>Comprada</span>':`<span>Disponível</span>${k.cost?` · ${k.cost} SP`:''}${k.hint?` · Lv ${k.hint}`:''}`}</small></span></li>`).join('')}</ul>`:'<p class="hint">Nenhuma skill nas fotos desta cavala.</p>'}`
:par_?(g.people.length?g.people.map((p,m)=>`<div class="iperson"><b>${m?`Avó ${m}`:'Sparks da cavala'}${p.uma?': '+esc(p.uma[1]):''}</b><p>${[p.blue>=0?`${ST[p.blue]} ${p.bs}★`:'',p.pink>=0?`${APT[p.pink]} ${p.ps}★`:'',p.green?`${esc(bare(p.green))} ${p.gs}★`:'',...p.white.map(w=>`${esc(sn(w.id))} ${w.s}★`),...p.races.map(r=>`${esc(RSP[r.r][0])} ${r.s}★`)].filter(Boolean).join(' · ')}</p>${p.skip.length?`<p class="hint"><span>Fora da conta</span>: ${esc(p.skip.join(', '))}</p>`:''}</div>`).join(''):'<p class="warn">Sem a aba Inspiration não dá para ler as sparks deste parente.</p>'):''}</div>`}).join('')+
`<div class="iapply">${IMP.list.some(g=>g.dest=='me'&&g.kind.has('k_shop'))?`<label>SP disponível<input type="number" id="isp" min="0" max="9999" value="${esc(IMP.sp)}"></label>`:''}<label class="chk"><input type="checkbox" data-ireset="1" ${IMP.reset?'checked':''}>Começar a criação do zero</label><button type="button" class="on" data-iapply="1">Usar estes dados</button></div>`}

function impChooser(){return`<div class="ichoose"><button type="button" data-cmode="import"><b>Importar do jogo</b><span>Envie prints e o site preenche a cavala</span></button><button type="button" data-cmode="manual"><b>Modo avançado</b><span>Monte tudo na mão: cavala, parentes e cards</span></button></div>`}
function impView(){const pub=typeof location!='undefined'&&/claude|anthropic/.test(location.hostname);
return`<div class="imp"><button type="button" class="lnk" data-cmode="">← Voltar</button><h2>Importar do jogo</h2>
${pub?'<p class="warn">Aqui dentro o navegador pode bloquear o leitor. Se não carregar, use o site público: <a href="https://tivitoroliveira.github.io/dream-uma-knowledge/">tivitoroliveira.github.io/dream-uma-knowledge</a></p>':''}
<label class="idrop${IMP.busy?' off':''}"><b>Escolher fotos</b><span>Pode selecionar várias de uma vez</span><input type="file" accept="image/*" multiple data-ifiles="1" ${IMP.busy?'disabled':''}></label>
${IMP.msg?`<p class="${IMP.err?'warn':'hint'}" role="status" id="iprog">${IMP.msg}</p>`:''}
${IMP.list?impReview():`<div class="ihelp"><p>Telas que o site entende, com o jogo em inglês (celular ou PC):</p><ul><li><b>Detalhes da cavala</b>, aba Skills: status, aptidões e skills (um print por rolagem).</li><li><b>Detalhes da cavala</b>, aba Inspiration: sparks dela e das origens, para usar como parente.</li><li><b>Tela de comprar skills</b> da carreira: SP, custos, dicas e o que já foi obtido.</li></ul><p class="hint">As fotos são lidas no seu aparelho e não são enviadas a lugar nenhum. Sempre confira o resultado antes de usar.</p></div>`}</div>`}

document.addEventListener('click',e=>{const m=e.target.closest('[data-cmode]');if(m){campMode=m.dataset.cmode;keep();scrollTo(0,0);return}if(e.target.closest('[data-iapply]'))applyImport()});
document.addEventListener('input',e=>{const d=e.target.dataset;if(e.target.id=='isp')IMP.sp=e.target.value;if(d.istat){const[n,i]=d.istat.split('.');IMP.list[n].stats[i]=+e.target.value}});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;if(d.ifiles){const f=[...t.files];t.value='';return importShots(f)}if(!IMP.list)return;
const at=v=>{const[n,i]=v.split('.');return[IMP.list[n],+i]};
if(d.iuma!=null){IMP.list[d.iuma].uma=D.U.find(u=>u[0]==t.value)||null}
else if(d.idest!=null){if(t.value!='x')for(const g of IMP.list)if(g.dest==t.value)g.dest='x';IMP.list[d.idest].dest=t.value}
else if(d.iapt){const[g,i]=at(d.iapt);g.apt[i]=t.value;return}
else if(d.ion){const[g,i]=at(d.ion);g.skills[i].on=t.checked}
else if(d.isk){const[g,i]=at(d.isk),k=g.skills[i],id=find.S.get(t.value)||findSkill(t.value,'')?.id||0;k.id=id;k.on=!!id}
else if(d.ireset){IMP.reset=t.checked;return}else return;keep()});
/* a aba de criação abre na escolha: importar ou modo avançado */
const manualView=campaign;
campaign=function(){return campMode=='import'?impView():campMode=='manual'?`<button type="button" class="lnk iback" data-cmode="">← Importar ou modo avançado</button>`+manualView():impChooser()};

/* ===== Corrida: skills à venda lidas por print ===== */
const SHOP={busy:false,msg:'',err:false,miss:[]};
const HDC=[0,10,20,30,35,40],hintPrice=(id,h,fast)=>Math.floor(D.S[id][1]*(100-HDC[h]-(fast?10:0))/100);
/* Fast Learner: 10% do preço base, somado ao desconto da dica */
const fastBox=(k,on)=>`<label class="ck fastbox" title="${'Tira 10% do preço base de cada skill, somado ao desconto da dica'}"><input type="checkbox" data-fast="${k}" ${on?'checked':''} ${OPT.busy||SHOP.busy?'disabled':''}>Fast Learner</label>`;
/* preço que não sai da fórmula (dourada com a branca junto, ou digitado): tira ou devolve 10% da soma dos preços base */
const lowOf=id=>Object.keys(D.S).map(Number).filter(x=>x!=id&&famOf(x)==famOf(id)&&tier(x)==0&&D.S[x][1]>0&&!sn(x).includes('×')&&lvl({id:x})<lvl({id}));
const fastPart=(id,own)=>Math.round([id,...lowOf(id).filter(x=>!own.has(x))].reduce((n,x)=>n+D.S[x][1],0)/10);
/* preço sem dica como no jogo: a dourada e a ◎ já trazem junto as de baixo que faltam */
const fullPrice=(id,own)=>[id,...lowOf(id).filter(x=>!own.has(x))].reduce((n,x)=>n+hintPrice(x,0,race.fast),0);
/* os prints já trazem o preço com desconto: compara com a dica lida para saber se havia Fast Learner */
function fastSeen(l){let a=0,b=0;for(const k of l)if(k.id&&!k.got&&k.cost&&k.hint&&tier(k.id)==0){if(k.cost==hintPrice(k.id,k.hint))a++;else if(k.cost==hintPrice(k.id,k.hint,true))b++}return b>a&&b>1?true:a>b?false:null}
function fastSet(k,on){if(k=='plan'){if(!!plan.fast==on)return;const own=new Set(Object.keys(plan.buy).map(Number));for(const id in plan.cost||{})plan.cost[id]=Math.max(0,plan.cost[id]+(on?-1:1)*fastPart(+id,own));if(on)plan.fast=1;else delete plan.fast;return}
if(!!race.fast==on)return;const i=optSide(),had=OPT.res&&OPT.modo=='rate';optUndo(i);const own=new Set(shopOwn(i));for(const x of race.shop||[]){const was=x.cost;x.cost=x.alt&&x.alt[0]==was?x.alt[1]:tier(x.id)!=1&&was==hintPrice(x.id,x.hint||0,!on)?hintPrice(x.id,x.hint||0,on):Math.max(0,was+(on?-1:1)*fastPart(x.id,own));x.alt=[x.cost,was]}
if(on)race.fast=1;else delete race.fast;OPT.res=null;OPT.old=null;OPT.msg='';return had}
document.addEventListener('change',e=>{const k=e.target.dataset.fast;if(!k)return;const again=fastSet(k,e.target.checked);keep();if(again)optimize();$(`[data-fast="${k}"]`)?.focus({preventScroll:true})});
const shopBtn=()=>`<label class="filebtn shopimg">Importar skills por print<input type="file" accept="image/*" multiple data-shopimg="1" ${SHOP.busy||OPT.busy?'disabled':''}></label>`;
const shopStatus=()=>SHOP.msg?`<p class="${SHOP.err?'warn':'hint'}" role="status" id="sprog">${SHOP.msg}</p>`:'';
/* o que a cavala já tem: as skills da corrida que não estão à venda */
const shopOwn=i=>{const s=sideObj(i);return s.skills.map(Number).filter(id=>!s.shop?.some(x=>x.id==id||x.sim==id))};
const shopMine=i=>shopOwn(i).filter(id=>id!=sideObj(i).uniq&&D.S[id]).map(id=>({id,sim:id,fam:famOf(id),buy:[id]}));
const shopOptions=l=>l.filter(x=>!x.off).map(x=>({id:x.id,sim:x.sim||x.id,fam:famOf(x.id),buy:[x.id],cost:x.cost}));
function shopAdd(id){const l=race.shop||(race.shop=[]);if(!l.some(x=>x.id==id)){l.push({id,cost:fullPrice(id,new Set(shopOwn(0))),hint:0});race.skills=race.skills.filter(k=>+k!=id)}}
/* leva para a lista o que a cavala criada ainda pode comprar, com os descontos das dicas */
function shopFromPlan(){if(plan.fast)race.fast=1;else delete race.fast;const c=calc(),mine=boughtOpts(c);race.shop=optOptions(c).filter(o=>!plan.skip?.[o.id]&&!plan.buy[o.id]&&!mine.some(x=>x.fam==o.fam&&lvl(x)>=lvl(o))).map(o=>({id:o.id,sim:o.sim,cost:o.cost,hint:c.lv(o.id)}));race.skills=race.skills.filter(k=>!race.shop.some(x=>x.id==+k));SHOP.msg='';SHOP.miss=[];OPT.res=null;OPT.msg=''}
/* skills que podem ativar na corrida, no estilo e nas condições escolhidas; fora as que dependem de sorteio ou de posição que o estilo não faz */
const PULL={na:true};
function raceSkills(){const old={...an},k=STRAT.indexOf(race.strategy);Object.assign(an,{i:+race.name||0,st:race.strategy,ground:+race.ground,weather:+race.weather,season:+race.season});let z;try{z=anZones().m}finally{for(const x in an)delete an[x];Object.assign(an,old)}
return[...z.keys()].filter(id=>{const s=D.S[id];return id<900000&&s[2]<3&&s[1]>0&&(!PULL.na||s[3])&&z.get(id).r.length&&D.F[id][1].some(a=>[a[1],a[2]].filter(Boolean).join('&').split('@').some(c=>!/post_number|popularity|random_lot|same_skill|is_exist_chara|fan_count|running_style_(count_same|equal)/.test(c)&&lobFits(c,k)))})}
function shopPull(add){optUndo(0);const ids=new Set(raceSkills()),l=race.shop||(race.shop=[]),own=new Set(shopOwn(0));let n=0;
for(const x of l){x.off=!ids.has(x.id);if(!x.hint&&x.cost==hintPrice(x.id,0,race.fast)){x.cost=fullPrice(x.id,own);delete x.alt}}
if(add)for(const id of ids)if(!own.has(id)&&!l.some(x=>x.id==id)){l.push({id,cost:fullPrice(id,own),hint:0});n++}
l.sort((a,b)=>!!a.off-!!b.off);OPT.res=null;OPT.old=null;SHOP.err=false;SHOP.msg=`${l.filter(x=>!x.off).length} skills marcadas para ${GL[race.strategy]} nesta corrida${n?`, ${n} novas`:''}.`;SHOP.miss=[]}
/* 3 melhores únicas para herdar nesta corrida: mede cada versão herdada, sem mexer na lista nem no SP */
const INH={busy:false,msg:'',res:null};
const inhKey=()=>JSON.stringify([{...race,shop:0,rival:0,skills:shopOwn(0),fast:0},PULL.na]);
async function inhRun(){if(INH.busy||OPT.busy)return;const key=inhKey(),stop={};INH.busy=true;INH.res=null;INH.msg='Medindo…';keep();
try{const z=(()=>{const old={...an};Object.assign(an,{i:+race.name||0,st:race.strategy,ground:+race.ground,weather:+race.weather,season:+race.season});try{return anZones().m}finally{for(const x in an)delete an[x];Object.assign(an,old)}})(),k=STRAT.indexOf(race.strategy),me=find.U.get(race.uma)?.[1];
const dono=new Map();for(const i in D.S){const h=D.S[i][8];if(h&&D.S[i][7]?.length)dono.set(+h,D.S[i][7])}
const have=new Set(race.skills.map(Number)),l=[...z.keys()].filter(id=>dono.has(id)&&!have.has(id)&&(!PULL.na||D.S[id][3])&&z.get(id).r.length&&!dono.get(id).some(u=>D.U.find(x=>x[0]==u)?.[1]==me)&&D.F[id][1].some(a=>[a[1],a[2]].filter(Boolean).join('&').split('@').some(c=>!/post_number|popularity|random_lot|same_skill|is_exist_chara|fan_count/.test(c)&&lobFits(c,k))));
const base=[...new Set([...(race.uniq?[+race.uniq]:[]),...shopOwn(0)])],med=async(ids,N)=>{const s={...race,skills:base},b=simulate(s,null,N).runs,o=[];for(let n=0;n<ids.length;n++){if(!(n%4)){const p=$('#inhp');INH.msg=`Medindo ${n+1} de ${ids.length}…`;if(p)p.textContent=INH.msg;await new Promise(q=>setTimeout(q));if(inhKey()!=key)throw stop}const w=simulate(s,[...base,ids[n]],N);if(!w.miss.includes(ids[n]))o.push({id:ids[n],v:avg(w.runs.map((x,i)=>(b[i].raw-x.raw)*x.tr.at(-1)[2]/2.5))})}return o.sort((a,b)=>b.v-a.v)};
const top=(await med(l,11)).slice(0,10),fim=(await med(top.map(x=>x.id),80)).filter(x=>x.v>.02).slice(0,3);INH.res={key,l:fim.map(x=>({...x,de:dono.get(x.id)[0]}))};INH.msg=fim.length?'':'Nenhuma única herdada ajuda nesta corrida.'}
catch(x){INH.msg=x===stop?'Algo mudou durante o cálculo. Calcule de novo.':'Não foi possível calcular: '+x.message}INH.busy=false;keep()}
function inhBox(){const r=INH.res?.key==inhKey()?INH.res:null;return`<section class="optbox inhbox"><h3>Únicas para herdar</h3><p class="hint">As 3 que mais ajudam nesta corrida com o seu estilo. Não entram na conta do SP.</p><div class="row"><button type="button" data-inh="1" ${INH.busy||OPT.busy?'disabled':''}>Sugerir as 3 melhores</button></div><p id="inhp" class="hint" role="status">${INH.busy||r||!INH.res?esc(INH.msg):''}</p>${r?.l.length?`<ol class="inhl">${r.l.map(x=>{const u=D.U.find(q=>q[0]==x.de);return`<li><span class="lobpic">${img('U',x.de)}</span><div>${sk(x.id)}<small>${esc(u?u[1]:'')} · +${f(x.v)} <span>corpos</span> · ${D.S[x.id][1]} SP</small></div></li>`}).join('')}</ol>`:''}</section>`}
document.addEventListener('click',e=>{if(e.target.closest('[data-inh]'))inhRun()});
const pullBar=()=>`<div class="row pull"><button type="button" class="on" data-pull="1" ${OPT.busy||SHOP.busy?'disabled':''}>Puxar skills desta corrida</button>${race.shop?.length?`<button type="button" data-pull="0" ${OPT.busy||SHOP.busy?'disabled':''}>Marcar só as desta corrida</button>`:''}<label class="ck"><input type="checkbox" data-pullna="1" ${PULL.na?'checked':''}>Só o que já saiu no Global</label></div><p class="hint">Traz as que podem ativar na pista, no estilo e nas condições escolhidas, incluindo as genéricas. Preço sem dica: ajuste se tiver.</p>`;
document.addEventListener('change',e=>{if(e.target.dataset.pullna)PULL.na=e.target.checked});
document.addEventListener('click',e=>{const b=e.target.closest('[data-pull]');if(!b||OPT.busy||SHOP.busy)return;shopPull(b.dataset.pull=='1');keep()});
/* depois da análise, a lista vem por importância: o quanto cada skill rende sozinha (corpos ou pontos) */
let shopOrd='imp';
function shopRank(l,r,ord='imp'){const rate=r?.modo=='rate',m=new Map((r?.solo||[]).map(o=>[o.sim,o])),buy=new Set((r?.rows||[]).map(o=>o.sim)),min=rate?1:.03;
const a=l.map((x,n)=>{const o=m.get(x.sim||x.id),v=x.off?null:o?.one??null;return{x,n,v,ok:v!=null&&v>=min,buy:!x.off&&buy.has(x.sim||x.id),per:v==null?0:v/Math.max(1,x.cost)}});
{const k=ord=='per'?'per':'v';if(r)a.sort((p,q)=>q.ok-p.ok||(p.ok?q[k]-p[k]:(q.v!=null)-(p.v!=null)||!!p.x.off-!!q.x.off||p.n-q.n))}
const pos=new Map([...a].filter(o=>o.ok).sort((p,q)=>ord=='per'?q.per-p.per:q.v-p.v).map((o,k)=>[o.n,k+1]));
return a.map(o=>({...o,pos:pos.get(o.n),txt:!r||o.x.off?'':o.v==null?(o.x.cost>r.sp?'Acima do seu SP':'Não medida'):!o.ok?'Sem ganho':rate?`+${o.v} <span>pontos</span>`:`+${f(o.v)} <span>corpos</span>`}))}
const optCur=()=>{const i=optSide(),r=OPT.res;return r&&r.i==i&&(r.key==optKey(i)||optAdded(i)&&r.key2==optKey(i))?r:null};
function drawRank(){const r=optCur();if(!r)return pop('<p class="hint">A lista, a cavala ou a corrida mudou. Calcule de novo.</p>','Ranking das skills');const rate=r.modo=='rate',l=shopRank(race.shop||[],r,shopOrd),on=l.filter(o=>o.ok),no=l.filter(o=>!o.ok&&!o.x.off),top=Math.max(...on.map(o=>o.v),.01);
pop(`<p class="verdict">${rate?`<b class="erank mini t-${rankTone(r.before.rank)}">${r.before.rank}</b> ${fmt(r.before.total)} → <b class="erank mini t-${rankTone(r.after.rank)}">${r.after.rank}</b> ${fmt(r.after.total)}`:`<span>Ganho estimado</span>: <b>${f(r.total)} <span>corpos</span></b>`} · <span>SP usado</span>: <b>${r.used}</b> / ${r.sp}</p>
<div class="row"><div class="seg" role="group" aria-label="Ordenar">${[['imp','Importância'],['per','Por SP gasto']].map(([k,n])=>`<button type="button" data-shopord="${k}" class="${shopOrd==k?'on':''}" aria-pressed="${shopOrd==k}">${n}</button>`).join('')}</div><label class="ck"><input type="checkbox" data-rkbuy="1" ${rkBuy?'checked':''}>Só as da melhor compra</label></div>
<p class="hint">${rate?'Importância: quantos pontos de rating cada uma dá sozinha.':'Importância: quantos corpos cada uma rende sozinha nesta corrida.'} <b class="buyt">Comprar</b> <span>marca as da melhor compra.</span></p>
<ol class="rkl">${on.filter(o=>!rkBuy||o.buy).map(o=>`<li class="${o.buy?'buy':''}"><b class="rkn">#${o.pos}</b><button type="button" class="sk k${cl(D.S[o.x.id])}" data-open="S.${o.x.id}">${sic(o.x.id)}<span>${esc(sn(o.x.id))}</span></button><div class="rkv"><i style="width:${Math.max(3,o.v/top*100)}%"></i><span><b>+${rate?o.v:f(o.v)}</b> <span>${rate?'pontos':'corpos'}</span></span><small>${o.x.cost} SP · ${f(o.per*100)} <span>por 100 SP</span></small></div>${o.buy?'<b class="buyt">Comprar</b>':''}</li>`).join('')}</ol>
${no.length&&!rkBuy?`<details class="rkno"><summary>${no.length} <span>sem posição</span></summary><p>${no.map(o=>`${esc(sn(o.x.id))} (<span>${o.txt}</span>)`).join(', ')}</p></details>`:''}`,'Ranking das skills')}
let rkBuy=false;
document.addEventListener('click',e=>{const b=e.target.closest('[data-shopord]');if(b){shopOrd=b.dataset.shopord;drawRank()}else if(e.target.closest('[data-rank]'))go({t:'rank'})});
document.addEventListener('change',e=>{if(e.target.dataset.rkbuy){rkBuy=e.target.checked;drawRank()}});
function shopList(i,r){const l=sideObj(i).shop;return`<div class="shop${r?' ranked':''}"><div class="shead"><b><span>Skills à venda</span> (${l.filter(x=>!x.off).length}/${l.length})</b><button type="button" class="lnk" data-shopclear="1">Limpar lista</button></div>${r&&l.length?`<div class="row rkbar"><button type="button" class="on" data-rank="1">Ver ranking das skills</button></div><p class="hint"><b class="buyt">Comprar</b> <span>marca as da melhor compra.</span></p>`:''}${l.length?`<ul>${shopRank(l,r).map(({x,n,pos,buy})=>`<li class="${x.guess?'guess':''}${buy?' buy':''}${r&&!pos?' low':''}">${r?`<b class="rkn">${pos?'#'+pos:'–'}</b>`:''}<input type="checkbox" data-shopon="${n}" aria-label="Avaliar ${esc(sn(x.id))}" ${x.off?'':'checked'}><button type="button" class="sk k${cl(D.S[x.id])}" data-open="S.${x.id}" data-tip="${x.id}">${sic(x.id)}<span>${esc(sn(x.id))}</span></button><small>${x.hint?`Lv ${x.hint}`:''}</small><label><input type="number" min="0" max="999" inputmode="numeric" data-shopcost="${n}" aria-label="SP de ${esc(sn(x.id))}" value="${x.cost}"> SP</label><button type="button" class="x" data-shopdel="${n}" aria-label="Remover ${esc(sn(x.id))}">×</button></li>`).join('')}</ul>`:'<p class="hint">Nenhuma skill à venda na lista.</p>'}${l.some(x=>x.guess)?'<p class="warn">Custo em destaque não foi lido no print: confira antes de calcular.</p>':''}${SHOP.miss.length?`<p class="warn">Linhas não reconhecidas (adicione com "+ Skill para avaliar"):</p><div class="smiss">${SHOP.miss.map(t=>`<img src="${t}" alt="">`).join('')}</div>`:''}</div>`}
async function shopImport(files){if(SHOP.busy||OPT.busy)return;const l=[...files].filter(f=>/^image\//.test(f.type)).slice(0,20);if(!l.length)return;
const i=optSide(),say=t=>{SHOP.msg=t;const p=$('#sprog');if(p)p.textContent=t};SHOP.busy=true;SHOP.err=false;say('Preparando o leitor (só na primeira vez demora mais)…');keep();
const shots=[];let bad=0;
try{await ocrWorker();for(let n=0;n<l.length;n++){say(`Lendo a foto ${n+1} de ${l.length}…`);let s=null;try{s=await parseShot(l[n])}catch(x){console.warn(x)}s?.kind=='k_shop'?shots.push(s):bad++}
if(!shots.length){SHOP.err=true;SHOP.msg='Não reconheci a tela de comprar skills. Use um print inteiro, com o jogo em inglês.'}
else{const s=sideObj(i),fl=fastSeen(shots.flatMap(x=>x.skills));if(fl!=null)fastSet('race',fl);const list=(s.shop||[]).map(x=>({...x})),miss=[];let got=0,sp=null;
for(const sh of shots){if(sh.sp!=null)sp=sh.sp;for(const k of sh.skills){
if(k.unique){if(!s.skills.map(Number).includes(k.id))s.skills.unshift(k.id);s.uniq||=k.id;continue}
if(!k.id){if(!k.got)miss.push(k.thumb);continue}
if(D.EVO[k.id])continue;
const at=list.findIndex(x=>x.id==k.id);
if(k.got){if(at>=0)list.splice(at,1);if(!s.skills.map(Number).includes(k.id)){s.skills.push(k.id);got++}continue}
const h=k.hint||(k.cost?[0,1,2,3,4,5].find(v=>hintPrice(k.id,v,race.fast)==k.cost)||0:0),row={id:k.id,cost:k.cost||hintPrice(k.id,h,race.fast),hint:h};if(!k.cost)row.guess=1;
if(at<0)list.push(row);else if(k.cost)list[at]={...row,hint:row.hint||list[at].hint}}}
/* uma skill à venda não pode já estar entre as que a cavala tem */
s.skills=s.skills.filter(id=>!list.some(x=>x.id==+id));
s.shop=list;SHOP.miss=miss;if(sp!=null)OPT.sp=String(sp);OPT.res=null;OPT.msg='';rres=null;
SHOP.msg=`${list.length} skills à venda na lista.`+(got?` ${got} já obtidas foram para as skills da cavala.`:'')+(bad?` ${bad} foto(s) não reconhecida(s).`:'')}}
catch(x){console.warn(x);ocrW=null;SHOP.err=true;SHOP.msg='O leitor de fotos não carregou. Confira a internet; neste endereço ele também pode ser bloqueado pelo navegador.'}
SHOP.busy=false;keep()}
function shopGot(r,o){optUndo(r.i);const s=sideObj(r.i),n=s.shop.findIndex(x=>x.id==o.id);if(n<0)return;const paid=s.shop[n].cost,own=shopOwn(r.i);s.shop.splice(n,1);s.skills=[...new Set([...r.base,...own,o.sim])];OPT.sp=String(Math.max(0,r.sp-paid));rres=null;return optimize()}
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;if(d.shopimg){const f=[...t.files];t.value='';return shopImport(f)}
const l=race.shop;if(!l)return;
if(d.shopon!=null){const x=l[d.shopon];x.off=!t.checked;keep()}else if(d.shopcost!=null){const x=l[d.shopcost];x.cost=Math.max(0,Math.floor(+t.value)||0);delete x.guess;keep()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-shopdel],[data-shopclear]');if(!b||OPT.busy)return;const s=sideObj(optSide());
if(b.dataset.shopclear){delete s.shop;SHOP.msg='';SHOP.miss=[]}else s.shop.splice(+b.dataset.shopdel,1);keep()});

/* ===== Comparador de support cards: até 6 lado a lado ===== */
const cmpAt=(c,n)=>'lv'+(CAP[c[2]]+5*cmp.lb[n]);
const cmpVal=(k,v)=>k=='hint_levels'?'Lv '+v:v+(PCT.includes(k)?'%':'');
let cmpSeen=new Map();
/* ordem fixa das linhas; só aparecem os status que algum card escolhido tem */
const CMPROWS=['friendship_bonus','motivation_bonus','training_bonus','initial_bond','specialty_priority','hint_levels','hint_frequency','race_bonus','fan_bonus',...['speed','stamina','power','guts','wisdom'].map(s=>s+'_bonus'),...['speed','stamina','power','guts','wisdom'].map(s=>'initial_'+s)];
function cmpView(){const seen=new Map(),mark=(key,v)=>{seen.set(key,v);return cmpSeen.has(key)&&cmpSeen.get(key)!==v?'chg':''};
const slots=cmp.sel.map((v,n)=>({n,c:find.C.get(v)})),full=slots.filter(x=>x.c);
const base=(x,k)=>x.c?uqBase(x.c,k,cmpAt(x.c,x.n)):0,plus=(x,k)=>x.c&&uqOnAt(x.c,cmpAt(x.c,x.n))?uqOf(x.c).add[k]||0:0,val=(x,k)=>base(x,k)+plus(x,k),keys=[...CMPROWS,...Object.keys(BN).filter(k=>!CMPROWS.includes(k))].filter(k=>full.some(x=>val(x,k)));
const rows=keys.map(k=>{const v=slots.map(x=>val(x,k)),f=full.map(x=>v[x.n]),top=Math.max(0,...f),diff=f.length>1&&f.some(y=>y!=top);
return`<tr><th title="${esc(DS[k]||'')}">${esc(BN[k])}</th>${slots.map(x=>{if(!x.c)return'<td></td>';const best=diff&&v[x.n]==top;return`<td class="${best?'best':''} ${mark(x.n+'|'+k,v[x.n]+'|'+best)}">${base(x,k)?cmpVal(k,base(x,k)):plus(x,k)?'–':''}${plus(x,k)?` <em class="uqv">(${uqPct(k,plus(x,k))})</em>`:''}</td>`}).join('')}</tr>`}).join('');
const head=slots.map(x=>x.c?`<td class="chead"><button type="button" class="cthumb" data-slot="C|cmp.sel.${x.n}" title="Trocar">${img('C',x.c[0])}<b>${esc(x.c[1].replace(/ \[.*| (SSR|SR|R)$/g,''))}</b></button><button type="button" class="cx" data-cmpdel="${x.n}" aria-label="Remover ${esc(x.c[1])}">×</button></td>`
:`<td class="chead"><button type="button" class="cthumb add" data-slot="C|cmp.sel.${x.n}"><i>+</i><b>Escolher</b></button></td>`).join('');
const lbs=slots.map(x=>x.c?`<td class="clb"><div role="group" aria-label="Limit break">${[1,2,3,4].map(i=>`<button type="button" data-cmplb="${x.n}.${i}" class="${cmp.lb[x.n]>=i?'on':''}" aria-label="Limit break ${i}" aria-pressed="${cmp.lb[x.n]>=i}">◆</button>`).join('')}</div><small>Lv ${CAP[x.c[2]]+5*cmp.lb[x.n]}</small></td>`:'<td></td>').join('');
/* skills: uma linha por skill, uma coluna por card, com as repetidas primeiro */
const sk={};full.forEach(x=>{[[5,'●'],[8,'★']].forEach(([f,s])=>[...new Set(x.c[f])].forEach(i=>{if(D.S[i])((sk[i]||(sk[i]={}))[x.n]??=[]).push(s)}))});
const ids=Object.keys(sk).sort((a,b)=>Object.keys(sk[b]).length-Object.keys(sk[a]).length||(D.S[b][2]==2)-(D.S[a][2]==2)||sn(a).localeCompare(sn(b)));
const skills=`<section class="cmps"><div>${full.length?`<table><thead><tr><th><span>Skills</span> (${ids.length})<small>● dica · ★ evento</small></th>${full.map(x=>`<td title="${esc(x.c[1])}">${img('C',x.c[0])}</td>`).join('')}</tr></thead><tbody>${ids.map(i=>`<tr><th><button type="button" class="sk k${cl(D.S[i])}" data-open="S.${i}" data-tip="${i}">${sic(i)}<span>${esc(sn(i))}</span></button></th>${full.map(x=>`<td>${sk[i][x.n]?.join('')||''}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'<p class="hint">Escolha um card para ver as skills.</p>'}</div></section>`;
const html=`<div class="cmpw"><div class="cmpg"><section class="scrollx"><table class="cmpt"><colgroup><col class="c0">${slots.map(()=>'<col>').join('')}</colgroup><tr class="chr"><th><span>Comparador</span></th>${head}</tr><tr><th>Limit break</th>${lbs}</tr>
${full.length?`<tr class="uqrow"><th>Unique Effect</th>${slots.map(x=>`<td>${x.c&&uqOf(x.c).has?(uqOf(x.c).miss?'Ainda sem descrição':uqOf(x.c).tx.map(esc).join('<br>')):''}</td>`).join('')}</tr><tr class="uqleg"><th>Como ler</th><td colspan="6"><div>10% <span>é o status do card.</span> <em class="uqv">(+5%)</em> <span>é o que o Unique Effect soma, no máximo dele. O destaque verde conta os dois.</span></div></td></tr>`:''}
${rows}
<tr><th>Detalhes</th>${slots.map(x=>`<td>${x.c?`<button type="button" class="lnk" data-cmpinfo="${x.n}" aria-label="Detalhes ${esc(x.c[1])}">↗</button>`:''}</td>`).join('')}</tr></table></section>${skills}</div></div>`;cmpSeen=seen;return html}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cmplb]');if(!b)return;const[n,i]=b.dataset.cmplb.split('.').map(Number);cmp.lb[n]=cmp.lb[n]==i?i-1:i;keep();$(`[data-cmplb="${n}.${i}"]`)?.focus({preventScroll:true})});
document.addEventListener('click',e=>{const b=e.target.closest('[data-cmpinfo],[data-cmpdel]');if(!b)return;const d=b.dataset;
if(d.cmpdel!=null){cmp.sel[+d.cmpdel]='';return keep()}
const n=+d.cmpinfo,c=find.C.get(cmp.sel[n]);if(c)go({t:'d',k:'C',id:c[0],lv:cmpAt(c,n),tab:0})});

/* ===== Debuffers: outras cavalas da corrida que soltam debuff em você =====
   Cada cópia é uma skill separada, com teste de Wit e posição próprios. As condições que dependem de quem solta
   (estilo, colocação, bloqueio) saem; ficam as da corrida (distância, fase, tempo). A chance de atingir cobre o resto. */
let debOpen=false;
const DEBSTY={nige:'Nige',senko:'Senkou',sashi:'Sasi',oikomi:'Oikomi'},DEBT=[9,21,22,27,31];
const debFx=id=>(D.F[id]?.[1]||[]).flatMap(a=>a[3]).filter(e=>DEBT.includes(e[0])&&e[1]<0&&![1,19,20,21,23].includes(e[2]));
const debHp=id=>Math.max(0,...(D.F[id]?.[1]||[]).map(a=>a[3].filter(e=>e[0]==9&&e[1]<0&&e[2]!=1).reduce((n,e)=>n-e[1],0)))/1e4;
const debStyle=id=>{const x=JSON.stringify(D.F[id]?.[1]||'').match(/running_style_count_(\w+?)_otherself/);return x?DEBSTY[x[1]]:''};
const debIds=()=>Object.keys(D.F).map(Number).filter(i=>D.S[i]&&debFx(i).length).sort((a,b)=>debHp(b)-debHp(a)||sn(a).localeCompare(sn(b)));
function debCond(c){return c.split('@').map(b=>{const k=b.split('&').filter(x=>/^(distance_type|phase|phase_\w+|distance_rate|distance_rate_after_random|accumulatetime|ground_type|is_finalcorner|is_finalcorner_random|is_last_straight_onetime|is_lastspurt|corner|course_distance)[=<>!]/.test(x)).map(x=>x=='phase==1'?'phase_random==1':x=='phase>=2'?'phase_random==2':x=='phase==0'?'phase_random==0':x);
return k.some(x=>/^(phase|distance_rate|is_|corner)/.test(x))?k.join('&'):[...k,'phase_random==1'].join('&')}).join('@')}
/* por que este debuff não vale agora ('' = vale) */
/* 564 (única da Gold Ship de verão, também herdada) ativa uma dourada ignorando as condições, num ponto da segunda metade */
const debGold=id=>D.S[id][2]==2||D.S[id][2]==6;
function debWhy(id,style,g){if(g&&debGold(id))return'';const r=D.R[race.name||0],t=catOf(r),all=D.F[id][1].map(a=>[a[1],a[2]].filter(Boolean).join('&')).join('@').split('@');const dt=all.map(b=>b.match(/distance_type==(\d)/)?.[1]);if(dt.every(x=>x&&+x!=t))return'Só funciona em '+[...new Set(dt)].map(x=>['','Sprint','Mile','Medium','Long'][x]).join('/');
const gt=all.map(b=>b.match(/ground_type==(\d)/)?.[1]);if(gt.every(x=>x&&+x!=r[4]))return'Só funciona em '+(r[4]==1?'Dirt':'Turf');const st=debStyle(id);if(st&&st!=style)return'Só atinge '+GL[st];return''}
function debLoad(style,list){const out=[];(list||[]).forEach(x=>{if(!D.F[x.id]||!debFx(x.id).length||debWhy(x.id,style,x.g))return;for(let n=0;n<Math.min(9,+x.n||0);n++){const key='deb'+x.id+(x.g?'g':'')+'.'+n;
SKX[key]={alternatives:D.F[x.id][1].map(a=>({baseDuration:a[0],precondition:'',condition:x.g?'distance_rate_after_random==50':debCond([a[1],a[2]].filter(Boolean).join('&')),effects:a[3].filter(e=>DEBT.includes(e[0])&&e[1]<0&&![1,19,20,21,23].includes(e[2])).map(([type,modifier])=>({type,modifier,target:4}))})).filter(a=>a.effects.length),rarity:1,wisdomCheck:D.F[x.id][0]?1:0};if(x.g)SKX[key].alternatives.length=1;
out.push({key,id:x.id,hp:debHp(x.id)})}});return out}
const debWhat=id=>{const h=debHp(id),v=debFx(id).filter(e=>e[0]!=9);return[h?'−'+f(h*100,h*100%1?2:0)+'% HP':'',v.length?(v.some(e=>e[0]==31)?'reduz a aceleração':'reduz a velocidade'):''].filter(Boolean).join(' · ')};
function debPanel(){const l=race.deb||[],s=sideObj(0),n=l.reduce((a,x)=>a+(debWhy(x.id,s.strategy,x.g)?0:x.n),0),tot=l.reduce((a,x)=>a+(debWhy(x.id,s.strategy,x.g)?0:x.n*debHp(x.id)),0);
return`<details class="debp" ${debOpen||l.length?'open':''}><summary><b>Debuffers na corrida</b> <span>${n?`<span>Ativos</span>: ${n} · −${f(tot*100,1)}% HP`:'Nenhum'}</span></summary>
<p class="hint">Coloca outras cavalas soltando debuff em você. Cada cópia tem a própria chance de ativar e ativa em um ponto sorteado.</p>
${l.map((x,i)=>{const w=debWhy(x.id,s.strategy,x.g);return`<div class="debr${w?' off':''}"><button type="button" class="sk k${cl(D.S[x.id])}" data-open="S.${x.id}">${sic(x.id)}<span>${esc(sn(x.id))}</span></button><small>${w?`<b class="debw">${w}</b>`:debWhat(x.id)}</small>${debGold(x.id)?`<label class="ck" title="${'Ativada pela 564 Escapades da Gold Ship de verão: ignora distância, estilo e posição, e ativa em um ponto da segunda metade'}"><input type="checkbox" data-deb564="${i}" ${x.g?'checked':''}>Com 564</label>`:''}<span class="debq"><button type="button" data-debn="${i}.-1" aria-label="Menos um">−</button><b>${x.n}</b><button type="button" data-debn="${i}.1" aria-label="Mais um" ${x.n>8?'disabled':''}>+</button></span></div>`}).join('')}
<div class="row"><button type="button" class="on" data-debadd="1">+ Adicionar debuff</button><button type="button" data-debpre="1">Lobby pesado de exemplo</button>${l.length?'<button type="button" data-debclear="1">Tirar debuffers</button>':''}${l.length?`${sel('race.debHit','Chance de te atingir',[[100,'100%'],[75,'75%'],[50,'50%'],[25,'25%']],race.debHit??100)}<label>Wit dos debuffers<input type="number" min="100" max="2000" data-k="race.debWit" value="${race.debWit??1000}"></label>`:''}</div></details>`}
function drawDeb(){pop('<div class="row"><input id="debq" placeholder="Buscar debuff" aria-label="Buscar debuff"></div><p class="hint">Os que não funcionam nesta corrida ou não atingem o seu estilo aparecem no fim.</p><div id="debl"></div>','Adicionar debuff');debList('')}
function debList(q){const m=q.toLowerCase(),st=sideObj(0).strategy,l=debIds().filter(i=>(sn(i)+D.S[i][4]).toLowerCase().includes(m)).map(i=>[i,debWhy(i,st)]).sort((a,b)=>!!a[1]-!!b[1]);$('#debl').innerHTML=l.map(([i,w])=>{const n=(race.deb||[]).find(x=>x.id==i)?.n;return`<div class="debr${w?' off':''}"><button type="button" class="sk k${cl(D.S[i])}" data-debpick="${i}">${sic(i)}<span>${esc(sn(i))}</span></button><small>${w?`<b class="debw">${w}${debGold(i)?' · com 564 funciona':''}</b>`:debWhat(i)}</small><b class="debn">${n?'×'+n:''}</b></div>`}).join('')||'<p>Nada encontrado</p>'}
const debPut=(id,n,g)=>{const l=race.deb||(race.deb=[]),x=l.find(x=>x.id==id);if(x)x.n=Math.min(9,x.n+n);else l.push(g?{id,n,g:1}:{id,n});race.deb=l.filter(x=>x.n>0)};
/* exemplo por distância: os debuffs de HP mais comuns que valem na corrida e no estilo atuais */
function debPreset(){const t=catOf(D.R[race.name||0]),st=sideObj(0).strategy,sty={Nige:[200831,200841],Senkou:[200861,200871],Sasi:[200891,200901],Oikomi:[200921,200931]}[st]||[];race.deb=[];for(const[i,n,g]of[...(t==4?[[201161,2,1],[201221,1]]:t==3?[[201161,2]]:[]),...(t==4?[]:[[201441,1]]),...sty.map(i=>[i,1])])if(D.F[i])debPut(i,n,g)}
const debLite=x=>({out:x.out,spurt:x.spurt,raw:x.raw,hp:x.hp,v:x.tr.at(-1)[2]});
const debResult=()=>rres?.sides.some(s=>s.ndeb)?`<div id="debres" class="debres">${debResultIn()}</div>`:'';
function debResultIn(){const R=rres;if(!R?.sem)return'<p class="hint">Calculando a resistência em 200 corridas…</p>';const p=(l,k)=>Math.round(100*l.filter(x=>x[k]).length/l.length)+'%';
return`<h4>Resistência aos debuffs (200 corridas)</h4><div class="scrollx"><table class="rt"><tr><th></th><th>Sem debuff</th><th>Com debuff</th></tr>${R.sides.map((s,i)=>{const a=R.sem[i],b=R.big[i];if(!a||!b)return'';const lost=avg(a.map((x,n)=>(b[n].raw-x.raw)*x.v/2.5)),t=R.sides[1]?`${i+1}. ${esc(s.name)}: `:'';return`<tr><th>${t}<span>Chegou com HP</span></th><td>${100-parseInt(p(a,'out'))}%</td><td><b>${100-parseInt(p(b,'out'))}%</b></td></tr><tr><th>${t}<span>Last spurt completo</span></th><td>${p(a,'spurt')}</td><td><b>${p(b,'spurt')}</b></td></tr><tr><th>${t}<span>Corpos perdidos pelos debuffs</span></th><td></td><td><b>${f(Math.max(0,lost))}</b></td></tr>`}).join('')}</table></div>`}
document.addEventListener('toggle',e=>{if(e.target.classList?.contains('debp'))debOpen=e.target.open},true);
document.addEventListener('change',e=>{const i=e.target.dataset.deb564;if(i==null)return;if(e.target.checked)race.deb[i].g=1;else delete race.deb[i].g;keep()});
document.addEventListener('input',e=>{if(e.target.id=='debq')debList(e.target.value)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-debadd],[data-debpick],[data-debn],[data-debpre],[data-debclear]');if(!b)return;const d=b.dataset;debOpen=true;
if(d.debadd)return go({t:'deb'});if(d.debpick){const i=+d.debpick;debPut(i,1,debGold(i)&&debWhy(i,sideObj(0).strategy));debList($('#debq').value);keep();return}
if(d.debn){const[i,n]=d.debn.split('.').map(Number);debPut(race.deb[i].id,n)}else if(d.debpre)debPreset();else race.deb=[];keep()});

/* ===== Lobby completo: CM (9 cavalas) ou Team Trials (12), 3 do seu time e o resto contra =====
   Cada cavala corre sozinha no motor, na mesma pista, levando os debuffs de todas as outras; a colocação sai do tempo.
   Bloqueio e disputa de posição entre elas não são simulados. */
const LOB={fmt:'cm',sp:3000,ini:2,ali:0,na:true,mine:true,busy:false,msg:'',res:null,open:false},LOBH=3,LOBN=100;
const lobSig=()=>JSON.stringify([race.uma,race.stats,race.strategy,race.skills,race.apt,race.name,race.ground,race.weather,race.season,race.mood,race.debHit]);
/* preço com dica Lv 3, somando as de baixo da mesma família (○ antes do ◎, branca antes da dourada) */
const lobCost=id=>Object.keys(D.S).map(Number).filter(x=>famOf(x)==famOf(id)&&(D.S[x][2]==1||x==id)&&D.S[x][1]>0&&!sn(x).includes('×')&&(x==id||lvl({id:x})<lvl({id}))).reduce((n,x)=>n+hintPrice(x,LOBH),0);
/* condições de colocação que o estilo quase nunca cumpre (o motor aceita todas) */
const lobFits=(c,k)=>k>1?!/order<=[1-4](?!\d)|order_rate<=[1-4]0(?!\d)|order==1/.test(c):k?!/order_rate>=?[5-9]0|order>=[6-9]/.test(c):!/order_rate>=?[3-9]0|order>=[2-9]|change_order_onetime<0/.test(c);
function lobPool(k){const r=D.R[race.name||0],t=catOf(r),ok=c=>c.split('@').some(b=>{const g=x=>b.match(new RegExp(x+'==(\\d)'))?.[1];const s=g('running_style'),d=g('distance_type'),w=g('ground_type');return!/post_number|popularity|running_style_(count|equal)|random_lot|same_skill|is_exist_chara|fan_count|is_other_character/.test(b)&&(!s||+s==k+1)&&(!d||+d==t)&&(!w||+w==r[4])&&lobFits(b,k)});
return Object.keys(D.S).map(Number).filter(i=>i<900000&&(!LOB.na||D.S[i][3])&&D.S[i][2]<3&&D.S[i][1]>0&&D.F[i]&&!sn(i).includes('×')&&!debFx(i).length&&D.F[i][1].some(a=>ok([a[1],a[2]].filter(Boolean).join('&'))))}
const lobHeal=i=>Math.max(0,...D.F[i][1].map(a=>a[3].filter(e=>e[0]==9&&e[2]==1).reduce((n,e)=>n+e[1],0)));
const lobGuess=i=>Math.max(...D.F[i][1].map(a=>a[3].reduce((n,e)=>n+(e[2]!=1?0:e[0]==27||e[0]==21||e[0]==22?e[1]*a[0]/1e4:e[0]==31?e[1]*a[0]/3e3:e[0]<=5?e[1]/60:0),0)))/lobCost(i);
const lobDeb=(s,o)=>{const n=new Map();for(const x of o)if(x!=s)for(const i of x.skills.map(Number))if(D.F[i]&&debFx(i).length){const g=x.via==baseOf(i)?'g':'';n.set(i+g,(n.get(i+g)||0)+1)}return[...n].map(([k,n])=>k.endsWith('g')?{id:parseInt(k),n,g:1}:{id:+k,n})};
async function lobRun(){if(LOB.busy)return;const key=lobSig(),stop={},rest=()=>new Promise(z=>setTimeout(z)),say=async t=>{LOB.msg=t;const p=$('#lprog');if(p)p.textContent=t;await rest();if(lobSig()!=key)throw stop};LOB.busy=true;LOB.res=null;LOB.msg='Escolhendo as cavalas…';keep();
try{const r=D.R[race.name||0],su=r[4]==1?0:1,di=distIdx(),total=LOB.fmt=='cm'?9:12,g=a=>LV.indexOf(a),A=g('A');let q=mix((+race.seed||1)^0x2545f491);const rnd=()=>(q=mix(q))/4294967296,shuf=l=>{for(let i=l.length;--i>0;){const j=Math.floor(rnd()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
aptOf(race);const meName=race.uma?find.U.get(race.uma)?.[1]:'',seen=new Set([meName]),cand=shuf(D.U.filter(x=>(!LOB.na||x[3])&&g(x[6].flat()[su])>=A&&g(x[6].flat()[di])>=A));
const role=[...Array(2)].map((_,n)=>({team:0,deb:n<LOB.ali})).concat([...Array(total-3)].map((_,n)=>({team:LOB.fmt=='cm'?1+(n%2):1,deb:n<LOB.ini})));
const field=[{...race,num:total,team:0,me:true,skills:race.skills.map(Number),seed:+race.seed||1}];delete field[0].deb;delete field[0].shop;
const me=field[0],eu=find.U.get(race.uma);me.uid=eu?.[0];
for(const o of [...role].sort((a,b)=>b.deb-a.deb)){const x=cand.find(x=>!seen.has(x[1])&&(!o.deb||g(x[6].flat()[8])>=A))||cand.find(x=>!seen.has(x[1]));if(!x)break;seen.add(x[1]);const apt=x[6].flat(),st=apt.slice(6).map(g),k=o.deb&&st[2]>=A?2:st.indexOf(Math.max(...st));
/* herança: iguala as aptidões às da sua cavala nesta corrida */
for(const[a,b]of[[su,su],[di,di],[6+k,6+STRAT.indexOf(race.strategy)]])if(g(race.apt[b])>g(apt[a]))apt[a]=race.apt[b];
const un_=Object.keys(D.S).filter(k=>D.S[k][7].includes(x[0])&&D.S[k][2]>=3&&D.S[k][2]<6).sort((a,b)=>D.S[b][2]-D.S[a][2])[0];
field.push({uma:un(x),uid:x[0],stats:race.stats.map(v=>Math.max(100,Math.min(2500,Math.round(v*(.95+rnd()*.1))))),strategy:STRAT[k],mood:race.mood,apt,uniq:+un_||null,skills:un_?[+un_]:[],num:total,seed:1+Math.floor(rnd()*1e9),...o})}
/* quanto cada skill rende, uma vez por estilo */
const monta=LOB.mine?field:field.slice(1),val={};for(const k of new Set(monta.map(s=>STRAT.indexOf(s.strategy)))){const ref={...monta.find(s=>s.strategy==STRAT[k]),seed:77},pool=lobPool(k).filter(i=>!lobHeal(i)||lobGuess(i)>0).sort((a,b)=>lobGuess(b)-lobGuess(a)).slice(0,60);
const cheio={...ref,stats:ref.stats.map((v,i)=>i==1?Math.max(v,1200):v)},zero=simulate(cheio,ref.skills,12,true).runs,l=[];for(let n=0;n<pool.length;n++){if(!(n%6))await say(`Testando skills de ${GL[STRAT[k]]}: ${n+1} de ${pool.length}…`);const w=simulate(cheio,[...ref.skills,pool[n]],12,true);if(w.miss.includes(pool[n]))continue;const v=avg(w.runs.map((x,i)=>(zero[i].raw-x.raw)*x.tr.at(-1)[2]/2.5));if(v>.03)l.push({id:pool[n],fam:famOf(pool[n]),cost:lobCost(pool[n]),v})}
val[k]={l,cura:lobPool(k).filter(i=>lobHeal(i)>=150&&!/blocked|surrounded/.test(JSON.stringify(D.F[i][1]))).map(i=>({id:i,fam:famOf(i),cost:lobCost(i),h:lobHeal(i)})).sort((a,b)=>b.h/b.cost-a.h/a.cost)}}
const evo=(s,l)=>l.map(i=>+(Object.keys(D.EVO).find(e=>D.EVO[e][1]==s.uid&&D.EVO[e][0]==i&&(!LOB.na||D.S[e]?.[3]))||i));
/* na sua, o que você já escolheu fica e desconta do SP */
if(LOB.mine){const topo=new Map();for(const i of me.skills.filter(i=>tier(i)<4)){const b=baseOf(i),k=famOf(i);if(!topo.has(k)||lvl({id:b})>lvl({id:topo.get(k)}))topo.set(k,b)}me.fix=[...topo.values()];me.gasto=me.fix.reduce((n,i)=>n+lobCost(i),0)}
/* debuffers compram primeiro os debuffs; depois todas dividem o SP entre cura e velocidade */
const t=catOf(r);for(const s of field.slice(1)){s.gasto=0;s.fix=[];if(!s.deb)continue;const alvo=s.team?race.strategy:'Sasi',sty={Nige:[200831,200841],Senkou:[200861,200871],Sasi:[200891,200901],Oikomi:[200921,200931]}[alvo]||[];
/* fora de Medium: 564 herdada com Murmur como única dourada, e o resto em debuffs brancos */
const via=t!=3&&lobCost(201161)+D.S[910071][1]<=LOB.sp;if(via){s.via=201161;s.skills.push(910071);s.gasto+=D.S[910071][1]}
for(const i of[201161,...(t==4?[via?201222:201221]:[]),...(s.strategy=='Sasi'?[via?201442:201441]:[]),...sty]){if(i==201161&&!via&&t!=3)continue;const c=lobCost(i);if(D.F[i]&&s.gasto+c<=LOB.sp){s.fix.push(i);s.gasto+=c}}s.skills.push(...evo(s,s.fix))}
for(let n=0;n<field.length;n++){const s=field[n];if(!monta.includes(s))continue;const V=val[STRAT.indexOf(s.strategy)],own=[...s.skills],fams=new Set(s.fix.map(famOf)),gosto=new Map(V.l.map(o=>[o.id,o.v*(.8+rnd()*.4)])),d=lobDeb(s,field);await say(`Montando ${s.uma?s.uma.split(' [')[0]:'Cavala 1'}: ${n+1} de ${field.length}…`);let best=null;
const cura=[];for(let k=0;k<5;k++){if(k){const c=V.cura.find(o=>!fams.has(o.fam)&&!(s.via&&debGold(o.id))&&!cura.some(x=>x.fam==o.fam)&&s.gasto+cura.reduce((a,x)=>a+x.cost,0)+o.cost<=Math.max(s.gasto,LOB.sp));if(!c)break;cura.push(c)}
const no=new Set([...fams,...cura.map(x=>x.fam)]),left=Math.max(0,LOB.sp-s.gasto)-cura.reduce((a,x)=>a+x.cost,0),G=new Map();for(const o of V.l)if(!no.has(o.fam)&&!(s.via&&debGold(o.id))){if(!G.has(o.fam))G.set(o.fam,[]);G.get(o.fam).push(o)}
let dp=Array.from({length:Math.floor(left/5)+1},()=>({v:0,s:null}));for(const g of G.values()){const nx=dp.slice();for(const o of g){const c=Math.ceil(o.cost/5);for(let m=c;m<dp.length;m++){const v=dp[m-c].v+gosto.get(o.id);if(v>nx[m].v)nx[m]={v,s:{o,p:dp[m-c].s}}}}dp=nx}
const pick=[];for(let p=dp.at(-1).s;p;p=p.p)pick.push(p.o);const ids=[...new Set([...own,...evo(s,[...cura,...pick].map(o=>o.id))])],R=simulate(s,ids,24,d).runs,tm=avg(R.map(x=>x.raw));if(!best||tm<best.tm-.005)best={tm,ids,sp:s.gasto+cura.reduce((a,x)=>a+x.cost,0)+pick.reduce((a,o)=>a+o.cost,0)}}
s.skills=best.ids;s.gasto=best.sp}
const T=[];for(const s of field){await say(`Correndo: ${T.length+1} de ${field.length}…`);T.push(simulate(s,null,LOBN,lobDeb(s,field)))}
const pos=field.map(()=>[]);let team=0;for(let n=0;n<LOBN;n++){const o=field.map((_,i)=>i).sort((a,b)=>T[a].runs[n].raw-T[b].runs[n].raw);o.forEach((i,p)=>pos[i].push(p+1));if(!field[o[0]].team)team++}
LOB.res={key,fmt:LOB.fmt,sp:LOB.sp,team,rows:field.map((s,i)=>({s,win:pos[i].filter(p=>p==1).length,top:pos[i].filter(p=>p<=3).length,avg:avg(pos[i]),hp:T[i].runs.filter(x=>!x.out).length,dr:100*avg(T[i].runs.map(x=>x.drain/x.max)),t:avg(T[i].runs.map(x=>x.time))})).sort((a,b)=>a.avg-b.avg)};LOB.msg=''}
catch(x){LOB.msg=x===stop?'Algo mudou durante o cálculo. Monte o lobby de novo.':'Não foi possível montar o lobby: '+x.message}LOB.busy=false;keep()}
function lobPanel(){const R=LOB.res,o=(n)=>[...Array(n+1).keys()].map(x=>[x,x]),S=(k,lab,l)=>`<label>${lab}<select data-lob="${k}" ${LOB.busy?'disabled':''}>${l.map(([v,n])=>`<option value="${v}" ${v==LOB[k]?'selected':''}>${n}</option>`).join('')}</select></label>`;
return`<details class="debp lobp" ${LOB.open?'open':''}><summary><b>Lobby completo</b> <span>CM / Team Trials</span></summary>
<p class="hint">Cria adversárias com status e aptidões parecidos com os seus e skills compradas pelo simulador (preços com dica Lv 3). Você corre com 2 aliadas e as outras são inimigas.</p>
<div class="row">${S('fmt','Formato',[['cm','CM (9)'],['tt','Team Trials (12)']])}<label>SP de cada uma<input type="number" min="0" max="9999" step="100" data-lob="sp" value="${LOB.sp}" ${LOB.busy?'disabled':''}></label>${S('ini','Debuffers inimigas',o(6))}${S('ali','Debuffers aliadas',o(2))}${sel('race.debHit','Chance de te atingir',[[100,'100%'],[75,'75%'],[50,'50%'],[25,'25%']],race.debHit??100)}<label class="ck"><input type="checkbox" data-lob="na" ${LOB.na?'checked':''} ${LOB.busy?'disabled':''}>Só o que já saiu no Global</label><label class="ck"><input type="checkbox" data-lob="mine" ${LOB.mine?'checked':''} ${LOB.busy?'disabled':''}>Completar a minha com o mesmo SP</label><button type="button" class="on" data-lobgo="1" ${LOB.busy?'disabled':''}>Montar lobby e correr</button></div>
<p id="lprog" class="hint" role="status">${esc(LOB.msg)}</p>${R?(R.key!=lobSig()?'<p class="warn">Algo mudou desde este lobby. Monte de novo para atualizar.</p>':'')+(me=>`<p class="verdict"><span>Sua cavala venceu</span> <b>${me.win}</b> <span>de 100 corridas. Seu time venceu</span> <b>${R.team}</b>.</p>`)(R.rows.find(x=>x.s.me))+`<div class="scrollx"><table class="rt lobt"><tr><th>Cavala</th><th></th><th>Estilo</th><th>1º lugar</th><th>Top 3</th><th>Posição média</th><th>Chegou com HP</th><th>HP perdido em debuffs</th></tr>${R.rows.map((x,n)=>`<tr class="${x.s.me?'me':x.s.team?'foe':'ally'}"><th>${x.s.uma?`<span class="lobpic">${img('U',find.U.get(x.s.uma)?.[0])}</span>`:''}<span><b>${esc(x.s.uma?x.s.uma.split(' [')[0]:'Cavala 1')}</b><small>${x.s.me?'Você':x.s.team?'Inimiga':'Aliada'}${x.s.deb?' · Debuffer':''}</small></span></th><td>${x.s.me&&!x.s.fix?'':`<button type="button" data-lobsee="${n}">Ver build</button>`}</td><td>${GL[x.s.strategy]}</td><td>${x.win}%</td><td>${x.top}%</td><td>${f(x.avg,1)}</td><td>${x.hp}%</td><td>${f(x.dr,1)}%</td></tr>`).join('')}</table></div><p class="hint">Cada cavala corre no motor levando os debuffs das outras, e a colocação sai do tempo. Bloqueio e disputa de posição entre elas não são simulados.</p>`:''}</details>`}
function drawLob({n}){const x=LOB.res?.rows[n];if(!x)return;const s=x.s;pop(`<p><b>${esc(s.uma||'Cavala 1')}</b> · ${GL[s.strategy]} · <span>SP usado</span>: ${s.gasto} / ${LOB.res.sp}</p><p>${ST.map((k,i)=>`${k} <b>${s.stats[i]}</b>`).join(' · ')}</p><div class="skg">${s.skills.map(i=>sk(i)).join('')}</div><div class="row"><button type="button" class="on" data-lobcmp="${n}">${s.me?'Usar estas skills na minha cavala':'Comparar com a minha na pista'}</button></div>`,'Build do lobby')}
document.addEventListener('toggle',e=>{if(e.target.classList?.contains('lobp'))LOB.open=e.target.open},true);
document.addEventListener('change',e=>{const k=e.target.dataset.lob;if(!k)return;LOB[k]=e.target.type=='checkbox'?e.target.checked:k=='fmt'?e.target.value:Math.max(0,Math.min(9999,+e.target.value||0));if(k!='sp')keep()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-lobgo],[data-lobsee],[data-lobcmp]');if(!b)return;const d=b.dataset;if(d.lobgo)return lobRun();if(d.lobsee)return go({t:'lob',n:+d.lobsee});const s=LOB.res.rows[+d.lobcmp].s;if(s.me){race.skills=[...s.skills];rres=null;dlg.close();return keep()}race.rival={...newRival(),uma:s.uma,stats:[...s.stats],strategy:s.strategy,skills:[...s.skills],apt:[...s.apt],uniq:s.uniq};dlg.close();rside=0;act_run()});
const act_run=()=>{run();scrollTo(0,0)};
