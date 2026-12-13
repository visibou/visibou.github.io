/* EXPERIMENTS — render the index from content.js, open each experiment full screen. */
(function () {
  const E = window.EXP;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const roll = t => '<span class="roll"><span>' + esc(t) + '</span><span aria-hidden="true">' + esc(t) + '</span></span>';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const byId = Object.fromEntries(E.items.map((x, i) => [x.id, i]));

  /* ---------- render ---------- */
  const title = $('#title');
  title.setAttribute('aria-label', E.title);
  title.innerHTML = '<span class="line" aria-hidden="true">' + Array.from(E.title).map(c => '<span class="ch">' + esc(c) + '</span>').join('') + '</span>';
  $('#lede').textContent = E.lede;
  $('#meta').innerHTML = E.meta.map(esc).join('<br>');

  $('#toc').innerHTML = E.items.map(x =>
    '<li><button class="toc__row" type="button" data-open="' + x.id + '">' +
    '<span class="toc__n">' + x.n + '</span>' +
    '<span class="toc__t">' + roll(x.title) + '</span>' +
    '<span class="toc__kind">' + esc(x.kind) + ' · ' + esc(x.date) + '</span>' +
    '<span class="toc__go">Open ↗</span></button></li>').join('');

  $('#entries').innerHTML = E.items.map(x =>
    '<section class="section wrap entry" id="' + x.id + '" aria-labelledby="h-' + x.id + '">' +
      '<div class="head">' +
        '<p class="entry__meta"><span class="n">' + x.n + '</span><span class="tag tag--quiet">' + esc(x.kind) + '</span><span class="muted">' + esc(x.date) + '</span></p>' +
        '<h2 class="d-xl" id="h-' + x.id + '">' + esc(x.title) + '.</h2>' +
      '</div>' +
      '<div class="grid12 entry__body">' +
        '<button class="shot" type="button" data-open="' + x.id + '" aria-label="Open ' + esc(x.title) + ' full screen">' +
          '<span class="shot__frame"><img class="print" src="' + esc(x.thumb) + '" alt="" loading="lazy"></span>' +
          '<span class="shot__cap"><span>' + roll('Open full screen') + '</span><span class="muted">' + x.n + ' / ' + String(E.items.length).padStart(2, '0') + '</span></span>' +
        '</button>' +
        '<dl class="notes">' +
          '<div><dt>What it is</dt><dd>' + esc(x.what) + '</dd></div>' +
          '<div><dt>Why I made it</dt><dd>' + esc(x.why) + '</dd></div>' +
          '<div class="is-learned"><dt>What I learned</dt><dd>' + esc(x.learned) + '</dd></div>' +
        '</dl>' +
      '</div>' +
    '</section>').join('');

  /* ---------- viewer ---------- */
  const V = $('#viewer');
  let frame = $('#v-frame');
  // a fresh iframe per experiment: whatever was clicked inside the last one (and its history) goes with it
  function loadFrame(src) {
    const f = frame.cloneNode(false);
    if (src) f.src = src; else f.removeAttribute('src');
    frame.replaceWith(f);
    frame = f;
  }
  let cur = -1, opener = null;

  function show(i, from) {
    const x = E.items[i];
    cur = i;
    $('#v-n').textContent = x.n;
    $('#v-title').textContent = x.title;
    $('#v-tab').href = x.src;
    if (frame.getAttribute('src') !== x.src) loadFrame(x.src);
    document.title = x.title + ' · Experiments';
    if (location.hash !== '#open=' + x.id) history.replaceState(null, '', '#open=' + x.id);
    if (from) {
      // grow out of whatever was clicked
      const r = from.getBoundingClientRect(), W = innerWidth, H = innerHeight;
      V.style.setProperty('--from-t', Math.max(0, r.top) + 'px');
      V.style.setProperty('--from-l', Math.max(0, r.left) + 'px');
      V.style.setProperty('--from-r', Math.max(0, W - r.right) + 'px');
      V.style.setProperty('--from-b', Math.max(0, H - r.bottom) + 'px');
    }
  }

  function open(id, from) {
    const i = byId[id];
    if (i == null) return;
    opener = from || document.activeElement;
    show(i, from);
    if (V.hidden) {
      V.hidden = false;
      document.body.classList.add('is-viewing');
      V.classList.remove('is-in'); void V.offsetWidth; V.classList.add('is-in');
      $('#v-close').focus({ preventScroll: true });
    }
  }

  function close() {
    if (V.hidden) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    V.hidden = true;
    V.classList.remove('is-in');
    document.body.classList.remove('is-viewing');
    loadFrame(null); // stop sound, WebGL and the database server's work
    document.title = 'Experiments';
    const id = E.items[cur] && E.items[cur].id;
    // never history.back(): clicks inside the experiment add their own history steps, and Back would only undo those
    history.replaceState(null, '', location.pathname);
    const back = id && $('#' + id);
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    if (back) back.scrollIntoView({ block: 'start' });
  }

  const step = d => show((cur + d + E.items.length) % E.items.length);

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-open]');
    if (t) { e.preventDefault(); open(t.dataset.open, t.querySelector('.shot__frame') || t); }
  });
  $('#v-close').addEventListener('click', () => close());
  $('#v-prev').addEventListener('click', () => step(-1));
  $('#v-next').addEventListener('click', () => step(1));
  $('#v-fs').addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else V.requestFullscreen().catch(() => {});
  });
  document.addEventListener('fullscreenchange', () => { $('#v-fs').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; });

  // Esc closes (when the experiment itself has focus, Esc belongs to it: use the Close button)
  document.addEventListener('keydown', e => {
    if (V.hidden) return;
    if (e.key === 'Escape' && !document.fullscreenElement) close();
  });

  // a #open= link opens its experiment straight away
  const m0 = location.hash.match(/^#open=(.+)$/);
  if (m0 && byId[m0[1]] != null) {
    history.replaceState(null, '', location.pathname);
    open(m0[1]);
  }

  /* ---------- motion: short, play-once (Take It Apart rules) ---------- */
  function printNow(el) {
    el.classList.remove('is-printed', 'is-printing'); el.classList.add('is-waiting');
    requestAnimationFrame(() => { el.classList.remove('is-waiting'); el.classList.add('is-printing'); setTimeout(() => { el.classList.remove('is-printing'); el.classList.add('is-printed'); }, 760); });
  }
  const prints = $$('img.print');
  if (reduce || !('IntersectionObserver' in window)) prints.forEach(el => el.classList.add('is-printed'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const el = e.target;
      (el.decode ? el.decode() : Promise.resolve()).catch(() => {}).then(() => printNow(el));
    }), { rootMargin: '0px 0px -12% 0px' });
    prints.forEach(el => { el.classList.add('is-waiting'); io.observe(el); });
  }

  if (!reduce && window.gsap) {
    gsap.from('.hero__title .ch', { xPercent: () => gsap.utils.random(-160, 160), yPercent: () => gsap.utils.random(-120, 120), autoAlpha: 0, duration: 0.8, ease: 'expo.out', stagger: { each: 0.03, from: 'random' } });
    gsap.from('.toc__row', { y: 24, autoAlpha: 0, duration: 0.6, ease: 'expo.out', stagger: 0.05, delay: 0.25 });
  }
})();
