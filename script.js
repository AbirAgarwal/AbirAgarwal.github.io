/* ABIR.OS — interactions. Progressive enhancement: the page is readable without this file. */
(function () {
  'use strict';

  var doc = document.documentElement;
  doc.classList.replace('no-js', 'js');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- intro (once per session, skippable) ---------- */
  var intro = $('#intro');
  var introBar = $('#introBar');
  var introStatus = $('#introStatus');
  var introSkip = $('#introSkip');
  var introSeen = false;
  try { introSeen = sessionStorage.getItem('abiros-intro') === '1'; } catch (e) {}

  function finishIntro() {
    if (!intro || intro.classList.contains('is-done')) return;
    intro.classList.add('is-done');
    intro.setAttribute('aria-hidden', 'true');
    intro.setAttribute('inert', '');
    doc.classList.add('ready');
    try { sessionStorage.setItem('abiros-intro', '1'); } catch (e) {}
    window.setTimeout(function () { if (intro && intro.parentNode) intro.parentNode.removeChild(intro); }, 800);
  }

  if (intro) {
    if (reduceMotion || introSeen) {
      finishIntro();
    } else {
      intro.removeAttribute('aria-hidden');
      var steps = ['Starting personal environment', 'Loading projects', 'Ready'];
      var i = 0;
      var stepTimer = window.setInterval(function () {
        i = Math.min(i + 1, steps.length - 1);
        introStatus.textContent = steps[i];
      }, 480);
      // Force a reflow so the bar transition runs.
      void introBar.offsetWidth;
      introBar.style.transform = 'scaleX(1)';
      var done = window.setTimeout(function () { window.clearInterval(stepTimer); finishIntro(); }, 1500);
      var skip = function () { window.clearTimeout(done); window.clearInterval(stepTimer); finishIntro(); };
      introSkip.addEventListener('click', skip);
      document.addEventListener('keydown', function onKey(e) {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { skip(); document.removeEventListener('keydown', onKey); }
      });
    }
  } else {
    doc.classList.add('ready');
  }

  /* ---------- header, progress and scroll-spy ---------- */
  var header = $('#siteHeader');
  var progress = $('#progress');
  var navLinks = $$('#siteNav a[data-spy]');
  var spyTargets = navLinks.map(function (a) { return $('#' + a.getAttribute('data-spy')); }).filter(Boolean);
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var max = (document.documentElement.scrollHeight - window.innerHeight) || 1;
    header.classList.toggle('is-scrolled', y > 24);
    progress.style.transform = 'scaleX(' + Math.min(1, y / max) + ')';

    var probe = window.innerHeight * 0.35;
    var current = null;
    spyTargets.forEach(function (sec) { if (sec.getBoundingClientRect().top <= probe) current = sec.id; });
    navLinks.forEach(function (a) {
      var on = a.getAttribute('data-spy') === current;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });

    if (!reduceMotion) {
      $$('[data-parallax]').forEach(function (el) {
        var f = parseFloat(el.getAttribute('data-parallax')) || 0;
        el.style.setProperty('--py', (y * f).toFixed(1) + 'px');
      });
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---------- reveal on scroll ---------- */
  var revealEls = $$('.reveal, .timeline li');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- mobile menu (focus, keyboard and inert background) ---------- */
  var toggle = $('#menuToggle');
  var nav = $('#siteNav');
  var background = document.querySelectorAll('main, footer');
  function setMenu(open, keepFocus) {
    var wasOpen = nav.classList.contains('is-open');
    if (open === wasOpen) return;
    nav.classList.toggle('is-open', open);
    header.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.querySelector('.sr-only').textContent = open ? 'Close menu' : 'Menu';
    doc.classList.toggle('is-locked', open);
    for (var i = 0; i < background.length; i++) {
      if (open) background[i].setAttribute('inert', ''); else background[i].removeAttribute('inert');
    }
    if (open) {
      // Defer so the newly visible links are focusable when focus moves.
      void nav.offsetWidth;
      if (navLinks[0]) navLinks[0].focus();
    } else if (!keepFocus) {
      toggle.focus();
    }
  }
  toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
  navLinks.forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (!nav.classList.contains('is-open')) return;
    if (e.key === 'Escape') { e.preventDefault(); setMenu(false); return; }
    if (e.key === 'Tab') {
      // Focus cycles only through the menu links and the close button.
      var focusables = navLinks.concat([toggle]);
      var first = focusables[0], last = focusables[focusables.length - 1];
      var idx = focusables.indexOf(document.activeElement);
      if (idx === -1) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
      else if (e.shiftKey && idx === 0) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && idx === focusables.length - 1) { e.preventDefault(); first.focus(); }
    }
  });
  window.matchMedia('(min-width: 961px)').addEventListener('change', function (m) { if (m.matches) setMenu(false, true); });

  /* ---------- custom cursor (fine pointers only) ---------- */
  if (finePointer && !reduceMotion) {
    doc.classList.add('has-cursor');
    var cur = $('.cursor');
    var mx = -100, my = -100, cx = -100, cy = -100;
    window.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; cur.classList.add('is-on'); }, { passive: true });
    (function loop() {
      cx += (mx - cx) * 0.22; cy += (my - cy) * 0.22;
      cur.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      window.requestAnimationFrame(loop);
    })();
    $$('a, button').forEach(function (el) {
      el.addEventListener('pointerenter', function () { cur.classList.add('is-hover'); });
      el.addEventListener('pointerleave', function () { cur.classList.remove('is-hover'); });
    });
  }

  /* ---------- subtle 3-D tilt on the identity card (fine pointers only) ---------- */
  var card = $('.sys-card');
  if (card && finePointer && !reduceMotion) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = 'rotateX(' + (-py * 6).toFixed(2) + 'deg) rotateY(' + (px * 8).toFixed(2) + 'deg)';
    });
    card.addEventListener('pointerleave', function () { card.style.transform = ''; });
  }

  /* ---------- copy email ---------- */
  var copyBtn = $('#copyEmail');
  if (copyBtn) {
    var label = copyBtn.querySelector('span');
    var email = 'abiragarwal1501@gmail.com';
    var reset = function (text) {
      label.textContent = text;
      copyBtn.classList.add('is-copied');
      window.setTimeout(function () { label.textContent = 'Copy email'; copyBtn.classList.remove('is-copied'); }, 2000);
    };
    var fallbackCopy = function () {
      var ta = document.createElement('textarea');
      ta.value = email; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      reset(ok ? 'Copied' : 'Copy failed');
    };
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () { reset('Copied'); }, fallbackCopy);
      } else { fallbackCopy(); }
    });
  }

  /* ---------- GitHub: recently updated public repositories (cached, with fallback) ---------- */
  var list = $('#repoList');
  if (list) {
    var CACHE_KEY = 'abiros-repos-v1';
    var TTL = 30 * 60 * 1000;
    var fmt = function (iso) {
      var d = new Date(iso);
      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    };
    var el = function (tag, cls, text) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      return n;
    };
    var render = function (repos) {
      if (!repos.length) return;
      list.textContent = '';
      repos.forEach(function (r) {
        var a = el('a', 'repo is-in');
        a.href = r.html_url;
        a.rel = 'noopener';
        a.appendChild(el('span', 'repo__name', r.name));
        if (r.description) a.appendChild(el('span', 'repo__desc', r.description));
        var meta = [r.language || 'Repository', 'Updated ' + fmt(r.updated_at)].join(' · ');
        a.appendChild(el('span', 'repo__meta', meta));
        list.appendChild(a);
      });
    };
    var cached = null;
    try { cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null'); } catch (e) {}
    if (cached && Date.now() - cached.t < TTL) {
      render(cached.data);
    } else if ('fetch' in window && 'AbortController' in window) {
      var ctrl = new AbortController();
      var timer = window.setTimeout(function () { ctrl.abort(); }, 5000);
      fetch('https://api.github.com/users/AbirAgarwal/repos?sort=updated&per_page=12', {
        headers: { Accept: 'application/vnd.github+json' }, signal: ctrl.signal
      }).then(function (res) {
        if (!res.ok) throw new Error('GitHub ' + res.status);
        return res.json();
      }).then(function (all) {
        var repos = all.filter(function (r) { return !r.fork && !r.archived; }).slice(0, 6)
          .map(function (r) { return { name: r.name, description: r.description, language: r.language, html_url: r.html_url, updated_at: r.updated_at }; });
        if (repos.length) {
          render(repos);
          try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), data: repos })); } catch (e) {}
        }
      }).catch(function () { /* keep the saved list */ }).then(function () { window.clearTimeout(timer); });
    }
  }
})();
