(() => {
  'use strict';
  const bar = document.querySelector('.years');
  const head = document.querySelector('.header');
  const links = [...bar.querySelectorAll('a')];
  const steps = links.map(a => document.getElementById(a.hash.slice(1)));
  if (!steps.length || steps.some(el => !el)) return;

  // El navegador de un teléfono puede informar un ancho de escritorio.
  // Solo acotar el diseño ampliado cuando la pantalla también es grande.
  if (Math.min(screen.width, screen.height) >= 700 && (window.visualViewport?.scale ?? 1) > .8) {
    document.documentElement.classList.add('pantalla-amplia');
  }

  // Una misma preferencia de lectura para Judo y BJJ, sin registrar las páginas visitadas.
  const size = bar.querySelector('.tamano');
  const key = 'adl-texto-grande';
  function setSize(large) {
    document.body.classList.toggle('texto-grande',large);
    size.setAttribute('aria-pressed',String(large));
    size.title = large ? 'Volver al tamaño original' : 'Agrandar el texto';
  }
  if (size) {
    size.hidden=false;
    try { setSize(localStorage.getItem(key)==='1'); } catch {}
    size.addEventListener('click',()=>{
      // Conservar la parte del párrafo que se está leyendo, aun en un capítulo largo.
      const line=bar.getBoundingClientRect().bottom+16;
      const anchor=Array.from(document.querySelectorAll('.milestone h2,.body-copy p,.quiz h2,.quiz p,.dojo p'))
        .find(el=>el.getBoundingClientRect().bottom>line);
      const before=anchor?.getBoundingClientRect();
      const large=size.getAttribute('aria-pressed')!=='true';
      setSize(large);
      measure();
      if (before && before.top<innerHeight && before.height>0) {
        const after=anchor.getBoundingClientRect();
        const fraction=Math.max(0,(line-before.top)/before.height);
        const shift=after.top-before.top+(after.height-before.height)*fraction;
        if (shift) scrollBy({top:shift,behavior:'instant'});
      }
      try { if(large) localStorage.setItem(key,'1'); else localStorage.removeItem(key); } catch {}
    });
  }

  // Si los nombres de los seis años ya no caben, usar dos filas sin acortar los años.
  const dates=bar.querySelector('.wrap');
  const names=links.map(link=>link.querySelector('small'));
  function dateLayout() {
    const gap=parseFloat(getComputedStyle(dates).columnGap)||0;
    const title=dates.querySelector('strong');
    const space=dates.clientWidth-(size?.offsetWidth||0)-gap*links.length-(title?.offsetWidth||0);
    const widest=Math.max(...names.map(el=>el.offsetWidth));
    bar.classList.toggle('doble',space>0 && (widest+2)*links.length>space);
    const margin=getComputedStyle(bar).position==='sticky'?bar.offsetHeight:0;
    document.body.style.setProperty('--alto-fechas',margin+'px');
  }

  // Progreso propio de cada capítulo. Las posiciones sólo cambian con el diseño.
  let active = -1, pending = false, bounds = [], offset = 0, progress = -1;
  function measure() {
    dateLayout();
    offset = head.offsetHeight + (getComputedStyle(bar).position === 'sticky' ? bar.offsetHeight : 0);
    bounds = steps.map(el => {
      const box = el.getBoundingClientRect();
      return {top: box.top + scrollY, height: box.height};
    });
    schedule();
  }
  function update() {
    pending = false;
    const mark = scrollY + offset + Math.min(180, innerHeight * .2);
    const next = bounds.reduce((current, item, n) => item.top <= mark ? n : current, 0);
    if (next !== active) {
      active = next;
      progress = -1;
      links.forEach((link, i) => {
        if (i === next) link.setAttribute('aria-current', 'step');
        else link.removeAttribute('aria-current');
        link.classList.toggle('previo', i < next);
      });
    }
    const chapter = bounds[next];
    const value = Math.round(100 * Math.min(1, Math.max(0, (mark - chapter.top) / chapter.height)));
    if (progress !== value) {
      progress = value;
      bar.style.setProperty('--tramo', value / 100);
    }
  }
  function schedule() {
    if (!pending) { pending = true; requestAnimationFrame(update); }
  }
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', measure);
  addEventListener('pageshow', measure);
  if ('ResizeObserver' in window) {
    let frame;
    const observer = new ResizeObserver(()=>{
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(measure);
    });
    [head, bar, size, ...names, ...steps, document.querySelector('.cover')].filter(Boolean).forEach(el => observer.observe(el));
  }
  document.fonts?.ready.then(measure);
  measure();

  // Mantener Tab en orden normal. Las flechas recorren los años desde la barra
  // o desde una sección a la que se llegó mediante un enlace.
  document.querySelector('.chronicle article').addEventListener('keydown', event => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const year = links.indexOf(event.target);
    const chapter = steps.indexOf(event.target);
    const start = Math.max(year, chapter);
    if (start < 0) return;
    const destinations = {ArrowLeft: start - 1, ArrowRight: start + 1};
    if (year >= 0) { destinations.Home = 0; destinations.End = steps.length - 1; }
    const n = destinations[event.key];
    if (!Number.isInteger(n) || !steps[n]) return;
    event.preventDefault();
    // Mantener el foco aun al pulsar dos flechas seguidas. No esperar a que
    // termine un desplazamiento largo ni crear una entrada por cada año.
    const target = year >= 0 && getComputedStyle(bar).position === 'sticky' ? links[n] : steps[n];
    target.focus({preventScroll:true});
    steps[n].scrollIntoView({block:'start', behavior:'instant'});
    try { history.replaceState(history.state, '', links[n].hash); } catch {}
  });

  // Compartir el capítulo sin reenviar parámetros de entrada ni el historial.
  const base = document.querySelector('link[rel="canonical"]').href;
  let shareVersion = 0;
  window.addEventListener('pagehide', () => { shareVersion++; });
  steps.forEach((step, i) => {
    const url = base + links[i].hash;
    const title = step.querySelector('h2').textContent + ' | Área de Lucha';
    const native = typeof navigator.share === 'function';
    const area = document.createElement('div');
    area.className = 'compartir-historia';
    const action = native ? 'Compartir' : 'Copiar enlace';
    area.innerHTML = '<button type="button"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 11 6-4m-6 6 6 4"/></svg><span></span></button><span role="status"></span>';
    const button = area.querySelector('button');
    const label = button.querySelector('span');
    const feedback = area.querySelector('[role="status"]');
    label.textContent = action;
    button.setAttribute('aria-label', action + ' · ' + links[i].getAttribute('aria-label'));
    step.querySelector('.body-copy').append(area);
    let timer;
    button.addEventListener('click', async () => {
      const version = ++shareVersion;
      const hash = location.hash;
      const focused = document.activeElement;
      // El permiso puede resolverse después de navegar a otro año.
      const current = () => version === shareVersion && hash === location.hash &&
        (document.activeElement === focused || document.activeElement === button);
      clearTimeout(timer);
      feedback.textContent = '';
      area.querySelector('input')?.remove();
      if (native) {
        try {
          await navigator.share({title,url});
          return;
        } catch (error) {
          if (error?.name === 'AbortError' || !current()) return;
        }
      }
      try {
        await navigator.clipboard.writeText(url);
        if (!current()) return;
        feedback.textContent = 'Enlace copiado';
        timer = setTimeout(() => { feedback.textContent = ''; }, 2800);
      } catch (error) {
        if (error?.name === 'AbortError' || !current()) return;
        const field = document.createElement('input');
        field.readOnly = true;
        field.value = url;
        field.setAttribute('aria-label', 'Enlace al capítulo');
        area.append(field);
        field.focus();
        field.select();
        feedback.textContent = 'Copiá el enlace seleccionado';
      }
    });
  });

  const quiz = document.querySelector('.quiz');
  const choices = [...quiz.querySelectorAll('button')];
  const result = quiz.querySelector('[role=status]');
  const answer = quiz.querySelector('.answer').textContent;
  choices.forEach(button => button.addEventListener('click', () => {
    choices.forEach(b => b.setAttribute('aria-pressed', String(button === b)));
    const ok = button.hasAttribute('data-correct');
    result.textContent = ok ? '¡Acertaste! ' + answer : 'Esa no era. Podés probar de nuevo.';
    quiz.querySelector('.pista').hidden = ok;
  }));
  quiz.hidden = false;
  measure();
})();
