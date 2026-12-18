(() => {
  'use strict';
  const section = document.getElementById('desafio');
  if (!section || !section.hidden) return;

  // Pares de días consecutivos. El año apunta al capítulo de cada historia.
  const rounds = [
    {
      judo: [1906, '¿Cómo explicaba Yoshio Ogata los movimientos cuando todavía no hablaba castellano?',
        ['Con canciones', 'Con dibujos', 'Con un diccionario'], 1,
        'Ogata llegó en la fragata Sarmiento en 1906. Usaba el dibujo para enseñarles a los marinos argentinos cómo mover el cuerpo.'],
      bjj: [1989, '¿Quién escribía a mano los diplomas de Lotus?',
        ['Moisés Muradi', 'George Gracie', 'Teresinha Muradi'], 2,
        'Teresinha Silveira Muradi, mamá de los tres fundadores, dominaba la caligrafía gótica. Ya escribía diplomas para los alumnos de Octávio en los años setenta.']
    },
    {
      judo: [1964, 'Después de ganar el oro en Tokio, ¿qué hizo Anton Geesink antes de festejar con su equipo?',
        ['Saludó a su rival', 'Subió al podio', 'Dio una vuelta al tatami'], 0,
        'Geesink frenó a sus compañeros con un gesto de la mano. Primero quería saludar a Akio Kaminaga, su rival en la final de 1964.'],
      bjj: [1951, '¿En qué estadio se enfrentaron Hélio Gracie y Masahiko Kimura en 1951?',
        ['Monumental', 'Maracaná', 'Morumbí'], 1,
        'En el Maracaná, Carlos Gracie tiró la toalla por su hermano Hélio. La llave de ese combate se hizo famosa en el BJJ con el apellido de Kimura.']
    },
    {
      judo: [1882, '¿Cuántos alumnos tenía Jigoro Kano al abrir el Kodokan?',
        ['Treinta', 'Doce', 'Nueve'], 2,
        'Kano empezó con nueve alumnos en el templo Eishoji de Tokio. Mientras uno practicaba cómo desequilibrar al compañero, el otro aprendía a caer.'],
      bjj: [1930, '¿Con qué apodo se conocía a Mitsuyo Maeda en Brasil?',
        ['Conde Koma', 'Rey del tatami', 'El Profesor'], 0,
        'El judoca japonés llegó a Brasil en 1914. Dieciséis años después, la prensa de Río ya mostraba a Carlos y George Gracie en su academia.']
    },
    {
      judo: [1980, '¿Cómo consiguieron viajar las siete argentinas al primer Mundial femenino de judo?',
        ['Con una beca', 'Pagaron sus pasajes', 'Las invitó otro equipo'], 1,
        'Las siete se hicieron cargo del viaje y de la comida. Entre ellas estaba Norma Casco, que a los 15 años llegó a pelear por el bronce.'],
      bjj: [2026, '¿Qué compañero de Área de Lucha dio seminarios de judo aplicado al jiu-jitsu?',
        ['Fernando Eloy', 'Diego Escoda', 'Piero Saldaña'], 0,
        'Fer entrenó en Lotus con el mestre Leandro Márquez. En Lanús, el Team Márquez y el grupo de judo comparten el tatami del CES.']
    },
    {
      judo: [1922, '¿Cómo se llama la práctica libre en judo?',
        ['Randori', 'Jita kyoei', 'Seiryoku zenyo'], 0,
        'En el randori, elegir cuánta resistencia ofrecer le da a tu compañero la oportunidad de practicar la entrada. Así aprenden los dos.'],
      bjj: [1993, '¿Cuánto duraron en total las tres peleas de Royce Gracie en el primer UFC?',
        ['9 min y 59 s', '14 min y 59 s', '4 min y 59 s'], 2,
        'En menos de cinco minutos de combate, Royce hizo rendir a Art Jimmerson, Ken Shamrock y Gerard Gordeau en Denver.']
    },
    {
      judo: [2016, '¿Qué medalla había ganado Paula Pareto en Beijing ocho años antes del oro de Río?',
        ['Oro', 'Plata', 'Bronce'], 2,
        'La Peque ganó el bronce en 2008 y fue campeona mundial en 2015. En 2016 se convirtió en la primera argentina en ganar un oro olímpico.'],
      bjj: [1976, '¿Con quién empezó a entrenar Moisés Muradi en 1976?',
        ['George Gracie', 'Orlando Saraiva', 'Hélio Gracie'], 1,
        'Moisés empezó con Orlando Saraiva. Más adelante entrenó con sus hermanos en São Paulo y juntos fundaron Lotus Club.']
    },
    {
      judo: [1964, '¿Qué país ganó tres de los cuatro oros en el debut olímpico del judo?',
        ['Francia', 'Japón', 'Países Bajos'], 1,
        'Japón consiguió tres títulos en 1964. El cuarto oro fue para el neerlandés Anton Geesink, que ganó la final de la categoría libre.'],
      bjj: [1989, '¿Qué tres hermanos fundaron Lotus Club en 1989?',
        ['Carlos, George y Hélio', 'Robson, Royce y Carlos', 'Moisés, Ali y Elias'], 2,
        'Los hermanos Muradi fundaron Lotus Club el 19 de febrero de 1989. En su familia todos practicaban jiu-jitsu.']
    },
    {
      judo: [1922, '¿Qué idea de Kano habla del beneficio mutuo?',
        ['Jita kyoei', 'Seiryoku zenyo', 'Randori'], 0,
        'Jita kyoei propone que los dos compañeros prosperen con la práctica. Seiryoku zenyo trata de aprovechar bien la energía física y mental.'],
      bjj: [1993, '¿Qué academia recibió la primera reunión para organizar la Confederación Brasileña de Jiu-Jitsu?',
        ['Kodokan', 'Lotus Club', 'Gracie Academy'], 1,
        'La reunión fue en Lotus, en São Paulo, en 1993. Moisés Muradi recordó a Robson y Carlinhos Gracie entre los invitados.']
    }
  ];

  const zone = 'America/Argentina/Buenos_Aires';
  const clock = new Intl.DateTimeFormat('es-AR', {
    timeZone: zone, year: 'numeric', month: 'numeric', day: 'numeric',
    hourCycle: 'h23', hour: 'numeric', minute: 'numeric', second: 'numeric'
  });
  const label = new Intl.DateTimeFormat('es-AR', {timeZone: zone, day: 'numeric', month: 'short'});
  let activeDay, timer;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function render(day, now) {
    const sport = day % 2 ? 'bjj' : 'judo';
    const name = sport === 'judo' ? 'Judo' : 'BJJ';
    const [year, question, options, correct, note] = rounds[Math.floor(day / 2) % rounds.length][sport];
    const head = el('div', 'reto-titulo');
    head.append(el('p', 'reto-hoy', name + ' · ' + label.format(now)), el('h2', '', 'Desafío del tatami'));
    const prompt = el('h3', '', question);
    prompt.id = 'reto-pregunta';
    const choices = el('div', 'reto-opciones');
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-labelledby', prompt.id);
    const status = el('p', 'reto-respuesta');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-atomic', 'true');

    let answered = false;
    const buttons = options.map((option, i) => {
      const button = el('button', '');
      button.type = 'button';
      const mark = el('span', 'reto-marca', 'ABC'[i]);
      mark.setAttribute('aria-hidden', 'true');
      button.append(mark, el('span', '', option));
      button.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        buttons.forEach((item, index) => {
          item.setAttribute('aria-disabled', 'true');
          if (index !== i) item.tabIndex = -1;
        });
        buttons[correct].className = 'reto-acierto';
        buttons[correct].firstElementChild.textContent = '✓';
        if (i !== correct) {
          button.className = 'reto-elegida';
          mark.textContent = '×';
        }
        const detail = i === correct ? '¡Acertaste! ' : 'La respuesta correcta es «' + options[correct] + '». ';
        status.append(el('strong', '', detail), note);
      });
      return button;
    });
    choices.append(...buttons);
    const link = el('a', 'text-link', 'Leé la historia del ' + name);
    link.href = '/' + sport + '/#h' + year;
    const arrow = el('span', '', '→');
    arrow.setAttribute('aria-hidden', 'true');
    link.append(arrow);
    const body = el('div', 'reto-cuerpo');
    body.append(prompt, choices, status, link);
    section.dataset.disciplina = sport;
    section.replaceChildren(head, body);
    section.hidden = false;
  }

  // Cambia a medianoche en Lanús, incluso al volver de una pestaña suspendida.
  // Si alguien está respondiendo con el teclado, conservamos el foco hasta que salga.
  function update() {
    clearTimeout(timer);
    if (document.hidden) return;
    const now = new Date();
    const time = {};
    for (const part of clock.formatToParts(now)) {
      if (part.type !== 'literal') time[part.type] = Number(part.value);
    }
    const day = Date.UTC(time.year, time.month - 1, time.day) / 86400000;
    if (day !== activeDay && !section.contains(document.activeElement)) {
      render(day, now);
      activeDay = day;
    }
    const remaining = 86400 - time.hour * 3600 - time.minute * 60 - time.second;
    timer = setTimeout(update, remaining * 1000 - now.getMilliseconds() + 100);
  }
  section.addEventListener('focusout', () => queueMicrotask(update));
  document.addEventListener('visibilitychange', update);
  window.addEventListener('pageshow', update);
  update();
})();
