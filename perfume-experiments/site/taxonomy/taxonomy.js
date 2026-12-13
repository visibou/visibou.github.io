/* THE BOTTLE TAXONOMY — experiment 4. Group 40 bottles by any code (GSAP Flip), or plot price per ml against ornament. */
(function () {
  const { items, sources } = window.TAX;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const eur = n => '€' + n.toFixed(2).replace('.', ',');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  gsap.registerPlugin(Flip);

  /* the groupings: key, label, and a preferred order of values */
  const GROUPS = [
    { k: 'type', label: 'Type', order: ['Heritage niche', 'Niche', 'Designer', 'Celebrity', 'Indie', 'Dupe'] },
    { k: 'band', label: 'Price / ml', order: ['Over €3', '€2–3', '€1–2', '€0,50–1', 'Under €0,50'] },
    { k: 'ornament', label: 'Ornament', order: ['1 · bare', '2', '3', '4', '5 · gold & gems'] },
    { k: 'shape', label: 'Shape' },
    { k: 'glass', label: 'Glass' },
    { k: 'cap', label: 'Cap' },
    { k: 'typography', label: 'Typography' },
    { k: 'naming', label: 'Naming' },
    { k: 'face', label: 'Famous face', order: ['Yes', 'No'] },
    { k: 'heritage', label: 'Date on pack', order: ['Yes', 'No'] },
    { k: 'owner', label: 'Owner' },
    { k: 'distribution', label: 'Sold at', order: ['Niche boutiques', 'Brand-only / DTC', 'Department store & Sephora', 'Mass / drugstore & online'] },
    { k: 'decade', label: 'Decade' }
  ];
  const ORN = ['1 · bare', '2', '3', '4', '5 · gold & gems'];
  const val = (it, k) => (k === 'ornament' ? ORN[it.ornament - 1] : it[k] == null ? 'Unknown' : String(it[k]));

  let group = 'type', mode = 'grid';

  /* ---------- tiles: built once, then moved between layouts so Flip can animate them ---------- */
  const tiles = new Map();
  items.forEach(it => {
    const b = document.createElement('button');
    b.className = 'bt'; b.type = 'button'; b.dataset.id = it.id;
    b.setAttribute('aria-label', it.brand + ' ' + it.product + ', ' + eur(it.per_ml) + ' per ml');
    b.innerHTML = '<span class="bt__img">' + (it.img ? '<img src="' + esc(it.img) + '" alt="" loading="lazy">' : '<span class="ph-missing">No image</span>') + '</span>' +
      '<span class="bt__cap"><span class="bt__brand">' + esc(it.brand) + '</span><span class="bt__name">' + esc(it.product) + '</span><span class="bt__ml">' + eur(it.per_ml) + ' / ml</span></span>';
    b.addEventListener('click', () => openDetail(it));
    tiles.set(it.id, b);
  });

  function renderGroupPills() {
    $('#groupby').innerHTML = GROUPS.map(g => '<button class="pill" type="button" role="radio" data-g="' + g.k + '" aria-checked="' + (g.k === group) + '">' + esc(g.label) + '</button>').join('');
  }

  function layoutGrid() {
    const g = GROUPS.find(x => x.k === group);
    const buckets = new Map();
    items.forEach(it => { const v = val(it, group); if (!buckets.has(v)) buckets.set(v, []); buckets.get(v).push(it); });
    let keys = Array.from(buckets.keys());
    if (g.order) keys.sort((a, b) => (g.order.indexOf(a) + 1 || 99) - (g.order.indexOf(b) + 1 || 99));
    else keys.sort((a, b) => buckets.get(b).length - buckets.get(a).length || a.localeCompare(b));
    const wrap = document.createElement('div'); wrap.className = 'tx__groups';
    keys.forEach(k => {
      const list = buckets.get(k).sort((a, b) => b.per_ml - a.per_ml);
      const sec = document.createElement('section');
      sec.innerHTML = '<div class="tx__gh"><h2>' + esc(k) + '</h2><span>' + list.length + ' · median ' + eur(median(list.map(i => i.per_ml))) + ' / ml</span></div><div class="tx__row"></div>';
      const row = $('.tx__row', sec);
      list.forEach(it => { const t = tiles.get(it.id); t.style.left = ''; t.style.top = ''; row.appendChild(t); });
      wrap.appendChild(sec);
    });
    return wrap;
  }

  /* ---------- plot ---------- */
  const median = a => { const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  function ranks(a) { const idx = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]); const r = new Array(a.length); let i = 0; while (i < idx.length) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; const avg = (i + j) / 2 + 1; for (let k = i; k <= j; k++) r[idx[k][1]] = avg; i = j + 1; } return r; }
  function pearson(x, y) { const n = x.length, mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n; let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; } return sxy / Math.sqrt(sxx * syy); }
  const spearman = (x, y) => pearson(ranks(x), ranks(y));

  function layoutPlot() {
    const box = document.createElement('div'); box.className = 'tx__plot';
    const pts = items.filter(i => i.per_ml > 0 && i.ornament);
    const lo = Math.log(Math.min(...pts.map(i => i.per_ml)) * 0.8), hi = Math.log(Math.max(...pts.map(i => i.per_ml)) * 1.15);
    const yPct = v => 100 - ((Math.log(v) - lo) / (hi - lo)) * 100;
    const xPct = o => ((o - 0.5) / 5) * 100;
    // beeswarm: each bottle keeps its exact price (y) and takes the nearest free spot beside its column,
    // so bottles at the same ornament level sit side by side instead of piling up
    const boxW = Math.max(300, $('#view').clientWidth - 56);
    const boxH = Math.max(520, Math.min(820, window.innerHeight * 0.78));
    const tw = Math.min(68, Math.max(44, window.innerWidth * 0.042));
    const wPct = (tw * 0.78) / boxW * 100, hPct = (tw * 1.333 * 0.7) / boxH * 100; // packshots carry white margins, so allow a little overlap
    for (let o = 1; o <= 5; o++) {
      const col = pts.filter(i => i.ornament === o).sort((a, b) => b.per_ml - a.per_ml);
      const placed = [];
      col.forEach(it => {
        const y = yPct(it.per_ml);
        let x = xPct(o);
        for (let k = 0; k < 14; k++) {
          const off = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * wPct;
          const cx = xPct(o) + off;
          if (!placed.some(p => Math.abs(p.x - cx) < wPct && Math.abs(p.y - y) < hPct)) { x = cx; break; }
        }
        placed.push({ x, y });
        const t = tiles.get(it.id);
        t.style.left = x + '%'; t.style.top = y + '%';
        box.appendChild(t);
      });
      if (col.length) { const m = document.createElement('i'); m.className = 'median'; m.style.left = xPct(o) + '%'; m.style.top = yPct(median(col.map(c => c.per_ml))) + '%'; box.appendChild(m); }
    }
    items.filter(i => !(i.per_ml > 0 && i.ornament)).forEach(it => { tiles.get(it.id).remove(); });
    // axes
    [0.25, 0.5, 1, 2, 4].forEach(v => { if (Math.log(v) < lo || Math.log(v) > hi) return; const a = document.createElement('span'); a.className = 'axis axis--y'; a.style.top = yPct(v) + '%'; a.textContent = eur(v); box.appendChild(a); });
    ORN.forEach((l, i) => { const a = document.createElement('span'); a.className = 'axis axis--x'; a.style.left = xPct(i + 1) + '%'; a.textContent = l; box.appendChild(a); });
    const ty = document.createElement('span'); ty.className = 'axis axis--title-y'; ty.textContent = 'Price per ml ↑'; box.appendChild(ty);
    const tx = document.createElement('span'); tx.className = 'axis axis--title-x'; tx.textContent = 'More decoration →'; box.appendChild(tx);
    plotNote(pts);
    return box;
  }

  function plotNote(pts) {
    const rho = spearman(pts.map(i => i.ornament), pts.map(i => i.per_ml));
    const top = pts.slice().sort((a, b) => b.per_ml - a.per_ml).slice(0, Math.ceil(pts.length / 4));
    const showy = top.filter(i => i.ornament >= 4).map(i => i.brand + ' ' + i.product);
    const bare = pts.filter(i => i.ornament <= 2), orn = pts.filter(i => i.ornament >= 4);
    let verdict;
    if (rho <= -0.3) verdict = 'Mostly true. The more a bottle costs per ml, the less it tends to decorate itself.';
    else if (rho < 0.3) verdict = 'Not clearly. Price and decoration barely move together: restraint and opulence are both used to look expensive.';
    else verdict = 'The opposite. In this sample, the pricier bottles decorate more.';
    const n = $('#plotnote');
    n.innerHTML =
      '<p><b>ρ = ' + rho.toFixed(2).replace('.', ',') + '</b>Spearman rank correlation between ornament level and price per ml, ' + pts.length + ' bottles. −1 would mean "pricier is always plainer".</p>' +
      '<p><b>' + (bare.length ? eur(median(bare.map(i => i.per_ml))) : '–') + ' vs ' + (orn.length ? eur(median(orn.map(i => i.per_ml))) : '–') + '</b>Median price per ml of the plain bottles (ornament 1–2) against the decorated ones (4–5).</p>' +
      '<p><b>' + esc(verdict.split('.')[0]) + '.</b>' + esc(verdict.split('.').slice(1).join('.').trim()) + (showy.length ? ' The exceptions among the most expensive quarter: ' + esc(showy.join(', ')) + '.' : '') + '</p>';
  }

  /* ---------- render with Flip ---------- */
  function render(animate) {
    const view = $('#view');
    const state = animate && !reduce ? Flip.getState(Array.from(tiles.values())) : null;
    view.innerHTML = '';
    view.appendChild(mode === 'grid' ? layoutGrid() : layoutPlot());
    $('#plotnote').hidden = mode !== 'plot';
    $('.tx__group').style.visibility = mode === 'grid' ? 'visible' : 'hidden';
    if (state) Flip.from(state, { duration: 0.75, ease: 'power3.inOut', stagger: 0.006, absolute: true, scale: false, onEnter: els => gsap.fromTo(els, { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.4 }) });
  }

  /* ---------- detail ---------- */
  function openDetail(it) {
    const rows = [
      ['Type', it.type], ['Price', eur(it.price_eur) + ' · ' + it.size_ml + ' ml · ' + eur(it.per_ml) + ' / ml'], ['Launched', it.launch_year], ['Owner', it.owner_full || it.owner],
      ['Sold at', it.distribution], ['Famous face', it.famous_face || 'None'], ['Date on pack', it.heritage_date || 'None'], ['Shape', it.shape], ['Glass', it.glass],
      ['Cap', it.cap], ['Typography', it.typography], ['Naming', it.naming], ['Ornament', ORN[it.ornament - 1]], ['Copies', it.dupe_of]
    ].filter(r => r[1] != null && r[1] !== '');
    const d = $('#detail');
    d.innerHTML = '<div class="dt"><div class="dt__img">' + (it.img ? '<img src="' + esc(it.img) + '" alt="' + esc(it.brand + ' ' + it.product) + '">' : '') + '</div>' +
      '<div class="dt__info"><button class="pill dt__close" type="button">Close</button><p class="small muted">' + esc(it.brand) + '</p><h2>' + esc(it.product) + '</h2>' +
      '<dl class="dt__list">' + rows.map(r => '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>').join('') + '</dl>' +
      (it.image_source ? '<p class="dt__src">Image: ' + esc(it.image_source) + '</p>' : '') + '</div></div>';
    $('.dt__close', d).addEventListener('click', () => d.close());
    d.addEventListener('click', e => { if (e.target === d) d.close(); }, { once: true });
    d.showModal();
  }

  /* ---------- wire ---------- */
  renderGroupPills();
  $('#groupby').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b || b.dataset.g === group) return; group = b.dataset.g; renderGroupPills(); render(true); });
  $$('[data-mode]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.mode === mode) return; mode = b.dataset.mode;
    $$('[data-mode]').forEach(x => x.setAttribute('aria-checked', String(x.dataset.mode === mode)));
    render(true);
  }));
  $('#sources').innerHTML = sources.map(s => '<li>' + esc(s) + '</li>').join('');
  render(false);
})();
