(async () => {
  'use strict';
  // El reproductor se prepara cuando la apertura ya dejó libre la portada.
  if (document.documentElement.classList.contains('con-intro')) {
    await new Promise(done => window.addEventListener('adl-portada',done,{once:true}));
  }
  const catalog = [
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
    {"id":"4RRpAZkqv38","title":"Sucio y desprolijo","artist":"Divididos con Tano Marciello y Alambre González","duration":"5:53","version":"Argentinos Juniors, 2024"},
    {"id":"-XIeMp4zQC4","title":"De música ligera","artist":"Soda Stereo","duration":"4:24","version":"Gira Me Verás Volver"},
    {"id":"PgEYmNmMFEQ","title":"El amor después del amor","artist":"Fito Páez","duration":"6:06","version":"20 años, en vivo"},
    {"id":"eXkA1Cjr7cU","title":"Irresponsables","artist":"Babasónicos","duration":"2:40","version":"Desde Adentro, en vivo"},
    {"id":"hMmfSzcZTFA","title":"Un millón de años luz","artist":"Gustavo Cerati","duration":"5:27","version":"11 Episodios Sinfónicos"},
    {"id":"Mm3IgrVsu24","title":"Demoliendo hoteles","artist":"Charly García","duration":"2:08","version":"Videoclip, 1985"},
    {"id":"Nh26cDCPlKo","title":"Matador","artist":"Los Fabulosos Cadillacs","duration":"4:53","version":"Theater at Madison Square Garden"},
    {"id":"UoCwS_WMfEk","title":"Nada salvaje","artist":"Eruca Sativa","duration":"5:01","version":"En vivo, edición 2018"},
    {"id":"--kCD9UyhuE","title":"Por mil noches","artist":"Airbag","duration":"7:50","version":"Vélez, 2023"}
  ];
  // Estaciones meteorológicas argentinas. Cada recorrido conserva las 22 grabaciones.
  // Se fija al entrar para que el cambio de estación no corte el tema en curso.
  const month = Number(new Intl.DateTimeFormat('en-US',{month:'numeric',timeZone:'America/Argentina/Buenos_Aires'}).format(new Date()));
  const season = Math.floor(month % 12 / 3);
  const seasonName = ['Verano','Otoño','Invierno','Primavera'][season];
  const mixes = [
    [0,1,2,14,19,6,9,16,3,20,5,7,15,4,10,18,17,12,21,11,8,13],
    [15,6,0,17,10,9,3,21,12,4,14,5,20,2,18,1,16,7,11,19,13,8],
    [20,1,5,21,4,12,16,0,18,19,3,13,8,6,2,11,14,7,9,10,17,15],
    [14,2,19,0,16,10,15,7,9,17,3,11,21,6,1,20,5,18,12,4,13,8],
  ];
  const tracks = mixes[season].map(i=>catalog[i]);
  const toggle = document.getElementById('rock-toggle');
  const panel = document.getElementById('rock');
  if (!toggle || !panel) return;

  const icon = id => '<svg class="ico" aria-hidden="true"><use href="#' + id + '"/></svg>';
  const skip = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M5 4v16l12-8z"/><path d="M19 5v14"/></svg>';
  const speaker = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path class="waves" d="M16 9q3 3 0 6m3-9q6 6 0 12"/><path class="cross" d="m16 10 5 5m-5 0 5-5"/></svg>';
  panel.innerHTML = `
    <ol id="rock-queue" aria-label="Temas de rock nacional" hidden></ol>
    <p class="rock-status" role="status" hidden></p>
    <div class="rock-deck">
      <div class="rock-screen"></div>
      <div class="rock-dial">
        <button type="button" class="rock-list" aria-expanded="false" aria-controls="rock-queue" aria-label="Lista de temas de rock nacional" title="Lista de temas">
          <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18M3 12h10M3 19h10M18 11l4 4-4 4"/></svg>
          <span>${seasonName}</span>
        </button>
        <button type="button" class="rock-minimize" aria-label="Minimizar el video" title="Minimizar el video">
          <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15h14"/></svg>
          <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5"/></svg>
        </button>
        <button type="button" class="rock-move" aria-label="Mover el reproductor a la otra esquina" title="Mover a la otra esquina">
          <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15v5h5m6-16h5v5M4 20 20 4"/></svg>
        </button>
        <button type="button" class="rock-close" aria-label="Cerrar y detener la música" title="Cerrar y detener la música">${icon('close')}</button>
        <div class="rock-song" aria-live="polite" aria-atomic="true">
          <a target="_blank" rel="noopener noreferrer" title="Abrir en YouTube"><strong></strong>${icon('out')}</a>
          <span></span>
        </div>
        <div class="rock-skip">
          <button class="rock-prev" type="button" aria-label="Tema anterior" title="Tema anterior">${skip}</button>
          <button class="rock-play" type="button">
            ${icon('play')}<svg class="ico pause" aria-hidden="true" viewBox="0 0 24 24"><path stroke-width="5" d="M7 5v14M17 5v14"/></svg>
            <span><b></b><small></small></span>
          </button>
          <button class="rock-next" type="button" aria-label="Tema siguiente" title="Tema siguiente">${skip}</button>
        </div>
        <div class="rock-volume">
          <button class="rock-mute" type="button">${speaker}</button>
          <input type="range" min="0" max="100" step="1" aria-label="Volumen de la música">
          <span aria-hidden="true"></span>
          <small hidden>Volumen del dispositivo</small>
        </div>
      </div>
    </div>`;

  const find = sel => panel.querySelector(sel);
  const screen = find('.rock-screen');
  const queue = find('#rock-queue');
  const list = find('.rock-list');
  const playlistTitle = seasonName + ' · ' + tracks.length + ' temas de rock nacional';
  button(list,'Lista de ' + playlistTitle);
  queue.setAttribute('aria-label',playlistTitle);
  const status = find('.rock-status');
  const song = find('.rock-song');
  const direct = find('.rock-song a');
  const play = find('.rock-play');
  const mute = find('.rock-mute');
  const slider = find('.rock-volume input');
  const level = find('.rock-volume span');
  const sizeButton = find('.rock-minimize');
  const moveButton = find('.rock-move');
  const entry = 'adl-rock-v1';
  const initial = 20;
  // Algunos teléfonos solo admiten variar el nivel con las teclas físicas.
  const probe = document.createElement('audio');
  try { probe.volume = 0.2; } catch { /* La salida pertenece al dispositivo. */ }
  const deviceVolume = Math.abs(probe.volume - 0.2) > 0.01;
  slider.hidden = level.hidden = deviceVolume;
  find('.rock-volume small').hidden = !deviceVolume;
  let index = 0, from = 0, volume = initial, muted = false, mode = 'off';
  let waitingForRock = true, docked = false, opposite = false;
  let preference = '', resumeOnReturn = false, afterDialog = false;
  let player, ready = false, changing = false, automatic = false;
  // Solo el inicio de la visita puede pedir un segundo intento con un toque.
  let retryOnTap = false;
  let timer, pauseTimer, poll, lastChange = 0, playing = false;

  function restore() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(entry));
      preference = saved?.mode || '';
      muted = saved?.muted === true;
      if (Number.isInteger(saved?.volume) && saved.volume > 0 && saved.volume <= 100) volume = saved.volume;
      opposite = saved?.opposite === true;
      docked = saved?.docked === true;
      const idx = tracks.findIndex(t => t.id === saved?.id);
      if (idx < 0) return;
      index = idx;
      from = Number.isFinite(saved.time) && saved.time > 0 ? Math.floor(saved.time) : 0;
    } catch { /* Se puede escuchar sin almacenamiento de sesión. */ }
  }

  const rows = tracks.map((track, i) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.innerHTML = '<span class="rock-number" aria-hidden="true">' + String(i+1).padStart(2,'0') +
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
    direct.setAttribute('aria-label', 'Abrir ' + track.title + ' en YouTube');
    find('.rock-song strong').textContent = track.title;
    find('.rock-song > span').textContent = track.artist;
    song.title = artist(track);
    direct.href = 'https://www.youtube.com/watch?v=' + track.id;
    find('.rock-play small').textContent = track.title;
    rows.forEach((row, i) => i === index ? row.setAttribute('aria-current','true') : row.removeAttribute('aria-current'));
    const frame = screen.querySelector('iframe');
    if (frame) frame.title = track.title + ' · ' + artist(track) + ' en YouTube';
    if (!queue.hidden && !queue.contains(document.activeElement)) centerRow();
  }
  function centerRow(row = rows[index]) {
    queue.scrollTop = row.offsetTop - (queue.clientHeight - row.offsetHeight) / 2;
  }
  function showList(open, keyboard = false) {
    queue.hidden = !open;
    list.setAttribute('aria-expanded', String(open));
    if (open) {
      centerRow();
      if (keyboard) rows[index].focus({preventScroll:true});
    }
    gap();
  }
  function save() {
    if (waitingForRock) return;
    try {
      if (ready && !changing && player.getDuration() > 0) {
        const t = player.getCurrentTime();
        if (Number.isFinite(t) && (t > 0 || playing)) from = t < player.getDuration()-2 ? Math.floor(t) : 0;
      }
      sessionStorage.setItem(entry, JSON.stringify({id:tracks[index].id, time:from, mode, volume, muted, docked, opposite}));
    } catch { /* No depender del almacenamiento. */ }
  }
  function button(btn, name) {
    btn.setAttribute('aria-label', name);
    btn.title = name;
  }
  function volumeUI() {
    const value = muted ? 0 : volume;
    slider.title = 'Volumen · ' + value + ' %';
    slider.value = String(value);
    slider.setAttribute('aria-valuetext', value + ' %');
    slider.style.setProperty('--level',value+'%');
    level.textContent = value+'%';
    mute.classList.toggle('silent',muted);
    button(mute,muted ? 'Activar sonido' : 'Silenciar música');
  }
  function applyVolume() {
    if (!ready) return;
    lastChange = performance.now();
    if (!deviceVolume) player.setVolume(volume);
    if (muted) player.mute();
    else player.unMute();
  }
  function setVolume(value) {
    muted = value === 0;
    if (!muted) volume = value;
    volumeUI();
    applyVolume();
    save();
  }
  // YouTube no emite un evento de volumen. Reflejar los cambios de sus controles nativos.
  function syncVolume() {
    if (!ready || !playing || document.hidden || performance.now()-lastChange < 1200) return;
    const value = deviceVolume ? volume : Math.round(player.getVolume());
    if (!(value >= 0 && value <= 100)) return;
    const silent = player.isMuted() || value === 0;
    if ((value === volume || value === 0) && silent === muted) return;
    if (value) volume = value;
    muted = silent;
    volumeUI();
    save();
  }
  const small = matchMedia('(max-width: 895px), (max-width: 1366px) and (max-aspect-ratio: 2/3)');
  small.addEventListener('change',paint);
  function gap() {
    document.documentElement.style.setProperty('--rock-gap', panel.hidden ? '0px' : panel.offsetHeight + 24 + 'px');
  }
  function paint() {
    const active = mode === 'on';
    panel.classList.toggle('compact', !active && !panel.classList.contains('manual'));
    panel.classList.toggle('active', active);
    panel.classList.toggle('sounding', playing);
    // Al pausar o si el navegador bloquea el sonido, el botón superior permite reanudar.
    // El video de YouTube permanece visible siempre que se reproduce.
    panel.hidden = mode === 'off' ||
      ((small.matches || mode === 'blocked') && panel.classList.contains('compact'));
    // El bloqueo quita el panel sin desplazar la portada ni el filtro que se tocó.
    const mini = docked && (active || mode === 'blocked') && !panel.classList.contains('manual');
    panel.classList.toggle('mini',mini);
    panel.classList.toggle('opposite',mini && opposite);
    const current = tracks[index];
    button(sizeButton,mini ? 'Ampliar y ajustar volumen · ' + current.title + ' · ' + current.artist : 'Minimizar el video sin pausar');
    toggle.classList.toggle('is-playing', playing);
    toggle.classList.toggle('needs-tap', mode === 'blocked' && panel.hidden);
    toggle.classList.toggle('can-pause', active);
    toggle.setAttribute('aria-expanded', String(!panel.hidden));
    button(toggle, active ? 'Pausar rock nacional' : retryOnTap ? 'Escuchar rock nacional al tocar la página' :
      mode === 'paused' ? 'Reanudar rock nacional' : 'Escuchar rock nacional');
    button(play, active ? 'Pausar música' : 'Reproducir música');
    find('.rock-play b').textContent = mode === 'blocked' ? 'Activar rock' : 'Reanudar';
    gap();
  }

  function dispose() {
    clearTimeout(timer);
    clearTimeout(pauseTimer);
    clearInterval(poll);
    const old = player;
    player = null;
    ready = changing = playing = false;
    screen.replaceChildren();
    try { old?.destroy?.(); } catch { /* El marco ya se retiró. */ }
  }
  function pause(remove = false) {
    retryOnTap = false;
    const focused = panel.contains(document.activeElement) && document.activeElement;
    clearTimeout(timer);
    clearTimeout(pauseTimer);
    mode = 'paused';
    save();
    playing = false;
    if (remove || !ready || changing) dispose();
    else player.pauseVideo();
    showList(false);
    panel.classList.remove('manual');
    notify();
    paint();
    if (focused && !focused.getClientRects().length && !document.querySelector('dialog[open]'))
      (panel.hidden ? toggle : play).focus({preventScroll:true});
  }
  function close(restoreFocus = false) {
    retryOnTap = false;
    resumeOnReturn = false;
    afterDialog = false;
    mode = 'off';
    save();
    dispose();
    panel.hidden = true;
    panel.classList.remove('manual');
    showList(false);
    paint();
    if (restoreFocus) toggle.focus({preventScroll:true});
  }
  function blocked(byBrowser = false) {
    if (mode !== 'on' || playing) return;
    clearTimeout(timer);
    mode = 'blocked';
    retryOnTap = byBrowser && automatic && retryOnTap && ready && !muted;
    if (automatic) {
      // Dejarlo en pausa para que playVideo pueda ejecutarse dentro del toque.
      // En el segundo rechazo retirar el video y dejar solo el mando Rock.
      if (retryOnTap) player.pauseVideo();
      else dispose();
    } else {
      panel.classList.add('manual');
      notify('Tocá ▶ en el video de YouTube.');
    }
    save();
    paint();
  }
  function failed() {
    if (panel.hidden) return;
    retryOnTap = false;
    save();
    dispose();
    if (automatic) {
      // Una falla de red en el inicio nunca debe cubrir el contenido.
      // El botón del encabezado sigue disponible para reintentar.
      mode = 'blocked';
      panel.classList.remove('manual');
      notify();
      paint();
      save();
      return;
    }
    mode = 'paused';
    panel.classList.add('manual');
    notify('Falló la carga. Reintentá o tocá el título para abrir YouTube.');
    paint();
    save();
  }
  function visible() {
    if (document.hidden || panel.hidden || document.querySelector('dialog[open]')) return false;
    const b = screen.getBoundingClientRect();
    const width = Math.min(b.right,innerWidth) - Math.max(b.left,0);
    const height = Math.min(b.bottom,innerHeight) - Math.max(b.top,document.querySelector('.header').offsetHeight);
    return b.width >= 200 && b.height >= 200 && width * height > b.width * b.height / 2;
  }
  function run() {
    if (mode !== 'on') return;
    if (!visible() || (automatic && document.querySelector('#menu.open'))) {
      blocked();
      return;
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!playing && mode === 'on') {
        if (!automatic) player.pauseVideo();
        blocked(true);
      }
    }, 9000);
    // Nunca pedir autoplay en la URL. Primero se aplica el volumen elegido.
    applyVolume();
    if (changing) player.loadVideoById(tracks[index].id,from);
    else player.playVideo();
  }
  function stateChange(state) {
    const states = window.YT.PlayerState;
    clearTimeout(pauseTimer);
    if (state === states.PLAYING) {
      if ((mode !== 'on' && !panel.classList.contains('manual')) || document.querySelector('dialog[open]')) {
        player.pauseVideo();
        return;
      }
      clearTimeout(timer);
      retryOnTap = automatic = changing = false;
      playing = true;
      mode = 'on';
      panel.classList.remove('manual');
      notify();
      paint();
      save();
    } else if (state === states.PAUSED && playing) {
      // Dejar que YouTube termine un salto dentro del tema antes de compactar.
      pauseTimer = setTimeout(() => {
        if (ready && playing && player.getPlayerState() === states.PAUSED) pause();
      }, 450);
    } else if (state === states.ENDED && playing && !changing) {
      from = 0;
      if (mode === 'on' && visible()) select(index+1,true);
      else pause(true);
    }
  }
  function mount() {
    dispose();
    const frame = document.createElement('iframe');
    const url = new URL('https://www.youtube-nocookie.com/embed/' + tracks[index].id);
    url.search = new URLSearchParams({
      autoplay:'0', playsinline:'1', rel:'0', controls:'1', enablejsapi:'1', origin:location.origin
    });
    if (from) url.searchParams.set('start',String(from));
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.title = tracks[index].title + ' · ' + artist(tracks[index]) + ' en YouTube';
    frame.src = url.href;
    screen.replaceChildren(frame);
    timer = setTimeout(failed, 14000);
    window.adlYouTube().then(YT => {
      if (!screen.contains(frame)) return;
      player = new YT.Player(frame, {events:{
        onReady() {
          if (!screen.contains(frame)) return;
          ready = true;
          clearTimeout(timer);
          poll = setInterval(syncVolume, 600);
          run();
        },
        onStateChange(e) { if (screen.contains(frame)) stateChange(e.data); },
        onAutoplayBlocked() { if (screen.contains(frame)) blocked(true); },
        onError() { if (screen.contains(frame)) failed(); }
      }});
    }).catch(() => { if (screen.contains(frame)) failed(); });
  }
  function startTrack(auto = false, allowTap = false) {
    retryOnTap = allowTap;
    waitingForRock = false;
    resumeOnReturn = false;
    afterDialog = false;
    automatic = auto;
    panel.hidden = false;
    panel.classList.remove('manual');
    mode = 'on';
    notify();
    label();
    paint();
    if (ready) run();
    else mount();
  }
  function select(i, auto = false) {
    index = (i + tracks.length) % tracks.length;
    from = 0;
    playing = false;
    changing = true;
    startTrack(auto);
  }
  function togglePlayback() {
    if (mode === 'on') pause();
    else startTrack();
  }
  sizeButton.addEventListener('click', () => {
    if (mode !== 'on') { pause(true); return; }
    showList(false);
    docked = !docked;
    paint();
    save();
  });
  moveButton.addEventListener('click', () => {
    opposite = !opposite;
    paint();
    save();
  });
  toggle.addEventListener('click', e => {
    if (mode === 'on') pause(true);
    else { docked = false; startTrack(); }
    if (e.detail === 0 && mode === 'on' && !panel.hidden) play.focus({preventScroll:true});
  });
  play.addEventListener('click', togglePlayback);
  // El clic llega después de la acción elegida. No usar pointerdown ni touchstart:
  // también se disparan al deslizar y pueden cambiar el blanco del toque.
  window.addEventListener('click', e => {
    if (!retryOnTap || mode !== 'blocked' || muted || document.hidden ||
        !e.isTrusted || e.defaultPrevented || e.button !== 0 || !e.detail ||
        e.metaKey || e.ctrlKey || e.altKey || e.shiftKey ||
        document.querySelector('dialog[open], #menu.open') ||
        e.target.closest('#rock, #rock-toggle, .hamb, .adl-medicion, input, label, textarea, select, [contenteditable], .watch, .ig-ver, [aria-haspopup="dialog"]')) return;
    const link = e.target.closest('a');
    if (link && (!link.getAttribute('href')?.startsWith('#') || /^#(?:rock|reel-)/.test(link.hash))) return;
    docked = true;
    startTrack(true);
  }, {passive:true});
  slider.addEventListener('input', () => setVolume(slider.valueAsNumber));
  mute.addEventListener('click', () => setVolume(muted ? volume : 0));
  find('.rock-close').addEventListener('click', () => close(true));
  find('.rock-prev').addEventListener('click', () => select(index-1));
  find('.rock-next').addEventListener('click', () => select(index+1));
  list.addEventListener('click', e => showList(queue.hidden,e.detail===0));
  queue.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.isComposing) return;
    const i = rows.indexOf(e.target);
    if (i < 0) return;
    const target = {ArrowUp:i-1,ArrowDown:i+1,Home:0,End:rows.length-1}[e.key];
    if (target === undefined) return;
    e.preventDefault();
    const row = rows[Math.min(rows.length-1,Math.max(0,target))];
    row.focus({preventScroll:true});
    centerRow(row);
  });
  function leaveQueue(e) {
    if (!queue.hidden && !panel.contains(e.target)) showList(false);
  }
  document.addEventListener('focusin',leaveQueue);
  document.addEventListener('pointerdown',leaveQueue,{passive:true});
  document.addEventListener('keydown', e => {
    if (panel.hidden || e.key !== 'Escape' || e.defaultPrevented || e.isComposing || document.fullscreenElement ||
        (!panel.contains(e.target) && e.target.closest?.('input,textarea,select,[contenteditable]')) ||
        document.querySelector('dialog[open], #menu.open')) return;
    if (!queue.hidden) { showList(false); list.focus({preventScroll:true}); }
    else close(true);
  }, true);
  let start;
  song.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  song.addEventListener('touchend', e => {
    if (!start || e.touches.length) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 44 && Math.abs(dx) > 2 * Math.abs(dy)) {
      // Un deslizamiento sobre el título no debe seguir el enlace de YouTube.
      if (e.cancelable) e.preventDefault();
      showList(false);
      select(index + (dx < 0 ? 1 : -1));
    }
    start = null;
  }, {passive:false});
  song.addEventListener('touchcancel', () => {start = null;}, {passive:true});
  function fit() {
    gap();
    const row = document.activeElement;
    if (!queue.hidden && queue.contains(row)) centerRow(row);
  }
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(fit);
    observer.observe(panel);
    observer.observe(queue);
  } else window.addEventListener('resize',fit);

  // El video debe seguir visible. Medir las filas reales después de filtrar:
  // con letra grande pueden ocupar varias líneas incluso en el mismo teléfono.
  const clips = document.getElementById('desde-instagram');
  if (clips) {
    function acomodar(target, porTeclado) {
      if (!small.matches || panel.hidden || !panel.classList.contains('mini') || !target?.offsetHeight) return;
      const mini = panel.getBoundingClientRect();
      const nav = document.querySelector('.atajos')?.getBoundingClientRect();
      const margen = porTeclado ? 8 : 4;
      const arriba = (opposite ? mini.bottom : document.querySelector('.header').getBoundingClientRect().bottom) + margen;
      const abajo = (opposite ? nav?.top || innerHeight : mini.top) - margen;
      if (abajo <= arriba) return;
      let r = target.getBoundingClientRect();
      // Con el teclado conservar la acción enfocada. Al tocar un filtro, avanzar
      // solo lo necesario. Si no cabe la lista, dejar a la vista el primer
      // resultado y mantener los filtros al alcance del pulgar.
      if (!porTeclado && r.height > abajo - arriba) {
        const primera = target.querySelector('a[data-grupo]:not([hidden])');
        if (!primera) return;
        r = primera.getBoundingClientRect();
      }
      const avance = porTeclado && r.top < arriba ? r.top - arriba :
        Math.max(0, Math.min(r.bottom - abajo, r.top - arriba));
      if (Math.abs(avance) >= 1) window.scrollBy({top:Math.round(avance),behavior:'instant'});
    }
    clips.addEventListener('click', e => {
      const filtro = e.target.closest('[data-ver]');
      if (!e.isTrusted || !e.detail || !filtro) return;
      requestAnimationFrame(() => acomodar(clips.querySelector('.origen-lista'), false));
    });
    clips.addEventListener('focusin', e => {
      if (!e.target.matches(':focus-visible')) return;
      requestAnimationFrame(() => {
        if (document.activeElement === e.target) acomodar(e.target, true);
      });
    });
  }

  function interrupt() {
    resumeOnReturn = false;
    if (panel.hidden) return;
    if (mode === 'on' || !panel.classList.contains('compact')) pause(true);
    else showList(false);
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (e.target.closest('.ig-ver, .ig-autor, .ig-mas a') ||
        (link?.hostname === 'www.youtube.com' && /^\/(watch|playlist|shorts\/|@areadelucha\/videos)/.test(link.pathname))) {
      // El clic también puede abrir el visor de la propia web.
      setTimeout(() => {
        if (e.defaultPrevented || document.querySelector('dialog[open]')) return;
        afterDialog = false;
        interrupt();
      },0);
    }
  }, true);
  document.querySelectorAll('#player,#ig-viewer').forEach(dialog => {
    function suspend() {
      if (mode === 'on' && playing) afterDialog = true;
      interrupt();
    }
    dialog.addEventListener('beforetoggle', e => { if (e.newState === 'open') suspend(); });
    new MutationObserver(()=>{ if (dialog.open) suspend(); }).observe(dialog,{attributes:true,attributeFilter:['open']});
    dialog.addEventListener('close', () => {
      if (!afterDialog || document.querySelector('dialog[open], #menu.open')) return;
      afterDialog = false;
      if (document.hidden) resumeOnReturn = true;
      else { docked = true; startTrack(true); }
    });
  });
  const menu = document.getElementById('menu');
  new MutationObserver(() => {
    if (!menu.classList.contains('open') || panel.hidden) return;
    showList(false);
    if (menu.getBoundingClientRect().bottom > panel.getBoundingClientRect().top) interrupt();
  }).observe(menu,{attributes:true,attributeFilter:['class']});

  // Respetar la pausa elegida, los enlaces a contenido y el ahorro de datos.
  // El intento con sonido se hace después de la intro y solo con el video visible.
  function begin(returning = false) {
    retryOnTap = false;
    restore();
    const root = document.documentElement;
    if (root.dataset.audioInicio === 'silencio') {
      waitingForRock = false;
      preference = mode = 'paused';
      save();
    }
    delete root.dataset.audioInicio;
    waitingForRock = true;
    mode = 'off';
    panel.hidden = true;
    panel.classList.remove('manual');
    notify();
    label();
    volumeUI();
    showList(false);
    const explicit = location.hash === '#rock' && !returning;
    const home = ['/', '/index.html'].includes(location.pathname);
    const fromInstagram = home && (root.dataset.entradaIg === '1' || location.hash === '#desde-instagram');
    const landing = fromInstagram || (home && (!location.hash || location.hash === '#inicio'));
    const slow = navigator.connection?.saveData || ['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType);
    const allowed = !document.hidden && !document.querySelector('dialog[open], #menu.open') &&
      !new URLSearchParams(location.search).has('video');
    const resume = preference === 'on' && !/^#reel/.test(location.hash);
    if (allowed && explicit) {
      docked = false;
      startTrack();
    } else if (allowed && !slow && !muted && (resume || (landing && (!preference || preference === 'blocked')))) {
      docked = true;
      if (deviceVolume || preference === 'blocked') {
        // En teléfonos sin ajuste de volumen por software esperar la interacción.
        retryOnTap = true;
        mode = 'blocked';
        paint();
      } else startTrack(true, landing);
    } else paint();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      save();
      resumeOnReturn = mode === 'on' && playing;
      if (mode === 'on') {
        dispose();
        mode = 'off';
        showList(false);
        paint();
      }
    } else if (resumeOnReturn && !document.querySelector('dialog[open], #menu.open')) startTrack(true);
  });
  window.addEventListener('pagehide', () => { if (!resumeOnReturn) save(); dispose(); });
  window.addEventListener('pageshow', e => { if (e.persisted) { resumeOnReturn = false; begin(true); } });
  window.addEventListener('hashchange', () => {
    if (location.hash === '#rock' && mode !== 'on') startTrack();
  });
  toggle.hidden = false;
  begin();
})();
