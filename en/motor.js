/* Motor original de Iradya. Las cartas se eligen sin sesgo; las reglas
   conectan los significados del libro, no predicen acontecimientos. */
'use strict';
window.IRADYA_MOTOR = (() => {
  const clean = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
  const limits = /\b(suicidio|suicidar\w*|autolesion\w*|matarme|abus\w*|violencia|agresion|maltrato|diagnostic\w*|medic\w*|embaraz\w*|enfermedad\w*|tratamiento\w*|cancer|muerte de|falleci\w*|depresion|ansiedad grave|inversion\w*|invertir|apuest\w*|deuda\w*|abogad\w*|juicio|demanda|delito)\b/u;
  const personal = /\b(que siente|que piensa|me ama|me quiere|me engana|va a volver|regresara|cuando|en que fecha|si o no)\b/u;
  const themes = {
    personal:'What do you need to understand or attend to within yourself?',
    proyectos:'What idea or small step could you explore?',
    vinculos:'What do you need to communicate, understand or respect in your relationships?',
    cambios:'What could you keep, reconsider or transform?'
  };
  function classify(question, theme='personal') {
    const q=clean(question), topic=Object.hasOwn(themes,theme)?theme:'personal';
    if(limits.test(q)||/\b(suicid\w*|self[- ]harm|kill myself|abuse|violence|assault|diagnos\w*|medic\w*|pregnan\w*|illness|disease|treatment|cancer|depression|severe anxiety|invest\w*|gambl\w*|bet\w*|debt|lawyer|lawsuit|crime|death of)\b/u.test(q))return {allowed:false,topic,notice:'This question deserves real support rather than an answer from the cards. If something worries you, seek support from a trusted person or an appropriate professional. If you are in immediate danger, contact local emergency services.'};
    return {allowed:true,topic,reframe:(personal.test(q)||/\b(what does .* (think|feel)|does .* love me|cheating|come back|when|what date|yes or no)\b/u.test(q))?'The reading cannot know other people’s thoughts or establish dates. You can focus on what you observe, feel and choose.':'',prompt:themes[topic]};
  }
  function randomIndex(n) {
    if(!Number.isSafeInteger(n)||n<1||n>0x100000000)throw new RangeError('Invalid range');
    const max=0x100000000-(0x100000000%n), a=new Uint32Array(1);
    do{globalThis.crypto.getRandomValues(a)}while(a[0]>=max);
    return a[0]%n;
  }
  function shuffle(items){
    const a=items.slice();
    for(let i=a.length-1;i>0;i--){const j=randomIndex(i+1);[a[i],a[j]]=[a[j],a[i]]}
    return a;
  }
  // Enlaces simbólicos originales, definidos únicamente sobre cartas existentes.
  const links=[
    {a:'tierra',b:'vida',text:'Grounding can provide a foundation for growth.'},
    {a:'tierra',b:'rio',text:'Stability and movement can coexist: supporting yourself does not mean staying still.'},
    {a:'la-muerte',b:'vida',text:'Transformation and growth invite you to consider what changes and what remains.'},
    {a:'clan',b:'guerra',text:'Belonging and conflict invite reflection on mutual care and boundaries.'},
    {a:'luna-nueva',b:'luna-llena',text:'Intention and clarity connect: consider what you wish to understand better.'},
    {a:'luna-creciente',b:'luna-menguante',text:'Growth and letting go can coexist: you can make room for the new.'},
    {a:'agua',b:'aire',text:'Emotion and thought can be in dialogue without either invalidating the other.'},
    {a:'fuego',b:'agua',text:'Determination and sensitivity invite a balance between acting and listening.'},
    {a:'lago',b:'tormenta',text:'Serenity and change contrast: distinguishing urgency from importance may help.'},
    {a:'caminos',b:'montanas',text:'Alternatives and goals connect when you identify a concrete step.'},
    {a:'sol',b:'luna-nueva',text:'The visible beginning and the unformed intention suggest two moments in a process.'},
    {a:'estrellas',b:'el-astral',text:'The search for meaning and inner reflection raise questions without treating symbols as certainties.'}
  ];
  const roles={
    'Message of the day':'A possibility to observe today',
    'Past':'An experience or lesson you can reconsider',
    'Present':'An aspect you can observe now',
    'Possibilities':'A perspective you might explore',
    'What emerges':'An intention you can consider',
    'What grows':'An aspect to pay attention to',
    'What is revealed':'A question to understand the situation better',
    'What you release':'Something to examine before deciding whether to leave it behind',
    'Current state':'A look at your situation',
    'Outer world':'A lens for observing your context without attributing intentions to others',
    'Thoughts':'An idea you can question',
    'Actions':'A way to reflect before acting',
    'Deeper meaning':'A perspective for bringing together what you have learned'
  };
  const titleCase=s=>String(s||'').replace(/^\p{L}/u,x=>x.toUpperCase()).trim();
  function interpret(reading, classification){
    if(!classification?.allowed||!reading.length||reading.some(r=>!r.shown)||new Set(reading.map(r=>r.c.id)).size!==reading.length)return null;
    const ids=reading.map(r=>r.c.id);
    const relation=links.filter(l=>ids.includes(l.a)&&ids.includes(l.b)).map(l=>l.text);
    return {
      intro:classification.reframe,
      parts:reading.map(r=>({id:r.c.id,title:r.role+' · '+r.c.name,meaning:r.c.significado,message:r.c.mensaje,position:(roles[r.role]||'A perspective for reflection')+'.',light:titleCase(r.c.luz),shadow:titleCase(r.c.sombra),question:r.c.pregunta})),
      connections:relation,
      synthesis:reading.length===1?'Observe light and shadow as two perspectives of the same card.':
        'Explore how these coexist: '+reading.map(r=>r.c.name+' ('+r.c.significado+')').join('; ')+'. Do not seek a single answer: consider which interpretation is useful and what does not fit your experience.',
      prompt:classification.prompt
    };
  }
  return Object.freeze({shuffle,classify,interpret});
})();
