(() => {
  'use strict';
  const mobile = matchMedia('(max-width: 895px), (max-width: 1366px) and (max-aspect-ratio: 2/3)');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const behavior = () => motion.matches ? 'instant' : 'smooth';
  const dock = document.querySelector('.atajos');
  const sections = [...dock.querySelectorAll('a')];
  const header = document.querySelector('.header');
  const story = document.querySelector('.chronicle');
  const reels = document.getElementById('reels');
  const strip = document.querySelector('.portadas');
  const pages = [...document.querySelectorAll('.pasos-portada button[aria-pressed]')];
  const advance = document.querySelector('.avanzar-portada');
  const targets = sections.map(link => {
    const zone=link.dataset.zona;
    const el=zone==='historias' && !story ? document.getElementById('orbita') : document.getElementById(zone);
    return {zone,el};
  });
  let current, pending, index = 0;
  function highlight(){
    pending = false;
    if (!mobile.matches) return;
    let zone = 'inicio';
    const mark = header.offsetHeight + 38;
    if (story) {
      const bounds = reels.getBoundingClientRect();
      zone = bounds.top<=mark && bounds.bottom>mark ? 'reels' : 'historias';
    } else {
      targets.forEach(target => {
        if (target.el && target.el.getBoundingClientRect().top<=mark) zone=target.zone;
      });
    }
    if(current === zone) return;
    current = zone;
    for (const link of sections) {
      if (link.dataset.zona === zone) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  function update(){
    if (mobile.matches && !pending) {pending=true;requestAnimationFrame(highlight);}
  }
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',update);
  addEventListener('pageshow',update);
  if ('ResizeObserver' in window) new ResizeObserver(update).observe(document.body);
  // El lector puede aumentar el tamaño de la letra hasta necesitar dos filas.
  if ('ResizeObserver' in window) {
    let previous;
    const adjustDock=()=>{
      const height=dock.offsetHeight;
      if(height===previous)return;
      previous=height;
      const root=document.documentElement.style;
      if(height)root.setProperty('--alto-mando',height+'px');
      else root.removeProperty('--alto-mando');
    };
    new ResizeObserver(()=>requestAnimationFrame(adjustDock)).observe(dock);
  }
  highlight();

  // El gesto lateral cambia de año. El vertical sigue desplazando la página.
  function gesture(area, fn){
    let start;
    area.addEventListener('pointerdown',e=>{
      start = mobile.matches && e.isPrimary && e.button===0
        ? {x:e.clientX,y:e.clientY,id:e.pointerId} : null;
      if (start && !area.matches('.milestone')) e.target.setPointerCapture(e.pointerId);
    });
    area.addEventListener('pointercancel',()=>{start=null;});
    area.addEventListener('pointerup',e=>{
      if (!start || start.id !== e.pointerId) return;
      const dx = e.clientX-start.x, dy = e.clientY-start.y;
      start = null;
      if (Math.max(Math.abs(dx),Math.abs(dy))<44 || getSelection()?.toString()) return;
      if (fn(dx,dy)) {
        const suppress = click => {if (click.detail) {click.preventDefault();click.stopImmediatePropagation();}};
        area.addEventListener('click',suppress,{once:true,capture:true});
        setTimeout(()=>area.removeEventListener('click',suppress,true),380);
      }
    });
  }
  if (story) {
    const years = document.querySelector('.years');
    const links = [...years.querySelectorAll('a')];
    const move = (idx,dx,dy)=>{
      if (Math.abs(dx)<1.7*Math.abs(dy)) return false;
      const next=links[idx+(dx<0 ? 1 : -1)];
      if (next) {
        if (location.hash === next.hash) document.getElementById(next.hash.slice(1)).scrollIntoView();
        else location.hash=next.hash;
      }
      return true;
    };
    years.addEventListener('dragstart', e=>{if (mobile.matches) e.preventDefault();});
    gesture(years,(dx,dy)=>move(links.findIndex(a=>a.hasAttribute('aria-current')),dx,dy));
    document.querySelectorAll('.milestone').forEach((el,n)=>gesture(el,(dx,dy)=>move(n,dx,dy)));
    return;
  }

  const player = document.querySelector('#player');
  gesture(player.querySelector('.player-head'),(dx,dy)=>{
    if (dy < 66 || dy < 1.6*Math.abs(dx)) return false;
    player.close();
    return true;
  });
  const slides = [...strip.children];
  // Volver a Inicio desde el pie o el logotipo recupera también la primera tapa.
  document.querySelectorAll('a[href="#inicio"]').forEach(a=>a.addEventListener('click',e=>{
    if (mobile.matches && index && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) go(0);
  }));
  function paint(){
    if (!strip.clientWidth || !mobile.matches) return;
    index = Math.min(pages.length-1, Math.max(0, Math.round(strip.scrollLeft/strip.clientWidth)));
    pages.forEach((page,n)=>{
      page.setAttribute('aria-pressed',String(index===n));
      slides[n].classList.toggle('actual',index===n);
    });
    const last = index === pages.length-1;
    advance.classList.toggle('volver',last);
    advance.firstChild.textContent = last ? 'Volver ' : 'Deslizá ';
    advance.setAttribute('aria-label',last?'Primera portada':'Siguiente portada');
  }
  function go(n){
    strip.scrollTo({left:n*strip.clientWidth,behavior:behavior()});
  }
  pages.forEach((btn,n)=>btn.addEventListener('click',()=>go(n)));
  advance.addEventListener('click',()=>go((index+1)%pages.length));
  strip.addEventListener('keydown',e=>{
    if (!mobile.matches || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
    const n=index+(e.key==='ArrowLeft'?-1:1);
    if (!slides[n]) return;
    e.preventDefault();
    slides[n].querySelector('a').focus({preventScroll:true});
    go(n);
  });
  let scheduled = false;
  strip.addEventListener('scroll',()=>{
    if (scheduled) return;
    scheduled=true;
    requestAnimationFrame(()=>{
      scheduled=false;
      if (index!==Math.round(strip.scrollLeft/strip.clientWidth)) paint();
    });
  },{passive:true});
  addEventListener('pageshow',paint);
  mobile.addEventListener('change',paint);
  paint();
  // En un teléfono el navegador controla el deslizamiento. Para un mouse se puede arrastrar.
  let start, dragged=false;
  strip.addEventListener('dragstart',e=>{if(mobile.matches)e.preventDefault();});
  strip.addEventListener('pointerdown', e=>{
    dragged=false;
    if (mobile.matches && e.pointerType==='mouse' && e.button===0) start={x:e.clientX,y:e.clientY,index,id:e.pointerId};
  });
  strip.addEventListener('pointermove',e=>{
    if (!start || start.id!==e.pointerId) return;
    if (!(e.buttons&1)) {start=null;strip.classList.remove('arrastre');return;}
    const dx=e.clientX-start.x;
    if (!dragged && Math.abs(dx)>Math.max(8,Math.abs(e.clientY-start.y))){
      strip.setPointerCapture(e.pointerId);
      dragged=true;
      strip.classList.add('arrastre');
    }
    if (dragged) strip.scrollLeft=start.index*strip.clientWidth-dx;
  });
  function end(e){
    if (!start || start.id!==e.pointerId) return;
    const dx=start.x-e.clientX,n=start.index;
    start=null;
    if (!dragged) return;
    strip.classList.remove('arrastre');
    go(n+(Math.abs(dx)>40 ? Math.sign(dx) : 0));
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>strip.addEventListener(type,end));
  strip.addEventListener('click',e=>{
    if (dragged && e.detail){e.preventDefault();e.stopPropagation();}
    dragged=false;
  },true);
})();
