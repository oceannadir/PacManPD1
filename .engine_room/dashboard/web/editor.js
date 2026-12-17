/* =====================================================================
   build: the editor. Changes the project model, the generator writes the C#.
   ===================================================================== */
const ED = { sel: "objects:Player", saveTimer: null, conflicts: [], problems: [], writing: false, paint: null, sheet: null };

/* ------------------------------------------------------------ model helpers */
const P = () => S.project;
const objOf = n => P().objects.find(o => o.name === n);
const enemyBase = () => P().enemyBase.name;
const objName = n => n === "*enemy" ? "any " + enemyBase() : n;
const KIND_TEXT = { player: "the player you steer", pickup: "something to pick up (like a pellet)", enemy: "an enemy with its own brain (like a ghost)" };
const BEHAVIOURS = { chase: "chases the player", ambush: "cuts the player off", random: "walks randomly", flee: "runs away", blocks: "my own blocks", custom: "my own C# text" };
const KEYS = ["Space", "Enter", "Tab", "LeftShift", "A", "B", "C", "D", "E", "F", "Q", "R", "S", "W", "X", "Z", "D1", "D2", "D3"];

function changedProject(rerender) {
  S.gen = generated();
  ED.problems = S.gen.problems;
  if (rerender !== false) renderBuildMain();
  renderBuildBanner();
  if (typeof mirrorReload === "function") mirrorReload();
  renderBuildList();
  setState("changes waiting");
  clearTimeout(ED.saveTimer);
  ED.saveTimer = setTimeout(writeProject, 600);
}

function generated() {
  try { return GEN.generate(P()); } catch (e) { console.error(e); return { files: [], problems: ["The generator crashed: " + e.message] }; }
}

async function writeProject(force) {
  if (ED.writing) { clearTimeout(ED.saveTimer); ED.saveTimer = setTimeout(() => writeProject(force), 300); return; }
  const g = generated();
  S.gen = g;
  ED.problems = g.problems;
  if (g.problems.length) {
    // the project itself is always saved; only the C# waits until the problems are fixed
    try { await api("project", { text: JSON.stringify(P(), null, 2) }); } catch (e) {}
    setState("project saved · C# not written: fix the problems in build first", true); renderBuildBanner(); return;
  }
  ED.writing = true;
  try {
    await api("project", { text: JSON.stringify(P(), null, 2) });
    const r = await api("generate", { files: g.files.map(f => ({ path: f.path, content: f.content })), force: !!force, complete: true });
    ED.conflicts = r.conflicts || [];
    const t = new Date();
    setState(ED.conflicts.length ? `${ED.conflicts.length} file(s) not written: edited by hand` : `written at ${[t.getHours(), t.getMinutes(), t.getSeconds()].map(n => String(n).padStart(2, "0")).join(":")}. ${g.files.length} files of C#.`, ED.conflicts.length > 0);
    if (r.removed && r.removed.length) toast("Moved to .engine_room\\trash (no longer used): " + r.removed.map(esc).join(", "), 5000);
    await refresh(true);
  } catch (e) {
    setState("not written: the dashboard is turned off. Double-click START.exe.", true);
  } finally {
    ED.writing = false;
    renderBuildBanner();
  }
}

/* ------------------------------------------------------------ window */
function renderBuild() {
  if (!S.project) {
    $("#build").innerHTML = `<p class="lead">Loading...</p>`;
    return;
  }
  $("#build").innerHTML = `<div class="buildgrid"><aside class="side" id="bList"></aside><div class="bmain"><div id="bBanner"></div><div id="bMain"></div></div></div>`;
  renderBuildList();
  renderBuildMain();
  renderBuildBanner();
}

function renderBuildBanner() {
  const el = $("#bBanner"); if (!el) return;
  let html = "";
  if (ED.problems.length) html += `<div class="banner bad"><b>Not written to the game yet.</b><ul>${ED.problems.map(p => `<li>${esc(p)}</li>`).join("")}</ul></div>`;
  if (ED.conflicts.length) html += `<div class="banner"><b>Edited by hand in Visual Studio:</b> ${ED.conflicts.map(c => `<code>${esc(c)}</code>`).join(", ")}.
    <p>build did not overwrite ${ED.conflicts.length > 1 ? "them" : "it"}. Your version is safe in the history either way.</p>
    <div class="row"><button class="btn small" id="bForce">Overwrite with build</button><button class="btn small" id="bShowHand">Show my edit</button></div></div>`;
  el.innerHTML = html;
  if ($("#bForce")) $("#bForce").onclick = () => writeProject(true);
  if ($("#bShowHand")) $("#bShowHand").onclick = () => { S.file = ED.conflicts[0]; openWin("code"); };
}

function renderBuildList() {
  const el = $("#bList"); if (!el) return;
  const item = (id, t, d, color) => `<li><button data-sel="${esc(id)}" aria-current="${ED.sel === id}"><span class="sw" style="--c:${color || "#fff"}"></span><span><span class="t">${esc(t)}</span><span class="d">${esc(d || "")}</span></span></button></li>`;
  const kindColor = { player: "var(--yellow)", pickup: "var(--green)", enemy: "var(--pink)" };
  el.innerHTML = `<div class="sidehead">objects</div><ul class="rows">${P().objects.map(o => item("objects:" + o.name, o.name, KIND_TEXT[o.kind] + ((o.cls && o.cls.members.length) ? " · " + o.cls.members.length + " own members" : ""), kindColor[o.kind])).join("")}
    ${P().objects.some(o => o.kind === "enemy") ? item("base:" + enemyBase(), enemyBase() + " (every enemy)", "the abstract parent class", "#fff") : ""}</ul>
    <div class="sidebtn"><button class="addact" id="bNewObj">+ new object</button></div>
    <div class="sidehead">events</div><ul class="rows">${P().events.map(e => item("events:" + e.id, e.name, GEN.describeEvent(P(), e).replace(/\*\*/g, "").replace(/`/g, "").slice(0, 70) + "…", "var(--cobalt)")).join("")}</ul>
    <div class="sidebtn"><button class="addact" id="bNewEv">+ new event</button></div>
    <div class="sidehead">levels</div><ul class="rows">${levelList().map((l, i) => item("level:" + i, (i + 1) + ". " + (l.name || "Level " + (i + 1)), levelSummary(i), "var(--orange)")).join("")}</ul>
    <div class="sidebtn"><button class="addact" id="bNewLevel">+ add level</button></div>
    <div class="sidehead">world</div><ul class="rows">
      ${item("hud", "hud", P().hud.map(h => h.label).join(", "))}
      ${item("variables", "variables", P().variables.length ? P().variables.map(v => v.name).join(", ") : "lives, keys... your own numbers")}
      ${item("start", "start screen", P().title)}
      ${item("files", "pictures + sounds", P().textures.length + " pictures, " + P().sounds.length + " sounds")}
      ${item("settings", "settings", "high scores, debug key")}
      ${item("all", "all generated code", (S.gen ? S.gen.files.length : 0) + " files")}
    </ul>`;
  $("#bNewLevel").onclick = addLevel;
  $$("#bList [data-sel]").forEach(b => b.onclick = () => { ED.sel = b.dataset.sel; store.set("bsel", ED.sel); renderBuildList(); renderBuildMain(); });
  $("#bNewObj").onclick = e => newObjectMenu(e.target);
  $("#bNewEv").onclick = () => newEvent();
}

function renderBuildMain() {
  const el = $("#bMain"); if (!el) return;
  const [kind, id] = ED.sel.split(":");
  if (kind === "objects" && objOf(id)) return editObject(el, objOf(id));
  if (kind === "base" && P().objects.some(o => o.kind === "enemy")) return editBase(el);
  if (kind === "code") { const [, cls, what, mid] = ED.sel.split(":"); if (cls === enemyBase() || objOf(cls)) return editCode(el, cls, what, mid); }
  if (kind === "events" && P().events.find(e => e.id === id)) return editEvent(el, P().events.find(e => e.id === id));
  if (kind === "map") { ED.sel = "level:0"; return editMap(el, 0); }
  if (kind === "level" && levelList()[Number(id)]) return editMap(el, Number(id));
  if (kind === "hud") return editHud(el);
  if (kind === "variables") return editVariables(el);
  if (kind === "start") return editStart(el);
  if (kind === "files") return editFiles(el);
  if (kind === "settings") return editSettings(el);
  if (kind === "all") return showAllCode(el);
  ED.sel = "objects:" + P().objects[0].name;
  renderBuildMain();
}

/* ------------------------------------------------------------ code preview */
function fileFor(path) { S.gen = S.gen || generated(); return S.gen.files.find(f => f.path === path); }

function codeBox(content, from, to) {
  const lines = content.split("\n");
  const a = from || 1, b = to || lines.length;
  return `<div class="codebox"><pre>${lines.slice(a - 1, b).map((t, i) => `<span class="ln"><i>${a + i}</i>${highlight(t) || " "}</span>`).join("")}</pre></div>`;
}

// the lines of one method (from its first line to its closing brace)
function methodRange(content, firstLine) {
  const lines = content.split("\n");
  const start = lines.findIndex(l => l.includes(firstLine));
  if (start < 0) return null;
  const indent = lines[start].match(/^\s*/)[0];
  let end = start + 1;
  while (end < lines.length && lines[end] !== indent + "}") end++;
  return [start + 1, end + 1];
}

function codeSection(path, firstLine, title) {
  const f = fileFor(path);
  if (!f) return "";
  const range = firstLine ? methodRange(f.content, firstLine) : null;
  return `<h3>${esc(title || "The C# it writes")} <span class="muted mono" style="font-size:12px">${esc(path)}${range ? " · lines " + range[0] + "–" + range[1] : ""}</span></h3>
    ${codeBox(f.content, range && range[0], range && range[1])}
    <p><button class="btn small" data-opencode="${esc(path)}|${range ? range[0] : 1}">Explain it line by line</button></p>`;
}
function wireCodeLinks(el) {
  $$("[data-opencode]", el).forEach(b => b.onclick = () => { const [f, l] = b.dataset.opencode.split("|"); S.file = f; S.line = +l; openWin("code"); });
}

/* ------------------------------------------------------------ fields */
function fieldRow(label, control, hint) {
  return `<div class="field"><label>${label}</label>${control}<span></span>${hint ? `<span class="hint">${hint}</span>` : ""}</div>`;
}
const numIn = (key, val, step, min, max) => `<input type="number" data-k="${key}" value="${esc(val)}" step="${step}" ${min !== undefined ? `min="${min}"` : ""} ${max !== undefined ? `max="${max}"` : ""}>`;
const textIn = (key, val, extra = "") => `<input type="text" data-k="${key}" value="${esc(val)}" ${extra}>`;
const selIn = (key, val, options) => `<select data-k="${key}">${options.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(val) ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>`;

function bindFields(el, target, after) {
  $$("[data-k]", el).forEach(inp => {
    inp.onchange = () => {
      const k = inp.dataset.k;
      let v = inp.type === "number" ? Number(inp.value) : inp.type === "checkbox" ? inp.checked : inp.value;
      if (after && after(k, v) === false) return;
      target[k] = v;
      changedProject(true);
    };
  });
}

/* ------------------------------------------------------------ spritesheet pictures */
function loadSheet(file) {
  ED.sheets = ED.sheets || {};
  if (ED.sheets[file]) return ED.sheets[file];
  const img = new Image();
  img.src = "/content/" + file + ".png";
  img.onload = () => { $$(`canvas[data-sheet="${file}"]`).forEach(drawSprite); };
  ED.sheets[file] = img;
  return img;
}
function spriteCanvas(textureName, index, size = 48) {
  const t = P().textures.find(x => x.name === textureName) || P().textures[0];
  return `<canvas class="spr" width="${size}" height="${size}" data-sheet="${esc(t.file)}" data-rows="${t.rows}" data-cols="${t.columns}" data-i="${index}"></canvas>`;
}
function drawSprite(cv) {
  const img = loadSheet(cv.dataset.sheet);
  if (!img.complete || !img.naturalWidth) return;
  const cols = +cv.dataset.cols, rows = +cv.dataset.rows, i = +cv.dataset.i;
  const w = img.naturalWidth / cols, h = img.naturalHeight / rows;
  const ctx = cv.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.drawImage(img, (i % cols) * w, Math.floor(i / cols) * h, w, h, 0, 0, cv.width, cv.height);
}
function drawAllSprites(el) { $$("canvas.spr", el).forEach(drawSprite); }

function spritePicker(o, key, step) {
  const t = P().textures.find(x => x.name === o.texture) || P().textures[0];
  const count = t.rows * t.columns;
  let html = "";
  for (let i = 0; i < count; i += step) html += `<button class="sprpick" data-pick="${i}" aria-pressed="${o[key] === i}" title="sprite ${i}">${spriteCanvas(t.name, i, 40)}</button>`;
  return `<div class="sprgrid">${html}</div>`;
}

/* ------------------------------------------------------------ objects */
function editObject(el, o) {
  const letters = Object.keys(P().map.legend).filter(ch => P().map.legend[ch].spawn === o.name);
  const count = levelRows(0).join("").split("").filter(ch => letters.includes(ch)).length;
  const step = o.kind === "pickup" ? 1 : 8;
  el.innerHTML = `<div class="objhead">${spriteCanvas(o.texture, o.sprite, 72)}<div><h2>${esc(o.name)}</h2><p class="muted">${esc(KIND_TEXT[o.kind])} · class <code>${esc(o.name)}</code> ${o.kind === "enemy" ? `: <code>${esc(enemyBase())}</code>` : ": <code>GameObject</code>"}</p></div></div>
    ${fieldRow("Name", textIn("name", o.name, 'pattern="[A-Z][A-Za-z0-9]*"'), "The class name. A capital first, only letters and digits.")}
    ${fieldRow("Map letter", `<input type="text" maxlength="1" id="oLetter" value="${esc(letters[0] || "")}">`, `Where it starts: every <code>${esc(letters[0] || "?")}</code> in the map. Now ${count} in the map.`)}
    ${o.kind !== "enemy" ? fieldRow("Picture sheet", selIn("texture", o.texture, P().textures.map(t => [t.name, t.name + " (" + t.file + ".png)"]))) : ""}
    <h3>Picture</h3><p class="muted">${o.kind === "pickup" ? "Pick the first picture." : "Pick the first of its 8 pictures (2 per direction: right, left, up, down)."}</p>
    ${spritePicker(o, "sprite", step)}
    ${o.kind === "pickup" ? fieldRow("Animation frames", numIn("frames", o.frames || 1, 1, 1, 8), "1 = a still picture. More = it loops over that many pictures.") : ""}
    <h3>Numbers</h3>
    ${o.kind !== "pickup" ? fieldRow("Speed", numIn("speed", o.speed, 5, 10, 400), "Pixels per second. A cell is 32 pixels.") : ""}
    ${fieldRow("Size", numIn("scale", o.scale, 0.1, 0.2, 4), "How big it is drawn: 1 = one cell. It still takes one cell in the maze.")}
    ${o.kind !== "enemy" ? fieldRow("Hit box", selIn("hitbox", o.hitbox || "cell", [["cell", "the whole cell"], ["center", "only the middle (half a cell)"]])) : ""}
    ${o.kind === "enemy" ? `<h3>Brain</h3><div class="choices small">${Object.entries(BEHAVIOURS).map(([k, t]) => `<button class="choice" data-beh="${k}" aria-pressed="${o.behaviour === k}"><div class="txt"><b>${k}</b><span>${t}</span></div></button>`).join("")}</div>
      ${o.behaviour === "ambush" ? fieldRow("Cells ahead", numIn("aheadCells", o.aheadCells || 4, 1, 1, 10), "How far in front of the player it aims.") : ""}
      ${o.behaviour === "custom" ? `<p class="muted">Your C#: return one of <code>options</code> (the directions it may take). You can use <code>PacMan.CurrentCell</code>, <code>PacMan.Direction</code>, <code>DirectionTowards(options, cell)</code>, <code>DirectionAwayFrom(options, cell)</code>.</p><textarea class="editor" id="oCode">${esc(o.code || "return DirectionTowards(options, PacMan.CurrentCell);")}</textarea>` : ""}
      ${o.behaviour === "blocks" ? `<p><button class="btn small" data-code="${esc(o.name)}:brain">Edit the brain blocks →</button></p>` : ""}
      ${fieldRow("Leaves the house after", numIn("releaseDelay", o.releaseDelay || 0, 0.5, 0, 60), "Seconds.")}` : ""}
    ${movementHtml(o)}
    ${classSection(o.name)}
    <div class="row" style="margin-top:18px">${o.kind !== "player" ? `<button class="btn small" id="oDup">Duplicate</button><button class="btn small" id="oDel">Delete ${esc(o.name)}</button>` : ""}</div>
    ${codeSection(`GameObjects/${o.name}.cs`, null, "Its class")}`;
  drawAllSprites(el);
  bindFields(el, o, (k, v) => {
    if (k === "name") return renameObject(o, v);
  });
  $$("[data-pick]", el).forEach(b => b.onclick = () => { o.sprite = +b.dataset.pick; changedProject(); });
  $$("[data-beh]", el).forEach(b => b.onclick = () => { o.behaviour = b.dataset.beh; if (o.behaviour === "blocks" && !o.brain) o.brain = { id: GEN.newId(), script: defaultBrain() }; changedProject(); });
  wireMovement(el, o);
  wireClassSection(el, o.name);
  if ($("#oCode")) $("#oCode").onchange = e => { o.code = e.target.value; changedProject(false); };
  $("#oLetter").onchange = e => setLetter(o, e.target.value);
  if ($("#oDel")) $("#oDel").onclick = () => deleteObject(o);
  if ($("#oDup")) $("#oDup").onclick = () => duplicateObject(o);
  wireCodeLinks(el);
}

function renameObject(o, v) {
  v = v.replace(/[^A-Za-z0-9]/g, "");
  if (!/^[A-Z]/.test(v)) { toast("A class name starts with a capital letter."); renderBuildMain(); return false; }
  if (objOf(v)) { toast("There is already an object called " + esc(v) + "."); renderBuildMain(); return false; }
  const old = o.name;
  o.name = v;
  Object.values(P().map.legend).forEach(l => { if (l.spawn === old) l.spawn = v; });
  P().events.forEach(e => {
    ["a", "b", "object"].forEach(k => { if (e.trigger[k] === old) e.trigger[k] = v; });
    GEN.eachNode(e.script, n => { ["target", "at", "a", "b"].forEach(k => { if (n[k] === "all:" + old) n[k] = "all:" + v; }); if (n.object === old) n.object = v; });
    if (e.trigger.cond) GEN.eachNode(e.trigger.cond, n => { if (n.object === old) n.object = v; });
  });
  ED.sel = "objects:" + v;
  changedProject();
  return false;
}

function setLetter(o, ch) {
  const legend = P().map.legend;
  const old = Object.keys(legend).find(k => legend[k].spawn === o.name);
  if (!ch || ch === old) return;
  if (legend[ch] && legend[ch].spawn) { toast(`"${esc(ch)}" already places a ${esc(legend[ch].spawn)}.`); renderBuildMain(); return; }
  if (legend[ch] && !legend[ch].spawn) { toast(`"${esc(ch)}" already means ${esc(legend[ch].ground)} in the map.`); renderBuildMain(); return; }
  const ground = o.kind === "enemy" ? "house" : "path";
  if (old) {
    eachLevelRows(rows => rows.map(r => r.split(old).join(ch)));
    legend[ch] = { ...legend[old] };
    delete legend[old];
  } else legend[ch] = { ground, spawn: o.name };
  changedProject();
}

function newObjectMenu(anchor) {
  closeMenu();
  const m = document.createElement("div");
  m.className = "menu";
  m.innerHTML = [["pickup", "Pickup", "a thing to collect, like a pellet or a fruit"], ["enemy", "Enemy", "a ghost with its own brain"]]
    .map(([k, t, d]) => `<button data-kind="${k}">${t}<small>${d}</small></button>`).join("");
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect();
  m.style.left = r.left + "px"; m.style.top = (r.bottom + 4 + scrollY) + "px";
  $$("[data-kind]", m).forEach(b => b.onclick = () => { closeMenu(); createObject(b.dataset.kind); });
  setTimeout(() => document.addEventListener("click", closeMenu, { once: true }), 0);
}
function closeMenu() { $$(".menu").forEach(m => m.remove()); }

function freeLetter(prefer) {
  const used = new Set(Object.keys(P().map.legend));
  for (const ch of (prefer + "abcdefghijklmnopqrstuvwxyzBDEFIJKLMNOQSTUVWXYZ0123456789*+=%&@$!?")) if (!used.has(ch)) return ch;
  return null;
}
function uniqueName(base) { let n = base, i = 2; while (objOf(n)) n = base + i++; return n; }

function createObject(kind) {
  const name = uniqueName(kind === "pickup" ? "Fruit" : "NewGhost");
  const ch = freeLetter(kind === "pickup" ? "f" : "N");
  const o = kind === "pickup"
    ? { name, kind, texture: "SpriteSheet", sprite: 59, frames: 1, scale: 1, hitbox: "center" }
    : { name, kind, texture: "SpriteSheet", sprite: 32, speed: 80, scale: 1, behaviour: "chase", releaseDelay: 9, aheadCells: 4 };
  P().objects.push(o);
  P().map.legend[ch] = { ground: kind === "enemy" ? "house" : "path", spawn: name };
  // place one in the map so it is visible right away
  const rows = P().map.rows.map(r => r.split(""));
  const want = kind === "enemy" ? "H" : " ";
  outer: for (let y = 0; y < rows.length; y++) for (let x = 0; x < rows[y].length; x++) {
    if (rows[y][x] === want) { rows[y][x] = ch; break outer; }
  }
  P().map.rows = rows.map(r => r.join(""));
  ED.sel = "objects:" + name;
  toast(`${name} is placed once in the map (letter ${esc(ch)}). Paint more in map.`, 4000);
  changedProject();
}

function duplicateObject(o) {
  const c = JSON.parse(JSON.stringify(o));
  c.name = uniqueName(o.name);
  P().objects.push(c);
  const ch = freeLetter(c.name[0]);
  P().map.legend[ch] = { ground: o.kind === "enemy" ? "house" : "path", spawn: c.name };
  ED.sel = "objects:" + c.name;
  toast(`Copy made. It has the map letter ${esc(ch)}: paint it in map.`, 4000);
  changedProject();
}

function deleteObject(o) {
  const usesIt = e => { let u = [e.trigger.a, e.trigger.b, e.trigger.object].includes(o.name); GEN.eachNode([e.script, e.trigger.cond], n => { if (n.object === o.name || n.target === "all:" + o.name) u = true; }); return u; };
  const used = P().events.filter(usesIt);
  if (!confirm(`Delete ${o.name}?` + (used.length ? `\nThese events use it and are deleted too: ${used.map(e => e.name).join(", ")}` : ""))) return;
  P().objects = P().objects.filter(x => x !== o);
  P().events = P().events.filter(e => !used.includes(e));
  const legend = P().map.legend;
  Object.keys(legend).forEach(ch => {
    if (legend[ch].spawn !== o.name) return;
    const repl = legend[ch].ground === "house" ? "H" : " ";
    eachLevelRows(rows => rows.map(r => r.split(ch).join(repl)));
    delete legend[ch];
  });
  ED.sel = "objects:" + P().objects[0].name;
  changedProject();
}

/* ------------------------------------------------------------ the levels (level 1 = P().map.rows, the others have their own rows) */
function levelList() {
  if (!P().levels || !P().levels.length) P().levels = [{ name: "Level 1", playerSpeed: 100, ghostSpeed: 100 }];
  return P().levels;
}
function levelRows(i) { return i === 0 || !levelList()[i].rows ? P().map.rows : levelList()[i].rows; }
function setLevelRows(i, rows) { if (i === 0) P().map.rows = rows; else levelList()[i].rows = rows; }
// a change for every level's map at once (letters, size)
function eachLevelRows(fn) { levelList().forEach((l, i) => setLevelRows(i, fn(levelRows(i).slice(), i))); }
function levelSummary(i) {
  const l = levelList()[i], parts = [];
  if (Number(l.playerSpeed || 100) !== 100) parts.push("player " + l.playerSpeed + "%");
  if (Number(l.ghostSpeed || 100) !== 100) parts.push("ghosts " + l.ghostSpeed + "%");
  return parts.join(", ") || "normal speed";
}
function addLevel() {
  const list = levelList(), last = list.length - 1;
  list.push({ name: "Level " + (list.length + 1), rows: levelRows(last).slice(), playerSpeed: Number(list[last].playerSpeed) || 100, ghostSpeed: Number(list[last].ghostSpeed) || 100 });
  ED.sel = "level:" + (list.length - 1);
  toast("New level: a copy of the last one. Paint its map and set its speeds.", 3500);
  changedProject();
}
function moveLevel(i, d) {
  const list = levelList(), j = i + d;
  if (j < 0 || j >= list.length) return;
  const ri = levelRows(i).slice(), rj = levelRows(j).slice();
  [list[i], list[j]] = [list[j], list[i]];
  setLevelRows(i, rj); setLevelRows(j, ri);
  if (list[0].rows) delete list[0].rows;
  ED.sel = "level:" + j;
  changedProject();
}
function deleteLevel(i) {
  const list = levelList();
  if (list.length < 2) { toast("The game needs at least one level."); return; }
  if (!confirm(`Delete ${list[i].name || "level " + (i + 1)} and its map?`)) return;
  if (i === 0) { P().map.rows = levelRows(1).slice(); delete list[1].rows; }
  list.splice(i, 1);
  ED.sel = "level:" + Math.max(0, i - 1);
  changedProject();
}

const GROUND_COLOR = { wall: "#111", path: "#fff", house: "#d9d9d9", door: "#ff4f9a" };
function editMap(el, li) {
  li = li || 0;
  ED.mapLevel = li;
  const level = levelList()[li], count = levelList().length;
  const legend = P().map.legend;
  const chars = Object.keys(legend);
  ED.brush = ED.brush && legend[ED.brush] ? ED.brush : "#";
  el.innerHTML = `<h2>level ${li + 1}${count > 1 ? ` <span class="muted">of ${count}</span>` : ""}</h2><p class="lead">The game starts at level 1. When every pellet is eaten (the block <b>go to the next level</b>), the next level starts: score, time and your variables stay. After the last level you win.</p>
    ${fieldRow("Name", `<input type="text" class="btn" id="lvName" value="${esc(level.name || "Level " + (li + 1))}" style="width:240px">`, "Shown as a HUD message when the level starts" + (count > 1 ? "." : " (only when there is more than one level)."))}
    ${fieldRow("Player speed", `<input type="number" class="btn" id="lvPlayer" min="10" max="400" step="5" value="${Number(level.playerSpeed) || 100}" style="width:90px"> %`, "100% = the speed of the player's page. In C#: <code>PlayerSpeedFactor</code>.")}
    ${fieldRow("Ghost speed", `<input type="number" class="btn" id="lvGhost" min="10" max="400" step="5" value="${Number(level.ghostSpeed) || 100}" style="width:90px"> %`, "Every ghost, on top of its own speed. In C#: <code>GhostSpeedFactor</code>.")}
    <div class="row" style="margin:6px 0 18px">
      <button class="btn small" id="lvUp" ${li === 0 ? "disabled" : ""}>↑ earlier</button><button class="btn small" id="lvDown" ${li === count - 1 ? "disabled" : ""}>↓ later</button>
      <button class="btn small" id="lvCopy">Copy this level</button>
      ${count > 1 ? `<button class="btn small" id="lvDel">Delete this level</button>` : ""}
    </div>
    <h3>The map</h3><p class="muted" style="margin-top:0">Click and drag to paint. Every letter is one cell; letters that place an object show the object.</p>
    <div class="mapwrap"><div class="palette">${chars.map(ch => `<button class="pal" data-brush="${esc(ch)}" aria-pressed="${ch === ED.brush}"><span class="cell" style="background:${GROUND_COLOR[legend[ch].ground]}">${legend[ch].spawn ? spriteCanvas(objOf(legend[ch].spawn)?.texture || "SpriteSheet", objOf(legend[ch].spawn)?.sprite || 0, 24) : ""}</span><code>${ch === " " ? "space" : esc(ch)}</code><span>${esc(legend[ch].spawn ? legend[ch].spawn : legend[ch].ground)}</span></button>`).join("")}</div>
    <canvas id="mapCv" class="mapcv"></canvas></div>
    <div class="row" style="margin-top:12px">
      <span class="muted">${levelRows(li)[0].length} × ${levelRows(li).length}</span>
      <button class="btn small" data-size="col+">+ column</button><button class="btn small" data-size="col-">− column</button>
      <button class="btn small" data-size="row+">+ row</button><button class="btn small" data-size="row-">− row</button>
      <button class="btn small" id="mapText">Edit as text</button>
    </div>
    ${count > 1 ? `<p class="muted">Every level has the same size: + / − column and row change all of them.</p>` : ""}
    <h3>What the letters mean <span class="muted">(the same in every level)</span></h3>
    <table class="legend"><tr><th>letter</th><th>ground</th><th>places</th><th></th></tr>${chars.map(ch => `<tr data-ch="${esc(ch)}"><td><code>${ch === " " ? "space" : esc(ch)}</code></td>
      <td>${sel("lg", legend[ch].ground, [["wall", "wall"], ["path", "path"], ["house", "ghost house"], ["door", "door"]], legend[ch].spawn ? "" : "")}</td>
      <td>${legend[ch].spawn ? esc(legend[ch].spawn) : "—"}</td><td>${!legend[ch].spawn && !["#", " ", "-", "H"].includes(ch) ? `<button class="x" data-ldel="${esc(ch)}">×</button>` : ""}</td></tr>`).join("")}</table>
    <div class="row"><input type="text" maxlength="1" id="newCh" placeholder="letter" style="width:70px" class="btn"> ${sel("newGround", "wall", [["wall", "wall"], ["path", "path"], ["house", "ghost house"], ["door", "door"]], 'id="newGround"')} <button class="btn small" id="addCh">Add a letter</button></div>
    <p class="muted" style="margin-top:8px">Objects get their letter in their own page (objects, left). Every level needs one player letter, and a door if there are ghosts.</p>
    ${codeSection(`Levels/Level${li + 1}.cs`, null, "This level in C#")}
    ${codeSection("GameSettings.Maze.cs", null, "The maps and the list of levels")}`;
  drawAllSprites(el);
  drawMap();
  const cv = $("#mapCv");
  const paintAt = ev => {
    const r = cv.getBoundingClientRect(), s = cv.width / r.width, size = ED.mapCell;
    const x = Math.floor((ev.clientX - r.left) * s / size), y = Math.floor((ev.clientY - r.top) * s / size);
    const rows = levelRows(li);
    if (y < 0 || y >= rows.length || x < 0 || x >= rows[y].length || rows[y][x] === ED.brush) return;
    rows[y] = rows[y].slice(0, x) + ED.brush + rows[y].slice(x + 1);
    drawMap();
    ED.mapDirty = true;
  };
  cv.onpointerdown = ev => { cv.setPointerCapture(ev.pointerId); ED.painting = true; paintAt(ev); };
  cv.onpointermove = ev => { if (ED.painting) paintAt(ev); };
  cv.onpointerup = () => { ED.painting = false; if (ED.mapDirty) { ED.mapDirty = false; changedProject(false); const boxes = $$(".codebox", el); const f = fileFor("GameSettings.Maze.cs"); if (boxes.length && f) boxes[boxes.length - 1].outerHTML = codeBox(f.content); } };
  $$("[data-brush]", el).forEach(b => b.onclick = () => { ED.brush = b.dataset.brush; $$("[data-brush]", el).forEach(x => x.setAttribute("aria-pressed", x === b)); });
  $$("[data-size]", el).forEach(b => b.onclick = () => {
    const k = b.dataset.size, rows0 = levelRows(li);
    if ((k === "col-" && rows0[0].length <= 5) || (k === "row-" && rows0.length <= 5)) return;
    eachLevelRows(rows => {
      if (k === "col+") return rows.map(r => r.slice(0, -1) + (r.length ? " " : "") + r.slice(-1));
      if (k === "col-") return rows.map(r => r.slice(0, -2) + r.slice(-1));
      if (k === "row+") rows.splice(rows.length - 1, 0, rows[0].replace(/./g, (c, i) => i === 0 || i === rows[0].length - 1 ? "#" : " "));
      if (k === "row-") rows.splice(rows.length - 2, 1);
      return rows;
    });
    changedProject();
  });
  $("#lvName").onchange = ev => { level.name = ev.target.value.trim() || "Level " + (li + 1); changedProject(); };
  $("#lvPlayer").onchange = ev => { level.playerSpeed = Math.max(10, Number(ev.target.value) || 100); changedProject(); };
  $("#lvGhost").onchange = ev => { level.ghostSpeed = Math.max(10, Number(ev.target.value) || 100); changedProject(); };
  $("#lvUp").onclick = () => moveLevel(li, -1);
  $("#lvDown").onclick = () => moveLevel(li, 1);
  $("#lvCopy").onclick = () => {
    const list = levelList();
    list.splice(li + 1, 0, { name: (level.name || "Level " + (li + 1)) + " copy", rows: levelRows(li).slice(), playerSpeed: Number(level.playerSpeed) || 100, ghostSpeed: Number(level.ghostSpeed) || 100 });
    ED.sel = "level:" + (li + 1); changedProject();
  };
  if ($("#lvDel")) $("#lvDel").onclick = () => deleteLevel(li);
  $$("tr[data-ch] select", el).forEach(s => s.onchange = ev => { legend[ev.target.closest("tr").dataset.ch].ground = ev.target.value; changedProject(); });
  $$("[data-ldel]", el).forEach(b => b.onclick = () => {
    const ch = b.dataset.ldel;
    if (levelList().some((l, i) => levelRows(i).some(r => r.includes(ch)))) { toast(`"${esc(ch)}" is still used in a map. Paint it away first.`); return; }
    delete legend[ch]; changedProject();
  });
  $("#addCh").onclick = () => {
    const ch = $("#newCh").value;
    if (!ch || legend[ch]) { toast("Pick a letter that is not used yet."); return; }
    legend[ch] = { ground: $("#newGround").value }; ED.brush = ch; changedProject();
  };
  $("#mapText").onclick = () => {
    const text = prompt("The map as text (one row per line). Every row must be equally long.", levelRows(li).join("\n"));
    if (text === null) return;
    const rows = text.replace(/\r/g, "").split("\n").filter(r => r.length);
    if (rows.length < 3) { toast("That is too small for a map."); return; }
    setLevelRows(li, rows); changedProject();
  };
  wireCodeLinks(el);
}

function drawMap() {
  const cv = $("#mapCv"); if (!cv) return;
  const rows = levelRows(ED.mapLevel || 0), legend = P().map.legend;
  const w = Math.max(...rows.map(r => r.length)), h = rows.length;
  const size = Math.max(8, Math.min(26, Math.floor(820 / w)));
  ED.mapCell = size;
  cv.width = w * size; cv.height = h * size;
  const ctx = cv.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cv.width, cv.height);
  rows.forEach((r, y) => [...r].forEach((ch, x) => {
    const l = legend[ch] || { ground: "wall" };
    ctx.fillStyle = l ? GROUND_COLOR[l.ground] : "#f00";
    ctx.fillRect(x * size, y * size, size, size);
    if (!legend[ch]) { ctx.fillStyle = "#f00"; ctx.fillRect(x * size, y * size, size, size); }
    if (l.spawn) {
      const o = objOf(l.spawn);
      const t = o && (P().textures.find(tt => tt.name === o.texture) || P().textures[0]);
      const img = t && loadSheet(t.file);
      if (img && img.complete && img.naturalWidth) {
        const sw = img.naturalWidth / t.columns, sh = img.naturalHeight / t.rows;
        ctx.drawImage(img, (o.sprite % t.columns) * sw, Math.floor(o.sprite / t.columns) * sh, sw, sh, x * size, y * size, size, size);
      } else { ctx.fillStyle = "#ffe14d"; ctx.fillRect(x * size + size / 4, y * size + size / 4, size / 2, size / 2); }
    }
  }));
  ctx.strokeStyle = "rgba(0,0,0,.08)";
  for (let x = 0; x <= w; x++) { ctx.beginPath(); ctx.moveTo(x * size + .5, 0); ctx.lineTo(x * size + .5, cv.height); ctx.stroke(); }
  for (let y = 0; y <= h; y++) { ctx.beginPath(); ctx.moveTo(0, y * size + .5); ctx.lineTo(cv.width, y * size + .5); ctx.stroke(); }
  const img = loadSheet(P().textures[0].file);
  if (!img.complete) img.addEventListener("load", drawMap, { once: true });
}

/* ------------------------------------------------------------ HUD, variables, start, files, settings */
const XNA_COLORS = ["Yellow", "White", "Red", "Cyan", "Orange", "Pink", "LimeGreen", "Gray", "Blue", "Magenta", "Gold"];
function editHud(el) {
  const pl = P().objects.find(o => o.kind === "player");
  const plMembers = ((pl.cls && pl.cls.members) || []).filter(m => m.kind !== "method");
  const values = [["score", "the score"], ["highscore", "the best score"], ["time", "the time played"], ["level", "the level number"], ...P().variables.map(v => ["var:" + v.name, "variable " + v.name]), ...plMembers.map(m => ["pl:" + m.name, `${pl.name}.${m.name}${m.access !== "public" ? " (" + m.access + "!)" : ""}`]), ["text", "nothing (only the label)"]];
  const W = P().map.rows[0].length, H = P().map.rows.length, cols = Number(P().settings.hudColumns) || 6;
  const hm = P().hudMessage || {};
  const colorSel = (cls, v, i) => sel(cls, v, XNA_COLORS.map(c => [c, c]), i !== undefined ? `data-i="${i}"` : "");
  el.innerHTML = `<h2>hud</h2><p class="lead">What the player sees during the game: lines (a label and a value) anywhere on the screen, and a message that blocks can show with <b>show on the HUD</b>. Drag the lines in the preview, or type their place in cells.</p>
    <canvas id="hudCv" class="hudcv" width="${(W + cols) * 16}" height="${H * 16}"></canvas>
    <table class="legend hudtab"><tr><th>label</th><th>shows</th><th>x</th><th>y</th><th>label colour</th><th>value colour</th><th></th></tr>
    ${P().hud.map((h, i) => `<tr data-hi="${i}"><td><input type="text" class="hLabel" value="${esc(h.label)}" style="width:110px"></td><td>${sel("hVal", h.value, values)}</td>
      <td><input type="number" step="0.5" class="hX" value="${h.x ?? W + 0.5}" style="width:64px"></td><td><input type="number" step="0.5" class="hY" value="${h.y ?? 1 + 3 * i}" style="width:64px"></td>
      <td>${colorSel("hCol", h.color || "Yellow")}</td><td>${colorSel("hVCol", h.valueColor || "White")}</td><td><button class="x" data-hdel="${i}">×</button></td></tr>`).join("")}</table>
    <p><button class="addact" id="hAdd">+ line</button></p>
    <h3>The message</h3><p class="muted">Blocks show it (<b>show on the HUD</b>, in events and in your classes): <code>Hud.Show("Bonus!", 2f)</code>. It is drawn centered on this place.</p>
    <div class="cm-form"><label>x <input type="number" step="0.5" id="hmX" value="${hm.x ?? W / 2}" style="width:70px"></label><label>y <input type="number" step="0.5" id="hmY" value="${hm.y ?? 17}" style="width:70px"></label><label>colour ${colorSel("hmCol", hm.color || "Yellow")}</label></div>
    ${fieldRow("HUD width", numIn("hudColumns", P().settings.hudColumns, 1, 0, 12), "In cells, to the right of the map. The window gets wider by this much.")}
    ${codeSection("Screens/PlayScreen.cs", "private void DrawHud(", "The C# it writes")}`;
  const cv = $("#hudCv"), g = cv.getContext("2d"), S16 = 16;
  const draw = () => {
    g.fillStyle = "#000"; g.fillRect(0, 0, cv.width, cv.height);
    g.fillStyle = "#1d1d5c"; g.fillRect(0, 0, W * S16, H * S16);
    g.fillStyle = "#4c4cc9"; g.font = "11px Courier New"; g.fillText("the map", 6, 14);
    g.font = "bold 12px Courier New"; g.textBaseline = "top";
    P().hud.forEach((h, i) => { const x = (h.x ?? W + 0.5) * S16, y = (h.y ?? 1 + 3 * i) * S16; g.fillStyle = mrColor(h.color || "Yellow"); g.fillText(h.label, x, y); g.fillStyle = mrColor(h.valueColor || "White"); g.fillText("123", x, y + S16); });
    g.textAlign = "center"; g.fillStyle = mrColor(hm.color || "Yellow"); g.fillText("Bonus!", (hm.x ?? W / 2) * S16, (hm.y ?? 17) * S16 - 6); g.textAlign = "start";
  };
  draw();
  let drag = null;
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width / S16, (e.clientY - r.top) * cv.height / r.height / S16]; };
  cv.onpointerdown = e => {
    const [x, y] = at(e);
    const i = P().hud.findIndex((h, j) => { const hx = h.x ?? W + 0.5, hy = h.y ?? 1 + 3 * j; return x >= hx - 0.3 && x <= hx + 6 && y >= hy - 0.3 && y <= hy + 2; });
    if (i >= 0) { drag = { i }; cv.setPointerCapture(e.pointerId); }
    else if (Math.abs(x - (hm.x ?? W / 2)) < 3 && Math.abs(y - (hm.y ?? 17)) < 1) { drag = { msg: true }; cv.setPointerCapture(e.pointerId); }
  };
  cv.onpointermove = e => {
    if (!drag) return;
    const [x, y] = at(e), r = v => Math.round(v * 2) / 2;
    if (drag.msg) { P().hudMessage = Object.assign({}, P().hudMessage, { x: r(x), y: r(y) }); Object.assign(hm, P().hudMessage); }
    else { const h = P().hud[drag.i]; h.x = r(x - 0.5); h.y = r(y - 0.5); }
    draw();
  };
  cv.onpointerup = () => { if (drag) { drag = null; changedProject(); } };
  $$("[data-hi]", el).forEach(row => {
    const h = P().hud[+row.dataset.hi];
    $(".hLabel", row).onchange = ev => { h.label = ev.target.value; changedProject(); };
    $(".hVal", row).onchange = ev => { h.value = ev.target.value; changedProject(); };
    $(".hX", row).onchange = ev => { h.x = Number(ev.target.value); changedProject(); };
    $(".hY", row).onchange = ev => { h.y = Number(ev.target.value); changedProject(); };
    $(".hCol", row).onchange = ev => { h.color = ev.target.value; changedProject(); };
    $(".hVCol", row).onchange = ev => { h.valueColor = ev.target.value; changedProject(); };
  });
  const setMsg = (k, v) => { P().hudMessage = Object.assign({}, P().hudMessage, { [k]: v }); changedProject(); };
  $("#hmX").onchange = ev => setMsg("x", Number(ev.target.value)); $("#hmY").onchange = ev => setMsg("y", Number(ev.target.value)); $(".hmCol", el).onchange = ev => setMsg("color", ev.target.value);
  $$("[data-hdel]", el).forEach(b => b.onclick = () => { P().hud.splice(+b.dataset.hdel, 1); changedProject(); });
  $("#hAdd").onclick = () => { P().hud.push({ label: "LIVES", value: P().variables[0] ? "var:" + P().variables[0].name : "score", x: W + 0.5, y: 1 + 3 * P().hud.length }); changedProject(); };
  bindFields(el, P().settings);
  wireCodeLinks(el);
}

function editVariables(el) {
  el.innerHTML = `<h2>variables</h2><p class="lead">Your own numbers: lives, keys collected, a combo... Blocks change them (<b>change … by</b>, <b>set … to</b>) and check them (put the round <b>variable</b> block in an <b>if</b>), the HUD shows them.</p>
    ${P().variables.map((v, i) => `<div class="field" data-vi="${i}"><label><input type="text" class="vName" value="${esc(v.name)}" style="width:150px"></label><span>${sel("vType", v.type || "int", TYPE_OPTS)} ${(v.type || "int") === "bool" ? sel("vStartB", String(v.start === true || v.start === "true"), [["false", "false"], ["true", "true"]]) : `<input ${v.type === "string" ? "" : 'type="number" step="any"'} class="vStart" value="${esc(v.start ?? "")}" style="width:100px">`}</span><span><button class="x" data-vdel="${i}">×</button></span><span class="hint">a private field of PlayScreen: <code>private ${esc(v.type || "int")} _${esc(v.name.charAt(0).toLowerCase() + v.name.slice(1))};</code> Only events can use it (scope); a class needs its own field.</span></div>`).join("")}
    <p><button class="addact" id="vAdd">+ variable</button></p>
    <div class="memory"><b>Example: 3 lives.</b> Add a variable <code>lives</code> starting at 3. Change the event “A ghost catches you”: lives − 1, everyone back to the start. Add an event “when lives ≤ 0 becomes true: end the game”. Show it in the hud.</div>
    <p><button class="btn small" id="vLives">Make the 3 lives example for me</button></p>`;
  $$("[data-vi]", el).forEach(row => {
    const v = P().variables[+row.dataset.vi];
    $(".vName", row).onchange = ev => {
      const n = ev.target.value.replace(/[^A-Za-z0-9]/g, "");
      if (!/^[a-z]/.test(n)) { toast("A variable starts with a small letter."); renderBuildMain(); return; }
      P().events.forEach(e => GEN.eachNode([e.script, e.trigger.cond], x => { if (x.var === v.name) x.var = n; }));
      P().hud.forEach(h => { if (h.value === "var:" + v.name) h.value = "var:" + n; });
      v.name = n; changedProject();
    };
    if ($(".vStart", row)) $(".vStart", row).onchange = ev => { v.start = v.type === "string" ? ev.target.value : Number(ev.target.value); changedProject(); };
    if ($(".vStartB", row)) $(".vStartB", row).onchange = ev => { v.start = ev.target.value === "true"; changedProject(); };
    $(".vType", row).onchange = ev => { v.type = ev.target.value; v.start = v.type === "bool" ? false : v.type === "string" ? "" : 0; changedProject(); };
  });
  $$("[data-vdel]", el).forEach(b => b.onclick = () => { P().variables.splice(+b.dataset.vdel, 1); changedProject(); });
  $("#vAdd").onclick = () => { let n = "points", i = 2; while (P().variables.some(v => v.name === n)) n = "points" + i++; P().variables.push({ name: n, start: 0 }); changedProject(); };
  $("#vLives").onclick = () => {
    if (!P().variables.some(v => v.name === "lives")) P().variables.push({ name: "lives", start: 3 });
    const catchEv = P().events.find(e => e.trigger.type === "touch" && (e.trigger.b === "*enemy" || objOf(e.trigger.b)?.kind === "enemy") && e.script.some(a => a.k === "gameOver"));
    if (catchEv) catchEv.script = catchEv.script.filter(a => a.k !== "gameOver").concat([{ k: "change", id: GEN.newId(), var: "lives", value: { k: "num", id: GEN.newId(), v: -1 } }, { k: "resetAll", id: GEN.newId() }]);
    if (!P().events.some(e => e.name === "No lives left")) P().events.push(GEN.upgradeEvent({ id: "e" + Date.now().toString(36), name: "No lives left", trigger: { type: "when", cond: { k: "cmp", a: { k: "var", var: "lives" }, op: "<=", b: { k: "num", v: 0 } } }, script: [{ k: "gameOver", won: false }] }));
    if (!P().hud.some(h => h.value === "var:lives")) P().hud.push({ label: "LIVES", value: "var:lives" });
    toast("3 lives: done. Look at the events.", 3500);
    changedProject();
  };
}

function editStart(el) {
  el.innerHTML = `<h2>start screen</h2><p class="lead">The first screen: the title and the manual with the keys (mandatory in the assignment).</p>
    ${fieldRow("Title", textIn("title", P().title))}
    <div class="field"><label>Lines</label><textarea class="editor" id="sLines" style="min-height:110px">${esc(P().startLines.join("\n"))}</textarea><span></span><span class="hint">One per line. Write every key the player can use.</span></div>
    ${fieldRow("Sound on start", selIn("startSound", P().startSound || "", [["", "none"], ...P().sounds.map(s => [s.name, s.name])]))}
    <h3>Layout</h3><div class="cm-form" id="sLay">
      ${(() => { const L = Object.assign({ logo: true, logoSize: 128, logoY: 150, titleY: 320, firstLineY: 420, lineHeight: 40, titleColor: "Yellow", lineColor: "White", key: "Enter" }, P().startLayout || {});
        return `<label><input type="checkbox" data-lay="logo" ${L.logo ? "checked" : ""}> animated logo</label><label>logo size <input type="number" data-lay="logoSize" value="${L.logoSize}" style="width:70px"></label><label>logo y <input type="number" data-lay="logoY" value="${L.logoY}" style="width:70px"></label>
        <label>title y <input type="number" data-lay="titleY" value="${L.titleY}" style="width:70px"></label><label>first line y <input type="number" data-lay="firstLineY" value="${L.firstLineY}" style="width:70px"></label><label>line height <input type="number" data-lay="lineHeight" value="${L.lineHeight}" style="width:60px"></label>
        <label>title colour ${sel("", L.titleColor, XNA_COLORS.map(c => [c, c]), 'data-lay="titleColor"')}</label><label>lines colour ${sel("", L.lineColor, XNA_COLORS.map(c => [c, c]), 'data-lay="lineColor"')}</label>
        <label>start key ${sel("", L.key, ["Enter", "Space", ...KEYS.filter(k => k !== "Enter" && k !== "Space")].map(k => [k, k]), 'data-lay="key"')}</label>`; })()}
    </div><p class="muted">In pixels, from the top. They become named constants (<code>GameSettings.STARTTITLEY</code>…).</p>
    ${codeSection("Screens/StartScreen.cs", null, "The C# it writes")}`;
  bindFields(el, P());
  $("#sLines").onchange = ev => { P().startLines = ev.target.value.split("\n").map(s => s.trimEnd()).filter(Boolean); changedProject(); };
  $$("[data-lay]", el).forEach(i => i.onchange = () => { P().startLayout = Object.assign({}, P().startLayout, { [i.dataset.lay]: i.type === "checkbox" ? i.checked : i.type === "number" ? Number(i.value) : i.value }); changedProject(); });
  wireCodeLinks(el);
}

function editFiles(el) {
  const content = (S.state && S.state.content) || [];
  el.innerHTML = `<h2>pictures + sounds</h2><p class="lead">Everything in the game's <code>Content</code> folder. Drop a .png or .wav here: it is copied there and added to <code>Content.mgcb</code> for you.</p>
    <div class="drop" id="drop"><h3>Drop .png or .wav files here</h3><p>or <input type="file" id="pickFile" accept=".png,.wav" multiple></p></div>
    <h3>Picture sheets</h3>
    ${P().textures.map((t, i) => `<div class="field" data-ti="${i}"><label>${esc(t.name)}</label><span class="mono">${esc(t.file)}.png · <input type="number" class="tRows" value="${t.rows}" style="width:56px"> rows × <input type="number" class="tCols" value="${t.columns}" style="width:56px"> columns</span><span>${i > 0 ? `<button class="x" data-tdel="${i}">×</button>` : ""}</span></div>`).join("")}
    <h3>Sounds</h3>
    ${P().sounds.map((s, i) => `<div class="field" data-si="${i}"><label>${esc(s.name)}Sound</label><span class="mono">${esc(s.file)}.wav <button class="btn small" data-play="${esc(s.file)}">▶</button></span><span><button class="x" data-sdel="${i}">×</button></span></div>`).join("")}
    <h3>In the Content folder</h3>
    <div class="assetgrid">${content.filter(c => !/\.(mgcb|spritefont)$/.test(c.name)).map(c => `<div class="asset"><div class="th">${/\.png$/i.test(c.name) ? `<img src="/content/${encodeURIComponent(c.name)}" alt="">` : "♪"}</div><div class="meta"><b>${esc(c.name)}</b>${Math.round(c.size / 1024)} KB</div></div>`).join("")}</div>`;
  $$("[data-ti]", el).forEach(row => {
    const t = P().textures[+row.dataset.ti];
    $(".tRows", row).onchange = ev => { t.rows = Math.max(1, +ev.target.value); changedProject(); };
    $(".tCols", row).onchange = ev => { t.columns = Math.max(1, +ev.target.value); changedProject(); };
  });
  $$("[data-tdel]", el).forEach(b => b.onclick = () => {
    const t = P().textures[+b.dataset.tdel];
    if (P().objects.some(o => o.texture === t.name)) { toast("An object still uses this sheet."); return; }
    P().textures.splice(+b.dataset.tdel, 1); changedProject();
  });
  $$("[data-sdel]", el).forEach(b => b.onclick = () => {
    const s = P().sounds[+b.dataset.sdel];
    let plays = P().startSound === s.name; P().events.forEach(e => GEN.eachNode(e.script, n => { if (n.k === "sound" && n.sound === s.name) plays = true; }));
    if (plays) { toast("An event still plays this sound."); return; }
    P().sounds.splice(+b.dataset.sdel, 1); changedProject();
  });
  $$("[data-play]", el).forEach(b => b.onclick = () => new Audio("/content/" + b.dataset.play + ".wav").play());
  const drop = $("#drop");
  drop.ondragover = ev => { ev.preventDefault(); drop.classList.add("over"); };
  drop.ondragleave = () => drop.classList.remove("over");
  drop.ondrop = ev => { ev.preventDefault(); drop.classList.remove("over"); [...ev.dataTransfer.files].forEach(uploadAsset); };
  $("#pickFile").onchange = ev => [...ev.target.files].forEach(uploadAsset);
}

function pascal(file) {
  const s = file.replace(/\.[^.]+$/, "").replace(/[^A-Za-z0-9]+(.)?/g, (m, c) => c ? c.toUpperCase() : "");
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function uploadAsset(file) {
  if (!/\.(png|wav)$/i.test(file.name)) { toast("Only .png and .wav."); return; }
  const name = file.name.toLowerCase().replace(/[^a-z0-9._]/g, "_");
  const reader = new FileReader();
  reader.onload = async () => {
    const data = reader.result.split(",")[1];
    try {
      const r = await api("upload", { name, data });
      if (!r.ok) throw new Error(r.error);
      const base = name.replace(/\.[^.]+$/, "");
      if (/\.png$/.test(name) && !P().textures.some(t => t.file === base)) {
        const img = new Image();
        img.onload = () => { P().textures.push({ name: pascal(base), file: base, rows: Math.max(1, Math.round(img.naturalHeight / 32)), columns: Math.max(1, Math.round(img.naturalWidth / 32)) }); changedProject(); };
        img.src = URL.createObjectURL(file);
      }
      if (/\.wav$/.test(name) && !P().sounds.some(s => s.file === base)) { P().sounds.push({ name: pascal(base), file: base }); changedProject(); }
      toast(esc(name) + " added to Content.");
      await refresh();
    } catch (e) { toast("Upload failed: " + esc(e.message)); }
  };
  reader.readAsDataURL(file);
}

function editSettings(el) {
  const s = P().settings;
  el.innerHTML = `<h2>settings</h2>
    ${fieldRow("High score file", textIn("highscoreFile", s.highscoreFile), "Saved next to the game's .exe.")}
    ${fieldRow("Places in the top", numIn("maxHighscores", s.maxHighscores, 1, 1, 50), "The assignment asks for 10.")}
    ${fieldRow("Longest name", numIn("maxNameLength", s.maxNameLength, 1, 3, 16))}
    ${fieldRow("Name when empty", textIn("defaultPlayerName", s.defaultPlayerName))}
    ${fieldRow("Test key: end the game", selIn("debugKey", s.debugKey || "", [["", "none"], ["G", "G"], ["K", "K"], ["F1", "F1"]]), "Handy while testing the game over screen. Remove it before you hand in, if you like.")}
    ${fieldRow("Enemy base class", textIn("baseName", P().enemyBase.name), "The abstract class every enemy inherits from.")}
    ${fieldRow("Scared picture", numIn("scared", P().enemyBase.scaredSprite, 1, 0, 63), "First of the 2 pictures enemies show when scared.")}
    <h3>Start over</h3><p><button class="btn small" id="resetProject">Reset build to the original PacMan</button> <span class="muted">Your current code stays in the history.</span></p>`;
  bindFields(el, s, (k, v) => {
    if (k === "baseName") { const n = String(v).replace(/[^A-Za-z0-9]/g, ""); if (/^[A-Z]/.test(n) && !objOf(n)) { P().enemyBase.name = n; changedProject(); } else toast("Pick a free class name with a capital."); return false; }
    if (k === "scared") { P().enemyBase.scaredSprite = v; changedProject(); return false; }
  });
  $("#resetProject").onclick = () => { if (!confirm("Reset everything in build to the original PacMan?")) return; S.project = JSON.parse(JSON.stringify(GEN.DEFAULT_PROJECT)); ED.sel = "objects:Player"; changedProject(); };
}

function showAllCode(el) {
  const g = S.gen || generated();
  el.innerHTML = `<h2>all generated code</h2><p class="lead">These files are written by build. The rest of the project (GameObject, SpriteSheet, the screens' base class, the high scores...) is the course code and stays as it is.</p>
    <ul class="rows">${g.files.map(f => `<li><button data-opencode="${esc(f.path)}|1"><span class="sw" style="--c:var(--green)"></span><span><span class="t mono">${esc(f.path)}</span><span class="d">${f.content.split("\n").length} lines · ${f.parts.length} parts explained</span></span></button></li>`).join("")}</ul>
    ${g.constants ? `<h3>Named numbers</h3><table class="legend">${g.constants.map(c => `<tr><td><code>${esc(c.name)}</code></td><td class="mono">${esc(c.value)}</td><td class="muted">${esc(c.group)}</td></tr>`).join("")}</table>` : ""}`;
  wireCodeLinks(el);
}
