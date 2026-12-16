/* =====================================================================
   figures: the drawings and small interactive schemes of learn c#.
   In a lesson:  :::fig name   (on its own line)
   ===================================================================== */
const FIG = {};
const svgNS = "http://www.w3.org/2000/svg";
// a tiny drawing kit: boxes, arrows, text
function kit(w, h) {
  const parts = [];
  const k = {
    box(x, y, bw, bh, label, o = {}) { parts.push(`<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="${o.r ?? 8}" fill="${o.fill || "#fff"}" stroke="${o.stroke || "#000"}" stroke-width="${o.sw || 1.4}" ${o.dash ? `stroke-dasharray="${o.dash}"` : ""}/>`); if (label != null) k.text(x + bw / 2, y + bh / 2 + 5, label, { anchor: "middle", size: o.size, bold: o.bold, color: o.color, mono: o.mono }); return k; },
    text(x, y, t, o = {}) { parts.push(`<text x="${x}" y="${y}" text-anchor="${o.anchor || "start"}" font-size="${o.size || 13}" ${o.bold ? 'font-weight="700"' : ""} fill="${o.color || "#000"}" font-family="${o.mono ? "Courier New, monospace" : o.serif ? "Times New Roman, serif" : "Arial, sans-serif"}">${esc(t)}</text>`); return k; },
    arrow(x1, y1, x2, y2, o = {}) { const id = "a" + Math.random().toString(36).slice(2, 7); parts.push(`<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${o.color || "#000"}"/></marker></defs><path d="${o.curve ? `M${x1},${y1} Q${o.curve[0]},${o.curve[1]} ${x2},${y2}` : `M${x1},${y1} L${x2},${y2}`}" fill="none" stroke="${o.color || "#000"}" stroke-width="${o.sw || 1.6}" ${o.dash ? `stroke-dasharray="${o.dash}"` : ""} marker-end="url(#${id})"/>`); if (o.label) k.text((x1 + x2) / 2 + (o.lx || 0), (y1 + y2) / 2 + (o.ly || -6), o.label, { anchor: "middle", size: 11, color: o.color || "#000", mono: o.mono }); return k; },
    line(x1, y1, x2, y2, o = {}) { parts.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.color || "#000"}" stroke-width="${o.sw || 1.2}" ${o.dash ? `stroke-dasharray="${o.dash}"` : ""}/>`); return k; },
    raw(s) { parts.push(s); return k; },
    svg() { return `<svg viewBox="0 0 ${w} ${h}" class="figsvg" role="img">${parts.join("")}</svg>`; }
  };
  return k;
}
const C = { y: "#ffe14d", g: "#c9f7d6", b: "#d6e0ff", p: "#ffd6e8", o: "#ffe0cc", gr: "#f1f1f1" };

/* ------------------------------------------------------------ variables are labelled boxes */
FIG["vars"] = el => {
  const k = kit(640, 170);
  [["int", "lives", "3", C.y], ["float", "speed", "100f", C.b], ["string", "name", "\"PAC\"", C.p], ["bool", "isScared", "false", C.g]].forEach(([t, n, v, c], i) => {
    const x = 10 + i * 158;
    k.text(x + 70, 22, t, { anchor: "middle", mono: true, size: 12, color: "#666" });
    k.box(x, 30, 140, 70, v, { fill: c, size: 20, mono: true });
    k.text(x + 70, 122, n, { anchor: "middle", bold: true, size: 15 });
  });
  k.text(10, 160, "A variable = a box with a name and a type. The type decides what fits in the box: \"PAC\" never fits in an int box.", { size: 12, color: "#444" });
  el.innerHTML = k.svg();
};

/* ------------------------------------------------------------ the number ladder: implicit up, cast down */
FIG["casting"] = el => {
  const k = kit(640, 170), types = ["byte", "int", "long", "float", "double"];
  types.forEach((t, i) => k.box(10 + i * 126, 60, 100, 44, t, { fill: i === 1 ? C.y : i >= 3 ? C.b : "#fff", mono: true, size: 16 }));
  for (let i = 0; i < 4; i++) {
    k.arrow(112 + i * 126, 70, 134 + i * 126, 70, { color: "#139a46" });
    k.arrow(134 + i * 126, 94, 112 + i * 126, 94, { color: "#c0392b" });
  }
  k.text(10, 30, "→ by itself (implicit): nothing can be lost.    double d = 3.14f;   float f = 3;", { size: 12.5, color: "#139a46", mono: true });
  k.text(10, 140, "← only with a cast (explicit): you may lose data.   int i = (int)3.99;  // 3, cut, not rounded", { size: 12.5, color: "#c0392b", mono: true });
  el.innerHTML = k.svg();
};

/* ------------------------------------------------------------ try int and float division yourself */
FIG["division"] = el => {
  el.innerHTML = `<div class="figui"><b>Try it:</b>
    <select id="dvTa"><option>int</option><option>float</option><option>double</option></select> a = <input id="dvA" type="number" value="7" style="width:70px">
    <select id="dvTb"><option>int</option><option>float</option><option>double</option></select> b = <input id="dvB" type="number" value="2" style="width:70px">
    <div class="figout" id="dvOut"></div></div>`;
  const run = () => {
    const ta = $("#dvTa", el).value, tb = $("#dvTb", el).value, a = Number($("#dvA", el).value), b = Number($("#dvB", el).value);
    const ints = ta === "int" && tb === "int";
    const t = ints ? "int" : ta === "double" || tb === "double" ? "double" : "float";
    const lit = (v, ty) => ty === "float" ? v + "f" : ty === "double" && Number.isInteger(v) ? v + ".0" : String(v);
    let res, why;
    if (b === 0 && ints) { res = "DivideByZeroException!"; why = "an int divided by 0 crashes the program"; }
    else if (ints) { res = String(Math.trunc(a / b)); why = `int / int = int: ${a} / ${b} = ${(a / b).toFixed(3)}…, the part after the comma is <b>cut off</b>. Remainder: ${a} % ${b} = ${a % b}`; }
    else { res = b === 0 ? "∞ (Infinity)" : String(+(a / b).toFixed(6)); why = `one of them is a ${t}, so the result is a ${t}: no cutting`; }
    $("#dvOut", el).innerHTML = `<code>${lit(a, ta)} / ${lit(b, tb)}</code> → <b class="big">${res}</b> <span class="muted">(${t})</span><br><span class="muted">${why}</span>`;
  };
  $$("input,select", el).forEach(x => x.oninput = run); run();
};

/* ------------------------------------------------------------ a method is a machine */
FIG["method"] = el => {
  const k = kit(660, 210);
  k.box(200, 40, 260, 120, null, { fill: C.y, r: 14 });
  k.text(330, 68, "int Sum(int a, int b)", { anchor: "middle", mono: true, bold: true, size: 14 });
  k.text(330, 100, "{", { anchor: "middle", mono: true });
  k.text(330, 122, "return a + b;", { anchor: "middle", mono: true, size: 14 });
  k.text(330, 144, "}", { anchor: "middle", mono: true });
  k.text(20, 74, "Sum(2, 3)", { mono: true, bold: true, size: 15 });
  k.text(20, 94, "the call: 2 and 3 are", { size: 11, color: "#555" });
  k.text(20, 108, "the ACTUAL parameters", { size: 11, color: "#555", bold: true });
  k.arrow(110, 80, 196, 80, { label: "a = 2, b = 3", mono: true });
  k.arrow(462, 100, 560, 100, { label: "return", mono: true });
  k.box(565, 78, 80, 44, "5", { fill: C.g, size: 22, mono: true });
  k.text(330, 190, "a and b in the header are the FORMAL parameters: copies, only alive inside the method.", { anchor: "middle", size: 12, color: "#444" });
  k.text(330, 26, "header (signature: name + parameter types)", { anchor: "middle", size: 11, color: "#555" });
  el.innerHTML = k.svg();
};

/* ------------------------------------------------------------ value vs ref parameter */
FIG["ref"] = el => {
  const k = kit(660, 220);
  k.text(10, 20, "void AddOne(int x) { x++; }", { mono: true, bold: true });
  k.box(10, 40, 90, 44, "5", { fill: C.y, mono: true, size: 18 }); k.text(55, 100, "score (Main)", { anchor: "middle", size: 11 });
  k.arrow(102, 62, 196, 62, { label: "a copy", color: "#555" });
  k.box(200, 40, 90, 44, "6", { fill: C.b, mono: true, size: 18 }); k.text(245, 100, "x (AddOne)", { anchor: "middle", size: 11 });
  k.text(10, 125, "after AddOne(score): score is still 5", { size: 12, color: "#c0392b" });
  k.text(350, 20, "void AddOne(ref int x) { x++; }", { mono: true, bold: true });
  k.box(350, 40, 90, 44, "6", { fill: C.y, mono: true, size: 18 }); k.text(395, 100, "score (Main)", { anchor: "middle", size: 11 });
  k.box(540, 40, 90, 44, "→", { fill: C.b, mono: true, size: 18, dash: "4 3" }); k.text(585, 100, "x = the same box", { anchor: "middle", size: 11 });
  k.arrow(538, 62, 444, 62, { label: "ref: points to it", color: "#139a46" });
  k.text(350, 125, "after AddOne(ref score): score is 6", { size: 12, color: "#139a46" });
  k.text(10, 170, "Without ref, a method gets a copy of a value type. With ref (in the definition AND the call)", { size: 12, color: "#444" });
  k.text(10, 188, "it works on the caller's own variable.", { size: 12, color: "#444" });
  el.innerHTML = k.svg();
};

/* ------------------------------------------------------------ scope: boxes inside boxes */
FIG["scope"] = el => {
  const k = kit(660, 250);
  k.box(10, 10, 640, 230, null, { fill: "#fafafa" });
  k.text(24, 32, "class PlayScreen", { mono: true, bold: true });
  k.text(24, 52, "private int _score;   ← field: every method of the class sees it, as long as the object lives", { mono: true, size: 12, color: "#2340ff" });
  k.box(30, 66, 600, 160, null, { fill: "#fff" });
  k.text(44, 88, "void EatAPellet()", { mono: true, bold: true });
  k.text(44, 108, "int points = 10;   ← local: from this line until the method ends", { mono: true, size: 12, color: "#139a46" });
  k.box(50, 120, 560, 92, null, { fill: C.y });
  k.text(64, 142, "for (int i = 0; i < _pellets.Count; i++)", { mono: true, bold: true });
  k.text(64, 164, "Pellet pellet = _pellets[i];   ← only inside the loop", { mono: true, size: 12, color: "#c0392b" });
  k.text(64, 184, "_score += points;   ✓ the loop sees everything outside it", { mono: true, size: 12 });
  k.text(64, 202, "after the }: i and pellet no longer exist", { size: 11, color: "#555" });
  el.innerHTML = k.svg();
};

/* ------------------------------------------------------------ if / else as a road */
FIG["if"] = el => {
  const k = kit(660, 200);
  k.box(250, 10, 160, 40, "lives == 0 ?", { fill: C.y, mono: true });
  k.arrow(300, 52, 150, 98, { label: "true", color: "#139a46", lx: -18 });
  k.arrow(360, 52, 510, 98, { label: "false", color: "#c0392b", lx: 18 });
  k.box(40, 100, 220, 40, "EndGame(false);", { fill: C.g, mono: true });
  k.box(400, 100, 220, 40, "ResetPositions();", { fill: C.p, mono: true });
  k.arrow(150, 142, 300, 178); k.arrow(510, 142, 360, 178);
  k.text(330, 194, "both roads meet again after the if", { anchor: "middle", size: 12, color: "#555" });
  el.innerHTML = k.svg();
};

/* ------------------------------------------------------------ step through a for loop (exam favourite) */
FIG["looptrace"] = el => {
  el.innerHTML = `<div class="figui"><code>for (int i = <input id="ltS" type="number" value="0" style="width:52px">; i &lt; <input id="ltE" type="number" value="5" style="width:52px">; i++) {</code><br>
    <code>&nbsp;&nbsp;if (i == <input id="ltC" type="number" value="1" style="width:52px">) continue;</code><br>
    <code>&nbsp;&nbsp;if (i == <input id="ltB" type="number" value="3" style="width:52px">) break;</code><br>
    <code>&nbsp;&nbsp;Console.Write(i);<br>}</code>
    <table class="legend figtab" id="ltT"></table><div class="figout" id="ltO"></div></div>`;
  const run = () => {
    const s = +$("#ltS", el).value, e = +$("#ltE", el).value, c = +$("#ltC", el).value, b = +$("#ltB", el).value;
    let rows = "", out = "", n = 0;
    for (let i = s; ; i++) {
      if (++n > 30) { rows += `<tr><td colspan="3">… (stopped showing after 30 rounds)</td></tr>`; break; }
      if (!(i < e)) { rows += `<tr><td>${i}</td><td>${i} &lt; ${e}? <b>false</b></td><td>the loop ends</td></tr>`; break; }
      if (i === c) { rows += `<tr><td>${i}</td><td>i == ${c}</td><td><b>continue</b>: skip the rest, next round</td></tr>`; continue; }
      if (i === b) { rows += `<tr><td>${i}</td><td>i == ${b}</td><td><b>break</b>: leave the loop now</td></tr>`; break; }
      out += i; rows += `<tr><td>${i}</td><td>—</td><td>writes <b>${i}</b></td></tr>`;
    }
    $("#ltT", el).innerHTML = `<tr><th>i</th><th>test</th><th>what happens</th></tr>` + rows;
    $("#ltO", el).innerHTML = `Output: <b class="big mono">${out || "(nothing)"}</b>`;
  };
  $$("input", el).forEach(x => x.oninput = run); run();
};

/* ------------------------------------------------------------ list vs array */
FIG["list"] = el => {
  const k = kit(660, 190);
  k.text(10, 22, "int[] scores = new int[4];   // fixed: 4 boxes forever", { mono: true, size: 12.5 });
  [0, 0, 0, 0].forEach((v, i) => { k.box(10 + i * 56, 32, 50, 40, String(v), { mono: true, fill: C.gr }); k.text(35 + i * 56, 88, "[" + i + "]", { anchor: "middle", mono: true, size: 11, color: "#666" }); });
  k.text(10, 122, "List<Pellet> _pellets = new List<Pellet>();   // grows and shrinks", { mono: true, size: 12.5 });
  ["P", "P", "P", "P", "P", "P"].forEach((v, i) => { k.box(10 + i * 56, 132, 50, 40, "●", { fill: C.y, size: 16 }); });
  k.box(346, 132, 50, 40, "+", { dash: "4 3", size: 18 }); k.text(410, 157, ".Add(new Pellet(cell))   .Count = 6   .RemoveAll(…)", { mono: true, size: 11.5 });
  k.text(250, 88, "the first index is 0, the last is Length − 1", { size: 11.5, color: "#c0392b" });
  el.innerHTML = k.svg();
};

/* ------------------------------------------------------------ LINQ: a pipeline you can click */
FIG["linq"] = el => {
  const data = [7, 12, 3, 8, 16, 5, 4];
  const steps = [
    ["numbers", x => x, "the list"],
    [".Where(n => n % 2 == 0)", l => l.filter(n => n % 2 === 0), "keep only what makes the lambda true"],
    [".OrderByDescending(n => n)", l => l.slice().sort((a, b) => b - a), "sort, biggest first"],
    [".Select(n => n * 10)", l => l.map(n => n * 10), "turn every element into something else"],
    [".ToList()", l => l, "run it now, make a List"]
  ];
  let upto = 0;
  const draw = () => {
    let l = data.slice(), html = "";
    steps.forEach(([code, fn, why], i) => {
      if (i > upto) return;
      l = fn(l);
      html += `<div class="lq-row ${i === upto ? "on" : ""}"><code>${esc(code)}</code><span class="lq-items">${l.map(n => `<i>${n}</i>`).join("")}</span><span class="muted">${esc(why)}</span></div>`;
    });
    el.innerHTML = `<div class="figui">${html}<div class="row"><button class="btn small" id="lqNext" ${upto >= steps.length - 1 ? "disabled" : ""}>next step →</button><button class="btn small" id="lqAgain">again</button></div>
      <p class="muted" style="font-size:12px">Fluent interface: every method gives back a collection, so you chain them with dots. Total: <code>numbers.Sum()</code> = ${data.reduce((a, b) => a + b, 0)}, count: <code>numbers.Count()</code> = ${data.length}.</p></div>`;
    $("#lqNext", el).onclick = () => { upto++; draw(); };
    $("#lqAgain", el).onclick = () => { upto = 0; draw(); };
  };
  draw();
};

/* ------------------------------------------------------------ class = blueprint, objects = the things */
FIG["class"] = el => {
  const k = kit(660, 230);
  k.box(10, 30, 210, 170, null, { fill: "#fff", dash: "6 4" });
  k.text(115, 20, "class Ghost  (the blueprint)", { anchor: "middle", size: 12, bold: true });
  ["Vector2 TopLeftPosition", "float MovementSpeed", "bool IsScared", "Update()", "Draw()"].forEach((t, i) => k.text(24, 58 + i * 28, t, { mono: true, size: 12.5, color: i > 2 ? "#2340ff" : "#000" }));
  [["chaser", "(64, 32)", "90", "false", C.p], ["ambush", "(320, 96)", "90", "true", C.b], ["random", "(160, 448)", "120", "false", C.g]].forEach(([n, pos, sp, sc, c], i) => {
    const x = 270 + i * 130;
    k.box(x, 40, 120, 130, null, { fill: c });
    k.text(x + 60, 62, n, { anchor: "middle", bold: true });
    k.text(x + 10, 90, pos, { mono: true, size: 12 }); k.text(x + 10, 116, sp, { mono: true, size: 12 }); k.text(x + 10, 142, sc, { mono: true, size: 12 });
    k.arrow(222, 110, x - 2, 105, { color: "#aaa", dash: "3 3" });
  });
  k.text(270, 200, "new ChaserGhost(...) → an object: its own position, speed, scared.", { size: 12, color: "#444" });
  k.text(270, 218, "Same methods for all, different data in each.", { size: 12, color: "#444" });
  el.innerHTML = k.svg();
};

/* ------------------------------------------------------------ the inheritance tree of the game */
FIG["inherit"] = el => {
  const k = kit(660, 260);
  k.box(240, 10, 180, 50, null, { fill: "#fff", dash: "6 4" }); k.text(330, 32, "GameObject", { anchor: "middle", bold: true }); k.text(330, 50, "abstract · virtual Update, Draw", { anchor: "middle", size: 10.5, mono: true, color: "#555" });
  [["Player", 40, "override Update"], ["Pellet", 250, "override HitBox"], ["Ghost", 460, "abstract ChooseDirection"]].forEach(([n, x, s], i) => {
    k.box(x, 100, 170, 50, null, { fill: i === 2 ? "#fff" : C.y, dash: i === 2 ? "6 4" : "" }); k.text(x + 85, 122, n, { anchor: "middle", bold: true }); k.text(x + 85, 140, s, { anchor: "middle", size: 10.5, mono: true, color: "#555" });
    k.arrow(x + 85, 98, 330, 62);
  });
  [["ChaserGhost", 360], ["AmbushGhost", 480], ["RandomGhost", 600]].forEach(([n, x]) => { k.box(x - 58, 190, 116, 44, n, { fill: C.p, size: 12 }); k.arrow(x, 188, 545, 152); });
  k.text(10, 210, "▲ = inherits from (is a)", { size: 12 }); k.text(10, 228, "dashed = abstract: never new", { size: 12, color: "#555" });
  k.text(10, 246, "every ghost: override ChooseDirection", { size: 12, color: "#555" });
  el.innerHTML = k.svg();
};

/* ------------------------------------------------------------ polymorphism, animated */
FIG["poly"] = el => {
  el.innerHTML = `<div class="figui"><code>foreach (Ghost ghost in _ghosts)<br>&nbsp;&nbsp;&nbsp;&nbsp;ghost.Update(gameTime);   <span class="muted">// one line...</span></code>
    <div class="poly-row" id="plRow"></div><p class="muted" id="plTxt" style="font-size:12.5px"></p>
    <div class="row"><button class="btn small" id="plStep">next ghost →</button></div></div>`;
  const G = [["ChaserGhost", "DirectionTowards(options, PacMan.CurrentCell)", "goes straight at the player", C.p], ["AmbushGhost", "DirectionTowards(options, PacMan.CurrentCell + ahead)", "aims 4 cells in front of the player", C.b], ["RandomGhost", "options[_random.Next(options.Count)]", "picks a random way", C.g]];
  let i = 0;
  const draw = () => {
    $("#plRow", el).innerHTML = G.map((g, j) => `<div class="pl-ghost ${j === i ? "on" : ""}" style="background:${g[3]}"><b>${g[0]}</b><code>${esc(g[1])}</code></div>`).join("");
    $("#plTxt", el).innerHTML = `Round ${i + 1}: the variable <code>ghost</code> is a <b>Ghost</b>, but the object is a <b>${G[i][0]}</b>, so <b>its own</b> override of ChooseDirection runs: it ${G[i][2]}. That is polymorphism.`;
  };
  $("#plStep", el).onclick = () => { i = (i + 1) % G.length; draw(); };
  draw();
};

/* ------------------------------------------------------------ the constructor chain */
FIG["ctor"] = el => {
  const k = kit(660, 210);
  k.text(10, 22, "new ChaserGhost(cell, _player)", { mono: true, bold: true, size: 14 });
  const st = [["1", "ChaserGhost(Point cell, Player pacMan)", ": base(cell, pacMan, SPRITE, SPEED, DELAY)", C.p], ["2", "Ghost(Point startCell, Player pacMan, …)", ": base(new SpriteSheetAnimation(…))", C.b], ["3", "GameObject(SpriteSheet visualization)", "runs FIRST: Visualization = …", C.y]];
  st.forEach(([n, a, b, c], i) => { k.box(20 + i * 30, 40 + i * 52, 430, 44, null, { fill: c }); k.text(34 + i * 30, 60 + i * 52, n + ". " + a, { mono: true, size: 12, bold: true }); k.text(34 + i * 30, 76 + i * 52, b, { mono: true, size: 11, color: "#444" }); });
  k.text(520, 70, "the calls go down ↓", { size: 12 }); k.text(520, 160, "the bodies run up ↑", { size: 12, color: "#c0392b" });
  k.text(520, 178, "(parent first,", { size: 12, color: "#c0392b" }); k.text(520, 194, "child last)", { size: 12, color: "#c0392b" });
  el.innerHTML = k.svg();
};

/* ------------------------------------------------------------ static: one shared box */
FIG["static"] = el => {
  const k = kit(660, 190);
  k.box(230, 10, 200, 70, null, { fill: C.y });
  k.text(330, 34, "GameSettings (static)", { anchor: "middle", bold: true }); k.text(330, 56, "Font, CELLSIZE, CurrentMaze", { anchor: "middle", mono: true, size: 11.5 });
  ["Player", "PlayScreen", "MazeRenderer", "GameOverScreen"].forEach((n, i) => { const x = 20 + i * 160; k.box(x, 120, 140, 40, n, { size: 12.5 }); k.arrow(x + 70, 118, 330, 82, { color: "#888" }); });
  k.text(330, 182, "one box, used by its class name: GameSettings.Font. No new, no copies.", { anchor: "middle", size: 12, color: "#444" });
  el.innerHTML = k.svg();
};

/* ------------------------------------------------------------ stack and heap; struct vs class */
FIG["stackheap"] = el => {
  el.innerHTML = `<div class="figui"><div class="row"><label><input type="radio" name="shK" value="struct"> <code>struct</code> Vector2 (value type)</label><label><input type="radio" name="shK" value="class" checked> <code>class</code> Player (reference type)</label></div>
    <div id="shSvg"></div><div class="figout" id="shOut"></div></div>`;
  const draw = () => {
    const isStruct = $("input[name=shK]:checked", el).value === "struct";
    const k = kit(660, 230);
    k.text(10, 20, "STACK (local variables)", { bold: true, size: 12 }); k.text(380, 20, "HEAP (objects made with new)", { bold: true, size: 12 });
    k.box(10, 30, 300, 190, null, { fill: "#fafafa" }); k.box(370, 30, 280, 190, null, { fill: "#fafafa" });
    k.text(20, 60, isStruct ? "Vector2 a = new Vector2(1, 1);" : "Player a = new Player(cell);", { mono: true, size: 11.5 });
    k.text(20, 80, "var b = a;   b.X = 5;", { mono: true, size: 11.5 });
    if (isStruct) {
      k.box(30, 100, 110, 50, "a: X=1 Y=1", { fill: C.y, mono: true, size: 12 });
      k.box(170, 100, 110, 50, "b: X=5 Y=1", { fill: C.b, mono: true, size: 12 });
      k.text(30, 180, "two separate boxes: b is a COPY", { size: 12, color: "#c0392b" });
      k.text(390, 120, "(nothing here)", { size: 12, color: "#999" });
    } else {
      k.box(30, 100, 100, 44, "a: ●", { fill: C.y, mono: true }); k.box(170, 100, 100, 44, "b: ●", { fill: C.b, mono: true });
      k.box(420, 90, 180, 70, "Player  X=5", { fill: C.p, mono: true });
      k.arrow(120, 122, 418, 115, { color: "#2340ff" }); k.arrow(262, 128, 418, 140, { color: "#2340ff" });
      k.text(30, 180, "a and b hold the SAME address:", { size: 12, color: "#2340ff" }); k.text(30, 198, "one object, two names", { size: 12, color: "#2340ff" });
    }
    $("#shSvg", el).innerHTML = k.svg();
    $("#shOut", el).innerHTML = isStruct ? "After <code>b.X = 5</code>: <b>a.X is still 1</b>. Value types (int, float, bool, struct like Vector2/Point/Rectangle) are copied." : "After <code>b.X = 5</code>: <b>a.X is 5 too</b>. Reference types (every class, List, array, string*) share the object. <span class='muted'>*strings are immutable, so they act like values.</span>";
  };
  $$("input", el).forEach(x => x.onchange = draw); draw();
};

/* ------------------------------------------------------------ the game loop */
FIG["loop"] = el => {
  const k = kit(660, 220);
  k.box(20, 80, 140, 50, "Initialize", { fill: C.gr }); k.box(20, 150, 140, 50, "LoadContent", { fill: C.gr });
  k.text(20, 60, "once:", { size: 12, bold: true });
  k.raw(`<circle cx="430" cy="110" r="86" fill="none" stroke="#000" stroke-width="1.4" stroke-dasharray="5 4"/>`);
  k.box(360, 18, 140, 46, "Update", { fill: C.y }); k.box(360, 156, 140, 46, "Draw", { fill: C.b });
  k.arrow(516, 70, 516, 150, { label: "", color: "#000" }); k.arrow(344, 150, 344, 70);
  k.text(560, 116, "~60× per second", { size: 12 }); k.text(190, 40, "move, keys, collisions,", { size: 11.5 }); k.text(190, 56, "score: the LOGIC", { size: 11.5, bold: true });
  k.text(190, 190, "pictures only, no logic", { size: 11.5 });
  k.arrow(162, 175, 340, 100, { color: "#888", dash: "3 3" });
  el.innerHTML = k.svg();
};

/* ------------------------------------------------------------ coordinates + drag the hitbox */
FIG["coords"] = el => {
  el.innerHTML = `<div class="figui"><canvas width="560" height="260" style="width:100%;max-width:560px;border:1px solid #000;border-radius:8px;cursor:grab"></canvas><div class="figout" id="coOut"></div></div>`;
  const cv = $("canvas", el), g = cv.getContext("2d");
  const A = { x: 96, y: 96, w: 32, h: 32 }, B = { x: 288, y: 128, w: 48, h: 48 };
  let drag = null;
  const draw = () => {
    g.clearRect(0, 0, 560, 260); g.strokeStyle = "#eee";
    for (let x = 0; x <= 560; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 260); g.stroke(); }
    for (let y = 0; y <= 260; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(560, y); g.stroke(); }
    g.fillStyle = "#000"; g.font = "12px Courier New"; g.fillText("(0,0)", 4, 14); g.fillText("x →", 520, 14); g.fillText("y ↓", 4, 250);
    const hit = A.x < B.x + B.w && B.x < A.x + A.w && A.y < B.y + B.h && B.y < A.y + A.h;
    g.fillStyle = hit ? "rgba(255,80,80,.35)" : "rgba(35,64,255,.15)"; g.fillRect(B.x, B.y, B.w, B.h); g.strokeStyle = "#000"; g.strokeRect(B.x, B.y, B.w, B.h);
    g.fillStyle = "rgba(255,225,77,.85)"; g.fillRect(A.x, A.y, A.w, A.h); g.strokeRect(A.x, A.y, A.w, A.h);
    g.fillStyle = "#000"; g.fillText("player", A.x, A.y - 4); g.fillText("ghost", B.x, B.y - 4);
    $("#coOut", el).innerHTML = `player.HitBox = new Rectangle(<b>${A.x}, ${A.y}</b>, 32, 32) · cell = (${Math.floor(A.x / 32)}, ${Math.floor(A.y / 32)}) = <code>Grid.PointToGrid</code> (x / 32, y / 32)<br><code>player.IsCollidingWith(ghost)</code> → <b>${hit}</b> <span class="muted">(drag the yellow square)</span>`;
  };
  const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * 560 / r.width, y: (e.clientY - r.top) * 260 / r.height }; };
  cv.onpointerdown = e => { const p = pos(e); if (p.x >= A.x && p.x <= A.x + A.w && p.y >= A.y && p.y <= A.y + A.h) { drag = { dx: p.x - A.x, dy: p.y - A.y }; cv.setPointerCapture(e.pointerId); } };
  cv.onpointermove = e => { if (!drag) return; const p = pos(e); A.x = Math.round(p.x - drag.dx); A.y = Math.round(p.y - drag.dy); draw(); };
  cv.onpointerup = () => drag = null;
  draw();
};

/* ------------------------------------------------------------ try / catch / finally */
FIG["trycatch"] = el => {
  el.innerHTML = `<div class="figui"><label><input type="checkbox" id="tcF"> the file highscores.txt is broken</label><div id="tcSvg"></div></div>`;
  const draw = () => {
    const bad = $("#tcF", el).checked, k = kit(660, 170);
    k.box(10, 20, 190, 120, null, { fill: C.gr }); k.text(20, 42, "try", { bold: true, mono: true });
    k.text(20, 66, "lines = File.Read…", { mono: true, size: 11.5 }); k.text(20, 90, bad ? "int.Parse(\"oops\") ✗" : "int.Parse(\"2440\") ✓", { mono: true, size: 11.5, color: bad ? "#c0392b" : "#139a46" });
    k.text(20, 114, bad ? "(the rest is skipped)" : "Entries.Add(…)", { mono: true, size: 11.5, color: bad ? "#999" : "#000" });
    k.box(240, 20, 190, 120, null, { fill: bad ? C.p : "#fff", dash: bad ? "" : "4 3" }); k.text(250, 42, "catch (FormatException)", { bold: true, mono: true, size: 12 });
    k.text(250, 70, bad ? "runs: skip the line" : "skipped", { size: 12, color: bad ? "#000" : "#999" });
    k.box(470, 20, 180, 120, null, { fill: C.y }); k.text(480, 42, "finally", { bold: true, mono: true }); k.text(480, 70, "ALWAYS runs", { size: 12 }); k.text(480, 90, "(close the file)", { size: 12 });
    k.arrow(202, 80, 238, 80, { color: bad ? "#c0392b" : "#ccc" }); k.arrow(432, 80, 468, 80);
    k.text(10, 160, bad ? "The exception jumps from the failing line straight to catch. The game does not crash." : "No exception: catch is skipped, finally still runs.", { size: 12, color: "#444" });
    $("#tcSvg", el).innerHTML = k.svg();
  };
  $("#tcF", el).onchange = draw; draw();
};

/* ------------------------------------------------------------ access modifiers: rings */
FIG["access"] = el => {
  const k = kit(660, 220);
  k.raw(`<circle cx="200" cy="110" r="100" fill="${C.g}" stroke="#000"/><circle cx="200" cy="110" r="66" fill="${C.y}" stroke="#000"/><circle cx="200" cy="110" r="34" fill="${C.p}" stroke="#000"/>`);
  k.text(200, 114, "private", { anchor: "middle", mono: true, size: 12, bold: true }); k.text(200, 62, "protected", { anchor: "middle", mono: true, size: 12, bold: true }); k.text(200, 26, "public", { anchor: "middle", mono: true, size: 12, bold: true });
  k.text(330, 60, "private: only this class   (_score, _random)", { size: 12.5 });
  k.text(330, 90, "protected: this class + its children", { size: 12.5 }); k.text(330, 108, "(Ghost.PacMan for every ghost)", { size: 11.5, color: "#555" });
  k.text(330, 138, "public: every class   (IsActive, Update)", { size: 12.5 });
  k.text(330, 180, "Fields private, give access through properties:", { size: 12, color: "#444" });
  k.text(330, 198, "public int Score { get; private set; }", { size: 12, mono: true });
  el.innerHTML = k.svg();
};

/* ------------------------------------------------------------ mounting */
function mountFigs(root) {
  $$(".fig[data-fig]", root).forEach(el => { const f = FIG[el.dataset.fig]; if (f) { try { f(el); } catch (e) { el.textContent = "(figure error: " + e.message + ")"; } } });
}
