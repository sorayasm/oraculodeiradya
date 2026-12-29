'use strict';
const cards=window.ORACLE_CARDS,back=window.ORACLE_BACK;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const pages=['inicio','baraja','tiradas','guia'];
let spread='one',reading=[],pool=[],selected=new Set(),classification=null,current=0,priorFocus=null,consultStep=0;
const motor=window.IRADYA_MOTOR;
const options=[
 {id:'one',title:'One card',desc:'Message of the day',roles:['Message of the day']},
 {id:'three',title:'Three cards',desc:'The path',roles:['Past','Present','Possibilities']},
 {id:'moon',title:'Four moons',desc:'A complete cycle',roles:['What emerges','What grows','What is revealed','What you release']},
 {id:'cross',title:'The cross',desc:'Five perspectives',roles:['Current state','Outer world','Thoughts','Actions','Deeper meaning']}
];
const CARD_IMAGES = {"1-27":"../assets/cards-en/luna-nueva.webp","1-318":"../assets/cards-en/luna-creciente.webp","1-607":"../assets/cards-en/luna-llena.webp","1-893":"../assets/cards-en/luna-menguante.webp","1-1179":"../assets/cards-en/sol.webp","1-1469":"../assets/cards-en/tierra.webp","2-26":"../assets/cards-en/agua.webp","2-318":"../assets/cards-en/fuego.webp","2-606":"../assets/cards-en/aire.webp","2-891":"../assets/cards-en/rio.webp","2-1177":"../assets/cards-en/mar.webp","2-1465":"../assets/cards-en/tormenta.webp","3-27":"../assets/cards-en/lago.webp","3-318":"../assets/cards-en/oceano.webp","3-606":"../assets/cards-en/la-muerte.webp","3-893":"../assets/cards-en/vida.webp","3-1178":"../assets/cards-en/clan.webp","3-1469":"../assets/cards-en/guerra.webp","4-13":"../assets/cards-en/caminos.webp","4-365":"../assets/cards-en/montanas.webp","4-716":"../assets/cards-en/estrellas.webp","4-1067":"../assets/cards-en/el-astral.webp","4-1416":"../assets/cards/reverso.webp"};
function face(sprite,label='Oracle card'){
 const image=CARD_IMAGES[sprite.sheet+'-'+sprite.x];
 return '<img class="card-face" alt="'+esc(label)+'" src="'+image+'" decoding="async" width="'+sprite.w+'" height="'+sprite.h+'">';
}
function cardButton(c,meaning=true){return '<button class="card-button" data-card="'+esc(c.id)+'" aria-label="Read '+esc(c.name)+'">'+face(c.sprite,c.name)+'<span class="card-name">'+esc(c.name)+'</span>'+(meaning?'<span class="card-meaning">'+esc(c.significado)+'</span>':'')+'</button>'}
function renderDeck(){
 const q=norm($('search').value.trim());
 const filtered=cards.filter(c=>norm([c.name,c.significado,c.descripción,c.luz,c.sombra,c.arcano,c.planta,c.cristal,c.aceite].join(' ')).includes(q));
 $('deck').innerHTML=filtered.map(c=>cardButton(c)).join('');
 $('count').textContent=filtered.length+' of '+cards.length+' cards';$('empty').classList.toggle('hidden',filtered.length>0);
}
function navigate(){let id=location.hash.slice(1);const shared=id.startsWith('carta-')?id.slice(6):null;if(shared)id='baraja';if(!pages.includes(id))id='inicio';for(const p of pages)$(p).classList.toggle('hidden',p!==id);document.querySelectorAll('[data-nav]').forEach(a=>{a.classList.toggle('active',a.dataset.nav===id);if(a.dataset.nav===id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});window.scrollTo(0,0);if(shared)provided(shared)}
function detail(index){
 if(!cards[index])return;current=index;const c=cards[index];
 $('detail-art').innerHTML=face(c.sprite,c.name);
 $('detail-sharing').innerHTML=compactShareControls(c.id);
 $('detail-body').innerHTML='<h2 id="detail-title">'+esc(c.name)+'</h2><p class="meaning">'+esc(c.significado)+'</p><p>'+esc(c.descripción)+'</p><section class="card-message"><h3>Card message</h3><p>'+esc(c.mensaje)+'</p></section><blockquote class="quote">'+esc(c.quote)+'</blockquote><div class="meta">'+[['Arcana',c.arcano],['Oil',c.aceite],['Plant',c.planta],['Crystal',c.cristal]].map(([k,v])=>'<div><span>'+esc(k)+'</span>'+esc(v)+'</div>').join('')+'</div>'+[['Light',c.luz],['Shadow',c.sombra],['Question',c.pregunta],['Symbolic practice',c.ritual]].map(([k,v])=>'<p class="detail-section"><strong>'+esc(k)+':</strong> '+esc(v)+'</p>').join('')+'<p class="reflection">Correspondences are offered as symbols, not instructions for use or predictions.</p>';
 $('prev-detail').disabled=index===0;$('next-detail').disabled=index===cards.length-1;
 const d=$('detail');if(!d.open){priorFocus=document.activeElement;d.showModal();$('close-detail').focus()}d.scrollTop=0;
}
function provided(id){const idx=cards.findIndex(c=>c.id===id);if(idx>=0)detail(idx)}
const topics={
 personal:{name:'Inner world',questions:['What do I need to understand about myself right now?','What emotion deserves my attention?','What would help me see this situation more clearly?']},
 proyectos:{name:'Projects and creativity',questions:['What idea deserves my attention today?','What small step can I take to move forward?','What resource or strength can I recognise?']},
 vinculos:{name:'Relationships and community',questions:['What can I communicate more clearly?','What boundaries do I need to respect?','What can I nurture in my relationships?']},
 cambios:{name:'Change and decisions',questions:['What do I wish to keep during this change?','What do I need to stop carrying?','What alternative can I explore calmly?']}
};
function showConsultStep(n,focus=true){
 consultStep=Math.max(0,Math.min(4,n));
 ['consult-topic','consult-question','consult-spread','consult-table'].forEach((id,i)=>$(id).classList.toggle('hidden',Math.min(consultStep,3)!==i));
 document.querySelectorAll('[data-progress]').forEach(el=>{const i=Number(el.dataset.progress);el.classList.toggle('active',i===consultStep);el.classList.toggle('done',i<consultStep);if(i===consultStep)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')});
 $('table-heading').textContent=consultStep===4?'Your reading':'Choose your cards';
 $('consult-back').textContent=consultStep===0?'← Home':'← Back';
 if(focus&&location.hash==='#tiradas'){
  const ids=['topic-heading','question-heading','spread-heading','table-heading','table-heading'];
  $(ids[consultStep]).focus();window.scrollTo(0,0);
 }
}
function startTopic(topic){
 if(!topics[topic])return;
 $('reading-topic').value=topic;$('reading-question').value='';
 $('question-notice').textContent='';$('topic-label').textContent=topics[topic].name;
 $('question-suggestions').innerHTML=topics[topic].questions.map((q,i)=>'<button type="button" class="question-suggestion" data-question="'+i+'">'+esc(q)+'<span aria-hidden="true">→</span></button>').join('');
 resetReading();location.hash='tiradas';navigate();showConsultStep(1);
}
function advanceQuestion(){
 const check=motor.classify($('reading-question').value,$('reading-topic').value);
 if(!check.allowed){$('question-notice').textContent=check.notice;return;}
 $('question-notice').textContent='';showConsultStep(2);
}
function restartConsult(){
 resetReading();$('reading-question').value='';$('question-notice').textContent='';spread='one';renderSpreads();showConsultStep(0);location.hash='inicio';navigate();
}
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
 if(!classification.allowed){$('question-notice').textContent=classification.notice;showConsultStep(1);renderReading();return}
 $('table-topic').textContent=topics[$('reading-topic').value]?.name||'Personal reflection';
 $('table-question').textContent=$('reading-question').value.trim()||'An open reading';
 pool=motor.shuffle(cards);
 reading=roles().map(role=>({role,c:null,shown:false}));showConsultStep(3);renderReading();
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
 $('reading').innerHTML=reading.map((r,i)=>'<div class="reading-slot"><span class="role">'+esc(r.role)+'</span>'+(r.c?'<button type="button" class="card-button" data-slot="'+i+'" '+(complete?'':'disabled')+' aria-label="'+(r.shown?'Read '+esc(r.c.name):'Reveal '+esc(r.role))+'">'+face(r.shown?r.c.sprite:back,r.shown?r.c.name:'Card back')+'<span class="card-name">'+(r.shown?esc(r.c.name):'Card chosen')+'</span></button>':'<div class="slot-empty" aria-label="Empty position"></div>')+'</div>').join('');
 const shown=reading.filter(r=>r.shown).length;
 $('reading-status').textContent=classification&&!classification.allowed?classification.notice:complete?shown+' of '+reading.length+' cards revealed':reading.length?chosen+' of '+reading.length+' cards chosen':'Choose a spread and shuffle to begin.';
 $('auto-draw').disabled=!reading.length||complete;$('auto-draw').classList.toggle('hidden',!reading.length||complete);
 $('reveal-all').disabled=!complete||shown===reading.length;$('reveal-all').classList.toggle('hidden',!complete||shown===reading.length);
 $('reveal-next').disabled=!complete||shown===reading.length;$('reveal-next').classList.toggle('hidden',!complete||shown===reading.length);
 $('reading-finish').classList.toggle('hidden',!(complete&&shown===reading.length));
 $('choice-area').classList.toggle('hidden',!pool.length||complete);
 $('choice-deck').innerHTML=pool.length&&!complete?pool.map((c,i)=>'<button type="button" class="choice-card" data-choice="'+i+'" aria-label="Choose card '+(i+1)+'" '+(selected.has(i)?'disabled':'')+'>'+face(back,'Face-down card')+'</button>').join(''):'';
 const result=motor.interpret(reading,classification);
 $('reading-result').classList.toggle('hidden',!result);
 if(result&&consultStep===3)showConsultStep(4,false);
 $('reading-result').innerHTML=result?'<h2>Your symbolic reading</h2>'+(result.intro?'<p class="muted">'+esc(result.intro)+'</p>':'')+result.parts.map(p=>'<section class="interpretation-part"><h3>'+esc(p.title)+'</h3><p>'+esc(p.position)+' <strong>'+esc(p.meaning)+'</strong>.</p><section class="card-message"><h4>Card message</h4><p>'+esc(p.message)+'</p>'+shareControls(p.id)+'</section><p><strong>Light:</strong> '+esc(p.light)+'</p><p><strong>Shadow:</strong> '+esc(p.shadow)+'</p><p>'+esc(p.question)+'</p></section>').join('')+'<h3>The cards together</h3>'+result.connections.map(t=>'<p>'+esc(t)+'</p>').join('')+'<p>'+esc(result.synthesis)+'</p><p><strong>Final question:</strong> '+esc(result.prompt)+'</p><p class="muted">This reading invites reflection, not prediction or a decision on your behalf.</p>':''; 
}
document.addEventListener('click',event=>{
 const inside=event.target.closest('details.share-menu');closeShareMenus(inside);
 const copy=event.target.closest('[data-copy-card]');if(copy){copyCard(copy.dataset.copyCard,copy);return}
 const t=event.target.closest('[data-topic]');if(t){startTopic(t.dataset.topic);return}
 const q=event.target.closest('[data-question]');if(q){const topic=topics[$('reading-topic').value];if(topic){$('reading-question').value=topic.questions[Number(q.dataset.question)]||'';advanceQuestion()}return}
 const c=event.target.closest('[data-card]');if(c){provided(c.dataset.card);return}
 const s=event.target.closest('[data-spread]');if(s){spread=s.dataset.spread;resetReading();renderSpreads();return}
 const choice=event.target.closest('[data-choice]');if(choice){chooseCard(Number(choice.dataset.choice));return}
 const r=event.target.closest('[data-slot]');if(r){const n=Number(r.dataset.slot);if(!reading[n]?.c||!reading.every(x=>x.c))return;if(reading[n].shown){provided(reading[n].c.id)}else{reading[n].shown=true;renderReading();document.querySelector('[data-slot="'+n+'"]')?.focus()}}
});
document.addEventListener('keydown',event=>{
 if(event.key!=='Escape')return;
 const open=[...document.querySelectorAll('details.share-menu[open]')];
 if(!open.length)return;event.preventDefault();event.stopPropagation();const menu=open.at(-1);closeShareMenus();menu.querySelector('summary')?.focus();
},true);
$('search').addEventListener('input',renderDeck);
$('continue-question').addEventListener('click',advanceQuestion);
$('consult-back').addEventListener('click',()=>{if(consultStep<=1){restartConsult();return}if(consultStep>=3){resetReading();showConsultStep(2);return}showConsultStep(consultStep-1)});
$('restart-consult').addEventListener('click',restartConsult);
$('reveal-next').addEventListener('click',()=>{if(!reading.every(r=>r.c))return;const r=reading.find(r=>!r.shown);if(r){r.shown=true;renderReading()}});

$('shuffle').addEventListener('click',newReading);
$('auto-draw').addEventListener('click',completeSelection);
$('reveal-all').addEventListener('click',()=>{if(!reading.every(r=>r.c))return;reading.forEach(r=>r.shown=true);renderReading()});
$('reading-question').addEventListener('input',()=>{resetReading();$('question-notice').textContent=''});$('reading-topic').addEventListener('change',resetReading);
$('close-detail').addEventListener('click',()=>$('detail').close());
$('detail').addEventListener('click',e=>{if(e.target===$('detail'))$('detail').close()});
$('detail').addEventListener('close',()=>{closeShareMenus();priorFocus?.focus();if(location.hash.startsWith('#carta-'))location.hash='baraja'});
$('prev-detail').addEventListener('click',()=>detail(current-1));
$('next-detail').addEventListener('click',()=>detail(current+1));
window.addEventListener('hashchange',navigate);
document.querySelectorAll('.language-switch').forEach(a=>a.addEventListener('click',()=>{const h=location.hash;const id=$('detail').open?cards[current]?.id:null;const dest=isEnglish()?'../':'./en/';a.href=dest+(id?'#carta-'+id:(h==='#tiradas'?'#inicio':h||'#inicio'))}));


const isEnglish=()=>document.documentElement?.lang==='en';
function shareInfo(id){
 const c=cards.find(c=>c.id===id);if(!c)return null;
 const lang=isEnglish()?'en':'es';
 return {c,lang,url:'https://oraculo.iradyamusic.com/'+(lang==='en'?'en/':'')+'cards/'+id+'/',image:(lang==='en'?'../':'./')+'assets/share-'+lang+'/'+id+'.jpg',title:c.name+' · '+(lang==='en'?"Iradya's Oracle":'Oráculo de Iradya')};
}
function shareIcon(name){
 const paths={
  share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.5 6.6-4M8.7 13.5l6.6 4"/>',
  linkedin:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7.5 10v7m4-7v7m0-4c0-4 5-4 5 0v4"/><circle cx="7.5" cy="7" r="1" fill="currentColor" stroke="none"/>',
  email:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  x:'<path d="M4 4h4l12 16h-4L4 4Zm16 0L4 20"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  link:'<path d="m10 13 4-4m-6 6-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m4 2 2-2a4 4 0 1 1 6 6l-4 4a4 4 0 0 1-6 0" transform="translate(1 1) scale(.92)"/>',
  whatsapp:'<path d="M20.7 11.8a8.7 8.7 0 0 1-13 7.6l-4.2 1.1 1.1-4.1a8.7 8.7 0 1 1 16.1-4.6Z"/><path d="M8 7.5c.7 3.9 2.7 5.9 6.5 6.9l1.6-1.6-2.6-1.3-1 1c-1.2-.6-2.1-1.5-2.7-2.7l1-1-1.3-2.5Z" stroke-linejoin="round"/>',
  facebook:'<path d="M14 21v-8h3l.5-3H14V8.2c0-1 .4-1.7 1.9-1.7H18V3.3a21 21 0 0 0-2.7-.3C12.6 3 11 4.7 11 7.8V10H8v3h3v8" stroke="none" fill="currentColor"/>'
 };
 return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+paths[name]+'</svg>';
}
function shareControls(id,compact=false){
 const x=shareInfo(id);if(!x)return '';
 const en=x.lang==='en',label=en?'Share':'Compartir',cardId=esc(id);
 const item=(key,text,attrs,tag='button')=>'<'+tag+' class="share-icon share-menu-item" '+(tag==='button'?'type="button" ':'')+'aria-label="'+esc(text)+'" title="'+esc(text)+'" '+attrs+'>'+shareIcon(key)+'</'+tag+'>';
 const external=(url)=>'target="_blank" rel="noopener noreferrer" href="'+esc(url)+'"';
 const txt=x.title+'\n'+x.c.mensaje+'\n'+x.url;
 return '<details class="card-sharing share-menu'+(compact?' card-sharing--compact':'')+'"><summary class="share-trigger" aria-label="'+esc(label)+'" title="'+esc(label)+'">'+shareIcon('share')+'</summary>'+
 '<div class="share-popover"><div class="share-network-grid">'+
 item('facebook','Facebook',external('https://www.facebook.com/sharer.php?u='+encodeURIComponent(x.url)),'a')+
 item('linkedin','LinkedIn',external('https://www.linkedin.com/sharing/share-offsite/?url='+encodeURIComponent(x.url)),'a')+
 item('x','X',external('https://twitter.com/intent/tweet?text='+encodeURIComponent(x.title)+'&url='+encodeURIComponent(x.url)),'a')+
 item('whatsapp','WhatsApp',external('https://wa.me/?text='+encodeURIComponent(txt)),'a')+
 item('email',en?'Email':'Correo electrónico','href="mailto:?subject='+esc(encodeURIComponent(x.title))+'&amp;body='+esc(encodeURIComponent(txt))+'"','a')+
 item('download',en?'Download image':'Descargar imagen','href="'+esc(x.image)+'" download="Iradya-'+cardId+'.jpg"','a')+
 item('link',en?'Copy link':'Copiar enlace','data-copy-card="'+cardId+'"')+
 '</div><span class="share-status" role="status" aria-live="polite"></span></div></details>';
}
function compactShareControls(id){return shareControls(id,true)}
function closeShareMenus(except=null){
 document.querySelectorAll('details.share-menu[open]').forEach(menu=>{if(menu!==except)menu.open=false});
}
function shareStatus(button,text){const status=button.closest('.card-sharing')?.querySelector('.share-status');if(status)status.textContent=text}
async function copyCard(id,button){const x=shareInfo(id);if(!x)return;try{await navigator.clipboard.writeText(x.url);shareStatus(button,isEnglish()?'Link copied.':'Enlace copiado.')}catch{window.prompt(isEnglish()?'Copy this link:':'Copia este enlace:',x.url)}}
renderDeck();renderSpreads();renderReading();showConsultStep(0,false);navigate();
