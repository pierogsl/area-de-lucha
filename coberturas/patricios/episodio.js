(() => {
  'use strict';
  const stage = document.getElementById('video');
  // El iframe de la plantilla sigue inerte hasta conocer el segundo de inicio.
  // La segunda rama cubre una página anterior que aún esté en caché.
  const frame = stage.querySelector('template')?.content.querySelector('iframe') || stage.querySelector('iframe');
  const embed = frame.src;
  const chapters = [...document.querySelectorAll('a[data-segundo]')];
  const outside = document.getElementById('fuera');
  const from = document.getElementById('desde');
  const copy = document.getElementById('compartir');
  const manual = document.getElementById('manual');
  const notice = document.getElementById('aviso');
  const canon = document.querySelector('link[rel="canonical"]').href;
  const full = outside.href;
  const id = new URL(full).searchParams.get('v');
  const duration = document.querySelector('.tiempo time').textContent.split(':')
    .reduce((n, part) => n * 60 + Number(part), 0);
  function clock(t) {
    const mm = Math.floor(t / 60) % 60, ss = String(t % 60).padStart(2,'0');
    return (t >= 3600 ? Math.floor(t / 3600) + ':' + String(mm).padStart(2,'0') : mm) + ':' + ss;
  }
  const selectedURL = seconds => seconds ? canon + '?t=' + seconds : canon;
  let mark = 0;
  let attempt = 0;

  function select(seconds, pressed = false) {
    mark = seconds;
    attempt++;
    manual.hidden = true;
    notice.textContent = '';
    const chapter = chapters.filter(a => Number(a.dataset.segundo) <= seconds).pop();
    for (const a of chapters) {
      if (a === chapter) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
    from.textContent = clock(seconds);
    outside.href = seconds ? full + '&t=' + seconds + 's' : full;
    outside.dataset.accion = seconds ? 'capitulo' : 'ver';
    copy.setAttribute('aria-label', 'Copiar enlace desde ' + from.textContent);
    const player = new URL(embed);
    if (seconds) player.searchParams.set('start', String(seconds));
    if (pressed) player.searchParams.set('autoplay','1');

    // El recambio conserva una sola entrada de historial al navegar por capítulos.
    const replacement = frame.cloneNode(false);
    replacement.src = player.href;
    stage.replaceChildren(replacement);
    if (pressed) {
      try { history.replaceState(history.state,'',seconds ? '?t=' + seconds : location.pathname); } catch {}
      const rect = stage.getBoundingClientRect();
      stage.focus({preventScroll:true});
      if (rect.top < 0 || rect.bottom > innerHeight) stage.scrollIntoView({block:'start'});
    }
  }

  const initial = new URLSearchParams(location.search).get('t');
  const start = /^[1-9]\d{0,4}$/.test(initial) && Number(initial) < duration ? Number(initial) : 0;
  if (start || !frame.isConnected) select(start);

  for (const a of chapters) {
    a.addEventListener('click',event => {
      // Sin JavaScript o usando un modificador, se mantiene el destino de YouTube.
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      select(Number(a.dataset.segundo),true);
    });
  }

  copy.hidden = false;
  copy.addEventListener('click',async () => {
    const version = ++attempt;
    const url = selectedURL(mark);
    manual.hidden = true;
    notice.textContent = '';
    try {
      await navigator.clipboard.writeText(url);
      if (version === attempt) notice.textContent = 'Enlace copiado desde ' + from.textContent + '.';
    } catch {
      if (version !== attempt) return;
      notice.textContent = 'Copiá el enlace seleccionado.';
      manual.value = url;
      manual.hidden = false;
      manual.select();
    }
  });

  // Solo salidas explícitas a YouTube. No implica una reproducción o suscripción.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-accion]');
    if (event.defaultPrevented || !link || link.hostname !== 'www.youtube.com') return;
    document.dispatchEvent(new CustomEvent('adl:youtube', {
      detail:{origen:'episodio',video:id,accion:link.dataset.accion}
    }));
  });
})();
