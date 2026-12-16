/* =====================================================================
   build → an object → its C#: your own fields, properties (with get /
   set logic), methods (parameters, return, static, virtual / override),
   the constructor, every frame, the movement and an enemy's brain.
   Everything is written into the object's class file.
   ===================================================================== */
const ACCESS = [["private", "private (only this class)"], ["protected", "protected (+ its children)"], ["public", "public (every class)"]];
const RETURNS = [["void", "nothing (void)"], ["int", "int"], ["float", "float"], ["bool", "bool"], ["string", "string"]];

function clsData(cls) {
  const holder = cls === enemyBase() ? P().enemyBase : objOf(cls);
  if (!holder.cls) holder.cls = GEN.emptyCls();
  return holder.cls;
}
const csName = m => m.kind === "field" && m.access !== "public" ? "_" + m.name.charAt(0).toLowerCase() + m.name.slice(1) : m.name.charAt(0).toUpperCase() + m.name.slice(1);

// the "its C#" section on an object's page (and on the page of the enemy base class)
function classSection(cls) {
  const k = clsData(cls), o = objOf(cls);
  const row = (id, a, b, c) => `<li><button class="cm-row" data-code="${esc(cls)}:${esc(id)}"><span class="cm-k">${a}</span><span class="cm-n">${b}</span><span class="muted">${c || ""}</span></button></li>`;
  const scriptCount = s => s && s.script.length ? `${s.script.length} block${s.script.length > 1 ? "s" : ""}` : "empty";
  return `<h3>Its C#: your own code in <code>${esc(cls)}</code></h3>
    <p class="muted">Fields and properties are the data every ${esc(cls)} carries; methods are what it can do. Events (and other classes) can use the <b>public</b> ones.</p>
    <ul class="cm-list">
      ${k.members.map(m => row("m:" + m.id, m.kind, `${esc(csName(m))}${m.kind === "method" ? "(" + (m.params || []).map(pa => esc(pa.type + " " + pa.name)).join(", ") + ")" : ""}`, `${m.access}${m.isStatic ? " static" : ""}${m.mod && m.mod !== "none" ? " " + m.mod : ""} · ${m.kind === "method" ? (m.returns || "void") : (m.type || "int")}${m.kind === "property" ? (m.custom ? " · own get/set" : " · " + (m.setAccess === "none" ? "read only" : (m.setAccess || "public") + " set")) : ""}`)).join("")}
      ${row("ctor", "constructor", `${esc(cls)}(…)`, scriptCount(k.ctor) + " · runs once, when it is made")}
      ${row("update", "every frame", "Update", scriptCount(k.update) + " · the end of its Update")}
      ${o && o.movement === "blocks" ? row("move", "movement", "MoveGameObject", scriptCount(o.move) + " · how it moves") : ""}
      ${o && o.behaviour === "blocks" ? row("brain", "brain", "ChooseDirection", scriptCount(o.brain) + " · where it goes at a crossing") : ""}
    </ul>
    <div class="row"><button class="addact" data-addm="field">+ field</button><button class="addact" data-addm="property">+ property</button><button class="addact" data-addm="method">+ method</button></div>`;
}
function wireClassSection(el, cls) {
  $$("[data-code]", el).forEach(b => b.onclick = () => { ED.sel = "code:" + b.dataset.code; store.set("bsel", ED.sel); renderBuildMain(); });
  $$("[data-addm]", el).forEach(b => b.onclick = () => {
    const k = clsData(cls), kind = b.dataset.addm;
    const base = kind === "field" ? "count" : kind === "property" ? "Lives" : "DoSomething";
    let n = base, i = 2; while (k.members.some(m => m.name === n)) n = base + i++;
    const m = { id: GEN.newId(), kind, name: n, access: kind === "field" ? "private" : "public", type: "int" };
    if (kind === "field") m.value = 0;
    if (kind === "property") { m.value = 3; m.setAccess = "private"; m.custom = false; m.get = { id: GEN.newId(), script: [] }; m.set = { id: GEN.newId(), script: [] }; }
    if (kind === "method") { m.returns = "void"; m.params = []; m.mod = "none"; m.body = { id: GEN.newId(), script: [] }; }
    k.members.push(m);
    ED.sel = `code:${cls}:m:${m.id}`;
    changedProject();
  });
}

// movement / brain choices on an object's page
function movementHtml(o) {
  if (o.kind === "pickup") return "";
  const opts = o.kind === "player" ? [["grid", "Pac-Man style: cell by cell, turns at crossings"], ["free", "free: pixel by pixel while an arrow is held"], ["blocks", "my own blocks (MoveGameObject)"]]
    : [["grid", "cell by cell, the brain picks the way at every crossing"], ["blocks", "my own blocks (MoveGameObject)"]];
  return `<h3>Movement</h3><div class="choices small">${opts.map(([k, t]) => `<button class="choice" data-movem="${k}" aria-pressed="${(o.movement || "grid") === k}"><div class="txt"><b>${k}</b><span>${t}</span></div></button>`).join("")}</div>
    ${o.movement === "blocks" ? `<p><button class="btn small" data-code="${esc(o.name)}:move">Edit the movement blocks →</button></p>` : ""}`;
}
function wireMovement(el, o) {
  $$("[data-movem]", el).forEach(b => b.onclick = () => { o.movement = b.dataset.movem; if (o.movement === "blocks" && !o.move) o.move = { id: GEN.newId(), script: defaultMove(o) }; changedProject(); });
  if (o.kind === "enemy" && o.behaviour === "blocks" && !o.brain) { o.brain = { id: GEN.newId(), script: defaultBrain() }; }
}
function defaultMove(o) {
  const n = k => newBlock(k, { kind: "class", cls: o.name, owner: { script: [] }, gameTime: true });
  const m = n("moveBy"); m.dx.v = o.kind === "player" ? 0 : 40; return [m];
}
function defaultBrain() {
  const cx = { kind: "class", owner: { script: [] }, brain: true, returns: "Point" };
  const r = newBlock("return", cx); r.value = newBlock("dirTowards", cx);
  return [r];
}

/* ------------------------------------------------------------ the page of one piece of class code */
function editCode(el, cls, what, mid) {
  const k = clsData(cls), o = objOf(cls);
  const file = fileFor(`GameObjects/${cls}.cs`);
  const back = `<p><button class="linkbtn" data-back="${esc(cls)}">← ${esc(cls)}</button></p>`;
  let head = "", boxes = [], ranges = [];
  const rangeOf = h => file && methodRange(file.content, h);
  if (what === "m") {
    const m = k.members.find(x => x.id === mid);
    if (!m) { ED.sel = "objects:" + cls; return renderBuildMain(); }
    head = `<h2>${esc(cls)}.<input class="evname" id="cmName" value="${esc(m.name)}" style="width:260px"></h2>
      <p class="muted">${m.kind === "field" ? "A field: data that every " + esc(cls) + " object keeps for itself." : m.kind === "property" ? "A property: how other classes read (get) and write (set) a value, with rules if you want them." : "A method: something a " + esc(cls) + " can do. It can get values (parameters) and give one back (return)."}</p>
      <div class="cm-form">
        <label>access ${sel("cmAccess", m.access || "private", ACCESS)}</label>
        ${m.kind !== "method" ? `<label>type ${sel("cmType", m.type || "int", TYPE_OPTS)}</label>` : `<label>returns ${sel("cmRet", m.returns || "void", RETURNS)}</label>`}
        <label><input type="checkbox" id="cmStatic" ${m.isStatic ? "checked" : ""}> static <span class="muted">(one for the whole class)</span></label>
        ${m.kind !== "method" ? `<label>starts at ${m.type === "bool" ? sel("cmVal", String(m.value === true || m.value === "true"), [["false", "false"], ["true", "true"]]) : `<input id="cmVal" value="${esc(m.value ?? "")}" style="width:90px" ${m.type === "string" ? "" : 'type="number" step="any"'}>`}</label>` : ""}
        ${m.kind === "property" ? `<label>set ${sel("cmSet", m.setAccess || "public", [["public", "public set"], ["protected", "protected set"], ["private", "private set (only this class changes it)"], ["none", "no set (read only)"]])}</label>
          <label><input type="checkbox" id="cmCustom" ${m.custom ? "checked" : ""}> my own get / set logic <span class="muted">(rules, like “never below 0”)</span></label>` : ""}
        ${m.kind === "method" ? `<label>${sel("cmMod", m.mod || "none", [["none", "normal"], ["virtual", "virtual (children may override)"], ["override", "override (replaces the parent's virtual one)"]])}</label>` : ""}
      </div>
      ${m.kind === "method" ? `<div class="cm-params"><b>Parameters</b> ${(m.params || []).map((pa, i) => `<span class="cm-param"><input class="cmPName" data-pi="${i}" value="${esc(pa.name)}" style="width:80px"> : ${sel("cmPType", pa.type || "int", TYPE_OPTS, `data-pi="${i}"`)} <button class="x" data-pdel="${i}">×</button></span>`).join("")} <button class="addact" id="cmPAdd">+ parameter</button></div>` : ""}
      <div class="row"><button class="btn small" id="cmDel">Delete ${esc(m.kind)}</button></div>`;
    const declLine = m.kind === "method" ? `${csName(m)}(` : m.kind === "property" ? ` ${csName(m)}` : ` ${csName(m)}`;
    if (file) {
      const lines = file.content.split("\n");
      const i = lines.findIndex(l => /^\s{8}(public|private|protected)/.test(l) && l.includes(declLine) && (m.kind !== "field" || l.trim().endsWith(";") || l.includes(" = ")));
      if (i >= 0) { const r = methodRange(file.content, lines[i].trim()); ranges.push(r && m.kind !== "field" ? r : [i + 1, i + 1]); }
    }
    if (m.kind === "method") boxes.push({ kind: "class", cls, owner: m.body, locals: (m.params || []).map(pa => ({ name: pa.name, type: pa.type || "int" })), returns: m.returns || "void", title: `${csName(m)}(…) does:` });
    if (m.kind === "property" && m.custom) {
      boxes.push({ kind: "class", cls, owner: m.get, returns: m.type || "int", backing: m.type || "int", prop: m.name, title: `get: when someone reads ${csName(m)} <span class="muted">(end with return)</span>` });
      if (m.setAccess !== "none") boxes.push({ kind: "class", cls, owner: m.set, setter: m.type || "int", backing: m.type || "int", prop: m.name, title: `set: when someone writes ${csName(m)} <span class="muted">(value = what they wrote)</span>` });
    }
    el.innerHTML = back + head + boxes.map(scriptBox).join("") + codePart(boxes, file, ranges) + pipHtml();
    wireMember(el, cls, m);
  } else {
    const map = {
      ctor: [k.ctor, `${cls}(`, `The constructor of ${cls}`, "Runs once, when a " + cls + " is made with <code>new</code>, after its fields got their start values.", { gameTime: false }],
      update: [k.update, "public override void Update(GameTime gameTime)", "Every frame", "Runs ~60 times per second, at the end of its Update. You can use “seconds of this frame” and “move by”.", { gameTime: true }],
      move: [o && o.move, "public override void MoveGameObject(GameTime gameTime)", "Movement", "Replaces how it moves: every frame, these blocks move it. Use “move by” (pixels per second) and “jump to”; check walls with “cell is walkable?”.", { gameTime: true }],
      brain: [o && o.brain, "protected override Point ChooseDirection(List<Point> options)", "Brain", "At every crossing the ghost asks: which way now? <code>options</code> are the ways it may take (not back, not into a wall). End with <b>return</b> a direction: “the way towards a cell”, “away from”, “a random way”, or a fixed one.", { brain: true, returns: "Point" }]
    }[what];
    if (!map || !map[0]) { ED.sel = "objects:" + cls; return renderBuildMain(); }
    const [owner, header, title, text, extra] = map;
    const r = rangeOf(header); if (r) ranges.push(r);
    const cx = Object.assign({ kind: "class", cls, owner, title: title + ":" }, extra);
    el.innerHTML = back + `<h2>${esc(cls)} · ${esc(title)}</h2><p class="muted">${text}</p>` + scriptBox(cx) + codePart([cx], file, ranges) + pipHtml();
    boxes = [cx];
  }
  boxes.forEach(cx => wireBox(el, cx));
  $$("[data-back]", el).forEach(b => b.onclick = () => { ED.sel = (b.dataset.back === enemyBase() ? "base:" : "objects:") + b.dataset.back; renderBuildMain(); });
  wirePip(el);
}
function codePart(boxes, file, ranges) {
  return `<h3>The C# it writes <span class="muted mono" style="font-size:12px">${file ? esc(file.path) : ""}</span></h3>${codeArea(boxes[0] ? boxes[0].owner.id : "", file && file.content, ranges)}
    ${boxes.slice(1).map(b => `<div class="sc-codearea" data-for="${esc(b.owner.id)}" hidden></div>`).join("")}
    <p class="muted" style="font-size:12px">Hover a block to see its lines. Names: a private field is <code>_camelCase</code>; properties and methods are <code>PascalCase</code> (LEHO).</p>`;
}
function wireMember(el, cls, m) {
  const k = clsData(cls);
  const set = (key, v) => { m[key] = v; changedProject(); };
  $("#cmName").onchange = ev => {
    const n = ev.target.value.replace(/[^A-Za-z0-9_]/g, "");
    if (!/^[A-Za-z]/.test(n)) { toast("A name starts with a letter."); return renderBuildMain(); }
    if (k.members.some(x => x !== m && x.name === n)) { toast("There is already a member " + n + "."); return renderBuildMain(); }
    const old = m.name;
    // rename every use
    const fix = s => GEN.eachNode(s, x => { if (x.var === "m:" + old) x.var = "m:" + n; if (x.var === "b:" + old) x.var = "b:" + n; if (x.method === old) x.method = n; });
    P().events.forEach(e => fix([e.script, e.trigger.cond]));
    [...P().objects, P().enemyBase].forEach(o => { if (o.cls) { fix([o.cls.ctor, o.cls.update]); o.cls.members.forEach(x => fix([x.body, x.get, x.set])); } fix([o.brain, o.move]); });
    P().hud.forEach(h => { if (h.value === "pl:" + old) h.value = "pl:" + n; });
    set("name", n);
  };
  if ($(".cmAccess", el)) $(".cmAccess", el).onchange = ev => set("access", ev.target.value);
  if ($(".cmType", el)) $(".cmType", el).onchange = ev => { m.type = ev.target.value; m.value = m.type === "bool" ? false : m.type === "string" ? "" : 0; changedProject(); };
  if ($(".cmRet", el)) $(".cmRet", el).onchange = ev => set("returns", ev.target.value);
  if ($("#cmStatic")) $("#cmStatic").onchange = ev => set("isStatic", ev.target.checked);
  if ($("#cmVal")) $("#cmVal").onchange = ev => set("value", m.type === "string" ? ev.target.value : m.type === "bool" ? ev.target.value === "true" : Number(ev.target.value) || 0);
  if ($(".cmVal", el)) $(".cmVal", el).onchange = ev => set("value", ev.target.value === "true");
  if ($(".cmSet", el)) $(".cmSet", el).onchange = ev => set("setAccess", ev.target.value);
  if ($("#cmCustom")) $("#cmCustom").onchange = ev => set("custom", ev.target.checked);
  if ($(".cmMod", el)) $(".cmMod", el).onchange = ev => set("mod", ev.target.value);
  $$(".cmPName", el).forEach(i => i.onchange = ev => { const n = ev.target.value.replace(/[^A-Za-z0-9_]/g, ""); if (/^[a-z]/.test(n)) { m.params[+i.dataset.pi].name = n; changedProject(); } else { toast("A parameter starts with a small letter."); renderBuildMain(); } });
  $$(".cmPType", el).forEach(s => s.onchange = ev => { m.params[+s.dataset.pi].type = ev.target.value; changedProject(); });
  $$("[data-pdel]", el).forEach(b => b.onclick = () => { m.params.splice(+b.dataset.pdel, 1); changedProject(); });
  if ($("#cmPAdd")) $("#cmPAdd").onclick = () => { let n = "amount", i = 2; while ((m.params || []).some(p => p.name === n)) n = "amount" + i++; (m.params = m.params || []).push({ name: n, type: "int" }); changedProject(); };
  $("#cmDel").onclick = () => { if (!confirm("Delete " + m.name + "?")) return; k.members.splice(k.members.indexOf(m), 1); ED.sel = (cls === enemyBase() ? "base:" : "objects:") + cls; changedProject(); };
}

/* ------------------------------------------------------------ the enemy base class page */
function editBase(el) {
  const B = enemyBase();
  el.innerHTML = `<h2>${esc(B)} <span class="muted" style="font-size:18px">abstract</span></h2>
    <p class="lead">The parent of every enemy (${P().objects.filter(o => o.kind === "enemy").map(o => esc(o.name)).join(", ")}). What you add here, <b>every</b> enemy has: that is inheritance. A <b>virtual</b> method here can be replaced by one enemy with an <b>override</b>: that is polymorphism.</p>
    ${classSection(B)}
    ${codeSection(`GameObjects/${B}.cs`, null, "Its class")}`;
  wireClassSection(el, B);
  wireCodeLinks(el);
}
