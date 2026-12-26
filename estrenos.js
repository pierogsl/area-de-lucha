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
    ['hsiHgbebuLE',['SzS4Qtw0TK4',196]],
    ['EmvK5Zi3YKw',['SzS4Qtw0TK4',45]],
    ['nWjjRHF9e0k',['jV_TuZFU63I',232]],
    ['JM_jbjBfSF8',['GCpLliESKks',155]]
  ]);
  // Se exige fecha argentina y tema para las publicaciones anunciadas.
  // Ningún ID de un Short privado se inserta en la página.
  const agenda = [
    ['2026-12-26', /patín.*sonre.*pista/i, 'RJ5fG-e5OBs',3867],
    ['2026-12-26', /giro bajo.*cámara lenta/i, 'ZBwcYy1bMZI',199],
    ['2026-12-28', /plan de pelea.*camila reynoso/i,'9G58E5zS75c',3266],
    ['2026-12-30', /torneos.*wellness.*antonella lasorsa/i,'Z8iFdiO1k18',1759]
  ];
  function largo(v) {
    if (!v.corto) return;
    if (fijos.has(v.id)) return fijos.get(v.id);
    const dia = new Date(Date.parse(v.fecha)-3*3600000).toISOString().slice(0,10);
    return agenda.find(([d,re])=>d===dia && re.test(v.titulo.normalize('NFC')))?.slice(2);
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
  let ultima = '', pendiente;
  function mostrar(datos) {
    if (datos?.canal!==canal || !Array.isArray(datos.videos) || datos.videos.length>15) return;
    const conocidos = new Set();
    const items = datos.videos.filter(v=>{
      if (!v || typeof v.id!=='string' || !/^[\w-]{11}$/.test(v.id) || conocidos.has(v.id) ||
        typeof v.titulo!=='string' || !v.titulo.trim() || v.titulo.length>240 ||
        typeof v.corto!=='boolean' || !Number.isFinite(Date.parse(v.fecha)) || Date.parse(v.fecha)>Date.now()) return false;
      conocidos.add(v.id);
      return true;
    }).sort((a,b)=>Date.parse(b.fecha)-Date.parse(a.fecha));
    if (items.length<4 || JSON.stringify(items)===ultima) return;
    if (bloque.contains(document.activeElement) || recientes.open) { pendiente=datos; return; }
    pendiente=null;
    ultima=JSON.stringify(items);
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
      const txt=await r.text();
      if(txt.length<=24000) mostrar(JSON.parse(txt));
    } catch { proximo=Date.now()+5*60000; }
    finally { clearTimeout(limite); }
  }
  bloque.addEventListener('focusout',()=>setTimeout(()=>{if (pendiente) mostrar(pendiente)},0));
  recientes.addEventListener('toggle',()=>{if (!recientes.open && pendiente) mostrar(pendiente)});
  document.addEventListener('visibilitychange',actualizar);
  window.addEventListener('pageshow',actualizar);
  setInterval(actualizar,15*60000);
  actualizar();
})();
