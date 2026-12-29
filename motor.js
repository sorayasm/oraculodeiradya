/* Motor original de Iradya. Las cartas se eligen sin sesgo; las reglas
   conectan los significados del libro, no predicen acontecimientos. */
'use strict';
window.IRADYA_MOTOR = (() => {
  const clean = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
  const limits = /\b(suicidio|suicidar\w*|autolesion\w*|matarme|abus\w*|violencia|agresion|maltrato|diagnostic\w*|medic\w*|embaraz\w*|enfermedad\w*|tratamiento\w*|cancer|muerte de|falleci\w*|depresion|ansiedad grave|inversion\w*|invertir|apuest\w*|deuda\w*|abogad\w*|juicio|demanda|delito)\b/u;
  const personal = /\b(que siente|que piensa|me ama|me quiere|me engana|va a volver|regresara|cuando|en que fecha|si o no)\b/u;
  const themes = {
    personal:'¿Qué necesitas comprender o atender en ti?',
    proyectos:'¿Qué idea o paso pequeño puedes explorar?',
    vinculos:'¿Qué necesitas comunicar, comprender o respetar en tus vínculos?',
    cambios:'¿Qué puedes conservar, revisar o transformar?'
  };
  function classify(question, theme='personal') {
    const q=clean(question), topic=Object.hasOwn(themes,theme)?theme:'personal';
    if(limits.test(q))return {allowed:false,topic,notice:'Esta consulta merece atención real y no una respuesta de las cartas. Si algo te preocupa, busca apoyo de una persona de confianza o de un profesional adecuado. Si hay peligro inmediato, contacta a los servicios de emergencia de tu zona.'};
    return {allowed:true,topic,reframe:personal.test(q)?'La lectura no puede conocer pensamientos ajenos ni establecer fechas. Puedes enfocarte en lo que observas, sientes y eliges.':'',prompt:themes[topic]};
  }
  function randomIndex(n) {
    if(!Number.isSafeInteger(n)||n<1||n>0x100000000)throw new RangeError('Rango inválido');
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
    {a:'tierra',b:'vida',text:'El arraigo puede ofrecer una base para que el crecimiento encuentre espacio.'},
    {a:'tierra',b:'rio',text:'Estabilidad y movimiento pueden convivir: sostenerte no exige permanecer inmóvil.'},
    {a:'la-muerte',b:'vida',text:'Transformación y crecimiento invitan a revisar qué cambia y qué se conserva.'},
    {a:'clan',b:'guerra',text:'Pertenencia y conflicto invitan a pensar en el cuidado mutuo y los límites.'},
    {a:'luna-nueva',b:'luna-llena',text:'La intención y la claridad se enlazan: considera qué deseas comprender mejor.'},
    {a:'luna-creciente',b:'luna-menguante',text:'Crecer y soltar son movimientos compatibles: puedes hacer espacio para lo nuevo.'},
    {a:'agua',b:'aire',text:'Emoción y pensamiento pueden dialogar sin que una dimensión invalide a la otra.'},
    {a:'fuego',b:'agua',text:'Determinación y sensibilidad invitan a buscar un equilibrio entre actuar y escuchar.'},
    {a:'lago',b:'tormenta',text:'Serenidad y cambio contrastan: quizá te sirva distinguir lo urgente de lo importante.'},
    {a:'caminos',b:'montanas',text:'Las alternativas y los objetivos se conectan al identificar un paso concreto.'},
    {a:'sol',b:'luna-nueva',text:'El comienzo visible y la intención aún no formada permiten pensar en dos momentos de un proceso.'},
    {a:'estrellas',b:'el-astral',text:'La búsqueda de sentido y la reflexión interior abren preguntas, sin necesidad de tomar símbolos como certezas.'}
  ];
  const roles={
    'Mensaje del día':'Una posibilidad para observar hoy',
    'Pasado':'Una experiencia o aprendizaje que puedes revisar',
    'Presente':'Una dimensión que puedes observar ahora',
    'Posibilidades':'Una perspectiva que podrías explorar',
    'Lo que nace':'Una intención que puedes considerar',
    'Lo que crece':'Un aspecto al que puedes prestar atención',
    'Lo que se revela':'Una pregunta para comprender mejor la situación',
    'Lo que sueltas':'Algo que puedes examinar antes de decidir si deseas dejar atrás',
    'Estado actual':'Una mirada sobre tu situación',
    'Mundo exterior':'Una lente para observar tu contexto, sin atribuir intenciones a otras personas',
    'Pensamientos':'Una idea que puedes cuestionar',
    'Acciones':'Una vía de reflexión antes de actuar',
    'Sentido profundo':'Una perspectiva para reunir lo aprendido'
  };
  const titleCase=s=>String(s||'').replace(/^\p{L}/u,x=>x.toUpperCase()).trim();
  function interpret(reading, classification){
    if(!classification?.allowed||!reading.length||reading.some(r=>!r.shown)||new Set(reading.map(r=>r.c.id)).size!==reading.length)return null;
    const ids=reading.map(r=>r.c.id);
    const relation=links.filter(l=>ids.includes(l.a)&&ids.includes(l.b)).map(l=>l.text);
    return {
      intro:classification.reframe,
      parts:reading.map(r=>({id:r.c.id,title:r.role+' · '+r.c.name,meaning:r.c.significado,message:r.c.mensaje,position:(roles[r.role]||'Una perspectiva de reflexión')+'.',light:titleCase(r.c.luz),shadow:titleCase(r.c.sombra),question:r.c.pregunta})),
      connections:relation,
      synthesis:reading.length===1?'Observa la luz y la sombra como dos perspectivas de la misma carta.':
        'Explora cómo conviven '+reading.map(r=>r.c.name+' ('+r.c.significado+')').join('; ')+'. No busques una respuesta única: considera qué interpretación te resulta útil y qué no encaja con tu experiencia.',
      prompt:classification.prompt
    };
  }
  return Object.freeze({shuffle,classify,interpret});
})();
