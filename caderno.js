// Abre o PDF original da prova no navegador de quem estuda, acha cada questão pela posição do texto e entrega enunciado, texto de apoio e alternativas.
// Nada do conteúdo das provas fica neste repositório.
{
const LIB='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/',QC='https://arquivos.qconcursos.com/prova/arquivo_prova/';
// Das provas B e C de 2023 só o caderno 1 pode ser lido por aqui. Os mapas ligam a questão do nosso caderno à do caderno 1; em cada prova, as letras trocam sempre do mesmo jeito.
// Conferido com o gabarito oficial dos dois cadernos: as 70 respostas batem (na C, a 28 é a anulada).
const ALT={b23:{u:QC+'95912/cesgranrio-2023-banco-do-brasil-agente-comercial-prova-b-prova.pdf',l:'DEBAC',m:'2,1,3,5,4,7,6,8,10,9,11,12,14,15,13,18,17,16,20,19,22,21,23,25,24,26,28,27,30,29,32,31,33,35,34,37,36,38,40,39,41,43,42,47,44,45,46,50,49,48,52,53,51,55,54,56,57,59,60,58,64,63,61,62,66,65,68,67,70,69'.split(',')},
 c23:{u:QC+'95913/cesgranrio-2023-banco-do-brasil-agente-comercial-prova-c-prova.pdf',l:'EDABC',m:'2,1,5,4,3,7,8,6,9,10,12,11,14,13,15,17,16,18,20,19,23,21,22,25,24,27,26,30,29,28,33,34,31,32,36,37,35,39,38,40,43,42,41,45,46,44,47,50,48,49,52,53,54,51,55,56,57,58,60,59,63,61,62,65,66,64,68,67,70,69'.split(',')}};
let lib;
const pdfjs=()=>lib||=new Promise((ok,no)=>{if(window.pdfjsLib)return ok(window.pdfjsLib);const s=document.createElement('script');s.src=LIB+'pdf.min.js';s.onload=()=>{pdfjsLib.GlobalWorkerOptions.workerSrc=LIB+'pdf.worker.min.js';ok(pdfjsLib)};s.onerror=()=>{lib=null;no(Error('rede'))};document.head.append(s)});
const base=()=>new Promise((ok,no)=>{const r=indexedDB.open('estudo-bb-cadernos',1);r.onupgradeneeded=()=>r.result.createObjectStore('pdf');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const idb=async(modo,f)=>{try{const d=await base();return await new Promise((ok,no)=>{const r=f(d.transaction('pdf',modo).objectStore('pdf'));r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}catch{return null}};
const guarda=(id,b)=>idb('readwrite',s=>s.put(b,id)),pega=id=>idb('readonly',s=>s.get(id));
const mem={};
function abre(p){return mem[p.id]||=(async()=>{let b=await pega(p.id),novo=false;
 if(!b&&window.COFRE){b=await window.COFRE.le(p.id);novo=!!b}
 if(!b){let r;try{r=await fetch(ALT[p.id]?.u||p.pdf)}catch{throw Error('arquivo')}if(!r.ok)throw Error('arquivo');b=await r.arrayBuffer();novo=true}
 const c=await le(p,b.slice(0));if(novo)guarda(p.id,b);return c})().catch(e=>{delete mem[p.id];throw e})}
// arquivo escolhido por quem estuda: só entra se for mesmo o caderno esperado
async function usa(p,file){const b=await file.arrayBuffer();let c;try{c=await le(p,b.slice(0))}catch(e){throw Error(e.message==='outro'?'outro':'ilegivel')}await guarda(p.id,b);mem[p.id]=Promise.resolve(c);return c}
const MARCA={a23:[/BANCO DO BRASIL/,/PROVA A\b/,1],b23:[/BANCO DO BRASIL/,/PROVA B\b/,4],c23:[/BANCO DO BRASIL/,/PROVA C\b/,2],be23:[/BANESTES/,/TIPO ?1/,0]};
async function le(p,dados){const L=await pdfjs(),doc=await L.getDocument({data:dados}).promise,C={doc,ras:{},hn:p.id==='be23'?8:9,pg:{},gr:{},it:[],q:{},W:0,H:0};
 for(let n=1;n<=doc.numPages;n++){const pg=await doc.getPage(n),vp=pg.getViewport({scale:1}),[t,op]=await Promise.all([pg.getTextContent(),pg.getOperatorList()]);C.W=vp.width;C.H=vp.height;
  for(const i of t.items){if(!i.str.trim()&&!i.width)continue;const [a,b,,d,e,f]=i.transform;const y=vp.height-f+vp.viewBox[1];
   // a palavra RASCUNHO, reta ou inclinada, é apagada da página
   if(Math.abs(b)>.1||/^\s*RASCUNHO\s*$/i.test(i.str)){if(Math.abs(a)>.1){const c=i.transform[2],d2=i.transform[3],m=Math.hypot(a,b),n2=Math.hypot(c,d2)||1,w=i.width,q=2,U=[a/m,-b/m],N=[c/n2,-d2/n2],z=(u,v)=>[e+U[0]*u+N[0]*v,y+U[1]*u+N[1]*v];(C.ras[n]??=[]).push([z(-q,-n2*.3),z(w+q,-n2*.3),z(w+q,n2),z(-q,n2)])}continue}C.it.push({s:i.str,x:e,y,w:i.width,h:i.height||Math.abs(d),f:i.fontName,p:n})}C.gr[n]=tracos(op,vp.height)}
 const capa=C.it.filter(i=>i.p<=3).map(i=>i.s).join(' ').replace(/\s+/g,' ').toUpperCase(),m=MARCA[p.id];
 if(m&&(!m[0].test(capa)||!m[1].test(capa)&&!m[1].test(capa.replace(/\s/g,''))))throw Error('outro');
 const g=+(C.it.map(i=>i.s).join(' ').toUpperCase().match(/GABARITO\s*(\d)\b/)?.[1]||0);
 if(m&&m[2]&&g&&g!==m[2]&&!(ALT[p.id]&&g===1))throw Error('outro');
 C.alt=ALT[p.id]&&g!==m[2]?ALT[p.id]:null;
 divide(C,p);if(Object.keys(C.q).length<p.gab.length*.9)throw Error('outro');return C}
// caixas de imagens e traços de uma página, em pontos, com o topo em zero
function tracos(op,H){const O=pdfjsLib.OPS,U=pdfjsLib.Util,G=[];let m=[1,0,0,1,0,0],P=[],cam=null;const cx=(a,b,c,d)=>{const r=U.getAxialAlignedBoundingBox([a,b,c,d],m);G.push([r[0],H-r[3],r[2],H-r[1]])};
 op.fnArray.forEach((f,i)=>{const a=op.argsArray[i];if(f===O.save)P.push(m);else if(f===O.restore)m=P.pop()||m;else if(f===O.transform)m=U.transform(m,a);else if(f===O.paintFormXObjectBegin){P.push(m);if(a[0])m=U.transform(m,a[0])}else if(f===O.paintFormXObjectEnd)m=P.pop()||m;
  else if(f===O.constructPath)cam=a[2];else if([O.stroke,O.fill,O.eoFill,O.fillStroke,O.closeStroke,O.eoFillStroke,O.shadingFill].includes(f)){if(cam&&isFinite(cam[0]))cx(cam[0],cam[2]??cam[1],cam[1],cam[3]);cam=null}else if(f===O.endPath)cam=null;
  else if(f===O.paintImageXObject||f===O.paintInlineImageXObject||f===O.paintImageMaskXObject)cx(0,0,1,1)});return G}
// cada página vira faixas: duas colunas onde há o traço central, largura total onde não há e o texto atravessa o meio
function faixas(C){const M=C.W/2,F=C.F=[];C.fx={};const add=(p,b,c,y0,y1)=>{const f={k:p*100+b*2+(c===1?1:0),p,x0:c===1?M+6:20,x1:c===0?M-6:C.W-20,y0,y1,larga:c==null};F.push(f);C.fx[f.k]=f};
 for(let p=2;p<=C.doc.numPages;p++){const it=C.it.filter(i=>i.p===p&&i.y>C.T&&i.y<C.B&&i.s.trim()),wd=it.filter(i=>i.x<M-10&&i.x+i.w>M+10);
  const d=C.gr[p].filter(r=>r[2]-r[0]<9&&r[3]-r[1]>14&&Math.abs((r[0]+r[2])/2-M)<9&&!C.gr[p].some(t=>t[2]-t[0]<9&&Math.abs(t[0]-r[0])>20&&Math.abs(t[1]-r[1])<4&&Math.abs(t[3]-r[3])<4)).sort((a,b)=>a[1]-b[1]),D=[];for(const r of d){const u=D[D.length-1];if(u&&r[1]-u[1]<14)u[1]=Math.max(u[1],r[3]);else D.push([r[1],r[3]])}
  const cr=D.filter(x=>x[1]-x[0]>30).map(x=>[Math.max(C.T,x[0]-4),Math.min(C.B,x[1]+3)]);let b=0;
  if(!cr.length){if(wd.length>3)add(p,0,null,C.T,C.B);else{add(p,0,0,C.T,C.B);add(p,0,1,C.T,C.B)}}
  else{
   // questão larga impressa sobre o traço: sai das colunas
   const nu=it.filter(i=>/^\d{1,2}$/.test(i.s.trim())&&i.h>C.hn&&i.x<48&&!it.some(o=>o!==i&&o.x<M&&Math.abs(o.y-i.y)<2.5)).sort((a,b)=>a.y-b.y);
   nu.forEach((i,t)=>{const a=i.y-i.h-3,z0=nu[t+1]?nu[t+1].y-i.h-3:C.B,w=wd.filter(w=>w.y>a&&w.y<z0&&/[a-z]/.test(w.s));if(!w.length)return;const pa=it.find(o=>o.y>a&&o.y<z0&&o.x<M&&/^\s*\(A\)/.test(o.s))?.y??z0,z=Math.max(...w.map(x=>x.y),...C.gr[p].filter(r=>r[2]-r[0]<C.W*.8&&r[1]>a&&r[3]<pa&&Math.abs((r[0]+r[2])/2-M)<45).map(r=>r[3]))+5;for(let q=cr.length-1;q>=0;q--){const c=cr[q];if(c[0]>=z||c[1]<=a)continue;const n=[];if(a-c[0]>12)n.push([c[0],a]);if(c[1]-z>12)n.push([z,c[1]]);cr.splice(q,1,...n)}});
   let y=C.T;const Z=[];for(const x of cr){Z.push([y,x[0],0]);Z.push([x[0],x[1],1]);y=x[1]}Z.push([y,C.B,0]);
   // sobra sem texto atravessando o meio pertence às colunas vizinhas
   const N=[];for(const z of Z){const l=!z[2]&&wd.some(i=>i.y>z[0]&&i.y<=z[1]+3);const t=l?0:1,u=N[N.length-1];if(u&&u[2]===t)u[1]=z[1];else N.push([z[0],z[1],t])}
   for(const z of N){if(z[1]-z[0]<3)continue;if(z[2]){add(p,b,0,z[0],z[1]);add(p,b,1,z[0],z[1])}else add(p,b,null,z[0],z[1]);b++}}}
 for(const i of C.it){const f=F.find(f=>f.p===i.p&&i.y>f.y0&&i.y<=f.y1+(f.larga?0:2)&&(f.larga||(f.k%2?i.x>M-8:i.x<=M-8)));i.k=f?f.k:-1}}
// cabeçalho e rodapé: o mesmo texto, na mesma altura, em boa parte das páginas
function faixa(C){const m={};for(const i of C.it)if((i.y<70||i.y>C.H-90)&&i.s.trim()&&!/^\([A-E]\)/.test(i.s.trim())&&!(i.y<70&&/^\d+$/.test(i.s.trim()))){const k=Math.round(i.y/3)+'|'+i.s.trim().replace(/\d+/g,'#');(m[k]??={y:i.y,h:i.h,p:new Set}).p.add(i.p)}
 const r=Object.values(m).filter(x=>x.p.size>=C.doc.numPages*.35),a=r.filter(x=>x.y<70).map(x=>x.y+x.h*.3),b=r.filter(x=>x.y>70).map(x=>x.y-x.h*1.1);C.T=Math.max(40,...a);C.B=Math.min(C.H-22,...b);
 // barra impressa logo abaixo do cabeçalho
 const T0=C.T,br=[];let pg=0;for(const n in C.gr){const g=C.gr[n].filter(r=>r[2]-r[0]>60&&r[1]<T0+10&&r[3]>T0-1&&r[3]<T0+20);if(g.length){pg++;br.push(...g.map(r=>r[3]))}}if(pg>=C.doc.numPages*.35)C.T=Math.max(...br)+1.5}
function divide(C,p){faixa(C);faixas(C);const l=C.it.filter(i=>i.k>0&&i.s.trim()).sort((a,b)=>a.k-b.k||(Math.abs(a.y-b.y)<2.5?a.x-b.x:a.y-b.y));
 // números impressos em dois pedaços ("3" e "5")
 for(let i=0;i<l.length-1;i++){const a=l[i],b=l[i+1];if(/^\d$/.test(a.s)&&/^\d$/.test(b.s)&&a.k===b.k&&Math.abs(a.y-b.y)<1&&b.x-a.x-a.w<1.5){a.s+=b.s;a.w=b.x+b.w-a.x;l.splice(i+1,1)}}
 for(let i=0;i<l.length-1;i++){const a=l[i],b=l[i+1];if(/^\s*\([A-E]?$/.test(a.s)&&/^\([A-E]\)/.test((a.s+b.s).trim())&&a.k===b.k&&Math.abs(a.y-b.y)<1&&b.x-a.x<12){a.s=(a.s+b.s).trim();a.w=b.x+b.w-a.x;l.splice(i+1,1)}}
 C.l=l;const run=[];let r=null;
 l.forEach((i,j)=>{const m=i.s.match(/^\s*\(([A-E])\)/);if(!m)return;const n='ABCDE'.indexOf(m[1]);if(!n)r=[j];else if(r&&r.length===n)r.push(j);if(r?.length===5){run.push(r);r=null}});
 const so=j=>{const i=l[j],m=C.fx[i.k].x0-20;return i.h>C.hn&&i.x-m<48&&!l.some((o,t)=>t!==j&&Math.abs(t-j)<8&&o.k===i.k&&Math.abs(o.y-i.y)<2.5)};
 let ult=0,n=p.ini;const max=p.ini+p.gab.length;
 for(const a of run){let j=-1,num=n;
  for(let v=n;v<Math.min(n+3,max)&&j<0;v++){for(let t=ult;t<a[0];t++)if(l[t].s.trim()===String(v)&&so(t)){j=t;num=v;break}}
  if(j<0)for(let t=a[0]-1;t>ult&&j<0;t--)if(l[t].s.trim()===String(n)&&l[t].h>C.hn)j=t;
  if(j<0)continue;
  const E=l[a[4]];let fim=a[4];for(let t=a[4]+1;t<l.length;t++){const o=l[t],u=l[fim];if(o.k!==u.k||o.y-u.y>Math.max(18,u.h*1.75)||/^RASCUNHO/i.test(o.s)||(o.s.trim()===String(num+1)&&so(t)))break;fim=t}
  {const y=a.map(t=>l[t]),g=y.slice(1).map((m,i)=>m.k===y[i].k?m.y-y[i].y:0).filter(Boolean);if(g.length&&Math.min(...g)>60)for(let t=fim+1;t<l.length&&l[t].k===E.k&&l[t].y<E.y+Math.max(...g)&&!(l[t].s.trim()===String(num+1)&&so(t))&&!/^\s*\(A\)/.test(l[t].s);t++)fim=t}
  C.q[num]={n:num,j,a,fim,ant:ult};ult=fim+1;n=num+1}
 // texto de apoio: o que fica entre o fim de uma questão e o número da seguinte
 let ap=null,d0=null;const D=C.disc||(()=>null);
 for(const q of Object.values(C.q).sort((a,b)=>a.n-b.n)){let t0=q.ant;if(q.n===p.ini){for(let t=q.j;t>0;t--)if(/^\s*(L[ÍI]NGUA POR|Língua Portuguesa\s*$)/.test(l[t].s)){t0=t;break}}
  const linhas=linhasDe(l.slice(t0,q.j)).filter(x=>{const s=x.map(i=>i.s).join('').trim();return s&&x[0].h<12.5&&!/^(RASCUNHO|CONTINUA)/i.test(s)&&!(s===s.toUpperCase()&&/[A-ZÀ-Ú]{4}/.test(s)&&s.length<70)}),s=linhas.map(txtLinha).join(' '),d=window.DISCN?.(p,q.n);
  if(d&&d0&&d!==d0)ap=null;if(d)d0=d;
  if(s.length>45){const f=linhas[0][0],m=s.match(/quest[õo]es\s+(?:de\s+)?(?:n\s*[ºo°.]*\s*s?\s*)?(\d+)\s*(a|e|à)\s*(?:n[ºo°.]*\s*)?(\d+)/i);
   ap={de:f,ate:l[q.j],a:m&&+m[3]>=q.n&&+m[3]<q.n+20?+m[3]:s.length<350?q.n:999}}
  if(ap&&q.n>ap.a)ap=null;q.ap=ap}}
function linhasDe(l){const o=[];for(const i of l){const u=o[o.length-1];if(u&&u[0].k===i.k&&Math.abs(u[0].y-i.y)<2.5)u.push(i);else o.push([i])}return o}
const txtLinha=x=>{let s='',f=null;for(const i of x){if(f!=null&&i.x-f>i.h*.18&&!/\s$/.test(s)&&!/^\s/.test(i.s))s+=' ';s+=i.s;f=i.x+i.w}return s.replace(/\s+/g,' ').trim()};
// página desenhada uma vez, com a posição de imagens e traços
const ESC=()=>1.7*Math.min(2,Math.max(1.5,window.devicePixelRatio||1));
function pagina(C,n){const g=C.pg[n];if(g)return g;const ks=Object.keys(C.pg);if(ks.length>5)delete C.pg[ks[0]];
 return C.pg[n]=(async()=>{const pg=await C.doc.getPage(n),e=ESC(),vp=pg.getViewport({scale:e}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:vp}).promise;
  for(const q of C.ras[n]||[]){x.fillStyle='#fff';x.beginPath();q.forEach(([a,b],i)=>i?x.lineTo(a*e,b*e):x.moveTo(a*e,b*e));x.fill()}
  const nome=f=>{try{return pg.commonObjs.get(f)?.name||''}catch{return''}};
  return{c,x,e,nome,g:C.gr[n].filter(r=>!(r[2]-r[0]<20&&r[3]-r[1]<16&&C.it.some(i=>i.p===n&&/^\s*\([A-E]\)/.test(i.s)&&Math.abs(i.x-r[0])<2.5&&i.y>r[1]&&i.y<r[3]+3))&&r[3]>C.T&&r[1]<C.B&&(r[2]-r[0]>1||r[3]-r[1]>1)&&!(r[2]-r[0]<9&&r[3]-r[1]>14&&Math.abs((r[0]+r[2])/2-C.W/2)<9)&&r[3]-r[1]<C.H*.7&&!(r[2]-r[0]>C.W*.8&&r[3]-r[1]<6))}})()}
const topo=i=>i.y-i.h*.95;
// recorta um trecho que pode atravessar colunas e páginas; tira as margens em branco
async function recorta(C,de,ate,o={}){const out=[];for(const f of C.F){const k=f.k;if(k<de.k||k>ate.k)continue;const P=await pagina(C,f.p),{x,e}=P,L=f.x0,R=f.x1;
  let y0=k===de.k?de.y:f.y0,y1=k===ate.k?ate.y:f.y1,x0=o.x0??L,x1=o.x1??R;if(y1-y0<5)continue;
  const X=Math.round(x0*e),W=Math.round((x1-x0)*e),cheia=(im,w,l)=>{for(let i=l*w*4,f=i+w*4;i<f;i+=4)if(im[i]<200||im[i+1]<200||im[i+2]<200)return true;return false};
  let Y0=Math.round(y0*e),Y1=Math.round(y1*e);
  // alternativa mais alta que a linha (fração, figura): sobe até achar um respiro
  const respiro=Y=>{const t=Math.round(16*e),d=Math.round(3*e),im=x.getImageData(X,Y-t,W,t+d+1).data;for(let i=0;i<=d;i++){if(!cheia(im,W,t+i))return Y+i;if(!cheia(im,W,t-i))return Y-i}let l=t-d;while(l>0&&cheia(im,W,l))l--;return Y-t+l};
  if(o.sobe&&k===de.k)Y0=respiro(Y0);if(o.sobeFim&&k===ate.k)Y1=respiro(Y1);
  const H=Y1-Y0;if(H<4)continue;const c=document.createElement('canvas');c.width=W;c.height=H;const z=c.getContext('2d',{willReadFrequently:true});z.drawImage(P.c,X,Y0,W,H,0,0,W,H);
  for(const t of o.tapa||[])if(t.k===k){z.fillStyle='#fff';z.fillRect((t.x-1)*e-X,topo(t)*e-Y0-e,(t.w+1)*e,t.h*1.35*e)}
  const im=z.getImageData(0,0,W,H).data;let a=0,b=H-1;while(a<H&&!cheia(im,W,a))a++;while(b>a&&!cheia(im,W,b))b--;if(b-a<1)continue;
  let c0=W,c1=0;for(let l=a;l<=b;l++)for(let i=0;i<W;i++){const j=(l*W+i)*4;if(im[j]<200||im[j+1]<200||im[j+2]<200){if(i<c0)c0=i;if(i>c1)c1=i}}
  // encurta vazios grandes no meio do recorte
  {const T=[],lim=26*e,fica=Math.round(12*e);let v=-1;for(let l=a;l<=b+1;l++){const c=l>b||cheia(im,W,l);if(!c&&v<0)v=l;if(c&&v>=0){if(l-v>lim)T.push([v,l]);v=-1}}
   for(const [y0,y1] of T.reverse()){const t=document.createElement('canvas');t.width=W;t.height=H;t.getContext('2d').drawImage(c,0,0);const d=y1-y0-fica;z.fillStyle='#fff';z.fillRect(0,y0+fica,W,H);z.drawImage(t,0,y1,W,H-y1,0,y0+fica,W,H-y1);b-=d}}
  const m=Math.round(2*e);a=Math.max(0,a-m);b=Math.min(H-1,b+m);c0=Math.max(0,c0-m);c1=Math.min(W-1,c1+m);
  const r=document.createElement('canvas');r.width=c1-c0+1;r.height=b-a+1;const rz=r.getContext('2d');rz.drawImage(c,c0,a,r.width,r.height,0,0,r.width,r.height);
  // o branco do papel vira transparência, para o recorte assentar em qualquer tema
  const id=rz.getImageData(0,0,r.width,r.height),d=id.data;for(let i=0;i<d.length;i+=4){const v=255-Math.min(d[i],d[i+1],d[i+2]);if(v)for(let j=0;j<3;j++)d[i+j]=(d[i+j]-255+v)*255/v;d[i+3]=Math.min(255,v*1.3)}rz.putImageData(id,0,0);r.style.width=(r.width/e*1.7).toFixed(1)+'px';out.push(r)}
 return out}
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
// Monta um trecho com texto do site e só recorta da página o que é figura, tabela ou fórmula.
// Devolve partes {h} ou {c}; null quando o trecho não se separa bem, e aí ele vira um recorte só.
async function blocos(C,l,de,ate,xmax){if(!l.length)return null;const FX=C.F.filter(f=>f.k>=de.k&&f.k<=ate.k),PG={};for(const f of FX)PG[f.p]??=await pagina(C,f.p);
 const hs=l.flatMap(i=>Array(i.s.length||1).fill(i.h)).sort((a,b)=>a-b),hm=hs[hs.length>>1],mini=l.filter(i=>i.h<hm*.82&&i.s.trim().length<4),R=l.filter(i=>!mini.includes(i)).map(i=>({...i})),pq=[],PN=[];
 for(const i of mini){const v=R.filter(o=>o.k===i.k&&o.h>i.h*1.1&&i.y-o.y<4.5&&o.y-i.y<6.5&&Math.abs(o.x+o.w-i.x)<7).sort((a,b)=>Math.abs(a.y-i.y)-Math.abs(b.y-i.y))[0];
  if(!v){const d=/^\s*\d{1,2}\s*$/.test(i.s)&&R.filter(o=>o.k===i.k&&o.x>i.x+i.w+2&&Math.abs(o.y-i.y)<7).sort((a,b)=>a.x-b.x)[0];if(d)PN.push([d,i.s.trim()]);else R.push({...i});continue}
  const s=i.s.trim(),up=v.y-i.y>1.2;pq.push(i);R.splice(R.indexOf(v)+1,0,{...i,y:v.y,h:v.h,f:v.f,s:up&&s==='o'?'º':up&&s==='a'?'ª':s,su:up&&/^[oa]$/.test(s)?'':up?'sup':i.y-v.y>.8?'sub':''})}
 R.sort((a,b)=>a.k-b.k||(Math.abs(a.y-b.y)<2.5?a.x-b.x:a.y-b.y));const L=linhasDe(R),E=[],bd=[];
 for(const f of FX){const y0=f.k===de.k?de.y:f.y0,y1=f.k===ate.k?ate.y:f.y1,gs=PG[f.p].g.filter(r=>r[2]>f.x0+2&&r[0]<f.x1-2&&r[1]<y1-1&&r[3]>y0+3&&!(xmax&&r[0]>xmax)),fino=r=>r[3]-r[1]<2;
  for(const r of gs){if(fino(r)&&pq.some(o=>o.k===f.k&&r[2]-r[0]<Math.max(8,o.w+4)&&Math.abs(o.x-r[0])<3&&Math.abs(o.y-r[1])<4))continue;
   // traço logo abaixo de uma palavra é sublinhado
   if(fino(r)&&!gs.some(t=>t!==r&&fino(t)&&r[2]-r[0]>60&&Math.abs(t[0]-r[0])<3&&Math.abs(t[1]-r[1])<60)){const n=L.find(x=>x[0].k===f.k&&r[1]-x[0].y>-.6&&r[1]-x[0].y<4&&r[0]>x[0].x-3&&r[2]<x[x.length-1].x+x[x.length-1].w+3);
    if(n){let ok=0;for(const o of n){const a=Math.max(o.x,r[0]),b=Math.min(o.x+o.w,r[2]);if(b-a<=.5)continue;if(b-a>o.w*.8||!o.s.trim()){o.u=[0,o.s.length];ok=1}else{const q=o.s.length/o.w;let i=Math.round((a-o.x)*q),j=Math.round((b-o.x)*q);const W=[...o.s.matchAll(/[\wà-úÀ-Ú]+/g)].map(m=>[m.index,m.index+m[0].length]).sort((p,q)=>Math.abs(p[0]-i)+Math.abs(p[1]-j)-Math.abs(q[0]-i)-Math.abs(q[1]-j))[0];if(W&&Math.abs(W[0]-i)+Math.abs(W[1]-j)<4)[i,j]=W;o.u=[i,j];ok=1}}if(ok)continue}}
   const ex=fino(r)&&r[2]-r[0]<90&&!gs.some(t=>t!==r&&t[0]<r[2]+2&&t[2]>r[0]-2&&t[1]<r[3]+2&&t[3]>r[1]-2)?11:1;bd.push([f.k,Math.max(y0,r[1]-ex),Math.min(y1,r[3]+ex)])}}
 bd.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const B=[];for(const b of bd){const u=B[B.length-1];if(u&&u[0]===b[0]&&b[1]-u[2]<40)u[2]=Math.max(u[2],b[2]);else B.push([...b])}
 for(const x of L){const P=PG[C.fx[x[0].k].p],i0=x[0],h=i0.h,k=i0.k,e={k,t:i0.y-h*.95,b:i0.y+2.5,x:i0.x,y:i0.y,ok:true};let s='',f=null,ab='',neg=true;
  if(B.some(b=>b[0]===k&&b[1]<e.b-1&&b[2]>e.t+1))e.ok=false;
  for(const i of x){const no=P.nome(i.f);if(i===i0&&i.s.trim().length===1&&/[\u2022\uF0B7\u00B7\uF0A7]/.test(i.s)){i.s='•';s='• ';f=i.x+i.w;if(x[1]&&x[1].x-f>0)f=x[1].x;continue}if(/[\uE000-\uF8FF\uFFFD\u0000-\u001f]/.test(i.s)||/symbol|math|cmsy|cmmi|wingd|mt-?extra/i.test(no)||Math.abs(i.h-h)>h*.12||(f!=null&&i.x-f>26))e.ok=false;
   const t=/bold|black|heavy/i.test(no)?'b':/ital|obli/i.test(no)?'i':'';if(t!=='b'&&i.s.trim())neg=false;let z=i.u?esc(i.s.slice(0,i.u[0]))+'<u>'+esc(i.s.slice(...i.u))+'</u>'+esc(i.s.slice(i.u[1])):esc(i.s);if(i.su)z=`<${i.su}>${z.trim()}</${i.su}>`;
   if(f!=null&&i.x-f>i.h*.18&&!/\s$/.test(s.replace(/<[^>]+>/g,''))&&!/^\s/.test(i.s))s+=' ';if(t!==ab){if(ab)s+=`</${ab}>`;if(t)s+=`<${t}>`;ab=t}s+=z;f=i.x+i.w}if(ab)s+=`</${ab}>`;
  e.v={s:s.replace(/\s+/g,' ').trim(),x:i0.x,f,y:i0.y,k,h,fo:h<hm*.9,ti:neg&&i0.x-C.fx[k].x0>30,pn:PN.find(p=>x.includes(p[0]))?.[1]};E.push(e)}
 for(let a=1;a<E.length;a++)if(E[a].k===E[a-1].k&&E[a].y-E[a-1].y<E[a].v.h*.95)E[a].ok=E[a-1].ok=false;
 for(let n=0;n<3;n++)E.forEach((e,a)=>{if(!e.ok)return;const p=E[a-1],q=E[a+1],pp=p&&p.k===e.k&&!p.ok?e.y-p.y:99,qq=q&&q.k===e.k&&!q.ok?q.y-e.y:99;if(e.x-C.fx[e.k].x0>48&&B.some(b=>b[0]===e.k&&Math.max(b[1]-e.b,e.t-b[2])<13))return void(e.ok=false);if((pp<30&&qq<30)||(Math.min(pp,qq)<24&&e.x-C.fx[e.k].x0>48))e.ok=false});
 for(const b of B)if(!E.some(e=>!e.ok&&e.k===b[0]&&e.t<b[2]&&e.b>b[1]))E.push({k:b[0],t:b[1],b:b[2],y:b[1],ok:false,g:1});
 E.sort((a,b)=>a.k-b.k||a.t-b.t);const S=[];for(const e of E){const u=S[S.length-1];if(u&&u.ok===e.ok)u.e.push(e);else S.push({ok:e.ok,e:[e]})}
 if(S.filter(x=>!x.ok).length>2)return null;const pl=v=>v.s.replace(/<[^>]+>/g,'').trim(),out=[];
 for(let i=0;i<S.length;i++){const x=S[i],a=S[i-1]?.e.at(-1),b=S[i+1]?.e[0];if(x.ok){out.push({h:monta(C,x.e.map(e=>e.v))});continue}
  if(a&&!/[.:;?!)”"]$/.test(pl(a.v)))return null;if(b&&/^[a-zà-ú]/.test(pl(b.v)))return null;
  const c=await recorta(C,a?{k:a.k,y:a.b+1}:de,b?{k:b.k,y:b.t-1}:ate,xmax?{x1:xmax}:{});if(c.length)out.push({c})}
 return out}
const so1=p=>p&&p.length===1&&p[0].h?p[0].h:null;
function monta(C,V){
 const dir=k=>C.fx[k].x1-8,O=[],K=[],LI=/^(?:[•●▪*-]\s|(?:I{1,3}|IV|V|VI)\s*[-–—.)])/;let ls=null;V.forEach((v,i)=>{const a=V[i-1],pl=v.s.replace(/<[^>]+>/g,'');
  const mg=Math.min(...V.filter(o=>o.k===v.k).map(o=>o.x));
  const cont=a&&!(/^[•●▪*-]\s/.test(pl)||/^(I{1,3}|IV|V|VI)\s*[-–—.)]/.test(pl))&&(/[a-zà-ú]-$/i.test(a.s)||(/^[a-zà-ú]/.test(pl)&&!/[.:;?!]$/.test(a.s.replace(/<[^>]+>/g,''))));
  const novo=!a||!cont&&((a.k===v.k&&a.x-mg>18&&v.x-mg<3&&a.f<dir(a.k)-18)||(a.k===v.k&&v.y-a.y>v.h*1.75)||(v.x-mg>7&&!(a&&a.k===v.k&&Math.abs(a.x-v.x)<2))||/^(I{1,3}|IV|V|VI)\s*[-–—.)]/.test(pl)||/^[•●▪*-]\s/.test(pl)||(a.f<dir(a.k)-50&&/[.:;?!”"»)]$/.test(a.s.replace(/<[^>]+>/g,''))));
  // item de lista com recuo: a continuação fica recuada; voltou à margem, acabou a lista
  let nv=novo;if(LI.test(pl)||v.pn||(a&&(v.fo!==a.fo||v.ti!==a.ti)))nv=true;else if(ls&&a.k===v.k&&v.k===ls.k){if(v.x>ls.x+3){nv=false;ls.rec=true}else if(ls.rec)nv=!/[a-zà-ú] ?-$/i.test(a.s)}
  if(nv)ls=LI.test(pl)?{x:v.x,k:v.k}:null;
  if(nv)O.push((v.pn?`<span class="pn">${v.pn}</span>`:'')+v.s),K.push(v.ti?'ti':v.fo?'fo':'');else{const u=O.length-1;O[u]=/[a-zà-ú] ?-$/i.test(O[u])&&/^[a-zà-ú]/.test(v.s)?O[u].replace(/ ?-$/,'')+v.s:O[u]+' '+v.s}});
 return O.map(s=>s.replace(/<\/([bi])> <\1>/g,' ')).map((s,i)=>`<p${K[i]?` class="${K[i]}"`:''}>${s}</p>`).join('')}
// meio da maior faixa em branco entre duas alturas: separa alternativas que são tabelas ou gráficos
async function vao(C,k,a,b){const F=C.fx[k],P=await pagina(C,F.p),e=P.e,X=Math.round(F.x0*e),W=Math.round((F.x1-F.x0)*e),Y=Math.round(a*e),H=Math.round((b-a)*e);if(H<4)return b;const im=P.x.getImageData(X,Y,W,H).data;let mx=0,at=H,n=0;for(let l=0;l<=H;l++){let c=l===H;if(!c)for(let i=l*W*4,f=i+W*4;i<f;i+=4)if(im[i]<200){c=true;break}if(!c)n++;else{if(n>mx){mx=n;at=l-n/2}n=0}}return a+at/e}
const plano=l=>linhasDe(l).map(txtLinha).join(' ');
// questão pronta para a tela, na ordem de letras da plataforma
async function questao(p,n,papel){const C=await abre(p),A=C.alt,q=C.q[A?+A.m[n-p.ini]:n];if(!q)return null;const l=C.l,num=l[q.j],mk=q.a.map(i=>{const o=l[i];return{...o,j:i,w:Math.min(o.w,o.h*1.36)}});
 // topo de cada alternativa; em fração, a letra fica na altura do traço e o numerador vem acima
 const cima=new Map;let fr=false;for(const m of mk){const P=await pagina(C,m.p),b=P.g.find(r=>r[3]-r[1]<2&&r[2]-r[0]>4&&r[0]>m.x+8&&r[0]<m.x+60&&Math.abs(r[1]-m.y+3)<6);if(m===mk[0]&&b)fr=true;cima.set(m,b?Math.min(topo(m)-1,b[1]-m.h*1.25):topo(m)-1)}
 const ini={k:num.k,y:num.y+num.h*.3},fimT=i=>i<l.length?l[i]:null,ult=l[q.fim];
 const en=l.slice(q.j+1,q.a[0]).filter(o=>!(fr&&o.k===mk[0].k&&o.y>cima.get(mk[0]))); 
 // alternativas altas (tabelas, gráficos): o corte fica na maior faixa em branco
 const dist=mk.slice(1).map((m,i)=>m.k===mk[i].k?m.y-mk[i].y:0).filter(Boolean),alta=dist.length&&Math.min(...dist)>60,cor=[];if(alta)for(let i=0;i<5;i++){const m=mk[i],a=mk[i-1];cor[i]=a&&a.k===m.k?await vao(C,m.k,a.y+4,m.y+2):await vao(C,m.k,Math.max(m.k===num.k?ini.y:C.fx[m.k].y0,m.y-Math.min(...dist)),m.y+2)}
 // quadro de dados impresso ao lado das alternativas: vai para o enunciado
 let xs=null,lado=null;if(mk.every(m=>m.k===mk[0].k)&&ult.k===mk[0].k){const F0=C.fx[mk[0].k],P=await pagina(C,F0.p),G=P.g.filter(r=>r[0]>mk[0].x+55&&r[2]<F0.x1+4&&r[3]>topo(mk[0])-4&&r[1]<ult.y&&r[1]>topo(mk[0])-40&&r[3]<ult.y+80);
  if(G.length){const x=Math.min(...G.map(r=>r[0])),ok=mk.every((m,i)=>{const o=l.slice(m.j,(mk[i+1]?.j??q.fim+1)).filter(o=>o.x<x-2);return(o.length>1||o[0].w>m.w+4)&&o.every(o=>(o.x===m.x&&o.w<=m.w?0:o.x+o.w)<x+1)});
   if(ok){xs=x;const b=Math.max(...G.map(r=>r[3])),t=Math.min(...G.map(r=>r[1]));lado=await recorta(C,{k:mk[0].k,y:t-3},{k:mk[0].k,y:Math.max(b,...l.filter(o=>o.k===mk[0].k&&o.x>=x-2&&o.y>t&&o.y<=b).map(o=>o.y))+4},{x0:x-3})}}}
 const h=!papel&&await blocos(C,en,ini,{k:mk[0].k,y:cor[0]??cima.get(mk[0])});
 const enun=h?{p:h}:{c:await(recorta(C,ini,{k:mk[0].k,y:cor[0]??cima.get(mk[0])},{sobeFim:!alta}))};enun.t=plano(en);enun.x=lado;
 // a última alternativa pode terminar em figura
 const PE=(await pagina(C,mk[4].p)).g.filter(r=>mk[4].k===ult.k&&r[1]<ult.y+4&&r[3]>topo(mk[4])&&r[0]>mk[4].x&&r[2]<C.fx[ult.k].x1+4&&r[3]-r[1]>6&&r[3]<mk[4].y+90),base=Math.max(ult.y+ult.h*.9,...PE.map(r=>r[3]+2));
 const alt=[];for(let i=0;i<5;i++){const m=mk[i],par=mk[i+1]&&mk[i+1].k===m.k&&Math.abs(mk[i+1].y-m.y)<3?mk[i+1]:null,px=mk.find((o,t)=>t>i&&(o.k!==m.k||o.y>m.y+3)),pd=mk[i-1]&&mk[i-1].k===m.k&&Math.abs(mk[i-1].y-m.y)<3;
  const its=l.slice(m.j,i<4?mk[i+1].j:q.fim+1).map((o,t)=>t?o:{...o,s:o.s.replace(/^\s*\([A-E]\)\s*/,''),x:o.x+(o.w>m.w?m.w+2:0),w:Math.max(0,o.w-m.w-2)}).filter(o=>o.s.trim()&&(xs==null||o.x<xs-2));
  let ht=!papel&&!par&&!pd&&!alta&&its.length&&1?so1(await blocos(C,its,{k:m.k,y:topo(m)},px?{k:px.k,y:topo(px)}:{k:ult.k,y:base+1},xs!=null?xs-3:null)):null;
  // em fração, o numerador vem antes da letra na página: para leitura em voz alta, vale a posição
  const y0=cima.get(m),nx=mk[i+1]?.k===m.k?mk[i+1]:null,ler=y0<topo(m)-1.5&&!alta?l.filter(o=>o.k===m.k&&o!==l[m.j]&&o.y>y0&&(nx?o.y<=cima.get(nx)+2:o.y<=base)&&(xs==null||o.x<xs-2)).sort((a,b)=>a.y-b.y||a.x-b.x):its;
  alt.push({m,its,ler,h:ht,fim:px?(alta&&px.k!==m.k?{k:m.k,y:C.fx[m.k].y1}:{k:px.k,y:cor[i+1]??cima.get(px)}):{k:ult.k,y:base},de:{k:m.k,y:cor[i]??cima.get(m)},o:{sobe:!alta,sobeFim:!!px&&!alta,tapa:[m],...(pd?{x0:m.x-1}:{}),...(par?{x1:par.x-2}:xs!=null?{x1:xs-3}:{})}})}
 const todas=alt.every(a=>a.h);
 const R=[];for(const a of alt)R.push({h:todas?a.h.replace(/^<p[^>]*>|<\/p>$/g,'').replace(/<\/p><p[^>]*>/g,'<br>'):'',c:todas?null:await recorta(C,a.de,a.fim,a.o),t:plano(a.ler)});
 let ap=null;if(q.ap){const A0=q.ap,a={k:A0.de.k,y:topo(A0.de)-2},b={k:A0.ate.k,y:topo(A0.ate)-2};if(!papel)A0.p??=await blocos(C,l.slice(l.indexOf(A0.de),l.indexOf(A0.ate)),a,b)||0;ap=!papel&&A0.p?{p:A0.p}:{c:await recorta(C,a,b)}}
 return{enun,alt:A?[...A.l].map(x=>R['ABCDE'.indexOf(x)]):R,ap,recorte:!h||!todas,num:q.n}}
// bytes do PDF, para o site entregar à cópia aberta dentro do Claude
const bytes=async p=>{const b=await pega(p.id);if(b)return b;const r=await fetch(ALT[p.id]?.u||p.pdf);if(!r.ok)throw Error('rede');const x=await r.arrayBuffer();guarda(p.id,x);return x};
window.CADERNO={bytes,abre,usa,questao,tem:async p=>!!(await pega(p.id))};
}
