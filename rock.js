(() => {
  'use strict';
  const tracks = [
    {"id":"oPuD8otUMjg","title":"Sucio y desprolijo","artist":"Divididos","duration":"4:23","version":"Teatro Flores, 2015"},
    {"id":"-7A84sr-olY","title":"El final es en donde partí","artist":"La Renga con Alejandro Sokol","duration":"4:50","version":"River, 2004"},
    {"id":"e5egGC28OcY","title":"Antes y después","artist":"Ciro y Los Persas","duration":"5:50","version":"Ferro, 2014"},
    {"id":"dCRUcCFSgfQ","title":"Juntos a la par","artist":"Pappo","duration":"3:00","version":"CM Vivo"},
    {"id":"CyPyRXyVIG4","title":"Un poco de amor francés","artist":"Indio Solari","duration":"3:31","version":"La Plata, 2008"},
    {"id":"P47JdRv04LU","title":"El 38","artist":"Divididos","duration":"3:37","version":"Teatro Flores, 2015"},
    {"id":"78H_YPqNuCo","title":"Seguir viviendo sin tu amor","artist":"Spinetta con Cerati, Páez y Bosio","duration":"7:56","version":"1992"},
    {"id":"9Hkkkqc71R0","title":"El revelde","artist":"La Renga","duration":"4:06","version":"River, 2004"},
    {"id":"tVvTDVswTxQ","title":"Ji ji ji","artist":"Indio Solari","duration":"5:41","version":"La Plata, 2008"},
    {"id":"Q3VeFdDBjUg","title":"Spaghetti del rock","artist":"Divididos","duration":"3:26","version":"Teatro Coliseo, 2016"},
    {"id":"PscqlWFhXyc","title":"Tan solo","artist":"Ciro y Los Persas","duration":"7:16","version":"Ferro, 2014"},
    {"id":"FD_6yuOW0io","title":"¿Qué ves?","artist":"Divididos","duration":"5:47","version":"Teatro Flores, 2015"},
    {"id":"icr2mwMGz8M","title":"Ruta 66","artist":"Pappo","duration":"3:20","version":"En vivo"},
    {"id":"4RRpAZkqv38","title":"Sucio y desprolijo","artist":"Divididos con Tano Marciello y Alambre González","duration":"5:53","version":"Argentinos Juniors, 2024"}
  ];
  const toggle = document.getElementById('rock-toggle');
  const panel = document.getElementById('rock');
  if (!toggle || !panel) return;

  const icon = id => '<svg class="ico" aria-hidden="true"><use href="#' + id + '"/></svg>';
  const skip = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M5 4v16l12-8z"/><path d="M19 5v14"/></svg>';
  panel.innerHTML = `
    <div class="rock-head">
      <h2 id="rock-name">Rock nacional</h2>
      <button type="button" class="rock-list" aria-expanded="false" aria-controls="rock-queue">
        <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18M3 12h11M3 19h9M18 11l4 4-4 4"/></svg>
        Lista · ${tracks.length}
      </button>
      <button type="button" class="rock-close" aria-label="Cerrar y detener la música">${icon('close')}</button>
    </div>
    <div class="rock-screen"></div>
    <div class="rock-info">
      <div class="rock-song" aria-live="polite" aria-atomic="true">
        <strong></strong><span></span>
        <a target="_blank" rel="noopener noreferrer">Abrir en YouTube ${icon('out')}</a>
      </div>
      <div class="rock-skip">
        <button class="rock-prev" type="button" aria-label="Tema anterior">${skip}</button>
        <button class="rock-next" type="button" aria-label="Tema siguiente">${skip}</button>
      </div>
    </div>
    <p class="rock-status" role="status" hidden></p>
    <ol id="rock-queue" aria-label="Temas de rock nacional" hidden></ol>`;

  const find = sel => panel.querySelector(sel);
  const screen = find('.rock-screen');
  const queue = find('#rock-queue');
  const list = find('.rock-list');
  const status = find('.rock-status');
  const song = find('.rock-song');
  const direct = find('.rock-song a');
  const entry = 'adl-rock-v1';
  let index = 0, from = 0, api, player, ready = false, pending = false;
  try {
    const saved = JSON.parse(sessionStorage.getItem(entry));
    const idx = tracks.findIndex(t => t.id === saved?.id);
    if (idx >= 0) {
      index = idx;
      if (Number.isFinite(saved.time) && saved.time > 0) from = Math.floor(saved.time);
    }
  } catch { /* El reproductor también funciona sin almacenamiento. */ }

  const rows = tracks.map((track, i) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.innerHTML = '<span class="rock-number">' + String(i+1).padStart(2,'0') +
      '</span><span><strong></strong><small></small></span><span class="rock-time">' + track.duration + '</span>';
    btn.querySelector('strong').textContent = track.title;
    btn.querySelector('small').textContent = artist(track);
    btn.addEventListener('click', () => {
      showList(false);
      list.focus({preventScroll:true});
      select(i);
    });
    li.append(btn);
    queue.append(li);
    return btn;
  });
  function artist(t) { return t.artist + (t.version ? ' · ' + t.version : ''); }
  function notify(text = '') {
    status.textContent = text;
    status.hidden = !text;
  }
  function label() {
    const track = tracks[index];
    find('.rock-song strong').textContent = track.title;
    find('.rock-song span').textContent = artist(track);
    direct.href = 'https://www.youtube.com/watch?v=' + track.id;
    rows.forEach((row, i) => i === index ? row.setAttribute('aria-current','true') : row.removeAttribute('aria-current'));
    const frame = screen.querySelector('iframe');
    if (frame) frame.title = track.title + ' · ' + artist(track) + ' en YouTube';
    if (!queue.hidden) centerRow();
  }
  function centerRow() {
    const row = rows[index];
    queue.scrollTop = row.offsetTop - (queue.clientHeight - row.offsetHeight) / 2;
  }
  function showList(open) {
    queue.hidden = !open;
    list.setAttribute('aria-expanded', String(open));
    if (open) centerRow();
  }
  function save() {
    try {
      if (ready && player && !pending) {
        const t = player.getCurrentTime(), total = player.getDuration();
        if (Number.isFinite(t)) from = t > 0 && t < total - 2 ? Math.floor(t) : 0;
      }
      sessionStorage.setItem(entry, JSON.stringify({id:tracks[index].id, time:from}));
    } catch { /* No depender de cookies ni de permisos de almacenamiento. */ }
  }

  // Se solicita la API al abrir. Si falla el script, se conservan el iframe y los controles manuales.
  function youtube() {
    if (window.YT?.Player) return Promise.resolve(window.YT);
    if (!api) api = new Promise((resolve, reject) => {
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { resolve(window.YT); previous?.(); };
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.referrerPolicy = 'strict-origin-when-cross-origin';
      script.onerror = reject;
      document.head.append(script);
    });
    return api;
  }
  function clearPlayer() {
    const current = player;
    player = null;
    ready = pending = false;
    panel.classList.remove('is-playing');
    toggle.classList.remove('is-playing');
    if (current?.destroy) current.destroy();
    screen.replaceChildren();
  }
  function failed() {
    pending = false;
    notify('No se pudo reproducir este tema acá. Abrilo en YouTube o pasá al siguiente.');
  }
  function mount(autoplay) {
    clearPlayer();
    notify();
    const frame = document.createElement('iframe');
    const url = new URL('https://www.youtube-nocookie.com/embed/' + tracks[index].id);
    url.search = new URLSearchParams({
      autoplay:autoplay ? '1' : '0', playsinline:'1', rel:'0', controls:'1', enablejsapi:'1', origin:location.origin
    });
    if (from) url.searchParams.set('start',String(from));
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.title = tracks[index].title + ' · ' + artist(tracks[index]) + ' en YouTube';
    frame.src = url.href;
    screen.replaceChildren(frame);
    youtube().then(YT => {
      if (!screen.contains(frame)) return;
      player = new YT.Player(frame, {events:{
        onReady() { if (screen.contains(frame)) ready = true; },
        onStateChange(e) {
          if (!screen.contains(frame)) return;
          const playing = e.data === YT.PlayerState.PLAYING;
          toggle.classList.toggle('is-playing', playing);
          panel.classList.toggle('is-playing', playing);
          if (playing) { pending = false; notify(); }
          if (e.data === YT.PlayerState.ENDED && !pending && index < tracks.length - 1 && !document.hidden) select(index + 1);
        },
        onAutoplayBlocked() {
          if (screen.contains(frame)) notify('Tocá el botón de reproducción de YouTube para escuchar.');
        },
        onError() { if (screen.contains(frame)) failed(); }
      }});
    }).catch(() => {
      if (screen.contains(frame)) notify('Usá las flechas para pasar de tema.');
    });
  }
  function select(i) {
    index = (i + tracks.length) % tracks.length;
    from = 0;
    label();
    notify();
    toggle.classList.remove('is-playing');
    panel.classList.remove('is-playing');
    if (ready && player?.loadVideoById) {
      pending = true;
      player.loadVideoById(tracks[index].id);
    } else mount(true);
  }
  function gap() {
    document.documentElement.style.setProperty('--rock-gap', panel.hidden ? '0px' : panel.offsetHeight + 20 + 'px');
  }
  function open(autoplay) {
    panel.hidden = false;
    toggle.setAttribute('aria-expanded','true');
    toggle.setAttribute('aria-label','Cerrar y detener el rock nacional');
    label();
    gap();
    if (autoplay) panel.focus({preventScroll:true});
    mount(autoplay);
  }
  function close(restore = false) {
    if (panel.hidden) return;
    save();
    clearPlayer();
    panel.hidden = true;
    showList(false);
    gap();
    toggle.setAttribute('aria-expanded','false');
    toggle.setAttribute('aria-label','Escuchar rock nacional');
    if (restore) toggle.focus({preventScroll:true});
  }
  toggle.addEventListener('click', () => panel.hidden ? open(true) : close());
  find('.rock-close').addEventListener('click', () => close(true));
  find('.rock-prev').addEventListener('click', () => select(index-1));
  find('.rock-next').addEventListener('click', () => select(index+1));
  list.addEventListener('click', () => showList(queue.hidden));
  document.addEventListener('keydown', e => {
    if (panel.hidden || e.key !== 'Escape' || document.fullscreenElement) return;
    if (!queue.hidden) { showList(false); list.focus({preventScroll:true}); }
    else close(true);
  });
  let start;
  song.addEventListener('touchstart', e => {
    start = e.touches.length === 1 && !e.target.closest('a') ? e.touches[0] : null;
  }, {passive:true});
  song.addEventListener('touchend', e => {
    if (!start || e.touches.length) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 44 && Math.abs(dx) > 2 * Math.abs(dy)) select(index + (dx < 0 ? 1 : -1));
    start = null;
  }, {passive:true});
  song.addEventListener('touchcancel', () => {start = null;}, {passive:true});
  if ('ResizeObserver' in window) new ResizeObserver(gap).observe(panel);
  else window.addEventListener('resize',gap);

  // Un único audio cuando se abre un programa, una cobertura o un Short.
  document.addEventListener('click', e => {
    if (!panel.hidden && e.target.closest('a.watch, a.chapter-hit, a.short-link, .rock-song a, .ig-ver, .ig-autor, .ig-mas a')) close();
  }, true);
  document.getElementById('player')?.addEventListener('beforetoggle',e => {
    if (e.newState === 'open') close();
  });
  window.addEventListener('pagehide', () => close());
  toggle.hidden = false;
  function openLink() {
    if (location.hash !== '#rock' || !panel.hidden) return;
    index = from = 0;
    open(false);
  }
  window.addEventListener('hashchange',openLink);
  openLink();
})();
