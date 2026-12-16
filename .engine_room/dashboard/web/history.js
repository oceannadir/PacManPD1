/* =====================================================================
   undo / redo, copies of the project, back to the original.
   One history for the whole project (every object, event, setting),
   in the order you did things. Ctrl+Z, Ctrl+Shift+Z / Ctrl+Y, or the
   buttons at the top. Copies live inside project.json.
   ===================================================================== */
const HIST = { undo: [], redo: [], cur: null, max: 300 };
const projData = () => { const c = Object.assign({}, S.project); delete c._slots; delete c._name; return JSON.stringify(c); };
function histReset() { HIST.undo = []; HIST.redo = []; HIST.cur = S.project ? projData() : null; histButtons(); }
function histRecord() {
  if (!S.project) return;
  const now = projData();
  if (HIST.cur === null) { HIST.cur = now; return; }
  if (now === HIST.cur) return;
  HIST.undo.push(HIST.cur); if (HIST.undo.length > HIST.max) HIST.undo.shift();
  HIST.cur = now; HIST.redo = [];
  histButtons();
}
function histLoad(json) {
  const keep = { _slots: S.project._slots, _name: S.project._name };
  S.project = Object.assign(JSON.parse(json), keep);
  GEN.upgradeProject(S.project);
  HIST.cur = json;
  S.gen = generated(); ED.problems = S.gen.problems;
  if ($("#bList")) { renderBuildList(); renderBuildMain(); renderBuildBanner(); }
  if (typeof mirrorReload === "function") mirrorReload();
  writeProject();
  histButtons();
}
function undo() { if (!HIST.undo.length) return toast("Nothing to undo."); HIST.redo.push(HIST.cur); histLoad(HIST.undo.pop()); toast("Undone."); }
function redo() { if (!HIST.redo.length) return toast("Nothing to redo."); HIST.undo.push(HIST.cur); histLoad(HIST.redo.pop()); toast("Redone."); }

// every change in build goes through changedProject: remember it first
const _changedProject = changedProject;
changedProject = function (rerender) { histRecord(); return _changedProject(rerender); };

document.addEventListener("keydown", e => {
  if (!(e.ctrlKey || e.metaKey)) return;
  const t = document.activeElement;
  if (t && (/^(INPUT|TEXTAREA)$/.test(t.tagName) || t.isContentEditable)) return; // typing: the browser's own undo
  const k = e.key.toLowerCase();
  if (k === "z" && !e.shiftKey) { e.preventDefault(); undo(); }
  else if ((k === "z" && e.shiftKey) || k === "y") { e.preventDefault(); redo(); }
});

/* ------------------------------------------------------------ copies */
const slots = () => (S.project._slots = S.project._slots || {});
const curName = () => S.project._name || "original";
function saveCopy() {
  let n = prompt("Name of the copy:", curName() === "original" ? "my version" : curName() + " 2");
  if (!n) return;
  n = n.trim().slice(0, 40);
  if (!n || n === "original") return toast("Pick another name.");
  if (slots()[n] && !confirm(`A copy “${n}” exists. Replace it?`)) return;
  slots()[n] = { data: projData(), saved: new Date().toISOString() };
  writeProject();
  toast(`Saved the copy “${n}”. Open it with Copies.`, 3500);
  histButtons();
}
function openSlot(n) {
  if (n === curName()) return;
  slots()[curName()] = { data: projData(), saved: new Date().toISOString() };
  const target = slots()[n]; if (!target) return;
  S.project._name = n;
  histLoad(target.data);
  histReset();
  toast(`Opened “${n}”. The C# of the game is now this version.`, 3500);
}
function copiesMenu(anchor) {
  closeMenu();
  const m = document.createElement("div"); m.className = "menu"; m.style.position = "fixed";
  const names = ["original", ...Object.keys(slots()).filter(n => n !== "original")];
  m.innerHTML = `<div class="sc-mh">open a version</div>` + names.map(n => `<button data-openslot="${esc(n)}">${n === curName() ? "● " : ""}${esc(n)}<small>${n === curName() ? "open now" : slots()[n] ? "saved " + new Date(slots()[n].saved).toLocaleString() : ""}</small></button>`).join("") +
    `<div class="sc-mh">this version</div><button data-act="save">Save as a copy…<small>keeps working here</small></button>` +
    (curName() !== "original" ? `<button data-act="delete">Delete “${esc(curName())}”…<small>goes back to the original</small></button>` : "");
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect();
  m.style.left = Math.min(r.left, innerWidth - m.offsetWidth - 12) + "px"; m.style.top = r.bottom + 6 + "px";
  $$("[data-openslot]", m).forEach(b => b.onclick = () => { closeMenu(); openSlot(b.dataset.openslot); });
  $$("[data-act]", m).forEach(b => b.onclick = () => {
    closeMenu();
    if (b.dataset.act === "save") saveCopy();
    if (b.dataset.act === "delete" && confirm(`Delete the copy “${curName()}”? This can't be undone.`)) { const n = curName(); const orig = slots().original; delete slots()[n]; S.project._name = "original"; if (orig) { histLoad(orig.data); delete slots().original; } histReset(); }
  });
  setTimeout(() => document.addEventListener("click", function off(ev) { if (!m.contains(ev.target)) { closeMenu(); document.removeEventListener("click", off); } }), 0);
}
function revertToOriginal() {
  if (!confirm("Go back to the original PacMan (the game as it came)? You can undo this.")) return;
  histRecord();
  const keep = { _slots: S.project._slots, _name: S.project._name };
  S.project = Object.assign(JSON.parse(JSON.stringify(GEN.DEFAULT_PROJECT)), keep);
  GEN.upgradeProject(S.project);
  changedProject();
  writeProject();
  toast("Back to the original. Ctrl+Z brings your version back.", 4000);
}

/* ------------------------------------------------------------ the buttons at the top */
function histButtons() {
  let bar = $("#histBar");
  if (!bar) {
    const anchor = $("#vsBtn"); if (!anchor) return;
    bar = document.createElement("div"); bar.id = "histBar"; bar.className = "histbar";
    anchor.parentNode.insertBefore(bar, anchor);
  }
  bar.innerHTML = `<button class="btn small" id="hUndo" title="Undo (Ctrl+Z)" ${HIST.undo.length ? "" : "disabled"}>↶ undo</button><button class="btn small" id="hRedo" title="Redo (Ctrl+Shift+Z / Ctrl+Y)" ${HIST.redo.length ? "" : "disabled"}>↷ redo</button>
    <button class="btn small" id="hCopies" title="Save a copy, open another version">${esc(S.project ? curName() : "original")} ▾</button><button class="btn small" id="hRevert" title="Back to the original game">revert</button>`;
  $("#hUndo").onclick = undo; $("#hRedo").onclick = redo;
  $("#hCopies").onclick = e => { e.stopPropagation(); copiesMenu(e.currentTarget); };
  $("#hRevert").onclick = revertToOriginal;
}
