/* Estrellas proyectadas en perspectiva, controles por puntero y gravedad al tocar.
   El lienzo no captura gestos. En la web se detiene al terminar la inercia. */
(() => {
  const intro = document.querySelector('#intro-adl');
  const video = intro?.querySelector('video');
  const sky = document.querySelector('.cielo-adl');
  const canvas = document.querySelector('.polvo-adl');
  const ctx = canvas?.getContext('2d',{alpha:true});
  if (!sky || !ctx) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection;
  let quiet = reduce.matches, saving = !!connection?.saveData;
  const showing = () => intro && !intro.hidden;
  const clamp = (v,lo,hi) => Math.min(hi, Math.max(lo,v));
  const wrap = v => v-Math.floor(v);
  const colors = ['#defaff','#5cddff','#f5c0e2','#bdd6ff','#ff83ad'];
  const stars = Array.from({length:480},(_,i)=>({
    x:Math.random()-.5, y:Math.random()-.5, z:Math.random(),
    phase:Math.random()*6.28, weight:.34+Math.pow(Math.random(),3)*1.18,
    color:colors[i%colors.length]
  }));
  let w=1,h=1,lens=1,view=0,shift=0,t0=0,raf=0,until=0,travel=0;
  let x=0,y=0,aimX=0,aimY=0,drag=null,bursts=[],lastMove=0;
  let prevX=0,prevY=0,pressure=0;
  const active=()=>!quiet && !saving && !document.hidden;
  const wake=(ms=1450)=>{
    if (!active()) return;
    until=Math.max(until,performance.now()+ms);
    if (!raf) raf=requestAnimationFrame(frame);
  };
  function measure(){
    if(!active())return;
    w=canvas.clientWidth||innerWidth;
    h=canvas.clientHeight||innerHeight;
    const dpr=Math.min(1.55,devicePixelRatio||1,Math.sqrt(2250000/(w*h)));
    const width=Math.round(w*dpr),height=Math.round(h*dpr);
    if(canvas.width!==width)canvas.width=width;
    if(canvas.height!==height)canvas.height=height;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    lens=Math.max(w,h);
    shift=view=scrollY;
    wake();
  }
  function reset(){
    cancelAnimationFrame(raf);
    raf=0; t0=0; until=0; bursts=[]; drag=null; pressure=0;
    if(!active()){
      // Soltar el búfer de pantalla completa al pausar la escena.
      if(canvas.width!==1)canvas.width=1;
      if(canvas.height!==1)canvas.height=1;
    }
    sky.style.removeProperty('transform');
    intro?.style.removeProperty('--orbita');
    intro?.style.removeProperty('--fondo-x');
    intro?.style.removeProperty('--fondo-y');
    intro?.classList.remove('arrastrando');
    if(active())measure();
  }
  function arc(b,age) {
    const fade=(1-age)**2;
    const d=(.04+age*.68)*Math.min(w,h);
    const tint= b.cx>w*.5 ? '60,209,255':'255,81,148';
    const g=ctx.createRadialGradient(b.cx,b.cy,0,b.cx,b.cy,d);
    g.addColorStop(0,'rgba(248,250,255,'+(.24*fade)+')');
    g.addColorStop(.31,'rgba('+tint+','+(.15*fade)+')');
    g.addColorStop(1,'rgba('+tint+',0)');
    ctx.fillStyle=g;
    ctx.fillRect(b.cx-d,b.cy-d,d*2,d*2);
    for(let i=0;i<34;i++){
      const a=i*2.39996+age*1.08;
      const r=d*(.31+wrap(i*.713)*.65);
      const px=b.cx+Math.cos(a)*r,py=b.cy+Math.sin(a)*r;
      ctx.globalAlpha=fade*(.42+.56*wrap(i*.53));
      ctx.strokeStyle=colors[i%5];ctx.lineWidth=1.15;
      ctx.beginPath();ctx.moveTo(px,py);
      ctx.lineTo(px+Math.cos(a+.69)*r*.127,py+Math.sin(a+.69)*r*.127);ctx.stroke();
    }
    ctx.globalAlpha=1;
  }
  function frame(now){
    raf=0;
    if(!active())return;
    const film=showing();
    const dt=Math.min(.055,Math.max(.001,(now-t0)/1000));
    if(t0 && dt<(film?.014:.031)){
      raf=requestAnimationFrame(frame);
      return;
    }
    t0=now;
    const instant=film?video.currentTime:0;
    if(now-lastMove>850&&!drag){aimX=0;aimY=0;}
    const ease=1-Math.exp(-dt*(drag?15:6.4));
    x+=(aimX-x)*ease;y+=(aimY-y)*ease;
    const left=view-shift;
    shift+=left*(1-Math.exp(-dt*7));
    const speed=clamp(Math.abs(left)/340,0,1);
    const rush=film?clamp((instant-5.86)*1.54,0,1):0;
    pressure*=Math.exp(-dt*3.45);
    travel+=dt*(film?.072+.5*rush+.27*pressure:.003+.023*speed);
    const pageTurn=Math.sin(shift*.00079);
    sky.style.transform='translate3d('+(-x*1.9+pageTurn*2)+'%,'+(-y*1.5+Math.cos(shift*.00077)*3.5)+'%,0) scale(1.035)';
    if(film){
      // Acercamiento y giro suave mientras el símbolo queda centrado al final.
      const hold=1-.85*clamp((instant-3.42)*1.87,0,1);
      const spin=(x*8+pressure*.9)*hold;
      const magnify=1+(.052*Math.abs(x)+.032*pressure)*hold;
      intro.style.setProperty('--fondo-x',(-x*3.1)+'%');
      intro.style.setProperty('--fondo-y',(-y*2.6)+'%');
      intro.style.setProperty('--orbita','translate3d('+x*3.0*hold+'%,'+y*2.8*hold+'%,0) rotate('+spin+'deg) scale('+magnify+')');
    }
    ctx.clearRect(0,0,w,h);
    const spin=x*.12+pageTurn*.16+travel*.56;
    const ca=Math.cos(spin),sa=Math.sin(spin);
    const count=Math.min(stars.length,Math.round((w*h/5400+115)*(film?1.6:.94)));
    const drift=clamp((Math.abs(prevX-x)+Math.abs(prevY-y))*7,0,.7);
    prevX=x;prevY=y;
    const bounds=film ? Math.min(w,h)*(.12+.19*clamp(instant/3.4,0,1)) : 0;
    for(let i=0;i<count;i++){
      const s=stars[i], z=wrap(s.z-travel);
      const depth=1/(z+.29);
      const hx=lens*(s.x*1.3-.058*x)*depth;
      const hy=lens*((wrap(s.y+.5-shift*.000046)-.5)*1.3-.045*y)*depth;
      let dx=hx*ca-hy*sa,dy=hx*sa+hy*ca;
      const r=Math.sqrt(dx*dx+dy*dy);
      if(film && r<bounds && rush<.2)continue;
      let px=w*.5+dx,py=h*.5+dy;
      if(px<0||px>w||py<0||py>h||(film&&py<76))continue;
      let power=1;
      for(const b of bursts){
        const a=(now-b.time)*.001;
        const gap=Math.hypot(px-b.cx,py-b.cy);
        const wave=Math.exp(-(((gap-a*Math.min(w,h)*.6)/58)**2))*Math.max(0,1-a);
        px+=(px-b.cx)*wave*.28;py+=(py-b.cy)*wave*.28;
        power+=wave;
      }
      const glow=clamp(Math.min(z,1-z)*12,0,1);
      const twinkle=.77+.23*Math.sin(s.phase+now*.0028);
      ctx.globalAlpha=Math.min(.95,twinkle*glow*power*(film?.88:.77));
      const radius=clamp(s.weight*depth*.64,.42,1.85);
      const blur=((rush*.12+pressure*.054+drift*.03)*(film?1:.12))*depth;
      if(blur>.005){
        ctx.lineWidth=radius*.91;
        ctx.strokeStyle=s.color; ctx.beginPath();ctx.moveTo(px,py);
        ctx.lineTo(px-dx*blur,py-dy*blur);ctx.stroke();
      }else{
        ctx.fillStyle=s.color;
        ctx.beginPath();ctx.arc(px,py,radius,0,Math.PI*2);ctx.fill();
      }
    }
    ctx.globalAlpha=1;
    bursts=bursts.filter(b=>now-b.time<1050);
    for(const b of bursts)arc(b,(now-b.time)/1050);
    if(film||now<until||drag)raf=requestAnimationFrame(frame);
    else t0=0;
  }
  function pointer(e){
    if(!active()||!e.isPrimary||document.querySelector('dialog[open]'))return;
    lastMove=performance.now();
    if(drag && e.pointerId===drag.id){
      aimX=clamp((e.clientX-drag.x)*3/w+drag.start,-1,1);
      aimY=clamp((e.clientY-drag.y)*1.7/h,-1,1);
    }else{
      aimX=clamp(e.clientX*2/w-1,-1,1);
      aimY=clamp(e.clientY*2/h-1,-1,1);
    }
    wake(2100);
  }
  function release(){
    if(!drag)return;
    drag=null;aimX=aimY=0;intro?.classList.remove('arrastrando');wake();
  }
  window.addEventListener('pointerdown',e=>{
    if(!active()||!e.isPrimary||e.button!==0||e.target.closest('button,a,input,select,dialog,summary,iframe,video'))return;
    if(showing()){
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:x};
      intro.classList.add('arrastrando');pressure=1;
    }
    if(showing()||e.target.closest('.hero')){
      bursts.push({cx:e.clientX,cy:e.clientY,time:performance.now()});
      bursts=bursts.slice(-3);
    }
    pointer(e);
  },{passive:true});
  window.addEventListener('pointermove',pointer,{passive:true});
  for(const e of ['pointerup','pointercancel','blur'])window.addEventListener(e,release,{passive:true});
  window.addEventListener('scroll',()=>{view=scrollY;wake(1350)},{passive:true});
  window.addEventListener('resize',measure,{passive:true});
  window.addEventListener('adl-portada',()=>{release();bursts=[];pressure=0;wake(2250)});
  document.addEventListener('visibilitychange',reset);
  reduce.addEventListener?.('change',event=>{
    quiet = event.matches;
    reset();
  });
  connection?.addEventListener?.('change',()=>{
    if (saving === !!connection.saveData) return;
    saving = !!connection.saveData;
    reset();
  });
  reset();
})();
