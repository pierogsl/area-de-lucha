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
