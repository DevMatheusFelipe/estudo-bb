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
#acc{position:fixed;inset:0;z-index:50;background:#8f1d3a;display:grid;place-items:center;padding:20px;overflow:auto;color-scheme:light;transition:opacity .4s}
#acc.vai{opacity:0}#acc .box{background:#fff;color:#260b14;width:min(430px,100%);border-radius:18px;padding:32px 28px;animation:entra .5s cubic-bezier(.2,.8,.2,1) both}
#acc h1{font-size:34px}#acc p{margin-top:10px}#acc .n{color:#6d4a55;font-size:14px;margin-top:18px}
#acc .tabs{display:flex;gap:8px;margin-top:22px}#acc .tabs button{flex:1;border-color:#e6cbd2}#acc .tabs [aria-pressed=true]{background:#260b14;color:#fff}
#acc label{display:block;font-weight:700;margin:16px 0 6px}#acc input{width:100%;min-height:46px;border:1px solid #c9a9b2;border-radius:10px;padding:10px 12px;font-size:16px;background:#fff;color:#260b14}
#acc .go{width:100%;margin-top:20px}#acc .er{color:#b3261e;min-height:24px}#acc .bom{color:#0b7f8a}#acc .l{border:0;padding:0 4px;text-decoration:underline;color:#0b6b74}`;
document.head.appendChild(st);
let box=null,A,F,auth,fs,ligado=false,poll=null;
function shell(h){if(!box){box=document.createElement("div");box.id="acc";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","Acesso à plataforma");document.body.appendChild(box);for(const s of ["nav","main","footer"])document.querySelector(s).inert=true}
 box.innerHTML=`<div class="box"><h1>Estudo para o BB</h1>${h}</div>`}
function fechar(){for(const s of ["nav","main","footer"])document.querySelector(s).inert=false;if(!box)return;const b=box;box=null;b.classList.add("vai");setTimeout(()=>b.remove(),400)}
async function carregar(){const base=`https://www.gstatic.com/firebasejs/${FB_VER}/`,[a,b,c]=await Promise.all(["app","auth","firestore"].map(m=>import(`${base}firebase-${m}.js`)));
 const app=a.initializeApp(FB_CFG);A=b;F=c;auth=A.getAuth(app);auth.languageCode="pt-BR";fs=F.initializeFirestore(app,{ignoreUndefinedProperties:true})}
const voltar=()=>({url:new URL("acao.html",location.href).href});
const semConta='<button class="l" type="button" id="aS">Usar sem conta neste aparelho</button>';
const liberaSem=()=>{const b=box.querySelector("#aS");if(b)b.onclick=()=>{fechar();window.ESTUDO.aviso("Sem conta: o progresso fica só neste navegador.")}};
function login(cad,ok){shell(`<p>${cad?"Crie sua conta para estudar em qualquer aparelho.":"Entre para continuar de onde parou."}</p>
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
