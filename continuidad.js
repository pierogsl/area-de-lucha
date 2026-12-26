// El catálogo local es la única fuente de IDs y títulos admitidos.
(() => {
  'use strict';
  const key = 'adl-continuar-v1';
  const related = {
    '9G58E5zS75c':'_xyg6_wNTxQ', // MMA y BJJ
    '_xyg6_wNTxQ':'9G58E5zS75c',
    'RJ5fG-e5OBs':'Z8iFdiO1k18', // Preparación y competencia
    'Z8iFdiO1k18':'eW1pDaidU-8',
    'eW1pDaidU-8':'RJ5fG-e5OBs',
    'QKQNWxAIuaw':'FqEhdNLMX0A', // Paravóley
    'FqEhdNLMX0A':'QKQNWxAIuaw',
    'GCpLliESKks':'Kc4WKiHeR8o', // Recorridos por el Regimiento
    'Kc4WKiHeR8o':'jV_TuZFU63I',
    'jV_TuZFU63I':'GCpLliESKks',
    'ZBwcYy1bMZI':'SzS4Qtw0TK4',
    'SzS4Qtw0TK4':'ZBwcYy1bMZI',
    'Hw1QjJDCt08':'bQ7E1sBCKlg', // LEF Combat
    'bQ7E1sBCKlg':'Hw1QjJDCt08'
  };
  function time(sec){
    const h = Math.floor(sec/3600);
    const m = Math.floor(sec/60)%60;
    const two = value => String(value).padStart(2,'0');
    return (h ? h + ':' + two(m) : m) + ':' + two(sec%60);
  }
  function element(tag,cls,text){
    const el = document.createElement(tag);
    el.className = cls;
    if (text) el.textContent = text;
    if (tag === 'button') el.type = 'button';
    return el;
  }

  window.adlContinuidad = ({videos,player,open,timeChanged}) => {
    // Reutilizar al entrar las miniaturas de Instagram. La versión de mayor
    // resolución se reserva para cuando la tarjeta se acerca a la pantalla.
    const connection = navigator.connection;
    const save = () => connection?.saveData || ['slow-2g','2g'].includes(connection?.effectiveType);
    const start = !new URLSearchParams(location.search).has('video') &&
      ['', '#inicio', '#desde-instagram'].includes(location.hash);
    const previews = document.querySelectorAll('.thumb picture');
    if (save()) {
      for (const img of document.querySelectorAll('.origen-lista img[srcset],.thumb img[srcset]')) {
        const small = img.srcset.split(',').find(source=>source.trim().endsWith(' 320w'));
        if (small) img.srcset = small.trim();
      }
    } else if (start && window.IntersectionObserver) {
      const observer = new IntersectionObserver(entries=>{
        for (const {target,isIntersecting} of entries) {
          if (!isIntersecting) continue;
          if (!save()) target.querySelector('source')?.remove();
          observer.unobserve(target);
        }
      },{rootMargin:'360px 120px'});
      previews.forEach(picture=>observer.observe(picture));
    } else {
      previews.forEach(picture=>picture.querySelector('source')?.remove());
    }
    const catalog = new Map(videos.map(card => {
      const id = card.dataset.video;
      const duration = card.querySelector('.thumb time').textContent.trim();
      const seconds = duration.split(':').reduce((n,s) => n*60 + Number(s),0);
      return [id,{id,card,duration,seconds,title:card.querySelector('h3').textContent.trim()}];
    }));
    const anchor = document.getElementById('buscador');
    const totals = [...catalog.values()].reduce((sum,item)=>sum+item.seconds,0);
    const gesture = document.getElementById('ayuda-gesto');
    if (gesture && Number.isFinite(totals)) {
      const duration = (totals >= 3600 ? Math.floor(totals/3600) + ' h ' : '') + Math.floor(totals%3600/60) + ' min';
      gesture.lastChild.replaceWith(element('em','pista-gesto',' Deslizá para explorar · '),
        document.createTextNode(catalog.size + ' videos · ' + duration));
    }
    const saved = element('div','adl-continue');
    const notice = element('p','adl-sr');
    notice.setAttribute('role','status');
    anchor.before(saved,notice);
    const frame = document.getElementById('frame');
    const direct = document.getElementById('direct');
    const next = element('div','adl-end');
    next.setAttribute('aria-live','polite');
    const bar = element('div','adl-moment');
    const share = element('button','adl-share');
    share.innerHTML = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8 10.5 15 6.6M8 13.5 15 17.4"/></svg>';
    const action = element('span','');
    const stamp = element('span','adl-time');
    share.append(action,stamp);
    const status = element('span','adl-share-state');
    status.setAttribute('role','status');
    const manual = element('input','adl-copy');
    manual.readOnly = true;
    manual.setAttribute('aria-label','Enlace al video para copiar');
    manual.hidden = true;
    manual.addEventListener('click',()=>manual.select());
    const wa = element('a','adl-wa','WhatsApp');
    wa.target = '_blank';
    wa.rel = 'noopener noreferrer';
    wa.setAttribute('aria-label','Compartir este momento por WhatsApp');
    // Actualizar al activar o copiar el enlace, incluso entre dos tics del reloj.
    const syncMoment = () => { if (active) tick(active); };
    for (const link of [direct,wa]) {
      for (const event of ['click','auxclick','contextmenu']) link.addEventListener(event,syncMoment);
    }
    bar.append(share,wa,status,manual);
    const panel = player.querySelector('.panel-video');
    if (panel) panel.prepend(next,bar);
    else frame.after(next,bar);

    // Las fichas del catálogo siguen disponibles para empezar desde cero.
    function cardLink(item,label,seconds,readOffset){
      const link = element('a','adl-play chapter-hit');
      const thumb = item.card.querySelector('.thumb img').cloneNode(false);
      if (thumb.srcset) thumb.sizes = 'auto, (max-width: 700px) 24vw, 142px';
      thumb.alt = '';
      const body = element('span','adl-detail');
      body.append(element('span','adl-eyebrow',label),element('strong','',item.title));
      const cta = element('span','adl-from',seconds ? 'Desde ' + time(seconds) : item.duration);
      cta.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#play"/></svg>' + cta.textContent;
      link.href = item.card.querySelector('.watch').href + (seconds ? '&t=' + seconds + 's' : '');
      link.append(thumb,body,cta);
      link.addEventListener('click',event => {
        if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        const replacing = player.open;
        open(item.card,readOffset ? readOffset() : seconds,link);
        if (replacing) player.querySelector('.dismiss').focus({preventScroll:true});
      });
      return link;
    }
    // El enlace compartido salta la intro, pero espera un toque para abrir YouTube.
    const params = new URLSearchParams(location.search);
    const linked = catalog.get(params.get('video'));
    const offset = params.get('t') ?? '0';
    if (linked && params.getAll('video').length===1 && params.getAll('t').length<=1 &&
        /^\d{1,6}$/.test(offset) && Number(offset) < linked.seconds) {
      const initial = Number(offset);
      const row = element('div','adl-linked');
      const chooser = element('div','adl-chooser');
      const slider = element('input','adl-cue');
      slider.type = 'range';
      slider.min = '0';
      slider.max = String(linked.seconds-1);
      slider.step = '1';
      slider.defaultValue = String(initial);
      slider.setAttribute('aria-label','Elegir el inicio del video');
      const link = cardLink(linked,'Momento compartido',initial,()=>slider.valueAsNumber);
      const cta = link.querySelector('.adl-from').lastChild;
      const url = linked.card.querySelector('.watch').href;
      const caption = element('span','adl-part');
      const duration = element('span','adl-elapsed','Duración total '+time(linked.seconds));
      const reset = element('button','adl-return');
      const track = element('div','adl-track');
      const scale = element('div','adl-scale');
      const announce = element('span','adl-sr');
      announce.setAttribute('role','status');
      function adjust(delta){
        const button = element('button','adl-step',delta<0 ? '−1 s' : '+1 s');
        button.setAttribute('aria-label',delta<0 ? 'Retroceder un segundo' : 'Avanzar un segundo');
        button.addEventListener('click',()=>{
          if (button.getAttribute('aria-disabled')==='true') return;
          slider.value = String(slider.valueAsNumber+delta);
          choose();
          announce.textContent = slider.getAttribute('aria-valuetext');
        });
        return button;
      }
      const back = adjust(-1);
      const ahead = adjust(1);
      const ticks = element('span','adl-ticks');
      ticks.setAttribute('aria-hidden','true');
      const percent = s => (100*s/(linked.seconds-1))+'%';
      const chapters = [...linked.card.querySelectorAll('.marks a')].map(a=>({
        at:Number(a.dataset.start),name:a.textContent.trim().replace(/^[\d:]+\s+/,'')
      }));
      for (const {at} of chapters) {
        if (at<=0 || at>=linked.seconds) continue;
        const tick = element('span','');
        tick.style.left = percent(at);
        ticks.append(tick);
      }
      scale.append(slider,ticks);
      track.append(back,scale,ahead);
      chooser.append(duration,track,caption,reset,announce);
      row.append(link,chooser);
      saved.before(row);

      // Mover la barra solo cambia la selección. No carga medios, ni cambia
      // el enlace recibido, ni cuenta esos segundos como tiempo visto.
      function choose(){
        const at = slider.valueAsNumber;
        let chapter = '';
        for (const entry of chapters) {
          if (entry.at<=at) chapter = entry.name;
        }
        const display = time(at);
        slider.style.setProperty('--punto',percent(at));
        back.setAttribute('aria-disabled',String(!at));
        ahead.setAttribute('aria-disabled',String(at===linked.seconds-1));
        slider.setAttribute('aria-valuetext',display+' de '+linked.duration+(chapter?' · '+chapter:''));
        caption.textContent = chapter || 'Elegí dónde empezar';
        const toShared = initial > 0 && at !== initial;
        reset.textContent = 'Volver a '+time(toShared ? initial : 0);
        reset.setAttribute('aria-label',reset.textContent+(toShared ? ', momento compartido' : ', inicio del video'));
        reset.disabled = !at && !initial;
        link.href = url + (at ? '&t='+at+'s' : '');
        cta.textContent = 'Ver desde '+display;
      }
      slider.addEventListener('input',choose);
      slider.addEventListener('change',choose);
      reset.addEventListener('click',()=>{
        slider.value = slider.valueAsNumber===initial ? '0' : String(initial);
        choose();
        link.focus({preventScroll:true});
      });
      choose();
      window.addEventListener('pageshow',choose);
      // Si la app quitó el fragmento o dejó el marcador de Meta, acercar el
      // momento y la navegación por teclado sin pisar otra ancla ni el regreso.
      const missing = () => !location.hash || location.hash==='#_=_';
      if (missing() && performance.getEntriesByType('navigation')[0]?.type==='navigate') {
        requestAnimationFrame(()=>{
          if (!missing() || scrollY || player.open || document.activeElement!==document.body) return;
          const section = document.getElementById('programas');
          section.tabIndex = -1;
          section.focus({preventScroll:true});
          section.scrollIntoView({block:'start',behavior:'instant'});
        });
      }
    }

    // Una sola marca por navegador. Un bloqueo de almacenamiento nunca
    // interrumpe la reproducción, los capítulos ni el enlace directo.
    function read(){
      try {
        const data = JSON.parse(localStorage.getItem(key));
        const item = catalog.get(data?.id);
        if (item && Number.isInteger(data.at) && data.at>20 && data.at<item.seconds-10) return data;
      } catch {}
    }
    function forget(id){
      if (read()?.id === id) {
        try { localStorage.removeItem(key); } catch {}
      }
    }
    function render(){
      const mark = read();
      saved.hidden = !mark;
      saved.replaceChildren();
      if (!mark) return;
      const item = catalog.get(mark.id);
      const clear = element('button','adl-forget','Borrar progreso');
      clear.addEventListener('click',()=>{
        forget(mark.id);
        render();
        notice.textContent = saved.hidden ? 'Progreso borrado de este navegador.' : 'El progreso cambió en otra pestaña.';
        document.getElementById('buscar').focus({preventScroll:true});
      });
      saved.append(cardLink(item,'Continuar viendo',mark.at),clear);
      saved.style.setProperty('--visto',(100*mark.at/item.seconds)+'%');
    }
    render();
    window.addEventListener('storage',event=>{
      if ((event.key === key || event.key === null) && !player.open) render();
    });
    let active, watched = 0;
    function setMoment(session,seconds){
      session.moment = seconds;
      updateLinks(session);
      timeChanged?.(session.item.card,seconds);
      stamp.textContent = time(seconds);
    }
    function seek(article,seconds){
      const session = active;
      if (!session?.ready || session.item.card !== article || !frame.contains(session.iframe)) return false;
      const yt = session.api;
      try {
        const id = yt.getVideoData?.()?.video_id;
        if ((id && id !== session.item.id) || typeof yt.seekTo !== 'function' || typeof yt.playVideo !== 'function') return false;
        // La API puede seguir devolviendo el segundo anterior al cambiar de
        // capítulo. Compartir de inmediato el punto elegido, incluso en pausa.
        resetActions(session);
        session.pending = {seconds,since:performance.now()};
        setMoment(session,seconds);
        yt.seekTo(seconds,true);
        yt.playVideo();
        return true;
      } catch { return false; } // El enlace nativo con start sigue disponible.
    }
    function tick(session,flush=false){
      if (session !== active || !session.ready) return;
      const yt = session.api;
      const id = session.item.id;
      let at,duration;
      try {
        const playingId = yt.getVideoData?.()?.video_id;
        if (playingId && playingId !== id) return;
        at = yt.getCurrentTime();
        duration = Math.min(yt.getDuration(),session.item.seconds);
      } catch { return; }
      if (!Number.isFinite(at) || at<0 || !Number.isFinite(duration) || duration<=0) return;
      const now = performance.now();
      // La posición final suele coincidir con la duración. Enlazar siempre
      // un segundo reproducible según el medio y el catálogo.
      const seconds = Math.min(Math.floor(at),Math.ceil(duration)-1);
      if (session.pending) {
        const jump = session.pending;
        const elapsed = (now-jump.since)/1000;
        if (elapsed < 5 && (at < jump.seconds || at >= jump.seconds+1+elapsed*2)) return;
        session.pending = null;
        // No contar como reproducción los segundos atravesados por el salto.
        session.lastAt = at;
        session.lastTime = now;
      }
      if (seconds !== session.moment || !stamp.textContent) setMoment(session,seconds);
      if (session.playing) {
        // Un salto de capítulo o de barra no equivale a tiempo reproducido.
        const elapsed = (now-session.lastTime)/1000;
        const delta = at-session.lastAt;
        if (delta>0 && delta<=elapsed*2.5+.35) watched += Math.min(delta,elapsed);
        if (watched>20 && seconds>20 && (flush || seconds!==session.written && now-session.storedAt>4000)) {
          if (seconds>=duration-10) forget(id);
          else {
            try { localStorage.setItem(key,JSON.stringify({id,at:seconds})); } catch {}
          }
          session.written = seconds;
          session.storedAt = now;
        }
      }
      session.lastTime = now;
      session.lastAt = at;
    }
    function state(session,value){
      if (session !== active) return;
      const states = window.YT.PlayerState;
      clearInterval(session.timer);
      tick(session,true);
      session.playing = value === states.PLAYING;
      if (session.playing) {
        next.replaceChildren();
        session.timer = setInterval(()=>tick(session),1000);
      } else if (value === states.ENDED) {
        forget(session.item.id);
        watched = 0;
        const suggestion = catalog.get(related[session.item.id]);
        if (suggestion) next.replaceChildren(cardLink(suggestion,'Seguí con',0));
      }
    }
    function detach(upcoming){
      if (!active) return;
      const prev = active;
      tick(prev,true);
      if (prev.item.card !== upcoming) watched = 0;
      active = null;
      clearInterval(prev.timer);
      try { prev.api?.destroy(); } catch {}
    }
    function resetActions(session){
      session.selection = {};
      direct.hidden = false;
      next.replaceChildren();
      status.textContent = '';
      manual.hidden = true;
    }
    function attach(iframe,article,start){
      const item = catalog.get(article.dataset.video);
      const session = active = {iframe,item,moment:start,storedAt:0,playing:false};
      resetActions(session);
      if (start) session.pending = {seconds:start,since:performance.now()};
      updateLinks(session);
      action.textContent = start ? 'Compartir desde' : 'Compartir video';
      stamp.textContent = start ? time(start) : '';
      window.adlYouTube().then(YT=>{
        if (session !== active || !frame.contains(iframe)) return;
        session.api = new YT.Player(iframe,{events:{
          onReady(event){
            if (session !== active || session.failed) return;
            session.api = event.target;
            session.ready = true;
            action.textContent = 'Compartir desde';
            state(session,event.target.getPlayerState());
          },
          onStateChange(event){ if (session.ready) state(session,event.data); },
          onError(){
            if (session !== active) return;
            session.failed = true;
            session.ready = session.playing = false;
            clearInterval(session.timer);
            // Acercar la salida al error y no mostrar dos veces la misma acción.
            direct.hidden = true;
            const link = element('a','text-link','Abrir en YouTube');
            link.href = direct.href;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            next.replaceChildren(element('span','','El video no se pudo reproducir acá.'),link);
          }
        }});
      }).catch(()=>{}); // El iframe nativo sigue siendo reproducible.
    }
    player.addEventListener('close',()=>{if(!player.open){detach();render();}});
    window.addEventListener('pagehide',()=>{if (active) tick(active,true);});
    document.addEventListener('visibilitychange',()=>{if (document.hidden && active) tick(active,true);});

    function shareURL(session){
      const at = Math.min(session.moment,session.item.seconds-1);
      const url = new URL('/',location.origin);
      url.searchParams.set('video',session.item.id);
      url.searchParams.set('t',String(at));
      url.hash = 'programas';
      return {url,at};
    }
    function updateLinks(session) {
      const {url,at} = shareURL(session);
      direct.href = session.item.card.querySelector('.watch').href + (at ? '&t='+at+'s' : '');
      wa.href = 'https://wa.me/?text=' + encodeURIComponent(session.item.title + ' · Área de Lucha' + (at ? ' · ' + time(at) : '') + ' ' + url.href);
    }
    share.addEventListener('click',async()=>{
      const session = active;
      if (!session) return;
      const selection = session.selection = {};
      const current = () => player.open && active === session && session.selection === selection;
      tick(session);
      const {url,at} = shareURL(session);
      status.textContent = '';
      manual.hidden = true;
      if (navigator.share) {
        try {
          await navigator.share({title:session.item.title + ' · Área de Lucha',url:url.href});
          return;
        } catch (err) { if (err?.name === 'AbortError' || !current()) return; }
      }
      try {
        await navigator.clipboard.writeText(url.href);
        if (current()) status.textContent = 'Enlace copiado · ' + time(at);
      } catch {
        if (!current()) return;
        manual.hidden = false;
        manual.value = url.href;
        status.textContent = 'Seleccioná Copiar para compartir el enlace.';
        manual.focus();
        manual.select();
      }
    });
    return {attach,detach,seek};
  };
})();

// No se envía información a terceros. El evento local solo incluye IDs del catálogo.
(() => {
  const group = document.querySelector('.origen-opciones');
  if (!group) return;
  const buttons = [...group.querySelectorAll('[data-ver]')];
  const links = [...document.querySelectorAll('.origen-lista [data-grupo]')];
  const known = new Set(links.map(a=>new URL(a.href).searchParams.get('v')));
  const modos = links.filter(a=>a.dataset.adlPaso==='momento').map(link=>({
    link, href:link.href, nombre:link.getAttribute('aria-label'),
    reloj:link.querySelector('time'), instante:link.querySelector('time').textContent,
    duracion:link.querySelector('time').dateTime
  }));
  const desdeCero = document.createElement('button');
  desdeCero.type = 'button';
  desdeCero.className = 'origen-inicio';
  desdeCero.textContent = 'Desde 0:00';
  desdeCero.setAttribute('aria-label','Desde 0:00 · ver los videos desde el inicio');
  desdeCero.setAttribute('aria-pressed','false');
  desdeCero.addEventListener('click',()=>{
    const inicio = desdeCero.getAttribute('aria-pressed')!=='true';
    desdeCero.setAttribute('aria-pressed',String(inicio));
    for (const {link,href,nombre,reloj,instante,duracion} of modos) {
      const url = new URL(href);
      if (inicio) url.searchParams.delete('t');
      link.href = url.href;
      link.dataset.adlPaso = inicio ? 'inicio' : 'momento';
      link.setAttribute('aria-label',inicio ? nombre.replace(/desde [\d:]+$/, 'desde el inicio') : nombre);
      reloj.textContent = inicio ? 'Total '+link.dataset.total : instante;
      if (inicio) reloj.removeAttribute('datetime');
      else reloj.dateTime = duracion;
    }
  });
  const titulo = group.closest('.originales').querySelector('.origen-titulo');
  if (modos.length) titulo.querySelector('span')?.replaceWith(desdeCero);
  for (const button of buttons) button.addEventListener('click',()=>{
    for (const other of buttons) other.setAttribute('aria-pressed', String(other===button));
    for (const link of links) link.hidden = button.dataset.ver!=='todos' && link.dataset.grupo!==button.dataset.ver;
    desdeCero.hidden = !modos.some(x=>!x.link.hidden);
  });
  group.hidden = false;
  document.addEventListener('click',e=>{
    const link = e.target.closest('.origen-lista a, #ig-viewer .ig-destino');
    if (!link || e.defaultPrevented) return;
    const url = new URL(link.href);
    const video = url.searchParams.get('v');
    if (url.hostname!=='www.youtube.com' || !known.has(video)) return;
    const origen = link.closest('#ig-viewer') ? 'reel' : 'portada';
    document.dispatchEvent(new CustomEvent('adl:youtube',{detail:{origen,video,accion:'ver'}}));
  });
})();
