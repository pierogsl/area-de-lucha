(() => {
  'use strict';
  const bar = document.querySelector('.years');
  const links = [...bar.querySelectorAll('a')];
  const steps = links.map(a=>document.getElementById(a.hash.slice(1)));
  let active = -1, pending = false;
  function update(){
    pending = false;
    const mark = document.querySelector('.header').offsetHeight + (getComputedStyle(bar).position==='sticky' ? bar.offsetHeight : 0) + Math.min(180,innerHeight*.20);
    const next = steps.reduce((current,el,n)=>el.getBoundingClientRect().top<=mark?n:current,0);
    if(next===active) return;
    active = next;
    links.forEach((link,i)=>{
      if(i===next) link.setAttribute('aria-current','step');
      else link.removeAttribute('aria-current');
    });
  }
  function onScroll(){
    if(!pending){ pending=true;requestAnimationFrame(update); }
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onScroll);
  window.addEventListener('pageshow',onScroll);
  update();
  const quiz=document.querySelector('.quiz');
  const choices=[...quiz.querySelectorAll('button')];
  const result=quiz.querySelector('[role=status]');
  const answer=quiz.querySelector('.answer').textContent;
  choices.forEach(button=>button.addEventListener('click',()=>{
    choices.forEach(b=>b.setAttribute('aria-pressed',String(button===b)));
    result.textContent=button.hasAttribute('data-correct') ? '¡Acertaste! '+answer : 'Esa no era. Podés probar de nuevo.';
  }));
  quiz.hidden=false;
})();
