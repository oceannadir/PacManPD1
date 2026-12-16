/* =====================================================================
   exam quiz: the PD1 question bank (data/exam.js) to practise.
   Modes: a mock exam (random mix), one topic, my mistakes, and the
   "write it" questions as flashcards. Your results stay in this browser.
   ===================================================================== */
const EX = { mode: null, list: [], i: 0, answered: null, right: 0, order: [] };
const exStats = () => store.get("examStats", {});
function exSave(id, ok) { const s = exStats(); const x = s[id] || { r: 0, w: 0 }; ok ? x.r++ : x.w++; x.last = ok; s[id] = x; store.set("examStats", s); }
const exShuffle = a => { const l = a.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

function exTopicStats(topic) {
  const s = exStats(), qs = EXAM.filter(q => !topic || q.topic === topic);
  const seen = qs.filter(q => s[q.id]), good = qs.filter(q => s[q.id] && s[q.id].last);
  return { total: qs.length, seen: seen.length, good: good.length };
}

function renderExam() {
  const el = $("#exam");
  if (EX.mode) return exQuestion();
  const all = exTopicStats(), s = exStats();
  const wrong = EXAM.filter(q => s[q.id] && !s[q.id].last);
  el.innerHTML = `<div class="ex-home">
    <h2>exam quiz</h2>
    <p class="lead">The PD1 exam has a theory quiz. These are the ${EXAM.length} questions of the question bank (<code>PD1.pdf</code>), with the bank's answers and a short <b>why</b> for each one. Your results stay in this browser.</p>
    <div class="ex-big">
      <div><b>${all.good}</b> / ${all.total}<span>right the last time</span></div>
      <div><b>${all.seen}</b><span>questions tried</span></div>
      <div><b>${wrong.length}</b><span>to practise again</span></div>
    </div>
    <div class="row" style="margin:18px 0 26px">
      <button class="btn fill" data-exstart="mock">Mock exam: 25 random questions</button>
      <button class="btn" data-exstart="wrong" ${wrong.length ? "" : "disabled"}>My mistakes (${wrong.length})</button>
      <button class="btn" data-exstart="code">Write-the-code cards (${EXAM.filter(q => q.kind === "code").length})</button>
      <button class="btn" data-exstart="all">Everything, in order</button>
    </div>
    <h3>By topic</h3>
    <div class="ex-topics">${Object.entries(EXAM_TOPICS).map(([k, t]) => {
      const st = exTopicStats(k);
      return `<button class="ex-topic" data-exstart="topic:${k}"><b>${esc(t)}</b><span class="ex-bar"><i style="width:${st.total ? Math.round(st.good / st.total * 100) : 0}%"></i></span><span class="muted">${st.good} / ${st.total} right</span></button>`;
    }).join("")}</div>
    <p class="muted" style="margin-top:18px;font-size:12px">Keys: <b>1–4</b> pick an answer, <b>T</b> / <b>F</b> true or false, <b>Enter</b> next question. <button class="linkbtn" id="exReset">Forget my results</button></p>
  </div>`;
  $$("[data-exstart]", el).forEach(b => b.onclick = () => exStart(b.dataset.exstart));
  $("#exReset").onclick = () => { if (confirm("Forget every quiz result?")) { store.set("examStats", {}); renderExam(); } };
}

function exStart(mode) {
  const s = exStats();
  let list;
  if (mode === "mock") list = exShuffle(EXAM.filter(q => q.kind !== "code")).slice(0, 25);
  else if (mode === "wrong") list = exShuffle(EXAM.filter(q => s[q.id] && !s[q.id].last));
  else if (mode === "code") list = exShuffle(EXAM.filter(q => q.kind === "code"));
  else if (mode.startsWith("topic:")) list = exShuffle(EXAM.filter(q => q.topic === mode.slice(6)));
  else list = EXAM.slice();
  Object.assign(EX, { mode, list, i: 0, answered: null, right: 0 });
  exQuestion();
}

function exQuestion() {
  const el = $("#exam");
  if (EX.i >= EX.list.length) return exEnd();
  const q = EX.list[EX.i];
  EX.answered = null;
  let answers = "";
  if (q.kind === "tf") answers = `<div class="ex-opts tf"><button class="ex-opt" data-ans="true"><kbd>T</kbd> True</button><button class="ex-opt" data-ans="false"><kbd>F</kbd> False</button></div>`;
  else if (q.kind === "mc") { EX.order = exShuffle([q.a, ...q.wrong]); answers = `<div class="ex-opts">${EX.order.map((o, i) => `<button class="ex-opt" data-ans="${i}"><kbd>${i + 1}</kbd> ${inl(o)}</button>`).join("")}</div>`; }
  else answers = `<textarea class="editor ex-write" id="exWrite" placeholder="Write it here (or on paper), then compare." spellcheck="false"></textarea><div class="row"><button class="btn fill" id="exReveal">Show the answer</button></div>`;
  el.innerHTML = `<div class="ex-q">
    <div class="ex-top"><button class="btn small" id="exBack">← back</button><span class="muted">${EX.i + 1} / ${EX.list.length} · ${esc(EXAM_TOPICS[q.topic])}</span><span class="ex-score">${EX.right} right</span></div>
    <div class="ex-progress"><i style="width:${EX.i / EX.list.length * 100}%"></i></div>
    <div class="ex-text">${mdx(q.q)}</div>
    ${answers}
    <div id="exAfter"></div></div>`;
  $("#exBack").onclick = () => { EX.mode = null; renderExam(); };
  $$("[data-ans]", el).forEach(b => b.onclick = () => exAnswer(b.dataset.ans));
  if ($("#exReveal")) $("#exReveal").onclick = exReveal;
}

function exAnswer(ans) {
  if (EX.answered !== null) return;
  const q = EX.list[EX.i];
  const ok = q.kind === "tf" ? String(q.a) === ans : EX.order[+ans] === q.a;
  EX.answered = ok; if (ok) EX.right++;
  exSave(q.id, ok);
  $$("[data-ans]").forEach(b => {
    const isRight = q.kind === "tf" ? b.dataset.ans === String(q.a) : EX.order[+b.dataset.ans] === q.a;
    b.classList.toggle("right", isRight); b.classList.toggle("wrong", b.dataset.ans === ans && !ok); b.disabled = true;
  });
  exAfter(ok, q.kind === "tf" ? (q.a ? "True" : "False") : q.a);
}
function exReveal() {
  const q = EX.list[EX.i];
  $("#exReveal").parentNode.innerHTML = `<span class="muted">Did you have it right?</span><button class="btn small" id="exYes">Yes</button><button class="btn small" id="exNo">Not yet</button>`;
  $("#exAfter").innerHTML = `<div class="ex-why"><b>The answer</b>${mdx("```\n" + q.a + "\n```")}${q.why ? `<p>${inl(q.why)}</p>` : ""}</div>`;
  const grade = ok => { EX.answered = ok; if (ok) EX.right++; exSave(q.id, ok); EX.i++; exQuestion(); };
  $("#exYes").onclick = () => grade(true); $("#exNo").onclick = () => grade(false);
}
function exAfter(ok, answer) {
  const q = EX.list[EX.i];
  $("#exAfter").innerHTML = `<div class="ex-why ${ok ? "ok" : "bad"}"><b>${ok ? "Right." : "Not this one. The answer: " + inl(String(answer))}</b>${q.why ? `<p>${inl(q.why)}</p>` : ""}</div>
    <div class="row"><button class="btn fill" id="exNext">${EX.i + 1 < EX.list.length ? "Next question" : "See the result"} ↵</button></div>`;
  $("#exNext").onclick = () => { EX.i++; exQuestion(); };
  $("#exNext").focus();
}
function exEnd() {
  const n = EX.list.length, pct = n ? Math.round(EX.right / n * 100) : 0;
  $("#exam").innerHTML = `<div class="ex-home"><h2>${pct >= 80 ? "Very good." : pct >= 50 ? "Passed, keep going." : "Practise these again."}</h2>
    <div class="ex-big"><div><b>${EX.right}</b> / ${n}<span>right</span></div><div><b>${pct}%</b><span>score</span></div></div>
    <div class="row" style="margin-top:20px"><button class="btn fill" id="exAgain">Again</button><button class="btn" id="exHome">All modes</button></div></div>`;
  $("#exAgain").onclick = () => exStart(EX.mode);
  $("#exHome").onclick = () => { EX.mode = null; renderExam(); };
}
addEventListener("keydown", e => {
  const win = $("#w-exam");
  if (!win || !win.classList.contains("open") || !EX.mode || /TEXTAREA|INPUT|SELECT/.test(document.activeElement.tagName)) return;
  const q = EX.list[EX.i]; if (!q) return;
  if (EX.answered === null) {
    if (q.kind === "tf" && /^[tf]$/i.test(e.key)) exAnswer(e.key.toLowerCase() === "t" ? "true" : "false");
    if (q.kind === "mc" && /^[1-4]$/.test(e.key)) exAnswer(String(+e.key - 1));
  } else if (e.key === "Enter" && $("#exNext") && document.activeElement !== $("#exNext")) { e.preventDefault(); $("#exNext").click(); }
});
