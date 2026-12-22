// Los horarios salen de la programación confirmada de YouTube, en hora argentina.
// No exponer enlaces privados. Tras el último turno se restaura la presentación.
(() => {
  const line = document.getElementById('agenda-adl');
  const reason = document.getElementById('motivo-adl');
  if (!line || !reason) return;
  const label = line.querySelector('span'), date = line.lastElementChild;
  const original = [label.textContent, reason.textContent];
  const schedule = [
    ['2026-12-22T19:30:00-03:00','video','Al mismo ritmo'],
    ['2026-12-23T19:30:00-03:00','Short','Bastones en cruce'],
    ['2026-12-26T19:30:00-03:00','Short','El giro bajo']
  ];
  const time = document.createElement('time');
  const formatter = new Intl.DateTimeFormat('es-AR', {day:'numeric',month:'short',timeZone:'America/Argentina/Buenos_Aires'});
  let timer;
  function sync() {
    clearTimeout(timer);
    const now = Date.now();
    const next = schedule.find(([iso]) => Date.parse(iso) > now);
    const week = 7*86400000;
    if (!next || Date.parse(next[0]) - now > week) {
      time.replaceWith(date);
      line.classList.remove('programado');
      [label.textContent,reason.textContent] = original;
      if (next) timer = setTimeout(sync, Math.min(86400000,Date.parse(next[0])-now-week));
      return;
    }
    const [iso,type,title] = next;
    line.classList.add('programado');
    label.textContent = 'Próximo '+type;
    time.dateTime = iso;
    time.textContent = formatter.format(new Date(iso))+' · '+iso.slice(11,16)+' (AR)';
    date.replaceWith(time);
    reason.textContent = 'Suscribite y seguí «'+title+'» en YouTube.';
    timer = setTimeout(sync, Date.parse(iso)-now+50);
  }
  sync();
  window.addEventListener('pageshow',sync);
  window.addEventListener('pagehide',()=>clearTimeout(timer));
  document.addEventListener('visibilitychange',()=>{if (!document.hidden) sync()});
})();

(() => {
  'use strict';
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const root = document.documentElement;
  const menu = $('#menu'), menuBtn = $('.hamb'), navLinks = $$('a[href^="#"]', menu);
  const navSections = navLinks.map(link => $(link.hash));
  const header = $('.header');
  const small = matchMedia('(max-width: 895px), (max-width: 1366px) and (max-aspect-ratio: 2/3)');

  function toggleMenu(open) {
    menu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }
  menuBtn.addEventListener('click', () => {
    const show = !menu.classList.contains('open');
    toggleMenu(show);
    if (show) {
      menu.scrollTop = 0;
      $('a', menu).focus({preventScroll:true});
    }
  });
  // El logo y el reproductor comparten la cabecera pero están fuera del menú.
  // Al cambiar de ancho el navegador puede enfocar el body antes de avisar.
  let menuFocus = null, lastLink = null;
  document.addEventListener('focusin', e => {
    if (menu.contains(e.target)) {
      menuFocus = lastLink = e.target;
    } else if (menuBtn.contains(e.target)) {
      menuFocus = menuBtn;
    } else {
      menuFocus = null;
      if (menu.classList.contains('open')) toggleMenu(false);
    }
  });
  header.addEventListener('focusout', e => {
    if (e.target === menuFocus && (e.relatedTarget || e.target.getClientRects().length)) menuFocus = null;
  });
  document.addEventListener('click', e => {
    if (!menu.classList.contains('open') || menuBtn.contains(e.target)) return;
    if (!menu.contains(e.target) || e.target.closest('a')) {
      menuFocus = null;
      toggleMenu(false);
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      toggleMenu(false);
      menuBtn.focus();
    }
  });
  const topBar = $('.top', header), brand = $('.logo', topBar), social = $('.social', topBar);
  const rockText = $('#rock-toggle > span:last-child');
  let folded = small.matches;
  // Medir los enlaces también cuando el visitante amplía el texto o su espaciado.
  function fitMenu() {
    const gap = parseFloat(getComputedStyle(topBar).columnGap) || 0;
    const room = topBar.clientWidth - brand.offsetWidth - social.offsetWidth - gap * 2;
    if (small.matches && rockText) {
      const missing = topBar.classList.contains('rock-icono') ?
        rockText.offsetWidth + parseFloat(getComputedStyle(rockText.parentElement).columnGap) : 0;
      topBar.classList.toggle('rock-icono', room - missing < menuBtn.offsetWidth - 4);
    } else if (topBar.classList.contains('rock-icono')) {
      topBar.classList.remove('rock-icono');
    }
    if (!small.matches && menu.classList.contains('open')) return;
    const crowded = !small.matches && menu.scrollWidth > room + 1;
    const next = small.matches || crowded;
    const focused = document.activeElement === document.body ? menuFocus : document.activeElement;
    topBar.classList.toggle('plegada', crowded);
    if (next === folded) return;
    folded = next;
    toggleMenu(false);
    if (folded && menu.contains(focused)) menuBtn.focus({preventScroll:true});
    if (!folded && focused === menuBtn) {
      (lastLink || $('a[aria-current]', menu) || $('a', menu)).focus({preventScroll:true});
    }
  }
  small.addEventListener('change', () => {
    toggleMenu(false);
    fitMenu();
  });
  let current = -1, pending = false;
  function markSection() {
    pending = false;
    const top = header.offsetHeight + 88;
    const distance = root.scrollHeight - innerHeight;
    $('.reading').style.transform = 'scaleX(' + Math.max(0, Math.min(1, scrollY / (distance || 1))) + ')';
    if (!navSections.length) return;
    let idx = 0;
    navSections.forEach((el,n) => { if (el && !el.hidden && el.getBoundingClientRect().top <= top) idx = n; });
    if (Math.ceil(scrollY + innerHeight) >= root.scrollHeight - 4) idx = navSections.length - 1;
    if (current === idx) return;
    current = idx;
    navLinks.forEach((l,n) => n === idx ? l.setAttribute('aria-current','location') : l.removeAttribute('aria-current'));
  }
  function scrollUpdate() {
    if (!pending) { pending = true; requestAnimationFrame(markSection); }
  }
  window.addEventListener('scroll', scrollUpdate, {passive:true});
  window.addEventListener('resize', scrollUpdate);


  root.classList.add('enhanced');
  fitMenu();
  if ('ResizeObserver' in window) {
    let fitFrame;
    const fit = new ResizeObserver(()=>{
      cancelAnimationFrame(fitFrame);
      fitFrame=requestAnimationFrame(fitMenu);
    });
    [topBar, brand, menu, social, rockText].filter(Boolean).forEach(el=>fit.observe(el));
  } else {
    addEventListener('resize',fitMenu);
    document.fonts?.ready.then(fitMenu);
  }
  markSection();
  window.addEventListener('pageshow',scrollUpdate);
  if ('ResizeObserver' in window) new ResizeObserver(scrollUpdate).observe(document.body);
  $('#year').textContent = new Date().getFullYear();
  $$('.fotos .foto').forEach(photo => photo.addEventListener('focus', () => {
    if (photo.matches(':focus-visible') && photo.parentElement.scrollWidth > photo.parentElement.clientWidth) {
      photo.scrollIntoView({block:'nearest', inline:'center', behavior:'instant'});
    }
  }));

  // Una entrada transitoria por visor, nunca una por cambio de video. Mantener
  // la URL del visitante y no guardar preferencias, búsquedas ni tiempos aquí.
  // Este controlador también se usa en las dos historias, que solo tienen Reels.
  const marker = 'adlVisor';
  let activeView, lastView, returning, leaving = false;
  const owns = view => view && history.state?.[marker] === view.id && location.href === view.url;
  function present(dialog, currentLink) {
    dialog.showModal();
    const view = {dialog, currentLink, url:location.href, id:performance.timeOrigin + '-' + performance.now()};
    try {
      const state = history.state;
      if (state != null && Object.getPrototypeOf(state) !== Object.prototype) return;
      // Al volver con Adelante, reutilizar esa posición al volver a tocar la tarjeta.
      const method = owns(lastView) ? 'replaceState' : 'pushState';
      history[method]({...state,[marker]:view.id},'',view.url);
    } catch { return; } // Sin acceso al historial conserva el cierre nativo.
    returning = null;
    activeView = lastView = view;
    dialog.addEventListener('close', () => {
      if (dialog.open || activeView !== view) return;
      activeView = null;
      // La X, el gesto y Escape deben consumir solo la entrada creada aquí.
      if (!leaving && owns(view)) {
        returning = {url:view.url,link:document.activeElement};
        try { history.back(); } catch { returning = null; }
      }
    },{once:true});
  }
  function follow(dialog, link) {
    if (activeView?.dialog !== dialog || !owns(activeView) || link.origin !== location.origin) return false;
    // Reemplazar la posición del visor, sin competir con Atrás al abrir la historia.
    activeView = null;
    dialog.close();
    location.replace(link.href);
    return true;
  }
  window.adlVisor = {present, follow};

  // Música y entrevistas pueden pedir la API casi a la vez. Compartir una
  // sola carga y dejar disponible el próximo intento tras una falla de red.
  let loading;
  window.adlYouTube = () => {
    if (window.YT?.Player) return Promise.resolve(window.YT);
    if (loading) return loading;
    loading = new Promise((resolve,reject) => {
      const src = 'https://www.youtube.com/iframe_api';
      const existing = $('script[src="' + src + '"]');
      const script = existing || document.createElement('script');
      const previous = window.onYouTubeIframeAPIReady;
      const limit = setTimeout(fail,12000);
      function cleanup() {
        clearTimeout(limit);
        script.removeEventListener('error',fail);
        if (window.onYouTubeIframeAPIReady === ready) window.onYouTubeIframeAPIReady = previous;
      }
      function fail() {
        cleanup();
        if (!existing) script.remove();
        loading = null;
        reject();
      }
      function ready() {
        if (!window.YT?.Player) return fail();
        cleanup();
        resolve(window.YT);
        previous?.();
      }
      window.onYouTubeIframeAPIReady = ready;
      script.addEventListener('error',fail,{once:true});
      if (!existing) {
        script.src = src;
        script.referrerPolicy = 'strict-origin-when-cross-origin';
        document.head.append(script);
      }
    });
    return loading;
  };
  window.addEventListener('popstate', () => {
    const target = returning;
    returning = null;
    // Con un fragmento en la URL, algunos navegadores vuelven a alinear el
    // título después de popstate. Conservar dónde estaba leyendo la persona.
    const from = activeView || target;
    if (from?.url === location.href && !owns(lastView)) {
      const y = scrollY;
      requestAnimationFrame(() => {
        // Incluso si aún coincide la posición, cancelar el desplazamiento
        // suave al ancla que Edge puede iniciar durante el cuadro siguiente.
        if (!activeView && !leaving && location.href === from.url)
          window.scrollTo({top:y,behavior:'instant'});
      });
    }
    if (activeView && !owns(activeView)) {
      const {dialog} = activeView;
      activeView = null;
      if (dialog.open) dialog.close();
    } else if (target && target.url === location.href && !activeView) {
      // Chromium puede quitar el foco después de popstate, incluso sin cambiar
      // la URL. Devolverlo al control elegido solo si el usuario no lo movió.
      const {link} = target;
      const restore = () => {
        if (activeView || leaving || location.href !== target.url || !link?.getClientRects().length) return;
        // Al cerrar después de avanzar un Reel, el navegador puede volver
        // al ancla recibida en vez de a la última portada que vimos.
        const atReel = link.matches('.ig-ver') && document.activeElement?.matches('.ig-ver:target');
        if (document.activeElement === document.body || atReel) link.focus({preventScroll:true});
      };
      setTimeout(restore,0);
      requestAnimationFrame(restore);
    } else if (!activeView && owns(lastView)) {
      // Adelante devuelve a la tarjeta sin iniciar una conexión o reproducción.
      const view = lastView;
      requestAnimationFrame(() => {
        if (activeView || !owns(view)) return;
        const link = view.currentLink();
        if (!link?.getClientRects().length) return;
        link.focus({preventScroll:true});
        link.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});
      });
    }
  });
  window.addEventListener('pagehide', () => {
    leaving = true;
    returning = null;
    activeView = null;
    $$('dialog[open]').forEach(d=>d.close());
  });
  window.addEventListener('pageshow',()=>{leaving=false;});
  if (!$('#player')) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = () => reduced.matches ? 'instant' : 'smooth';
  const videos = $$('.episode');
  const input = $('#buscar');
  const normalize = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\d]+/gu,' ').trim();
  const reels = $('#reels');
  const reelIndex = new Map($$('#ig-cinta .ig-item').map(card => {
    const sport = $('.ig-tipo',card).textContent;
    const aliases = sport.includes('BJJ') ? 'jiu jitsu jiujitsu brasileño' : '';
    return [card, normalize([
      $('h3',card).textContent, $('.ig-autor',card).textContent, sport,
      aliases, 'Reels Instagram combate'
    ].join(' '))];
  }));
  input.setAttribute('aria-label','Buscar programas, coberturas y Reels por nombre, deporte o tema');
  input.setAttribute('aria-controls','episodios reportajes ig-cinta');
  const reelShortcut = document.createElement('button');
  reelShortcut.type = 'button';
  reelShortcut.className = 'text-link ver-reels';
  reelShortcut.setAttribute('aria-controls','ig-cinta');
  reelShortcut.hidden = true;
  $('#conteo').after(reelShortcut);
  const firstReel = () => $('#ig-cinta .ig-item:not([hidden]) .ig-ver');
  function focusResult(link) {
    if (!link) return;
    link.focus({preventScroll:true});
    link.scrollIntoView({block:'center',inline:'nearest',behavior:motion()});
  }
  reelShortcut.addEventListener('click',()=>focusResult(firstReel()));
  const index = new Map(videos.map(el => [el, {
    title: normalize($('h3',el).textContent),
    text: normalize([el.textContent, el.dataset.claves, el.dataset.temas,
      el.closest('#coberturas') ? 'coberturas' : 'programas'].join(' ')),
    chapters: $$('.marks a',el),
    topics: (el.dataset.temas || '').split(/\s+/),
    seconds: $('.thumb time', el).textContent.split(':').reduce((sum,unit)=>sum*60+Number(unit),0),
  }]));
  // Guardar únicamente las elecciones expresas entre los videos del catálogo.
  // La lista funciona en memoria cuando el navegador rechaza el almacenamiento.
  const listKey = 'adl-mi-lista-v1';
  const byId = new Map(videos.map(card=>[card.dataset.video,card]));
  const switches = $$('#buscador [data-tema]');
  const status = $('#estado-lista');
  let topic = 'todo', transient = false;
  function readList(){
    let ids;
    try { ids = JSON.parse(localStorage.getItem(listKey)); }
    catch { return new Set(); }
    return new Set(Array.isArray(ids) ? ids.filter(id=>byId.has(id)) : []);
  }
  let saved = readList();
  function inTopic(card,data){
    if(topic === 'todo') return true;
    if(topic === 'lista') return saved.has(card.dataset.video);
    if(topic === 'corto') return data.seconds <= 900;
    return data.topics.includes(topic);
  }
  function updateMarks(){
    $('#total-lista').textContent = String(saved.size);
    for(const card of videos){
      const button = $('.guardar',card);
      const selected = saved.has(card.dataset.video);
      const title = $('h3',card).textContent;
      button.setAttribute('aria-pressed',String(selected));
      button.title = selected ? 'Quitar de mi lista' : 'Guardar para más tarde';
      button.setAttribute('aria-label',button.title+' · '+title);
    }
  }
  function announce(text){
    status.textContent = text;
  }
  function bookmark(card) {
    const id = card.dataset.video;
    if(!transient && topic !== 'lista') {
      // No sobrescribir elecciones de otra pestaña si llegan durante la visita.
      const latest=readList();
      if(latest.has(id)===saved.has(id)) saved=latest;
    }
    const removing = saved.has(id);
    if(removing) saved.delete(id);
    else saved.add(id);
    try {
      if(saved.size) localStorage.setItem(listKey,JSON.stringify([...saved]));
      else localStorage.removeItem(listKey);
      transient = false;
    } catch { transient=true; }
    updateMarks();
    if(topic === 'lista' && removing){
      const old = $$('.episode:not([hidden])');
      const i = old.indexOf(card);
      filter();
      const next = old[i+1] || old[i-1];
      const target = next ? $('.guardar',next) : $('[data-tema="lista"]');
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    }
    announce(removing ? 'Quitaste el video de Mi lista.' :
      transient ? 'Guardado en Mi lista hasta cerrar o recargar esta página.' :
        'Guardado en Mi lista en este navegador.');
  }
  for(const card of videos){
    const button=document.createElement('button');
    button.className='guardar';
    button.type='button';
    button.innerHTML='<svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-5-7 5Z"/></svg>';
    button.addEventListener('click',()=>bookmark(card));
    $('.watch',card).after(button);
  }
  updateMarks();
  const rails = $$('.library').map(section => {
    const rail = $('.rail',section), cards = $$('.episode',rail);
    rail.setAttribute('aria-describedby', 'ayuda-gesto ayuda-teclas');
    const prev = $('.back',section), next = $('.next',section), meter = $('.ruler i',section);
    const visible = () => $$('.episode:not([hidden])',rail);
    function rank(words){
      const match = text => words.every(word=>text.includes(word));
      const scores = new Map();
      for(const card of cards){
        const data=index.get(card);
        card.hidden=!inTopic(card,data) || !match(data.text);
        const titleMatch=match(data.title);
        scores.set(card,titleMatch?0:1);
        $('.chapter-hit',card)?.remove();
        if(!card.hidden && !titleMatch){
          const mark=data.chapters.find(a=>match(normalize(a.textContent)));
          if(mark){
            const link=mark.cloneNode(true);
            link.className='chapter-hit text-link';
            link.textContent='Ir a '+mark.textContent;
            card.append(link);
          }
        }
      }
      // Orden estable dentro de cada sección, también para Tab y el reproductor.
      const sorted=[...cards].sort((a,b)=>scores.get(a)-scores.get(b));
      if(sorted.some((el,n)=>rail.children[n]!==el)) rail.replaceChildren(...sorted);
    }
    let waiting = false;
    function measure(){
      waiting = false;
      if (section.hidden) return;
      const range = rail.scrollWidth - rail.clientWidth;
      const pos = Math.max(0,Math.min(range,rail.scrollLeft));
      prev.disabled = pos <= 2;
      next.disabled = pos >= range - 2;
      prev.parentElement.hidden = meter.parentElement.hidden = range <= 2;
      const fraction = rail.clientWidth / rail.scrollWidth;
      meter.style.width = (fraction * 100) + '%';
      meter.style.transform = 'translateX(' + (pos / rail.clientWidth * 100) + '%)';
    }
    function update(){
      if (!waiting) { waiting = true; requestAnimationFrame(measure); }
    }
    function step(dir) {
      const shown = visible();
      if(shown.length<2) return;
      const width = shown[1].offsetLeft - shown[0].offsetLeft;
      const edge = rail.scrollWidth - rail.clientWidth;
      const left = dir < 0 ? (Math.ceil((rail.scrollLeft - 2) / width) - 1) * width
                            : (Math.floor((rail.scrollLeft + 2) / width) + 1) * width;
      rail.scrollTo({left: Math.max(0, Math.min(left,edge)), behavior: motion()});
    }
    prev.addEventListener('click',()=>step(-1));
    next.addEventListener('click',()=>step(1));
    rail.addEventListener('scroll',update,{passive:true});
    // Al tabular, el botón Guardar y la portada deben quedar juntos a la vista.
    // Desplazar sólo esta fila. El toque y el arrastre conservan su posición.
    rail.addEventListener('focusin',e=>{
      const card=e.target.closest('.episode');
      if(!card || !e.target.matches(':focus-visible') || rail.scrollWidth<=rail.clientWidth+1) return;
      const box=card.getBoundingClientRect(),frame=rail.getBoundingClientRect();
      if(box.left<frame.left-1 || box.right>frame.right+1){
        rail.scrollTo({left:rail.scrollLeft+box.left-frame.left,behavior:'instant'});
      }
    });
    rail.addEventListener('keydown',e=>{
      if(e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if(e.key!=='ArrowLeft' && e.key!=='ArrowRight') return;
      const dir=e.key==='ArrowLeft'?-1:1;
      if(e.target===rail){
        e.preventDefault();
        step(dir);
        return;
      }
      const card=e.target.closest('.episode');
      if(!card || rail.scrollWidth<=rail.clientWidth+1) return;
      const shown=visible(), target=shown[shown.indexOf(card)+dir];
      e.preventDefault();
      if(target) $(e.target.matches('.guardar')?'.guardar':'.watch',target).focus();
    });
    // Touch and trackpads use native scroll snapping. Only a mouse needs drag support.
    let start, dragged = false;
    rail.addEventListener('dragstart',e=>e.preventDefault());
    rail.addEventListener('pointerdown',e=>{
      dragged = false;
      if(e.pointerType==='mouse' && e.button===0 && rail.scrollWidth>rail.clientWidth)
        start={x:e.clientX,y:e.clientY,left:rail.scrollLeft,id:e.pointerId};
    });
    rail.addEventListener('pointermove',e=>{
      if(!start || start.id!==e.pointerId) return;
      if(!(e.buttons & 1)) {start=null;return;}
      const dx=e.clientX-start.x;
      if(!dragged && Math.abs(dx)>Math.max(7,Math.abs(e.clientY-start.y))){
        dragged=true;
        rail.setPointerCapture(e.pointerId);
        rail.classList.add('dragging');
      }
      if(dragged) rail.scrollLeft=start.left-dx;
    });
    function finish(e){
      if(!start || start.id!==e.pointerId) return;
      const delta=start.x-e.clientX, was=start.left;
      start=null;
      if(!dragged) return;
      rail.classList.remove('dragging');
      const shown=visible();
      if(shown.length<2) return;
      const width=shown[1].offsetLeft-shown[0].offsetLeft;
      const slots=Math.sign(delta)*Math.max(Math.abs(delta)>32 ? 1 : 0,Math.round(Math.abs(delta)/width));
      rail.scrollTo({left:Math.round(was/width)*width+slots*width,behavior:motion()});
    }
    ['pointerup','pointercancel','lostpointercapture'].forEach(type=>rail.addEventListener(type,finish));
    rail.addEventListener('click',e=>{
      if(dragged && e.detail) { e.preventDefault();e.stopPropagation(); }
      dragged=false;
    },true);
    if('ResizeObserver' in window) new ResizeObserver(update).observe(rail);
    else window.addEventListener('resize',update);
    update();
    return {section,rail,visible,rank,update};
  });

  function updateResults(){
    const query=normalize(input.value);
    const reelCount=query ? $$('#ig-cinta .ig-item:not([hidden])').length : 0;
    const count=videos.filter(card=>!card.hidden).length + reelCount;
    reelShortcut.hidden=!reelCount;
    reelShortcut.textContent=reelCount===1 ? 'Ver 1 Reel' : 'Ver '+reelCount+' Reels';
    const narrowed = !!query || topic !== 'todo';
    $('#programas').classList.toggle('con-seleccion',narrowed);
    $('#programas').classList.toggle('vista-lista',topic==='lista');
    $('#conteo').textContent=narrowed ? (count===1?'1 resultado':count+' resultados') : '';
    $('#ayuda-gesto').hidden=narrowed;
    $('.empty').hidden=!!count;
    $('.empty span').textContent=topic==='lista' && !saved.size ?
      'Todavía no guardaste videos. Tocá el marcador de una portada para agregarla a Mi lista.' :
      'No encontramos coincidencias. Probá con otra palabra o cambiá el filtro.';
  }
  // Las búsquedas abarcan el archivo y los Reels. Sin texto, los controles
  // de cada sección vuelven a funcionar de manera independiente.
  function filter(){
    const query=normalize(input.value);
    const words=query.split(/\s+/);
    rails.forEach(row=>row.rank(words));
    if(query || reels.classList.contains('buscando')){
      // Los Reels del tatami son de combate. No tienen duración verificada
      // ni marcador de Mi lista, que corresponden a los videos del archivo.
      const allowed = topic==='todo' || topic==='combate';
      const matches=new Set();
      for(const [card,text] of reelIndex){
        card.hidden=!!query && (!allowed || !words.every(word=>text.includes(word)));
        if(!card.hidden) matches.add(card);
      }
      reels.classList.toggle('buscando',!!query);
      reels.classList.toggle('sin-coincidencias',!!query && !matches.size);
      reels.dispatchEvent(new CustomEvent('adl:buscar-reels',{detail:query ? matches : null}));
    }
    updateResults();
    switches.forEach(btn=>btn.setAttribute('aria-pressed',String(topic===btn.dataset.tema)));
    announce(topic==='lista' && $('.empty').hidden ? (transient ? 'Lista temporal de esta página.' :
      'Guardados en este navegador. Tocá el marcador para quitar un video.') : '');
    for(const {section,rail,visible,update} of rails){
      section.hidden=visible().length===0;
      rail.scrollLeft=0;
      update();
    }
    scrollUpdate();
  }
  reels.addEventListener('adl:disciplina',updateResults);
  $('#buscador').hidden=false;
  input.addEventListener('input',filter);
  switches.forEach(btn=>btn.addEventListener('click',()=>{
    topic=btn.dataset.tema;
    filter();
    btn.scrollIntoView({block:'nearest',inline:'nearest',behavior:motion()});
  }));
  input.addEventListener('keydown',event=>{
    if(event.key!=='Enter' || event.isComposing) return;
    const first=$('.episode:not([hidden]) .watch') || (!reelShortcut.hidden && firstReel());
    if(first) { event.preventDefault(); focusResult(first); }
  });
  $('.empty button').addEventListener('click',()=>{
    resetCatalog();
    $('.temas').scrollLeft=0;
    $('[data-tema="todo"]').focus();
  });
  function resetCatalog(){
    if(input.value || topic!=='todo'){
      input.value='';topic='todo';filter();
      $('.temas').scrollLeft=0;
    }
  }
  $$('a[href="#programas"],a[href="#coberturas"],a[href="#reels"]').forEach(a=>a.addEventListener('click',resetCatalog));
  window.addEventListener('hashchange',()=>{
    if(location.hash==='#reels' && reels.classList.contains('buscando')){
      resetCatalog(); reels.scrollIntoView();
    }
    if(location.hash.startsWith('#reel-') && document.getElementById(location.hash.slice(1))?.closest('.ig-item[hidden]')) resetCatalog();
    if(location.hash==='#coberturas' && $('#coberturas').hidden){
      resetCatalog(); $('#coberturas').scrollIntoView();
    }
    // Atrás puede restaurar el desplazamiento anterior al filtro y dejar el
    // teclado en el buscador, varias pantallas por encima del destino.
    const hash = location.hash, origin = document.activeElement;
    if (!['#equipo','#contacto','#coberturas','#auspiciantes'].includes(hash) ||
        !origin?.closest('#programas,#coberturas') || $(hash).contains(origin)) return;
    requestAnimationFrame(()=>{
      if (location.hash!==hash || document.activeElement!==origin) return;
      const section = $(hash);
      section.tabIndex = -1;
      section.focus({preventScroll:true});
      section.scrollIntoView({block:'start',behavior:'instant'});
    });
  });
  function syncList() {
    if(transient) return;
    saved=readList();
    updateMarks();
    if(topic==='lista') filter();
  }
  window.addEventListener('storage',e=>{
    if(e.key===listKey || e.key===null) syncList();
  });
  window.addEventListener('pageshow',e=>{
    if(e.persisted)syncList();
    if(input.value)filter();
  });

  const player = $('#player');
  const frame = $('#frame'), title = $('#video-title'), chapters = $('#chapters'), direct = $('#direct');
  const position = $('#video-position'), panel = $('.panel-video',player);
  let sequence = [];
  let selected, lastFocus, group;
  // Son intenciones de salida. No confirman altas ni transmiten datos del visitante.
  document.addEventListener('click',e=>{
    const link = e.target.closest('a.subscribe,.seguir-episodio a,#direct');
    if (!link || e.defaultPrevented) return;
    const inPlayer = player.contains(link);
    const origen = inPlayer ? 'reproductor' : 'cabecera';
    const video = inPlayer ? selected?.dataset.video ?? null : null;
    const accion = link===direct ? 'ver' : 'suscribir';
    document.dispatchEvent(new CustomEvent('adl:youtube',{detail:{origen,video,accion}}));
  });
  function markChapter(at, reveal) {
    const links = $$('a',chapters);
    if (!links.length) return;
    const current = links.reverse().find(link=>Number(link.dataset.start)<=at);
    const previous = $('[aria-current]',chapters);
    if (current !== previous) {
      previous?.removeAttribute('aria-current');
      current?.setAttribute('aria-current','true');
    }
    // El reloj modifica la marca sin desplazar la tira que se está leyendo.
    if (reveal && current && chapters.scrollWidth > chapters.clientWidth) {
      const rect = current.getBoundingClientRect();
      const parent = chapters.getBoundingClientRect();
      if (rect.left < parent.left || rect.right > parent.right)
        chapters.scrollLeft += rect.left - parent.left - 13;
    }
  }
  const continuidad = typeof player.showModal !== 'function' ? null : window.adlContinuidad?.({
    timeChanged(article,seconds) {
      if (player.open && selected === article) markChapter(seconds,false);
    },
    videos,player,open(article,start,origin){
      if (article.hidden && !origin?.closest('.adl-linked,.adl-continue')) resetCatalog();
      openPlayer(article,start,origin);
    }
  });
  function playFrom(start, autoplay) {
    direct.href = $('.watch',selected).href + (start ? '&t=' + start + 's' : '');
    if (autoplay && continuidad?.seek?.(selected,start)) {
      markChapter(start,true);
      return;
    }
    continuidad?.detach(selected);
    const id = selected.dataset.video;
    const url = new URL('https://www.youtube-nocookie.com/embed/' + id);
    if (continuidad) {
      url.searchParams.set('enablejsapi','1');
      url.searchParams.set('origin',location.origin);
    }
    if (autoplay) url.searchParams.set('autoplay','1');
    if (start) url.searchParams.set('start',String(start));
    url.searchParams.set('playsinline','1');
    url.searchParams.set('rel','0');
    const iframe = document.createElement('iframe');
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    iframe.title = title.textContent;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.src = url.href;
    frame.replaceChildren(iframe);
    continuidad?.attach(iframe,selected,start);
    markChapter(start,true);
  }
  function openPlayer(article, start=0, origin) {
    selected = article;
    title.textContent = $('h3',article).textContent;
    chapters.replaceChildren(...$$('.marks a',article).map(link => link.cloneNode(true)));
    if (!player.open || !sequence.includes(article)) {
      // Los accesos fuera de las filas conservan la búsqueda y la lista del visitante.
      const independent = origin?.matches('.charla-equipo,.adl-linked .adl-play,.adl-continue .adl-play');
      const filtered = !independent && (normalize(input.value) || topic!=='todo');
      sequence = independent ? $$('.episode',article.closest('.rail')) : filtered ?
        rails.flatMap(row=>row.visible()) : rails.find(row=>row.rail.contains(article)).visible();
      group = filtered ? (topic==='lista' ? 'Mi lista' : 'Resultados') :
        article.closest('#coberturas') ? 'Coberturas' : 'Programas';
      $('#siguiente').hidden = $('#anterior').hidden = sequence.length<2;
    }
    if (position) {
      position.textContent = group + ' · ' + (sequence.indexOf(article)+1) + ' de ' + sequence.length;
    }
    if (!player.open) {
      lastFocus = origin || $('.watch',article);
      present(player,()=>{
        if (origin?.classList.contains('charla-equipo')) return origin;
        if (origin?.matches('.adl-linked .adl-play') && (selected === article || selected.hidden)) return origin;
        if (selected.hidden) return $('.adl-continue .adl-play') || input;
        return $('.watch',selected);
      });
    }
    chapters.scrollLeft = 0;
    playFrom(start,true);
    player.scrollTop = 0;
    if (panel) panel.scrollTop = 0;
  }
  const modified = e => e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button !== 0;
  if (typeof player.showModal === 'function') {
    videos.forEach(article=>article.addEventListener('click',e=>{
      const link=e.target.closest('.chapter-hit');
      if(!link || modified(e)) return;
      e.preventDefault();
      openPlayer(article,Number(link.dataset.start),link);
    }));
    videos.forEach(article => $('.watch',article).addEventListener('click', e => {
      if (modified(e)) return;
      e.preventDefault();
      openPlayer(article);
    }));
    const chat = $('.charla-equipo');
    chat?.addEventListener('click', e=>{
      if (modified(e)) return;
      const article = byId.get(new URL(chat.href).searchParams.get('v'));
      if (!article || $('.watch',article).href !== chat.href) return;
      e.preventDefault();
      openPlayer(article,0,chat);
    });
    chapters.addEventListener('click', e => {
      const link = e.target.closest('a');
      if (!link || modified(e)) return;
      e.preventDefault();
      playFrom(Number(link.dataset.start),true);
    });
    function navigate(dir) {
      if(sequence.length>1) openPlayer(sequence[(sequence.indexOf(selected)+dir+sequence.length)%sequence.length]);
    }
    $('#siguiente').addEventListener('click',()=>navigate(1));
    $('#anterior').addEventListener('click',()=>navigate(-1));
    player.addEventListener('keydown', e=>{
      if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || e.repeat ||
          !['ArrowLeft','ArrowRight'].includes(e.key) || e.target.closest('input,textarea,#frame')) return;
      const dir = e.key==='ArrowRight' ? 1 : -1;
      if (chapters.contains(e.target)) {
        const links = $$('a',chapters);
        const link = links[links.indexOf(e.target)+dir];
        if (link) { e.preventDefault(); link.focus(); }
      } else if (sequence.length>1 && !e.target.closest('.adl-end')) {
        e.preventDefault();
        navigate(dir);
      }
    });
    let gesture;
    player.addEventListener('touchstart',e=>{
      gesture=e.touches.length===1 && !e.target.closest('#frame, #chapters, button, a, input') ? e.touches[0] : null;
    },{passive:true});
    player.addEventListener('touchcancel',()=>{gesture=null;});
    player.addEventListener('touchend',e=>{
      if(!gesture || e.touches.length) return;
      const dx=e.changedTouches[0].clientX-gesture.clientX;
      const dy=e.changedTouches[0].clientY-gesture.clientY;
      if(Math.abs(dx)>55 && Math.abs(dx)>2*Math.abs(dy)) navigate(dx<0?1:-1);
      gesture=null;
    },{passive:true});
    $('.dismiss').addEventListener('click', () => player.close());
    player.addEventListener('click', e => {
      if (e.target !== player) return;
      const r = player.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) player.close();
    });
    player.addEventListener('close', () => {
      if (player.open) return;
      frame.replaceChildren();
      const target = lastFocus?.isConnected && lastFocus.getClientRects().length ? lastFocus : ($('.adl-continue .adl-play') || input);
      target.focus({preventScroll:true});
    });
  }

  // La tira táctil conserva las tres biografías abiertas y el orden del documento.
  function setupProfiles() {
    const nav = $('.elegir-perfil'), row = $('.team');
    if (!nav || !row || !window.CSS?.supports('scroll-snap-type:x mandatory')) return;
    const buttons = $$('button',nav), profiles = $$('details',row);
    const compact = () => nav.offsetWidth > 0;
    let active = 0, frame = 0;
    function mark(i) {
      active = i;
      buttons.forEach((btn,n)=>btn.setAttribute('aria-pressed',String(i===n)));
    }
    function go(i,instant) {
      const left = profiles[i].getBoundingClientRect().left - row.getBoundingClientRect().left;
      row.scrollTo({left:row.scrollLeft+left,behavior:instant?'instant':motion()});
    }
    buttons.forEach((btn,i)=>{
      btn.addEventListener('click',e=>{
        profiles[i].open = true;
        go(i,false);
        if (!e.detail) $('summary',profiles[i]).focus({preventScroll:true});
      });
    });
    row.addEventListener('scroll',()=>{
      if (frame) return;
      frame = requestAnimationFrame(()=>{
        frame=0;
        if (!compact()) return;
        const step = profiles[1].getBoundingClientRect().left - profiles[0].getBoundingClientRect().left;
        if (step>0) mark(Math.max(0,Math.min(profiles.length-1,Math.round(row.scrollLeft/step))));
      });
    },{passive:true});
    row.addEventListener('focusin', e=>{
      const i = profiles.indexOf(e.target.closest('details'));
      if (i>=0 && compact() && e.target.matches(':focus-visible')) go(i,true);
    });
    nav.hidden = false;
    row.classList.add('deslizable');
    function align() {
      const i = profiles.indexOf(document.activeElement?.closest('details'));
      if (compact()) go(i>=0 ? i : active,true);
    }
    if ('ResizeObserver' in window) new ResizeObserver(align).observe(row);
    else addEventListener('resize',align);
  }
  setupProfiles();

  // La web propone solo texto fijo. El visitante lo completa y lo envía en su propia app.
  // Un permiso pendiente de una copia anterior no debe cambiar el aviso o la selección.
  let copyVersion = 0;
  function resetNotices() {
    copyVersion++;
    $$('#aviso,#aviso-propuesta').forEach(el=>{el.textContent='';});
  }
  async function copyText(source,notice,what) {
    resetNotices();
    const text = source.textContent.trim(), version = copyVersion;
    try {
      await navigator.clipboard.writeText(text);
      if (version===copyVersion) notice.textContent=what+' copiado';
    } catch {
      if (version!==copyVersion || !source.getClientRects().length) return;
      const range = document.createRange();
      range.selectNodeContents(source);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      notice.textContent = 'Seleccioná Copiar para guardar el '+what.toLowerCase()+'.';
    }
  }
  const mail = $('.contact-links a[href^="mailto:"]');
  $('#copy').addEventListener('click',()=>copyText(mail,$('#aviso'),'Correo'));
  const proposals = $('.propuestas');
  if (proposals) {
    const texts = new Map([
      ['auspicio',['Auspicio de una cobertura o serie de entrevistas',
        '¡Hola, Área de Lucha! Somos [marca] y queremos acompañar [torneo o serie] en [lugar y fecha]. ¿Nos cuentan qué incluye el auspicio y qué presupuesto tendría?']],
      ['cobertura',['Invitación a cubrir un torneo',
        '¡Hola, Área de Lucha! Queremos invitarlos a cubrir [torneo] de [deporte] el [fecha y hora] en [lugar y ciudad]. Participan [atletas o equipos]. Nos gustaría que cuenten [historia].']],
      ['entrevista',['Propuesta de entrevista',
        '¡Hola, Área de Lucha! Les propongo entrevistar a [nombre], de [deporte o club]. Me gustaría que le pregunten por [tema] porque [motivo].']],
      ['invitado',['Quiero participar en el programa',
        '¡Hola, Área de Lucha! Soy [nombre] y practico [deporte]. Me gustaría participar en el programa para contar [experiencia]. Estoy en [ciudad].']]
    ]);
    const area = $('#borrador'), message = $('#texto-propuesta'), notice = $('#aviso-propuesta');
    const controls = $$('[data-motivo]',proposals), draft = $('a',area);
    function choose(key) {
      const data = texts.get(key);
      controls.forEach(btn=>btn.setAttribute('aria-expanded',String(key===btn.dataset.motivo)));
      resetNotices();
      area.hidden = !data;
      if (data) area.dataset.motivoActual=key;
      else delete area.dataset.motivoActual;
      message.textContent = data ? data[1] : '';
      if (!data) {draft.removeAttribute('href');return;}
      draft.href = mail.href + '?subject=' + encodeURIComponent(data[0]) + '&body=' + encodeURIComponent(data[1]);
    }
    controls.forEach(btn=>btn.addEventListener('click',()=>{
      choose(btn.getAttribute('aria-expanded')==='true' ? null : btn.dataset.motivo);
    }));
    $$('a[data-proponer]').forEach(link=>link.addEventListener('click', e=>{
      if (modified(e)) return;
      const key=link.dataset.proponer;
      choose(key);
      if (key==='auspicio') requestAnimationFrame(()=>{
        if (location.hash==='#contacto' && !area.hidden) controls.find(btn=>btn.dataset.motivo===key)?.focus({preventScroll:true});
      });
    }));
    draft.addEventListener('click',e=>{
      if(!e.defaultPrevented && !area.hidden && area.dataset.motivoActual==='auspicio'){
        document.dispatchEvent(new CustomEvent('adl:auspicio',{detail:{accion:'abrir-correo'}}));
      }
    });
    $('#copiar-texto').addEventListener('click',()=>copyText(message,notice,'Texto'));
    $('#proponer').textContent = 'Elegí una opción para armar tu mensaje al equipo.';
    proposals.hidden = false;
  }
})();
