(() => {
  'use strict';
  const root = document.getElementById('reels');
  const strip = document.getElementById('ig-cinta');
  const dialog = document.getElementById('ig-viewer');
  const frame = document.getElementById('ig-frame');
  const direct = dialog.querySelector('.ig-original');
  const destination = dialog.querySelector('.ig-destino');
  // Sólo los tres recortes del canal tienen un destino audiovisual cotejado.
  const originals = new Map([
    ['DbXHaNsu7rU','_xyg6_wNTxQ'],
    ['DbVnDuxuhFZ','eXesJxQe93E'],
    ['DbYktXjRI-Z','bQ7E1sBCKlg']
  ]);
  const [prev,next] = root.querySelectorAll('.ig-pasos button');
  const back = dialog.querySelector('.back');
  const forward = dialog.querySelector('.ig-adelante');
  const exit = dialog.querySelector('.ig-cerrar');
  const thumbs = dialog.querySelector('#ig-tiras');
  const position = dialog.querySelector('.ig-num');
  const title = dialog.querySelector('.ig-indice strong');
  const loading = dialog.querySelector('.ig-carga');
  const tabs = [...root.querySelectorAll('[data-grupo]')];
  const cards = [...strip.querySelectorAll('.ig-item')];
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const visible = () => cards.filter(card => !card.hidden);
  let selected, origin, group, drag, timer;
  const counter = root.querySelector('.ig-cantidad');
  // La cantidad refleja el filtro. La posición se anuncia dentro del visor.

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
    counter.textContent = visible().length + ' Reels';
    update();
  }));
  update();

  if (typeof dialog.showModal !== 'function') return;

  // En una vista de escritorio de celular el navegador puede informar 980 px.
  // Ajustar la publicación completa al espacio, sin recortar ni tapar sus controles.
  function fit() {
    if (!dialog.open) return;
    const scene = frame.parentElement;
    const w = scene.clientWidth, h = scene.clientHeight;
    if (!w || !h) return;
    // Asegurar sitio para el encabezado y el video 4:5 de Instagram, también en horizontal.
    const scale = Math.min(h / 456, w / 320, Math.max(1, w / 460));
    const fitWidth = Math.min(w, Math.max(320 * scale, (h - 56 * scale) / 1.25));
    frame.style.width = Math.floor(fitWidth) + 'px';
    frame.style.setProperty('--ig-scale', scale);
    centerThumb();
  }
  function centerThumb() {
    const current = thumbs.querySelector('[aria-current]');
    if (current) thumbs.scrollLeft = current.offsetLeft - (thumbs.clientWidth-current.offsetWidth)/2;
  }
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(frame.parentElement);
  window.addEventListener('resize',fit);
  function lineup() {
    group = visible();
    thumbs.replaceChildren(...group.map((card,i)=>{
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label','Ir al Reel '+(i+1)+' · '+card.querySelector('h3').textContent);
      const poster = card.querySelector('.ig-portada img');
      if (poster) {
        const img = document.createElement('img');
        img.src = poster.src;
        img.alt = '';
        img.draggable = false;
        btn.append(img);
      } else {
        btn.className = 'ig-numero';
        btn.textContent = String(i+1).padStart(2,'0');
      }
      btn.addEventListener('click',()=>show(card));
      return btn;
    }));
  }
  function show(card) {
    if (dialog.open && selected === card) return;
    const i = group.indexOf(card);
    const dir = dialog.open && group.indexOf(selected)>i ? -1 : 1;
    selected = card;
    const link = card.querySelector('.ig-ver');
    const label = card.querySelector('h3').textContent;
    const discipline = card.querySelector('.ig-tipo').textContent;
    const color = getComputedStyle(card).getPropertyValue('--color');
    dialog.style.setProperty('--ig-color',color);
    position.textContent = discipline + '  ·  ' + (i+1) + ' / ' + group.length;
    title.textContent = label;
    direct.href = link.href;
    Array.from(thumbs.children).forEach((btn,n)=>{
      if (n === i) btn.setAttribute('aria-current','true');
      else btn.removeAttribute('aria-current');
    });
    const shortcode = new URL(link.href).pathname.split('/reel/')[1].split('/')[0];
    if (destination) {
      const source = originals.get(shortcode);
      const topic = card.dataset.disciplina === 'judo' ? 'Judo' : 'BJJ';
      const caption = source ? 'Ver en YouTube' : 'Historia del ' + topic;
      destination.href = source ? 'https://www.youtube.com/watch?v=' + source : '/' + topic.toLowerCase() + '/';
      destination.target = source ? '_blank' : '_self';
      destination.rel = 'noopener noreferrer';
      destination.querySelector('b').textContent = caption;
      destination.querySelector('use').setAttribute('href',source ? '#play' : '#out');
      destination.setAttribute('aria-label',source ? caption + ' · ' + label : caption);
      destination.hidden = false;
      document.getElementById('ig-hint').classList.add('adl-sr');
    }
    const embed = document.createElement('iframe');
    embed.title = 'Reel de Instagram · ' + label;
    embed.referrerPolicy = 'strict-origin-when-cross-origin';
    embed.allow = 'encrypted-media; fullscreen; picture-in-picture';
    embed.allowFullscreen = true;
    loading.hidden = false;
    loading.textContent = 'Cargando Reel…';
    clearTimeout(timer);
    timer = setTimeout(()=>{
      loading.textContent = 'Si tarda, abrilo en Instagram.';
    },8500);
    embed.addEventListener('load',()=>{
      if (!frame.contains(embed)) return;
      clearTimeout(timer);
      loading.hidden = true;
    },{once:true});
    embed.src = 'https://www.instagram.com/reel/'+shortcode+'/embed/';
    const changing = dialog.open;
    // Mantener solo una reproducción, incluso al retroceder rápidamente.
    frame.replaceChildren();
    if (!changing) dialog.showModal();
    fit();
    frame.append(embed);
    if (changing && !reduced.matches && frame.animate) {
      frame.animate([{opacity:.35,translate:(dir*22)+'px 0'},{opacity:1,translate:'0 0'}],{duration:180,easing:'ease-out'});
    }
  }
  function adjacent(dir) {
    show(group[(group.indexOf(selected)+dir+group.length)%group.length]);
  }
  cards.forEach(card=>{
    const link=card.querySelector('.ig-ver');
    card.addEventListener('focusin',e=>{
      if(e.target.matches(':focus-visible')) card.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});
    });
    link.addEventListener('click',e=>{
      if(e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      origin=link;
      lineup();
      show(card);
    });
  });
  back.addEventListener('click',()=>adjacent(-1));
  forward.addEventListener('click',()=>adjacent(1));
  exit.addEventListener('click',()=>dialog.close());
  direct.addEventListener('click',()=>dialog.close());
  destination?.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{
    if(e.target !== dialog) return;
    const b = dialog.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dialog.close();
  });

  // La publicación de Instagram recibe sus propios toques. La cabecera y la
  // tira permiten navegar sin interceptar el botón de reproducción.
  let moved = false;
  dialog.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button !== 0) return;
    moved = false;
    if (e.target.closest('a,.ig-cerrar') || !e.target.closest('.ig-mando,.ig-bar')) return;
    const node = e.target.closest('button,a,.ig-mando,.ig-bar');
    drag = {x:e.clientX,y:e.clientY,id:e.pointerId,left:thumbs.scrollLeft,
      scrub:thumbs.contains(e.target),unit:thumbs.children.length>1 ? thumbs.children[1].offsetLeft-thumbs.children[0].offsetLeft : 0};
    node.setPointerCapture(e.pointerId);
  });
  dialog.addEventListener('pointermove',e=>{
    if (!drag || drag.id !== e.pointerId) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (Math.max(Math.abs(dx),Math.abs(dy)) < Math.max(9,dialog.clientWidth*.022)) return;
    moved=true;
    if (Math.abs(dx)>Math.abs(dy)) thumbs.scrollLeft = drag.left-dx;
  });
  dialog.addEventListener('pointercancel',()=>{drag=null; centerThumb();});
  dialog.addEventListener('pointerup',e=>{
    if (!drag || e.pointerId !== drag.id) return;
    const {x,y,unit,scrub}=drag;
    drag=null;
    const dx=e.clientX-x, dy=e.clientY-y;
    const distance=Math.abs(dx)>Math.abs(dy) ? dx : dy;
    if (Math.abs(distance)<Math.max(26, Math.min(dialog.clientWidth*.075,74))) {
      centerThumb();
      return;
    }
    moved=true;
    const dir=distance<0 ? 1 : -1;
    if (scrub && unit && Math.abs(dx)>Math.max(Math.abs(dy),unit*2.5)) {
      const i=group.indexOf(selected)+dir*Math.round(Math.abs(dx)/unit);
      show(group[Math.max(0,Math.min(group.length-1,i))]);
      centerThumb();
    } else adjacent(dir);
  });
  dialog.addEventListener('click',e=>{
    if (moved && e.detail) {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
    moved=false;
  },true);
  dialog.addEventListener('keydown',e=>{
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const directions={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1};
    if (!(e.key in directions) && !['Home','End'].includes(e.key)) return;
    e.preventDefault();
    if (e.key === 'Home') show(group[0]);
    else if (e.key === 'End') show(group[group.length-1]);
    else adjacent(directions[e.key]);
    if (thumbs.contains(e.target)) thumbs.querySelector('[aria-current]').focus({preventScroll:true});
  });
  dialog.addEventListener('close',()=>{
    drag=null;
    moved=false;
    clearTimeout(timer);
    frame.replaceChildren();
    thumbs.replaceChildren();
    const link = selected?.querySelector('.ig-ver') || origin;
    link?.focus({preventScroll:true});
    if (link && link !== origin) link.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});
  });
  window.addEventListener('pagehide',()=>{if(dialog.open)dialog.close();});
})();
