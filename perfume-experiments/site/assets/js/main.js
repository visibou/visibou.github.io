/* TAKE IT APART — v3 render + motion. Plain scripts: index.html also opens straight from disk. */
(function () {
  const D = window.TIA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const eur = (n, dp) => '€' + n.toFixed(dp == null ? (n < 10 ? 2 : 0) : dp).replace('.', ',');
  const rng = ([lo, hi], dp) => (Math.abs(lo - hi) < 0.005 ? eur(lo, dp) : eur(lo, dp) + '–' + eur(hi, dp).slice(1));
  const mid = ([lo, hi]) => (lo + hi) / 2;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const B = Object.fromEntries(D.bottles.map(b => [b.id, b]));
  const img = id => 'assets/images/web/' + B[id].img;
  const roll = t => '<span class="roll"><span>' + esc(t) + '</span><span aria-hidden="true">' + esc(t) + '</span></span>';

  /* juice estimate: ml × concentration × density × €/kg  +  the alcohol */
  function juice(b) {
    const t = D.tiers[b.tier].perKg;
    const at = (c, p) => b.ml * c * 0.95 / 1000 * p + b.ml * (1 - c) * D.alcoholPerMl;
    return [at(b.conc[0], t[0]), at(b.conc[1], t[1])];
  }
  D.bottles.forEach(b => { b.juice = juice(b); });

  /* ---------------- render ---------------- */
  function renderHero() {
    $$('[data-split]').forEach(line => {
      const text = line.textContent;
      line.setAttribute('aria-hidden', 'true');
      line.innerHTML = Array.from(text).map(c => '<span class="ch">' + (c === ' ' ? '&nbsp;' : esc(c)) + '</span>').join('');
    });
  }

  function renderWall() {
    $('#wall').innerHTML = D.order.map(id => {
      const b = B[id];
      return '<a class="card" href="#codes" data-pick="' + id + '">' +
        '<div class="ph"><img class="print" src="' + img(id) + '" alt="' + esc(b.brand + ' ' + b.name) + ' bottle" loading="lazy"></div>' +
        '<div class="card__cap"><span>' + roll(b.brand + ' ' + b.name) + '</span><span class="card__price">' + rng(b.price, 0) + '</span>' +
        '<span class="card__role">' + esc(b.role) + '</span><span class="card__role card__price">' + b.ml + ' ml</span></div></a>';
    }).join('') +
    '<div class="card card--q"><p>Which one is worth €330?</p><span class="small muted">Keep scrolling.</span></div>';
  }

  function renderSplit() {
    // each amount sits inside its own slice; the perfume is too thin for text, so its label sits right under it
    $('#split').innerHTML = D.splits.map(s => {
      const amt = p => { const v = s.total * p.pct / 100; return eur(v, Math.abs(v - Math.round(v)) < 0.005 ? 0 : 2); };
      const segs = s.parts.map(p => p.k === 'juice'
        ? '<div class="seg seg--juice" style="flex:' + p.pct + ' 1 0" aria-label="' + esc(p.label + ' ' + amt(p)) + '"></div>'
        : '<div class="seg seg--' + p.k + '" style="flex:' + p.pct + ' 1 0"><span class="seg__amt">' + amt(p) + '</span><span class="seg__lab">' + esc(p.label) + ' · ' + p.pct + '%</span></div>').join('');
      const j = s.parts.find(p => p.k === 'juice');
      return '<div class="split__row"><p class="split__title"><span>' + esc(s.title) + '</span><span class="muted">' + esc(s.note) + '</span></p>' +
        '<div class="split__bar">' + segs + '</div>' +
        '<p class="split__juice"><span>' + esc(j.label) + ' · ' + j.pct + '%</span><b>' + amt(j) + '</b></p></div>';
    }).join('');
  }

  function renderJuice() {
    const rows = D.order.slice().sort((a, b) => mid(B[b].price) - mid(B[a].price));
    const max = Math.max(...D.bottles.map(b => b.price[1]));
    $('#jrows').innerHTML = rows.map(id => {
      const b = B[id];
      return '<div class="jrow"><div class="jrow__ph"><div class="ph"><img class="print" src="' + img(id) + '" alt="" loading="lazy"></div></div>' +
        '<div class="jrow__name"><span>' + esc(b.brand) + '</span><span>' + esc(b.name) + '</span><span class="muted">' + b.ml + ' ml · ' + esc(b.concLabel) + '</span></div>' +
        '<div class="jrow__bars"><span class="jbar jbar--price" style="width:' + (mid(b.price) / max * 100) + '%"></span><span class="jbar jbar--juice" style="width:' + (mid(b.juice) / max * 100) + '%"></span></div>' +
        '<div class="jrow__nums"><b>' + rng(b.price, 0) + '</b><span class="muted">~' + rng(b.juice) + ' of perfume</span></div></div>';
    }).join('');
    const avgJ = D.bottles.reduce((s, b) => s + mid(b.juice), 0) / D.bottles.length;
    const avgP = D.bottles.reduce((s, b) => s + mid(b.price), 0) / D.bottles.length;
    $('#mega').textContent = '~' + eur(avgJ, 0);
    $('#mega').dataset.value = avgJ.toFixed(2);
    $('.mega__txt').textContent = 'The average perfume inside these seven bottles. The average bottle costs ' + eur(avgP, 0) + '. Grey is the price, black is the perfume.';
    $('#juice-note').textContent = D.juiceNote;
  }

  /* design codes */
  let cur = null;
  function renderPicker() {
    $('#picker').innerHTML = D.order.map(id => '<button class="pill" type="button" role="tab" aria-selected="false" data-pick="' + id + '">' + roll(B[id].brand + ' ' + B[id].name) + '</button>').join('');
  }
  function select(id, animate) {
    if (id === cur) return;
    cur = id;
    const b = B[id];
    $$('#picker [data-pick]').forEach(p => p.setAttribute('aria-selected', p.dataset.pick === id ? 'true' : 'false'));
    const im = $('#codes-img');
    im.src = img(id); im.alt = b.brand + ' ' + b.name + ' bottle';
    const c = b.codes;
    const rows = [['Name', c.name], ['Type', c.type], ['Bottle', c.bottle], ['Face', c.face], ['Story', c.story], ['Sold at', c.sold], ['Owner', c.owner]].filter(r => r[1]);
    $('#codes-info').innerHTML =
      '<p class="codes__house">' + esc(b.brand) + '<span class="tag">' + esc(b.role) + '</span></p>' +
      '<h3 class="d-xl">' + esc(b.name) + '</h3>' +
      '<div class="codes__money"><div><b>' + rng(b.price, 0) + '</b><span class="muted">You pay · ' + b.ml + ' ml</span></div><div class="is-juice"><b>~' + rng(b.juice) + '</b><span class="muted">The perfume inside</span></div></div>' +
      '<dl class="codes__list">' + rows.map(r => '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>').join('') + '</dl>' +
      '<div class="codes__signal"><span>The insider signal</span><p>' + esc(b.signal) + '</p></div>';
    if (animate && !reduce) {
      gsap.fromTo('#codes-info > *', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power3.out', stagger: 0.04 });
      printNow($('#codes-img'));
    }
  }

  function renderPairs() {
    const name = p => p.charAt(0) + p.slice(1).toLowerCase();
    $('#pairs').innerHTML = D.pairs.map(pr => {
      const a = B[pr.a], b = B[pr.b], base = B[pr.base], other = pr.base === pr.a ? b : a;
      const shared = base.declared.filter(x => other.declared.includes(x));
      const side = x => '<div class="pair__' + (x === a ? 'a' : 'b') + '"><div class="ph"><img class="print" src="' + img(x.id) + '" alt="' + esc(x.brand + ' ' + x.name) + ' bottle" loading="lazy"></div>' +
        '<div class="pair__meta"><span>' + esc(x.brand) + '</span><span class="r">' + rng(x.price, 0) + '</span><span>' + esc(x.name) + '</span><span class="r muted">~' + rng(x.juice) + ' inside</span></div></div>';
      return '<div class="pair grid12">' + side(a) +
        '<div class="pair__mid"><p class="pair__big"><span data-shared="' + shared.length + '">' + shared.length + '</span>/' + base.declared.length + '</p>' +
        '<p class="small">' + esc(pr.line) + '</p>' +
        '<div class="chips">' + base.declared.map(x => '<span class="chip' + (other.declared.includes(x) ? ' is-shared' : '') + '" data-s="' + (other.declared.includes(x) ? 1 : 0) + '">' + esc(name(x)) + '</span>').join('') + '</div>' +
        '<p class="small muted">' + esc(pr.price) + '</p></div>' +
        side(b) + '</div>';
    }).join('');
  }

  function renderSources() {
    $('#sources').innerHTML = D.sources.map(s => '<li>' + esc(s) + '</li>').join('');
  }

  /* ---------------- motion ---------------- */
  // print-in: images appear once, printed as a halftone (dutch-design signature)
  function printNow(el) {
    if (reduce) return;
    el.classList.remove('is-printed', 'is-printing'); el.classList.add('is-waiting');
    const go = () => requestAnimationFrame(() => { el.classList.remove('is-waiting'); el.classList.add('is-printing'); setTimeout(() => { el.classList.remove('is-printing'); el.classList.add('is-printed'); }, 760); });
    if (el.complete) go(); else el.addEventListener('load', go, { once: true });
  }
  function printIn() {
    const els = $$('img.print');
    if (reduce) return;
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const el = e.target;
      (el.decode ? el.decode() : Promise.resolve()).catch(() => {}).then(() => printNow(el));
    }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) { el.classList.add('is-printed'); return; } // on screen at load: show at once
      el.classList.add('is-waiting'); io.observe(el);
    });
  }

  function motion() {
    if (reduce) return;
    gsap.registerPlugin(ScrollTrigger);
    const once = (trigger, start) => ({ trigger, start: start || 'top 80%', toggleActions: 'play none none none' });

    // hero: letters drift apart as the hero scrolls away
    $$('.hero__title .line').forEach((line, li) => {
      const lw = line.offsetWidth;
      gsap.to($$('.ch', line), {
        x: (i, el) => (el.offsetLeft - line.offsetLeft + el.offsetWidth / 2 - lw / 2) * 0.6,
        y: i => (li === 0 ? -1 : 1) * (24 + (i % 3) * 20), ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.3 }
      });
    });

    // money: each bar is revealed left to right (top to bottom on phones), the perfume slice last
    $$('.split__row').forEach(row => {
      const vertical = getComputedStyle($('.split__bar', row)).flexDirection === 'column';
      gsap.fromTo($('.split__bar', row),
        { clipPath: vertical ? 'inset(0% 0% 100% 0%)' : 'inset(0% 100% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'power3.inOut', scrollTrigger: once(row) });
      gsap.from($('.split__juice', row), { autoAlpha: 0, duration: 0.3, delay: 0.75, scrollTrigger: once(row) });
    });
    // juice: price bar, then the sliver
    $$('.jrow').forEach(row => {
      const tl = gsap.timeline({ scrollTrigger: once(row, 'top 88%') });
      tl.from($('.jbar--price', row), { scaleX: 0, duration: 0.5, ease: 'power3.out' })
        .from($('.jbar--juice', row), { scaleX: 0, duration: 0.3, ease: 'power3.out' }, '-=0.15');
    });
    // the mega number counts up
    const mg = $('#mega'), target = +mg.dataset.value, o = { v: 0 };
    ScrollTrigger.create({ trigger: mg, start: 'top 85%', once: true, onEnter: () => gsap.to(o, { v: target, duration: 0.8, ease: 'power3.out', onUpdate: () => { mg.textContent = '~€' + Math.round(o.v); } }) });
    // dupes: shared ingredients flood black one by one
    $$('.pair').forEach(p => {
      const chips = $$('.chip[data-s="1"]', p), counter = $('[data-shared]', p);
      chips.forEach(c => c.classList.remove('is-shared')); counter.textContent = '0';
      const tl = gsap.timeline({ scrollTrigger: once(p, 'top 65%') });
      chips.forEach((c, i) => tl.call(() => { c.classList.add('is-shared'); counter.textContent = i + 1; }, null, i * 0.12));
    });
    // counts
    $$('[data-count]').forEach(el => {
      const t = +el.dataset.count, c = { v: 0 }; el.textContent = '0';
      ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () => gsap.to(c, { v: t, duration: 0.7, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(c.v); } }) });
    });
  }

  function bind() {
    $('#picker').addEventListener('click', e => { const p = e.target.closest('[data-pick]'); if (p) select(p.dataset.pick, true); });
    $$('.card[data-pick]').forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      select(a.dataset.pick, false);
      window.scrollTo({ top: $('#codes').getBoundingClientRect().top + scrollY, behavior: reduce ? 'auto' : 'smooth' });
    }));
  }

  /* ---------------- start ---------------- */
  renderHero();
  // hero letters assemble straight away (no need to wait for the other fonts)
  if (!reduce) gsap.from('.hero__title .ch', { xPercent: () => gsap.utils.random(-160, 160), yPercent: () => gsap.utils.random(-120, 120), autoAlpha: 0, duration: 0.8, ease: 'expo.out', stagger: { each: 0.02, from: 'random' } });
  renderWall(); renderSplit(); renderJuice(); renderPicker(); renderPairs(); renderSources();
  select(D.order[0], false);
  bind();
  printIn();
  const fonts = Promise.all([document.fonts.load('1em "Geist Pixel Square"'), document.fonts.load('1em "Geist Pixel Grid"'), document.fonts.load('1em "Geist Pixel Circle"')]).catch(() => {});
  fonts.then(() => { motion(); if (window.ScrollTrigger) ScrollTrigger.refresh(); });
})();
