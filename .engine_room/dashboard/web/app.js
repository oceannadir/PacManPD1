/* pacman pd1. dashboard */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
const LOUD = ["var(--cobalt)", "var(--pink)", "var(--green)", "var(--yellow)", "var(--orange)"];
const ROLES = ["--cobalt", "--pink", "--green", "--yellow", "--orange"];
const BANK = ["#ff321f", "#ff551f", "#ff7b1f", "#ff9e1f", "#ffc01f", "#ffe51f", "#1ceb2f", "#1ceb6f", "#1cebbc", "#1fedff", "#1fc0ff", "#247af2", "#2458f2", "#7b24f2", "#ff1fef", "#ff1fa6", "#ff1f7a", "#ff1f31"];
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = list => { const l = list.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const lum = hex => { const n = parseInt(hex.slice(1), 16); return 0.2126 * (n >> 16) / 255 + 0.7152 * (n >> 8 & 255) / 255 + 0.0722 * (n & 255) / 255; };

const S = { state: null, file: null, line: null, lesson: 0 };
const LEHO = { course: 33552, V1: 316232, V2: 316331, FINAL: 316333 };

const store = {
  get(k, d) { try { const v = localStorage.getItem("pm_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("pm_" + k, JSON.stringify(v)); } catch (e) {} }
};

async function api(path, body) {
  const r = await fetch("/api/" + path, body === undefined ? {} : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (r.status === 404) throw new Error("the dashboard server is an older version. Click Turn off, then open START.exe again.");
  return r.json();
}

function toast(msg, ms = 2800) {
  const t = $("#toast"); t.innerHTML = msg; t.classList.add("on");
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), ms);
}

function setState(text, bad) {
  const el = $("#savestate"); el.textContent = text; el.classList.toggle("bad", !!bad);
}

// `code` and **bold** in the explanation texts
function md(s) {
  return esc(s || "").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
}

/* ---------------- windows ---------------- */
const SECTIONS = [
  { id: "home", name: "read me" },
  { id: "build", name: "build" },
  { id: "code", name: "the code" },
  { id: "exam", name: "exam quiz" },
  { id: "learn", name: "learn c#" },
  { id: "play", name: "play" },
  { id: "arch", name: "architecture" },
  { id: "history", name: "history" },
  { id: "checklist", name: "leho checklist" }
];

function applyPalette(win) {
  return; // monochrome: the old random palette is off
  const picks = [];
  shuffle(BANK).forEach(col => { if (picks.length < ROLES.length) picks.push(col); });
  shuffle(ROLES).forEach((r, i) => document.documentElement.style.setProperty(r, picks[i]));
  if (win) {
    const accent = pick(BANK);
    win.style.setProperty("--accent", accent);
    if (lum(accent) < 0.42) win.setAttribute("data-dark", ""); else win.removeAttribute("data-dark");
  }
}

/* light / dark */
function applyTheme(t) {
  document.documentElement.setAttribute("data-theme", t);
  const b = $("#themeBtn"); if (b) b.textContent = t === "dark" ? "light" : "dark";
}
function initTheme() {
  const saved = store.get("theme", null);
  applyTheme(saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  const b = $("#themeBtn");
  if (b) b.onclick = () => { const t = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark"; store.set("theme", t); applyTheme(t); };
}

function renderIcons() {
  $("#icons").innerHTML = SECTIONS.map((s, i) =>
    `<button class="icon" data-open="${s.id}">${esc(s.name)}</button>`).join("");
  $$("#icons .icon").forEach(b => b.onclick = () => openWin(b.dataset.open));
}

function openWin(id) {
  $$(".win").forEach(w => w.classList.remove("open"));
  const w = $("#w-" + id);
  applyPalette(w);
  w.classList.add("open");
  $$("#icons .icon").forEach(b => b.setAttribute("aria-current", b.dataset.open === id ? "true" : "false"));
  store.set("win", id);
  if (id !== "play") stopLive();
  ({ home: renderHome, build: renderBuild, code: renderCode, learn: renderLearn, exam: renderExam, play: renderPlay, arch: renderArch, history: renderHistory, checklist: renderChecklist })[id]();
}

function tick() {
  const d = new Date();
  $("#clock").textContent = [d.getHours(), d.getMinutes(), d.getSeconds()].map(n => String(n).padStart(2, "0")).join(":");
}

/* ---------------- state from START.exe ---------------- */
async function refresh(quiet) {
  try {
    S.state = await api("state");
    if (!S.project) {
      try { S.project = S.state.project ? JSON.parse(S.state.project) : null; } catch (e) { S.project = null; }
      if (!S.project) S.project = JSON.parse(JSON.stringify(GEN.DEFAULT_PROJECT));
      const oldFormat = S.project.events.some(e => !Array.isArray(e.script));
      GEN.upgradeProject(S.project);
      // a project from before the block editor: write it once in the new form (same game, block C#)
      if (oldFormat && S.state.project) setTimeout(() => writeProject(), 500);
      if (typeof histReset === "function") histReset();
      S.gen = GEN.generate(S.project);
    }
    const n = S.state.files.length;
    if (!quiet) setState(`${n} .cs files read from ${S.state.projectName}. ${S.state.mirrorCount} saved versions.`);
    if (!quiet && S.state.editedByHand.length) setState(`edited by hand: ${S.state.editedByHand.join(", ")}`);
    return true;
  } catch (e) {
    setState("the dashboard is turned off. Double-click START.exe.", true);
    return false;
  }
}

/* ---------------- home ---------------- */
function renderHome() {
  const final = new Date("2027-01-03T23:59:00+01:00"), days = Math.ceil((final - new Date()) / 864e5);
  const st = typeof exTopicStats === "function" ? exTopicStats() : { good: 0, total: 0 };
  const reqs = window.REQUIREMENTS || [], done = reqs.filter(r => r[1]).length;
  $("#home").innerHTML = `<div class="home">
    <h1>pacman pd1.</h1>
    <p class="lead">Your PacMan for Platform Development 1, and everything around it: build it, play it here, read it line by line, learn the C# behind it, practise for the exam and hand it in.</p>

    <div class="examplan">
      <h2>What you need to pass PD1</h2>
      <div class="steps3">
        <div class="step"><span class="n">1</span><b>The FINAL game on LEHO</b>
          <p>The zip of your game, before <b>January 3rd, 23:59</b>${days > 0 ? ` (${days} day${days > 1 ? "s" : ""} left)` : ""}. It must meet every mandatory spec of the assignment: ${done} of ${reqs.length} are done.</p>
          <div class="row"><button class="btn small" data-go="checklist">See the checklist</button><button class="btn small" id="homeExport">Export for LEHO</button></div></div>
        <div class="step"><span class="n">2</span><b>The theory quiz</b>
          <p>Questions like the ${EXAM.length} of the question bank: types, methods, scope, loops, LINQ, classes and inheritance, memory, exceptions, reading game code. You have <b>${st.good}</b> of ${st.total} right so far.</p>
          <div class="row"><button class="btn small fill" data-go="exam">Practise the quiz</button></div></div>
        <div class="step"><span class="n">3</span><b>Know your own code</b>
          <p>Be able to explain every class of your game: why GameObject is abstract, what polymorphism does in the ghosts, how the high scores are saved. The code window explains every line; the architecture window shows how the classes talk to each other.</p>
          <div class="row"><button class="btn small" data-go="code">The code</button><button class="btn small" data-go="arch">Architecture</button><button class="btn small" data-go="learn">Learn C#</button></div></div>
      </div>
      <p class="muted" style="font-size:12px;margin-top:8px">The exact day and room of the exam are in your exam schedule (TimeEdit / LEHO).</p>
    </div>

    <div class="paths">
      <button class="door" data-go="build"><div class="photo" style="background:var(--yellow)"></div><div class="t"><b>build</b><span>Objects, the map, the HUD, and events made of blocks, like Scratch. Every block is also C#.</span></div></button>
      <button class="door" data-go="play"><div class="photo" style="background:var(--green)"></div><div class="t"><b>play</b><span>Your game running right here; it restarts with every change. See what runs, live.</span></div></button>
      <button class="door" data-go="code"><div class="photo" style="background:var(--pink)"></div><div class="t"><b>the code</b><span>Click any line: what it does, and what the block around it is for.</span></div></button>
    </div>
    <h3 style="margin-top:34px">How it works</h3>
    <ul class="rules">
      <li><b>START.exe</b> opens this page. It is a small server on your own computer; nothing goes online.</li>
      <li><b>build</b> writes the C# of your game into the real project. <b>Open in Visual Studio</b> opens it; you can always edit the code by hand, build notices it and never overwrites your edit without asking.</li>
      <li><b>play</b> runs the game in the browser for fast trying. <b>Play the game</b> (top right) builds the real C# with dotnet and starts it; build errors show up with the file and the line.</li>
      <li><b>Export for LEHO</b> makes the zip with the exact name LEHO asks for, without the dashboard, and puts it in your Downloads folder.</li>
      <li>Everything else lives in the folder <code>.engine_room</code>: the game project (<code>game</code>) and this dashboard. Every version of every .cs file is kept there too, so nothing you write is ever lost.</li>
      <li><b>Turn off</b> stops the server. START.exe starts it again.</li>
    </ul>
  </div>`;
  $$("[data-go]", $("#home")).forEach(b => b.onclick = () => openWin(b.dataset.go));
  $("#homeExport").onclick = () => $("#exportBtn").click();
}

/* ---------------- the code ---------------- */
const KW = new Set("abstract as base bool break case catch char class const continue default do double else enum false float for foreach if in int interface internal is long namespace new null object out override private protected public readonly ref return sealed static string struct switch this throw true try typeof uint using var virtual void while get set".split(" "));
function highlight(line) {
  const re = /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)')|(\b\d+\.?\d*f?\b)|([A-Za-z_]\w*)|([^/"'\w]+|.)/g;
  let out = "", m;
  while ((m = re.exec(line)) !== null) {
    if (m[0] === "") { re.lastIndex++; continue; }
    const t = esc(m[0]);
    if (m[1]) out += `<span class="cm">${t}</span>`;
    else if (m[2]) out += `<span class="str">${t}</span>`;
    else if (m[3]) out += `<span class="num">${t}</span>`;
    else if (m[4] && KW.has(m[4])) out += `<span class="kw">${t}</span>`;
    else if (m[4] && /^[A-Z]/.test(m[4])) out += `<span class="ty">${t}</span>`;
    else out += t;
  }
  return out;
}

function fileText(path) {
  const f = S.state && S.state.files.find(x => x.path === path);
  return f ? f.content.replace(/\r\n/g, "\n") : "";
}

// the important parts of a file (written in data/explanations.js) and the line each one starts on
function generatedParts(path) {
  const f = S.gen && S.gen.files.find(x => x.path === path);
  if (!f || f.content.replace(/\r/g, "") !== fileText(path)) return null;
  return f.parts;
}
function segments(path) {
  const gp = generatedParts(path);
  const ex = gp ? { sections: gp } : (window.EXPLANATIONS || {})[path];
  if (!ex) return [];
  const lines = fileText(path).split("\n");
  const found = ex.sections.map(s => ({ ...s, start: lines.findIndex(l => l.includes(s.anchor)) + 1 })).filter(s => s.start > 0).sort((a, b) => a.start - b.start);
  found.forEach((s, i) => s.end = i + 1 < found.length ? found[i + 1].start - 1 : lines.length);
  return found;
}

function renderCode() {
  if (!S.state) return;
  const files = S.state.files.map(f => f.path).sort((a, b) => (a.includes("/") - b.includes("/")) || a.localeCompare(b));
  if (!S.file || !files.includes(S.file)) S.file = store.get("file", "Screens/PlayScreen.cs");
  if (!files.includes(S.file)) S.file = files[0];
  let dir = null, html = "";
  files.forEach(p => {
    const d = p.includes("/") ? p.split("/")[0] : "project";
    if (d !== dir) { html += `<li class="dir">${esc(d)}</li>`; dir = d; }
    const explained = (window.EXPLANATIONS && EXPLANATIONS[p]) || generatedParts(p);
    html += `<li><button data-file="${esc(p)}" aria-current="${p === S.file}"><span class="dotm" style="--c:${explained ? "var(--green)" : "#ddd"}"></span>${esc(p.split("/").pop())}</button></li>`;
  });
  $("#fileList").innerHTML = `<ul class="files">${html}</ul>`;
  $$("#fileList [data-file]").forEach(b => b.onclick = () => { S.file = b.dataset.file; S.line = null; store.set("file", S.file); renderCode(); });

  $("#codePath").textContent = S.state.projectName + "\\" + S.file.replace(/\//g, "\\");
  const lines = fileText(S.file).split("\n");
  const segs = segments(S.file);
  $("#src").innerHTML = lines.map((t, i) => {
    const n = i + 1, starts = segs.some(s => s.start === n);
    return `${starts ? '<span class="anchor"></span>' : ""}<span class="ln" data-n="${n}"><i>${n}</i>${highlight(t) || " "}</span>`;
  }).join("");
  $$("#src .ln").forEach(l => l.onclick = () => selectLine(+l.dataset.n));
  selectLine(S.line || (segs[0] ? segs[0].start : 1), true);
}

function selectLine(n, scroll) {
  S.line = n;
  const lines = fileText(S.file).split("\n");
  const segs = segments(S.file);
  const seg = segs.find(s => n >= s.start && n <= s.end);
  $$("#src .ln").forEach(l => {
    const k = +l.dataset.n;
    l.classList.toggle("sel", k === n);
    l.classList.toggle("seg", !!seg && k >= seg.start && k <= seg.end && k !== n);
  });
  if (scroll) { const l = $(`#src .ln[data-n="${n}"]`); if (l) l.scrollIntoView({ block: "center" }); }
  const text = lines[n - 1] || "";
  const gp = generatedParts(S.file);
  const ex = gp ? { summary: "Written by build, from your objects and events. Change it in build, or by hand in Visual Studio.", sections: gp } : (window.EXPLANATIONS || {})[S.file];
  const lineText = explainCsLine(text);
  $("#explain").innerHTML = `<input class="search" id="csearch" placeholder="find in this file" aria-label="Find in this file">
    ${ex && !seg ? `<h3>${esc(S.file.split("/").pop())}</h3><p>${md(ex.summary)}</p>` : ""}
    <div class="line">line ${n}: ${esc(text.trim()) || "(empty line)"}</div>
    ${lineText ? `<h3>This line</h3><p>${lineText}</p>` : ""}
    ${seg ? `<h3>This part <span class="muted" style="font-family:var(--sans);font-size:12px">lines ${seg.start}–${seg.end}</span></h3>
      <div class="segtitle">${esc(seg.title)}</div><p>${md(seg.text)}</p>
      ${seg.basic ? `<div class="trick" style="--c:#fff9d6"><b>From zero</b>${md(seg.basic)}</div>` : ""}
      ${seg.how && seg.how.length ? `<h3>Change it</h3><ul>${seg.how.map(h => `<li>${md(h)}</li>`).join("")}</ul>` : ""}` : ""}
    ${ex && ex.concepts ? `<h3>In this file</h3><ul>${ex.concepts.map(x => `<li>${md(x)}</li>`).join("")}</ul>` : ""}
    ${segs.length ? `<h3>Parts of this file</h3><ul>${segs.map(s => `<li><a href="#" data-jump="${s.start}">${esc(s.title)}</a></li>`).join("")}</ul>` : ""}`;
  $$("[data-jump]").forEach(a => a.onclick = e => { e.preventDefault(); selectLine(+a.dataset.jump, true); });
  $("#csearch").onkeydown = e => {
    if (e.key !== "Enter" || !e.target.value) return;
    const q = e.target.value.toLowerCase();
    let i = lines.findIndex((l, k) => k + 1 > n && l.toLowerCase().includes(q));
    if (i < 0) i = lines.findIndex(l => l.toLowerCase().includes(q));
    if (i >= 0) selectLine(i + 1, true); else toast("Not in this file.");
  };
}

/* ---------------- play + profile ---------------- */
let building = false;
async function play() {
  if (building) return;
  building = true;
  const b = $("#playBtn"); b.disabled = true; b.textContent = "Building...";
  toast("Building the game with dotnet. The first time takes a minute.", 60000);
  try {
    const r = await api("play", {});
    S.lastBuild = r;
    if (r.ok) { toast(`Built in ${(r.ms / 1000).toFixed(1)} s. The game is starting.`); openWin("play"); }
    else { toast("The build failed. The errors are in the play window.", 5000); openWin("play"); }
  } catch (e) { toast("The dashboard is turned off. Double-click START.exe."); }
  finally { building = false; b.disabled = false; b.textContent = "Play the game"; if ($("#w-play").classList.contains("open")) renderPlay(); }
}

/* ---------------- checklist ---------------- */
function renderChecklist() {
  const reqs = window.REQUIREMENTS || [];
  $("#checklist").innerHTML = `<h2>leho checklist</h2>
    <p class="lead">The mandatory specifications from <code>10_11_12_PlatDev1_Final.docx</code> on LEHO.</p>
    <ul class="reqs">${reqs.map(([t, ok]) => `<li><span class="box ${ok ? "ok" : ""}">${ok ? "✓" : ""}</span>${esc(t)}</li>`).join("")}</ul>
    <h3>Hand-in</h3>
    <p>One zip per version, named <code>1DAExx_PD1Game_V1_name_firstname</code> (then V2, then FINAL, at the latest January 3rd, 23:59). <b>Export for LEHO</b> makes it for you.</p>`;
}

/* ---------------- export for LEHO ---------------- */
function defaultVersion() {
  const now = new Date();
  if (now < new Date("2026-12-07T23:59:59+01:00")) return "V1";
  if (now < new Date("2026-12-14T23:59:59+01:00")) return "V2";
  return "FINAL";
}

function exportName(f) {
  const clean = s => (s || "").trim().replace(/\s+/g, "-").replace(/[^A-Za-z0-9\-À-ž]/g, "");
  return `${clean(f.prefix)}${clean(f.group)}_PD1Game_${f.version}_${clean(f.lastName) || "name"}_${clean(f.firstName) || "firstname"}`;
}

function openExport() {
  const saved = (S.state && S.state.student) || store.get("student", {});
  const f = { firstName: "", lastName: "", prefix: "1DAE", group: "", version: defaultVersion(), ...saved };
  f.version = defaultVersion();
  const body = $("#exportBody");
  body.innerHTML = `<h2 id="exTitle">export for leho</h2>
    <p>A zip with your <code>.sln</code> and the game project, without the dashboard, <code>bin</code> and <code>obj</code>. Named exactly the way the assignment asks.</p>
    <div class="grid2">
      <label>First name<input id="exFirst" value="${esc(f.firstName)}" autocomplete="given-name"></label>
      <label>Last name<input id="exLast" value="${esc(f.lastName)}" autocomplete="family-name"></label>
      <label>Year + profile<input id="exPrefix" value="${esc(f.prefix)}" placeholder="1DAE"></label>
      <label>Group number<input id="exGroup" value="${esc(f.group)}" placeholder="17" inputmode="numeric"></label>
      <label>Version<select id="exVersion">${["V1", "V2", "FINAL"].map(v => `<option ${v === f.version ? "selected" : ""}>${v}</option>`).join("")}</select></label>
    </div>
    <p class="muted" style="font-size:12px;margin-top:8px">Year + profile is the start of your class code on LEHO, like <code>1DAE</code> in 1DAE17. If you changed group or profile, use the code your teacher gave you, not the one of your old group.</p>
    <div class="namepreview" id="exPreview"></div>
    <div id="exResult"></div>
    <div class="actions"><button class="btn" id="exCancel">Close</button><button class="btn fill" id="exGo">Make the zip</button></div>`;
  const read = () => ({ firstName: $("#exFirst").value, lastName: $("#exLast").value, prefix: $("#exPrefix").value, group: $("#exGroup").value, version: $("#exVersion").value });
  const update = () => { $("#exPreview").textContent = exportName(read()) + ".zip"; };
  $$("input,select", body).forEach(i => i.oninput = update);
  update();
  $("#exCancel").onclick = () => $("#exportModal").classList.remove("on");
  $("#exGo").onclick = async () => {
    const data = read();
    if (!data.firstName.trim() || !data.lastName.trim() || !data.prefix.trim() || !data.group.trim()) { toast("Fill in every field."); return; }
    store.set("student", data);
    $("#exGo").disabled = true; $("#exGo").textContent = "Zipping...";
    try {
      const r = await api("export", data);
      if (!r.ok) throw new Error(r.error);
      $("#exResult").innerHTML = `<div class="panel" style="margin-top:12px"><b>${esc(r.name)}.zip</b> is ready, in your <b>Downloads</b> folder.
        <ul class="filelist">${r.files.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
        <p style="margin-top:10px">Upload it on LEHO: Platform Development 1 → Project PacMan → <code>project_handin_${esc(data.version)}</code>.</p>
        <div class="actions" style="justify-content:flex-start"><button class="btn" id="exFolder">Show it in Explorer</button>
        <a class="btn" target="_blank" rel="noopener" href="https://leho-howest.instructure.com/courses/${LEHO.course}/assignments/${LEHO[data.version]}">Open the LEHO assignment</a></div></div>`;
      $("#exFolder").onclick = () => api("explorer", { path: r.zip });
    } catch (e) { toast("Export failed: " + esc(e.message), 5000); }
    finally { $("#exGo").disabled = false; $("#exGo").textContent = "Make the zip"; }
  };
  applyPalette($("#exportModal .modal"));
  $("#exportModal").classList.add("on");
  $("#exFirst").focus();
}

/* ---------------- boot ---------------- */
async function boot() {
  renderIcons(); initTheme();
  tick(); setInterval(tick, 1000);
  $("#playBtn").onclick = play;
  $("#vsBtn").onclick = () => api("vs", {}).then(r => toast(r.ok ? "Opening Visual Studio." : esc(r.error))).catch(() => toast("The dashboard is turned off."));
  $("#exportBtn").onclick = openExport;
  $("#quitBtn").onclick = async () => { try { await api("quit", {}); } catch (e) {} setState("turned off. Double-click START.exe to start it again.", true); toast("The dashboard is off."); };
  $("#exportModal").onclick = e => { if (e.target.id === "exportModal") $("#exportModal").classList.remove("on"); };
  document.addEventListener("keydown", e => { if (e.key === "Escape") $("#exportModal").classList.remove("on"); });
  await refresh();
  ED.sel = store.get("bsel", ED.sel);
  openWin(store.get("win", "home"));
  setInterval(async () => {
    if (document.hidden) return;
    const before = S.state && S.state.files.map(f => f.path + f.modified).join();
    await refresh(true);
    const after = S.state && S.state.files.map(f => f.path + f.modified).join();
    if (before !== after && $("#w-code").classList.contains("open")) renderCode();
  }, 3000);
}
boot();
