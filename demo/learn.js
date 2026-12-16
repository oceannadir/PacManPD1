/* =====================================================================
   learn c#: lessons (data/basics.js, data/tutorials.js) and exercises
   (data/exercises.js) that compile with dotnet on your own computer.
   ===================================================================== */
const inl = s => esc(s).replace(/\[\[(.+?)\]\]/g, "<code>$1</code>").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");

function mdx(src) {
  const lines = String(src).replace(/^\n+|\n+$/g, "").split("\n");
  let h = "", i = 0;
  const para = [];
  const flush = () => { if (para.length) { h += "<p>" + inl(para.join(" ")) + "</p>"; para.length = 0; } };
  while (i < lines.length) {
    const l = lines[i];
    if (/^(```|~~~)/.test(l)) {
      flush(); const code = []; i++;
      while (i < lines.length && !/^(```|~~~)/.test(lines[i])) code.push(lines[i++]);
      i++;
      h += `<div class="codebox plain"><pre>${code.map(c => `<span class="ln">${highlight(c) || " "}</span>`).join("")}</pre></div>`;
      continue;
    }
    const blk = l.match(/^:::(basic|best|warn)\s*(.*)$/);
    if (blk) {
      flush(); const inner = []; i++;
      while (i < lines.length && !/^:::\s*$/.test(lines[i])) inner.push(lines[i++]);
      i++;
      const label = blk[2] || { basic: "In plain words", best: "Best practice", warn: "Watch out" }[blk[1]];
      h += `<div class="trick ${blk[1]}" style="--c:${blk[1] === "warn" ? "#ffe2d6" : blk[1] === "best" ? "#eafff0" : "#fff9d6"}"><b>${esc(label)}</b>${mdx(inner.join("\n"))}</div>`;
      continue;
    }
    const fig = l.match(/^:::fig\s+(\S+)/);
    if (fig) { flush(); h += `<div class="fig" data-fig="${esc(fig[1])}"></div>`; i++; continue; }
    if (/^### /.test(l)) { flush(); h += "<h3>" + inl(l.slice(4)) + "</h3>"; i++; continue; }
    if (/^## /.test(l)) { flush(); h += "<h3 class='big'>" + inl(l.slice(3)) + "</h3>"; i++; continue; }
    if (/^> /.test(l)) { flush(); h += "<div class='memory'>" + inl(l.slice(2)) + "</div>"; i++; continue; }
    if (/^\|/.test(l)) {
      flush(); const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = r => r.replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, "|"));
      h += "<table class='legend'><tr>" + cells(rows[0]).map(c => "<th>" + inl(c) + "</th>").join("") + "</tr>";
      rows.slice(2).forEach(r => h += "<tr>" + cells(r).map(c => "<td>" + inl(c) + "</td>").join("") + "</tr>");
      h += "</table>"; continue;
    }
    if (/^(- |\d+\. )/.test(l)) {
      flush(); const ol = /^\d+\. /.test(l); const items = [];
      while (i < lines.length && /^(- |\d+\. )/.test(lines[i])) items.push(lines[i++].replace(/^(- |\d+\. )/, ""));
      h += (ol ? "<ol class='steps'>" : "<ul class='steps'>") + items.map(x => "<li>" + inl(x) + "</li>").join("") + (ol ? "</ol>" : "</ul>"); continue;
    }
    if (!l.trim()) { flush(); i++; continue; }
    para.push(l); i++;
  }
  flush();
  return h;
}

const LEARN = { tab: "lessons", lesson: null, ex: null };

function lessonGroups() { return [].concat(window.TUTORIALS_BASICS || [], window.TUTORIALS || []); }

function renderLearn() {
  const groups = lessonGroups();
  const all = groups.flatMap(g => g.items);
  const EX = window.EXERCISES || [];
  const done = store.get("solved", {});
  const read = store.get("read", {});
  if (!LEARN.lesson || !all.find(t => t.id === LEARN.lesson)) LEARN.lesson = store.get("lesson", all[0] && all[0].id);
  const side = LEARN.tab === "lessons"
    ? groups.map(g => `<div class="sidehead">${esc(g.group)}</div><ul class="rows">${g.items.map(it => `<li><button data-lesson="${it.id}" aria-current="${it.id === LEARN.lesson}"><span class="sw" style="--c:${read[it.id] ? "var(--green)" : "#fff"}"></span><span class="t" style="font-weight:400">${esc(it.title)}</span></button></li>`).join("")}</ul>`).join("")
    : [...new Set(EX.map(e => e.chapter))].map(ch => `<div class="sidehead">${esc(ch)}</div><ul class="rows">${EX.filter(e => e.chapter === ch).map(e => `<li><button data-ex="${e.id}" aria-current="${e.id === LEARN.ex}"><span class="sw" style="--c:${done[e.id] ? "var(--green)" : "#fff"}"></span><span><span class="t" style="font-weight:400">${esc(e.title)}</span><span class="d">${e.kind === "quiz" ? "what does it print?" : e.kind === "play" ? "sandbox" : "write the code"} · ${"●".repeat(e.level || 1)}</span></span></button></li>`).join("")}</ul>`).join("");
  const solvedCount = EX.filter(e => done[e.id]).length, readCount = all.filter(t => read[t.id]).length;
  $("#learn").innerHTML = `<div class="buildgrid"><aside class="side">
      <div class="tabs"><button data-tab="lessons" aria-pressed="${LEARN.tab === "lessons"}">lessons <span class="muted">${readCount}/${all.length}</span></button><button data-tab="exercises" aria-pressed="${LEARN.tab === "exercises"}">exercises <span class="muted">${solvedCount}/${EX.length}</span></button></div>
      ${side}</aside><div class="bmain" id="learnMain"></div></div>`;
  $$("#learn [data-tab]").forEach(b => b.onclick = () => { LEARN.tab = b.dataset.tab; if (LEARN.tab === "exercises" && !LEARN.ex) LEARN.ex = EX[0] && EX[0].id; renderLearn(); });
  $$("#learn [data-lesson]").forEach(b => b.onclick = () => { LEARN.lesson = b.dataset.lesson; store.set("lesson", LEARN.lesson); renderLearn(); });
  $$("#learn [data-ex]").forEach(b => b.onclick = () => { LEARN.ex = b.dataset.ex; LEARN.tab = "exercises"; renderLearn(); });
  if (LEARN.tab === "lessons") renderLesson(all.find(t => t.id === LEARN.lesson), groups);
  else renderExercise(EX.find(e => e.id === LEARN.ex) || EX[0]);
}

// the drawings of data/visuals.js go in after the first section of the lesson
function withExtra(t) {
  const extra = (window.LESSON_EXTRA || {})[t.id];
  if (!extra) return t.md;
  const md = String(t.md), first = md.indexOf("\n## "), second = first >= 0 ? md.indexOf("\n## ", first + 4) : -1;
  return second > 0 ? md.slice(0, second) + "\n\n" + extra + "\n" + md.slice(second) : md + "\n\n" + extra;
}
function renderLesson(t, groups) {
  if (!t) return;
  const EX = window.EXERCISES || [];
  const g = groups.find(x => x.items.includes(t));
  const all = groups.flatMap(x => x.items), idx = all.indexOf(t);
  $("#learnMain").innerHTML = `<p class="muted mono">${esc(g ? g.group : "")}</p><h2>${esc(t.title)}</h2>
    <div class="lessonbody">${mdx(withExtra(t))}</div>
    ${t.ex && t.ex.length ? `<h3>Practise it</h3><div class="row">${t.ex.map(id => { const e = EX.find(x => x.id === id); return e ? `<button class="btn small" data-goex="${id}">${esc(e.title)}</button>` : ""; }).join("")}</div>` : ""}
    <div class="row" style="margin-top:26px">${idx > 0 ? `<button class="btn" data-lessonnav="${all[idx - 1].id}">← ${esc(all[idx - 1].title)}</button>` : ""}<span class="sp" style="flex:1"></span>${idx < all.length - 1 ? `<button class="btn fill" data-lessonnav="${all[idx + 1].id}">${esc(all[idx + 1].title)} →</button>` : ""}</div>`;
  mountFigs($("#learnMain"));
  const read = store.get("read", {}); read[t.id] = true; store.set("read", read);
  $$("[data-goex]").forEach(b => b.onclick = () => { LEARN.ex = b.dataset.goex; LEARN.tab = "exercises"; renderLearn(); });
  $$("[data-lessonnav]").forEach(b => b.onclick = () => { LEARN.lesson = b.dataset.lessonnav; store.set("lesson", LEARN.lesson); renderLearn(); $("#learnMain").scrollTop = 0; });
}

/* ------------------------------------------------------------ exercises */
const HARNESS_HEAD = "using System; using System.Collections.Generic; using System.Linq; using System.Text; using System.IO;\n";
function buildSource(e, code) {
  if (e.kind === "play") return { src: HARNESS_HEAD + "public static class __P { public static void Main() {\n" + code + "\n} }\n", offset: 2 };
  const tests = (e.tests || []).map(([name, stmt]) => `        try { ${stmt} } catch (Exception __ex) { Check(${JSON.stringify(name)}, false, __ex.GetType().Name + ": " + __ex.Message); }`).join("\n");
  const harness = `
public static class __T
{
    static int __p = 0, __f = 0;
    static void Check(string name, bool ok, string got = "") { if (ok) { __p++; Console.WriteLine("PASS|" + name); } else { __f++; Console.WriteLine("FAIL|" + name + "|" + got); } }
    static string Fmt(object o) => o is string s ? "\\"" + s + "\\"" : o is char ch ? "'" + ch + "'" : (o is System.Collections.IEnumerable en ? "[" + string.Join(", ", en.Cast<object>()) + "]" : (o?.ToString() ?? "null"));
    static void Eq<T>(string name, T expected, T actual) => Check(name, EqualityComparer<T>.Default.Equals(expected, actual), "expected " + Fmt(expected) + ", got " + Fmt(actual));
    static void EqSeq<T>(string name, IEnumerable<T> expected, IEnumerable<T> actual) => Check(name, actual != null && expected.SequenceEqual(actual), "expected " + Fmt(expected) + ", got " + Fmt(actual));
    static bool Throws(Action a) { try { a(); return false; } catch { return true; } }
    public static void Main()
    {
${tests}
        Console.WriteLine("RESULT|" + __p + "|" + (__p + __f));
    }
}
`;
  return { src: HARNESS_HEAD + code + "\n" + harness, offset: 1 };
}

function renderExercise(e) {
  if (!e) return;
  LEARN.ex = e.id;
  const main = $("#learnMain");
  if (e.kind === "quiz") {
    main.innerHTML = `<p class="muted mono">${esc(e.chapter)} · what does it print?</p><h2>${esc(e.title)}</h2>
      ${codeBox(e.code)}<div class="quiz">${e.options.map((o, i) => `<button data-i="${i}">${esc(o)}</button>`).join("")}</div><div id="qExp"></div>`;
    $$(".quiz button", main).forEach(b => b.onclick = () => {
      const i = +b.dataset.i, ok = i === e.answer;
      $$(".quiz button", main).forEach(x => x.classList.remove("right", "wrong"));
      b.classList.add(ok ? "right" : "wrong");
      if (!ok) $(`.quiz button[data-i="${e.answer}"]`, main).classList.add("right");
      $("#qExp").innerHTML = `<div class="memory">${ok ? "<b>Right.</b> " : "<b>Not quite.</b> "}${inl(e.explain)}</div>`;
      if (ok) { const s = store.get("solved", {}); s[e.id] = true; store.set("solved", s); }
    });
    return;
  }
  const saved = store.get("code." + e.id, null);
  main.innerHTML = `<p class="muted mono">${esc(e.chapter)}</p><h2>${esc(e.title)}</h2>
    <div class="lessonbody">${mdx(e.task)}</div>
    ${e.tests ? `<h3>The tests</h3><ul class="steps">${e.tests.map(t => `<li>${esc(t[0])}</li>`).join("")}</ul>` : ""}
    <textarea class="editor" id="exEd" spellcheck="false" style="min-height:260px">${esc(saved !== null ? saved : e.starter)}</textarea>
    <div class="row"><button class="btn fill" id="exRun">Run</button><span class="muted">Ctrl + Enter · the first run takes 10–30 s</span>
      <span style="flex:1"></span>${e.hint ? '<button class="btn small" id="exHint">hint</button>' : ""}${e.solution ? '<button class="btn small" id="exSol">solution</button>' : ""}<button class="btn small" id="exReset">reset</button></div>
    <div id="exExtra"></div>
    <div class="log" id="exOut" style="margin-top:12px">Press Run. The result appears here.</div>`;
  const ed = $("#exEd");
  ed.oninput = () => store.set("code." + e.id, ed.value);
  ed.onkeydown = ev => {
    if (ev.key === "Tab") { ev.preventDefault(); ed.setRangeText("    ", ed.selectionStart, ed.selectionEnd, "end"); ed.oninput(); }
    else if (ev.key === "Enter" && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); run(); }
    else if (ev.key === "Enter") {
      ev.preventDefault(); const s = ed.selectionStart, line = ed.value.slice(0, s).split("\n").pop();
      let ind = (line.match(/^\s*/) || [""])[0]; if (/\{\s*$/.test(line)) ind += "    ";
      ed.setRangeText("\n" + ind, s, ed.selectionEnd, "end"); ed.oninput();
    }
  };
  if ($("#exHint")) $("#exHint").onclick = () => $("#exExtra").innerHTML = `<div class="memory">${inl(e.hint)}</div>`;
  if ($("#exSol")) $("#exSol").onclick = () => $("#exExtra").innerHTML = `<h3>One possible solution</h3>${codeBox(e.solution)}`;
  $("#exReset").onclick = () => { ed.value = e.starter; ed.oninput(); };
  $("#exRun").onclick = run;
  async function run() {
    const btn = $("#exRun"); btn.disabled = true; btn.textContent = "Compiling...";
    const { src, offset } = buildSource(e, ed.value);
    const userLines = ed.value.split("\n").length;
    const out = $("#exOut");
    let res;
    try { res = await api("run", { source: src }); }
    catch (err) { res = { ok: false, stage: "server", errors: [{ message: "The dashboard is turned off. Double-click START.exe." }] }; }
    btn.disabled = false; btn.textContent = "Run";
    if (res.stage === "compile" || res.stage === "server") {
      const errs = (res.errors || []).map(er => {
        const ln = (er.line || 0) - offset;
        if (ln >= 1 && ln <= userLines) return `<span class="err">line ${ln} · ${esc(er.code || "")} · ${esc(er.message)}</span>`;
        return `<span class="err">${esc(er.code || "")} ${esc(er.message)}</span> (in the tests: check the names of the classes and methods they ask for)`;
      });
      out.innerHTML = "doesn't compile\n" + (errs.join("\n") || esc(res.output || ""));
      return;
    }
    let h = "", result = null;
    (res.output || "").split(/\r?\n/).filter(Boolean).forEach(l => {
      if (l.startsWith("PASS|")) h += `✓ ${esc(l.slice(5))}\n`;
      else if (l.startsWith("FAIL|")) { const [, n, g] = l.split("|"); h += `<span class="err">✕ ${esc(n)}${g ? " — " + esc(g) : ""}</span>\n`; }
      else if (l.startsWith("RESULT|")) { const [, p, t] = l.split("|"); result = [+p, +t]; }
      else h += esc(l) + "\n";
    });
    if (res.timedOut) h += `<span class="err">It ran for more than 8 seconds and was stopped. An endless loop?</span>\n`;
    if (res.stderr) h += `<span class="err">${esc(res.stderr)}</span>\n`;
    if (result) {
      h += `\n${result[0]} / ${result[1]} tests passed`;
      if (result[0] === result[1] && result[1] > 0) { const s = store.get("solved", {}); s[e.id] = true; store.set("solved", s); toast("Solved: <b>" + esc(e.title) + "</b>"); }
    }
    out.innerHTML = h || "(no output)";
  }
}
