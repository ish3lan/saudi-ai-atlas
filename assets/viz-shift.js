/* Atlas Trends charts: AtlasViz.newcomers + AtlasViz.fieldShift. Needs d3 v7 global. */
(function () {
  var A = window.AtlasViz = window.AtlasViz || {};
  var INK = '#0d1614', MUTE = '#55625d', SURF = '#ffffff', GRID = '#dde3df', NS = 'http://www.w3.org/2000/svg', uid = 0;

  function css() {
    if (document.getElementById('avz-css')) return;
    var s = document.createElement('style'); s.id = 'avz-css';
    s.textContent = '.avz{position:relative;color:' + INK + ';font-size:13px;line-height:1.45}' +
      '.avz-lead{margin:0 0 8px;font-size:14px}.avz-note{margin:6px 0 0;font-size:12px;color:' + MUTE + '}' +
      '.avz svg{display:block;width:100%;height:auto;overflow:visible;font-family:inherit}' +
      '.avz [tabindex]{outline:none;cursor:pointer}.avz-col:focus-visible .avz-hit{stroke:' + INK + ';stroke-width:1.5}' +
      '.avz-hov .avz-col:not(.on) .avz-seg,.avz-hov .avz-layer:not(.on){opacity:.4}' +
      '.avz-layer:focus-visible{stroke:' + INK + '}' +
      '.avz-leg{display:flex;flex-wrap:wrap;gap:4px 14px;margin:8px 0 0;padding:0;list-style:none;font-size:12px}' +
      '.avz-leg button{all:unset;cursor:pointer}.avz-leg button:focus-visible{outline:2px solid ' + INK + ';outline-offset:2px}' +
      '.avz-sw{display:inline-block;width:10px;height:10px;border-radius:2px;margin-inline-end:5px;vertical-align:-1px}' +
      '.avz-tip{position:absolute;display:none;pointer-events:none;z-index:5;background:#fff;border:1px solid ' + GRID +
      ';border-radius:6px;padding:6px 9px;font-size:12px;white-space:nowrap;box-shadow:0 2px 10px rgba(31,42,36,.1)}' +
      '.avz-tip div{display:flex;gap:6px;align-items:center}.avz-tip .k{width:12px;height:3px;border-radius:2px}' +
      '.avz-tip .m{color:' + MUTE + '}.avz-tip .hd{font-weight:600;margin-bottom:3px}' +
      '.avz-sr{display:block!important;clip-path:inset(50%);position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}';
    document.head.appendChild(s);
  }
  function T(lang) { return function (ar, en) { return lang === 'ar' ? ar : en; }; }
  function nf(n) { return Math.round(n).toLocaleString('en-US'); }
  function pc(v) { return Math.round(v * 100) + '%'; }
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function s(tag, at, p) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (p) p.appendChild(e); return e; }
  function txt(p, x, y, str, at) { var e = s('text', Object.assign({ x: x, y: y, 'font-size': 11, fill: MUTE }, at || {}), p); e.textContent = str; return e; }

  function frame(el, data, fn, lead) {
    css();
    el._avz = [fn, data];
    if (!el._avzRO && window.ResizeObserver) {
      var last = el.clientWidth;
      el._avzRO = new ResizeObserver(function () { var w = el.clientWidth; if (Math.abs(w - last) > 8) { last = w; el._avz[0](el, el._avz[1]); } });
      el._avzRO.observe(el);
    }
    el.textContent = ''; el.classList.add('avz'); el.dir = data.lang === 'ar' ? 'rtl' : 'ltr';
    el.appendChild(h('p', 'avz-lead', lead));
    return Math.max(300, Math.min(720, el.clientWidth || 720));
  }
  function svgEl(el, W, H, label) {
    var v = s('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'group', 'aria-label': label, direction: 'ltr' }, el);
    v.style.direction = 'ltr';
    var id = 'avzh' + (++uid), pat = s('pattern', { id: id, patternUnits: 'userSpaceOnUse', width: 6, height: 6, patternTransform: 'rotate(45)' }, s('defs', {}, v));
    s('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: SURF, 'stroke-width': 2.5 }, pat);
    return { svg: v, hatch: 'url(#' + id + ')' };
  }
  function tip(el, svg, W) {
    var d = h('div', 'avz-tip'); d.setAttribute('aria-hidden', 'true'); el.appendChild(d);
    return {
      show: function (nodes, sx, sy) { // sx, sy in viewBox units
        d.textContent = ''; nodes.forEach(function (n) { d.appendChild(n); }); d.style.display = 'block';
        var er = el.getBoundingClientRect(), vr = svg.getBoundingClientRect(), k = vr.width / W;
        var x = vr.left - er.left + sx * k, y = vr.top - er.top + sy * k, w = d.offsetWidth, hh = d.offsetHeight;
        var L = x + 14; if (L + w > er.width) L = x - 14 - w; if (L < 0) L = Math.max(0, Math.min(er.width - w, x - w / 2));
        var Tp = y - hh - 10; if (Tp < 0) Tp = y + 16;
        d.style.left = L + 'px'; d.style.top = Tp + 'px';
      },
      hide: function () { d.style.display = 'none'; }
    };
  }
  function row(color, val, label, extra) {
    var r = h('div'), k = h('span', 'k'); k.style.background = color;
    r.appendChild(k); r.appendChild(h('b', null, val)); r.appendChild(h('span', null, label));
    if (extra) r.appendChild(h('span', 'm', extra));
    return r;
  }
  function table(el, cap, head, rows) {
    var tb = h('table', 'avz-sr'), tr = h('tr');
    tb.appendChild(h('caption', null, cap));
    head.forEach(function (c) { tr.appendChild(h('th', null, c)); }); tb.appendChild(tr);
    rows.forEach(function (r) { var q = h('tr'); r.forEach(function (c, i) { q.appendChild(h(i ? 'td' : 'th', null, c)); }); tb.appendChild(q); });
    el.appendChild(tb);
  }
  function legend(el, fields, onPick) {
    var ul = h('ul', 'avz-leg');
    fields.forEach(function (f) {
      var li = h('li'), b = h(onPick ? 'button' : 'span'), sw = h('span', 'avz-sw'); sw.style.background = f.color;
      if (onPick) { b.type = 'button'; b.onclick = function () { onPick(f.key); }; }
      b.appendChild(sw); b.appendChild(document.createTextNode(f.label)); li.appendChild(b); ul.appendChild(li);
    });
    el.appendChild(ul);
  }
  function keyAct(e, fn) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }
  function topPath(x, yT, w, yB, r) {
    r = Math.max(0, Math.min(r, yB - yT, w / 2));
    return 'M' + x + ',' + yB + 'V' + (yT + r) + 'Q' + x + ',' + yT + ' ' + (x + r) + ',' + yT + 'H' + (x + w - r) +
      'Q' + (x + w) + ',' + yT + ' ' + (x + w) + ',' + (yT + r) + 'V' + yB + 'Z';
  }

  /* ---------- 1. New researchers per year ---------- */
  A.newcomers = function (el, data) {
    var t = T(data.lang), ar = data.lang === 'ar', years = data.years, P = data.partialYear, F = data.fields.slice(), idx = {}, by = {};
    F.forEach(function (f, i) { idx[f.key] = i; });
    years.forEach(function (y) { by[y] = { n: 0, c: F.map(function () { return 0; }), pis: [] }; });
    data.people.forEach(function (p) {
      var b = by[p.first]; if (!b) return;
      var i = idx[p.field];
      if (i == null) {
        if (idx._other == null) { F.push({ key: '_other', color: '#b4c0ba', label: t('مجال غير محدد', 'Field not set') }); idx._other = F.length - 1; years.forEach(function (y) { by[y].c.push(0); }); }
        i = idx._other;
      }
      b.c[i]++; b.n++; b.pis.push(p.pi);
    });
    var has = years.filter(function (y) { return by[y].n; }), full = has.filter(function (y) { return y !== P; });
    var y0 = full[0], y1 = full[full.length - 1], lead;
    if (!full.length) lead = t('لا توجد بيانات بعد.', 'No data yet.');
    else lead = t('عدد الباحثين الذين نُشرت أول ورقة لهم في الأطلس عام ' + y1 + ': ' + nf(by[y1].n) + '، مقابل ' + nf(by[y0].n) + ' عام ' + y0 + '.',
      nf(by[y1].n) + ' researchers published their first paper in the atlas in ' + y1 + ', against ' + nf(by[y0].n) + ' in ' + y0 + '.');
    var W = frame(el, data, A.newcomers, lead), H = W < 480 ? 230 : 270, fs = W < 480 ? 11 : 12;
    var mt = 22, mb = 24, ax = 30, x0 = ar ? 6 : ax, x1 = ar ? W - ax : W - 6;
    var o = svgEl(el, W, H, t('أعمدة لعدد الباحثين الجدد في كل سنة، مقسمة حسب المجال. ', 'Columns of new researchers per year, split by field. ') + lead), svg = o.svg;
    var x = d3.scaleBand().domain(years).range(ar ? [x1, x0] : [x0, x1]).paddingInner(0.2).paddingOuter(0.1);
    var y = d3.scaleLinear().domain([0, d3.max(years, function (k) { return by[k].n; }) || 1]).nice(4).range([H - mb, mt]);
    var bw = Math.min(24, x.bandwidth()), short = x.step() < 36, tp = tip(el, svg, W);
    y.ticks(4).forEach(function (v) {
      s('line', { x1: x0, x2: x1, y1: y(v), y2: y(v), stroke: v ? GRID : '#b4c0ba', 'stroke-width': 1 }, svg);
      txt(svg, ar ? x1 + 4 : x0 - 4, y(v) + 4, nf(v), { 'text-anchor': ar ? 'start' : 'end', 'font-size': fs });
    });
    years.forEach(function (yr) {
      var b = by[yr], cx = x(yr) + x.bandwidth() / 2, bx = cx - bw / 2, part = yr === P;
      var g = s('g', { 'class': 'avz-col', tabindex: 0, 'aria-label': yr + ': ' + nf(b.n) + t(' باحثًا جديدًا', ' new researchers') + (part ? t(' (السنة غير مكتملة)', ' (year incomplete)') : '') }, svg);
      s('rect', { 'class': 'avz-hit', x: x(yr) - (x.step() - x.bandwidth()) / 2, y: mt - 18, width: x.step(), height: H - mb - mt + 40, fill: 'transparent', rx: 4 }, g);
      var cum = 0, last = -1; b.c.forEach(function (v, i) { if (v) last = i; });
      b.c.forEach(function (v, i) {
        if (!v) return;
        var bot = y(cum), top = y(cum + v), first = cum === 0; cum += v;
        var yb = first ? bot : bot - 1, yt = i === last ? top : top + 1;
        if (yb - yt < 0.5) return;
        s('path', { 'class': 'avz-seg', d: i === last ? topPath(bx, yt, bw, yb, 4) : 'M' + bx + ',' + yb + 'V' + yt + 'H' + (bx + bw) + 'V' + yb + 'Z', fill: F[i].color, 'fill-opacity': part ? 0.55 : 1 }, g);
      });
      if (part && b.n) s('path', { d: topPath(bx, y(b.n), bw, y(0), 4), fill: o.hatch, 'pointer-events': 'none' }, g);
      if (b.n) txt(g, cx, y(b.n) - 6, nf(b.n), { 'text-anchor': 'middle', fill: part ? MUTE : INK, 'font-size': fs, 'font-weight': 600 });
      txt(g, cx, H - mb + 16, short ? '’' + String(yr).slice(2) : yr, { 'text-anchor': 'middle', 'font-size': fs, fill: part ? MUTE : INK });
      function show() {
        svg.classList.add('avz-hov'); g.classList.add('on');
        var n = [h('div', 'hd', yr + ' · ' + t('جدد في الأطلس: ' + nf(b.n), nf(b.n) + ' new in the atlas'))];
        for (var i = F.length - 1; i >= 0; i--) if (b.c[i]) n.push(row(F[i].color, nf(b.c[i]), F[i].label));
        if (part) n.push(h('div', 'm', t('السنة ما زالت قيد الفهرسة', 'Year still being indexed')));
        if (b.n && data.onPick) n.push(h('div', 'm', t('انقر لعرض أسمائهم', 'Click to list them')));
        tp.show(n, cx, y(b.n) - 14);
      }
      function hide() { svg.classList.remove('avz-hov'); g.classList.remove('on'); tp.hide(); }
      function pick() { if (b.n && data.onPick) data.onPick(b.pis.slice(), t('أول ورقة لهم في الأطلس عام ' + yr, 'First paper in the atlas in ' + yr)); }
      g.addEventListener('pointerenter', show); g.addEventListener('pointerleave', hide);
      g.addEventListener('focus', show); g.addEventListener('blur', hide);
      g.addEventListener('click', pick); g.addEventListener('keydown', function (e) { keyAct(e, pick); });
    });
    legend(el, F.filter(function (f, i) { return has.some(function (yr) { return by[yr].c[i]; }); }));
    el.appendChild(h('p', 'avz-note', t('أول ورقة في الأطلس ليست بالضرورة أول ورقة نشرها الشخص، والمجلات والمؤتمرات التي يغطيها الأطلس تختلف من سنة إلى أخرى.',
      'The first paper in the atlas is not always a person’s first paper ever, and the journals and conferences the atlas covers differ from year to year.') +
      (by[P] ? t(' سنة ' + P + ' ما زالت قيد الفهرسة، لذلك عمودها (المظلل) غير مكتمل.', ' ' + P + ' is still being indexed, so its (hatched) column is incomplete.') : '')));
    table(el, t('الباحثون الجدد في كل سنة حسب المجال', 'New researchers per year by field'),
      [t('السنة', 'Year'), t('المجموع', 'Total')].concat(F.map(function (f) { return f.label; })),
      years.map(function (yr) { return [String(yr), nf(by[yr].n)].concat(by[yr].c.map(nf)); }));
  };

  /* ---------- 2. How the mix of fields has shifted ---------- */
  A.fieldShift = function (el, data) {
    var t = T(data.lang), ar = data.lang === 'ar', years = data.years, P = data.partialYear, F = data.fields, C = data.counts || {};
    function cnt(k, yr) { return (C[k] || {})[yr] || 0; }
    var tot = years.map(function (yr) { return F.reduce(function (a, f) { return a + cnt(f.key, yr); }, 0); });
    var rows = years.map(function (yr, i) { var r = {}; F.forEach(function (f) { r[f.key] = tot[i] ? cnt(f.key, yr) / tot[i] : 0; }); return r; });
    var ser = d3.stack().keys(F.map(function (f) { return f.key; }))(rows);
    var ok = years.map(function (yr, i) { return tot[i] && yr !== P ? i : -1; }).filter(function (i) { return i >= 0; });
    var i0 = ok[0], i1 = ok[ok.length - 1], lead = t('لا توجد بيانات بعد.', 'No data yet.'), top4 = [];
    if (ok.length) {
      var best = F.map(function (f) { return f; }).sort(function (a, b) {
        return Math.abs(rows[i1][b.key] - rows[i0][b.key]) - Math.abs(rows[i1][a.key] - rows[i0][a.key]); })[0];
      var a = rows[i0][best.key], z = rows[i1][best.key];
      lead = t((z >= a ? 'ارتفعت' : 'انخفضت') + ' حصة ' + best.label + ' من ' + pc(a) + ' من الأوراق عام ' + years[i0] + ' إلى ' + pc(z) + ' عام ' + years[i1] + '.',
        best.label + ' went from ' + pc(a) + ' of papers in ' + years[i0] + ' to ' + pc(z) + ' in ' + years[i1] + '.');
      top4 = F.map(function (f, i) { return i; }).sort(function (a, b) { return rows[i1][F[b].key] - rows[i1][F[a].key]; }).slice(0, 4);
    }
    var W = frame(el, data, A.fieldShift, lead), H = W < 480 ? 240 : 280, fs = W < 480 ? 11 : 12, cw = fs * 0.56, wide = W >= 520;
    var G = Math.max(56, Math.min(W * 0.34, 12 + d3.max(top4, function (i) { return (F[i].label.length + (wide ? 5 : 0)) * cw; }) || 0));
    var mt = 8, mb = 26, ax = 36, x0 = ar ? G : ax, x1 = ar ? W - ax : W - G;
    var o = svgEl(el, W, H, t('مساحات مكدسة تبيّن حصة كل مجال من الأوراق في كل سنة. ', 'Stacked areas showing each field’s share of papers per year. ') + lead), svg = o.svg;
    var x = d3.scalePoint().domain(years).range(ar ? [x1, x0] : [x0, x1]), y = d3.scaleLinear().range([H - mb, mt]);
    var tp = tip(el, svg, W), plot = s('g', {}, svg);
    s('rect', { x: x0, y: mt, width: x1 - x0, height: H - mb - mt, fill: 'transparent' }, plot);
    var area = d3.area().x(function (d, i) { return x(years[i]); }).y0(function (d) { return y(d[0]); }).y1(function (d) { return y(d[1]); });
    var paths = ser.map(function (sr, i) {
      var f = F[i], p = s('path', { 'class': 'avz-layer', d: area(sr), fill: f.color, stroke: SURF, 'stroke-width': 2, 'stroke-linejoin': 'round', tabindex: 0,
        'aria-label': f.label + (ok.length ? ': ' + pc(rows[i0][f.key]) + t(' عام ', ' in ') + years[i0] + ', ' + pc(rows[i1][f.key]) + t(' عام ', ' in ') + years[i1] : '') }, plot);
      function pick() { if (data.onPick) data.onPick(f.key); }
      p.addEventListener('click', pick); p.addEventListener('keydown', function (e) { keyAct(e, pick); });
      p.addEventListener('focus', function () { show(ok.length ? i1 : 0, i); });
      p.addEventListener('blur', hide);
      return p;
    });
    var pi = years.indexOf(P);
    if (pi > 0 && tot[pi]) {
      var xa = x(years[pi - 1]), xb = x(P);
      s('rect', { x: Math.min(xa, xb), y: mt, width: Math.abs(xb - xa), height: H - mb - mt, fill: o.hatch, opacity: 0.7, 'pointer-events': 'none' }, svg);
    }
    [0, 0.5, 1].forEach(function (v) {
      s('line', { x1: ar ? x1 : x0 - 4, x2: ar ? x1 + 4 : x0, y1: y(v), y2: y(v), stroke: '#b4c0ba' }, svg);
      txt(svg, ar ? x1 + 7 : x0 - 7, y(v) + 4, pc(v), { 'text-anchor': ar ? 'start' : 'end', 'font-size': fs });
    });
    var every = Math.ceil(32 / x.step()), n = years.length;
    years.forEach(function (yr, i) {
      if ((n - 1 - i) % every) return;
      txt(svg, x(yr), H - mb + 16, yr, { 'text-anchor': 'middle', 'font-size': fs, fill: yr === P ? MUTE : INK });
    });
    var cross = s('line', { y1: mt, y2: H - mb, stroke: INK, 'stroke-width': 1, opacity: 0, 'pointer-events': 'none' }, svg);
    // direct labels for the 4 biggest fields at the end edge
    var le = n - 1, xe = x(years[le]), labs = top4.map(function (i) { var d = ser[i][le]; return { i: i, m: y((d[0] + d[1]) / 2) }; })
      .filter(function (l) { return tot[le]; }).sort(function (a, b) { return a.m - b.m; });
    labs.forEach(function (l, k) { l.y = Math.max(l.m, k ? labs[k - 1].y + fs + 3 : mt + fs / 2); });
    for (var k = labs.length - 1; k >= 0; k--) l2(k);
    function l2(k) { var l = labs[k]; l.y = Math.min(l.y, k < labs.length - 1 ? labs[k + 1].y - fs - 3 : H - mb - fs / 2); }
    var maxC = Math.floor((G - 12) / cw);
    labs.forEach(function (l) {
      var f = F[l.i], lx = ar ? xe - 8 : xe + 8, name = f.label, pct = wide ? ' ' + pc(rows[le][f.key]) : '';
      if (name.length + pct.length > maxC) { pct = ''; if (name.length > maxC) name = name.slice(0, maxC - 1) + '…'; }
      s('line', { x1: xe, x2: ar ? lx + 2 : lx - 2, y1: l.m, y2: l.y, stroke: MUTE, 'stroke-width': 1 }, svg);
      var e = txt(svg, lx, l.y + 4, ar ? (pct ? '\u2066' + pct.trim() + '\u2069 ' : '') + name : name + pct, { 'text-anchor': ar ? 'end' : 'start', fill: INK, 'font-size': fs });
      if (name !== f.label) s('title', {}, e).textContent = f.label;
    });
    function show(yi, li) {
      var xv = x(years[yi]); cross.setAttribute('x1', xv); cross.setAttribute('x2', xv); cross.setAttribute('opacity', 0.6);
      svg.classList.toggle('avz-hov', li != null); paths.forEach(function (p, i) { p.classList.toggle('on', i === li); });
      var nd = [h('div', 'hd', years[yi] + ' · ' + nf(tot[yi]) + t(' ورقة', ' papers') + (years[yi] === P ? t(' (غير مكتملة)', ' (incomplete)') : ''))];
      for (var i = F.length - 1; i >= 0; i--) nd.push(row(F[i].color, pc(rows[yi][F[i].key]), F[i].label, nf(cnt(F[i].key, years[yi]))));
      var mid = li != null ? y((ser[li][yi][0] + ser[li][yi][1]) / 2) : mt + 20;
      tp.show(nd, xv, Math.max(mt + 60, mid));
    }
    function hide() { cross.setAttribute('opacity', 0); svg.classList.remove('avz-hov'); tp.hide(); }
    plot.addEventListener('pointermove', function (e) {
      var r = svg.getBoundingClientRect(), px = (e.clientX - r.left) * W / r.width, bi = 0, bd = 1e9;
      years.forEach(function (yr, i) { var d = Math.abs(x(yr) - px); if (d < bd) { bd = d; bi = i; } });
      var li = paths.indexOf(e.target); show(bi, li < 0 ? null : li);
    });
    plot.addEventListener('pointerleave', hide);
    var rest = F.filter(function (f, i) { return top4.indexOf(i) < 0; });
    if (rest.length) legend(el, rest, data.onPick);
    var note = t('الحصة من مجموع الأوراق في كل سنة. انقر مجالًا لعرض أوراقه.', 'Share of all papers in each year. Click a field to see its papers.');
    if (pi >= 0 && tot[pi]) note += t(' سنة ' + P + ' ما زالت قيد الفهرسة (الجزء المظلل).', ' ' + P + ' is still being indexed (hatched part).');
    el.appendChild(h('p', 'avz-note', note));
    table(el, t('حصة كل مجال من الأوراق في كل سنة (العدد)', 'Each field’s share of papers per year (count)'),
      [t('السنة', 'Year')].concat(F.map(function (f) { return f.label; })),
      years.map(function (yr, j) { return [String(yr)].concat(F.map(function (f) { return pc(rows[j][f.key]) + ' (' + nf(cnt(f.key, yr)) + ')'; })); }));
  };
})();
