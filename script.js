(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* Tema terang / gelap */
  var THEME_KEY = 'infinity_theme';
  var themeToggle = $('#themeToggle');
  var savedTheme = null;
  try {
    savedTheme = localStorage.getItem(THEME_KEY);
  } catch (err) {
    savedTheme = null;
  }
  if (savedTheme === 'dark' || savedTheme === 'light') {
    document.documentElement.setAttribute('data-theme', savedTheme);
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme');
      if (!current) {
        current = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
      var next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (err) { /* ignore storage errors */ }
    });
  }

  /* Menu mobile */
  var toggle = $('#navToggle');
  var menu = $('#navMenu');
  function closeMenu() {
    if (!menu || !toggle) return;
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Buka menu');
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
    });
    $$('a', menu).forEach(function (a) {
      a.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('open') && !menu.contains(e.target) && !toggle.contains(e.target)) {
        closeMenu();
      }
    });
  }

  /* Indikator progres gulir & bayangan header */
  var header = $('.site-header');
  var progress = $('#scrollProgress');
  var toTop = $('#toTop');

  function onScroll() {
    var scrollY = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle('scrolled', scrollY > 12);
    if (toTop) toTop.hidden = scrollY < 480;
    if (progress) {
      var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      var pct = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollY / maxScroll) * 100)) : 0;
      progress.style.width = pct.toFixed(2) + '%';
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* Muncul saat scroll */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          revealObs.unobserve(e.target);
        }
      });
    }, { threshold: 0.02 });
    reveals.forEach(function (el) { revealObs.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('visible'); });
  }

  /* Menu aktif sesuai bagian yang terlihat */
  var links = $$('.nav-menu a');
  var sections = links.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id);
          });
        }
      });
    }, { rootMargin: '-42% 0px -50% 0px' });
    sections.forEach(function (s) { navObs.observe(s); });
  }

  /* Hitung angka statistik */
  var counters = $$('[data-count]');
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var duration = 1200;
    var start = null;
    function step(ts) {
      if (start === null) start = ts;
      var t = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased);
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var countObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          runCounter(e.target);
          countObs.unobserve(e.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { countObs.observe(el); });
  } else {
    counters.forEach(function (el) { el.textContent = el.getAttribute('data-count'); });
  }

  /* Pencarian & filter peran member */
  var input = $('#memberSearch');
  var cards = $$('#memberGrid .member');
  var chips = $$('.filter-chips .chip');
  var countLabel = $('#memberCount');
  var emptyMsg = $('#memberEmpty');
  var activeFilter = 'all';

  function getCategory(card) {
    var explicit = card.getAttribute('data-category');
    if (explicit) return explicit.toLowerCase();
    var roleEl = $('.role', card);
    var roleText = roleEl ? roleEl.textContent.trim().toLowerCase() : '';
    return roleText === 'anggota' ? 'anggota' : 'pengurus';
  }

  function filterMembers() {
    var q = input ? (input.value || '').trim().toLowerCase() : '';
    var shown = 0;
    cards.forEach(function (card) {
      var hay = (card.getAttribute('data-search') || card.textContent).toLowerCase();
      var matchesQuery = q === '' || hay.indexOf(q) !== -1;
      var matchesCategory = activeFilter === 'all' || getCategory(card) === activeFilter;
      var match = matchesQuery && matchesCategory;
      card.hidden = !match;
      if (match) shown++;
    });
    if (countLabel) countLabel.textContent = shown + ' dari ' + cards.length + ' member';
    if (emptyMsg) emptyMsg.hidden = shown !== 0;
  }

  if (chips.length) {
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        activeFilter = chip.getAttribute('data-filter') || 'all';
        chips.forEach(function (c) { c.classList.toggle('active', c === chip); });
        filterMembers();
      });
    });
  }

  if (input) {
    input.addEventListener('input', filterMembers);
  }
  filterMembers();

  /* Tahun otomatis di footer */
  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* Instrumen latar ambien (Web Audio API, offline & tanpa ketergantungan eksternal) */
  var audioPill = $('#audioPill');
  var audioToggle = $('#audioToggle');
  var audioStatus = $('#audioStatus');

  var AudioCtx = window.AudioContext || window.webkitAudioContext;
  var ctx = null;
  var masterGain = null;
  var loopTimer = null;
  var stepIndex = 0;
  var isPlaying = false;
  var userPaused = false;

  /* Progresi akor hangat (Dm9 -> BbMaj7 -> FMaj7 -> C) */
  var CHORDS = [
    { pad: [146.83, 220.00, 329.63, 349.23], arp: [293.66, 440.00, 523.25, 659.25, 587.33, 440.00, 523.25, 659.25] },
    { pad: [116.54, 174.61, 220.00, 293.66], arp: [233.08, 349.23, 440.00, 587.33, 523.25, 349.23, 440.00, 523.25] },
    { pad: [174.61, 261.63, 329.63, 440.00], arp: [349.23, 523.25, 659.25, 880.00, 783.99, 523.25, 659.25, 587.33] },
    { pad: [130.81, 196.00, 293.66, 329.63], arp: [261.63, 392.00, 493.88, 659.25, 587.33, 493.88, 392.00, 523.25] }
  ];

  function setInstrumentUI(playing, label, needsGesture) {
    isPlaying = Boolean(playing);
    if (audioPill) {
      audioPill.classList.toggle('is-playing', isPlaying);
      audioPill.classList.toggle('needs-gesture', Boolean(needsGesture));
    }
    if (audioToggle) {
      audioToggle.setAttribute('aria-pressed', String(isPlaying));
      audioToggle.setAttribute('aria-label', isPlaying ? 'Jeda instrumen' : 'Putar instrumen');
    }
    if (audioStatus && label) audioStatus.textContent = label;
  }

  function ensureGraph() {
    if (ctx || !AudioCtx) return;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);

    var toneFilter = ctx.createBiquadFilter();
    toneFilter.type = 'lowpass';
    toneFilter.frequency.value = 1850;
    toneFilter.Q.value = 0.6;

    var delay = ctx.createDelay(1.0);
    delay.delayTime.value = 0.34;
    var feedback = ctx.createGain();
    feedback.gain.value = 0.28;
    var echoFilter = ctx.createBiquadFilter();
    echoFilter.type = 'lowpass';
    echoFilter.frequency.value = 1100;

    toneFilter.connect(masterGain);
    toneFilter.connect(delay);
    delay.connect(echoFilter);
    echoFilter.connect(feedback);
    feedback.connect(delay);
    echoFilter.connect(masterGain);

    masterGain.connect(ctx.destination);
    ctx._toneInput = toneFilter;
  }

  function playPadVoice(freq, startTime, duration) {
    if (!ctx || !ctx._toneInput) return;
    var osc1 = ctx.createOscillator();
    var osc2 = ctx.createOscillator();
    var gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 1.002, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.032, startTime + 1.1);
    gain.gain.setValueAtTime(0.032, startTime + duration - 1.3);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx._toneInput);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  }

  function playPluckNote(freq, startTime) {
    if (!ctx || !ctx._toneInput) return;
    var osc = ctx.createOscillator();
    var overtone = ctx.createOscillator();
    var overGain = ctx.createGain();
    var env = ctx.createGain();

    osc.type = 'sine';
    overtone.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    overtone.frequency.setValueAtTime(freq * 2, startTime);
    overGain.gain.setValueAtTime(0.16, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(0.065, startTime + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.75);

    osc.connect(env);
    overtone.connect(overGain);
    overGain.connect(env);
    env.connect(ctx._toneInput);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + 1.85);
    overtone.stop(startTime + 1.85);
  }

  function scheduleBar() {
    if (!ctx || !isPlaying || document.hidden) return;
    var chord = CHORDS[stepIndex % CHORDS.length];
    var now = ctx.currentTime + 0.05;
    var barDuration = 3.84;
    var noteStep = barDuration / chord.arp.length;

    chord.pad.forEach(function (f) {
      playPadVoice(f, now, barDuration + 0.4);
    });
    chord.arp.forEach(function (f, idx) {
      playPluckNote(f, now + idx * noteStep);
    });

    stepIndex++;
  }

  function startInstrument() {
    if (!AudioCtx) {
      setInstrumentUI(false, 'Audio Tidak Didukung', false);
      return;
    }
    ensureGraph();
    if (ctx.state === 'suspended') {
      setInstrumentUI(false, 'Ketuk untuk Instrumen', true);
    }
    ctx.resume().then(function () {
      if (ctx.state !== 'running') {
        setInstrumentUI(false, 'Ketuk untuk Instrumen', true);
        return;
      }
      if (isPlaying) return;
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 1.2);
      setInstrumentUI(true, 'Instrumen Aktif', false);
      scheduleBar();
      if (loopTimer) clearInterval(loopTimer);
      loopTimer = setInterval(scheduleBar, 3840);
    }).catch(function () {
      setInstrumentUI(false, 'Ketuk untuk Instrumen', true);
    });
  }

  function pauseInstrument() {
    if (!ctx || !masterGain) return;
    if (loopTimer) {
      clearInterval(loopTimer);
      loopTimer = null;
    }
    masterGain.gain.cancelScheduledValues(ctx.currentTime);
    masterGain.gain.setValueAtTime(masterGain.gain.value, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    setInstrumentUI(false, 'Instrumen Dijeda', false);
  }

  function onFirstGesture(e) {
    if (userPaused || isPlaying) return;
    if (audioToggle && (e.target === audioToggle || audioToggle.contains(e.target))) return;
    startInstrument();
  }

  if (audioToggle) {
    audioToggle.addEventListener('click', function () {
      if (isPlaying) {
        userPaused = true;
        pauseInstrument();
      } else {
        userPaused = false;
        startInstrument();
      }
    });
  }

  if (AudioCtx) {
    startInstrument();
    ['pointerdown', 'keydown', 'touchend'].forEach(function (evt) {
      document.addEventListener(evt, onFirstGesture, { passive: true });
    });
  }
})();
