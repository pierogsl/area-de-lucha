(() => {
  'use strict';
  const root = document.getElementById('reels');
  const strip = document.getElementById('ig-cinta');
  const dialog = document.getElementById('ig-viewer');
  const frame = document.getElementById('ig-frame');
  const direct = dialog.querySelector('.ig-original');
  const [prev,next] = root.querySelectorAll('.ig-pasos button');
  const [back,forward,exit] = dialog.querySelectorAll('button');
  const position = dialog.querySelector('.ig-bar span');
  const tabs = [...root.querySelectorAll('[data-grupo]')];
  const cards = [...strip.querySelectorAll('.ig-item')];
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const visible = () => cards.filter(card => !card.hidden);
  let selected, origin;

  function update(){
    prev.disabled = strip.scrollLeft < 2;
    next.disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2;
    root.querySelector('.ig-pasos').hidden = strip.scrollWidth <= strip.clientWidth + 1;
  }
  function move(dir) {
    const [a,b] = visible();
    if (b) strip.scrollBy({left:dir*(b.offsetLeft-a.offsetLeft),behavior:reduced.matches?'instant':'smooth'});
  }
  prev.addEventListener('click',()=>move(-1));
  next.addEventListener('click',()=>move(1));
  strip.addEventListener('scroll', update, {passive:true});
  if ('ResizeObserver' in window) new ResizeObserver(update).observe(strip);
  else window.addEventListener('resize',update);
  const filters = root.querySelector('.ig-filtros');
  if (filters) filters.hidden = false;
  tabs.forEach(tab => tab.addEventListener('click',()=>{
    const choice = tab.dataset.grupo;
    tabs.forEach(btn => btn.setAttribute('aria-pressed', String(btn === tab)));
    cards.forEach(card=>{
      card.hidden = !['todos', card.dataset.disciplina].includes(choice) && card.dataset.disciplina !== 'ambos';
    });
    strip.scrollLeft = 0;
    root.querySelector('.ig-cantidad').textContent = visible().length + ' Reels';
    update();
  }));
  update();

  function show(card) {
    selected = card;
    const link = card.querySelector('.ig-ver');
    const group = visible();
    const label = card.querySelector('h3').textContent;
    position.textContent = (group.indexOf(card)+1) + ' / ' + group.length + ' · ' + label;
    direct.href = link.href;
    const shortcode = new URL(link.href).pathname.split('/reel/')[1].split('/')[0];
    const embed = document.createElement('iframe');
    embed.title = 'Reel de Instagram · ' + label;
    embed.referrerPolicy = 'strict-origin-when-cross-origin';
    embed.allow = 'encrypted-media; fullscreen; picture-in-picture';
    embed.allowFullscreen = true;
    embed.src = 'https://www.instagram.com/reel/'+shortcode+'/embed/';
    frame.replaceChildren(embed);
    if (!dialog.open) dialog.showModal();
  }
  function adjacent(dir) {
    const group = visible();
    show(group[(group.indexOf(selected)+dir+group.length)%group.length]);
  }
  if (typeof dialog.showModal !== 'function') return;
  cards.forEach(card=>{
    const link=card.querySelector('.ig-ver');
    card.addEventListener('focusin',e=>{
      if(e.target.matches(':focus-visible')) card.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});
    });
    link.addEventListener('click',e=>{
      if(e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      origin=link;
      show(card);
    });
  });
  back.addEventListener('click',()=>adjacent(-1));
  forward.addEventListener('click',()=>adjacent(1));
  exit.addEventListener('click',()=>dialog.close());
  direct.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{
    if(e.target !== dialog) return;
    const b = dialog.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dialog.close();
  });
  dialog.addEventListener('keydown',e=>{
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      adjacent(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  dialog.addEventListener('close',()=>{
    frame.replaceChildren();
    const link = selected?.querySelector('.ig-ver') || origin;
    link?.focus({preventScroll:true});
    if (link && link !== origin) link.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});
  });
  window.addEventListener('pagehide',()=>{if(dialog.open)dialog.close();});
})();
