// El destino siempre es el enlace fijo del documento, nunca un dato de la URL.
(() => {
  const enlace = document.querySelector('#youtube');
  if (!enlace || !/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(enlace.href)) return;
  const origen = /^\/ver\/[a-z0-9-]+\/$/.test(location.pathname);
  const params = new URLSearchParams(location.search);
  const redes = ['ig','fb','tt','x'].filter(red => params.has(red));
  const red = redes[0];
  const serie = params.get(red);
  const codigo = enlace.dataset[red];
  const valido = origen && redes.length===1 && params.getAll(red).length===1
    && /^[a-f0-9]{18}$/.test(codigo) && /^h?(?:0[1-9]|[1-9]\d{1,2})$/.test(serie);
  let salio = false;
  function salir(manual=false) {
    if (salio || document.visibilityState!=='visible' || document.prerendering) return;
    salio=true;
    // Sin cookies, identificadores personales, parámetros de la plataforma ni URL de referencia.
    try {
      const nav=performance.getEntriesByType('navigation')[0];
      const previa=/bot\b|crawler|spider|unfurl|preview|facebookexternalhit|facebot|whatsapp|skypeuripreview|slack-imgproxy|bytespider/i.test(navigator.userAgent);
      const rechazo=navigator.globalPrivacyControl || navigator.doNotTrack==='1' || window.doNotTrack==='1';
      if (valido && !previa && !rechazo && !params.has('prueba') && window.top===window &&
          (!nav || nav.type==='navigate') && location.origin==='https://www.areadelucha.com') {
        const contador='https://countapi.mileshilliard.com/api/v1/hit/'+codigo+'_'+serie;
        fetch(contador,{keepalive:true,credentials:'omit',referrerPolicy:'no-referrer',
          cache:'no-store',redirect:'error'}).catch(()=>{});
      }
    } catch { /* Sin medición, el enlace sigue funcionando. */ }
    if(!manual) location.replace(enlace.href);
  }
  // Los lectores de vistas previas y las pestañas prerenderizadas no necesitan una salida.
  enlace.addEventListener('click',()=>salir(true));
  document.addEventListener('visibilitychange',()=>salir());
  document.addEventListener('prerenderingchange',()=>salir());
  salir();
})();
