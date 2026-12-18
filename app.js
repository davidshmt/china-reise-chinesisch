const main=document.querySelector('main'),nav=document.querySelector('nav'),speech=window.speechSynthesis
const paths={
 book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
 show:'M4 3H20Q22 3 22 5V16Q22 18 20 18H10L4 22V18Q2 18 2 16V5Q2 3 4 3M7 9H17M7 13H14',
 gear:'M3 7H8M12 7H21M3 17H13M17 17H21M8 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M13 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
 arrow:'M4 12H20M14 6L20 12L14 18',right:'M9 6L15 12L9 18',down:'M6 9L12 15L18 9',back:'M15 6L9 12L15 18',
 repeat:'M3 11A9 9 0 1 1 5 18M3 4V11H10',check:'M4 12L9 17L20 6',play:'M7 4L20 12L7 20Z',circle:'M12 3a9 9 0 1 0 .1 0',
 sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
 heart:'M12 21L3 12C-2 4 8 0 12 7C16 0 26 4 21 12Z',close:'M6 6L18 18M18 6L6 18'}
const icon=(k,fill=false)=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
const scene=`<svg class="scene" viewBox="0 0 360 224" aria-hidden="true">
<circle cx="293" cy="68" r="32" fill="#ff8967"/>
<path fill="#92c4cc" d="M0 139L29 129L64 136L108 121L142 128L187 109L209 115L252 90L284 110L340 89L360 95V167H0"/>
<path fill="#5894a4" d="M0 154V141H18V127H32V144H49V138H78V129H97V147H122V119H135V136H145V113H157V133H166V106H176V94H188V136H215V119H240V100H250V111H266V86H280V139H312V105H330V89H345V112H360V163H0"/>
<g fill="#20566a"><path d="M211 151L220 81H225L234 151H228L222 107L217 151ZM221 84V38H224V84M222 40V17H223V40"/><circle cx="222.5" cy="76" r="7"/><circle cx="222.5" cy="111" r="14"/>
<path d="M253 151V91L260 83L264 61L268 83L274 91V151M283 151L291 70H310V151ZM294 75H306L305 86H293Z" fill-rule="evenodd"/>
<path d="M311 151Q331 86 319 45L336 38Q350 73 334 151Z"/><path d="M0 152V146H26V138H39V144H54V132H66V145H95V139H112V145H132V134H160V145H173V125H186V133H199V148H242V132H250V144H360V224H0"/></g>
<path d="M323 49Q337 91 318 139M210 111H235M261 93V136M268 93V136" stroke="#93c9cd" fill="none" stroke-width="2"/>
<path fill="#73b3bd" d="M0 152H360V224H0Z"/><path stroke="#d9eef4" d="M6 157H90M121 161H162M201 156H244M287 160H329M263 169H358M0 183H60M127 209H204"/>
<path stroke="#245968" fill="none" stroke-linecap="round" stroke-width="1.6" d="M170 69q5 0 7 4q2-5 7-6M190 55q4 0 5 3q2-4 6-4"/></svg>`
const btn=(a,t,c='',label='')=>`<button data-a="${a}" class="${c}" ${label?'aria-label="'+label+'"':''}>${t}</button>`
const bare=(a,k,l)=>btn(a,icon(k),'bare',l),zh=(e,c='')=>`<div lang="zh" class="${c}">${e.zh}</div>`
const key='mandarin-v1'
let state={done:[],boxes:{},fav:[]},units,all,lessons,voice,offline=false,noAudio=false,tab=0,expanded,filter=0,q='',round,task,item,locked
try{state=JSON.parse(localStorage.getItem(key))||state}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{alert('Speichern fehlgeschlagen. Bitte sichere deinen Fortschritt als Datei.')}}
function hint(){
 const el=document.querySelector('#hint')
 if(el)el.innerHTML=voice&&!noAudio?'':'<div class="notice">Für Hörübungen lade eine Mandarin-Stimme auf dein iPhone. Öffne Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Chinesisch. Öffne die App danach erneut.</div>'
}
function voices(){
 const v=speech?.getVoices().filter(v=>/^zh[-_]CN$/i.test(v.lang))||[]
 voice=v.find(v=>v.localService)||v[0];hint()
}
speech?.addEventListener('voiceschanged',voices);voices()
function say(e,rate=1){
 if(!voice)return hint()
 speech.cancel()
 const u=new SpeechSynthesisUtterance(e.zh.replace(/1[12][09]/g,n=>Array.from(n,d=>({'1':'幺','2':'二','0':'零','9':'九'})[d]).join('')))
 u.lang='zh-CN';u.voice=voice;u.rate=rate
 u.onerror=x=>{if(!['interrupted','canceled'].includes(x.error)){noAudio=true;hint()}}
 u.onend=()=>{noAudio=false;hint()};speech.speak(u)
}
const audio=e=>`<div class="row">${btn('sound:'+e.i,icon('sound'),'','Anhören')}${btn('slow:'+e.i,'Langsam')}</div>`
const face=e=>`${zh(e,'big')}<div class="py">${e.py}</div><b>${e.de}</b><small>${e.tip||''}</small>`
function page(html,hide=false){
 speech?.cancel()
 main.innerHTML=html
 nav.innerHTML=hide?'':['Lernen','Zeigen'].map((s,i)=>btn('tab:'+i,icon(i?'show':'book')+s,tab===i?'on':'')).join('')
 hint();scrollTo(0,0)
}
const head=(title,a='home')=>`<header>${bare(a,'back','Zurück')}<h1 class="grow">${title}</h1></header>`
const done=l=>state.done.includes(l.id),next=()=>lessons.find(l=>!done(l))
function due(){return all.filter(e=>state.boxes[e.zh]?.due<=Date.now()).sort((a,b)=>state.boxes[a.zh].due-state.boxes[b.zh].due)}
function home(reset=true){
 tab=0
 const n=next()||lessons[0],d=due().length
 if(reset)expanded=n.u
 page(`<header><div class="row"><span class="seal" lang="zh">中</span><h1>Reisechinesisch</h1></div>${bare('settings','gear','Einstellungen')}</header>
 <section class="hero"><small>Einheit ${n.u+1} · Lektion ${n.j+1}</small><h2>${n.title}</h2><span>${units[n.u].name}</span>
 ${scene}${btn('start:'+n.i,(next()?'Weiterlernen':'Von vorne üben')+icon('arrow'),'primary')}</section>
 ${btn('review',`<span class="bubble">${icon('repeat')}</span><span class="grow">Wiederholen<small>${d?d+' fällig · ca. 5 Min.':'Aktuell nichts fällig'}</small></span>`+icon('right'),'wide')}
 <h2>Dein Lernpfad</h2><div class="path">${units.map((u,i)=>`<section class="unit ${i===n.u?'current':''} ${u.lessons.every(done)?'done':''}">
 ${btn('unit:'+i,`<span class="num">${u.lessons.every(done)?icon('check'):i+1}</span><span class="grow">${u.name}<small>${u.lessons.filter(done).length} von ${u.lessons.length} Lektionen</small></span>`+icon(i===expanded?'down':'right'),'row')}
 ${i===expanded?'<div class="lessons">'+u.lessons.map(l=>btn('start:'+l.i,icon(done(l)?'check':l===n?'play':'circle')+'<span class="grow">'+l.title+'</span>'+icon('right'),l===n||done(l)?'accent':'')).join('')+'</div>':''}</section>`).join('')}</div>`)
}
function settings(){
 page(head('Einstellungen')+`<h2>Offline lernen</h2><p id="cache">${offline?'Alle Dateien sind offline verfügbar.':'Offline-Speicher noch nicht bestätigt. Bleib beim ersten Öffnen online.'}</p><div id="hint"></div>${audio(all[0])}
 <h2>Fortschritt</h2><p>Deine Lektionen, Wiederholungen und Favoriten bleiben in diesem Browser. Sichere sie vor einem Gerätewechsel.</p>
 <div class="stack">${btn('export','Fortschritt sichern','primary')}${btn('import','Fortschritt laden')}<input hidden type="file" accept=".json,application/json" id="file"></div>
 <small>Richtige Antworten wiederholst du nach 1, 2, 4, 8 und dann jeweils 16 Tagen. Bei einem Fehler beginnst du für diesen Eintrag wieder mit einem Tag.</small>`)
 document.querySelector('#file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 try{
 const s=JSON.parse(await f.text())
 if(![s.done,s.fav].every(a=>Array.isArray(a)&&a.every(x=>typeof x==='string'))||!s.boxes||Array.isArray(s.boxes)||typeof s.boxes!=='object'||!Object.values(s.boxes).every(b=>[1,2,3,4,5].includes(b.level)&&Number.isFinite(b.due)))throw Error()
 if(confirm('Aktuellen Fortschritt und Favoriten durch die Sicherung ersetzen?')){state=s;save();home()}
 }catch{alert('Die Datei ist keine gültige Sicherung.')}
 }
}
const cats=['Alle','Favoriten','Restaurant','Taxi','Hotel','Notfall','Unterwegs','Bezahlen','Café','Einkaufen','Small Talk']
const fav=e=>btn('fav:'+e.i,icon('heart',state.fav.includes(e.zh)),'bare accent','Favorit umschalten')
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s]/g,'').replace('ß','ss')
function cards(){
 const list=all.filter(e=>e.cat&&(!filter||(filter===1?state.fav.includes(e.zh):cats[filter]===e.cat))&&norm([e.zh,e.de,e.py,e.tip,e.cat].join(' ')).includes(norm(q))).sort((a,b)=>(a.pin||99)-(b.pin||99))
 document.querySelector('#cards').innerHTML=list.map(e=>`<article class="card">${btn('show:'+e.i,e.de+zh(e),'bare')}<div class="wide" style="padding:0;margin:0">${audio(e)}${fav(e)}</div></article>`).join('')||(filter===1&&!q?'Tippe auf ein Herz, um einen Satz zu merken.':'Keine Treffer.')
}
let pos=0
function travel(){
 tab=1;page(`<header><h1>Zeigen</h1><small>Zum Vergrößern antippen</small></header><input type="search" placeholder="Deutsch, 中文 oder Pinyin" aria-label="Suche"><div class="scroll">${cats.map((c,i)=>btn('cat:'+i,c,i===filter?'chosen':'')).join('')}</div><div id="hint"></div><div id="cards"></div>`)
 const input=document.querySelector('input');input.value=q;input.oninput=()=>{q=input.value;cards()};cards()
 document.querySelector('.chosen').scrollIntoView({block:'nearest',inline:'nearest'})
}
function show(e){
 page(`<header>${bare('return','back','Zurück')}<b>${e.cat}</b>${fav(e)}</header><div class="center">${zh(e,'huge')}<p class="py">${e.py}</p><h2>${e.de}</h2><p>${e.tip||''}</p><div id="hint"></div><br>${audio(e)}</div>`,true)
}
function shuffle(arr){
 const a=arr.slice()
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function start(l){
 if(!l&&!due().length)return page(head('Wiederholen')+'<p>Heute ist nichts mehr fällig. Du kannst jede Lektion im Lernpfad erneut öffnen.</p>'+btn('home','Zum Lernpfad','wide'))
 const entries=l?l.entries:due().slice(0,12)
 const queue=entries.map((e,i)=>{
 let type=e.sign?'read':e.tone?'tone':['listen','translate','speak','tiles'][i%4]
 if(!l&&!e.sign&&!e.tone)type=shuffle(['listen','translate','tiles','speak'])[0]
 if(type==='tiles'&&!e.tiles)type='translate'
 return {e,type}
 })
 if(l&&!entries[0].sign)queue.push({type:'pair',e:entries[0],group:shuffle(entries).slice(0,3)})
 while(queue.length<5&&l)queue.push({...queue[queue.length%entries.length]})
 round={l,entries,queue,errors:new Set(),count:0}
 if(!l)return advance()
 page(head(l.title)+`<p>${l.note}</p><div id="hint"></div><br>${btn('go','Üben · '+queue.length+' Aufgaben','primary')}<h2>Zum Kennenlernen</h2>`+entries.map(e=>`<div class="panel">${face(e)}<br>${audio(e)}</div>`).join('')+btn('go','Üben','primary'),true)
}
function finish(){
 const {l,entries,errors}=round
 if(l&&!done(l))state.done.push(l.id)
 for(const e of entries){
 const old=state.boxes[e.zh]
 if(old?.due>Date.now()&&!errors.has(e))continue
 const level=errors.has(e)?1:Math.min(5,(old?.level||0)+1)
 state.boxes[e.zh]={level,due:Date.now()+86400000*2**(level-1)}
 }
 save()
 page(head(l?'Lektion abgeschlossen':'Wiederholung beendet')+'<p>Deine nächsten Wiederholungen sind eingeplant.</p><div class="stack">'+(l&&next()?btn('start:'+next().i,'Weiterlernen','primary'):'')+btn('home','Zum Lernpfad')+'</div>',true)
}
const tones=['1 · hoch →','2 · steigend ↗','3 · tief ˇ','4 · fallend ↘']
let kind,answer,bank,left,right,first,matched
function advance(){
 if(!round.queue.length)return finish()
 task=round.queue.shift();item=task.e;locked=false;kind=task.type
 if((!voice||noAudio)&&['listen','tone','speak'].includes(kind))kind='read'
 const titles={read:'Was bedeutet das?',listen:'Was hörst du?',translate:'Wie sagst du das?',speak:'Sprich den Satz nach.',tone:'Welchen Ton hörst du?',tiles:'Bilde den Satz.',pair:'Verbinde Zeichen und Pinyin.'}
 const total=round.count+round.queue.length+1
 let body=`<header>${bare('home','close','Lektion verlassen')}<progress value="${round.count}" max="${total}"></progress><b>${round.count+1}/${total}</b></header><small>${round.l?.title||'Wiederholen'}</small><h2>${titles[kind]}</h2><div id="hint"></div>`
 if(['tone','listen','read','speak'].includes(kind))body+='<div class="center panel">'+(kind==='read'?zh(item,'big'):kind==='speak'?face(item)+'<br>':'')+audio(item)+'</div>'
 else if(kind!=='pair')body+='<h3>'+item.de+'</h3>'
 if(kind==='pair'){
 left=shuffle(task.group);right=shuffle(task.group);first=null;matched=[]
 body+='<div id="pairs" class="pair"></div>'
 }else if(kind==='tiles'){
 answer=[];bank=shuffle(item.tiles)
 if(bank.join('')===item.tiles.join(''))bank.push(bank.shift())
 body+='<div id="tiles"></div>'
 }else if(kind==='speak'){
 body+='<div class="stack">'+btn('good','Gut','primary')+btn('again','Nochmal')+'</div>'
 }else{
 const pool=[...shuffle(item.lesson.entries),...shuffle(all.filter(e=>!!e.sign===!!item.sign))]
 const choices=[item]
 for(const e of pool)if(choices.every(c=>c.de!==e.de&&c.zh!==e.zh)){choices.push(e);if(choices.length===4)break}
 body+='<div class="stack">'+(kind==='tone'?tones.map((s,i)=>btn('tone:'+(i+1),s)):shuffle(choices).map(e=>btn('answer:'+e.i,kind==='translate'?zh(e):e.de))).join('')+'</div>'
 if(['tone','listen'].includes(kind))body+=btn('silent','Kein Ton? Als Text üben','bare')
 }
 page(body+'<div role="status" id="result"></div>',true)
 if(kind==='tiles')tiles()
 if(kind==='pair')pairs()
 if(['listen','speak','tone'].includes(kind))say(item)
}
function tiles(){
 const tile=i=>btn('tile:'+i,'<span lang="zh">'+bank[i]+'</span>')
 document.querySelector('#tiles').innerHTML='<div class="row wrap tray">'+(answer.map(tile).join('')||'Wähle die Wörter in der richtigen Reihenfolge.')+'</div><div class="row wrap">'+bank.map((s,i)=>answer.includes(i)?'':tile(i)).join('')+'</div><br>'+btn('check','Prüfen','primary')
}
function pairs(){
 const part=(s,i,e,t)=>btn(s+':'+i,t,matched.includes(e)?'correct':first?.e===e&&first.s===s?'chosen':'')
 document.querySelector('#pairs').innerHTML=left.map((e,i)=>part('left',i,e,zh(e))+part('right',i,right[i],right[i].py)).join('')
}
function grade(ok,node){
 if(locked)return
 locked=true;round.count++
 if(!ok){round.queue.push(task);for(const e of task.group||[item])round.errors.add(e)}
 node?.classList.add(ok?'correct':'wrong')
 const el=document.querySelector('#result')
 el.innerHTML=`<section class="feedback ${ok?'':'wrong'}"><b>${ok?'Richtig!':kind==='speak'?'Du übst das gleich nochmal.':'Noch nicht ganz. Das kommt nochmal.'}</b>${kind==='tone'?'<p>'+tones[item.tone-1]+'</p>':''}${(task.group||[item]).map(e=>face(e)+audio(e)).join('')}</section>`+btn('next','Weiter','primary')
 el.scrollIntoView({block:'nearest'})
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return
 const [a,v]=b.dataset.a.split(':'),i=Number(v),e=all[i]
 switch(a){
 case 'tab':if(i){filter=0;q='';travel()}else home();break
 case 'home':home();break
 case 'settings':settings();break
 case 'unit':{const y=b.getBoundingClientRect().top;expanded=expanded===i?-1:i;home(false);scrollBy(0,document.querySelectorAll('.unit')[i].getBoundingClientRect().top-y);break}
 case 'export':{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));link.download='Mandarin-Fortschritt.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);break}
 case 'import':document.querySelector('#file').click();break
 case 'cat':filter=i;travel();break
 case 'show':pos=scrollY;show(e);break
 case 'return':travel();scrollTo(0,pos);break
 case 'fav':state.fav=state.fav.includes(e.zh)?state.fav.filter(x=>x!==e.zh):state.fav.concat(e.zh);save();if(document.querySelector('#cards'))cards();else show(e);break
 case 'sound':case 'slow':say(e,a==='slow'?.6:1);break
 case 'start':start(lessons[i]);break
 case 'review':start();break
 case 'go':case 'next':advance();break
 default:
 if(locked)return
 switch(a){
 case 'silent':noAudio=true;round.queue.unshift(task);advance();break
 case 'tone':grade(i===item.tone,b);break
 case 'answer':grade(e===item,b);break
 case 'good':case 'again':grade(a==='good');break
 case 'tile':answer=answer.includes(i)?answer.filter(x=>x!==i):answer.concat(i);tiles();break
 case 'check':grade(answer.map(j=>bank[j]).join('')===item.tiles.join(''));break
 case 'left':case 'right':{
 const x=(a==='left'?left:right)[i]
 if(matched.includes(x))return
 if(!first||first.s===a)first={s:a,e:x}
 else if(first.e!==x)return grade(false,b)
 else{matched.push(x);first=null}
 pairs();if(matched.length===left.length)grade(true)
 }
 }
 }
})
async function init(){
 units=await (await fetch('data/lessons.json')).json();all=[];lessons=[]
 units.forEach((unit,u)=>unit.lessons.forEach((l,j)=>{
 Object.assign(l,{u,j,i:lessons.length,id:u+'-'+j});lessons.push(l)
 l.entries.forEach(e=>{Object.assign(e,{i:all.length,lesson:l,sign:u===10});all.push(e)})
 }))
 home()
 if('serviceWorker' in navigator){
 await navigator.serviceWorker.register('./service-worker.js')
 await navigator.serviceWorker.ready
 offline=true
 const el=document.querySelector('#cache');if(el)el.textContent='Alle Dateien sind offline verfügbar.'
 }
}
init().catch(()=>{if(!all)main.textContent='Laden fehlgeschlagen. Öffne die App einmal mit Internetverbindung.'})
