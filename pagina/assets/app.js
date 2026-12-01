/* =========================================================
   Carlos — JavaScript global
   Un solo archivo para index, proyectos, contacto
   y las páginas interiores de /proyectos.
   Todo va protegido: si un elemento no existe, no pasa nada.
   ========================================================= */
(function () {
  'use strict';

  var body = document.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nav = document.querySelector('.nav');
  var overlay = document.getElementById('overlayMenu');
  var openBtn = document.getElementById('menuOpen');
  var closeBtn = document.getElementById('menuClose');
  var fab = document.getElementById('toTop');
  var lastFocused = null;

  /* ---------- menú a pantalla completa ---------- */
  function openMenu() {
    lastFocused = document.activeElement;
    if (nav) nav.classList.remove('is-hidden');
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    openBtn.setAttribute('aria-expanded', 'true');
    body.classList.add('is-locked');
    window.setTimeout(function () {
      var first = overlay.querySelector('.overlay-nav a');
      if (first) first.focus({ preventScroll: true });
    }, reduce ? 0 : 120);
  }

  function closeMenu() {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    openBtn.setAttribute('aria-expanded', 'false');
    body.classList.remove('is-locked');
    if (lastFocused && lastFocused.focus) lastFocused.focus({ preventScroll: true });
  }

  if (overlay && openBtn && closeBtn) {
    openBtn.addEventListener('click', function () {
      if (overlay.classList.contains('is-open')) closeMenu();
      else openMenu();
    });

    closeBtn.addEventListener('click', closeMenu);

    overlay.addEventListener('click', function (e) {
      var link = e.target.closest('a');
      if (!link) return;
      var href = link.getAttribute('href') || '';
      if (href.charAt(0) === '#' && href.length > 1) closeMenu();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('is-open')) closeMenu();
      if (e.key === 'Tab' && overlay.classList.contains('is-open')) {
        var f = overlay.querySelectorAll('a[href], button:not([disabled])');
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---------- progreso, barra y botón de subir ---------- */
  var bar = document.getElementById('progressBar');
  var last = window.scrollY;
  var queued = false;

  function update() {
    var sy = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;

    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(sy / max, 1) : 0) + ')';

    if (nav) {
      nav.classList.toggle('is-scrolled', sy > 12);
      if (!overlay || !overlay.classList.contains('is-open')) {
        if (sy > 320 && sy > last + 4) nav.classList.add('is-hidden');
        else if (sy < last - 4 || sy < 120) nav.classList.remove('is-hidden');
      }
    }

    if (fab) fab.classList.toggle('is-on', sy > 360 && max > 0);

    last = sy;
  }

  window.addEventListener('scroll', function () {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(function () { update(); queued = false; });
  }, { passive: true });
  update();

  if (fab) {
    fab.addEventListener('click', function () {
      window.scrollTo({ top: 0, left: 0, behavior: reduce ? 'auto' : 'smooth' });
      var brand = document.querySelector('.brand');
      if (brand) brand.focus({ preventScroll: true });
    });
  }

  /* ---------- carrusel (si existe) ---------- */
  var rail = document.querySelector('.rail');
  if (rail) {
    var sync = function () {
      var max = rail.scrollWidth - rail.clientWidth;
      rail.classList.toggle('can-right', max > 6 && rail.scrollLeft < max - 6);
    };
    rail.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    window.addEventListener('load', sync);
    sync();
    window.setTimeout(sync, 400);
  }

  /* ---------- titular palabra a palabra ---------- */
  (function splitTitle() {
    var title = document.querySelector('.hero-title');
    if (!title) return;
    var i = 0;

    function split(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w';
            var wi = document.createElement('span'); wi.className = 'wi';
            wi.textContent = part;
            if (!reduce) wi.style.transitionDelay = (0.08 + i * 0.05).toFixed(3) + 's';
            w.appendChild(wi);
            frag.appendChild(w);
            i++;
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) {
          split(n);
        }
      });
    }

    split(title);
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { title.classList.add('is-ready'); });
    });
  })();

  /* ---------- dibujos al entrar en pantalla ---------- */
  var decos = document.querySelectorAll('.deco, .band');
  if ('IntersectionObserver' in window && !reduce) {
    var ioDeco = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); ioDeco.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
    Array.prototype.slice.call(decos).forEach(function (el, i) {
      if (el.classList.contains('band')) el.classList.add('reveal');
      el.style.transitionDelay = (i * 40) + 'ms';
      ioDeco.observe(el);
    });
  } else {
    Array.prototype.slice.call(decos).forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- aparición de bloques ---------- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    Array.prototype.slice.call(items).forEach(function (el) { io.observe(el); });
  } else {
    Array.prototype.slice.call(items).forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- previsualización de proyectos ---------- */
  (function projectModal() {
    var modal = document.getElementById('projectModal');
    if (!modal) return;

    var panel = document.getElementById('modalPanel');
    var frame = document.getElementById('modalFrame');
    var titleEl = document.getElementById('modalTitle');
    var modalClose = document.getElementById('modalClose');
    var openers = document.querySelectorAll('.tile-link');
    var previousFocus = null;

    function open(url, name) {
      previousFocus = document.activeElement;
      titleEl.textContent = name;
      panel.classList.remove('is-loaded');
      frame.src = url;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      body.classList.add('is-locked');
      modalClose.focus({ preventScroll: true });
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', url);
      }
    }

    function close() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      body.classList.remove('is-locked');
      window.setTimeout(function () { frame.src = 'about:blank'; }, 320);
      if (previousFocus && previousFocus.focus) previousFocus.focus({ preventScroll: true });
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', window.location.pathname);
      }
    }

    frame.addEventListener('load', function () {
      if ((frame.getAttribute('src') || '').indexOf('about:blank') === 0) return;
      panel.classList.add('is-loaded');
    });

    Array.prototype.slice.call(openers).forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        var h = a.querySelector('.tile-info h2');
        open(a.getAttribute('href'), h ? h.textContent.trim() : 'Proyecto');
      });
    });

    modalClose.addEventListener('click', close);
    modal.addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-close')) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) { e.stopPropagation(); close(); }
      if (e.key === 'Tab' && modal.classList.contains('is-open')) {
        var f = modal.querySelectorAll('a[href], button');
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  })();

  /* ---------- creador de HTML ---------- */
  (function htmlCreator() {
    var root = document.querySelector('[data-creator]');
    if (!root) return;

    var area = root.querySelector('[data-code]');
    var nameInput = root.querySelector('[data-name]');
    var statusEl = root.querySelector('[data-status]');
    var downloadBtn = root.querySelector('[data-download]');
    var clearBtn = root.querySelector('[data-clear]');
    var copyBtn = root.querySelector('[data-copy]');

    var SKELETON = '<!DOCTYPE html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<title>Mi página</title>\n</head>\n<body>\n\n</body>\n</html>\n';

    function setStatus(text) {
      if (statusEl) statusEl.textContent = text;
    }

    function fileName() {
      var name = (nameInput && nameInput.value ? nameInput.value : 'mi-pagina').trim().toLowerCase();
      name = name.replace(/[^a-z0-9áéíóúñ._-]+/gi, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
      if (!name) name = 'mi-pagina';
      if (!/\.html?$/i.test(name)) name += '.html';
      return name;
    }

    if (downloadBtn && area) {
      downloadBtn.addEventListener('click', function () {
        var code = area.value;
        var finalCode = code.trim() ? code : SKELETON;

        try {
          var blob = new Blob([finalCode], { type: 'text/html;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var link = document.createElement('a');
          link.href = url;
          link.download = fileName();
          document.body.appendChild(link);
          link.click();
          window.setTimeout(function () {
            URL.revokeObjectURL(url);
            if (link.parentNode) link.parentNode.removeChild(link);
          }, 1200);
          setStatus('Descargado ' + fileName() + (code.trim() ? '' : ' (plantilla mínima)'));
        } catch (err) {
          setStatus('No se pudo descargar en este navegador');
        }
      });
    }

    if (clearBtn && area) {
      clearBtn.addEventListener('click', function () {
        area.value = '';
        area.focus();
        setStatus('Código vacío · se descargará una plantilla mínima');
      });
    }

    if (copyBtn && area) {
      copyBtn.addEventListener('click', function () {
        area.focus();
        area.select();
        var done = function () { setStatus('Código copiado'); };
        var fail = function () { setStatus('No se pudo copiar'); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(area.value).then(done, function () {
            try { document.execCommand('copy'); done(); } catch (e) { fail(); }
          });
        } else {
          try { document.execCommand('copy'); done(); } catch (e) { fail(); }
        }
      });
    }
  })();

  /* ---------- año del pie ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
