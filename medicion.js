// Contadores públicos agregados. Una activación cuenta en una sola categoría.
(() => {
  'use strict';
  const pasos = ['estreno','momento','inicio','salida','suscribir'];
  const esVideo = id => typeof id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(id);
  async function clave(paso, video = '') {
    if (!(video ? pasos.includes(paso) && esVideo(video) : ['selector','suscribir'].includes(paso)))
      throw new Error('Acción o video incorrectos');
    // Misma clave para todo el público. No entra ningún dato del visitante.
    const data = new TextEncoder().encode('areadelucha.com/portada/v1/' + paso + '/' + video);
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256',data));
    return Array.from(hash.slice(0,12),n => n.toString(16).padStart(2,'0')).join('');
  }
  // El lector privado importa exactamente la misma definición de cada contador.
  if (typeof document === 'undefined') {
    if (typeof module !== 'undefined') module.exports = {pasos, clave, esVideo};
    return;
  }
  const bloque = document.getElementById('desde-instagram');
  if (!bloque || bloque.querySelector('.adl-medicion') || window.top !== window ||
      !window.crypto?.subtle || !window.fetch || location.pathname !== '/') return;

  const excluido = () => location.origin !== 'https://www.areadelucha.com' ||
    new URLSearchParams(location.search).has('prueba') || navigator.webdriver ||
    /bot\b|crawler|spider|unfurl|preview|facebookexternalhit|whatsapp|slack-imgproxy/i.test(navigator.userAgent);
  const privacidad = () => navigator.globalPrivacyControl || navigator.doNotTrack === '1' ||
    window.doNotTrack === '1' || navigator.doNotTrack === 'yes';
  const panel = document.createElement('details');
  panel.className = 'adl-medicion';
  const resumen = document.createElement('summary');
  resumen.textContent = 'Medición opcional';
  const aviso = document.createElement('p');
  aviso.id = 'adl-aviso-medicion';
  const opcion = document.createElement('input');
  opcion.type = 'checkbox';
  opcion.autocomplete = 'off';
  opcion.checked = false;
  opcion.setAttribute('aria-describedby',aviso.id);
  const etiqueta = document.createElement('label');
  etiqueta.append(opcion,'Permitir el recuento de clics en esta portada');
  panel.append(resumen,aviso,etiqueta);
  bloque.append(panel);
  const prueba = excluido();
  let permiso = false;
  function reiniciar() {
    permiso = false;
    opcion.checked = false;
    opcion.disabled = Boolean(privacidad() || prueba);
    aviso.textContent = privacidad() ? 'Tu navegador pidió que no se mida esta visita.' :
      prueba ? 'Medición desactivada en esta vista de prueba.' :
      'Si aceptás, al elegir un Reel, un estreno, un video o Suscribite, enviamos a Count API un código común por acción y video. El servicio recibe tu IP y datos técnicos de conexión. Los totales son públicos y permanentes. No usamos cookies ni identificadores de visitante. Desmarcá la opción para dejar de enviar clics.';
  }
  reiniciar();
  opcion.addEventListener('click',e=>{
    permiso = e.isTrusted && opcion.checked && !opcion.disabled;
    if (!permiso) opcion.checked = false;
    else preparar();
  });
  window.addEventListener('pageshow',e=>{if(e.persisted) reiniciar()});
  window.addEventListener('pagehide',reiniciar);

  function destino(link) {
    if (!link) return '';
    const url = new URL(link.href);
    if (url.protocol !== 'https:') return '';
    if (url.hostname === 'youtu.be') return url.pathname.slice(1);
    if (url.hostname !== 'www.youtube.com' && url.hostname !== 'youtube.com') return '';
    return url.pathname === '/watch' ? url.searchParams.get('v') :
      url.pathname.startsWith('/shorts/') ? url.pathname.slice(8) : '';
  }
  function identificar(link) {
    if (link.matches('.acceso-ig[href="#desde-instagram"]')) return ['selector'];
    const {adlPaso:paso, adlVideo:video} = link.dataset;
    if (paso) {
      if (!['estreno','momento','inicio'].includes(paso) || !esVideo(video)) return;
      if (link.origin !== location.origin && video !== destino(link)) return;
      return [paso,video];
    }
    if (link.matches('a.subscribe,.seguir-episodio a') &&
        link.href === 'https://www.youtube.com/@areadelucha?sub_confirmation=1') {
      const id = link.closest('#player') && destino(document.getElementById('direct'));
      return ['suscribir', esVideo(id) ? id : ''];
    }
    if (link.matches('#direct,.origen-lista a,#ig-viewer .ig-destino,a.short-link')) {
      const id = destino(link);
      if (esVideo(id)) return ['salida',id];
    }
  }
  const recientes = new Map();
  // Resolver antes del clic evita perder la petición cuando el enlace cambia de página.
  const codigos = new Map();
  function preparar() {
    for (const link of document.querySelectorAll('a[href]')) {
      const accion = identificar(link);
      if (!accion || codigos.has(accion.join('/'))) continue;
      clave(...accion).then(key=>codigos.set(accion.join('/'),key)).catch(()=>{});
    }
  }
  const habilitado = () => permiso && opcion.checked && !opcion.disabled && !privacidad() &&
    !excluido() && document.visibilityState === 'visible' && !document.prerendering;
  async function contar(e) {
    if (!e.isTrusted || e.defaultPrevented || !habilitado() ||
        (e.type === 'click' ? e.button !== 0 : e.button !== 1)) return;
    const link = e.target.closest?.('a[href]');
    if (!link || link.closest('[hidden],[inert],[aria-disabled="true"]')) return;
    try {
      const accion = identificar(link);
      if (!accion) return;
      const key = codigos.get(accion.join('/')) || await clave(...accion);
      const ahora = performance.now();
      if (!habilitado() || ahora - (recientes.get(key) ?? -Infinity) < 1500) return;
      recientes.set(key,ahora);
      // El contador no se reintenta ni bloquea la navegación, incluso ante un fallo.
      await fetch('https://countapi.mileshilliard.com/api/v1/hit/' + key, {
        method:'GET', mode:'no-cors', credentials:'omit', referrerPolicy:'no-referrer',
        redirect:'error', cache:'no-store', keepalive:true
      });
    } catch { /* El enlace funciona también sin medición. */ }
  }
  document.addEventListener('click',contar,{passive:true});
  document.addEventListener('auxclick',contar,{passive:true});
})();
