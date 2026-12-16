/* =====================================================================
   architecture: the project map, read from your .cs files.
   Classes grouped by role, every connection, and the DATA that goes
   from one class to the other (constructors, calls, GameSettings).
   ===================================================================== */
const AM = { model: null, sel: null, cat: null, flow: "data", kinds: { inherits: true, holds: true, creates: true, calls: true, uses: false }, stamp: null };
const AV = { W: 900, H: 990 };
const CLUSTERS = {
  start:   { x: 20,  y: 20,  w: 250, h: 104 },
  core:    { x: 290, y: 20,  w: 380, h: 104 },
  data:    { x: 20,  y: 144, w: 320, h: 120 },
  input:   { x: 360, y: 144, w: 310, h: 120 },
  screens: { x: 20,  y: 284, w: 650, h: 190 },
  objects: { x: 20,  y: 494, w: 650, h: 250 },
  visual:  { x: 20,  y: 764, w: 250, h: 206 },
  world:   { x: 290, y: 764, w: 380, h: 206 },
  mono:    { x: 700, y: 20,  w: 180, h: 950 }
};
const NW = 180, NH = 46, MW = 150, MH = 30;
const KIND_TXT = { inherits: "inherits (is a)", holds: "contains (has a)", creates: "creates (new)", calls: "calls methods", uses: "reads / writes (static)" };
const NOISE = new Set(["Vector2", "Rectangle", "Point", "Color", "Keys", "SpriteEffects", "SamplerState", "MathHelper", "GameTime"]);
const shortTxt = (s, n) => (s = String(s || "")).length > n ? s.slice(0, n - 1) + "…" : s;

function archFiles() { const o = {}; (S.state ? S.state.files : []).forEach(f => o[f.path] = f.content.replace(/\r/g, "")); return o; }
function catOf(c) {
  const A = window.ARCH.classes;
  if (A[c.name]) return A[c.name].cat;
  if (/^Screens\//.test(c.file) || c.base === "Screen") return "screens";
  if (/^Sprites\//.test(c.file)) return "visual";
  if (/^GameObjects\//.test(c.file) || c.base) return "objects";
  return "world";
}
function archLayout(M) {
  const pos = {}, byCat = {};
  M.classes.forEach(c => { const k = catOf(c); (byCat[k] = byCat[k] || []).push(c); });
  Object.entries(byCat).forEach(([k, list]) => {
    const R = CLUSTERS[k]; if (!R) return;
    const names = new Set(list.map(c => c.name));
    const depth = c => { let d = 0, t = c; while (t.base && names.has(t.base)) { d++; t = M.classes.get(t.base); } return d; };
    const perRow = Math.max(1, Math.floor((R.w - 20) / 130));
    const rows = [];
    const byDepth = {}; list.forEach(c => (byDepth[depth(c)] = byDepth[depth(c)] || []).push(c));
    Object.keys(byDepth).sort().forEach(d => { const cs = byDepth[d].sort((a, b) => a.name.localeCompare(b.name)); for (let i = 0; i < cs.length; i += perRow) rows.push(cs.slice(i, i + perRow)); });
    const nr = rows.length;
    rows.forEach((cs, r) => {
      const w = Math.min(NW, (R.w - 20) / cs.length - 10);
      cs.forEach((c, i) => {
        const x = R.x + (R.w / cs.length) * (i + .5) - w / 2;
        const y = nr === 1 ? R.y + R.h / 2 - NH / 2 + 12 : R.y + 44 + r * ((R.h - 54 - NH) / Math.max(1, nr - 1));
        pos[c.name] = { x, y, w, h: NH };
      });
    });
  });
  const used = [...new Set(M.edges.filter(e => !M.classes.has(e.b) && !NOISE.has(e.b)).map(e => e.b))];
  const R = CLUSTERS.mono;
  used.forEach((n, i) => { pos[n] = { x: R.x + (R.w - MW) / 2, y: R.y + 50 + i * Math.min(70, (R.h - 70) / Math.max(used.length, 1)), w: MW, h: MH, mono: true }; });
  return pos;
}

function renderArch() {
  const host = $("#arch");
  const files = archFiles();
  if (!Object.keys(files).length) { host.innerHTML = `<p class="lead">The dashboard is loading the code…</p>`; return; }
  const stamp = Object.values(files).join("").length + ":" + Object.keys(files).length;
  if (!AM.model || AM.stamp !== stamp) { AM.model = ArchModel.build(files); AM.stamp = stamp; }
  host.innerHTML = `<h2>architecture</h2><p class="lead">The project map, read live from your .cs files. Pick a view at the top; click a class or a zone title.</p>
    <div class="am">
    <div class="am-top">
      <div class="am-tabs">${Object.entries(ARCH.flows).map(([k, f]) => `<button class="am-tab ${AM.flow === k ? "on" : ""}" data-flow="${k}">${f.title}</button>`).join("")}</div>
      ${AM.flow === "all" ? `<div class="am-kinds">${Object.entries(KIND_TXT).map(([k, t]) => `<label class="am-k k-${k}"><input type="checkbox" data-kind="${k}" ${AM.kinds[k] ? "checked" : ""}><i></i>${t}</label>`).join("")}</div>` : ""}
    </div>
    <div class="am-body">
      <div class="am-svgwrap"><svg id="amSvg" viewBox="0 0 ${AV.W} ${AV.H}"></svg></div>
      <aside class="am-panel" id="amPanel"></aside>
    </div></div>`;
  $$("[data-flow]", host).forEach(b => b.onclick = () => { AM.flow = b.dataset.flow; AM.sel = null; AM.cat = null; renderArch(); });
  $$("[data-kind]", host).forEach(b => b.onchange = () => { AM.kinds[b.dataset.kind] = b.checked; archDraw(); });
  archDraw();
}

/* ------------------------------------------------------------ who sends what */
function paramsOf(M, typeName, method, argCount) {
  if (!M.classes.has(typeName)) return [];
  let mem = null;
  if (method === null) mem = M.classes.get(typeName).members.filter(x => x.kind === "ctor").find(x => ArchModel.splitArgs(x.params).length === argCount) || M.classes.get(typeName).members.find(x => x.kind === "ctor");
  else { const f = ArchModel.findMember(M, typeName, method); mem = f && f.mem; }
  return mem ? ArchModel.splitArgs(mem.params || "").map(p => p.replace(/\s*=.*$/, "").trim()) : [];
}
function dataSends() {
  if (AM.sendsFor === AM.model) return AM.sends;
  AM.sendsFor = AM.model;
  return AM.sends = computeSends();
}
function computeSends() {
  const M = AM.model;
  return M.sends.filter(s => {
    if (s.kind === "calls") return s.args && s.args.trim();
    if (s.kind === "creates") return true;
    if (s.kind === "writes") return true;
    if (s.kind === "reads") return !s.isConst;
    return false;
  }).map(s => {
    const args = ArchModel.splitArgs(s.args || "");
    const params = s.kind === "creates" ? paramsOf(M, s.b, null, args.length) : s.kind === "calls" ? paramsOf(M, s.recvType || s.b, s.method, args.length) : [];
    const pairs = args.map((a, i) => ({ arg: a, param: params[i] || "" }));
    const names = pairs.map(p => p.param ? p.param.split(/\s+/).pop() : shortTxt(p.arg, 14));
    return Object.assign({}, s, { pairs, names });
  }).filter((d, i, all) => all.findIndex(x => x.a === d.a && x.b === d.b && x.kind === d.kind && x.via === d.via && (x.args || x.member) === (d.args || d.member)) === i);
}
function sendSentence(d) {
  const cls = n => AM.model.classes.has(n) ? `<button class="am-link" data-goto="${esc(n)}">${esc(n)}</button>` : `<span class="am-ext">${esc(n)}</span>`;
  const list = d.pairs.length ? `<ul class="am-pairs">${d.pairs.map(p => `<li><code>${esc(shortTxt(p.arg, 60))}</code> → <code>${esc(p.param || "?")}</code></li>`).join("")}</ul>` : "";
  let head;
  if (d.kind === "creates") head = `${cls(d.a)} makes a new ${cls(d.b)}${d.pairs.length ? " and gives it:" : " (it needs nothing)."}`;
  else if (d.kind === "calls") head = `${cls(d.a)} calls <code>${esc(d.label)}</code> on ${cls(d.b)} and passes:`;
  else if (d.kind === "writes") head = `${cls(d.a)} puts <code>${esc(d.member)}</code> <span class="am-in">${esc(d.type)}</span> into ${cls(d.b)}.`;
  else head = `${cls(d.b)} reads <code>${esc(d.owner)}.${esc(d.member)}</code> <span class="am-in">${esc(d.type)}</span>.`;
  return `<div class="am-send k-${d.kind}"><div>${head}</div>${list}<div class="am-where">in <b>${esc(d.via)}</b> · <button class="am-code" data-file="${esc(d.file)}" data-line="${d.line}">${esc(d.file)}:${d.line}</button></div></div>`;
}

/* ------------------------------------------------------------ flows -> what lights up on the map */
function flowData() {
  const M = AM.model, f = AM.flow;
  if (f === "update") return treeFlow([ArchModel.callTree(M, "Game1", "Update")]);
  if (f === "draw") return treeFlow([ArchModel.callTree(M, "Game1", "Draw")]);
  if (f === "boot") return treeFlow([ArchModel.callTree(M, "Program", "Main"), ArchModel.callTree(M, "Game1", "Game1"), ArchModel.callTree(M, "Game1", "Initialize"), ArchModel.callTree(M, "Game1", "LoadContent")].filter(Boolean), true);
  if (f === "screens") {
    const set = new Set(), edges = [];
    screenFlow().forEach(s => { set.add(s.from); set.add(s.to); edges.push({ a: s.from, b: s.to, n: s.key || (s.from === "PlayScreen" ? "game ends" : "start"), state: true }); });
    return { classes: set, edges };
  }
  if (f === "data") {
    const set = new Set(), edges = [], seen = {};
    dataSends().filter(d => !AM.sel || d.a === AM.sel || d.b === AM.sel).forEach(d => {
      if (d.a === d.b) return;
      set.add(d.a); set.add(d.b);
      const k = d.a + ">" + d.b;
      if (!seen[k]) { seen[k] = { a: d.a, b: d.b, names: [], kind: d.kind }; edges.push(seen[k]); }
      const add = d.kind === "writes" || d.kind === "reads" ? [d.member] : d.names;
      add.forEach(n => { if (n && !seen[k].names.includes(n)) seen[k].names.push(n); });
    });
    // labels only when one class is selected: with everything on, they would cover the map
    edges.forEach(e => e.n = AM.sel ? shortTxt(e.names.join(", ") || "()", 26) : "");
    return { classes: set, edges, data: true };
  }
  return null;
}
function screenFlow() { return AM.model.screenFlow.filter(s => AM.model.classes.has(s.to) && s.to !== s.from); }
function treeFlow(trees, boot) {
  const classes = new Set(), edges = [], seen = new Set();
  let n = 0;
  if (boot) classes.add("Program");
  const walk = node => {
    if (!node) return; classes.add(node.type);
    node.children.forEach(ch => ch.branches.forEach(b => {
      const t = b.type;
      if (b.ext && (NOISE.has(t) || !/^[A-Z]/.test(t))) return;
      classes.add(t);
      const k = node.type + ">" + t;
      if (node.type !== t && !seen.has(k)) { seen.add(k); edges.push({ a: node.type, b: t, n: ++n, poly: ch.poly }); }
      if (!b.ext) walk(b);
    }));
  };
  trees.forEach(walk);
  if (boot && !seen.has("Program>Game1")) edges.unshift({ a: "Program", b: "Game1", n: 0 });
  return { classes, edges, trees };
}

/* ------------------------------------------------------------ drawing */
function archDraw() {
  const svg = $("#amSvg"); if (!svg) return;
  const M = AM.model, pos = archLayout(M), FL = flowData(), A = window.ARCH;
  const ns = "http://www.w3.org/2000/svg";
  const el = (t, a, p = svg) => { const e = document.createElementNS(ns, t); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  svg.innerHTML = `<defs>
    <marker id="amInh" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="14" markerHeight="14" markerUnits="userSpaceOnUse" orient="auto"><polygon points="0,0 12,6 0,12" class="mk-inh"/></marker>
    <marker id="amHas" viewBox="0 0 16 10" refX="1" refY="5" markerWidth="14" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><polygon points="0,5 8,0 16,5 8,10" class="mk-has"/></marker>
    <marker id="amArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="mk-arr"/></marker>
    <marker id="amArrG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="mk-gold"/></marker>
  </defs>`;
  Object.entries(CLUSTERS).forEach(([k, R]) => {
    const C = A.categories[k];
    const g = el("g", { class: "am-cl" + (AM.cat === k ? " on" : ""), "data-cat": k });
    el("rect", { x: R.x, y: R.y, width: R.w, height: R.h, rx: 10 }, g);
    el("text", { x: R.x + 12, y: R.y + 20, class: "am-clt" }, g).textContent = C.n + " · " + C.title.toUpperCase();
    el("text", { x: R.x + 12, y: R.y + 34, class: "am-cls" }, g).textContent = C.short;
  });
  const nodeOn = n => !FL || FL.classes.has(n);
  const related = new Set();
  if (AM.sel) { related.add(AM.sel); M.edges.forEach(e => { if (e.a === AM.sel) related.add(e.b); if (e.b === AM.sel) related.add(e.a); }); if (FL) FL.classes.forEach(c => related.add(c)); }
  const center = p => ({ x: p.x + p.w / 2, y: p.y + p.h / 2 });
  const border = (p, tx, ty) => {
    const c = center(p), dx = tx - c.x, dy = ty - c.y; if (!dx && !dy) return c;
    const s = Math.min((p.w / 2) / Math.abs(dx || 1e-9), (p.h / 2) / Math.abs(dy || 1e-9));
    return { x: c.x + dx * s, y: c.y + dy * s };
  };
  const pathFor = (a, b, off, arc) => {
    const ca = center(a), cb = center(b);
    if (arc) {
      const down = cb.x >= ca.x, y1 = down ? a.y + a.h : a.y, y2 = down ? b.y + b.h : b.y;
      const x1 = ca.x + (down ? 20 : -20), x2 = cb.x + (down ? -20 : 20), h = 34 + Math.abs(x2 - x1) * .18, cy = down ? Math.max(y1, y2) + h : Math.min(y1, y2) - h;
      return { d: `M${x1},${y1} C${x1},${cy} ${x2},${cy} ${x2},${y2}`, mx: (x1 + x2) / 2, my: cy + (down ? -h * .25 : h * .25) };
    }
    const p1 = border(a, cb.x, cb.y), p2 = border(b, ca.x, ca.y);
    const dx = p2.x - p1.x, dy = p2.y - p1.y, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len, bend = 18 + off * 16;
    const mx = (p1.x + p2.x) / 2 + nx * bend, my = (p1.y + p2.y) / 2 + ny * bend;
    return { d: `M${p1.x},${p1.y} Q${mx},${my} ${p2.x},${p2.y}`, mx: (p1.x + 2 * mx + p2.x) / 4, my: (p1.y + 2 * my + p2.y) / 4 };
  };
  const gE = el("g", { class: "am-edges" + (FL ? " dim" : "") });
  const pairCount = {};
  // in the flow views only the flow is drawn: half the lines, a lot less to paint
  if (!FL) M.edges.forEach(e => {
    if (!AM.kinds[e.kind] || !pos[e.a] || !pos[e.b] || NOISE.has(e.b)) return;
    const key = [e.a, e.b].sort().join("|"); const off = pairCount[key] = (pairCount[key] || 0) + 1;
    const { d } = pathFor(pos[e.a], pos[e.b], off - 1);
    const hot = AM.sel && (e.a === AM.sel || e.b === AM.sel);
    el("path", { d, "data-a": e.a, "data-b": e.b, class: `am-e k-${e.kind}${hot ? " hot" : ""}${AM.sel && !hot ? " off" : ""}`,
      "marker-end": e.kind === "inherits" ? "url(#amInh)" : e.kind === "holds" ? "" : "url(#amArr)", "marker-start": e.kind === "holds" ? "url(#amHas)" : "" }, gE);
  });
  if (FL) {
    const gF = el("g", { class: "am-flow" }), badges = el("g", {});
    const pc = {};
    FL.edges.forEach(e => {
      if (!pos[e.a] || !pos[e.b]) return;
      const key = [e.a, e.b].sort().join("|"); const off = pc[key] = (pc[key] || 0) + 1;
      const arc = e.state && AM.model.classes.get(e.a) && AM.model.classes.get(e.a).base === "Screen";
      const { d, mx, my } = pathFor(pos[e.a], pos[e.b], e.state ? 1.2 : off - 1 + (FL.data ? .6 : 0), arc);
      el("path", { d, class: "am-fe" + (e.state ? " st" : "") + (FL.data ? " k-" + e.kind : ""), "marker-end": "url(#amArrG)" }, gF);
      const lab = String(e.n);
      if (!lab) { el("title", {}, gF.lastChild).textContent = `${e.a} → ${e.b}${e.names ? ": " + e.names.join(", ") : ""}`; return; }
      const w = Math.max(18, lab.length * 6.4 + 12);
      const g = el("g", {}, badges);
      el("rect", { x: mx - w / 2, y: my - 9, width: w, height: 18, rx: 9, class: "am-badge" }, g);
      el("text", { x: mx, y: my + 4, class: "am-badget" }, g).textContent = lab;
      el("title", {}, g).textContent = `${e.a} → ${e.b}${e.names ? ": " + e.names.join(", ") : ""}`;
    });
  }
  Object.entries(pos).forEach(([name, p]) => {
    const c = M.classes.get(name), on = nodeOn(name);
    const cls = ["am-n", p.mono ? "mono" : "", c && c.isAbstract ? "abs" : "", AM.sel === name ? "sel" : "", AM.sel && !related.has(name) ? "off" : "", !on ? "faded" : ""].join(" ");
    const g = el("g", { class: cls, "data-node": name });
    el("rect", { x: p.x, y: p.y, width: p.w, height: p.h, rx: 7 }, g);
    if (!p.mono) el("rect", { x: p.x, y: p.y + 8, width: 3, height: p.h - 16, class: "am-stripe" }, g);
    el("text", { x: p.x + (p.mono ? p.w / 2 : 12), y: p.y + (p.mono ? 19 : 20), class: "am-nt" + (p.mono ? " mid" : "") }, g).textContent = shortTxt(name, Math.floor(p.w / 7.6));
    if (!p.mono) {
      const tags = [c.isStatic && "static", c.isAbstract && "abstract", c.isPartial && "partial", c.base && (": " + c.base)].filter(Boolean).join(" · ");
      const role = (A.classes[name] || {}).role || "";
      el("text", { x: p.x + 12, y: p.y + 36, class: "am-ns" }, g).textContent = shortTxt(tags || role, Math.floor(p.w / 6.2));
      el("title", {}, g).textContent = name + (role ? " — " + role : "");
    }
  });
  $$("[data-node]", svg).forEach(g => g.addEventListener("click", ev => {
    ev.stopPropagation(); AM.sel = AM.sel === g.dataset.node ? null : g.dataset.node; AM.cat = null;
    if (AM.flow === "all") archSelect(); else archDraw();
  }));
  $$("[data-cat]", svg).forEach(g => g.addEventListener("click", () => { AM.cat = g.dataset.cat; AM.sel = null; archDraw(); }));
  archPanelLater(FL);
}
// the panel is built one frame later, so the map answers the click at once
function archPanelLater(FL) { cancelAnimationFrame(AM.panelRaf); AM.panelRaf = requestAnimationFrame(() => archPanel(FL)); }
// selecting a class in "All connections": only change classes, don't draw the map again
function archSelect() {
  const M = AM.model, svg = $("#amSvg"); if (!svg) return;
  const related = new Set();
  if (AM.sel) { related.add(AM.sel); M.edges.forEach(e => { if (e.a === AM.sel) related.add(e.b); if (e.b === AM.sel) related.add(e.a); }); }
  $$("[data-node]", svg).forEach(g => { g.classList.toggle("sel", g.dataset.node === AM.sel); g.classList.toggle("off", !!AM.sel && !related.has(g.dataset.node)); });
  $$("path.am-e", svg).forEach(p => { const hot = !!AM.sel && (p.dataset.a === AM.sel || p.dataset.b === AM.sel); p.classList.toggle("hot", hot); p.classList.toggle("off", !!AM.sel && !hot); });
  $$(".am-cl", svg).forEach(g => g.classList.remove("on"));
  archPanelLater(null);
}

/* ------------------------------------------------------------ the panel on the right */
function memberRow(m) {
  const badges = [m.isStatic && "static", m.abstract && "abstract", m.virtual && "virtual", m.override && "override"].filter(Boolean).map(b => `<span class="am-b">${b}</span>`).join("");
  if (m.kind === "prop") return `<tr><td><span class="am-mk p">prop</span></td><td><code>${esc(m.type)} ${esc(m.name)}</code> ${badges}</td><td class="am-acc">{ ${esc(m.acc || "get")}${m.setMod ? " · " + m.setMod + " set" : ""} }</td></tr>`;
  if (m.kind === "field") return `<tr><td><span class="am-mk f">field</span></td><td><code>${esc(m.type)} ${esc(m.name)}</code> ${badges}</td><td class="am-acc">${m.mods.includes("private") ? "private" : m.mods.includes("protected") ? "protected" : "public"}</td></tr>`;
  if (m.kind === "const") return `<tr><td><span class="am-mk c">const</span></td><td><code>${esc(m.name)} = ${esc(m.init)}</code></td><td></td></tr>`;
  if (m.kind === "ctor") return `<tr><td><span class="am-mk k">ctor</span></td><td><code>${esc(m.name)}(${esc(shortTxt(m.params, 60))})</code>${m.chain ? ` <span class="am-b">: ${m.chain}(…)</span>` : ""}</td><td></td></tr>`;
  return `<tr><td><span class="am-mk m">method</span></td><td><code>${esc(m.type)} ${esc(m.name)}(${esc(shortTxt(m.params, 50))})</code> ${badges}</td><td></td></tr>`;
}
const linkCls = n => AM.model.classes.has(n) ? `<button class="am-link" data-goto="${esc(n)}">${esc(n)}</button>` : `<span class="am-ext">${esc(n)}</span>`;
function archPanel(FL) {
  const P = $("#amPanel"), M = AM.model, A = window.ARCH;
  let h = "";
  if (AM.sel) {
    const name = AM.sel, c = M.classes.get(name), info = A.classes[name] || {};
    if (!c) {
      h = `<div class="eyebrow">MonoGame</div><h3 class="am-h">${esc(name)}</h3><p class="am-p">${esc(A.mono[name] || "A class of the MonoGame library.")}</p>
        <div class="cap" style="margin-top:14px">used by</div><div class="am-chips">${[...new Set(M.edges.filter(e => e.b === name).map(e => e.a))].map(linkCls).join("")}</div>`;
    } else {
      const out = k => M.edges.filter(e => e.a === name && e.kind === k), inc = M.edges.filter(e => e.b === name && e.kind !== "inherits");
      const cat = A.categories[catOf(c)];
      const sends = dataSends();
      const gets = sends.filter(d => d.b === name && d.a !== name), gives = sends.filter(d => d.a === name && d.b !== name);
      h = `<div class="eyebrow">${cat.n} · ${esc(cat.title)}</div>
        <h3 class="am-h">${esc(name)} <span class="am-tags">${[c.isStatic && "static", c.isAbstract && "abstract", c.isPartial && "partial"].filter(Boolean).join(" ")}</span></h3>
        <div class="am-role">${esc(info.role || "")}</div>
        <div class="am-files">${c.files.map(f => `<button class="am-file" data-file="${esc(f)}">${esc(f)} →</button>`).join("")}</div>
        ${info.text ? `<div class="am-p">${md(info.text)}</div>` : ""}
        ${info.basic ? `<div class="trick basic" style="--c:#fff9d6"><b>In plain words</b><p>${md(info.basic)}</p></div>` : ""}
        <div class="am-rel">
          ${c.base ? `<div><span class="cap">inherits from</span>${linkCls(c.base)}</div>` : ""}
          ${c.children.length ? `<div><span class="cap">inherited by</span>${c.children.map(linkCls).join("")}</div>` : ""}
          ${out("holds").filter(e => !NOISE.has(e.b)).length ? `<div><span class="cap">contains (has a)</span>${out("holds").filter(e => !NOISE.has(e.b)).map(e => `<span class="am-has">${e.labels.map(l => `<code>${esc(l)}</code>`).join(" ")} → ${linkCls(e.b)}</span>`).join("")}</div>` : ""}
          ${inc.length ? `<div><span class="cap">used by</span>${[...new Set(inc.map(e => e.a))].map(linkCls).join("")}</div>` : ""}
        </div>
        ${gets.length ? `<div class="cap am-sec">data it gets (${gets.length})</div>${gets.map(sendSentence).join("")}` : ""}
        ${gives.length ? `<div class="cap am-sec">data it sends (${gives.length})</div>${gives.map(sendSentence).join("")}` : ""}
        <div class="cap am-sec">what it has inside</div>
        <table class="am-mem">${["prop", "field", "const", "ctor", "method"].map(g => c.members.filter(m => m.kind === g).map(memberRow).join("")).join("")}</table>`;
    }
  } else if (AM.cat) {
    const C = A.categories[AM.cat];
    h = `<div class="eyebrow">zone ${C.n}</div><h3 class="am-h">${esc(C.title)}</h3><div class="am-p">${md(C.text)}</div>
      <div class="am-chips">${[...M.classes.values()].filter(c => catOf(c) === AM.cat).map(c => linkCls(c.name)).join("")}</div>`;
  } else {
    const F = A.flows[AM.flow];
    h = `<div class="eyebrow">${esc(F.title)}</div><div class="am-p">${md(F.text)}</div>`;
    if (AM.flow === "data") {
      h += `<p class="am-hint">Click a class on the map to see the names of the data on its arrows.</p>`;
      const sends = dataSends();
      const order = ["Program", "Game1", "StartScreen", "PlayScreen", "GameOverScreen"];
      const groups = [...new Set(sends.map(d => d.a))].sort((a, b) => ((order.indexOf(a) + 1) || 99) - ((order.indexOf(b) + 1) || 99) || a.localeCompare(b));
      h += `<div class="am-legend"><div><i class="lg k-creates"></i>constructor data (new)</div><div><i class="lg k-calls"></i>method arguments</div><div><i class="lg k-writes"></i>written to a static class</div><div><i class="lg k-reads"></i>read from a static class</div></div>`;
      h += groups.map(g => `<details class="am-group" ${["Game1", "PlayScreen", "StartScreen"].includes(g) ? "open" : ""}><summary><b>${esc(g)}</b> sends ${sends.filter(d => d.a === g).length}×</summary>${sends.filter(d => d.a === g).map(sendSentence).join("")}</details>`).join("");
    }
    if (FL && FL.trees) h += FL.trees.map((t, i) => (AM.flow === "boot" ? `<div class="am-bootstep"><b>${i + 1}</b> ${esc(t.type + "." + t.method)}${t.method === t.type ? " (the constructor)" : ""}${t.method === "Initialize" ? " · MonoGame calls it" : ""}</div>` + bootStatements(t) : "") + `<div class="am-tree">${treeHtml(t, 0)}</div>`).join("");
    if (AM.flow === "draw") h += drawSummary();
    if (AM.flow === "screens") h += screensHtml();
    if (AM.flow === "all") h += `<div class="am-legend">${Object.entries(KIND_TXT).map(([k, t]) => `<div><svg width="44" height="12"><line x1="2" y1="6" x2="42" y2="6" class="am-e k-${k}"/></svg>${t}</div>`).join("")}</div>
      <p class="am-hint">Click a <b>class</b> for its details. Click a <b>zone title</b> for what the zone does.</p>`;
  }
  P.innerHTML = h;
  $$("[data-goto]", P).forEach(b => b.onclick = () => { AM.sel = b.dataset.goto; AM.cat = null; archDraw(); });
  $$("[data-file]", P).forEach(b => b.onclick = () => { S.file = b.dataset.file; S.line = +b.dataset.line || 1; openWin("code"); });
}
function bootStatements(t) {
  if (!t.mem || !t.mem.body) return "";
  const lines = t.mem.body.split("\n").map(l => l.trim()).filter(l => l && l !== "{" && l !== "}");
  return `<ol class="am-stmts">${lines.map(l => /^\/\//.test(l) ? `<li class="cm">${esc(l.replace(/^\/\/\s*/, ""))}</li>` : `<li><code>${highlight(l)}</code></li>`).join("")}</ol>`;
}
function treeHtml(node, depth) {
  if (!node) return "";
  const note = (ARCH.notes || {})[node.type + "." + node.method];
  let h = `<div class="am-tn${node.poly ? " poly" : ""}"><button class="am-link" data-goto="${esc(node.type)}">${esc(node.type)}</button>.<b>${esc(node.method)}</b>${note ? `<span class="am-note">${esc(note)}</span>` : ""}<button class="am-code" data-file="${esc(node.file)}" data-line="${node.line}" title="open the code">line ${node.line}</button></div>`;
  if (node.cut) return h + `<div class="am-cut">… (shown above already)</div>`;
  const groups = [];
  node.children.forEach(ch => { const key = ch.label + "|" + ch.branches.map(b => b.ext ? "x" + b.type + b.method : b.type + b.method).join(","); const g = groups[groups.length - 1]; if (g && g.key === key) g.n++; else groups.push({ key, ch, n: 1 }); });
  if (!groups.length) return h;
  h += `<ul class="am-tul">`;
  groups.forEach(({ ch, n }) => {
    const ext = ch.branches.every(b => b.ext);
    h += `<li class="${ext ? "ext" : ""}"><div class="am-call"><code>${esc(ch.label)}(${esc(shortTxt(ch.args, 46))})</code>${n > 1 ? `<span class="am-x">×${n}</span>` : ""}${ch.poly ? `<span class="am-poly">any of (polymorphism):</span>` : ""}${ext ? `<span class="am-extn">${esc(ch.branches[0].type)} · MonoGame${ch.branches[0].inherited ? " (inherited)" : ""}</span>` : ""}</div>`;
    if (!ext) {
      const inner = ch.branches.filter(b => !b.ext).map(b => treeHtml(b, depth + 1)).join("");
      h += depth >= 2 ? `<details><summary>open</summary>${inner}</details>` : inner;
    }
    h += "</li>";
  });
  return h + "</ul>";
}
function drawSummary() {
  const M = AM.model;
  const screens = [...M.classes.values()].filter(c => c.base === "Screen");
  const leaves = (node, via, out) => {
    if (!node) return;
    node.children.forEach(ch => {
      const lit = (ch.args.match(/"([^"]*)"/) || [])[1];
      ch.branches.forEach(b => {
        if (b.ext && b.method === "DrawString") out.push({ k: "text", txt: lit != null ? lit : (ArchModel.splitArgs(ch.args)[1] || via || "") });
        else if (b.ext && b.method === "Draw" && b.type === "SpriteBatch") out.push({ k: "sprite", txt: via || "sprite" });
        else if (!b.ext) leaves(b, lit != null ? lit : (ch.label.includes(".") ? ch.label.split(".").slice(0, -1).join(".") : via), out);
      });
    });
  };
  return `<div class="am-drawsum"><div class="cap">what each screen shows (from the code)</div>${screens.map(s => {
    const out = []; leaves(ArchModel.callTree(M, s.name, "Draw"), null, out);
    const uniq = []; out.forEach(o => { if (!uniq.some(u => u.k === o.k && u.txt === o.txt)) uniq.push(o); });
    return `<div class="am-scr">${linkCls(s.name)}<ul>${uniq.map(o => o.k === "text" ? `<li><span class="am-mk c">text</span> ${esc(o.txt)}</li>` : `<li><span class="am-mk m">sprite</span> <code>${esc(o.txt)}</code></li>`).join("") || `<li class="am-in">nothing drawn yet</li>`}</ul></div>`;
  }).join("")}</div>`;
}
function screensHtml() {
  const M = AM.model, sends = dataSends();
  return `<div class="am-trans">${screenFlow().map(s => {
    const made = sends.find(d => d.kind === "creates" && d.a === s.from && d.b === s.to);
    return `<div class="am-tr"><span>${linkCls(s.from)}</span><span class="am-key">${s.key ? esc(s.key) : s.from === "PlayScreen" ? "game ends" : "start"}</span><span>→ ${linkCls(s.to)}</span>
    <div class="am-trc"><code>${highlight(s.code)}</code><button class="am-code" data-file="${esc(s.file)}" data-line="${s.line}">${esc(s.file)}:${s.line}</button></div>
    ${made && made.pairs.length ? `<div class="am-in">it gets: ${made.pairs.map(p => `<code>${esc(p.arg)}</code> → <code>${esc(p.param)}</code>`).join(", ")}</div>` : ""}</div>`;
  }).join("")}</div>
    <div class="trick best" style="--c:#eafff0"><b>How a screen works</b><p>1. <code>ChangeScreen(new X(...))</code> makes it; the data it needs goes through the constructor. 2. <code>ChangeScreen</code> calls its <code>Initialize</code> and makes it <code>ActiveScreen</code>. 3. While it is active, <code>Game1</code> calls its <code>Update</code> and <code>Draw</code> every frame. 4. Going to another screen = a new object; nobody holds the old one, the garbage collector removes it.</p></div>`;
}
