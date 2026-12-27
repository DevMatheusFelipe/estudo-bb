/* Estudo para o BB: contas (e-mail e senha, com confirmação) e banco de dados no Firebase.
   Mesmo método do Vade Mecum OAB. Só entra em ação fora do Claude, por exemplo no GitHub Pages.
   A configuração é pública por natureza: quem protege os dados são as regras em firestore.rules. */
(function(){
"use strict";
const FB_VER="13.5.1";
const FB_CFG={
 apiKey:"AIzaSyA1SazVwUh95XNi19TO1g7i9mYXgtbVWH4",
 authDomain:"estudo-para-o-bb.firebaseapp.com",
 projectId:"estudo-para-o-bb",
 storageBucket:"estudo-para-o-bb.firebasestorage.app",
 messagingSenderId:"267497948829",
 appId:"1:267497948829:web:c85d9fd562498694deb674"
};
const CONTA=window.CONTA={user:null,iniciar(){},sair(){},excluir(){}};
if(!FB_CFG)return;
const DONO="estudo-bb-dono";
const e=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const MSG={"auth/email-already-in-use":"Este e-mail já tem conta. Use Entrar.","auth/invalid-email":"E-mail inválido.","auth/invalid-credential":"E-mail ou senha incorretos.","auth/wrong-password":"E-mail ou senha incorretos.","auth/user-not-found":"E-mail ou senha incorretos.","auth/weak-password":"A senha precisa ser mais longa: use pelo menos 8 caracteres.","auth/password-does-not-meet-requirements":"A senha não atende às exigências. Use pelo menos 8 caracteres, com letras e números.","auth/missing-password":"Digite a senha.","auth/too-many-requests":"Muitas tentativas. Aguarde alguns minutos.","auth/network-request-failed":"Sem conexão. Verifique a internet.","auth/requires-recent-login":"Por segurança, saia, entre de novo e repita a exclusão."};
const msg=x=>MSG[x&&x.code]||"Não foi possível concluir. Tente de novo.";
const st=document.createElement("style");st.textContent=`
#acc{position:fixed;inset:0;z-index:50;background:#1f35d6;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);overflow:auto;color-scheme:light;transition:clip-path .8s cubic-bezier(.5,0,.1,1);clip-path:circle(170vmax at 100% 100%)}
#acc.vai{clip-path:circle(0 at 100% 100%)}#acc .par{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:max-content;align-content:start;overflow:hidden;height:100%}#acc .par .az{height:max-content}
#acc .box{background:#fff;color:#0b1450;padding:clamp(28px,5vw,72px);display:flex;flex-direction:column;justify-content:center;min-height:100%}#acc .box>*{width:100%;max-width:440px;margin-inline:auto}
#acc h1{font-size:clamp(28px,3.4vw,44px);color:#1f35d6}#acc p{margin-top:12px}#acc .n{color:#4b5487;font-size:15px;margin-top:20px}
#acc .tabs{display:flex;gap:8px;margin-top:26px}#acc .tabs button{flex:1;border-color:#c9d0f6}#acc .tabs [aria-pressed=true]{background:#fdf22f;border-color:#fdf22f;color:#13208c}
#acc label{display:block;font-weight:700;margin:18px 0 6px}#acc input{width:100%;min-height:50px;border:2px solid #aab5ee;padding:10px 12px;font-size:16px;background:#fff;color:#0b1450}
#acc .go{width:100%;margin-top:22px}#acc .er{color:#c5311b;min-height:26px}#acc .bom{color:#1f35d6}#acc .l{border:0;padding:0;text-decoration:underline;color:#1f35d6;justify-content:start;border-radius:0}
@media(max-width:820px){#acc{grid-template-columns:minmax(0,1fr);grid-template-rows:auto 1fr}#acc .par{grid-template-columns:repeat(8,minmax(0,1fr))}#acc .par .az:nth-child(n+9){display:none}#acc .box{justify-content:start}}`;
document.head.appendChild(st);
let box=null,A,F,auth,fs,ligado=false,poll=null;
function shell(h){if(!box){box=document.createElement("div");box.id="acc";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","Acesso à plataforma");document.body.appendChild(box);for(const s of ["nav","main","footer"])document.querySelector(s).inert=true}
 box.innerHTML=`<div class="par" aria-hidden="true">${window.ESTUDO.painel}</div><div class="box"><h1>Estudo para o BB</h1>${h}</div>`}
function fechar(){for(const s of ["nav","main","footer"])document.querySelector(s).inert=false;if(!box)return;const b=box;box=null;b.classList.add("vai");setTimeout(()=>b.remove(),800)}
async function carregar(){const base=`https://www.gstatic.com/firebasejs/${FB_VER}/`,[a,b,c]=await Promise.all(["app","auth","firestore"].map(m=>import(`${base}firebase-${m}.js`)));
 const app=a.initializeApp(FB_CFG);A=b;F=c;auth=A.getAuth(app);auth.languageCode="pt-BR";fs=F.initializeFirestore(app,{ignoreUndefinedProperties:true})}
const voltar=()=>({url:new URL("acao.html",location.href).href});
const semConta='<button class="l" type="button" id="aS">Usar sem conta neste aparelho</button>';
const liberaSem=()=>{const b=box.querySelector("#aS");if(b)b.onclick=()=>{fechar();window.ESTUDO.aviso("Sem conta: o progresso fica só neste navegador.")}};
function login(cad,ok){shell(`<p>${cad?"Crie sua conta para estudar em qualquer aparelho.":"Entre e o cronograma continua de onde você parou."}</p>
 <div class="tabs"><button type="button" data-m="0" aria-pressed="${!cad}">Entrar</button><button type="button" data-m="1" aria-pressed="${!!cad}">Criar conta</button></div>
 <form novalidate><label for="aE">E-mail</label><input id="aE" type="email" autocomplete="email"><label for="aP">Senha</label><input id="aP" type="password" autocomplete="${cad?"new-password":"current-password"}">${cad?'<p class="n" style="margin-top:6px">Pelo menos 8 caracteres.</p>':""}
 <button class="go pri" type="submit">${cad?"Criar conta":"Entrar"}</button><p class="er" role="alert"></p><p class="bom" role="status">${e(ok||"")}</p></form>${cad?"":'<button class="l" type="button" id="aR">Esqueci minha senha</button><br>'}${semConta}
 <p class="n">Guardamos seu e-mail e seu progresso de estudo, incluindo o rascunho da redação. Só você acessa pela plataforma, e dá para excluir tudo em Fontes.</p>`);
 liberaSem();const q=s=>box.querySelector(s),X=q(".er"),go=q(".go");box.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>login(+b.dataset.m));
 q("form").onsubmit=async ev=>{ev.preventDefault();X.textContent="";const em=q("#aE").value.trim(),pw=q("#aP").value;if(cad&&pw.length<8){X.textContent="Use pelo menos 8 caracteres.";return}go.disabled=true;
  try{if(cad){const c=await A.createUserWithEmailAndPassword(auth,em,pw);await A.sendEmailVerification(c.user,voltar())}else await A.signInWithEmailAndPassword(auth,em,pw)}catch(x){X.textContent=msg(x);go.disabled=false}};
 if(!cad)q("#aR").onclick=async()=>{const em=q("#aE").value.trim();if(!em){X.textContent="Digite seu e-mail acima e toque de novo.";return}try{await A.sendPasswordResetEmail(auth,em,voltar());X.textContent="";q(".bom").textContent="Se houver conta com esse e-mail, o link para criar outra senha está a caminho."}catch(x){X.textContent=msg(x)}}}
function verificar(u){shell(`<p>Falta confirmar seu e-mail.</p><p>Enviamos um link para <b>${e(u.email)}</b>. Abra, confirme e volte: a plataforma abre sozinha.</p><p class="n">Não chegou? Veja a caixa de spam.</p><button class="go pri" type="button" id="aV">Já confirmei</button><p class="er" role="alert"></p><p class="bom" role="status"></p><button class="l" type="button" id="aN">Reenviar</button> <button class="l" type="button" id="aL">Usar outra conta</button>`);
 const X=box.querySelector(".er"),O=box.querySelector(".bom"),ver=async m=>{try{await u.reload()}catch{}if(auth.currentUser?.emailVerified){clearInterval(poll);await pronto(auth.currentUser)}else if(m)X.textContent="Ainda não confirmado. Abra o link do e-mail e tente de novo."};
 box.querySelector("#aV").onclick=()=>ver(true);box.querySelector("#aN").onclick=async()=>{try{await A.sendEmailVerification(u,voltar());X.textContent="";O.textContent="E-mail reenviado."}catch(x){X.textContent=msg(x)}};
 box.querySelector("#aL").onclick=()=>{clearInterval(poll);A.signOut(auth)};clearInterval(poll);poll=setInterval(()=>ver(false),5000)}
const refDe=u=>F.doc(fs,"data/users/"+u.uid+"/estado");
async function pronto(u){if(ligado)return;ligado=true;
 try{await u.getIdToken(true);/* o token precisa trazer o e-mail confirmado, exigido pelas regras */
  /* aparelho compartilhado: o que ficou de outra conta não entra nesta */
  let dono="";try{dono=localStorage.getItem(DONO)||""}catch{}if(dono&&dono!==u.uid)window.ESTUDO.limpaLocal();try{localStorage.setItem(DONO,u.uid)}catch{}
  CONTA.user=u;const r=refDe(u);
  await window.ESTUDO.liga({get:async()=>{const s=await F.getDoc(r);return{exists:s.exists(),metadata:s.metadata,data:()=>JSON.parse(s.data().json)}},set:v=>F.setDoc(r,{json:JSON.stringify(v),u:Date.now()})});
  window.ESTUDO.pinta();fechar()}
 catch(x){ligado=false;CONTA.user=null;shell(`<p>Entramos na sua conta, mas não deu para abrir seu progresso.</p><button class="go pri" type="button" id="aT">Tentar de novo</button><p class="n">${semConta}</p>`);box.querySelector("#aT").onclick=()=>pronto(u);liberaSem()}}
CONTA.sair=async()=>{try{await window.ESTUDO.agora()}catch{window.ESTUDO.aviso("Não deu para salvar agora, então você continua na conta. Verifique a internet.");return}window.ESTUDO.limpaLocal();try{localStorage.removeItem(DONO)}catch{}ligado=true;await A.signOut(auth);location.reload()};
CONTA.excluir=async()=>{const u=CONTA.user;if(Date.now()-Date.parse(u.metadata.lastSignInTime)>240000)throw new Error("Por segurança, saia, entre de novo e repita a exclusão em até quatro minutos.");
 try{await F.deleteDoc(refDe(u));ligado=true;await A.deleteUser(u)}catch(x){throw new Error(msg(x))}window.ESTUDO.limpaLocal();try{localStorage.removeItem(DONO)}catch{}location.reload()};
CONTA.iniciar=async()=>{shell("<p>Abrindo sua conta.</p>");try{await carregar()}catch{shell(`<p>O sistema de contas não carregou. Verifique a internet e recarregue.</p>${semConta}`);liberaSem();return}
 A.onAuthStateChanged(auth,u=>{if(ligado){if(!u&&CONTA.user)location.reload();return}if(!u)login(0);else if(!u.emailVerified)verificar(u);else pronto(u)})};
})();
