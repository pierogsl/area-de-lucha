(() => {
  'use strict';
  const root = document.getElementById('reels');
  const strip = document.getElementById('ig-cinta');
  const dialog = document.getElementById('ig-viewer');
  const frame = document.getElementById('ig-frame');
  if (!root || !strip || !dialog || !frame) return;
  const scene = frame.parentElement;
  const direct = dialog.querySelector('.ig-original');
  const historyLink = dialog.querySelector('.ig-destino');
  const destination = historyLink || document.createElement('a');
  // Sólo los tres recortes del canal tienen un destino audiovisual cotejado.
  const originals = new Map([
    ['DbXHaNsu7rU',{video:'_xyg6_wNTxQ',segundo:2}],
    ['DbVnDuxuhFZ',{video:'eXesJxQe93E',segundo:7}],
    ['DbYktXjRI-Z',{video:'bQ7E1sBCKlg',segundo:1}]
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
  // Los enlaces compartidos se resuelven exclusivamente contra el catálogo
  // de esta página. La URL nunca se usa como origen de un iframe.
  const ids = new Map(), shared = new Map();
  for (const card of cards) {
    const href = card.querySelector('.ig-ver')?.href;
    const id = href && new URL(href).pathname.match(/\/reel\/([\w-]+)\/?$/)?.[1];
    if (id) {
      ids.set(card,id);
      shared.set('#reel-'+id,card);
    }
  }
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
  let matches = null, priorTab;
  const belongs = (card, choice) => choice==='todos' || card.dataset.disciplina===choice || card.dataset.disciplina==='ambos';
  function filter(tab) {
    const choice = tab.dataset.grupo;
    tabs.forEach(btn => btn.setAttribute('aria-pressed', String(btn === tab)));
    cards.forEach(card=>{
      card.hidden = (matches && !matches.has(card)) || !belongs(card,choice);
    });
    strip.scrollLeft = 0;
    const count = visible().length;
    counter.textContent = count===1 ? '1 Reel' : count+' Reels';
    update();
  }
  // La búsqueda global empieza con todas las disciplinas y preserva la
  // elección previa del visitante para cuando borre el texto.
  root.addEventListener('adl:buscar-reels',event=>{
    if (!tabs.length) return;
    const all = tabs.find(tab=>tab.dataset.grupo==='todos');
    if (!matches) priorTab = tabs.find(tab=>tab.getAttribute('aria-pressed')==='true');
    matches = event.detail;
    for (const tab of tabs) {
      tab.disabled = !!matches && !cards.some(card=>matches.has(card) && belongs(card,tab.dataset.grupo));
    }
    counter.setAttribute('aria-live',matches ? 'off' : 'polite');
    filter(matches ? all : priorTab || all);
  });
  tabs.forEach(tab => tab.addEventListener('click',()=>{
    filter(tab);
    if (matches) root.dispatchEvent(new Event('adl:disciplina'));
  }));
  function highlight() {
    const chosen = shared.get(location.hash);
    const old = strip.querySelector('.ig-elegido');
    old?.classList.remove('ig-elegido');
    if (!chosen) return;
    if (chosen.hidden && tabs.length) filter(tabs.find(tab=>tab.dataset.grupo==='todos'));
    chosen.classList.add('ig-elegido');
    // Entrar por un enlace muestra la portada. Instagram se conecta recién al tocarla.
    chosen.scrollIntoView({block:'center',inline:'start',behavior:'instant'});
    chosen.querySelector('.ig-ver').focus({preventScroll:true});
    update();
  }
  window.addEventListener('hashchange',highlight);
  if (shared.has(location.hash)) {
    document.addEventListener('DOMContentLoaded',highlight,{once:true});
  }
  strip.addEventListener('keydown',e=>{
    if(e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
    const card=e.target.closest('.ig-item');
    if(!card) return;
    const items=visible(), i=items.indexOf(card);
    const keys={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:items.length-1};
    if(!Object.hasOwn(keys,e.key)) return;
    e.preventDefault();
    const target=items[keys[e.key]];
    if (!target) return;
    const selector=e.target.closest('.ig-autor') ? '.ig-autor' : '.ig-ver';
    target.querySelector(selector).focus({preventScroll:true});
    target.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
  });
  update();

  if (typeof dialog.showModal !== 'function') return;

  // En la crónica de BJJ también se puede seguir hasta las entrevistas
  // originales. No ofrecer un enlace a la misma página que se está leyendo.
  if (!historyLink) {
    destination.hidden=true;
    destination.className='ig-destino';
    destination.innerHTML='<svg class="ico" aria-hidden="true"><use href="#play"/></svg><b></b>';
    direct.before(destination);
  }
  const share=document.createElement('button');
  share.type='button';
  share.className='circle ig-compartir';
  share.title=navigator.share ? 'Compartir Reel' : 'Copiar enlace al Reel';
  share.setAttribute('aria-label',share.title);
  share.innerHTML='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8 10.5 15 6.6M8 13.5 15 17.4"/></svg>';
  exit.before(share);
  const manual=document.createElement('input');
  manual.className='ig-copiar';
  manual.readOnly=true;
  manual.hidden=true;
  manual.setAttribute('aria-label','Enlace a este Reel para copiar');
  manual.addEventListener('click',()=>manual.select());
  manual.addEventListener('blur',()=>{manual.hidden=true;});
  title.after(manual);
  const hint=document.getElementById('ig-hint');
  hint.classList.add('ig-sr');
  hint.textContent='Usá las flechas o deslizá sobre el título para cambiar de Reel. Bajá el título para cerrar.';
  let copiedTimer,shareVersion=0;
  share.addEventListener('click',async()=>{
    const card=selected;
    const version=++shareVersion;
    const current=()=>dialog.open && version===shareVersion && selected===card;
    clearTimeout(copiedTimer);
    updateIndex();
    manual.hidden=true;
    const url=new URL(document.querySelector('link[rel="canonical"]')?.href || location.href);
    url.search='';
    url.hash='reel-'+ids.get(card);
    if (navigator.share) {
      try {
        await navigator.share({title:title.textContent+' · Área de Lucha',url:url.href});
        return;
      } catch (e) { if(e?.name==='AbortError') return; }
    }
    if (!current()) return;
    try {
      await navigator.clipboard.writeText(url.href);
      if (!current()) return;
      position.textContent='Enlace copiado';
      copiedTimer=setTimeout(updateIndex,2400);
    } catch {
      if (!current()) return;
      manual.value=url.href;
      manual.hidden=false;
      manual.focus();
      manual.select();
    }
  });
  function updateIndex(){
    const discipline = selected.querySelector('.ig-tipo').textContent;
    position.textContent = discipline + '  ·  ' + (group.indexOf(selected)+1) + ' / ' + group.length;
  }
  const grid=()=>getComputedStyle(thumbs).display==='grid';
  // En una vista de escritorio de celular el navegador puede informar 980 px.
  // Ajustar la publicación completa al espacio, sin recortar ni tapar sus controles.
  function fit() {
    if (!dialog.open) return;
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
    if (!current) return;
    if (grid()) {
      const top=current.offsetTop, end=top+current.offsetHeight;
      if (top<thumbs.scrollTop) thumbs.scrollTop=top;
      else if (end>thumbs.scrollTop+thumbs.clientHeight) thumbs.scrollTop=end-thumbs.clientHeight;
    } else thumbs.scrollLeft = current.offsetLeft - (thumbs.clientWidth-current.offsetWidth)/2;
  }
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(scene);
  window.addEventListener('resize',fit);
  function lineup() {
    group = visible().filter(card=>ids.has(card));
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
        const n=document.createElement('span');
        n.textContent=String(i+1).padStart(2,'0');
        btn.append(n);
        const posterTitle=card.querySelector('.afiche b');
        if(posterTitle) btn.append(posterTitle.cloneNode(true));
      }
      btn.title=card.querySelector('h3').textContent;
      btn.addEventListener('click',()=>show(card));
      return btn;
    }));
  }
  function show(card) {
    if (dialog.open && selected === card) return;
    shareVersion++;
    const i = group.indexOf(card);
    const dir = dialog.open && group.indexOf(selected)>i ? -1 : 1;
    selected = card;
    const link = card.querySelector('.ig-ver');
    const label = card.querySelector('h3').textContent;
    const color = getComputedStyle(card).getPropertyValue('--color');
    dialog.style.setProperty('--ig-color',color);
    clearTimeout(copiedTimer);
    manual.hidden=true;
    updateIndex();
    title.textContent = label;
    direct.href = link.href;
    direct.setAttribute('aria-label','Abrir en Instagram · '+label);
    Array.from(thumbs.children).forEach((btn,n)=>{
      btn.tabIndex=n===i ? 0 : -1;
      if (n === i) btn.setAttribute('aria-current','true');
      else btn.removeAttribute('aria-current');
    });
    if (thumbs.contains(document.activeElement)) thumbs.children[i].focus({preventScroll:true});
    const shortcode = ids.get(card);
    const source = originals.get(shortcode);
    if (source) {
      destination.dataset.adlPaso = 'momento';
      destination.dataset.adlVideo = source.video;
    } else {
      delete destination.dataset.adlPaso;
      delete destination.dataset.adlVideo;
      destination.removeAttribute('href');
    }
    destination.hidden = !source && !historyLink;
    if (!destination.hidden) {
      const topic = card.dataset.disciplina === 'judo' ? 'Judo' : 'BJJ';
      const marca = source && Math.floor(source.segundo / 60) + ':' + String(source.segundo % 60).padStart(2,'0');
      const caption = source ? 'YouTube · ' + marca : 'Historia del ' + topic;
      destination.href = source ? 'https://www.youtube.com/watch?v=' + source.video + '&t=' + source.segundo + 's' : '/' + topic.toLowerCase() + '/';
      destination.target = source ? '_blank' : '_self';
      destination.rel = source ? 'noopener' : 'noopener noreferrer';
      destination.referrerPolicy = source ? 'strict-origin' : 'no-referrer';
      destination.querySelector('b').textContent = caption;
      destination.querySelector('use').setAttribute('href',source ? '#play' : '#out');
      destination.setAttribute('aria-label',source ? label + ' · Ver en YouTube desde ' + marca : caption);
    }
    const embed = document.createElement('iframe');
    embed.title = 'Reel de Instagram · ' + label;
    embed.referrerPolicy = 'strict-origin-when-cross-origin';
    embed.allow = 'encrypted-media; fullscreen; picture-in-picture';
    embed.allowFullscreen = true;
    loading.hidden = false;
    loading.textContent = 'Cargando Reel…';
    const poster = card.querySelector('.ig-portada img');
    if (poster) scene.style.setProperty('--ig-poster','url("'+poster.src+'")');
    else scene.style.removeProperty('--ig-poster');
    direct.classList.remove('ig-lento');
    clearTimeout(timer);
    timer = setTimeout(()=>{
      loading.textContent = 'Si tarda, abrilo en Instagram.';
      direct.classList.add('ig-lento');
    },8500);
    embed.addEventListener('load',()=>{
      if (!frame.contains(embed)) return;
      clearTimeout(timer);
      direct.classList.remove('ig-lento');
      loading.hidden = true;
    },{once:true});
    embed.src = 'https://www.instagram.com/reel/'+shortcode+'/embed/';
    const changing = dialog.open;
    // Mantener solo una reproducción, incluso al retroceder rápidamente.
    frame.replaceChildren();
    if (!changing) {
      if (window.adlVisor) window.adlVisor.present(dialog,()=>selected?.querySelector('.ig-ver'));
      else dialog.showModal();
    }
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
    if (!ids.has(card)) return;
    link.setAttribute('aria-haspopup','dialog');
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
  for (const link of [direct,destination]) link.addEventListener('click',e=>{
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.button!==0) return;
    if (link.target==='_self' && window.adlVisor?.follow(dialog,link)) e.preventDefault();
    else dialog.close();
  });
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
    if (e.target.closest('a,input,.ig-compartir,.ig-cerrar')) return;
    if (thumbs.contains(e.target) && grid()) return;
    const bar=e.target.closest('.ig-bar');
    const node = e.target.closest('button,.ig-mando,.ig-bar,.ig-escena');
    if (!node) return;
    drag = {x:e.clientX,y:e.clientY,id:e.pointerId,left:thumbs.scrollLeft,
      bar:!!bar,
      scrub:thumbs.contains(e.target),unit:thumbs.children.length>1 ? thumbs.children[1].offsetLeft-thumbs.children[0].offsetLeft : 0};
    node.setPointerCapture(e.pointerId);
  });
  dialog.addEventListener('pointermove',e=>{
    if (!drag || drag.id !== e.pointerId) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (Math.max(Math.abs(dx),Math.abs(dy)) < Math.max(9,dialog.clientWidth*.022)) return;
    moved=true;
    if (drag.bar && dy>Math.abs(dx)*1.25 && !reduced.matches) {
      dialog.style.translate='0 '+Math.min(110,dy*.58)+'px';
    } else {
      dialog.style.removeProperty('translate');
      if (Math.abs(dx)>Math.abs(dy)) thumbs.scrollLeft = drag.left-dx;
    }
  });
  function cancelDrag(e) {
    if (!drag || drag.id!==e.pointerId) return;
    drag=null;
    dialog.style.removeProperty('translate');
    centerThumb();
  }
  dialog.addEventListener('pointercancel',cancelDrag);
  dialog.addEventListener('lostpointercapture',cancelDrag);
  dialog.addEventListener('pointerup',e=>{
    if (!drag || e.pointerId !== drag.id) return;
    const {x,y,unit,scrub,bar}=drag;
    drag=null;
    dialog.style.removeProperty('translate');
    const dx=e.clientX-x, dy=e.clientY-y;
    if (bar && dy>Math.abs(dx)*1.25) {
      if (dy>=Math.min(120,Math.max(48,dialog.clientHeight*.08))) dialog.close();
      else centerThumb();
      return;
    }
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
    if (e.ctrlKey || e.altKey || e.metaKey || e.target===manual) return;
    const vertical=thumbs.contains(e.target)&&grid() ? getComputedStyle(thumbs).gridTemplateColumns.split(' ').length : 1;
    const directions={ArrowLeft:-1,ArrowUp:-vertical,ArrowRight:1,ArrowDown:vertical};
    if (!(e.key in directions) && !['Home','End'].includes(e.key)) return;
    e.preventDefault();
    if (e.key === 'Home') show(group[0]);
    else if (e.key === 'End') show(group[group.length-1]);
    else if (Math.abs(directions[e.key])>1) show(group[Math.max(0,Math.min(group.length-1,group.indexOf(selected)+directions[e.key]))]);
    else adjacent(directions[e.key]);
    if (thumbs.contains(e.target)) thumbs.querySelector('[aria-current]').focus({preventScroll:true});
  });
  dialog.addEventListener('close',()=>{
    if(dialog.open) return;
    shareVersion++;
    drag=null;
    moved=false;
    dialog.style.removeProperty('translate');
    clearTimeout(copiedTimer);
    clearTimeout(timer);
    frame.replaceChildren();
    thumbs.replaceChildren();
    const link = selected?.querySelector('.ig-ver') || origin;
    link?.focus({preventScroll:true});
    if (link && link !== origin) link.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});
  });
  window.addEventListener('pagehide',()=>{if(dialog.open)dialog.close();});
})();
