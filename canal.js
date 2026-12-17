(() => {
  'use strict';
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const root = document.documentElement;
  const menu = $('#menu'), menuBtn = $('.hamb'), navLinks = $$('a', menu);
  const navSections = navLinks.map(link => $(link.hash));
  const header = $('.header');
  const small = matchMedia('(max-width: 895px)');

  function toggleMenu(open) {
    menu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }
  menuBtn.addEventListener('click', () => {
    const show = !menu.classList.contains('open');
    toggleMenu(show);
    if (show) navLinks[0].focus({preventScroll:true});
  });
  header.addEventListener('click', e => { if (e.target.closest('a')) toggleMenu(false); });
  document.addEventListener('click', e => { if (!header.contains(e.target)) toggleMenu(false); });
  document.addEventListener('focusin', e => { if (!header.contains(e.target)) toggleMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      toggleMenu(false);
      menuBtn.focus();
    }
  });
  small.addEventListener('change', () => toggleMenu(false));
  let current = -1, pending = false;
  function markSection() {
    pending = false;
    const top = header.offsetHeight + 88;
    let idx = 0;
    navSections.forEach((el,n) => { if (el.getBoundingClientRect().top <= top) idx = n; });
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

  const list = $('#episodios'), items = $$('.episode', list);
  const all = $('.view-all'), before = $('.back'), after = $('.next');
  const input = $('#buscar');
  const cols2 = matchMedia('(max-width:800px)'), cols1 = matchMedia('(max-width:600px)');
  const normalize = str => str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  const index = items.map(el => normalize(el.textContent));
  let offset = 0, expanded = false;
  function render() {
    const count = cols2.matches && !cols1.matches ? 2 : 3;
    const words = normalize(input.value).split(/\s+/);
    let shown = 0;
    items.forEach((item, n) => {
      const rank = (n + items.length - offset) % items.length;
      item.hidden = expanded ? !words.every(word => index[n].includes(word)) : rank >= count;
      if (!item.hidden) shown++;
    });
    for (let k = 0; k < items.length; k++) {
      const card = items[(offset + k) % items.length];
      if (list.children[k] !== card) list.insertBefore(card, list.children[k]);
    }
    $('#conteo').textContent = shown === 1 ? '1 programa' : shown + ' programas';
    $('.empty').hidden = shown !== 0;
    $('#buscador').hidden = !expanded;
    before.hidden = after.hidden = expanded;
    all.setAttribute('aria-expanded', String(expanded));
    $('span',all).textContent = expanded ? 'Ver menos' : 'Ver todos';
    $('#program-title').textContent = '';
    const slash = document.createElement('i');
    slash.className = 'slash';
    $('#program-title').append(slash, expanded ? 'Todos los programas' : 'Programas destacados');
    scrollUpdate();
  }
  // Keep keyboard order consistent with the order of cards on screen.
  function rotate(delta) {
    offset = (offset + items.length + delta) % items.length;
    render();
  }
  all.addEventListener('click', () => { expanded = !expanded; input.value = ''; offset = 0; render(); });
  before.addEventListener('click', () => rotate(-1));
  after.addEventListener('click', () => rotate(1));
  input.addEventListener('input', render);
  $('.empty button').addEventListener('click', () => { input.value = ''; render(); input.focus(); });
  [cols2,cols1].forEach(m => m.addEventListener('change', () => { offset = 0; render(); }));

  const player = $('#player');
  const frame = $('#frame'), title = $('#video-title'), chapters = $('#chapters'), direct = $('#direct');
  const videos = $$('.episode');
  let selected, lastFocus;
  function playFrom(start, autoplay) {
    const id = selected.dataset.video;
    const url = new URL('https://www.youtube-nocookie.com/embed/' + id);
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
    direct.href = $('.watch',selected).href + (start ? '&t=' + start + 's' : '');
    frame.replaceChildren(iframe);
    $$('a',chapters).forEach(a => Number(a.dataset.start) === start ? a.setAttribute('aria-current','true') : a.removeAttribute('aria-current'));
  }
  function openPlayer(article) {
    selected = article;
    title.textContent = $('h3',article).textContent;
    chapters.replaceChildren(...$$('.marks a',article).map(link => link.cloneNode(true)));
    if (!player.open) {
      lastFocus = $('.watch',article);
      player.showModal();
    }
    playFrom(0,true);
    player.scrollTop = 0;
  }
  const modified = e => e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button !== 0;
  if (typeof player.showModal === 'function') {
    videos.forEach(article => $('.watch',article).addEventListener('click', e => {
      if (modified(e)) return;
      e.preventDefault();
      openPlayer(article);
    }));
    chapters.addEventListener('click', e => {
      const link = e.target.closest('a');
      if (!link || modified(e)) return;
      e.preventDefault();
      playFrom(Number(link.dataset.start),true);
    });
    $('#siguiente').addEventListener('click', () => {
      const sequence = expanded && items.includes(selected) ? videos.filter(el => !el.hidden) : videos;
      openPlayer(sequence[(sequence.indexOf(selected) + 1) % sequence.length]);
    });
    $('.dismiss').addEventListener('click', () => player.close());
    player.addEventListener('click', e => {
      if (e.target !== player) return;
      const r = player.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) player.close();
    });
    player.addEventListener('close', () => {
      frame.replaceChildren();
      lastFocus?.focus({preventScroll:true});
    });
  }

  $('#copy').addEventListener('click',async () => {
    try {
      await navigator.clipboard.writeText('areadelucha@gmail.com');
      $('#aviso').textContent = 'Correo copiado';
    } catch {
      const range = document.createRange();
      range.selectNodeContents($('.contact-links a'));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      $('#aviso').textContent = 'Seleccioná Copiar para guardar el correo.';
    }
  });
  $('#year').textContent = new Date().getFullYear();
  root.classList.add('enhanced');
  render();
  markSection();
})();
