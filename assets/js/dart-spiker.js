/**
 * Convivium Dart Spikeri: turnuva tarzı sesli sayım (Türkçe / English).
 *
 * Sesler yapay zekâ ile üretilmiş hazır kayıtlardır, gerçek bir spikerin sesi değildir.
 * Kayıtlar gerektikçe tek tek yüklenir: {base}/{tr|en}/{anahtar}.mp3 ve {base}/salon/{ad}.mp3
 *   s0..s180  tur toplamı          n2..n170  bitirmek için kalan sayı
 *   bust, start, go, win, start-red, start-blue, win-red, win-blue
 *   ad-<isim> oyuncu adı
 * Kaydı olmayan ad, cihazın kendi (yerel) sesiyle okunur. O da yoksa "kırmızı oyuncu" denir.
 */
(function () {
  'use strict';

  var dil = window.ConviviumDartDil;
  var PREF_KEY = 'convivium.dart.spiker';
  var BOGEY = { 159: 1, 162: 1, 163: 1, 165: 1, 166: 1, 168: 1, 169: 1 };
  var BASE = (window.DART_SPIKER_BASE || '/assets/audio/dart').replace(/\/$/, '');
  // Kaydı hazır adlar, dile göre. Yeni ad eklemek için kaydı koyup adı buraya yazmak yeter.
  var NAMES = window.DART_SPIKER_NAMES || { tr: [], en: [] };
  var LABELS = { off: 'Spiker kapalı', tr: 'Türkçe', en: 'English' };

  var ctx = null, master = null, voiceBus = null, crowdBus = null;
  var buffers = {};
  var active = [];
  var token = 0;           // her yeni anons bir öncekini geçersiz kılar
  var ambient = null;
  var lang = readPref();
  // Ziyaretçi sitenin ses düğmesiyle sesi kapattıysa spiker de susar.
  // Düğmeye hiç basılmamışsa kayıt yoktur ve spiker çalar.
  var siteMuted = readSiteMuted();

  function readSiteMuted() {
    try { return localStorage.getItem('convivium.audio.enabled') === 'false'; } catch (e) { return false; }
  }

  function readPref() {
    try {
      var v = localStorage.getItem(PREF_KEY);
      return LABELS[v] ? v : 'tr';
    } catch (e) { return 'tr'; }
  }

  function ensureContext() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    // iPhone sessiz moddayken de çalsın (eski sürümlerde bu özellik yoktur).
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* yok say */ }
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      voiceBus = ctx.createGain();
      crowdBus = ctx.createGain();
      crowdBus.gain.value = 0.8;
      voiceBus.connect(master);
      crowdBus.connect(master);
      master.connect(ctx.destination);
    }
    // iPhone başka uygulamadan dönünce "interrupted" durumuna düşebilir.
    if (ctx.state !== 'running') ctx.resume().catch(function () {});
    return true;
  }

  function load(path) {
    if (!buffers[path]) {
      buffers[path] = fetch(BASE + '/' + path + '.mp3')
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(function (data) {
          return new Promise(function (ok, no) { ctx.decodeAudioData(data, ok, no); });
        })
        .catch(function () { delete buffers[path]; return null; });
    }
    return buffers[path];
  }

  function preload(keys) {
    if (!isOn() || !ctx) return;
    keys.forEach(function (k) { load(k.indexOf('/') > 0 ? k : lang + '/' + k); });
  }

  function playBuffer(buffer, bus, when, gain) {
    var src = ctx.createBufferSource();
    var g = ctx.createGain();
    g.gain.value = gain == null ? 1 : gain;
    src.buffer = buffer;
    src.connect(g);
    g.connect(bus);
    src.start(when || 0);
    var item = { src: src, g: g };
    active.push(item);
    src.onended = function () { active = active.filter(function (x) { return x !== item; }); };
    return item;
  }

  function stop() {
    token += 1;
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (!ctx) return;
    var now = ctx.currentTime;
    active.forEach(function (a) {
      a.g.gain.setTargetAtTime(0, now, 0.03);
      try { a.src.stop(now + 0.15); } catch (e) { /* zaten bitti */ }
    });
    active = [];
  }

  function wait(sec) { return new Promise(function (ok) { setTimeout(ok, Math.max(0, sec * 1000)); }); }

  // Yankı kuyruğu bir sonraki parçanın altına binsin diye kayıt bitmeden devam edilir.
  function say(key, my, tail) {
    return load(lang + '/' + key).then(function (buf) {
      if (!buf || my !== token) return false;
      playBuffer(buf, voiceBus);
      return wait(buf.duration - (tail == null ? 0.55 : tail)).then(function () { return my === token; });
    });
  }

  function crowd(name, delay, gain) {
    var my = token;
    return load('salon/' + name).then(function (buf) {
      if (buf && my === token) playBuffer(buf, crowdBus, ctx.currentTime + (delay || 0), gain);
    });
  }

  function slug(name) {
    var map = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
    return String(name).toLocaleLowerCase('tr')
      .replace(/[çğıöşüâîû]/g, function (c) { return map[c]; })
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  // { type:'clip', key } | { type:'device', text, voice } | null
  function resolveName(raw) {
    var name = String(raw || '').trim();
    if (!name || name.indexOf('@') >= 0 || name.length > 24) return null; // e-posta asla okunmaz
    var full = slug(name), first = slug(name.split(/\s+/)[0]);
    var list = NAMES[lang] || [];
    if (list.indexOf(full) >= 0) return { type: 'clip', key: 'ad-' + full };
    if (list.indexOf(first) >= 0) return { type: 'clip', key: 'ad-' + first };
    if (/^(kirmizi|mavi)-oyuncu$/.test(full) || !/[a-zçğıöşü]{2}/i.test(name)) return null;
    var voice = deviceVoice();
    return voice ? { type: 'device', text: name, voice: voice } : null;
  }

  function deviceVoice() {
    if (!window.speechSynthesis) return null;
    var list = window.speechSynthesis.getVoices().filter(function (v) {
      return v.localService && v.lang.toLowerCase().replace('_', '-').indexOf(lang) === 0;
    });
    if (lang === 'en') list.sort(function (a, b) { return /GB/i.test(b.lang) - /GB/i.test(a.lang); });
    return list[0] || null;
  }

  function sayName(n, my) {
    if (n.type === 'clip') return say(n.key, my, 0.62);
    return new Promise(function (ok) {
      var done = false;
      function end() { if (!done) { done = true; ok(my === token); } }
      var u = new SpeechSynthesisUtterance(n.text);
      u.voice = n.voice;
      u.lang = n.voice.lang;
      u.rate = 0.95;
      u.onend = end;
      u.onerror = end;
      window.speechSynthesis.speak(u);
      setTimeout(end, 3500);
    });
  }

  function chain(steps) {
    var my = token;
    return steps.reduce(function (p, step) {
      return p.then(function (ok) { return ok === false ? false : step(my); });
    }, Promise.resolve(true));
  }

  function isOn() { return lang !== 'off' && !siteMuted && !!(window.AudioContext || window.webkitAudioContext); }
  function ready() { return isOn() && ensureContext(); }

  // --- Anonslar ---
  function start(slot, name) {
    if (!ready()) return;
    stop();
    setAmbient(true);
    var n = resolveName(name), color = slot === 'BLUE' ? 'blue' : 'red';
    if (!n) return chain([function (my) { return say('start-' + color, my); }]);
    if (lang === 'tr') {
      return chain([
        function (my) { return say('start', my, 0.62); },
        function (my) { return sayName(n, my); },
        function (my) { return say('go', my); }
      ]);
    }
    return chain([function (my) { return sayName(n, my); }, function (my) { return say('start', my); }]);
  }

  // total: tur toplamı, need: sıradaki oyuncunun kalan sayısı (bitirilebiliyorsa söylenir)
  function score(total, need) {
    if (!ready()) return;
    stop();
    setAmbient(true);
    if (total === 180) crowd('coskun', 0.9, 1);
    else if (total >= 140) crowd('alkis', 0.7, 1);
    else if (total >= 100) crowd('alkis', 0.7, 0.55);
    return chain([
      function (my) { return say('s' + total, my, 0.35); },
      function (my) { return canFinish(need) ? say('n' + need, my) : true; }
    ]);
  }

  function bust(need) {
    if (!ready()) return;
    stop();
    crowd('uuu', 0, 0.8);
    return chain([
      function (my) { return say('bust', my, 0.35); },
      function (my) { return canFinish(need) ? say('n' + need, my) : true; }
    ]);
  }

  function need(n) {
    if (!ready() || !canFinish(n)) return;
    stop();
    return chain([function (my) { return say('n' + n, my); }]);
  }

  function win(slot, name) {
    if (!ready()) return;
    stop();
    crowd('zafer', 0.5, 1);
    var n = resolveName(name), color = slot === 'BLUE' ? 'blue' : 'red';
    var my = token;
    var steps = n
      ? [function (t) { return say('win', t, 0.62); }, function (t) { return sayName(n, t); }]
      : [function (t) { return say('win-' + color, t); }];
    // Maç bitti: anonstan sonra salon uğultusu yavaşça kesilir. Yeni maç başladıysa dokunulmaz.
    return chain(steps).then(function () { if (my === token) setAmbient(false, 1.2); });
  }

  function canFinish(n) { return n >= 2 && n <= 170 && !BOGEY[n]; }

  // fade: kapanışın zaman sabiti (saniye)
  function setAmbient(on, fade) {
    if (!ctx) return;
    if (on && !ambient) {
      ambient = {};
      load('salon/ortam').then(function (buf) {
        if (!buf || !ambient || ambient.src) return;
        var src = ctx.createBufferSource(), g = ctx.createGain();
        src.buffer = buf;
        src.loop = true;
        src.loopStart = 0.06;                 // mp3 başındaki boşluğu atla
        src.loopEnd = buf.duration - 0.06;
        g.gain.value = 0;
        g.gain.setTargetAtTime(0.7, ctx.currentTime, 0.8);
        src.connect(g);
        g.connect(crowdBus);
        src.start(0, 0.06);
        ambient.src = src;
        ambient.g = g;
      });
    } else if (!on && ambient) {
      if (ambient.src) {
        var t = fade || 0.1;
        ambient.g.gain.setTargetAtTime(0, ctx.currentTime, t);
        ambient.src.stop(ctx.currentTime + t * 5);
      }
      ambient = null;
    }
  }

  function setLang(next) {
    if (!LABELS[next]) return;
    stop();
    lang = next;
    dil.sec(next); // yazılar da aynı dile geçer; spiker kapanınca dil değişmez
    try { localStorage.setItem(PREF_KEY, next); } catch (e) { /* özel sekme */ }
    if (next === 'off') setAmbient(false);
    else if (ready()) preload(['s26', 's60', 'bust', 'win', 'salon/alkis', 'salon/coskun', 'salon/zafer', 'salon/uuu']);
    paint();
  }

  // --- Seçim düğmeleri ---
  var root = null;
  function paint() {
    if (!root) return;
    root.querySelectorAll('button').forEach(function (b) {
      var on = b.dataset.spiker === lang;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }
  function mount(host) {
    root = document.createElement('div');
    root.className = 'dart-mode-select dart-spiker';
    root.setAttribute('role', 'group');
    root.setAttribute('aria-labelledby', 'spikerLabel');
    var box = document.createElement('div');
    box.className = 'dart-setting';
    var label = document.createElement('span');
    label.className = 'dart-setting-label';
    label.id = 'spikerLabel';
    dil.yaz(label, 'Dil ve spiker');
    box.appendChild(label);
    box.appendChild(root);
    ['tr', 'en', 'off'].forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'dart-mode-btn';
      b.dataset.spiker = k;
      dil.yaz(b, LABELS[k]);
      root.appendChild(b);
    });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-spiker]');
      if (b) setLang(b.dataset.spiker);
    });
    // Ses modelinin lisansı, sesin yapay zekâ üretimi olduğunun açıkça yazılmasını istiyor.
    // Ayarların arasında yer kaplamaz, sayfanın en altında durur.
    var note = document.createElement('p');
    note.className = 'dart-shell dart-spiker-note';
    dil.yaz(note, 'Spikerin ve salonun sesi yapay zekâ ile üretildi.');
    document.getElementById('dartApp').after(note);
    host.appendChild(box);
    paint();
  }

  window.addEventListener('convivium:audio-state', function (e) {
    siteMuted = !(e.detail && e.detail.enabled);
    if (siteMuted) { stop(); setAmbient(false); }
    paint();
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { stop(); setAmbient(false); }
  });
  if (window.speechSynthesis) window.speechSynthesis.getVoices(); // liste ilk çağrıda dolmaya başlar

  var hostEl = document.querySelector('.dart-settings');
  if (hostEl) mount(hostEl);

  window.ConviviumDartSpiker = {
    start: start, score: score, bust: bust, need: need, win: win, stop: stop,
    setLang: setLang, getLang: function () { return lang; }, isOn: isOn,
    resolveName: resolveName, preload: preload
  };
})();
