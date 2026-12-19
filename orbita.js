/* El emblema y las cinco piezas comparten un eje. La distancia, el giro y la
   perspectiva dependen del scroll real. No se capturan la rueda ni los gestos. */
(() => {
  'use strict';
  const section = document.getElementById('orbita');
  const stage = section.querySelector('.orbita-escena');
  const canvas = stage.querySelector('canvas');
  const links = stage.querySelector('.specials');
  const target = document.getElementById('historias');
  const jump = stage.querySelector('.orbita-saltar');
  const replay = stage.querySelector('.orbita-volver');
  const accessible = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), (max-height: 365px)');
  if (!window.IntersectionObserver || !window.ResizeObserver || !('inert' in links) ||
      !CSS.supports('container-type','size') || !CSS.supports('height','1svh')) return;
  const connection = navigator.connection;
  const revealAt = .84;
  const tau = 2 * Math.PI;
  const clamp = x => Math.min(1,Math.max(0,x));
  function ramp(a,b,v) {
    const t = clamp((v-a)/(b-a));
    return t*t*(3-2*t);
  }

  // Malla de revolución con caras, cantos biselados y paneles independientes.
  // Cada vértice guarda posición, normal, número de aro y tipo de superficie.
  function geometry() {
    const data = [], light = [];
    let layer = 0;
    const add = (r,a,z,nr,nz,mat) => {
      const x = Math.cos(a), y = Math.sin(a);
      data.push(r*x,r*y,z,nr*x,nr*y,nz,layer,mat);
    };
    function part(ri,ro,z,h,start,end,mat,bevel=0) {
      const steps = Math.max(1,Math.ceil((end-start)*28));
      const face = (r,s,u,v,nr,nz,metal) => {
        for(let i=0;i<steps;i++){
          const a=start+(end-start)*i/steps, b=start+(end-start)*(i+1)/steps;
          add(r,a,u,nr,nz,metal); add(s,a,v,nr,nz,metal); add(s,b,v,nr,nz,metal);
          add(r,a,u,nr,nz,metal); add(s,b,v,nr,nz,metal); add(r,b,u,nr,nz,metal);
        }
      };
      const back=z-h;
      face(ri+bevel,ro-bevel,z,z,0,1,mat);
      face(ro,ro,back,z-bevel,1,0,mat);
      if(ri>0) face(ri,ri,z-bevel,back,-1,0,mat);
      if(bevel>0){
        face(ro-bevel,ro,z,z-bevel,.707,.707,1);
        face(ri,ri+bevel,z-bevel,z,-.707,.707,1);
      }
      if(end-start<tau-.0001) {
        for(const [a,d] of [[start,-1],[end,1]]){
          const x = Math.cos(a), y = Math.sin(a);
          for(const [r,v] of [[ri,back],[ro,back],[ro,z],[ri,back],[ro,z],[ri,z]])
            data.push(r*x,r*y,v,-d*y,d*x,0,layer,mat);
        }
      }
    }
    function ring(ri,ro,z,h,mat,b=0) {part(ri,ro,z,h,0,tau,mat,b)}
    function cuts(n,frac,fn) {
      for(let i=0;i<n;i++) fn(i*tau/n,(i+frac)*tau/n,i);
    }
    // Franja emisora y halo con profundidad. Los puntos se dibujan después del metal.
    function lamp(ri,ro,z,a,b,color,glow) {
      part(ri,ro,z,.008,a,b,color);
      const n=Math.ceil((b-a)*18);
      for(let j=0;j<=n;j++) {
        const t=a+(b-a)*j/n;
        light.push(ro*Math.cos(t),ro*Math.sin(t),z+.012,glow,0,0,layer,color);
      }
    }
    // Corona exterior de titanio, con 24 segmentos de protección.
    ring(.888,1.003,-.014,.106,0,.01);
    ring(.994,1.014,.018,.067,1,.005);
    cuts(24,.965,(a,b,i)=>{
      part(.918,.991,.028,.051,a,b,i%3===0?.85:.42,.007);
      if(i%3===0) part(.939,.98,.032,.009,a+.06,b-.06,0);
      lamp(.898,.91,.021,a,b,i>=6&&i<18?3:2,.19);
    });
    cuts(144,.57,(a,b,i)=>part(.944,i%6===0?.98:.963,.035,.009,a,b,i%6===0?4:.12));
    // Los filos del impulsor se alternan con las ranuras.
    layer=1;
    ring(.766,.799,.008,.081,.32,.006);
    ring(.859,.883,.017,.096,.68,.007);
    cuts(84,.55,(a,b,i)=>{
      part(.794,.864,.009,.065,a,b,i%7===0?.9:.42,.004);
      if(i%7===0) lamp(.803,.855,.016,a,b,i%14===0?3:2,.13);
    });
    // Núcleo negro, bisel y anillo de luz.
    layer=2;
    ring(0,.559,-.031,.101,-1);
    ring(.532,.566,-.014,.135,.27,.006);
    ring(.555,.583,0,.09,.93,.006);
    cuts(4,.984,(a,b,i)=>lamp(.538,.547,.006,a,b,i===1||i===2?3:2,.225));
    // Dos coronas interiores contrarrotantes.
    layer=3;
    ring(.702,.755,.009,.102,.26,.007);
    cuts(12,.944,(a,b,i)=>{
      part(.707,.753,.036,.055,a,b,.8,.006);
      lamp(.71,.724,.04,a+.025,b-.025,i<3||i>8?2:3,.22);
    });
    layer=4;
    ring(.59,.683,.016,.093,.31,.01);
    cuts(36,.915,(a,b,i)=>{
      part(.611,.678,.033,.034,a,b,i%3===0?.85:.46,.005);
      part(.617,.632,.034,.004,a+.028,b-.026,i%3===0?4:0);
    });
    ring(.583,.599,.025,.11,.95,.004);
    // Haz de plasma sobre el eje real del mecanismo. La profundidad oculta
    // partículas detrás de las piezas y permite verlas por el interior.
    for(let i=0;i<520;i++){
      const u=(i+.5)/520, z=(u-.5)*3.68;
      const a=u*29, r=.04+.024*Math.sin(a*1.6);
      light.push(r*Math.cos(a),r*Math.sin(a),z,i%3===0?.155:.04,0,0,5,z>0?2:3);
      if(i%3===0)light.push(0,0,z,.043,0,0,5,4);
      if(i%2===0) {
        const d=.12+.3*((i*.618034)%1);
        light.push(d*Math.cos(i),d*Math.sin(i),z,.018,0,0,5,i%6===0?4:z>0?2:3);
      }
    }
    // Polvo en perspectiva. La misma semilla permite deshacer el viaje exactamente.
    for(let i=0;i<760;i++) {
      const angle=i*2.39996323;
      const r=.41+3.1*((i*.75487766)%1);
      light.push(Math.cos(angle)*r,Math.sin(angle)*r,(i*.618034)%1,
        i%37===0?.071:.006+.011*(i%5)/5,0,0,6,i%7===0?4:i%2?2:3);
    }
    return [new Float32Array(data),new Float32Array(light)];
  }

  function renderer() {
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,
      stencil:false,powerPreference:'low-power',premultipliedAlpha:true});
    if(!gl) throw Error('Sin WebGL');
    const program=gl.createProgram();
    function shader(kind,source){
      const s=gl.createShader(kind);
      gl.shaderSource(s,source); gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program,s); gl.deleteShader(s);
    }
    shader(gl.VERTEX_SHADER,`
      attribute vec3 point,normal;
      attribute float layer,surface;
      uniform vec3 scale;
      uniform vec4 pose;
      uniform vec2 aim;
      varying vec3 n,pos;
      varying float mat,weight;
      mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
      void main(){
        float spread=pose.x;
        float t=pose.y;
        float roll=pose.z;
        float open=pose.w;
        mat=surface;
        weight=1.;
        vec3 p=point;
        n=normal;
        if(layer<5.5){
          float side=layer-2.;
          float alternate=mod(layer,2.)*2.-1.;
          float spin=alternate*t*(1.8+layer*.67)+side*.013;
          mat2 wheel=turn(spin);
          mat2 tilt=turn(-1.21*spread-aim.x);
          mat2 axis=turn(roll);
          p.xy=wheel*p.xy;
          n.xy=wheel*n.xy;
          if(layer>4.5) {
            weight=smoothstep(.24,.82,spread)*(.64+.25*sin(11.*p.z-t*30.));
            p.z*=spread;
          } else p.z+=side*(.025+spread*.865);
          p.xy*=1.+open*2.9;
          p.xz=tilt*p.xz;
          n.xz=tilt*n.xz;
          p.yz=turn(aim.y)*p.yz;
          n.yz=turn(aim.y)*n.yz;
          p.xy=axis*p.xy; n.xy=axis*n.xy;
        } else {
          p.xy=turn(t*(.04+point.z*.34))*p.xy;
          p.z=-2.5+point.z*4.3;
          p.xy*=1.+open*(.4+point.z);
          p.xy+=aim*(point.z-.25);
          weight=.5+.38*sin(10.*t+point.z*56.);
        }
        pos=p;
        float w=1.-p.z*.115;
        gl_Position=vec4(p.xy*scale.xy,-p.z*.13,w);
        gl_PointSize=max(1.5,normal.x*scale.z/w);
      }
    `);
    shader(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying vec3 n,pos;
      varying float mat,weight;
      uniform bool lights;
      void main(){
        vec3 blue=vec3(.0,.79,1.);
        vec3 red=vec3(1.,.006,.295);
        vec3 led=mat>3.5?vec3(.9,.97,1.):mat>2.5?red:blue;
        if(lights){
          float d=length(gl_PointCoord-.5)*2.;
          float a=pow(max(0.,1.-d),3.)*weight;
          gl_FragColor=vec4(led*a*1.38,a);
          return;
        }
        vec3 v=normalize(vec3(0.,0.,8.69)-pos);
        vec3 N=normalize(n);
        vec3 R=reflect(-v,N);
        float side=smoothstep(-.6,.6,pos.x-.29*pos.y);
        vec3 tint=mix(red,blue,side);
        float edge=pow(1.-abs(dot(N,v)),3.);
        float a=atan(pos.y,pos.x);
        float grain=.018*sin(113.*a+27.*pos.z)+.012*cos(269.*a);
        float soft=pow(abs(sin(a+R.y*2.2+R.x*1.4-.8)),6.);
        float strip=pow(abs(cos(a*2.+R.x*1.4+R.y*3.)),36.);
        float metal=(.09+.22*soft+.31*strip+grain)*(.4+mat);
        vec3 col=vec3(.64,.73,.92)*metal+tint*(.085+edge*.44+soft*.19);
        col+=vec3(.48,.55,.67)*pow(abs(dot(N,normalize(vec3(.3,.6,.77)))),12.);
        if(mat<-.5) col=vec3(.005,.008,.025)+tint*.045*pow(min(1.,length(pos.xy)*1.7),4.);
        if(mat>1.5) col=led+vec3(.27,.24,.34);
        gl_FragColor=vec4(col,1.);
      }
    `);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error('Programa 3D');
    gl.useProgram(program);
    const fields=['point','normal','layer','surface'].map(key=>gl.getAttribLocation(program,key));
    const uniforms=['scale','pose','aim','lights'].map(key=>gl.getUniformLocation(program,key));
    const buffers=geometry().map(vertices=>{
      const id=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,id);
      gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
      return {id,count:vertices.length/8};
    });
    function draw(i,type){
      gl.bindBuffer(gl.ARRAY_BUFFER,buffers[i].id);
      fields.forEach((loc,j)=>{
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc,[3,3,1,1][j],gl.FLOAT,false,32,[0,12,24,28][j]);
      });
      gl.uniform1i(uniforms[3],i);
      gl.drawArrays(type,0,buffers[i].count);
    }
    return (w,h,r,p,x,y)=>{
      const f=ramp(0,.46,p)*(1-ramp(.53,.84,p));
      const portrait=w<h;
      const roll=(portrait?1.20:.31)*ramp(0,.42,p);
      const mid=portrait ? Math.min(.31*w,.177*h) : Math.min(.215*w,.299*h);
      const radius=r+(mid-r)*f;
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(uniforms[0],2*radius/w,2*radius/h,radius*canvas.width/w);
      gl.uniform4f(uniforms[1],f,p,roll,ramp(.54,.88,p));
      gl.uniform2f(uniforms[2],x*.15,y*.14);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      draw(0,gl.TRIANGLES);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE,gl.ONE);
      draw(1,gl.POINTS);
      gl.depthMask(true);
    };
  }

  let frame,visible=false,draw,failed=false,releaseTimer;
  let w=0,h=0,cw=1,ch=1,r=0,top=0,x=0,y=0,aimX=0,aimY=0,last=-1;
  // Los enlaces entrantes abren directamente en su destino. El navegador puede
  // resolver el fragmento recién en el primer cuadro después de pageshow.
  let arriving=!!location.hash && performance.getEntriesByType('navigation')[0]?.type==='navigate';
  if(arriving) {
    const root=document.documentElement;
    root.classList.add('ancla-inicial');
    function restore(){
      if(!arriving) return;
      arriving=false;
      root.classList.remove('ancla-inicial');
      removeEventListener('click',restore,true);
      request();
    }
    addEventListener('pageshow',()=>requestAnimationFrame(()=>requestAnimationFrame(restore)),{once:true});
    addEventListener('click',restore,{once:true,capture:true});
  }
  function measure(){
    w=stage.clientWidth; h=stage.clientHeight;
    top=parseFloat(getComputedStyle(stage).top)||0;
    const dpi=Math.min(devicePixelRatio||1,2,Math.sqrt(1560000/Math.max(1,w*h)));
    cw=Math.round(w*dpi); ch=Math.round(h*dpi);
    r=Math.min(.406*w,.337*h,480);
    stage.style.setProperty('--ancho-logo',r*.876+'px');
    last=-1;
    request();
  }
  // Reservar el lienzo grande solo al dibujar. Al alejarse se conserva la
  // geometría para el regreso sin retener una superficie de pantalla completa.
  function sizeCanvas(){
    if(releaseTimer) {clearTimeout(releaseTimer);releaseTimer=0;}
    if(canvas.width!==cw) canvas.width=cw;
    if(canvas.height!==ch) canvas.height=ch;
  }
  function releaseCanvas(){
    clearTimeout(releaseTimer);releaseTimer=0;
    if(canvas.width!==1) canvas.width=1;
    if(canvas.height!==1) canvas.height=1;
  }
  function idle(){
    if(!releaseTimer && canvas.width>1) releaseTimer=setTimeout(releaseCanvas,1500);
  }
  function request(){
    if(visible&&!arriving&&!frame&&!document.hidden&&section.classList.contains('activa')) frame=requestAnimationFrame(paint);
  }
  // Guardar el foco antes de ocultar controles. Si el lector ya se desplazó
  // a otra sección, un enlace que quedó enfocado no debe traerlo de vuelta.
  function visibleFocus(){
    const f=document.activeElement;
    if(!section.contains(f)) return null;
    const b=f.getBoundingClientRect();
    const header=document.querySelector('.header')?.getBoundingClientRect().bottom||0;
    const dock=document.querySelector('.atajos')?.getBoundingClientRect().top||innerHeight;
    return b.width && b.height && b.right>0 && b.left<innerWidth &&
      b.bottom>header && b.top<Math.min(innerHeight,dock) ? f : null;
  }
  function paint(){
    frame=0;
    if(!visible||!w||!h||document.hidden) return;
    const box=section.getBoundingClientRect();
    const p=clamp((top-box.top)/Math.max(1,box.height-h));
    // El final del fundido coincide con la entrada de los enlaces en el orden de Tab.
    const ready=p>=revealAt;
    const moving=!ready && Math.abs(aimX-x)+Math.abs(aimY-y)>.003;
    if(p===last && !moving) return;
    if(p!==last) {
      const from=ready!==section.classList.contains('abierta') ? visibleFocus() : null;
      section.style.setProperty('--avance',p.toFixed(5));
      stage.style.setProperty('--apertura',ramp(.575,.92,p).toFixed(5));
      stage.style.setProperty('--marca',1-ramp(.05,.205,p));
      stage.style.setProperty('--guia',1-ramp(.16,.34,p));
      canvas.style.opacity=1-ramp(.60,revealAt,p);
      section.classList.toggle('abierta',ready);
      if(!ready && (from===replay || links.contains(from))) jump.focus({preventScroll:true});
      links.inert=!ready;
      if(ready && from===jump) links.querySelector('a').focus({preventScroll:true});
      last=p;
    }
    if(ready) {idle();return;}
    x+=(aimX-x)*.20; y+=(aimY-y)*.20;
    try {
      sizeCanvas();
      if(!draw) draw=renderer();
      draw(w,h,r,p,x,y);
      if(moving) request();
    } catch { stop(); }
  }
  function stop(){
    failed=true;
    configure();
  }
  function configure() {
    const on=!failed&&!accessible.matches&&!connection?.saveData;
    if(on===section.classList.contains('activa')) return;
    const from=visibleFocus();
    // También se puede estar leyendo las historias sin usar el teclado.
    // Si el ancla está a la vista, mantenerla al cambiar la altura del bloque.
    const anchor=(on?target:stage).getBoundingClientRect().top;
    const heading=document.querySelector('.header')?.getBoundingClientRect().bottom||0;
    const atStories=document.activeElement===document.body && (!on || location.hash==='#historias') &&
      Math.abs(anchor-heading)<3;
    section.classList.toggle('activa',on);
    if(on) {
      measure();
      if(links.contains(from)||atStories) toStories();
      else links.inert=true;
    } else {
      cancelAnimationFrame(frame);frame=0;last=-1;
      releaseCanvas();
      section.classList.remove('abierta');
      links.inert=false;
      if(from){
        const link=links.contains(from) ? from : links.querySelector('a');
        if(link!==document.activeElement) link.focus({preventScroll:true});
        link.scrollIntoView({behavior:'instant',block:'nearest'});
      } else if(atStories) toStories();
    }
  }
  function aim(a,b){aimX=a;aimY=b;request();}
  stage.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'&&visible&&section.classList.contains('activa')&&last<revealAt) {
      const box=stage.getBoundingClientRect();
      aim(2*(e.clientX-box.left)/w-1,2*(e.clientY-box.top)/h-1);
    }
  });
  stage.addEventListener('pointerleave',()=>aim(0,0));
  canvas.addEventListener('webglcontextlost',stop);
  // Saltar es inmediato, incluso en navegadores con scroll suave por defecto.
  function toStories(){
    target.scrollIntoView({behavior:'instant',block:'start'});
    request();
  }
  function onShortcut(e){
    if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||!section.classList.contains('activa')) return;
    e.preventDefault();
    const hash=e.currentTarget.hash;
    if(location.hash!==hash) history.pushState(null,'',hash);
    if(e.currentTarget===replay){
      // La navegación nativa a un ancla no enfocable abandonaría el teclado en body.
      // Durante la vuelta, paint transfiere el foco de Repetir a Saltar.
      aim(0,0);
      section.scrollIntoView({behavior:'smooth',block:'start'});
      return;
    }
    toStories();
    links.inert=false;
    links.querySelector('a').focus({preventScroll:true});
  }
  document.querySelectorAll('a[href="#historias"]').forEach(a=>a.addEventListener('click',onShortcut));
  window.addEventListener('hashchange',()=>{
    if(location.hash==='#historias'&&section.classList.contains('activa')) toStories();
  });
  replay.addEventListener('click',onShortcut);
  new IntersectionObserver(entries=>{
    visible=entries[entries.length-1].isIntersecting;
    if(visible) {last=-1;request();}
    else idle();
  },{rootMargin:'180px 0px'}).observe(section);
  new ResizeObserver(()=>{if(section.classList.contains('activa')) measure();}).observe(stage);
  accessible.addEventListener('change',configure);
  connection?.addEventListener?.('change',configure);
  addEventListener('scroll',request,{passive:true});
  addEventListener('pageshow',request);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) idle();
    else {last=-1;request();}
  });
  configure();
})();
