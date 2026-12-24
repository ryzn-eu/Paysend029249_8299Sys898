const site=location.hostname.replace(/^www\./,'')
const services={
 'net-orion.it':['Orion','Verifica la copertura FWA','/#copertura','Copertura'],
 'infohorizon.it':['InfoHorizon','Consulta i documenti del gruppo','/','Documenti'],
 'sbrotto-holding.it':['S. Brotto Holding','Conosci le società del gruppo','/#ecosistema-1','Partnership'],
 'sb-horizon.it':['Horizon Italia','Scopri i servizi in Italia','/','Assistenza'],
 'sb-horizon.eu':['Horizon Global','Esplora la rete internazionale','/','Assistenza']
}
const host=document.createElement('div')
host.setAttribute('translate','no')
document.body.append(host)
const root=host.attachShadow({mode:'open'})
root.innerHTML=`<style>
:host{font:15px/1.45 system-ui;color:#122744;text-align:left;letter-spacing:normal}
*{box-sizing:border-box}button,a,input,select,textarea{font:inherit}
button,a{cursor:pointer;border:none;border-radius:12px;padding:10px 14px;background:#114f61;color:white;text-decoration:none}
button:disabled{opacity:.55}button:hover,a:hover{filter:brightness(1.15)}
.bar{position:fixed;z-index:110;bottom:calc(10px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);display:flex;align-items:center;background:#082237;color:white;padding:5px;border:1px solid #fff3;border-radius:18px;box-shadow:0 6px 25px #001c3740;width:max-content;max-width:96vw}
.bar a{background:transparent;padding:4px 10px;font-size:13px;line-height:1.25}
.bar b{color:#8cf0d9;display:block}.bar button{padding:9px;background:transparent;font-size:18px}
dialog{background:white;color:#112943;border:none;border-radius:22px;width:min(460px,94vw);padding:24px;max-height:86dvh;box-shadow:0 22px 90px #00132955}
dialog::backdrop{background:#031728aa}h2,h3,p{margin:8px 0 14px}small{color:#196358;font-weight:700}
.close{float:right}input,select,textarea{width:100%;margin:5px 0 14px;padding:12px;border:1px solid #aebcc7;border-radius:10px;color:#10243a;background:white}
article{border-top:1px solid #dee5eb;padding:12px 0;overflow-wrap:anywhere}
article button,form button{margin:4px;font-size:14px}.secondary{background:#e8f1f3;color:#114f61}
output{display:block;color:#9e3b15;white-space:pre-line}#news{white-space:pre-wrap;overflow-wrap:anywhere}
@media print{.bar,dialog{display:none}}
</style>
<div class="bar"><a></a><button aria-label="Servizio successivo">›</button><button aria-label="Chiudi promozione">×</button></div>
<dialog aria-label="Area Horizon"><button class="close" aria-label="Chiudi">×</button><small>HORIZON ID</small><h2></h2><p id="news"></p><output role="status"></output><section></section></dialog>`
const $=q=>root.querySelector(q)
const node=(tag,text,parent)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
const bar=$('.bar'),link=$('a'),dialog=$('dialog'),section=$('section')
const offers=Object.entries(services).filter(([domain])=>domain!==site).map(([domain,[title,text,path]])=>[title,text,'https://'+domain+path])
for(const [domain,title,description] of [
 ['ioregreen.it','iORE Green','Energia e servizi per la casa'],
 ['hcinstitute.it','Horizon Core Institute','Esplora l’istituto'],
 ['horizon-globaltour.it','GlobalTour','Scopri le destinazioni'],
 ['orionos.it','OrionOS','Conosci il sistema operativo'],
 ['hubsoft-horizon.it','Horizon Store','Esplora le applicazioni'],
 ['orionsearch.it','Orion Search','Cerca sul web'],
 ['horizongames.it','Horizon Games','Scopri i giochi'],
 ['pl-globalaura.com','Aura','Servizi per artisti ed etichette'],
 ['orion-ai.it','Orion AI','Esplora l’assistente'],
 ['landrafashion.it','LandraFashion','Scopri la moda']
])if(site!==domain)offers.push([title,description,'https://'+domain+'/'])
const now=new Date()
if(now.getMonth()===11||(now.getMonth()===0&&now.getDate()<=6)){
 offers.unshift(['Buone feste · Santa Tracker','Segui il viaggio di Maria e Giuseppe →','https://sb-horizon.eu/santatracker/'])
 if(services[site])offers.splice(1,0,['Speciale feste','Chiedi informazioni sugli sconti →','#promozioni'])
}
let index=0
let rotate
function schedule(){
 clearTimeout(rotate)
 if(!bar.isConnected||document.hidden||bar.matches(':focus-within,:hover'))return
 rotate=setTimeout(()=>{next();schedule()},12000)
}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 for(const type of ['mouseenter','mouseleave','focusin','focusout'])bar.addEventListener(type,()=>queueMicrotask(schedule))
 document.addEventListener('visibilitychange',schedule)
 schedule()
}
function next(){
 const [title,text,url]=offers[index++%offers.length]
 link.replaceChildren()
 node('b',title,link)
 link.append(text)
 link.href=url
 link.onclick=url==='#promozioni'?e=>{e.preventDefault();openPortal('Promozioni')}:null
}
next()
$('.bar button').onclick=next
$('.bar button:last-child').onclick=()=>{clearTimeout(rotate);bar.remove();try{sessionStorage.setItem('hide-network','1')}catch{}}
try{if(sessionStorage.getItem('hide-network'))bar.remove()}catch{}
$('.close').onclick=()=>dialog.close()
let auth,api,topic=services[site]?.[3],generation=0
const status=text=>$('output').textContent=text
async function call(path,data,anonymous=false){
 const headers={}
 if(!anonymous)headers.Authorization='Bearer '+await auth.currentUser.getIdToken()
 if(data)headers['Content-Type']='application/json'
 const res=await fetch('https://horizon-portali.se-02-ba-bro.workers.dev/'+path,{method:data?'POST':'GET',headers,body:JSON.stringify(data)})
 if(!res.ok)throw Error(res.status===429?'Limite giornaliero raggiunto.':'Servizio non disponibile. Riprova tra poco.')
 return res.json()
}
function action(button,fn){
 return async e=>{
  e.preventDefault()
  button.disabled=true
  status('')
  try{await fn()}catch(err){status(err.code?'Operazione non riuscita. Controlla le credenziali e riprova.':err.message)}
  finally{button.disabled=false}
 }
}
function button(label,fn,parent=section){
 const b=node('button',label,parent)
 b.type='button'
 b.onclick=action(b,fn)
 return b
}
async function render(){
 const current=++generation
 section.replaceChildren()
 status('')
 const user=auth.currentUser
 if(!user){
  section.innerHTML=`<p>Usa lo stesso account di SB-Horizon Italia ed Europa.</p><form><label>Email<input type="email" autocomplete="username" required></label><label>Password<input type="password" autocomplete="current-password" required></label><button>Accedi</button></form><p><a style="display:inline-block" href="https://sb-horizon.it/">Crea un account su Horizon Italia ↗</a></p>`
  const form=$('form'),email=$('input'),pass=$('input[type=password]')
  form.onsubmit=action($('form button'),()=>api.signInWithEmailAndPassword(auth,email.value.trim(),pass.value))
  button('Recupera password',async()=>{
   if(!email.reportValidity())return
   await api.sendPasswordResetEmail(auth,email.value.trim())
   status('Se l’account esiste, controlla la posta.')
  }).className='secondary'
  return
 }
 node('article',user.email,section)
 button('Esci',()=>api.signOut(auth)).className='secondary'
 if(!user.emailVerified)button('Verifica email',async()=>{await api.sendEmailVerification(user);status('Controlla la posta e accedi di nuovo.')})
 try{
  const {tickets,staff}=await call('me')
  if(current!==generation)return
  node('h3','Le mie richieste',section)
  const select=node('select','',section)
  select.setAttribute('aria-label','Oggetto della richiesta')
  for(const name of new Set([services[site][3],'Assistenza','Promozioni']))node('option',name,select)
  select.value=topic
  const question=node('textarea','',section)
  question.placeholder='Descrivi la richiesta. Evita password e dati sensibili.'
  question.setAttribute('aria-label','Messaggio per lo staff')
  question.maxLength=350
  button('Invia richiesta',async()=>{topic=select.value;const {id}=await call('ticket',{topic,question:question.value});await render();status('Richiesta n. '+id+' ricevuta.')})
  button('Aggiorna',render).className='secondary'
  node('p','Controlla qui lo stato delle richieste inviate da questo portale.',section)
  const row=(t,parent)=>{const entry=node('article','#'+t.id+' · '+t.topic+' · '+t.created.slice(0,10)+' — '+t.state,parent)
   if(t.question)node('p',t.question,entry)
   if(t.reply)node('p','Staff · '+t.reply,entry)
   return entry
  }
  for(const t of tickets)row(t,section)
  if(!staff)return
  node('h3','CMS · Avviso pubblico',section)
  const area=node('textarea','',section)
  area.maxLength=240
  area.setAttribute('aria-label','Testo avviso')
  area.value=$('#news').textContent
  button('Pubblica',async()=>{await call('notice',{message:area.value});await news();status('Avviso aggiornato.')})
  button('Rimuovi avviso',async()=>{await call('notice',{message:''});area.value='';await news()}).className='secondary'
  const {rows,stats}=await call('queue')
  if(current!==generation)return
  node('h3','Attività · ultimi 30 giorni',section)
  node('p',stats.users+' utenti con richieste · '+stats.total+' richieste',section)
  for(const t of rows){
   const el=row(t,section)
   const response=node('textarea',t.reply||'',el)
   response.placeholder='Risposta privata'
   response.maxLength=350
   response.setAttribute('aria-label','Risposta alla richiesta '+t.id)
   button('Invia risposta',async()=>{await call('reply',{id:t.id,reply:response.value});await render()},el)
   if(t.state!=='Chiusa')for(const state of ['In lavorazione','Chiusa'])button(state,async()=>{await call('state',{id:t.id,state});await render()},el)
  }
 }catch(err){if(current===generation)status(err.message)}
}
async function news(){
 const {message}=await call('notice',undefined,true)
 $('#news').textContent=message||''
 if(message){link.replaceChildren();node('b',services[site][0],link);link.append(message.slice(0,66));link.href='#avviso';link.onclick=e=>{e.preventDefault();openPortal()}}
 else if(link.hash==="#avviso")next()
}
function openPortal(choice=services[site][3]){
 topic=choice
 dialog.showModal()
 if(auth)render()
 else status('Connessione a Horizon ID… Se il servizio non risponde, ricarica la pagina.')
}
async function start(){
 $('h2').textContent=services[site][0]
 document.querySelectorAll('[data-portal]').forEach(b=>b.onclick=()=>openPortal(b.dataset.topic||undefined))
 const base='https://www.gstatic.com/firebasejs/10.5.0/'
 const [app,sdk]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js')])
 api=sdk
 auth=sdk.getAuth(app.getApps().length?app.getApp():app.initializeApp({apiKey:'AIzaSyBJjhL9-d-2QMKDYviV7KfYhUOHWDAoasU',authDomain:'horizongls.firebaseapp.com',projectId:'horizongls'}))
 sdk.onAuthStateChanged(auth,user=>{
  document.querySelectorAll('[data-portal]:not([data-topic])').forEach(b=>b.textContent=user?'Area personale':'Accedi')
  if(dialog.open)render()
  else{generation++;section.replaceChildren()}
 })
 news().catch(()=>{})
}
if(services[site])start().catch(()=>{status('Horizon ID non disponibile. Ricarica la pagina.');auth=null})
