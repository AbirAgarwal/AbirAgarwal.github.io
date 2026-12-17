/* ABIR.OS V3 — interactions. Progressive enhancement: the page reads fully without this file. */
(function () {
  'use strict';

  var doc = document.documentElement;
  doc.classList.replace('no-js', 'js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  var EMAIL = 'abiragarwal1501@gmail.com';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- loader (once per session, skippable) ---------- */
  var loader = $('#loader');
  var counter = $('#loaderCount');
  var skip = $('#loaderSkip');
  var seen = false;
  try { seen = sessionStorage.getItem('abiros-v3') === '1'; } catch (e) {}
  var titleIn = function () { $('#hero-title').classList.add('is-in'); };
  var finishLoader = function () {
    if (!loader || loader.classList.contains('is-done')) return;
    loader.classList.add('is-done');
    loader.setAttribute('inert', '');
    doc.classList.add('ready');
    titleIn();
    try { sessionStorage.setItem('abiros-v3', '1'); } catch (e) {}
    window.setTimeout(function () { if (loader && loader.parentNode) loader.parentNode.removeChild(loader); }, 900);
  };
  if (loader) {
    if (reduce.matches || seen) {
      finishLoader();
    } else {
      var start = performance.now();
      var DUR = 1400;
      var tick = function (now) {
        var p = Math.min(1, (now - start) / DUR);
        counter.textContent = String(Math.round(p * 100)).padStart(3, '0');
        if (p < 1) window.requestAnimationFrame(tick); else window.setTimeout(finishLoader, 220);
      };
      window.requestAnimationFrame(tick);
      skip.addEventListener('click', finishLoader);
      document.addEventListener('keydown', function onKey(e) {
        if (e.key === 'Escape') { finishLoader(); document.removeEventListener('keydown', onKey); }
      });
    }
  } else {
    doc.classList.add('ready');
    titleIn();
  }

  /* ---------- header, progress, scroll-spy, scrubbed words ---------- */
  var header = $('#siteHeader');
  var progress = $('#progress');
  var navLinks = $$('#siteNav a[data-spy]');
  var spyTargets = navLinks.map(function (a) { return $('#' + a.getAttribute('data-spy')); }).filter(Boolean);
  var scrubs = $$('[data-words]');
  var ticking = false;

  /* split text into word spans once; spaces and element children are kept intact */
  scrubs.forEach(function (root) {
    var nodes = Array.prototype.slice.call(root.childNodes);
    nodes.forEach(function (node) {
      if (node.nodeType === 3) {
        var frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          var s = document.createElement('span');
          s.className = 'w';
          s.textContent = part;
          frag.appendChild(s);
        });
        root.replaceChild(frag, node);
      } else if (node.nodeType === 1) {
        var wrap = document.createElement('span');
        wrap.className = 'w';
        root.replaceChild(wrap, node);
        wrap.appendChild(node);
      }
    });
  });

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var vh = window.innerHeight;
    var max = (document.documentElement.scrollHeight - vh) || 1;
    header.classList.toggle('is-scrolled', y > 24);
    progress.style.transform = 'scaleX(' + Math.min(1, y / max) + ')';
    doc.style.setProperty('--sy', String(Math.round(y)));

    var probe = vh * 0.35;
    var current = null;
    spyTargets.forEach(function (sec) { if (sec.getBoundingClientRect().top <= probe) current = sec.id; });
    navLinks.forEach(function (a) {
      var on = a.getAttribute('data-spy') === current;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });

    scrubs.forEach(function (root) {
      var words = $$('.w', root);
      if (reduce.matches) { words.forEach(function (w) { w.classList.add('is-on'); }); return; }
      var r = root.getBoundingClientRect();
      var p = (vh * 0.82 - r.top) / (r.height + vh * 0.35);
      p = Math.max(0, Math.min(1, p));
      var lit = Math.round(p * words.length);
      words.forEach(function (w, i) { w.classList.toggle('is-on', i < lit); });
    });
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ---------- reveal on scroll ---------- */
  var revealEls = $$('.reveal');
  $$('.cred-list, .repo-list, .skill-cols, .jrow').forEach(function (group) {
    $$('.reveal', group).forEach(function (el, idx) { el.style.setProperty('--d', Math.min(idx, 6) * 80 + 'ms'); });
  });
  var mediaEls = $$('.panel__media');
  if ('IntersectionObserver' in window && !reduce.matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        if (en.target.classList.contains('panel__media')) en.target.classList.add('is-reveal');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
    mediaEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
    mediaEls.forEach(function (el) { el.classList.add('is-reveal'); });
  }

  /* ---------- mobile menu ---------- */
  var toggle = $('#menuToggle');
  var nav = $('#siteNav');
  var background = document.querySelectorAll('main, footer');
  function setMenu(open, keepFocus) {
    if (open === nav.classList.contains('is-open')) return;
    nav.classList.toggle('is-open', open);
    header.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.querySelector('.sr-only').textContent = open ? 'Close menu' : 'Menu';
    doc.classList.toggle('is-locked', open);
    for (var i = 0; i < background.length; i++) {
      if (open) background[i].setAttribute('inert', ''); else background[i].removeAttribute('inert');
    }
    if (open) {
      void nav.offsetWidth;
      if (navLinks[0]) navLinks[0].focus();
      window.setTimeout(function () {
        if (nav.classList.contains('is-open') && navLinks[0] && !nav.contains(document.activeElement)) navLinks[0].focus();
      }, 80);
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
      var items = navLinks.concat([toggle]);
      var first = items[0], last = items[items.length - 1];
      var idx = items.indexOf(document.activeElement);
      if (idx === -1) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
      else if (e.shiftKey && idx === 0) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && idx === items.length - 1) { e.preventDefault(); first.focus(); }
    }
  });
  window.matchMedia('(min-width: 1181px)').addEventListener('change', function (m) { if (m.matches) setMenu(false, true); });

  /* ---------- custom cursor (fine pointers only) ---------- */
  if (fine.matches && !reduce.matches) {
    doc.classList.add('has-cursor');
    var cur = $('#cursor');
    var mx = -100, my = -100, cx = -100, cy = -100;
    window.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; cur.classList.add('is-on'); }, { passive: true });
    (function loop() {
      cx += (mx - cx) * 0.25; cy += (my - cy) * 0.25;
      cur.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      window.requestAnimationFrame(loop);
    })();
    $$('a, button').forEach(function (el) {
      el.addEventListener('pointerenter', function () { cur.classList.add('is-hover'); });
      el.addEventListener('pointerleave', function () { cur.classList.remove('is-hover'); });
    });
  }

  /* ---------- work index: cursor-following preview (fine pointers) ---------- */
  var preview = $('#workPreview');
  if (preview && fine.matches && !reduce.matches) {
    var pxs = 0, pys = 0, ptx = 0, pty = 0, pRaf = 0;
    var pLoop = function () {
      pxs += (ptx - pxs) * 0.18; pys += (pty - pys) * 0.18;
      preview.style.left = pxs + 'px';
      preview.style.top = pys + 'px';
      pRaf = window.requestAnimationFrame(pLoop);
    };
    $$('.work__row').forEach(function (row) {
      row.addEventListener('pointerenter', function () {
        var key = row.getAttribute('data-preview');
        preview.classList.toggle('is-nova', key !== 'drishtix');
        preview.classList.toggle('is-on', key === 'drishtix');
        if (!pRaf) pLoop();
      });
      row.addEventListener('pointerleave', function () { preview.classList.remove('is-on'); });
      row.addEventListener('pointermove', function (e) { ptx = e.clientX + 180; pty = e.clientY; });
    });
  }

  /* ---------- hero: halftone field, scrubbed by scroll and pointer ---------- */
  var canvas = $('#heroCanvas');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var pointer = { x: 0, y: 0, on: false };
    var t0 = performance.now();
    var visible = true;
    var last = 0;
    var size = 0;
    var resize = function () {
      var r = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = r.width;
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    var field = function (x, y, t) {
      // x, y in [-1, 1]; returns dot radius factor in [0, 1]
      var px = pointer.on ? pointer.x : 0, py = pointer.on ? pointer.y : 0;
      var dx = x - px * 0.25, dy = y - py * 0.25;
      var d = Math.sqrt(dx * dx + dy * dy);
      var ring = 0.5 + 0.5 * Math.sin(d * 9 - t * 1.4);
      var lens = Math.max(0, 1 - d * 1.15);
      var wave = 0.5 + 0.5 * Math.sin(x * 3.1 + t * 0.7) * Math.cos(y * 2.4 - t * 0.5);
      return Math.max(0, Math.min(1, lens * (0.55 + 0.45 * ring) + 0.22 * wave * (1 - lens)));
    };
    var draw = function (now) {
      if (!size) resize();
      var t = (now - t0) / 1000 + (window.scrollY || 0) * 0.0016;
      var N = size < 420 ? 26 : 36;
      var cell = size / N;
      ctx.fillStyle = '#121a2e';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#ece5d3';
      ctx.beginPath();
      for (var j = 0; j < N; j++) {
        for (var i = 0; i < N; i++) {
          var x = (i + 0.5) / N * 2 - 1;
          var y = (j + 0.5) / N * 2 - 1;
          var f = field(x, y, t);
          var r = cell * 0.5 * f;
          if (r < 0.4) continue;
          var cx2 = (i + 0.5) * cell, cy2 = (j + 0.5) * cell;
          ctx.moveTo(cx2 + r, cy2);
          ctx.arc(cx2, cy2, r, 0, Math.PI * 2);
        }
      }
      ctx.fill();
    };
    var raf = 0;
    var loop = function (now) {
      if (visible && (now - last) > 33) { last = now; draw(now); }
      if (visible && !reduce.matches) raf = window.requestAnimationFrame(loop); else raf = 0;
    };
    window.addEventListener('resize', function () { size = 0; });
    var hero = $('.hero');
    if (hero) {
      hero.addEventListener('pointermove', function (e) {
        var r = canvas.getBoundingClientRect();
        pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
        pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
        pointer.on = true;
      });
      hero.addEventListener('pointerleave', function () { pointer.on = false; });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible && !reduce.matches && !raf) raf = window.requestAnimationFrame(loop);
      }).observe(canvas);
    }
    if (reduce.matches) { resize(); draw(0); }
    else { raf = window.requestAnimationFrame(loop); }
  }

  /* ---------- copy email ---------- */
  var copyBtn = $('#copyEmail');
  if (copyBtn) {
    var label = copyBtn.querySelector('span');
    var reset = function (text) {
      label.textContent = text;
      copyBtn.classList.add('is-copied');
      window.setTimeout(function () { label.textContent = 'Copy email'; copyBtn.classList.remove('is-copied'); }, 2000);
    };
    var fallbackCopy = function () {
      var ta = document.createElement('textarea');
      ta.value = EMAIL; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      reset(ok ? 'Copied' : 'Copy failed');
    };
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(EMAIL).then(function () { reset('Copied'); }, fallbackCopy);
      } else { fallbackCopy(); }
    });
  }

  /* ---------- contact form: validation, then a transparent mailto link ---------- */
  var form = $('#contactForm');
  if (form) {
    var status = $('#formStatus');
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var fields = {
      name: { el: $('#f-name'), err: $('#f-name-err'), ok: function (v) { return v.length > 0; } },
      email: { el: $('#f-email'), err: $('#f-email-err'), ok: function (v) { return emailRe.test(v); } },
      message: { el: $('#f-msg'), err: $('#f-msg-err'), ok: function (v) { return v.length >= 10; } }
    };
    var keys = Object.keys(fields);
    var check = function (key) {
      var f = fields[key];
      var valid = f.ok(f.el.value.trim());
      f.el.setAttribute('aria-invalid', String(!valid));
      f.err.hidden = valid;
      return valid;
    };
    keys.forEach(function (k) {
      fields[k].el.addEventListener('blur', function () { if (fields[k].el.value) check(k); });
      fields[k].el.addEventListener('input', function () { if (fields[k].el.getAttribute('aria-invalid') === 'true') check(k); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var results = keys.map(check);
      if (results.indexOf(false) !== -1) {
        var bad = keys.filter(function (k) { return fields[k].el.getAttribute('aria-invalid') === 'true'; })[0];
        fields[bad].el.focus();
        return;
      }
      var name = fields.name.el.value.trim();
      var from = fields.email.el.value.trim();
      var message = fields.message.el.value.trim();
      var subject = 'Website enquiry from ' + name;
      var body = 'Name: ' + name + '\nEmail: ' + from + '\n\n' + message;
      var url = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      status.hidden = false;
      if (url.length <= 1900) {
        window.location.href = url;
        status.textContent = 'Your email app should open with the message ready. If nothing opens, email ' + EMAIL + ' directly.';
      } else {
        status.textContent = 'That message is too long for an email link. Please shorten it, or email ' + EMAIL + ' directly.';
      }
    });
  }

  /* ---------- GitHub: recently updated public repositories (cached, saved fallback) ---------- */
  var list = $('#repoList');
  if (list) {
    var CACHE_KEY = 'abiros-repos-v3';
    var TTL = 30 * 60 * 1000;
    var fmt = function (iso) {
      return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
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
        a.appendChild(el('span', 'repo__meta', [r.language || 'Repository', 'Updated ' + fmt(r.updated_at)].join(' · ')));
        if (typeof r.stars === 'number' && r.stars > 0) {
          a.appendChild(el('span', 'repo__stars', '★ ' + r.stars + (r.stars === 1 ? ' star' : ' stars')));
        }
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
          .map(function (r) {
            return { name: r.name, description: r.description, language: r.language, html_url: r.html_url, updated_at: r.updated_at, stars: r.stargazers_count };
          });
        if (repos.length) {
          render(repos);
          try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), data: repos })); } catch (e) {}
        }
      }).catch(function () { /* keep the saved list */ }).then(function () { window.clearTimeout(timer); });
    }
  }

  /* ---------- cinematic Work reel + final contact reveal ----------
     Scroll-linked, native scrolling only. Sticky stages are applied by CSS
     when html has .cine-on (wide screens, motion allowed). Everything else
     uses normal flow. Transforms and clip-path only. */
  var cine = window.matchMedia('(min-width: 900px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)');
  var workSec = $('#work');
  var finSec = $('#finale');
  var portal = $('#workPortal');
  var capsule = $('#workCapsule');
  var intro = $('#workIntro');
  var track = $('#workTrack');
  var doors = $('#workDoors');
  var doorL = $('#doorL');
  var doorR = $('#doorR');
  var workCounter = $('#workCount');
  var counterCur = workCounter ? workCounter.querySelector('.cur') : null;
  var slides = track ? $$('.reel-slide', track) : [];
  var frame = $('#finaleFrame');
  var wordL = $('#finaleL');
  var wordR = $('#finaleR');
  var sheet = $('#contact');
  var WORK_EXTRA = 2.4;   /* scroll distance in viewport heights */
  var FIN_EXTRA = 3.0;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var smooth = function (y) { window.scrollTo({ top: y, behavior: reduce.matches ? 'auto' : 'smooth' }); };
  var contactEnd = function () {
    var r = finSec.getBoundingClientRect();
    return window.scrollY + r.top + (finSec.offsetHeight - window.innerHeight);
  };

  var inlineTargets = [portal, capsule, intro, track, workCounter, frame, wordL, wordR, sheet]
    .concat(slides.map(function (s) { return s; }))
    .concat(slides.map(function (s) { return s.querySelector('.panel__media'); }))
    .concat(slides.map(function (s) { return s.querySelector('.panel__body'); }))
    .filter(Boolean);

  function clearInline() {
    inlineTargets.forEach(function (el) { el.removeAttribute('style'); });
    if (frame) frame.removeAttribute('data-grow');
  }

  function sizeCine() {
    var on = cine.matches;
    doc.classList.toggle('cine-on', on);
    if (!workSec || !finSec) return;
    if (on) {
      var vh = window.innerHeight;
      workSec.style.height = Math.round(vh * (1 + WORK_EXTRA)) + 'px';
      finSec.style.height = Math.round(vh * (1 + FIN_EXTRA)) + 'px';
      if (frame) {
        var w = frame.offsetWidth || 1;
        frame.setAttribute('data-grow', String(Math.max(window.innerWidth, vh) / w * 1.15));
      }
    } else {
      workSec.style.height = '';
      finSec.style.height = '';
      clearInline();
    }
    renderCine();
  }

  function renderCine() {
    if (!cine.matches) return;
    var vh = window.innerHeight;

    /* Work: capsule grows into the dark reel, then slides move through it */
    var wr = workSec.getBoundingClientRect();
    var pw = clamp(-wr.top / (workSec.offsetHeight - vh), 0, 1);
    var e1 = ease(clamp(pw / 0.3, 0, 1));
    var k = 1 - e1;
    portal.style.clipPath = 'inset(' + (42 * k).toFixed(2) + '% ' + (40 * k).toFixed(2) + '% round ' + Math.round(999 * k) + 'px)';
    var done = e1 >= 0.995;
    portal.style.visibility = done ? 'hidden' : 'visible';
    capsule.style.opacity = clamp(1 - e1 * 3, 0, 1).toFixed(3);
    intro.style.opacity = clamp(1 - e1 * 1.6, 0, 1).toFixed(3);
    track.style.opacity = done ? '1' : '0';

    /* Doors: once the capsule is open, the two project doors part to reveal the reel */
    var pd = ease(clamp((pw - 0.3) / 0.14, 0, 1));
    doors.style.visibility = done ? 'visible' : 'hidden';
    doorL.style.transform = 'translate3d(' + (-pd * 100).toFixed(2) + '%,0,0)';
    doorR.style.transform = 'translate3d(' + (pd * 100).toFixed(2) + '%,0,0)';
    doors.style.display = pd >= 1 ? 'none' : '';
    doors.style.background = 'rgba(11,16,32,' + (1 - pd).toFixed(3) + ')';

    var pr = clamp((pw - 0.3) / 0.7, 0, 1);
    var pos = pr * (slides.length - 1);
    track.style.transform = 'translate3d(0,' + (-pos * vh).toFixed(1) + 'px,0)';
    slides.forEach(function (s, i) {
      var d = pos - i;
      var r = clamp(1 + d, 0, 1);
      var m = s.querySelector('.panel__media');
      var b = s.querySelector('.panel__body');
      if (m) {
        m.style.clipPath = 'inset(' + ((1 - r) * 45).toFixed(2) + '% 0 0 0)';
        m.style.transform = 'scale(' + (1.12 - 0.12 * r).toFixed(3) + ')';
      }
      if (b) {
        b.style.opacity = r.toFixed(3);
        b.style.transform = 'translate3d(0,' + ((1 - r) * 70).toFixed(1) + 'px,0)';
      }
    });
    if (counterCur) {
      var idx = pos >= 0.5 ? '02' : '01';
      if (counterCur.textContent !== idx) counterCur.textContent = idx;
    }

    /* Finale: framed mark expands to fill the screen, then the contact sheet rises over it */
    var fr = finSec.getBoundingClientRect();
    var pf = clamp(-fr.top / (finSec.offsetHeight - vh), 0, 1);
    var ef = ease(clamp(pf / 0.3, 0, 1));
    var ex = ease(clamp((pf - 0.3) / 0.3, 0, 1));
    var es = ease(clamp((pf - 0.55) / 0.4, 0, 1));
    var vw = window.innerWidth;
    var sq = Math.min(vw * 0.34, 480);
    var base = sq * (0.55 + 0.45 * ef);
    var size = base + (Math.max(vw, vh) * 1.15 - base) * ex;
    var ix = Math.max(0, (vw - size) / 2);
    var iy = Math.max(0, (vh - size) / 2);
    frame.style.opacity = ef.toFixed(3);
    frame.style.clipPath = 'inset(' + iy.toFixed(1) + 'px ' + ix.toFixed(1) + 'px round ' + ((1 - ex) * 4).toFixed(2) + 'px)';
    wordL.style.opacity = (ef * (1 - ex)).toFixed(3);
    wordL.style.transform = 'translate3d(' + ((1 - ef) * -80 - ex * 40).toFixed(1) + 'px,-50%,0)';
    wordR.style.opacity = (ef * (1 - ex)).toFixed(3);
    wordR.style.transform = 'translate3d(' + ((1 - ef) * 80 + ex * 40).toFixed(1) + 'px,-50%,0)';
    sheet.style.transform = 'translate3d(0,' + ((1 - es) * 100).toFixed(3) + '%,0)';
  }

  /* Journey timeline: the spine fills and each entry lights as it is reached */
  var jList = $('.journey__list');
  var jFill = $('#journeyFill');
  var jRows = jList ? $$('.jrow', jList) : [];
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var journeyTick = 0;
  function renderJourney() {
    journeyTick = 0;
    if (!jList || !jFill) return;
    var vh = window.innerHeight;
    if (reduceMotion.matches) {
      jFill.style.transform = 'scaleY(1)';
      jRows.forEach(function (row) { row.classList.add('is-on'); });
      return;
    }
    var rect = jList.getBoundingClientRect();
    var p = clamp((vh * 0.7 - rect.top) / rect.height, 0, 1);
    jFill.style.transform = 'scaleY(' + p.toFixed(4) + ')';
    jRows.forEach(function (row) {
      row.classList.toggle('is-on', row.getBoundingClientRect().top < vh * 0.7);
    });
  }
  if (jList) {
    window.addEventListener('scroll', function () {
      if (!journeyTick) journeyTick = window.requestAnimationFrame(renderJourney);
    }, { passive: true });
    window.addEventListener('resize', renderJourney, { passive: true });
    renderJourney();
  }

  if (workSec && finSec && portal && track && frame && sheet) {
    var cineTick = 0;
    var cineLoop = function () {
      cineTick = 0;
      renderCine();
    };
    window.addEventListener('scroll', function () {
      if (!cineTick) cineTick = window.requestAnimationFrame(cineLoop);
    }, { passive: true });
    window.addEventListener('resize', sizeCine, { passive: true });
    if (cine.addEventListener) cine.addEventListener('change', sizeCine);
    else if (cine.addListener) cine.addListener(sizeCine);
    sizeCine();

    /* keyboard focus into the concealed sheet brings it into view first */
    sheet.addEventListener('focusin', function () {
      if (!cine.matches) return;
      var fr = finSec.getBoundingClientRect();
      var pf = -fr.top / (finSec.offsetHeight - window.innerHeight);
      if (pf < 0.98) {
        /* jump at once and re-render, so the browser focus-scroll finds the form already in view */
        window.scrollTo(0, contactEnd());
        renderCine();
      }
    });

    /* "Contact" links land on the fully revealed sheet, not the hidden start */
    $$('a[href="#contact"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (!cine.matches) return;
        e.preventDefault();
        smooth(contactEnd());
        try { history.replaceState(null, '', '#contact'); } catch (err) {}
      });
    });
    if (location.hash === '#contact' && cine.matches) {
      window.setTimeout(function () { window.scrollTo(0, contactEnd()); }, 0);
    }
  }

})();
