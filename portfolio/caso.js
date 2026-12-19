'use strict';
const reel=document.querySelector('#final');
const both=document.querySelector('#both');
const play=document.querySelector('#play');
const statusLine=document.querySelector('.status');
const clips=[reel,both];
for(const clip of clips)clip.addEventListener('play',()=>{
  clips.forEach(other=>{if(other!==clip)other.pause()});
  statusLine.textContent='';
});
function playAt(t){
  const box=reel.getBoundingClientRect();
  if(box.top<0||box.bottom>innerHeight){
    reel.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  if(typeof t==='number')reel.currentTime=t;
  reel.play().catch(e=>{
    if(e.name!=='AbortError')statusLine.textContent='Tocá el video para reproducirlo o abrilo en Instagram.';
  });
}
play.hidden=false;
play.addEventListener('click',()=>reel.paused?playAt(reel.ended?0:undefined):reel.pause());
reel.addEventListener('play',()=>{play.textContent='Ⅱ  Pausar Reel'});
reel.addEventListener('pause',()=>{play.textContent=reel.ended?'↻  Repetir Reel':'▶  Seguir viendo'});
reel.addEventListener('ended',()=>{play.textContent='↻  Repetir Reel'});
document.querySelector('#hint').hidden=false;
for(const link of document.querySelectorAll('[data-t]'))link.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  reel.focus({preventScroll:true});
  playAt(Number(link.dataset.t));
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)clips.forEach(v=>v.pause())});

// Usar el enlace público fijo, sin copiar parámetros ni fragmentos del visitante.
const canonical=document.querySelector('link[rel="canonical"]').href;
for(const button of document.querySelectorAll('[data-share]')){
  const box=button.closest('.actions,.compare');
  const feedback=box.querySelector('.share-result');
  const comparison=box.id==='comparar';
  const data={
    url:canonical+(comparison?'#comparar':''),
    title:comparison?'Seguí la flecha · El mismo tiro, dos cortes | Área de Lucha':document.title
  };
  let native=typeof navigator.share==='function';
  try{if(native&&navigator.canShare)native=navigator.canShare(data)}catch{native=false}
  const action=native?'Compartir '+button.dataset.share:'Copiar enlace';
  if(!native)button.setAttribute('aria-label',action+(comparison?' a la comparación':' al proyecto'));
  button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="5" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8 11 7-5M8 13l7 5"/></svg>';
  button.append(action);
  button.hidden=false;
  let timer;
  button.addEventListener('click',async()=>{
    clearTimeout(timer);
    feedback.replaceChildren();
    try{
      if(native){await navigator.share(data);return}
      await navigator.clipboard.writeText(data.url);
      feedback.textContent='Enlace copiado';
      timer=setTimeout(()=>feedback.replaceChildren(),3500);
    }catch(error){
      if(error.name==='AbortError')return;
      const field=document.createElement('input');
      field.type='text';
      field.readOnly=true;
      field.value=data.url;
      field.setAttribute('aria-label',comparison?'Enlace a la comparación':'Enlace al proyecto');
      feedback.append('Copiá este enlace para compartirlo.',field);
      field.focus();
      field.select();
    }
  });
}
