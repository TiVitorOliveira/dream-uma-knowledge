// teste rápido: abre o index.html sem navegador, passa por todas as telas e tenta simular cada skill
const h=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const els={},E=()=>({innerHTML:'',dataset:{},showModal(){},close(){},addEventListener(){},querySelectorAll:()=>[]});
global.window=global;global.document={querySelector:q=>q=='#dlg .scroll'?null:els[q]||(els[q]=E()),addEventListener(){}};global.scrollY=0;global.scrollTo=()=>{};
const s=[...h.matchAll(/<script(?: type="text\/plain" id="app-pt")?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).slice(0,-1).join('\n;');
eval(s+`;for(lib of['U','C','S']){libView();libRows()}detail('U',D.U[0][0]);D.U.forEach(u=>detail('U',u[0]));D.C.forEach(c=>detail('C',c[0]));Object.keys(D.S).forEach(i=>detail('S',+i));detail('S',200332);plan.uma=un(D.U[0]);plan.cards[0]=D.C[0][1]+' #'+D.C[0][0];campaign();skillPop();editParent(0);openPicker('C','plan.cards.1');console.log('ok',calc().stats);globalThis.D=D;globalThis.UMA=UMA`);

/* cada skill do Global precisa rodar no simulador */
let ruins=[];for(const i of Object.keys(D.S)){try{const b=new UMA.RaceSolverBuilder(1).seed(1).course(10604).ground(1).weather(1).mood(2).season(1).numUmas(16).horse({speed:1000,stamina:1000,power:1000,guts:600,wisdom:900,strategy:'Sasi',distanceAptitude:'A',surfaceAptitude:'A',strategyAptitude:'A'}).useDefaultPacer();b.addSkill(i);b.build().next()}catch(e){ruins.push(i)}}
/* limitações conhecidas do motor: efeitos só nas adversárias e condições que ele não entende */
const sabidas=new Set([110231,200411,200771,200772,200781,200791,200801,200811,200821,202241,202242,202243,202361,202362,210131,300071,300081,300091,300101,910231,100502111,103002211]);
const gl=ruins.filter(i=>!sabidas.has(+i)&&D.S[i][3]&&!D.S[i][0].startsWith('Carnival Bonus'));
console.log('simulam',Object.keys(D.S).length-ruins.length,'de',Object.keys(D.S).length,'| Global com problema novo:',gl.map(i=>i+' '+D.S[i][0]).join(', ')||'nenhuma');
if(gl.length)process.exit(1);
