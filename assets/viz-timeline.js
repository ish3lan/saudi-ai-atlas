/* Saudi AI Research Atlas: per-researcher career timeline. Plain JS, no build step.
   AtlasViz.timeline(el, {lang, papers, places, edu, now, y0, y1}) */
(function () {
  var NS = "http://www.w3.org/2000/svg", INK = "#0d1614", MUTE = "#55625d", SURF = "#ffffff", RULE = "#dde3df";
  var STEP = 11, R = 4.5, CW = 6.2; // dot spacing, dot radius (9px + 2px ring), est. char width at 11px

  function S(tag, a, p) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function H(tag, css, p) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (p) p.appendChild(e); return e; }
  function T(p, x, y, s, a) { var e = S("text", Object.assign({ x: x, y: y, "font-size": 11, fill: MUTE }, a || {}), p); e.textContent = s; return e; }
  function cut(s, px) { s = String(s || "").trim(); var n = Math.floor(px / CW); if (n < 3) return ""; return s.length <= n ? s : s.slice(0, n - 1).trim() + "…"; }
  function clampW(w) { return Math.max(300, Math.min(720, w || 640)); }
  function key(s) { return String(s || "").trim().toLowerCase(); }

  function draw(el, data) {
    var ar = data.lang === "ar", t = function (a, e) { return ar ? a : e; };
    var papers = (data.papers || []).filter(function (p) { return p && isFinite(+p.year); });
    el.textContent = "";
    if (!papers.length) return 0;
    var DEG = { bachelor: t("البكالوريوس", "Bachelor"), master: t("الماجستير", "Master"), phd: t("الدكتوراه", "PhD") };
    var edu = (data.edu || []).filter(function (d) { return d && DEG[d.level]; });
    var dated = edu.filter(function (d) { return d.year != null && isFinite(+d.year); });
    var undated = edu.filter(function (d) { return !(d.year != null && isFinite(+d.year)); });
    var yrs = papers.map(function (p) { return +p.year; }).concat(dated.map(function (d) { return +d.year; }));
    var lo = Math.min.apply(null, yrs.concat(+data.y0 || yrs[0])), hi = Math.max.apply(null, yrs.concat(+data.y1 || yrs[0]));
    var W = clampW(el.clientWidth), L = 12, Rt = W - 12, n = hi - lo + 1, bw = (Rt - L) / n;
    var X = function (y) { var o = (y - lo + 0.5) * bw; return ar ? Rt - o : L + o; };

    // papers per year
    var by = {}, maxRows = 1, cols = Math.max(1, Math.min(3, Math.floor(bw / STEP)));
    papers.slice().sort(function (a, b) { return String(a.field).localeCompare(String(b.field)); }).forEach(function (p) { (by[+p.year] = by[+p.year] || []).push(p); });
    for (var y in by) maxRows = Math.max(maxRows, Math.ceil(by[y].length / cols));

    // most common institution per year, then runs (years without papers do not break a run)
    var cnt = {};
    (data.places || []).forEach(function (p) { if (!p || !p.inst || !isFinite(+p.year)) return; var c = cnt[+p.year] = cnt[+p.year] || {}; var k = key(p.inst); c[k] = c[k] || { n: 0, name: String(p.inst).trim() }; c[k].n++; });
    var runs = [];
    Object.keys(cnt).map(Number).sort(function (a, b) { return a - b; }).forEach(function (y) {
      var best = null; for (var k in cnt[y]) if (!best || cnt[y][k].n > best.n) best = cnt[y][k];
      var last = runs[runs.length - 1];
      if (last && key(last.name) === key(best.name)) last.b = y; else runs.push({ a: y, b: y, name: best.name });
    });

    // education label rows
    var rows = [];
    dated.sort(function (a, b) { return a.year - b.year; }).forEach(function (d) {
      d.lab = DEG[d.level] + (d.inst ? " · " + cut(d.inst, 24 * CW) : "");
      var w = d.lab.length * CW, x = X(+d.year);
      d.cx = Math.max(L + w / 2, Math.min(Rt - w / 2, x)); d.x = x;
      var r = 0; while (r < 3 && rows[r] && rows[r].some(function (s) { return Math.abs(s[0] - d.cx) < (s[1] + w) / 2 + 8; })) r++;
      r = Math.min(r, 2); (rows[r] = rows[r] || []).push([d.cx, w]); d.row = r;
    });
    var eduH = rows.length ? rows.length * 16 + 6 : 0, laneTop = eduH + 18, axisY = laneTop + maxRows * STEP + 6;
    var placesTop = axisY + 24, H0 = runs.length ? placesTop + 40 : axisY + 22;

    // summary
    var N = papers.length, pmin = Math.min.apply(null, papers.map(function (p) { return +p.year; })), pmax = Math.max.apply(null, papers.map(function (p) { return +p.year; }));
    var nounAr = N === 1 ? "ورقة واحدة" : N === 2 ? "ورقتان" : N <= 10 ? N + " أوراق" : N + " ورقة";
    var sum = t(nounAr, N + (N === 1 ? " paper" : " papers")) + t("، ", ", ") + (pmin === pmax ? pmin : pmin + "–" + pmax);
    if (runs.length) sum += t("؛ نُشر من ", "; published from ") + runs.slice(0, 4).map(function (r) { return r.name; }).join(t(" ثم ", ", then "));
    if (dated.length) sum += t("؛ ", "; ") + dated.map(function (d) { return DEG[d.level] + " " + d.year + (d.inst ? " " + d.inst : ""); }).join(t("، ", ", "));

    var wrap = H("div", "position:relative", el);
    wrap.dir = ar ? "rtl" : "ltr"; wrap.lang = ar ? "ar" : "en";
    var svg = S("svg", { viewBox: "0 0 " + W + " " + H0, role: "group", "aria-label": sum, direction: ar ? "rtl" : "ltr", style: "display:block;width:100%;height:auto;overflow:visible;font-family:inherit" }, wrap);
    var startX = ar ? Rt : L;

    // grid + axis + year labels
    var every = Math.max(1, Math.ceil(34 / bw));
    for (var yy = lo; yy <= hi; yy++) {
      if ((yy - lo) % every) continue;
      S("line", { x1: X(yy), x2: X(yy), y1: laneTop - 2, y2: axisY, stroke: RULE, "stroke-width": 1, opacity: 0.6 }, svg);
      T(svg, X(yy), axisY + 15, yy, { "text-anchor": "middle" });
    }
    S("line", { x1: L, x2: Rt, y1: axisY, y2: axisY, stroke: RULE, "stroke-width": 1 }, svg);
    T(svg, startX, laneTop - 6, t("الأوراق", "Papers"), { "text-anchor": "start" });

    // education markers
    dated.forEach(function (d) {
      var by_ = 4 + 12 + d.row * 16;
      S("line", { x1: d.x, x2: d.x, y1: by_ + 4, y2: axisY, stroke: RULE, "stroke-width": 1 }, svg);
      S("line", { x1: d.x, x2: d.x, y1: axisY - 4, y2: axisY + 4, stroke: MUTE, "stroke-width": 2 }, svg);
      var tx = T(svg, d.cx, by_, d.lab, { "text-anchor": "middle", fill: INK });
      var tt = S("title", {}, tx); tt.textContent = DEG[d.level] + (d.inst ? " · " + d.inst : "") + " · " + d.year;
    });

    // tooltip
    var tip = H("div", "position:absolute;z-index:5;pointer-events:none;visibility:hidden;max-width:250px;padding:6px 8px;border-radius:6px;background:" + SURF + ";border:1px solid " + RULE + ";box-shadow:0 2px 8px rgba(31,42,36,.14);color:" + INK + ";font-size:12px;line-height:1.35", wrap);
    var cur = null, touch = false;
    function show(a, p) {
      cur = a; tip.textContent = "";
      H("strong", "display:block;font-weight:600", tip).textContent = p.title || t("بدون عنوان", "Untitled");
      H("div", "color:" + MUTE, tip).textContent = [p.venue, p.year].filter(Boolean).join(" · ");
      if (p.field) { var f = H("div", "color:" + MUTE, tip); H("span", "display:inline-block;width:10px;height:2px;margin-inline-end:5px;vertical-align:middle;background:" + (p.color || MUTE), f); f.appendChild(document.createTextNode(p.field)); }
      tip.style.visibility = "hidden"; tip.style.left = "0px"; tip.style.top = "0px";
      var r = a.getBoundingClientRect(), wr = wrap.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
      var left = Math.max(0, Math.min(wr.width - tw, r.left + r.width / 2 - wr.left - tw / 2)), top = r.top - wr.top - th - 6;
      if (top < 0) top = r.bottom - wr.top + 6;
      tip.style.left = left + "px"; tip.style.top = top + "px"; tip.style.visibility = "visible";
    }
    function hide() { cur = null; tip.style.visibility = "hidden"; }

    // dots
    Object.keys(by).forEach(function (y) {
      by[y].forEach(function (p, i) {
        var c = i % cols, r = Math.floor(i / cols);
        var cx = X(+y) + (c - (cols - 1) / 2) * STEP * (ar ? -1 : 1), cy = axisY - 4 - R - r * STEP;
        var a = S("a", { "aria-label": (p.title || "") + ", " + (p.venue ? p.venue + ", " : "") + p.year }, svg);
        if (p.url) { a.setAttribute("href", p.url); a.setAttribute("target", "_blank"); a.setAttribute("rel", "noopener"); } else a.setAttribute("tabindex", "0");
        S("circle", { cx: cx, cy: cy, r: STEP / 2 + 1, fill: "transparent" }, a);
        var dot = S("circle", { cx: cx, cy: cy, r: R, fill: p.color || MUTE, stroke: SURF, "stroke-width": 2 }, a);
        a.style.outline = "none";
        a.addEventListener("pointerdown", function (e) { touch = e.pointerType === "touch"; });
        a.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") show(a, p); });
        a.addEventListener("pointerleave", hide);
        a.addEventListener("focus", function () { dot.setAttribute("stroke", INK); show(a, p); });
        a.addEventListener("blur", function () { dot.setAttribute("stroke", SURF); hide(); });
        a.addEventListener("keydown", function (e) { if (e.key === "Escape") hide(); });
        a.addEventListener("click", function (e) { if (touch && cur !== a) { e.preventDefault(); show(a, p); } });
      });
    });

    // published-from lane
    if (runs.length) {
      T(svg, startX, placesTop + 11, t("نُشر من", "Published from"), { "text-anchor": "start" });
      runs.forEach(function (r, i) {
        var xa = X(r.a), xb = X(r.b), x1 = Math.min(xa, xb) - bw / 2 + 1, w = Math.abs(xb - xa) + bw - 2;
        var g = S("g", {}, svg), tt = S("title", {}, g);
        tt.textContent = r.name + " · " + (r.a === r.b ? r.a : r.a + "–" + r.b);
        S("rect", { x: x1, y: placesTop + 32, width: w, height: 4, rx: 2, fill: i % 2 ? "#b5bdb5" : "#7d8a82" }, g);
        var lab = cut(r.name, w - 2);
        if (lab) T(g, ar ? x1 + w : x1, placesTop + 28, lab, { "text-anchor": "start", fill: INK });
      });
    }

    // undated degrees
    if (undated.length) H("div", "font-size:12px;color:" + MUTE + ";margin-top:4px", wrap).textContent =
      t("بدون سنة: ", "No year given: ") + undated.map(function (d) { return DEG[d.level] + (d.inst ? " · " + d.inst : ""); }).join(t("، ", ", "));

    // visually hidden list of papers by year
    var sr = H("div", "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap", wrap);
    H("p", "", sr).textContent = t("الأوراق حسب السنة", "Papers by year");
    var ul = H("ul", "", sr);
    papers.slice().sort(function (a, b) { return a.year - b.year; }).forEach(function (p) {
      H("li", "", ul).textContent = p.year + ": " + (p.title || "") + (p.venue ? " (" + p.venue + ")" : "");
    });
    return W;
  }

  window.AtlasViz = window.AtlasViz || {};
  window.AtlasViz.timeline = function (el, data) {
    if (!el) return;
    if (el.__tlRO) { el.__tlRO.disconnect(); el.__tlRO = null; }
    var w = draw(el, data || {});
    if (!w || typeof ResizeObserver === "undefined") return;
    var ro = el.__tlRO = new ResizeObserver(function () {
      var nw = clampW(el.clientWidth);
      if (el.clientWidth && Math.abs(nw - w) > 8) w = draw(el, data) || w;
    });
    ro.observe(el);
  };
})();
