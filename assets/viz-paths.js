/* Saudi AI Research Atlas: "where they trained -> where they work now" flow chart.
   AtlasViz.paths(el, {lang, people:[{pi,bachelor,phd,now}], cname, onPick}) — plain JS, needs global d3 v7. */
(function () {
  window.AtlasViz = window.AtlasViz || {};
  var GREEN = '#00694d', BLUE = '#38658c', GREY = '#788780', SURF = '#ffffff';
  var INK = 'var(--ink, #1f2a24)', MUTE = 'var(--mute, #5d6b63)';
  var OTHER = '~other', NK = '~nk', NW = 10, GAP = 2, KEEP = 5;
  var SHORT = { US: ['أمريكا', 'USA'], GB: ['بريطانيا', 'UK'], AE: ['الإمارات', 'UAE'] };

  function css() {
    if (document.getElementById('av-paths-css')) return;
    var s = document.createElement('style');
    s.id = 'av-paths-css';
    s.textContent =
      '.av-paths{position:relative}.av-paths .av-sum{margin:0 0 4px;color:' + INK + ';font-size:15px;line-height:1.5}' +
      '.av-paths .av-key{margin:0 0 8px;color:' + MUTE + ';font-size:12px}.av-paths .av-key i{display:inline-block;width:10px;height:10px;border-radius:2px;margin:0 4px;vertical-align:-1px}' +
      '.av-paths svg{display:block;overflow:visible;font-family:inherit}.av-paths .av-hit{cursor:pointer;outline:none}' +
      '.av-paths .av-band{fill-opacity:.35;stroke:transparent;stroke-width:4px;transition:fill-opacity .12s}.av-paths .av-hit:hover .av-band,.av-paths .av-hit:focus .av-band{fill-opacity:.7}' +
      '.av-paths .av-hit:focus-visible .av-band,.av-paths .av-hit:focus-visible .av-node{stroke:' + INK + ';stroke-width:1.5}' +
      '.av-paths .av-lbl{paint-order:stroke;stroke:' + SURF + ';stroke-width:3px;stroke-linejoin:round;pointer-events:none}' +
      '.av-paths .av-tip{position:absolute;z-index:5;pointer-events:none;background:#fff;color:' + INK + ';border:1px solid #d9ddd6;border-radius:6px;' +
      'padding:6px 9px;font-size:13px;line-height:1.4;box-shadow:0 2px 8px rgba(0,0,0,.08);max-width:260px;display:none}.av-paths .av-tip b{display:block;font-size:15px}' +
      '.av-sr{display:block!important;clip-path:inset(50%);position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}' +
      '.av-paths .av-note{color:' + MUTE + ';font-size:14px;margin:0}';
    document.head.appendChild(s);
  }

  AtlasViz.paths = function (el, data) {
    css();
    var ar = data.lang === 'ar';
    function t(a, e) { return ar ? a : e; }
    var cname = data.cname || function (c) { return c; };
    var onPick = data.onPick || function () {};
    var people = (data.people || []).filter(function (p) { return p && p.phd && p.now; });
    el.innerHTML = '';
    el.classList.add('av-paths');
    el.setAttribute('dir', ar ? 'rtl' : 'ltr');
    if (people.length < 10) {
      d3.select(el).append('p').attr('class', 'av-note')
        .text(t('عدد الباحثين المعروفة مراحل تعليمهم قليل جدًا لرسم هذا المخطط.', 'Too few researchers have a known education path to draw this chart yet.'));
      return;
    }
    var W = Math.max(300, el.clientWidth || 720), narrow = W < 520, N = people.length;
    function ppl(n) { return ar ? (n === 1 ? 'باحث واحد' : n === 2 ? 'باحثان' : n <= 10 ? n + ' باحثين' : n + ' باحثًا') : n + (n === 1 ? ' person' : ' people'); }
    function name(k, short) {
      if (k === OTHER) return short ? t('أخرى', 'Other') : t('دول أخرى', 'Other countries');
      if (k === NK) return t('غير معروف', 'Not known');
      if (short && SHORT[k]) return SHORT[k][ar ? 0 : 1];
      var s = cname(k) || k;
      return short && s.length > 12 ? s.slice(0, 11) + '…' : s;
    }
    var KEYS = ['bachelor', 'phd', 'now'];
    var HEAD = [t('البكالوريوس', "Bachelor's"), t('الدكتوراه', 'PhD'), t('يعمل الآن', 'Works now')];
    function stage(i, k) {
      if (k === NK) return t('البكالوريوس غير معروف', "Bachelor's not known");
      var n = k === OTHER ? t('دول أخرى', 'other countries') : name(k);
      return [t('البكالوريوس في ', "Bachelor's in "), t('الدكتوراه في ', 'PhD in '), t('يعمل الآن في ', 'Works now in ')][i] + n;
    }

    // Fold each column to its top countries; order nodes the same way in every column.
    var overall = {};
    people.forEach(function (p) { KEYS.forEach(function (k) { if (p[k]) overall[p[k]] = (overall[p[k]] || 0) + 1; }); });
    var keep = KEYS.map(function (k) {
      var c = {};
      people.forEach(function (p) { if (p[k]) c[p[k]] = (c[p[k]] || 0) + 1; });
      var r = Object.keys(c).sort(function (a, b) { return c[b] - c[a] || (a < b ? -1 : 1); });
      var kept = r.length <= KEEP + 1 ? r : r.slice(0, KEEP);
      if (c.SA && kept.indexOf('SA') < 0) kept[kept.length - 1] = 'SA';
      return kept;
    });
    function rank(k) { return k === 'SA' ? -1e9 : k === OTHER ? 1e9 : k === NK ? 2e9 : -overall[k]; }
    var cols = [[], [], []], byKey = [{}, {}, {}], links = {};
    people.forEach(function (p) {
      var path = KEYS.map(function (k, i) { return p[k] == null ? NK : keep[i].indexOf(p[k]) >= 0 ? p[k] : OTHER; });
      path.forEach(function (k, i) {
        var n = byKey[i][k] || (byKey[i][k] = { col: i, key: k, pis: [], out: [], inn: [] });
        if (!n.pis.length) cols[i].push(n);
        n.pis.push(p.pi);
        if (i) {
          var id = (i - 1) + '|' + path[i - 1] + '|' + k;
          var l = links[id] || (links[id] = { s: byKey[i - 1][path[i - 1]], t: n, pis: [] });
          l.pis.push(p.pi);
        }
      });
    });
    links = Object.keys(links).map(function (k) { return links[k]; });
    links.forEach(function (l) { l.s.out.push(l); l.t.inn.push(l); });
    cols.forEach(function (c) { c.sort(function (a, b) { return rank(a.key) - rank(b.key); }); });

    // Layout. Node padding >= label height, so labels centred on nodes never collide.
    var pad = narrow ? 30 : 20, top = 26, H = narrow ? 470 : 420, chartH = H - top - 6;
    var maxN = d3.max(cols, function (c) { return c.length; });
    var k = (chartH - pad * (maxN - 1)) / N;
    var xs = [0, (W - NW) / 2, W - NW];
    if (ar) xs = xs.map(function (x) { return W - NW - x; });
    cols.forEach(function (c, i) {
      var y = top + (chartH - (N * k + pad * (c.length - 1))) / 2;
      c.forEach(function (n) { n.x = xs[i]; n.y0 = y; n.y1 = y + n.pis.length * k; y = n.y1 + pad; });
    });
    cols.forEach(function (c) {
      c.forEach(function (n) {
        var y = n.y0;
        n.out.sort(function (a, b) { return a.t.y0 - b.t.y0; }).forEach(function (l) { l.sy = y; y += l.pis.length * k; });
        y = n.y0;
        n.inn.sort(function (a, b) { return a.s.y0 - b.s.y0; }).forEach(function (l) { l.ty = y; y += l.pis.length * k; });
      });
    });
    function color(key) { return key === 'SA' ? GREEN : key === OTHER || key === NK ? GREY : BLUE; }
    function bandPath(l) {
      var dir = l.t.x > l.s.x ? 1 : -1, w = l.pis.length * k;
      var sx = dir > 0 ? l.s.x + NW + GAP : l.s.x - GAP, tx = dir > 0 ? l.t.x - GAP : l.t.x + NW + GAP, mx = (sx + tx) / 2;
      return 'M' + sx + ',' + l.sy + 'C' + mx + ',' + l.sy + ' ' + mx + ',' + l.ty + ' ' + tx + ',' + l.ty +
        'L' + tx + ',' + (l.ty + w) + 'C' + mx + ',' + (l.ty + w) + ' ' + mx + ',' + (l.sy + w) + ' ' + sx + ',' + (l.sy + w) + 'Z';
    }
    links.forEach(function (l) {
      l.label = stage(l.s.col, l.s.key) + t(' ← ', ' → ') + stage(l.t.col, l.t.key);
    });
    cols.forEach(function (c) { c.forEach(function (n) { n.label = stage(n.col, n.key); }); });

    // Summary sentence.
    var abroad = people.filter(function (p) { return p.phd !== 'SA'; }).length;
    var home = people.filter(function (p) { return p.now === 'SA'; }).length;
    var root = d3.select(el);
    root.append('p').attr('class', 'av-sum').text(t(
      'من بين ' + N + ' باحثًا نعرف بلد الدكتوراه وبلد العمل لهم، حصل ' + abroad + ' على الدكتوراه من خارج السعودية، ويعمل ' + home + ' في السعودية الآن.',
      'Of ' + N + ' researchers whose PhD country and current country are known, ' + abroad + ' did their PhD abroad and ' + home + ' work in Saudi Arabia now.'));
    var key = root.append('p').attr('class', 'av-key').attr('aria-hidden', 'true');
    [[GREEN, t('السعودية', 'Saudi Arabia')], [BLUE, t('خارج السعودية', 'Abroad')], [GREY, t('دول أخرى أو غير معروف', 'Other countries or not known')]]
      .forEach(function (d) { key.append('i').style('background', d[0]); key.append('span').text(d[1] + ' '); });

    var svg = root.append('svg').attr('width', W).attr('height', H).attr('viewBox', '0 0 ' + W + ' ' + H)
      .attr('direction', 'ltr').attr('role', 'group')
      .attr('aria-label', t('مخطط تدفق: بلد البكالوريوس ثم الدكتوراه ثم العمل الآن', "Flow chart: country of bachelor's, then PhD, then current work"));
    var tip = root.append('div').attr('class', 'av-tip').attr('aria-hidden', 'true');
    function show(d, ev) {
      tip.html('');
      tip.append('b').text(ppl(d.pis.length));
      tip.append('span').text(d.label);
      tip.style('display', 'block');
      var r = el.getBoundingClientRect(), px, py;
      if (ev && ev.clientX != null && ev.type !== 'focus') { px = ev.clientX - r.left; py = ev.clientY - r.top; }
      else { var b = ev.currentTarget.getBoundingClientRect(); px = b.left + b.width / 2 - r.left; py = b.top + b.height / 2 - r.top; }
      var tw = tip.node().offsetWidth, th = tip.node().offsetHeight;
      tip.style('left', Math.max(0, Math.min(r.width - tw, px - tw / 2)) + 'px').style('top', Math.max(0, py - th - 12) + 'px');
    }
    function hide() { tip.style('display', 'none'); }
    function wire(sel) {
      sel.attr('class', 'av-hit').attr('tabindex', 0).attr('role', 'button')
        .attr('aria-label', function (d) { return d.label + ' · ' + ppl(d.pis.length); })
        .on('pointermove focus', function (ev, d) { show(d, ev); }).on('pointerleave blur', hide)
        .on('click', function (ev, d) { onPick(d.pis.slice(), d.label); })
        .on('keydown', function (ev, d) {
          if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onPick(d.pis.slice(), d.label); }
        });
    }
    var bands = svg.append('g').selectAll('g').data(links).join('g').call(wire);
    bands.append('path').attr('class', 'av-band').attr('d', bandPath).style('fill', function (l) { return color(l.t.key); });

    var nodes = svg.append('g').selectAll('g').data(d3.merge(cols)).join('g').call(wire);
    nodes.append('rect').attr('x', function (n) { return n.x - 7; }).attr('width', NW + 14)
      .attr('y', function (n) { return n.y0 - 4; }).attr('height', function (n) { return Math.max(1, n.y1 - n.y0) + 8; }).style('fill', 'transparent');
    nodes.append('rect').attr('class', 'av-node').attr('x', function (n) { return n.x; }).attr('width', NW)
      .attr('y', function (n) { return n.y0; }).attr('height', function (n) { return Math.max(1, n.y1 - n.y0); })
      .attr('rx', 2).style('fill', function (n) { return color(n.key); });

    // Labels sit on the side facing the next column (last column: facing back), over a surface halo.
    function side(i) { var right = i < 2; return ar ? !right : right; }
    function lx(i, x) { return side(i) ? x + NW + 5 : x - 5; }
    function anchor(i) { return side(i) === !ar ? 'start' : 'end'; } // text direction follows lang
    var fs = narrow ? 11 : 12.5;
    var lab = svg.append('g').selectAll('text').data(d3.merge(cols)).join('text').attr('class', 'av-lbl')
      .attr('direction', ar ? 'rtl' : 'ltr').attr('aria-hidden', 'true')
      .attr('x', function (n) { return lx(n.col, n.x); }).attr('y', function (n) { return (n.y0 + n.y1) / 2; })
      .attr('text-anchor', function (n) { return anchor(n.col); }).style('font-size', fs + 'px');
    if (narrow) {
      lab.append('tspan').attr('x', function (n) { return lx(n.col, n.x); }).attr('dy', '-0.25em').style('fill', INK).style('font-weight', 600).text(function (n) { return name(n.key, true); });
      lab.append('tspan').attr('x', function (n) { return lx(n.col, n.x); }).attr('dy', '1.15em').style('fill', MUTE).text(function (n) { return n.pis.length; });
    } else {
      lab.attr('dy', '0.35em');
      lab.append('tspan').style('fill', INK).style('font-weight', 600).text(function (n) { return name(n.key); });
      lab.append('tspan').style('fill', MUTE).text(function (n) { return ' ' + n.pis.length; });
    }
    svg.append('g').attr('aria-hidden', 'true').selectAll('text').data(HEAD).join('text')
      .attr('direction', ar ? 'rtl' : 'ltr').attr('x', function (h, i) { return lx(i, xs[i]) + (side(i) ? -NW - 5 : 5); }).attr('y', 14)
      .attr('text-anchor', function (h, i) { return anchor(i); }).style('font-size', fs + 'px').style('fill', MUTE)
      .style('text-transform', 'uppercase').style('letter-spacing', ar ? 0 : '.04em').text(function (h) { return h; });

    // Visually hidden table of every flow.
    var tbl = root.append('table').attr('class', 'av-sr');
    tbl.append('caption').text(t('عدد الباحثين في كل مسار', 'Researchers on each path'));
    tbl.append('thead').append('tr').selectAll('th').data([t('من', 'From'), t('إلى', 'To'), t('العدد', 'People')]).join('th').attr('scope', 'col').text(String);
    var tr = tbl.append('tbody').selectAll('tr').data(links).join('tr');
    tr.append('td').text(function (l) { return stage(l.s.col, l.s.key); });
    tr.append('td').text(function (l) { return stage(l.t.col, l.t.key); });
    tr.append('td').text(function (l) { return l.pis.length; });

    // Re-render when the container width changes enough to matter.
    el.__avPathsW = W;
    if (window.ResizeObserver) {
      if (el.__avPathsRO) el.__avPathsRO.disconnect();
      var timer;
      el.__avPathsRO = new ResizeObserver(function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          var w = el.clientWidth;
          if (w && Math.abs(w - el.__avPathsW) > 24) AtlasViz.paths(el, data);
        }, 150);
      });
      el.__avPathsRO.observe(el);
    }
  };
})();
