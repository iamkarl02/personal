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
    }

    function close() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      body.classList.remove('is-locked');
      window.setTimeout(function () { frame.src = 'about:blank'; }, 320);
      if (previousFocus && previousFocus.focus) previousFocus.focus({ preventScroll: true });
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

  /* ---------- cámara y micrófono ---------- */
  (function mediaTool() {
    var root = document.querySelector('[data-media]');
    if (!root) return;

    var stage = root.querySelector('[data-stage]');
    var video = root.querySelector('[data-video]');
    var meterBar = root.querySelector('[data-meter] i');
    var statusEl = root.querySelector('[data-status]');
    var startBtn = root.querySelector('[data-start]');
    var resetCamBtn = root.querySelector('[data-reset-cam]');
    var resetMicBtn = root.querySelector('[data-reset-mic]');
    var monitorBtn = root.querySelector('[data-monitor]');
    var recordBtn = root.querySelector('[data-record]');
    var timerEl = root.querySelector('[data-timer]');
    var gainInput = root.querySelector('[data-gain]');
    var gainOut = root.querySelector('[data-gain-out]');
    var fpsBtns = root.querySelectorAll('[data-fps]');
    var modeBtns = root.querySelectorAll('[data-mode]');
    var formatSel = root.querySelector('[data-format]');
    var result = root.querySelector('[data-result]');
    var player = root.querySelector('[data-player]');
    var dl = root.querySelector('[data-download]');
    var clearResultBtn = root.querySelector('[data-result-clear]');

    var fps = 30;
    var mode = 'both';
    var camStream = null;
    var micStream = null;
    var ctx = null, srcNode = null, gainNode = null, dest = null, analyser = null;
    var monitoring = false;
    var recorder = null;
    var chunks = [];
    var recording = false;
    var tick = null;
    var startedAt = 0;
    var meterRaf = null;
    var lastUrl = null;

    var FORMATS = [
      { id: 'mp4', label: 'MP4 (H.264)', video: 'video/mp4;codecs=avc1,mp4a.40.2', audio: 'audio/mp4' },
      { id: 'webm9', label: 'WebM (VP9)', video: 'video/webm;codecs=vp9,opus', audio: 'audio/webm;codecs=opus' },
      { id: 'webm8', label: 'WebM (VP8)', video: 'video/webm;codecs=vp8,opus', audio: 'audio/webm;codecs=opus' }
    ];

    function setStatus(text) { if (statusEl) statusEl.textContent = text; }

    function canPlay(mime) {
      try { return !!(window.MediaRecorder && window.MediaRecorder.isTypeSupported(mime)); }
      catch (e) { return false; }
    }

    /* formatos disponibles en este navegador */
    if (formatSel) {
      FORMATS.forEach(function (f) {
        if (!canPlay(f.video) && !canPlay(f.audio)) return;
        var opt = document.createElement('option');
        opt.value = f.id;
        opt.textContent = f.label;
        formatSel.appendChild(opt);
      });
      if (!formatSel.options.length) {
        var opt2 = document.createElement('option');
        opt2.value = 'webm8';
        opt2.textContent = 'WebM';
        formatSel.appendChild(opt2);
      }
    }

    function chosenFormat() {
      var id = formatSel ? formatSel.value : 'webm8';
      var found = null;
      FORMATS.forEach(function (f) { if (f.id === id) found = f; });
      return found || FORMATS[1];
    }

    function pickMime() {
      var f = chosenFormat();
      var wanted = mode === 'audio' ? f.audio : f.video;
      if (canPlay(wanted)) return wanted;
      if (mode === 'audio') {
        if (canPlay('audio/webm;codecs=opus')) return 'audio/webm;codecs=opus';
        if (canPlay('audio/webm')) return 'audio/webm';
        if (canPlay('audio/mp4')) return 'audio/mp4';
        return '';
      }
      if (canPlay('video/webm')) return 'video/webm';
      return '';
    }

    function extFrom(mime) { return /mp4/i.test(mime) ? 'mp4' : 'webm'; }

    function refreshStage() {
      if (!stage) return;
      stage.classList.toggle('is-audio', mode === 'audio');
      if (video) video.classList.toggle('is-hidden', mode === 'audio');
    }

    function startMeter() {
      if (!analyser || !meterBar) return;
      var data = new Uint8Array(analyser.fftSize);
      function loop() {
        analyser.getByteTimeDomainData(data);
        var peak = 0;
        for (var i = 0; i < data.length; i++) {
          var v = Math.abs(data[i] - 128) / 128;
          if (v > peak) peak = v;
        }
        meterBar.style.width = Math.min(100, Math.round(peak * 140)) + '%';
        meterRaf = window.requestAnimationFrame(loop);
      }
      if (!meterRaf) loop();
    }

    function buildAudioGraph() {
      if (!micStream) return;
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) { setStatus('Este navegador no permite procesar el audio'); return; }
      if (!ctx) ctx = new Ctx();
      if (ctx.state === 'suspended' && ctx.resume) ctx.resume();

      try { if (srcNode) srcNode.disconnect(); } catch (e) {}
      try { if (gainNode) gainNode.disconnect(); } catch (e) {}

      srcNode = ctx.createMediaStreamSource(micStream);
      gainNode = ctx.createGain();
      gainNode.gain.value = gainInput ? parseFloat(gainInput.value) : 1;
      dest = ctx.createMediaStreamDestination();
      analyser = ctx.createAnalyser();
      analyser.fftSize = 512;

      srcNode.connect(gainNode);
      gainNode.connect(dest);
      gainNode.connect(analyser);
      if (monitoring) gainNode.connect(ctx.destination);
      startMeter();
    }

    function stopTracks(stream) {
      if (!stream) return;
      stream.getTracks().forEach(function (t) { t.stop(); });
    }

    function getVideo() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setStatus('Este navegador no permite usar la cámara');
        return Promise.reject();
      }
      return navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: fps, max: fps } }
      }).then(function (stream) {
        stopTracks(camStream);
        camStream = stream;
        if (video) {
          video.srcObject = stream;
          video.muted = true;
          video.play().catch(function () {});
        }
        setStatus('Cámara lista · ' + fps + ' fps');
      });
    }

    function getAudio() {
      return navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false }
      }).then(function (stream) {
        stopTracks(micStream);
        micStream = stream;
        buildAudioGraph();
        setStatus('Micrófono listo');
      });
    }

    function initAll() {
      setStatus('Pidiendo permisos…');
      return Promise.all([getVideo().catch(function () {}), getAudio().catch(function () {})])
        .then(function () { setStatus('Cámara y micro activos'); });
    }

    if (startBtn) startBtn.addEventListener('click', initAll);

    if (resetCamBtn) resetCamBtn.addEventListener('click', function () {
      setStatus('Reiniciando cámara…');
      getVideo().catch(function () { setStatus('No se pudo reiniciar la cámara'); });
    });

    if (resetMicBtn) resetMicBtn.addEventListener('click', function () {
      setStatus('Reiniciando micrófono…');
      getAudio().catch(function () { setStatus('No se pudo reiniciar el micrófono'); });
    });

    if (monitorBtn) monitorBtn.addEventListener('click', function () {
      if (!ctx || !gainNode) { setStatus('Activa el micrófono primero'); return; }
      monitoring = !monitoring;
      if (monitoring) {
        if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
        gainNode.connect(ctx.destination);
        monitorBtn.setAttribute('aria-pressed', 'true');
        setStatus('Escuchándote · usa auriculares para evitar acople');
      } else {
        try { gainNode.disconnect(ctx.destination); } catch (e) {}
        monitorBtn.setAttribute('aria-pressed', 'false');
        setStatus('Escucha desactivada');
      }
    });

    if (gainInput) gainInput.addEventListener('input', function () {
      var v = parseFloat(gainInput.value);
      if (gainNode) gainNode.gain.value = v;
      if (gainOut) gainOut.textContent = Math.round(v * 100) + '%';
    });

    Array.prototype.slice.call(fpsBtns).forEach(function (b) {
      b.addEventListener('click', function () {
        fps = parseInt(b.getAttribute('data-fps'), 10) || 30;
        Array.prototype.slice.call(fpsBtns).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        if (camStream) getVideo().catch(function () {});
      });
    });

    Array.prototype.slice.call(modeBtns).forEach(function (b) {
      b.addEventListener('click', function () {
        mode = b.getAttribute('data-mode');
        Array.prototype.slice.call(modeBtns).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        refreshStage();
      });
    });

    function buildStream() {
      var tracks = [];
      if (mode !== 'audio' && camStream) tracks = tracks.concat(camStream.getVideoTracks());
      if (mode !== 'video' && dest) tracks = tracks.concat(dest.stream.getAudioTracks());
      return new MediaStream(tracks);
    }

    function formatTime(ms) {
      var s = Math.floor(ms / 1000);
      var m = Math.floor(s / 60);
      return (m < 10 ? '0' : '') + m + ':' + ((s % 60) < 10 ? '0' : '') + (s % 60);
    }

    function startRecording() {
      var stream = buildStream();
      if (!stream.getTracks().length) {
        setStatus('Activa la cámara o el micrófono antes de grabar');
        return;
      }
      var mime = pickMime();
      try {
        recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      } catch (e) {
        setStatus('Este navegador no puede grabar en ese formato');
        return;
      }

      chunks = [];
      recorder.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      recorder.onstop = function () {
        var blob = new Blob(chunks, { type: mime || 'video/webm' });
        if (lastUrl) URL.revokeObjectURL(lastUrl);
        lastUrl = URL.createObjectURL(blob);
        if (player) { player.src = lastUrl; player.play().catch(function () {}); }
        if (dl) {
          var stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
          dl.href = lastUrl;
          dl.download = 'grabacion-' + stamp + '.' + extFrom(mime);
        }
        if (result) result.hidden = false;
        setStatus('Grabación lista · ' + Math.round(blob.size / 1024) + ' KB');
      };

      recorder.start();
      recording = true;
      startedAt = Date.now();
      if (recordBtn) { recordBtn.textContent = 'Parar'; recordBtn.setAttribute('aria-pressed', 'true'); }
      tick = window.setInterval(function () {
        if (timerEl) timerEl.textContent = formatTime(Date.now() - startedAt);
      }, 250);
      setStatus('Grabando…');
    }

    function stopRecording() {
      if (recorder && recording) {
        recording = false;
        try { recorder.stop(); } catch (e) {}
      }
      if (tick) { window.clearInterval(tick); tick = null; }
      if (recordBtn) { recordBtn.textContent = 'Grabar'; recordBtn.setAttribute('aria-pressed', 'false'); }
      if (timerEl) timerEl.textContent = '00:00';
    }

    if (recordBtn) recordBtn.addEventListener('click', function () {
      if (recording) stopRecording();
      else startRecording();
    });

    if (clearResultBtn) clearResultBtn.addEventListener('click', function () {
      if (lastUrl) { URL.revokeObjectURL(lastUrl); lastUrl = null; }
      if (player) { player.removeAttribute('src'); player.load(); }
      if (dl) dl.removeAttribute('href');
      if (result) result.hidden = true;
      setStatus('Grabación descartada');
    });

    refreshStage();
  })();

  /* ---------- reloj ---------- */
  (function clockTool() {
    var root = document.querySelector('[data-clock]');
    if (!root) return;

    var dayEl = root.querySelector('[data-day]');
    var timeEl = root.querySelector('[data-time]');
    var dateEl = root.querySelector('[data-date]');
    var placeEl = root.querySelector('[data-place]');
    var statusEl = root.querySelector('[data-status]');
    var fsBtn = root.querySelector('[data-fullscreen]');
    var card = root.querySelector('[data-clock-card]');

    var DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
    var MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
      'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

    function pad(n) { return (n < 10 ? '0' : '') + n; }

    function tick() {
      var now = new Date();
      if (timeEl) timeEl.textContent = pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());
      if (dayEl) dayEl.textContent = DAYS[now.getDay()];
      if (dateEl) dateEl.textContent = now.getDate() + ' de ' + MONTHS[now.getMonth()] + ' de ' + now.getFullYear();
    }

    tick();
    window.setInterval(tick, 1000);

    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    var city = tz ? tz.split('/').pop().replace(/_/g, ' ') : '';
    if (placeEl) placeEl.textContent = city || 'Tu ubicación';
    if (statusEl) statusEl.textContent = tz ? 'Zona horaria: ' + tz : 'Hora del dispositivo';

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(function (pos) {
        var lat = pos.coords.latitude.toFixed(3);
        var lon = pos.coords.longitude.toFixed(3);
        if (placeEl) placeEl.textContent = (city ? city + ' · ' : '') + lat + ', ' + lon;
        if (statusEl) statusEl.textContent = 'Ubicación activa';
      }, function () {
        if (statusEl) statusEl.textContent = 'Sin permiso de ubicación · usando la hora del dispositivo';
      }, { timeout: 8000, maximumAge: 600000 });
    }

    if (fsBtn && card) {
      fsBtn.addEventListener('click', function () {
        if (document.fullscreenElement) {
          document.exitFullscreen();
        } else if (card.requestFullscreen) {
          card.requestFullscreen().catch(function () {});
        }
      });
    }
  })();

  /* ---------- color ---------- */
  (function colorTool() {
    var root = document.querySelector('[data-color]');
    if (!root) return;

    var picker = root.querySelector('[data-picker]');
    var hexInput = root.querySelector('[data-hex]');
    var preview = root.querySelector('[data-preview]');
    var previewLabel = root.querySelector('[data-preview-label]');
    var sizeBtns = root.querySelectorAll('[data-size]');
    var customBox = root.querySelector('[data-custom]');
    var widthInput = root.querySelector('[data-w]');
    var heightInput = root.querySelector('[data-h]');
    var dl = root.querySelector('[data-color-download]');
    var statusEl = root.querySelector('[data-color-status]');

    var SIZES = {
      vertical: [1080, 1920],
      horizontal: [1920, 1080],
      square: [1080, 1080]
    };
    var mode = 'square';

    function setStatus(t) { if (statusEl) statusEl.textContent = t; }

    function normalize(value) {
      var v = (value || '').trim();
      if (!v) return null;
      if (v.charAt(0) !== '#') v = '#' + v;
      if (/^#[0-9a-f]{3}$/i.test(v)) {
        v = '#' + v[1] + v[1] + v[2] + v[2] + v[3] + v[3];
      }
      return /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : null;
    }

    function paint(color) {
      if (!color) return;
      picker.value = color;
      hexInput.value = color;
      preview.style.background = color;
      previewLabel.textContent = color.toUpperCase();
    }

    function currentSize() {
      if (mode === 'custom') {
        var w = parseInt(widthInput.value, 10);
        var h = parseInt(heightInput.value, 10);
        w = Math.max(16, Math.min(8000, isNaN(w) ? 1080 : w));
        h = Math.max(16, Math.min(8000, isNaN(h) ? 1080 : h));
        return [w, h];
      }
      return SIZES[mode] || SIZES.square;
    }

    if (picker) picker.addEventListener('input', function () { paint(picker.value); });
    if (hexInput) {
      hexInput.addEventListener('change', function () {
        var c = normalize(hexInput.value);
        if (c) paint(c);
        else { hexInput.value = picker.value; setStatus('Color no válido · usa #RRGGBB'); }
      });
    }

    Array.prototype.slice.call(root.querySelectorAll('[data-swatch]')).forEach(function (b) {
      var c = b.getAttribute('data-swatch');
      b.style.background = c;
      b.addEventListener('click', function () { paint(c); });
    });

    Array.prototype.slice.call(sizeBtns).forEach(function (b) {
      b.addEventListener('click', function () {
        mode = b.getAttribute('data-size');
        Array.prototype.slice.call(sizeBtns).forEach(function (x) {
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        });
        if (customBox) customBox.hidden = mode !== 'custom';
        var s = currentSize();
        setStatus('Tamaño: ' + s[0] + ' × ' + s[1] + ' px');
      });
    });

    if (dl) {
      dl.addEventListener('click', function () {
        var size = currentSize();
        var color = picker ? picker.value : '#000000';
        var canvas = document.createElement('canvas');
        canvas.width = size[0];
        canvas.height = size[1];
        var ctx2d = canvas.getContext('2d');
        ctx2d.fillStyle = color;
        ctx2d.fillRect(0, 0, canvas.width, canvas.height);

        function save(blob) {
          if (!blob) { setStatus('No se pudo generar la imagen'); return; }
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = 'color-' + color.replace('#', '') + '-' + size[0] + 'x' + size[1] + '.png';
          document.body.appendChild(a);
          a.click();
          window.setTimeout(function () {
            URL.revokeObjectURL(url);
            if (a.parentNode) a.parentNode.removeChild(a);
          }, 1200);
          setStatus('Descargado ' + size[0] + ' × ' + size[1] + ' px · ' + color.toUpperCase());
        }

        if (canvas.toBlob) canvas.toBlob(save, 'image/png');
        else {
          var data = canvas.toDataURL('image/png');
          var link = document.createElement('a');
          link.href = data;
          link.download = 'color-' + color.replace('#', '') + '-' + size[0] + 'x' + size[1] + '.png';
          document.body.appendChild(link);
          link.click();
          if (link.parentNode) link.parentNode.removeChild(link);
          setStatus('Descargado ' + size[0] + ' × ' + size[1] + ' px');
        }
      });
    }

    if (picker) paint(picker.value);
  })();

  /* ---------- reloj con ubicación ---------- */
  (function clockTool() {
    var root = document.querySelector('[data-clock]');
    if (!root) return;

    var timeEl = root.querySelector('[data-time]');
    var weekdayEl = root.querySelector('[data-weekday]');
    var dateEl = root.querySelector('[data-date]');
    var placeEl = root.querySelector('[data-place]');
    var tzEl = root.querySelector('[data-tz]');
    var secEl = root.querySelector('[data-sec]');
    var locateBtn = root.querySelector('[data-locate]');
    var fullBtn = root.querySelector('[data-fullscreen]');
    var statusEl = root.querySelector('[data-status]');

    var DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
    var MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
      'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

    function pad(n) { return (n < 10 ? '0' : '') + n; }

    function tick() {
      var now = new Date();
      if (timeEl) timeEl.textContent = pad(now.getHours()) + ':' + pad(now.getMinutes());
      if (secEl) secEl.textContent = ':' + pad(now.getSeconds());
      if (weekdayEl) weekdayEl.textContent = DAYS[now.getDay()];
      if (dateEl) dateEl.textContent = now.getDate() + ' de ' + MONTHS[now.getMonth()] + ' de ' + now.getFullYear();
    }

    tick();
    window.setInterval(tick, 1000);

    try {
      if (tzEl) tzEl.textContent = Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, ' ');
    } catch (e) {}

    function locate() {
      if (!navigator.geolocation) {
        if (placeEl) placeEl.textContent = 'Hora local del dispositivo';
        if (statusEl) statusEl.textContent = 'Sin ubicación · usando la hora local';
        return;
      }
      if (statusEl) statusEl.textContent = 'Pidiendo ubicación…';
      navigator.geolocation.getCurrentPosition(function (pos) {
        var lat = pos.coords.latitude;
        var lon = pos.coords.longitude;
        if (statusEl) statusEl.textContent = '';
        if (placeEl) placeEl.textContent = lat.toFixed(2) + ', ' + lon.toFixed(2);
        fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=' + lat + '&lon=' + lon + '&accept-language=es')
          .then(function (r) { return r.json(); })
          .then(function (data) {
            var a = (data && data.address) || {};
            var name = a.city || a.town || a.village || a.municipality || a.county || a.state || '';
            if (name && placeEl) placeEl.textContent = name;
            if (a.country && statusEl) statusEl.textContent = a.country;
          })
          .catch(function () {});
      }, function () {
        if (statusEl) statusEl.textContent = 'Sin permiso de ubicación · usando tu hora local';
        if (placeEl) placeEl.textContent = 'Ubicación no disponible';
      }, { enableHighAccuracy: false, timeout: 9000, maximumAge: 600000 });
    }

    if (locateBtn) locateBtn.addEventListener('click', locate);

    if (fullBtn) fullBtn.addEventListener('click', function () {
      var target = document.documentElement;
      if (!document.fullscreenElement && target.requestFullscreen) {
        target.requestFullscreen().catch(function () {});
      } else if (document.exitFullscreen) {
        document.exitFullscreen().catch(function () {});
      }
    });

    locate();
  })();

  /* ---------- imagen de color ---------- */
  (function colorTool() {
    var root = document.querySelector('[data-color-tool]');
    if (!root) return;

    var input = root.querySelector('[data-color]');
    var hexOut = root.querySelector('[data-hex]');
    var preview = root.querySelector('[data-swatch]');
    var sizeBtns = root.querySelectorAll('[data-size]');
    var wInput = root.querySelector('[data-w]');
    var hInput = root.querySelector('[data-h]');
    var downloadBtn = root.querySelector('[data-download]');
    var statusEl = root.querySelector('[data-status]');
    var presetBtns = root.querySelectorAll('[data-preset]');

    var size = 'square';
    var SIZES = {
      vertical: [1080, 1920],
      horizontal: [1920, 1080],
      square: [1080, 1080]
    };

    function setStatus(t) { if (statusEl) statusEl.textContent = t; }

    function paint(color) {
      if (input) input.value = color;
      if (hexOut) hexOut.textContent = color.toUpperCase();
      if (preview) preview.style.background = color;
    }

    if (input) input.addEventListener('input', function () { paint(input.value); });

    Array.prototype.slice.call(presetBtns).forEach(function (b) {
      b.addEventListener('click', function () { paint(b.getAttribute('data-preset')); });
    });

    Array.prototype.slice.call(sizeBtns).forEach(function (b) {
      b.addEventListener('click', function () {
        size = b.getAttribute('data-size');
        Array.prototype.slice.call(sizeBtns).forEach(function (x) {
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        });
        root.classList.toggle('is-custom', size === 'custom');
      });
    });

    function dimensions() {
      if (size === 'custom') {
        var w = Math.max(16, Math.min(8000, parseInt(wInput && wInput.value, 10) || 1080));
        var h = Math.max(16, Math.min(8000, parseInt(hInput && hInput.value, 10) || 1080));
        return [w, h];
      }
      return SIZES[size] || SIZES.square;
    }

    if (downloadBtn) downloadBtn.addEventListener('click', function () {
      var color = input ? input.value : '#D9552B';
      var d = dimensions();
      var canvas = document.createElement('canvas');
      canvas.width = d[0];
      canvas.height = d[1];
      var g = canvas.getContext('2d');
      g.fillStyle = color;
      g.fillRect(0, 0, d[0], d[1]);

      canvas.toBlob(function (blob) {
        if (!blob) { setStatus('No se pudo generar la imagen'); return; }
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'color-' + color.replace('#', '') + '-' + d[0] + 'x' + d[1] + '.png';
        document.body.appendChild(a);
        a.click();
        window.setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1200);
        setStatus('Descargado ' + a.download);
      }, 'image/png');
    });

    paint(input ? input.value : '#D9552B');
    root.classList.toggle('is-custom', size === 'custom');
  })();

  /* ---------- año del pie ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
