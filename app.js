'use strict';
const cards=window.ORACLE_CARDS,back=window.ORACLE_BACK;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const pages=['inicio','baraja','tiradas','guia'];
let spread='one',reading=[],pool=[],selected=new Set(),classification=null,current=0,priorFocus=null;
const motor=window.IRADYA_MOTOR;
const options=[
 {id:'one',title:'Una carta',desc:'El mensaje del día',roles:['Mensaje del día']},
 {id:'three',title:'Tres cartas',desc:'El camino',roles:['Pasado','Presente','Posibilidades']},
 {id:'moon',title:'Cuatro lunas',desc:'Un ciclo completo',roles:['Lo que nace','Lo que crece','Lo que se revela','Lo que sueltas']},
 {id:'cross',title:'La cruz',desc:'Cinco perspectivas',roles:['Estado actual','Mundo exterior','Pensamientos','Acciones','Sentido profundo']}
];
const CARD_IMAGES = {"1-27":"./assets/cards/luna-nueva.webp","1-318":"./assets/cards/luna-creciente.webp","1-607":"./assets/cards/luna-llena.webp","1-893":"./assets/cards/luna-menguante.webp","1-1179":"./assets/cards/sol.webp","1-1469":"./assets/cards/tierra.webp","2-26":"./assets/cards/agua.webp","2-318":"./assets/cards/fuego.webp","2-606":"./assets/cards/aire.webp","2-891":"./assets/cards/rio.webp","2-1177":"./assets/cards/mar.webp","2-1465":"./assets/cards/tormenta.webp","3-27":"./assets/cards/lago.webp","3-318":"./assets/cards/oceano.webp","3-606":"./assets/cards/la-muerte.webp","3-893":"./assets/cards/vida.webp","3-1178":"./assets/cards/clan.webp","3-1469":"./assets/cards/guerra.webp","4-13":"./assets/cards/caminos.webp","4-365":"./assets/cards/montanas.webp","4-716":"./assets/cards/estrellas.webp","4-1067":"./assets/cards/el-astral.webp","4-1416":"./assets/cards/reverso.webp"};
function face(sprite,label='Carta del oráculo'){
 const image=CARD_IMAGES[sprite.sheet+'-'+sprite.x];
 return '<img class="card-face" alt="'+esc(label)+'" src="'+image+'" decoding="async" width="'+sprite.w+'" height="'+sprite.h+'">';
}
function cardButton(c,meaning=true){return '<button class="card-button" data-card="'+esc(c.id)+'" aria-label="Consultar '+esc(c.name)+'">'+face(c.sprite,c.name)+'<span class="card-name">'+esc(c.name)+'</span>'+(meaning?'<span class="card-meaning">'+esc(c.significado)+'</span>':'')+'</button>'}
function renderDeck(){
 const q=norm($('search').value.trim());
 const filtered=cards.filter(c=>norm([c.name,c.significado,c.descripción,c.luz,c.sombra,c.arcano,c.planta,c.cristal,c.aceite].join(' ')).includes(q));
 $('deck').innerHTML=filtered.map(c=>cardButton(c)).join('');
 $('count').textContent=filtered.length+' de '+cards.length+' cartas';$('empty').classList.toggle('hidden',filtered.length>0);
}
function navigate(){let id=location.hash.slice(1);if(!pages.includes(id))id='inicio';for(const p of pages)$(p).classList.toggle('hidden',p!==id);document.querySelectorAll('[data-nav]').forEach(a=>{a.classList.toggle('active',a.dataset.nav===id);if(a.dataset.nav===id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});window.scrollTo(0,0)}
function detail(index){
 if(!cards[index])return;current=index;const c=cards[index];
 $('detail-art').innerHTML=face(c.sprite,c.name);
 $('detail-body').innerHTML='<h2 id="detail-title">'+esc(c.name)+'</h2><p class="meaning">'+esc(c.significado)+'</p><p>'+esc(c.descripción)+'</p><blockquote class="quote">'+esc(c.quote)+'</blockquote><div class="meta">'+[['Arcano',c.arcano],['Aceite',c.aceite],['Planta',c.planta],['Cristal',c.cristal]].map(([k,v])=>'<div><span>'+esc(k)+'</span>'+esc(v)+'</div>').join('')+'</div>'+[['Luz',c.luz],['Sombra',c.sombra],['Pregunta',c.pregunta],['Práctica simbólica',c.ritual]].map(([k,v])=>'<p class="detail-section"><strong>'+esc(k)+':</strong> '+esc(v)+'</p>').join('')+'<p class="reflection">Las correspondencias se ofrecen como símbolos, no como indicaciones de uso o predicciones.</p>';
 $('prev-detail').disabled=index===0;$('next-detail').disabled=index===cards.length-1;
 const d=$('detail');if(!d.open){priorFocus=document.activeElement;d.showModal();$('close-detail').focus()}d.scrollTop=0;
}
function provided(id){const idx=cards.findIndex(c=>c.id===id);if(idx>=0)detail(idx)}
function renderSpreads(){
 $('spreads').innerHTML=options.map(o=>'<button class="spread-option '+(o.id===spread?'selected':'')+'" type="button" data-spread="'+o.id+'" aria-pressed="'+(o.id===spread)+'"><strong>'+esc(o.title)+'</strong><span>'+esc(o.desc)+'</span></button>').join('');
}
function roles(){return options.find(o=>o.id===spread).roles}
function resetReading(){
 reading=[];pool=[];selected=new Set();classification=null;renderReading();
}
function newReading(){
 classification=motor.classify($('reading-question').value,$('reading-topic').value);
 selected=new Set();pool=[];reading=[];
 if(!classification.allowed){renderReading();return}
 pool=motor.shuffle(cards);
 reading=roles().map(role=>({role,c:null,shown:false}));renderReading();
}
function chooseCard(i){
 if(!classification?.allowed||!pool[i]||selected.has(i))return;
 const empty=reading.find(r=>!r.c);if(!empty)return;
 empty.c=pool[i];selected.add(i);renderReading();
 const next=[...document.querySelectorAll('[data-choice]')].find(el=>!el.disabled);
 if(reading.every(r=>r.c))$('reveal-all').focus();else next?.focus();
}
function completeSelection(){
 if(!classification?.allowed)return;
 const rest=pool.map((_,i)=>i).filter(i=>!selected.has(i));
 for(const r of reading){if(!r.c&&rest.length){const i=rest.shift();r.c=pool[i];selected.add(i)}}
 renderReading();
}
function renderReading(){
 const complete=reading.length>0&&reading.every(r=>r.c);
 const chosen=reading.filter(r=>r.c).length;
 $('reading').innerHTML=reading.map((r,i)=>'<div class="reading-slot"><span class="role">'+esc(r.role)+'</span>'+(r.c?'<button type="button" class="card-button" data-slot="'+i+'" '+(complete?'':'disabled')+' aria-label="'+(r.shown?'Consultar '+esc(r.c.name):'Revelar '+esc(r.role))+'">'+face(r.shown?r.c.sprite:back,r.shown?r.c.name:'Reverso de la carta')+'<span class="card-name">'+(r.shown?esc(r.c.name):'Carta elegida')+'</span></button>':'<div class="slot-empty" aria-label="Posición vacía"></div>')+'</div>').join('');
 const shown=reading.filter(r=>r.shown).length;
 $('reading-status').textContent=classification&&!classification.allowed?classification.notice:complete?shown+' de '+reading.length+' cartas reveladas':reading.length?chosen+' de '+reading.length+' cartas elegidas':'Elige una modalidad y baraja para comenzar.';
 $('auto-draw').disabled=!reading.length||complete;
 $('reveal-all').disabled=!complete||shown===reading.length;
 $('choice-area').classList.toggle('hidden',!pool.length||complete);
 $('choice-deck').innerHTML=pool.length&&!complete?pool.map((c,i)=>'<button type="button" class="choice-card" data-choice="'+i+'" aria-label="Elegir carta '+(i+1)+'" '+(selected.has(i)?'disabled':'')+'>'+face(back,'Carta boca abajo')+'</button>').join(''):'';
 const result=motor.interpret(reading,classification);
 $('reading-result').classList.toggle('hidden',!result);
 $('reading-result').innerHTML=result?'<h2>Tu lectura simbólica</h2>'+(result.intro?'<p class="muted">'+esc(result.intro)+'</p>':'')+result.parts.map(p=>'<section class="interpretation-part"><h3>'+esc(p.title)+'</h3><p>'+esc(p.position)+' <strong>'+esc(p.meaning)+'</strong>.</p><p><strong>Luz:</strong> '+esc(p.light)+'</p><p><strong>Sombra:</strong> '+esc(p.shadow)+'</p><p>'+esc(p.question)+'</p></section>').join('')+'<h3>Las cartas en conjunto</h3>'+result.connections.map(t=>'<p>'+esc(t)+'</p>').join('')+'<p>'+esc(result.synthesis)+'</p><p><strong>Pregunta final:</strong> '+esc(result.prompt)+'</p><p class="muted">Esta lectura es una invitación a reflexionar, no una predicción ni una decisión por ti.</p>':''; 
}
document.addEventListener('click',event=>{
 const c=event.target.closest('[data-card]');if(c){provided(c.dataset.card);return}
 const s=event.target.closest('[data-spread]');if(s){spread=s.dataset.spread;resetReading();renderSpreads();return}
 const choice=event.target.closest('[data-choice]');if(choice){chooseCard(Number(choice.dataset.choice));return}
 const r=event.target.closest('[data-slot]');if(r){const n=Number(r.dataset.slot);if(!reading[n]?.c||!reading.every(x=>x.c))return;if(reading[n].shown){provided(reading[n].c.id)}else{reading[n].shown=true;renderReading();document.querySelector('[data-slot="'+n+'"]')?.focus()}}
});
$('search').addEventListener('input',renderDeck);
$('daily').addEventListener('click',()=>{spread='one';renderSpreads();newReading();location.hash='tiradas';navigate();$('reading').scrollIntoView({block:'nearest'})});
$('shuffle').addEventListener('click',newReading);
$('auto-draw').addEventListener('click',completeSelection);
$('reveal-all').addEventListener('click',()=>{if(!reading.every(r=>r.c))return;reading.forEach(r=>r.shown=true);renderReading()});
$('reading-question').addEventListener('input',resetReading);$('reading-topic').addEventListener('change',resetReading);
$('close-detail').addEventListener('click',()=>$('detail').close());
$('detail').addEventListener('click',e=>{if(e.target===$('detail'))$('detail').close()});
$('detail').addEventListener('close',()=>priorFocus?.focus());
$('prev-detail').addEventListener('click',()=>detail(current-1));
$('next-detail').addEventListener('click',()=>detail(current+1));
window.addEventListener('hashchange',navigate);
$('teasers').innerHTML=[cards[0],cards[4],cards[9],cards[15],cards[16],cards[20]].map(c=>cardButton(c,false)).join('');
renderDeck();renderSpreads();renderReading();navigate();
