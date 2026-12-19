/* ==========================================================
   Mis Animes Pendientes — lógica
   Carga animes.json, pinta tarjetas, filtra y busca.
   Nunca se usa innerHTML con datos: todo va con textContent/atributos.
   ========================================================== */
(() => {
  'use strict';

  const DATA_URL = 'animes.json';

  // Estados válidos y sus etiquetas en español
  const ESTADOS = {
    pendiente: 'Pendiente',
    viendo: 'Viendo',
    visto: 'Visto',
  };

  // Referencias al DOM
  const $grid = document.getElementById('grid');
  const $msg = document.getElementById('mensaje');
  const $info = document.getElementById('info');
  const $chips = document.getElementById('chips');
  const $buscar = document.getElementById('buscar');
  const $total = document.getElementById('cnt-total');
  const $pend = document.getElementById('cnt-pendientes');

  // Estado de la app
  let animes = [];
  let filtro = 'todos';
  let consulta = '';

  /* ---------- Utilidades ---------- */

  /** Crea un elemento con clase y texto (seguro: usa textContent). */
  function el(tag, className, text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  /** Normaliza texto para buscar sin importar mayúsculas ni acentos. */
  function normalizar(s) {
    return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  /** Iniciales (máx. 2) del título para el placeholder. */
  function iniciales(titulo) {
    const palabras = String(titulo).trim().split(/\s+/).filter(Boolean);
    const letras = palabras.slice(0, 2).map((p) => Array.from(p)[0] || '');
    return (letras.join('') || '?').toUpperCase();
  }

  /** Devuelve la URL solo si es http(s); si no, ''. */
  function urlSegura(v) {
    if (typeof v !== 'string' || !v.trim()) return '';
    try {
      const u = new URL(v.trim());
      return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : '';
    } catch (_) { return ''; }
  }

  /** Valida y limpia cada entrada del JSON. */
  function limpiar(raw) {
    if (!raw || typeof raw.titulo !== 'string' || !raw.titulo.trim()) return null;
    const estado = Object.prototype.hasOwnProperty.call(ESTADOS, raw.estado) ? raw.estado : 'pendiente';
    return {
      titulo: raw.titulo.trim(),
      imagen: typeof raw.imagen === 'string' ? raw.imagen.trim() : '',
      estado,
      nota: typeof raw.nota === 'string' ? raw.nota.trim() : '',
      tituloOriginal: typeof raw.tituloOriginal === 'string' ? raw.tituloOriginal.trim() : '',
      link: urlSegura(raw.link),
      plataforma: typeof raw.plataforma === 'string' ? raw.plataforma.trim() : '',
    };
  }

  /* ---------- Render ---------- */

  /** Placeholder estilizado con iniciales (sin servicios externos). */
  function crearPlaceholder(titulo) {
    const ph = el('div', 'card__ph', iniciales(titulo));
    ph.setAttribute('role', 'img');
    ph.setAttribute('aria-label', 'Sin imagen: ' + titulo);
    return ph;
  }

  function crearTarjeta(a, i) {
    const card = el('article', 'card');
    card.style.animationDelay = Math.min(i, 20) * 30 + 'ms';

    // Póster (2/3) con fallback si no carga
    const poster = el('div', 'card__poster');
    if (a.imagen) {
      const img = document.createElement('img');
      img.className = 'card__img';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.alt = 'Póster de ' + a.titulo;
      img.referrerPolicy = 'no-referrer';
      img.addEventListener('error', () => img.replaceWith(crearPlaceholder(a.titulo)), { once: true });
      img.src = a.imagen;
      poster.appendChild(img);
    } else {
      poster.appendChild(crearPlaceholder(a.titulo));
    }
    poster.appendChild(el('span', 'badge badge--' + a.estado, ESTADOS[a.estado]));

    const etiqueta = a.plataforma ? 'Ver en ' + a.plataforma : 'Ver ahora';
    if (a.link) {
      const pl = el('a', 'card__posterlink');
      pl.href = a.link;
      pl.target = '_blank';
      pl.rel = 'noopener noreferrer';
      pl.setAttribute('aria-label', etiqueta + ': ' + a.titulo + ' (se abre en una pestaña nueva)');
      pl.appendChild(poster);
      card.appendChild(pl);
    } else {
      card.appendChild(poster);
    }

    // Título y meta debajo del póster
    const info = el('div', 'card__info');
    info.appendChild(el('h3', 'card__title', a.titulo));
    if (a.tituloOriginal) info.appendChild(el('p', 'card__original', a.tituloOriginal));
    if (a.nota) info.appendChild(el('p', 'card__nota', a.nota));
    card.appendChild(info);

    if (a.link) {
      const b = el('a', 'btn card__btn', etiqueta);
      b.href = a.link;
      b.target = '_blank';
      b.rel = 'noopener noreferrer';
      card.appendChild(b);
    }
    return card;
  }

  function mostrarSkeletons(n = 12) {
    $grid.replaceChildren();
    $grid.setAttribute('aria-busy', 'true');
    for (let i = 0; i < n; i++) $grid.appendChild(el('div', 'skeleton'));
  }

  /** Muestra un bloque de mensaje (vacío o error). */
  function mostrarMensaje({ icono, titulo, lineas = [], error = false, reintentar = false }) {
    $msg.replaceChildren();
    $msg.className = 'state' + (error ? ' state--error' : '');
    $msg.appendChild(el('div', 'state__icon', icono));
    $msg.appendChild(el('h2', null, titulo));
    lineas.forEach((l) => $msg.appendChild(el('p', null, l)));
    if (reintentar) {
      const b = el('button', 'btn', 'Reintentar');
      b.type = 'button';
      b.addEventListener('click', cargar);
      $msg.appendChild(b);
    }
    $msg.hidden = false;
  }

  function mostrarError(err) {
    $grid.replaceChildren();
    $grid.setAttribute('aria-busy', 'false');
    $info.textContent = '';
    const lineas = [
      'No se pudo cargar animes.json. Revisa que el archivo exista y sea un JSON válido.',
      'Si abriste index.html con file://, el navegador bloquea fetch. Usa un servidor local, por ejemplo:',
    ];
    mostrarMensaje({ icono: '⚠️', titulo: 'Algo salió mal', lineas, error: true, reintentar: true });
    const code = el('p');
    code.appendChild(el('code', null, 'python3 -m http.server 8000'));
    code.appendChild(document.createTextNode(' y abre http://localhost:8000'));
    $msg.insertBefore(code, $msg.querySelector('.btn'));
    if (err) console.error('[animes]', err);
  }

  /** Cuenta por estado para contadores y chips. */
  function contar() {
    const c = { todos: animes.length, pendiente: 0, viendo: 0, visto: 0 };
    animes.forEach((a) => { c[a.estado]++; });
    return c;
  }

  function renderChips() {
    const c = contar();
    $chips.replaceChildren();
    [['todos', 'Todos'], ...Object.entries(ESTADOS)].forEach(([clave, etiqueta]) => {
      const b = el('button', 'chip');
      b.type = 'button';
      b.setAttribute('aria-pressed', String(filtro === clave));
      b.appendChild(el('span', null, etiqueta));
      b.appendChild(el('span', 'chip__count', String(c[clave])));
      b.addEventListener('click', () => { filtro = clave; render(); });
      $chips.appendChild(b);
    });
  }

  function renderContador() {
    const c = contar();
    $total.textContent = c.todos;
    $pend.textContent = c.pendiente;
  }

  /** Pinta la lista aplicando filtro de estado y búsqueda. */
  function render() {
    renderChips();
    const q = normalizar(consulta.trim());
    const lista = animes.filter((a) =>
      (filtro === 'todos' || a.estado === filtro) && (!q || normalizar(a.titulo).includes(q))
    );

    $grid.replaceChildren();
    $grid.setAttribute('aria-busy', 'false');
    $msg.hidden = true;

    if (!animes.length) {
      $info.textContent = '';
      mostrarMensaje({
        icono: '🍥',
        titulo: 'Tu lista está vacía',
        lineas: ['Agrega animes en animes.json y aparecerán aquí.'],
      });
      return;
    }

    if (!lista.length) {
      $info.textContent = '0 resultados';
      mostrarMensaje({
        icono: '🔍',
        titulo: 'Sin resultados',
        lineas: ['Prueba con otro título o cambia el filtro de estado.'],
      });
      return;
    }

    $info.textContent = lista.length === 1 ? '1 anime' : lista.length + ' animes';
    const frag = document.createDocumentFragment();
    lista.forEach((a, i) => frag.appendChild(crearTarjeta(a, i)));
    $grid.appendChild(frag);
  }

  /* ---------- Carga de datos ---------- */

  async function cargar() {
    $msg.hidden = true;
    mostrarSkeletons();
    try {
      const res = await fetch(DATA_URL, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const json = await res.json();
      if (!json || !Array.isArray(json.animes)) throw new Error('Formato inválido: falta "animes"');
      animes = json.animes.map(limpiar).filter(Boolean);
      renderContador();
      render();
    } catch (err) {
      mostrarError(err);
    }
  }

  $buscar.addEventListener('input', (e) => { consulta = e.target.value; render(); });

  cargar();
})();
