// El contenido de respaldo está en el HTML. La fuente es un índice solo de datos,
// actualizado en la rama estrenos-adl desde el feed público de nuestro canal.
(() => {
  'use strict';
  const canal = 'UC7LbuVPc-cIc6lLT0dtv2FQ';
  const fuente = 'https://raw.githubusercontent.com/pierogsl/area-de-lucha/estrenos-adl/estrenos.json';
  const bloque = document.getElementById('estrenos');
  if (!bloque || !window.fetch) return;
  const principal = bloque.querySelector('#estreno-link');
  const momento = bloque.querySelector('#estreno-largo');
  const lista = bloque.querySelector('ol');
  const recientes = bloque.querySelector('details');
  const fijos = new Map([
    ['hsiHgbebuLE',['SzS4Qtw0TK4',197]],
    ['EmvK5Zi3YKw',['SzS4Qtw0TK4',63]],
    ['nWjjRHF9e0k',['jV_TuZFU63I',404]],
    ['JM_jbjBfSF8',['GCpLliESKks',579]]
  ]);
  const esId = id => typeof id==='string' && /^[\w-]{11}$/.test(id);
  function fechaPublica(fecha) {
    if (typeof fecha!=='string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|\+00:00)$/.test(fecha)) return false;
    const t=Date.parse(fecha);
    return Number.isFinite(t) && t<=Date.now() && new Date(t).toISOString().slice(0,10)===fecha.slice(0,10);
  }
  // La pareja red + ID identifica el recorte. Un título repetido, una fecha
  // prevista o dos tiempos contradictorios nunca deciden un enlace.
  function cotejados(filas,videos) {
    const tipos=new Map(videos.map(v=>[v.id,v.corto]));
    const unicos=new Map();
    for (const f of filas) {
      if (!f || !['instagram','youtube'].includes(f.red) || !esId(f.id) || !esId(f.largo) ||
          tipos.get(f.largo) || f.red==='youtube' && (f.id===f.largo || tipos.get(f.id)===false) ||
          !Number.isSafeInteger(f.segundo) || f.segundo<0 || !fechaPublica(f.fecha) ||
          typeof f.titulo!=='string' || !f.titulo.trim() || [...f.titulo].length>140) continue;
      const k=f.red+':'+f.id, previo=unicos.get(k);
      if (!unicos.has(k)) unicos.set(k,f);
      else if (previo && (f.largo!==previo.largo || f.segundo!==previo.segundo)) unicos.set(k,null);
    }
    return [...unicos.values()].filter(Boolean).sort((a,b)=>Date.parse(b.fecha)-Date.parse(a.fecha));
  }
  const reloj = t => (t>=3600 ? Math.floor(t/3600)+':' : '')+
    String(Math.floor(t/60)%60).padStart(t>=3600?2:1,'0')+':'+String(t%60).padStart(2,'0');
  function enlazar(a, v) {
    a.href = 'https://www.youtube.com/'+(v.corto?'shorts/':'watch?v=')+v.id;
    a.dataset.adlPaso = 'estreno';
    a.dataset.adlVideo = v.id;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    (a.querySelector('span') || a).textContent = v.titulo;
    a.setAttribute('aria-label',(v.corto?'Ver Short':'Ver video')+' en YouTube · '+v.titulo);
  }
  function enlazarLargo(link, [id, t]) {
    link.href = 'https://www.youtube.com/watch?v='+id+'&t='+t+'s';
    link.dataset.adlPaso = 'momento';
    link.dataset.adlVideo = id;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Ver el largo desde '+reloj(t);
  }
  const origen=document.getElementById('desde-instagram');
  const tarjetas=new Map();
  for (const a of document.querySelectorAll('.origen-lista [data-adl-paso="momento"]')) {
    const t=new URL(a.href).searchParams.get('t');
    if (t) tarjetas.set(a.dataset.adlVideo+':'+parseInt(t,10),a);
  }
  const recortes=document.createElement('details');
  recortes.id='recortes';
  const resumen=document.createElement('summary');
  const grupos=document.createElement('ol');
  recortes.append(resumen,grupos);
  function aplicarInicio(a) {
    const inicio=origen.querySelector('.origen-inicio')?.getAttribute('aria-pressed')==='true';
    const t=Number(a.dataset.segundo);
    a.href='https://www.youtube.com/watch?v='+a.dataset.adlVideo+(inicio?'':'&t='+t+'s');
    a.dataset.adlPaso=inicio?'inicio':'momento';
    a.querySelector('span').textContent='Ver el largo desde '+reloj(inicio?0:t);
  }
  function filtrar() {
    recortes.hidden=!!origen.querySelector('[data-ver]:not([data-ver="todos"])[aria-pressed="true"]');
    if (recortes.hidden) recortes.open=false;
  }
  origen?.addEventListener('click',e=>{
    if (e.target.closest('.origen-inicio')) grupos.querySelectorAll('[data-segundo]').forEach(aplicarInicio);
    if (e.target.closest('[data-ver]')) filtrar();
  });
  function actualizarRecortes(filas) {
    if (!origen) return;
    const porMomento=new Map();
    for (const f of filas) {
      const clave=f.largo+':'+f.segundo;
      if (!porMomento.has(clave)) porMomento.set(clave,[]);
      porMomento.get(clave).push(f);
    }
    for (const [clave,a] of tarjetas) a.classList.toggle('en-recortes',porMomento.has(clave));
    if (!porMomento.size) { recortes.remove(); grupos.replaceChildren(); return; }
    const contenido=document.createDocumentFragment();
    for (const redes of porMomento.values()) {
      const primero=redes[0];
      const fila=document.createElement('li');
      const largo=document.createElement('a');
      largo.target='_blank';
      largo.rel='noopener noreferrer';
      largo.dataset.adlVideo=primero.largo;
      largo.dataset.segundo=String(primero.segundo);
      largo.append(primero.titulo,document.createElement('span'));
      aplicarInicio(largo);
      const originales=document.createElement('div');
      const numeros={instagram:0,youtube:0};
      for (const f of redes) {
        const link=document.createElement('a');
        if (f.red==='instagram') {
          link.href='https://www.instagram.com/areadelucha/reel/'+f.id+'/';
          link.textContent='Reel';
        } else {
          enlazar(link,{id:f.id,titulo:f.titulo,corto:true});
          link.textContent='Short';
        }
        const numero=++numeros[f.red];
        if (numero>1) link.textContent+=' '+numero;
        link.target='_blank';
        link.rel='noopener noreferrer';
        link.setAttribute('aria-label','Ver '+link.textContent+' · '+f.titulo);
        originales.append(link);
      }
      fila.append(largo,originales);
      contenido.append(fila);
    }
    resumen.textContent='Reels y Shorts recientes';
    grupos.replaceChildren(contenido);
    filtrar();
    if (!recortes.isConnected) origen.querySelector('.origen-lista')?.before(recortes);
  }
  let ultima = '', pendiente;
  function mostrar(datos) {
    if (datos?.canal!==canal || !Array.isArray(datos.videos) || datos.videos.length>15 ||
        ('momentos' in datos && (!Array.isArray(datos.momentos) || datos.momentos.length>250))) return false;
    const conocidos = new Set();
    const items = datos.videos.filter(v=>{
      if (!v || !esId(v.id) || conocidos.has(v.id) ||
        typeof v.titulo!=='string' || !v.titulo.trim() || v.titulo.length>240 ||
        typeof v.corto!=='boolean' || !Number.isFinite(Date.parse(v.fecha)) || Date.parse(v.fecha)>Date.now()) return false;
      conocidos.add(v.id);
      return true;
    }).sort((a,b)=>Date.parse(b.fecha)-Date.parse(a.fecha));
    if (items.length<4) return false;
    const filas=cotejados(datos.momentos || [],items);
    const firma=JSON.stringify([items,filas,'momentos' in datos]);
    if (firma===ultima) { pendiente=null; return true; }
    if (bloque.contains(document.activeElement) || recientes.open ||
        recortes.contains(document.activeElement) || recortes.open) { pendiente=datos; return true; }
    pendiente=null;
    const cortos='momentos' in datos ?
      new Map(filas.filter(f=>f.red==='youtube').map(f=>[f.id,[f.largo,f.segundo]])) : fijos;
    const largo=v=>v.corto && cortos.get(v.id);
    const [primero,...otros] = items;
    enlazar(principal,primero);
    const salto = largo(primero);
    momento.hidden = !salto;
    if (salto) enlazarLargo(momento,salto);
    else { momento.removeAttribute('href'); delete momento.dataset.adlVideo; }
    const fragmento = document.createDocumentFragment();
    for (const v of otros) {
      const li=document.createElement('li'), link=document.createElement('a');
      enlazar(link,v);
      const fecha=document.createElement('time');
      fecha.dateTime=v.fecha;
      fecha.textContent=new Date(v.fecha).toLocaleDateString('es-AR',{day:'numeric',month:'short',timeZone:'America/Argentina/Buenos_Aires'})+' · '+(v.corto?'Short':'Video');
      li.append(fecha,link);
      const asociado=largo(v);
      if (asociado) {
        const otro=document.createElement('a');
        enlazarLargo(otro,asociado);
        li.append(otro);
      }
      fragmento.append(li);
    }
    lista.replaceChildren(fragmento);
    actualizarRecortes(filas);
    ultima=firma;
    return true;
  }
  let proximo = 0;
  async function actualizar() {
    if (document.hidden || Date.now()<proximo) return;
    proximo=Date.now()+15*60000;
    const abort = new AbortController();
    const limite = setTimeout(()=>abort.abort(),8000);
    try {
      const r=await fetch(fuente,{signal:abort.signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
      if(!r.ok) throw Error();
      const bytes=await r.arrayBuffer();
      if (bytes.byteLength>128*1024 || !mostrar(JSON.parse(new TextDecoder().decode(bytes)))) throw Error();
    } catch { proximo=Date.now()+5*60000; }
    finally { clearTimeout(limite); }
  }
  const retomar=()=>{if (pendiente) mostrar(pendiente)};
  for (const zona of [bloque,recortes]) zona.addEventListener('focusout',()=>setTimeout(retomar,0));
  for (const panel of [recientes,recortes]) panel.addEventListener('toggle',retomar);
  document.addEventListener('visibilitychange',actualizar);
  window.addEventListener('pageshow',actualizar);
  setInterval(actualizar,5*60000);
  actualizar();
})();
