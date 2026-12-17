/* =====================================================================
   build: the block editor. One editor for every script of the game:
   events (PlayScreen), and the code inside the classes (methods,
   get / set of properties, constructors, every-frame, an enemy's brain,
   movement). Drag blocks in, or click "+ add a block" / an empty slot.
   Every block is C#: hover it to see its lines; while the mirror runs,
   the blocks that run light up.
   ===================================================================== */
const SC = { cat: null, drag: null, pip: null };
let CX = null; // the script being drawn right now (see scriptBox)

function sel(cls, val, options, attrs = "") {
  return `<select class="btn ${cls}" ${attrs}>${options.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(val) ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
}

const CATS = {
  events:  { name: "Events", color: "var(--ink)" },
  control: { name: "Control", color: "var(--ink)" },
  game:    { name: "Game", color: "var(--ink2)" },
  sound:   { name: "Sound", color: "var(--ghost)" },
  vars:    { name: "Variables", color: "var(--ink2)" },
  ops:     { name: "Operators", color: "var(--ghost)" },
  sense:   { name: "Sensing", color: "var(--ghost)" },
  classes: { name: "Methods", color: "var(--ink)" },
  move:    { name: "Moving", color: "var(--ink2)" },
  cs:      { name: "C#", color: "var(--ghost)" }
};
const CONDS = ["cmp", "and", "or", "not", "keyDown", "keyPressed", "touching", "scared", "noneLeft", "chance", "csBool", "true", "boolv", "callb", "isType", "walkable", "canGo"];
const VALS = ["var", "math", "random", "count", "prop", "distance", "csNum", "num", "fn", "cast", "tern", "str", "join", "callv", "dt", "cellOf", "cellAhead", "cellXY", "cellPlus", "dirConst", "dirTowards", "dirAway", "dirRandom", "dirOf", "optCount"];
const shapeOf = k => CONDS.includes(k) ? "bool" : VALS.includes(k) ? "val" : "stmt";
const C_BLOCKS = ["if", "repeat", "repeatUntil", "forever", "forEach", "while", "doWhile", "for", "switch"];
const CMP_OPS = [["<", "<"], [">", ">"], ["<=", "≤"], [">=", "≥"], ["==", "="], ["!=", "≠"]];
const MATH_OPS = [["+", "+"], ["-", "−"], ["*", "×"], ["/", "÷"], ["%", "mod"]];
const TYPE_OPTS = [["int", "int (whole)"], ["float", "float (comma)"], ["bool", "bool (true/false)"], ["string", "string (text)"]];

// what every block becomes in C# (the tooltip and the menus)
const CS_HINT = {
  change: "_score += 10;", set: "_lives = 3;", sound: "GameSettings.EatSound.Play();", remove: "pellet.IsActive = false;",
  gameOver: "EndGame(false); return;", nextLevel: "NextLevel(); return;", size: "ghost.Size *= 1.5f;", speed: "_player.MovementSpeed *= 1.2f;", scare: "ghost.Scare(6f);",
  reset: "ghost.ResetToStart();", resetAll: "ResetPositions();", spawn: "_spawnQueue.Add(new Pellet(cell));", broadcast: "Boost();  // or StartScript(BoostScript());",
  wait: "yield return 2f;", waitUntil: "while (!(…)) yield return 0;", if: "if (…) { … }", ifElse: "if (…) { … } else { … }", repeat: "for (int i = 0; i < 10; i++) { … }",
  repeatUntil: "while (!(…)) { … yield return 0; }", forever: "while (true) { … yield return 0; }", forEach: "foreach (Ghost eachGhost in _ghosts) { … }",
  while: "while (…) { … }", doWhile: "do { … } while (…);", for: "for (int i = 0; i < 10; i++) { … }", switch: "switch (x) { case 1: … break; default: … break; }",
  break: "break;", continue: "continue;", return: "return …;", local: "int count = 0;", call: "_player.Hit(1);",
  stop: "return;  // or yield break;", code: "any C# line", cmp: "_score > 100", and: "a && b", or: "a || b", not: "!a", keyDown: "UserInput.IsKeyDown(Keys.Space)",
  keyPressed: "UserInput.IsKeyPressed(Keys.Space)", touching: "_ghosts.Exists(ghost => _player.IsCollidingWith(ghost))", scared: "ghost.IsScared",
  noneLeft: "_pellets.Count == 0", chance: "_random.Next(100) < 50", csBool: "any C# bool", var: "_score", math: "a + b", random: "_random.Next(1, 10 + 1)",
  count: "_ghosts.Count", prop: "Grid.PointToGrid(_player.HitBox.Center).X", distance: "Vector2.Distance(a, b) / GameSettings.CELLSIZE", csNum: "any C# number",
  fn: "Math.Max(a, b)", cast: "(int)x", tern: "a > b ? a : b", str: "\"text\"", join: "\"Lives: \" + lives", callv: "_player.Damage()", callb: "_player.IsDead()",
  boolv: "_isAngry", isType: "ghost is ChaserGhost", walkable: "GameSettings.CurrentMaze.IsWalkable(cell)", canGo: "options.Contains(new Point(0, -1))",
  dt: "(float)gameTime.ElapsedGameTime.TotalSeconds", cellOf: "PacMan.CurrentCell", cellAhead: "PacMan.CurrentCell + PacMan.Direction * 4", cellXY: "new Point(13, 11)",
  cellPlus: "cell + direction", dirConst: "new Point(0, -1)", dirTowards: "DirectionTowards(options, cell)", dirAway: "DirectionAwayFrom(options, cell)",
  dirRandom: "options[_random.Next(options.Count)]", dirOf: "PacMan.Direction", optCount: "options.Count", moveBy: "TopLeftPosition += new Vector2(x, y) * seconds;",
  moveTo: "TopLeftPosition = Grid.GridToPoint(cell);", hudMessage: "Hud.Show(\"Bonus!\", 2f);", goScreen: "GameSettings.ChangeScreen(new StartScreen());"
};
const LABEL = {
  change: ["change a value by…", "score +10, lives −1, ghost speed +20"], set: ["set a value to…", "lives = 3, player size = 2"], var: ["a value", "score, lives, a field, a variable"],
  local: ["make a variable here", "int count = 0;  (lives in this block)"], boolv: ["a true/false value", "a bool field or variable"],
  sound: ["play a sound", ""], remove: ["remove it", "a pellet, a ghost…"], size: ["change size", "× a factor"], speed: ["change speed", "× or set"],
  scare: ["scare", "ghosts run away"], reset: ["back to its start", ""], resetAll: ["everyone back to the start", "like losing a life"],
  spawn: ["make a new object", "a pellet, a ghost…"], gameOver: ["end the game", "win or lose"], nextLevel: ["next level", "you win after the last one"], broadcast: ["send a message", "starts other events"],
  hudMessage: ["show a message on the HUD", "for … seconds"], goScreen: ["go to another screen", "start screen…"],
  wait: ["wait … seconds", "only in a script that may wait"], repeat: ["repeat … times", "a counted loop"], forever: ["forever", "while (true)"],
  if: ["if … then", ""], ifElse: ["if … then … else", ""], waitUntil: ["wait until …", ""], repeatUntil: ["repeat until …", ""],
  while: ["while … (loop)", "while (condition)"], doWhile: ["do … while", "runs at least once"], for: ["for i from … to …", "a for loop with its own counter"],
  switch: ["switch … case", "one path per value"], break: ["exit the loop", "break"], continue: ["next round of the loop", "continue"], return: ["return (give back)", "ends the method"],
  forEach: ["for each …", "a foreach loop over a list"], stop: ["stop this script", "return"], code: ["my own C# line", ""],
  cmp: ["compare two values", "score > 100"], and: ["… and …", "both true"], or: ["… or …", "one is enough"], not: ["not …", "the opposite"],
  chance: ["…% chance", "random true/false"], touching: ["… touches …?", ""], keyDown: ["key held?", ""], keyPressed: ["key just pressed?", ""],
  scared: ["is scared?", ""], noneLeft: ["none left?", ""], csBool: ["my own C# condition", ""], isType: ["… is a …?", "ghost is ChaserGhost"],
  walkable: ["cell is walkable?", ""], canGo: ["can go this way?", "brain only"],
  math: ["a + b, a × b…", "math"], random: ["random number", "from … to …"], count: ["how many …", "list.Count"], prop: ["cell / speed / size of …", ""],
  distance: ["distance between two", "in cells"], csNum: ["my own C# number", ""], num: ["a plain number", "0, 10, 1.5"],
  fn: ["Math: max, min, abs, sqrt…", ""], cast: ["(int) / (float)", "a cast"], tern: ["… ? a : b", "pick one of two"], str: ["a text", "\"Hello\""], join: ["text + value", "\"Lives: \" + lives"],
  call: ["call a method", "do what a method does"], callv: ["a method's answer", "a method that returns a value"], callb: ["a method's yes/no", "a method that returns bool"],
  dt: ["seconds of this frame", "for smooth movement"], cellOf: ["the cell of …", ""], cellAhead: ["cells ahead of …", ""], cellXY: ["cell (x, y)", ""], cellPlus: ["cell + direction", ""],
  dirConst: ["a direction", "right, left, up, down"], dirTowards: ["the way towards a cell", "brain only"], dirAway: ["the way away from a cell", "brain only"],
  dirRandom: ["a random way", "brain only"], dirOf: ["the direction of …", ""], optCount: ["number of ways", "brain only"],
  moveBy: ["move by x, y per second", ""], moveTo: ["jump to a cell", ""]
};
const PALETTE = {
  events:  ["broadcast"],
  control: ["if", "ifElse", "repeat", "for", "while", "doWhile", "forever", "repeatUntil", "forEach", "switch", "break", "continue", "wait", "waitUntil", "return", "stop"],
  game:    ["remove", "size", "speed", "scare", "reset", "resetAll", "spawn", "hudMessage", "goScreen", "nextLevel", "gameOver"],
  sound:   ["sound"],
  vars:    ["local", "set", "change", "var", "boolv"],
  ops:     ["math", "fn", "random", "cast", "tern", "str", "join", "cmp", "and", "or", "not", "chance"],
  sense:   ["touching", "keyDown", "keyPressed", "scared", "isType", "noneLeft", "count", "prop", "distance"],
  classes: ["call", "callv", "callb"],
  move:    ["moveBy", "moveTo", "cellOf", "cellAhead", "cellXY", "cellPlus", "walkable", "dirConst", "dirOf", "dirTowards", "dirAway", "dirRandom", "canGo", "optCount", "dt"],
  cs:      ["code", "csBool", "csNum"]
};
const CAT_OF = {};
Object.entries(PALETTE).forEach(([c, ks]) => ks.forEach(k => CAT_OF[k] = c));
CAT_OF.num = "ops"; CAT_OF.true = "ops";
// what a block can't do inside a class (it needs PlayScreen)
const EVENT_ONLY = ["gameOver", "nextLevel", "resetAll", "spawn", "broadcast", "wait", "waitUntil", "forever", "repeatUntil", "forEach", "count", "noneLeft", "touching", "distance", "stop", "goScreen"];
const BRAIN_ONLY = ["dirTowards", "dirAway", "dirRandom", "canGo", "optCount"];
const FRAME_ONLY = ["dt", "moveBy"];
function allowed(k, cx) {
  if (cx.kind === "class" && EVENT_ONLY.includes(k)) return false;
  if (BRAIN_ONLY.includes(k) && !cx.brain) return false;
  if (FRAME_ONLY.includes(k) && !cx.gameTime) return false;
  if (k === "return" && cx.kind === "event") return true;
  return true;
}
const HATS = [["start", "when the game starts"], ["touch", "when … touches …"], ["key", "when a key is …"], ["allGone", "when there is no … left"], ["when", "when ⬡ becomes true"], ["message", "when I receive …"], ["always", "every frame"]];

/* ------------------------------------------------------------ the classes of the game, for the menus */
function classNames() { return [...P().objects.map(o => o.name), ...(P().objects.some(o => o.kind === "enemy") ? [enemyBase()] : [])]; }
function clsMembers(cls) { const k = cls === enemyBase() ? P().enemyBase.cls : objOf(cls)?.cls; return k ? k.members : []; }
const parentCls = cls => objOf(cls)?.kind === "enemy" ? enemyBase() : null;
function membersOf(cls, kind) { const out = []; for (let c = cls; c; c = parentCls(c)) clsMembers(c).filter(m => kind === "method" ? m.kind === "method" : m.kind !== "method").forEach(m => { if (!out.some(x => x.m.name === m.name)) out.push({ m, owner: c }); }); return out; }
function anyMember(name) { for (const c of classNames()) { const f = clsMembers(c).find(m => m.name === name && m.kind !== "method"); if (f) return f; } return null; }

/* ------------------------------------------------------------ new blocks */
function newBlock(kind, cx) {
  cx = cx || CX || { kind: "event", owner: { script: [] } };
  const N = v => ({ k: "num", v });
  const e = cx.kind === "event" ? cx.owner : null;
  const firstPickup = P().objects.find(o => o.kind === "pickup")?.name;
  const firstEnemy = P().objects.some(o => o.kind === "enemy") ? "*enemy" : firstPickup;
  const touch = e && e.trigger.type === "touch";
  const t = cx.kind === "class" ? "self" : touch ? "other" : "player";
  const msg = P().events.find(x => x.trigger.type === "message")?.trigger.message || "message1";
  const firstM = cx.cls ? membersOf(cx.cls, "method")[0] : null;
  const B = {
    change: { k: "change", var: cx.kind === "class" ? (membersOf(cx.cls)[0] ? "m:" + membersOf(cx.cls)[0].m.name : "prop:speed") : "score", target: t, value: N(10) },
    set: { k: "set", var: cx.kind === "class" ? (membersOf(cx.cls)[0] ? "m:" + membersOf(cx.cls)[0].m.name : "prop:speed") : P().variables[0]?.name || "score", target: t, value: N(0) },
    sound: { k: "sound", sound: P().sounds[0]?.name }, remove: { k: "remove", target: cx.kind === "class" ? "self" : touch ? "other" : "all:" + (firstPickup || "*enemy") },
    gameOver: { k: "gameOver", won: false }, nextLevel: { k: "nextLevel" }, size: { k: "size", target: t, factor: N(1.5) }, speed: { k: "speed", target: cx.kind === "class" ? "self" : "player", op: "mul", value: N(1.5) },
    scare: { k: "scare", target: cx.kind === "class" ? "self" : "all:*enemy", seconds: N(6) }, reset: { k: "reset", target: t }, resetAll: { k: "resetAll" },
    spawn: { k: "spawn", object: firstPickup || P().objects.find(o => o.kind !== "player")?.name, at: "player" }, broadcast: { k: "broadcast", message: msg },
    hudMessage: { k: "hudMessage", text: { k: "str", v: "Bonus!" }, seconds: N(2) }, goScreen: { k: "goScreen", screen: "start" },
    wait: { k: "wait", seconds: N(2) }, waitUntil: { k: "waitUntil", cond: null }, if: { k: "if", cond: null, then: [], else: null }, ifElse: { k: "if", cond: null, then: [], else: [] },
    repeat: { k: "repeat", times: N(10), body: [] }, repeatUntil: { k: "repeatUntil", cond: null, body: [] }, forever: { k: "forever", body: [] },
    while: { k: "while", cond: null, body: [] }, doWhile: { k: "doWhile", body: [], cond: null },
    for: { k: "for", name: "i", from: N(0), op: "<", to: N(10), step: N(1), body: [] },
    switch: { k: "switch", value: { k: "var", var: "score" }, cases: [{ k: "case", v: 1, body: [] }], def: [] },
    break: { k: "break" }, continue: { k: "continue" }, return: cx.returns === "bool" ? { k: "return", bval: null } : cx.returns && cx.returns !== "void" ? { k: "return", value: cx.returns === "Point" ? { k: "dirConst", dir: "right" } : N(0) } : { k: "return" },
    local: { k: "local", name: "count", type: "int", value: N(0) }, call: { k: "call", target: t, method: firstM ? firstM.m.name : "" },
    forEach: { k: "forEach", object: firstEnemy, body: [] }, stop: { k: "stop" }, code: { k: "code", code: "" },
    cmp: { k: "cmp", a: { k: "var", var: cx.kind === "class" ? "set:CELLSIZE" : "score" }, op: ">", b: N(100) }, and: { k: "and", a: null, b: null }, or: { k: "or", a: null, b: null }, not: { k: "not", a: null },
    keyDown: { k: "keyDown", key: "Space" }, keyPressed: { k: "keyPressed", key: "Space" }, touching: { k: "touching", target: "player", object: firstEnemy },
    scared: { k: "scared", target: cx.kind === "class" ? "self" : touch ? "other" : "player" }, noneLeft: { k: "noneLeft", object: firstPickup || "*enemy" }, chance: { k: "chance", percent: N(50) },
    csBool: { k: "csBool", code: "true" }, var: { k: "var", var: cx.kind === "class" ? "set:CELLSIZE" : "score", target: t }, boolv: { k: "boolv", var: "", target: t },
    math: { k: "math", a: N(1), op: "+", b: N(1) }, random: { k: "random", a: N(1), b: N(10) },
    count: { k: "count", object: firstEnemy }, prop: { k: "prop", prop: "cellX", target: cx.kind === "class" ? "self" : "player" }, distance: { k: "distance", a: "player", b: touch ? "other" : "player" }, csNum: { k: "csNum", code: "0" },
    fn: { k: "fn", fn: "Max", a: N(1), b: N(2) }, cast: { k: "cast", to: "int", a: N(1.5) }, tern: { k: "tern", cond: null, a: N(1), b: N(2) }, str: { k: "str", v: "Hello" },
    join: { k: "join", a: { k: "str", v: "Lives: " }, b: { k: "var", var: "score" } },
    callv: { k: "callv", target: t, method: firstM ? firstM.m.name : "" }, callb: { k: "callb", target: t, method: firstM ? firstM.m.name : "" },
    isType: { k: "isType", target: t, type: P().objects.find(o => o.kind === "enemy")?.name || enemyBase() }, walkable: { k: "walkable", cell: { k: "cellOf", target: t } },
    canGo: { k: "canGo", dir: { k: "dirConst", dir: "up" } }, dt: { k: "dt" }, cellOf: { k: "cellOf", target: "player" }, cellAhead: { k: "cellAhead", target: "player", n: N(4) },
    cellXY: { k: "cellXY", a: N(13), b: N(11) }, cellPlus: { k: "cellPlus", a: { k: "cellOf", target: t }, b: { k: "dirConst", dir: "up" } }, dirConst: { k: "dirConst", dir: "up" },
    dirTowards: { k: "dirTowards", cell: { k: "cellOf", target: "player" } }, dirAway: { k: "dirAway", cell: { k: "cellOf", target: "player" } }, dirRandom: { k: "dirRandom" },
    dirOf: { k: "dirOf", target: "player" }, optCount: { k: "optCount" }, moveBy: { k: "moveBy", target: "self", dx: N(60), dy: N(0) }, moveTo: { k: "moveTo", target: "self", cell: { k: "cellXY", a: N(13), b: N(11) } }
  };
  const n = JSON.parse(JSON.stringify(B[kind]));
  GEN.eachNode(n, x => x.id = GEN.newId());
  return n;
}
function newEvent(type) {
  const id = "e" + Date.now().toString(36);
  const pl = P().objects.find(o => o.kind === "player").name;
  const other = P().objects.find(o => o.kind !== "player")?.name;
  const trig = { start: { type: "start" }, touch: { type: "touch", a: pl, b: other }, key: { type: "key", key: "Space", mode: "pressed" }, allGone: { type: "allGone", object: other },
    when: { type: "when", cond: null }, message: { type: "message", message: "message1" }, always: { type: "always", mode: "frame" } }[type || "touch"];
  let n = "New event", i = 2; while (P().events.some(e => e.name === n)) n = "New event " + i++;
  P().events.push(GEN.upgradeEvent({ id, name: n, trigger: trig, script: [] }));
  ED.sel = "events:" + id;
  changedProject();
}

/* ------------------------------------------------------------ the model: find, take out, put in */
function scFind(o, id) {
  let found = null;
  GEN.eachNode([o.script, o.trigger], (n, parent, key) => { if (!found && n.id === id) found = { node: n, parent, key }; });
  return found;
}
function scList(o, ref) {
  const [pid, key] = ref.split("|");
  if (pid === "root") return o.script;
  const f = scFind(o, pid); return f ? f.node[key] : null;
}
function scDetach(o, id) {
  const f = scFind(o, id); if (!f) return null;
  if (Array.isArray(f.parent)) f.parent.splice(f.key, 1);
  else f.parent[f.key] = shapeOf(f.node.k) === "val" ? { k: "num", id: GEN.newId(), v: 0 } : null;
  return f.node;
}
const scContains = (node, id) => { let c = false; GEN.eachNode(node, n => { if (n.id === id) c = true; }); return c; };

/* ------------------------------------------------------------ what a block can point at */
const one = n => n === "*enemy" ? enemyBase() : n;
function scTargets(scope, opts = {}) {
  const cx = CX, o = [];
  if (cx.kind === "class") {
    o.push(["self", `itself (this ${cx.cls})`]);
    const pl = P().objects.find(x => x.kind === "player").name;
    if (cx.cls === pl) { /* the player is itself */ }
    else if (objOf(cx.cls)?.kind === "enemy" || cx.cls === enemyBase()) o.push(["player", "the player (PacMan)"]);
    if (opts.base && parentCls(cx.cls)) o.push(["base", `base (the ${parentCls(cx.cls)} version)`]);
  } else {
    const e = cx.owner;
    if (e.trigger.type === "touch") { o.push(["other", `the touched ${one(e.trigger.b)}`]); o.push(["self", `the ${one(e.trigger.a)} (itself)`]); }
    o.push(["player", "the player"]);
  }
  scope.loops.forEach(l => o.push(["loop:" + l.id, `each ${one(l.object)} (loop)`]));
  if (opts.all && cx.kind === "event") {
    P().objects.filter(x => x.kind !== "player" && (!opts.allFilter || opts.allFilter(x))).forEach(x => o.push(["all:" + x.name, "every " + x.name]));
    if (P().objects.some(x => x.kind === "enemy") && (!opts.allFilter || opts.allFilter({ kind: "enemy" }))) o.push(["all:*enemy", "every " + enemyBase()]);
  }
  return o;
}
function targetType(t, scope) {
  const cx = CX, pl = P().objects.find(x => x.kind === "player").name;
  if (!t || t === "self") return cx.kind === "class" ? cx.cls : cx.owner.trigger.type === "touch" ? one(cx.owner.trigger.a) : pl;
  if (t === "other") return one(cx.owner.trigger.b);
  if (t === "player") return pl;
  if (t === "base") return parentCls(cx.cls);
  if (t.startsWith("loop:")) { const l = scope.loops.find(x => x.id === t.slice(5)); return l ? one(l.object) : null; }
  if (t.startsWith("all:")) return one(t.slice(4));
  return null;
}
const objChoices = (any, filter) => {
  const l = P().objects.filter(o => !filter || filter(o)).map(o => [o.name, o.name]);
  if (any && P().objects.some(o => o.kind === "enemy")) l.push(["*enemy", "any " + enemyBase()]);
  return l;
};
function varType(n, scope) {
  const v = String(n.var || "");
  if (v === "score" || v === "highscore" || v === "levelNumber") return "int";
  if (v === "time" || v.startsWith("prop:")) return "float";
  if (v.startsWith("set:")) return ((S.gen && S.gen.constants) || []).find(k => k.name === v.slice(4))?.type || "int";
  if (v.startsWith("m:")) { const t = targetType(n.target, scope); const f = t && membersOf(t).find(x => x.m.name === v.slice(2)); return (f ? f.m : anyMember(v.slice(2)) || {}).type || "int"; }
  if (v.startsWith("local:")) return (scope.locals.find(l => l.name === v.slice(6)) || {}).type || "int";
  if (v.startsWith("b:")) return CX.backing || "int";
  if (v === "value") return CX.setter || "int";
  return (P().variables.find(x => x.name === v) || {}).type || "int";
}
// every value the blocks can read or change, grouped
function varSelect(n, key, mode, scope, onlyType) {
  const cur = String(n[key]);
  const cx = CX;
  const o = (v, t, type) => onlyType && type !== onlyType ? "" : `<option value="${esc(v)}" ${v === cur ? "selected" : ""}>${esc(t)}</option>`;
  const grp = (label, inner) => inner ? `<optgroup label="${esc(label)}">${inner}</optgroup>` : "";
  let h = `<select class="sc-f" data-nid="${esc(n.id)}" data-key="${esc(key)}">${cur ? "" : `<option value="" selected>pick…</option>`}`;
  if (scope.locals.length) h += grp("Variables of this block", scope.locals.map(l => o("local:" + l.name, `${l.name} (${l.type})`, l.type)).join(""));
  if (cx.setter && mode === "read") h += grp("In a set", o("value", "value (what is being set)", cx.setter));
  if (cx.backing) h += grp("The field behind the property", o("b:" + cx.prop, "_" + cx.prop.charAt(0).toLowerCase() + cx.prop.slice(1), cx.backing));
  if (cx.kind === "class") {
    h += grp(`This class (${cx.cls})`, membersOf(cx.cls).map(({ m, owner }) => o("m:" + m.name, `${m.name} (${m.type || "int"}${owner !== cx.cls ? ", from " + owner : ""}${m.access !== "public" ? ", " + m.access : ""})`, m.type || "int")).join(""));
    if (mode === "write") h += grp("Its own body", o("prop:speed", "its speed", "float") + o("prop:size", "its size (cells)", "float"));
  } else {
    h += grp("The game", o("score", "score", "int") + o("time", "seconds played", "float") + (mode === "read" ? o("highscore", "high score (read only)", "int") + o("levelNumber", "level number (read only)", "int") : ""));
    h += grp("Your variables", P().variables.map(v => o(v.name, `${v.name} (${v.type || "int"})`, v.type || "int")).join("") || (onlyType ? "" : `<option disabled>(none yet: build → variables)</option>`));
    if (mode === "write") h += grp("Of an object", o("prop:speed", "the speed of…", "float") + o("prop:size", "the size (cells) of…", "float"));
    h += classNames().map(c => grp(`Fields / properties of a ${c}`, clsMembers(c).filter(m => m.kind !== "method").map(m => o("m:" + m.name, `${m.name} of… (${m.type || "int"}${m.access !== "public" ? ", " + m.access : ""})`, m.type || "int")).join(""))).join("");
  }
  if (mode === "read") {
    const consts = (S.gen && S.gen.constants) || [];
    const groups = {}; consts.forEach(k => (groups[k.group] = groups[k.group] || []).push(k));
    h += Object.entries(groups).map(([g, ks]) => grp(`Settings · ${g} (fixed)`, ks.map(k => o("set:" + k.name, k.name + " = " + k.value, k.type)).join(""))).join("");
  }
  return h + "</select>";
}
const needsTarget = v => /^(m:|prop:)/.test(String(v));
const messages = () => [...new Set(P().events.filter(x => x.trigger.type === "message").map(x => x.trigger.message).concat((() => { const m = []; P().events.forEach(e => GEN.eachNode(e.script, n => { if (n.k === "broadcast") m.push(n.message); })); return m; })()))].filter(Boolean);

/* ------------------------------------------------------------ rendering */
const fld = (n, key, options) => `<select class="sc-f" data-nid="${esc(n.id)}" data-key="${esc(key)}">${options.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(n[key]) ? "selected" : ""}>${esc(t)}</option>`).join("")}${options.some(([v]) => String(v) === String(n[key])) ? "" : `<option selected value="${esc(n[key] ?? "")}">${esc(n[key] || "pick…")}</option>`}</select>`;
const txt = (n, key, size, ph) => `<input class="sc-txt" value="${esc(n[key] ?? "")}" data-nid="${esc(n.id)}" data-key="${esc(key)}" size="${Math.max(size || 4, String(n[key] ?? "").length)}" placeholder="${esc(ph || "")}">`;
function slotV(n, key, scope) {
  const c = n[key];
  if (c && c.k === "num") return `<span class="sc-slot v" data-slot="${esc(n.id)}|${key}|v"><button class="sc-swap" data-slotpick="v" title="Put a value, a method, math… here instead">▾</button><input class="sc-num" type="number" step="any" value="${esc(c.v)}" data-numid="${esc(c.id)}" title="${c.name ? "constant " + esc(c.name) : "a number (it becomes a named constant in GameSettings)"}"></span>`;
  if (!c) return `<span class="sc-slot v empty" data-slot="${esc(n.id)}|${key}|v" data-slotpick="v" title="Click to pick, or drop a value here">value</span>`;
  return `<span class="sc-slot v filled" data-slot="${esc(n.id)}|${key}|v">${blockHtml(c, scope)}</span>`;
}
function slotB(n, key, scope) {
  const c = n[key];
  return `<span class="sc-slot b ${c ? "filled" : "empty"}" data-slot="${esc(n.id)}|${key}|b" ${c ? "" : 'data-slotpick="b" title="Click to pick, or drop a condition here"'}>${c ? blockHtml(c, scope) : "condition?"}</span>`;
}
function stackHtml(list, ref, scope) {
  let h = `<div class="sc-stack" data-list="${esc(ref)}">`;
  let sc = scope;
  (list || []).forEach((n, i) => {
    h += `<div class="sc-dz" data-list="${esc(ref)}" data-index="${i}"></div>` + blockHtml(n, sc);
    if (n && n.k === "local") sc = Object.assign({}, sc, { locals: sc.locals.concat([{ name: n.name || "x", type: n.type || "int" }]) });
  });
  h += `<div class="sc-dz end" data-list="${esc(ref)}" data-index="${(list || []).length}"></div><button class="sc-add" data-addto="${esc(ref)}">+ add a block</button></div>`;
  return h;
}
// the arguments of a method call: one slot per parameter
function argSlots(n, scope) {
  const t = targetType(n.target, scope);
  const f = t && membersOf(n.target === "base" ? parentCls(CX.cls) : t, "method").find(x => x.m.name === n.method);
  if (!f) return "( )";
  return "( " + (f.m.params || []).map((pa, i) => `<span class="sc-arg">${esc(pa.name)}:</span>${pa.type === "bool" ? slotB(n, "a" + i, scope) : slotV(n, "a" + i, scope)}`).join(", ") + " )";
}
function methodChoices(n, scope, want) {
  const t = targetType(n.target, scope);
  const list = t ? membersOf(n.target === "base" ? parentCls(CX.cls) : t, "method") : [];
  return list.filter(x => !want || (want === "bool" ? x.m.returns === "bool" : want === "value" ? x.m.returns && x.m.returns !== "void" && x.m.returns !== "bool" : true))
    .map(x => [x.m.name, `${x.m.name}()${x.owner !== t ? " from " + x.owner : ""}${x.m.access !== "public" ? " · " + x.m.access : ""}`]);
}
function partsOf(n, scope) {
  const T = (key, opts) => fld(n, key, scTargets(scope, opts));
  const V = key => slotV(n, key, scope), C = key => slotB(n, key, scope);
  const enemyOnly = { all: true, allFilter: o => o.kind === "enemy" };
  const keys = KEYS.concat(["Up", "Down", "Left", "Right"]).map(k => [k, k]);
  switch (n.k) {
    case "change": case "set": {
      const of = needsTarget(n.var) && !(CX.kind === "class" && String(n.var).startsWith("prop:")) ? ` of ${T("target", { all: true, allFilter: o => n.var !== "prop:speed" || o.kind === "enemy" })}` : "";
      const type = varType(n, scope);
      const slot = type === "bool" ? (n.k === "set" ? C("bval") : "<i class='muted'>(a bool can only be set)</i>") : V("value");
      return `${n.k} ${varSelect(n, "var", "write", scope)}${of} ${n.k === "change" ? (type === "string" ? "+ text" : "by") : "to"} ${slot}`;
    }
    case "local": return `make variable ${txt(n, "name", 5, "name")} : ${fld(n, "type", TYPE_OPTS)} = ${n.type === "bool" ? C("bval") : V("value")}`;
    case "sound": return `play sound ${fld(n, "sound", P().sounds.map(s => [s.name, s.name]))}`;
    case "remove": return `remove ${T("target", { all: true })}`;
    case "gameOver": return `end the game: ${fld(n, "won", [["false", "game over"], ["true", "you win"]])}`;
    case "nextLevel": return `go to the next level <span class="muted">(you win after the last one)</span>`;
    case "size": return `size of ${T("target", { all: true })} × ${V("factor")}`;
    case "speed": return `${fld(n, "op", [["mul", "multiply speed of"], ["set", "set speed of"]])} ${T("target", { all: true, allFilter: o => o.kind === "enemy" })} ${n.op === "set" ? "to" : "by"} ${V("value")}`;
    case "scare": return `scare ${T("target", enemyOnly)} for ${V("seconds")} s`;
    case "reset": return `send ${T("target", enemyOnly)} back to its start`;
    case "resetAll": return `everyone back to the start`;
    case "spawn": return `make a new ${fld(n, "object", objChoices(false, o => o.kind !== "player"))} at ${fld(n, "at", scTargets(scope))}`;
    case "broadcast": return `send message <input class="sc-txt" list="scMsgs" value="${esc(n.message || "")}" data-nid="${esc(n.id)}" data-key="message" size="${Math.max(6, (n.message || "").length)}">`;
    case "hudMessage": return `show on the HUD ${V("text")} for ${V("seconds")} s`;
    case "goScreen": return `go to the ${fld(n, "screen", [["start", "start screen"], ["gameOver", "game over screen (lost)"], ["win", "game over screen (won)"]])}`;
    case "wait": return `wait ${V("seconds")} seconds`;
    case "waitUntil": return `wait until ${C("cond")}`;
    case "stop": return `stop this script`;
    case "break": return `exit the loop <span class="muted">(break)</span>`;
    case "continue": return `next round <span class="muted">(continue)</span>`;
    case "return": return CX.returns === "bool" ? `return ${C("bval")}` : CX.returns && CX.returns !== "void" ? `return ${V("value")}` : `return <span class="muted">(end here)</span>`;
    case "call": return `call ${T("target", { base: true })} . ${fld(n, "method", methodChoices(n, scope))} ${argSlots(n, scope)}`;
    case "code": return `C# <textarea class="sc-code" data-nid="${esc(n.id)}" data-key="code" rows="${Math.max(1, String(n.code || "").split("\n").length)}" placeholder="_score += 1;">${esc(n.code || "")}</textarea>`;
    case "cmp": return `${V("a")} ${fld(n, "op", CMP_OPS)} ${V("b")}`;
    case "and": return `${C("a")} and ${C("b")}`;
    case "or": return `${C("a")} or ${C("b")}`;
    case "not": return `not ${C("a")}`;
    case "keyDown": return `key ${fld(n, "key", keys)} held?`;
    case "keyPressed": return `key ${fld(n, "key", keys)} pressed?`;
    case "touching": return `${T("target")} touches ${fld(n, "object", objChoices(true))}?`;
    case "scared": return `${T("target")} is scared?`;
    case "noneLeft": return `no ${fld(n, "object", objChoices(true, o => o.kind !== "player"))} left?`;
    case "chance": return `${V("percent")} % chance`;
    case "csBool": return `C# ${txt(n, "code", 6)}`;
    case "true": return "true";
    case "boolv": return `${varSelect(n, "var", "read", scope, "bool")}${needsTarget(n.var) ? " of " + T("target") : ""}`;
    case "callb": return `${T("target", { base: true })} . ${fld(n, "method", methodChoices(n, scope, "bool"))} ${argSlots(n, scope)}`;
    case "isType": return `${T("target")} is a ${fld(n, "type", classNames().map(c => [c, c]))}?`;
    case "walkable": return `cell ${V("cell")} walkable?`;
    case "canGo": return `can go ${V("dir")}?`;
    case "var": return `${varSelect(n, "var", "read", scope)}${needsTarget(n.var) && !(CX.kind === "class" && n.target === "self" && false) ? " of " + T("target") : ""}`;
    case "math": return `${V("a")} ${fld(n, "op", MATH_OPS)} ${V("b")}`;
    case "fn": return `${fld(n, "fn", [["Max", "Max"], ["Min", "Min"], ["Abs", "Abs"], ["Sqrt", "Sqrt"], ["Round", "Round"], ["Floor", "Floor"], ["Ceiling", "Ceiling"], ["Pow", "Pow"]])} (${V("a")}${["Max", "Min", "Pow"].includes(n.fn) ? ", " + V("b") : ""})`;
    case "cast": return `(${fld(n, "to", [["int", "int"], ["float", "float"]])}) ${V("a")}`;
    case "tern": return `${C("cond")} ? ${V("a")} : ${V("b")}`;
    case "str": return `"${txt(n, "v", 5)}"`;
    case "join": return `${V("a")} + ${V("b")} <span class="muted">text</span>`;
    case "callv": return `${T("target", { base: true })} . ${fld(n, "method", methodChoices(n, scope, "value"))} ${argSlots(n, scope)}`;
    case "random": return `random ${V("a")} to ${V("b")}`;
    case "count": return `number of ${fld(n, "object", objChoices(true, o => o.kind !== "player"))}`;
    case "prop": return `${fld(n, "prop", [["cellX", "cell x"], ["cellY", "cell y"], ["speed", "speed"], ["size", "size (cells)"]])} of ${T("target")}`;
    case "distance": return `distance ${fld(n, "a", scTargets(scope))} ↔ ${fld(n, "b", scTargets(scope))}`;
    case "csNum": return `C# ${txt(n, "code", 4)}`;
    case "dt": return "seconds of this frame";
    case "cellOf": return `cell of ${T("target")}`;
    case "cellAhead": return `${V("n")} cells ahead of ${T("target")}`;
    case "cellXY": return `cell (${V("a")}, ${V("b")})`;
    case "cellPlus": return `${V("a")} + ${V("b")}`;
    case "dirConst": return fld(n, "dir", [["right", "→ right"], ["left", "← left"], ["up", "↑ up"], ["down", "↓ down"], ["none", "· none"]]);
    case "dirTowards": return `the way towards ${V("cell")}`;
    case "dirAway": return `the way away from ${V("cell")}`;
    case "dirRandom": return "a random way";
    case "dirOf": return `direction of ${T("target")}`;
    case "optCount": return "number of ways";
    case "moveBy": return `move by x ${V("dx")} y ${V("dy")} pixels / second`;
    case "moveTo": return `jump to ${V("cell")}`;
  }
  return esc(n.k);
}
function blockHtml(n, scope) {
  if (!n) return "";
  const shape = shapeOf(n.k);
  const cat = n.k === "if" ? "control" : CAT_OF[n.k] || "cs";
  const bad = !allowed(n.k, CX) ? " sc-bad" : "";
  const common = `data-id="${esc(n.id)}" data-flash="${esc(n.id)}" draggable="true" style="--c:${CATS[cat].color}" title="C#: ${esc(CS_HINT[n.k === "if" && Array.isArray(n.else) ? "ifElse" : n.k] || "")}${bad ? " · this block can't be here" : ""}"`;
  const x = `<button class="sc-del" data-del="${esc(n.id)}" aria-label="Remove">×</button>`;
  if (shape === "val") return `<span class="sc-b val${bad}" ${common}>${partsOf(n, scope)}${x}</span>`;
  if (shape === "bool") return `<span class="sc-b bool${bad}" ${common}><span class="sc-q">?</span>${partsOf(n, scope)}${x}</span>`;
  const tools = `<span class="sc-tools"><button data-mv="-1" data-mvid="${esc(n.id)}" aria-label="Move up">↑</button><button data-mv="1" data-mvid="${esc(n.id)}" aria-label="Move down">↓</button><button class="sc-del" data-del="${esc(n.id)}" aria-label="Delete block">×</button></span>`;
  if (C_BLOCKS.includes(n.k)) {
    let inner = scope;
    if (n.k === "forEach") inner = Object.assign({}, scope, { loops: scope.loops.concat([{ id: n.id, object: n.object }]) });
    if (n.k === "for") inner = Object.assign({}, scope, { locals: scope.locals.concat([{ name: n.name || "i", type: "int" }]) });
    const head = n.k === "if" ? `if ${slotB(n, "cond", scope)} then` : n.k === "repeat" ? `repeat ${slotV(n, "times", scope)} times` : n.k === "repeatUntil" ? `repeat until ${slotB(n, "cond", scope)}` :
      n.k === "forever" ? "forever" : n.k === "while" ? `while ${slotB(n, "cond", scope)}` : n.k === "doWhile" ? "do" :
      n.k === "for" ? `for ${txt(n, "name", 2)} from ${slotV(n, "from", scope)} while ${esc(n.name || "i")} ${fld(n, "op", [["<", "<"], ["<=", "≤"], [">", ">"], [">=", "≥"]])} ${slotV(n, "to", inner)} step ${slotV(n, "step", scope)}` :
      n.k === "switch" ? `switch on ${slotV(n, "value", scope)}` : `for each ${fld(n, "object", objChoices(true, o => o.kind !== "player"))} <span class="sc-each">each one</span>`;
    let h = `<div class="sc-b c ${n.k === "forever" ? "cap" : ""}" ${common}><div class="sc-h">${head}${tools}</div>`;
    if (n.k === "switch") {
      (n.cases || []).forEach(cs => { h += `<div class="sc-h else">case ${txt(cs, "v", 3)}: <button class="sc-mini" data-delcase="${esc(cs.id)}" title="Remove this case">×</button></div><div class="sc-mouth">${stackHtml(cs.body, cs.id + "|body", scope)}</div>`; });
      h += Array.isArray(n.def) ? `<div class="sc-h else">default (any other value): <button class="sc-mini" data-nodef="${esc(n.id)}" title="Remove default">×</button></div><div class="sc-mouth">${stackHtml(n.def, n.id + "|def", scope)}</div>` : "";
      return h + `<div class="sc-f"><button class="sc-mini" data-addcase="${esc(n.id)}">+ case</button>${Array.isArray(n.def) ? "" : ` <button class="sc-mini" data-adddef="${esc(n.id)}">+ default</button>`} · every case ends with break</div></div>`;
    }
    h += `<div class="sc-mouth">${stackHtml(n[n.k === "if" ? "then" : "body"], n.id + "|" + (n.k === "if" ? "then" : "body"), inner)}</div>`;
    if (n.k === "if" && Array.isArray(n.else)) h += `<div class="sc-h else">else</div><div class="sc-mouth">${stackHtml(n.else, n.id + "|else", scope)}</div>`;
    const foot = n.k === "if" ? "end if" : n.k === "forever" ? "↻ back to the top, forever" : n.k === "doWhile" ? `↻ while ${slotB(n, "cond", scope)}` : "↻ end of the loop";
    return h + `<div class="sc-f">${foot}</div></div>`;
  }
  return `<div class="sc-b stmt${bad} ${["gameOver", "nextLevel", "stop", "return", "break", "continue", "goScreen"].includes(n.k) ? "cap" : ""}" ${common}>${partsOf(n, scope)}${tools}</div>`;
}
function hatHtml(e) {
  const t = e.trigger;
  let inner = "";
  if (t.type === "touch") inner = `when ${sel("hatA", t.a, objChoices(true))} touches ${sel("hatB", t.b, objChoices(true))}`;
  else if (t.type === "key") inner = `when key ${sel("hatKey", t.key || "Space", KEYS.concat(["Up", "Down", "Left", "Right"]).map(k => [k, k]))} is ${sel("hatMode", t.mode || "pressed", [["pressed", "pressed"], ["released", "released"], ["held", "held (every frame)"]])}`;
  else if (t.type === "allGone") inner = `when there is no ${sel("hatObj", t.object, objChoices(true, o => o.kind !== "player"))} left`;
  else if (t.type === "when") inner = `when ${slotB(t, "cond", { loops: [], locals: [] }).replace(/data-slot="[^|"]*\|/, 'data-slot="hat|')} becomes true`;
  else if (t.type === "message") inner = `when I receive <input class="sc-txt hatMsg" list="scMsgs" value="${esc(t.message || "")}" size="${Math.max(6, (t.message || "").length)}">`;
  else if (t.type === "always") inner = "every frame";
  else inner = "when the game starts";
  return `<div class="sc-b hat" data-flash="hat:${esc(e.id)}" style="--c:${CATS.events.color}">${inner}
    <select class="sc-hatType" aria-label="Kind of event" title="Change the kind of event">${HATS.map(([v, l]) => `<option value="${v}" ${v === t.type ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>`;
}

function paletteHtml(cx) {
  CX = cx;
  const scope = { loops: [], locals: (cx.locals || []).slice() };
  const sample = k => {
    const n = newBlock(k, cx);
    const html = blockHtml(n, scope).replace(/ data-id="[^"]*"/g, "").replace(/<span class="sc-tools">.*?<\/span>/g, "").replace(/<button class="sc-(del|add|mini)"[^>]*>[^<]*<\/button>/g, "").replace(/data-flash="[^"]*"/g, "").replace(/data-slotpick="[^"]*"/g, "");
    return `<div class="sc-pal-item" draggable="true" data-new="${k}" title="C#: ${esc(CS_HINT[k] || "")}">${html}</div>`;
  };
  const cats = Object.keys(CATS).filter(c => (c !== "events" || cx.kind === "event") && PALETTE[c].some(k => allowed(k, cx)));
  if (!cats.includes(SC.cat)) SC.cat = cats.includes("control") ? "control" : cats[0];
  let items = PALETTE[SC.cat].filter(k => allowed(k, cx)).map(sample).join("");
  if (SC.cat === "events") items = `<p class="sc-note">Click a hat to start a <b>new event</b> with it:</p>` + HATS.map(([v, l]) => `<button class="sc-b hat small" data-newev="${v}" style="--c:${CATS.events.color}">${esc(l)}</button>`).join("") + `<p class="sc-note">Messages connect events: one sends, the other (“when I receive”) runs.</p>` + items;
  if (SC.cat === "vars") items += `<p class="sc-note">${cx.kind === "class" ? `A <b>field</b> or <b>property</b> lives as long as the object: add one on the <button class="linkbtn" data-gocls="${esc(cx.cls)}">${esc(cx.cls)} page</button>. A variable made here lives only in this block.` : `<button class="linkbtn" data-govars="1">+ make a game variable</button> · a variable made with “make variable” lives only in its block.`}</p>`;
  if (SC.cat === "classes") items = `<p class="sc-note">Methods are written on an object's page (build → an object → its C#). Call them from here.</p>` + items;
  if (SC.cat === "cs") items = `<p class="sc-note">Your own C#, exactly as you type it. It runs in the real game (not in the mirror).</p>` + items;
  return `<div class="sc-cats">${cats.map(k => `<button class="sc-cat ${SC.cat === k ? "on" : ""}" data-cat="${k}"><i style="background:${CATS[k].color}"></i>${CATS[k].name}</button>`).join("")}</div>
    <div class="sc-items">${items}</div>
    <div class="sc-trash">drop a block here to delete it</div>`;
}

/* ------------------------------------------------------------ one script box (palette + workspace) */
// cx: { kind: "event" | "class", owner: {id, script, trigger?}, cls, locals: [{name,type}], returns, setter, backing, prop, brain, gameTime, title }
function scriptBox(cx) {
  CX = cx;
  if (SC.cat === null) { SC.cat = store.get("scCat", "control"); SC.pip = store.get("scPip", true); }
  const scope = { loops: [], locals: (cx.locals || []).slice() };
  return `<div class="sc" data-box="${esc(cx.owner.id)}">
      <aside class="sc-pal">${paletteHtml(cx)}</aside>
      <div class="sc-ws">
        ${cx.kind === "event" ? hatHtml(cx.owner) : `<div class="sc-b hat" data-flash="hat:${esc(cx.owner.id)}" style="--c:${CATS.classes.color}">${cx.title || "the code"}</div>`}
        ${stackHtml(cx.owner.script, "root|script", scope)}
      </div>
    </div>`;
}
function wireBox(root, cx) {
  const box = root.querySelector(`.sc[data-box="${CSS.escape(cx.owner.id)}"]`); if (!box) return;
  const o = cx.owner;
  const redraw = () => changedProject();
  // fields inside blocks
  $$("[data-nid]", box).forEach(inp => {
    inp.onchange = () => {
      const f = scFind(o, inp.dataset.nid); if (!f) return;
      let v = inp.value;
      if (inp.dataset.key === "won") v = v === "true";
      f.node[inp.dataset.key] = v;
      if (needsTarget(v) && !f.node.target) f.node.target = cx.kind === "class" ? "self" : o.trigger && o.trigger.type === "touch" ? "other" : "player";
      if (inp.dataset.key === "var" || inp.dataset.key === "type") {
        // a bool gets a hexagon slot, a number a round one
        const n = f.node, type = n.k === "local" ? n.type : varType(n, { loops: [], locals: cx.locals || [] });
        if (type === "bool" && n.value !== undefined) { delete n.value; if (n.bval === undefined) n.bval = null; }
        if (type !== "bool" && n.bval !== undefined) { delete n.bval; if (!n.value) n.value = { k: type === "string" ? "str" : "num", id: GEN.newId(), v: type === "string" ? "" : 0 }; }
      }
      redraw();
    };
    inp.onmousedown = ev => ev.stopPropagation();
  });
  $$("[data-numid]", box).forEach(inp => {
    inp.onchange = () => { const f = scFind(o, inp.dataset.numid); if (f) { f.node.v = Number(inp.value) || 0; redraw(); } };
    inp.onmousedown = ev => ev.stopPropagation();
  });
  $$("[data-del]", box).forEach(b => b.onclick = ev => { ev.stopPropagation(); scDetach(o, b.dataset.del); redraw(); });
  $$("[data-addto]", box).forEach(b => b.onclick = ev => {
    ev.stopPropagation();
    CX = cx;
    scMenu(b, Object.values(PALETTE).flat().concat(["ifElse"]).filter((k, i, a) => a.indexOf(k) === i && shapeOf(k === "ifElse" ? "if" : k) === "stmt" && allowed(k, cx)), k => {
      const list = scList(o, b.dataset.addto); if (!list) return;
      let at = list.length; while (at > 0 && ["gameOver", "nextLevel", "stop", "return", "break", "continue", "goScreen"].includes(list[at - 1].k)) at--;
      list.splice(at, 0, newBlock(k, cx)); redraw();
    });
  });
  $$("[data-slotpick]", box).forEach(b => b.onclick = ev => {
    ev.stopPropagation(); ev.preventDefault();
    const slot = b.closest("[data-slot]"); if (!slot) return;
    const [pid, key, kind] = slot.dataset.slot.split("|");
    CX = cx;
    const kinds = (kind === "v" ? ["num", ...VALS.filter(k => k !== "num")] : CONDS.filter(k => k !== "true")).filter(k => allowed(k, cx));
    scMenu(b, kinds, k => {
      const holder = pid === "hat" ? o.trigger : scFind(o, pid)?.node; if (!holder) return;
      holder[key] = k === "num" ? { k: "num", id: GEN.newId(), v: 0 } : newBlock(k, cx);
      redraw();
    });
  });
  $$("[data-mv]", box).forEach(b => b.onclick = ev => {
    ev.stopPropagation();
    const f = scFind(o, b.dataset.mvid); if (!f || !Array.isArray(f.parent)) return;
    const i = f.key, j = i + Number(b.dataset.mv); if (j < 0 || j >= f.parent.length) return;
    [f.parent[i], f.parent[j]] = [f.parent[j], f.parent[i]]; redraw();
  });
  $$("[data-addcase]", box).forEach(b => b.onclick = () => { const f = scFind(o, b.dataset.addcase); if (f) { const n = f.node; n.cases = n.cases || []; n.cases.push({ k: "case", id: GEN.newId(), v: n.cases.length + 1, body: [] }); redraw(); } });
  $$("[data-delcase]", box).forEach(b => b.onclick = () => { const f = scFind(o, b.dataset.delcase); if (f && Array.isArray(f.parent)) { f.parent.splice(f.key, 1); redraw(); } });
  $$("[data-adddef]", box).forEach(b => b.onclick = () => { const f = scFind(o, b.dataset.adddef); if (f) { f.node.def = []; redraw(); } });
  $$("[data-nodef]", box).forEach(b => b.onclick = () => { const f = scFind(o, b.dataset.nodef); if (f) { f.node.def = null; redraw(); } });
  wirePalette(box, cx);
  // drag and drop
  $$(".sc-ws [draggable=true]", box).forEach(b => {
    b.ondragstart = ev => { ev.stopPropagation(); SC.drag = { id: b.dataset.id, box: o.id, shape: shapeOf(scFind(o, b.dataset.id)?.node.k) }; ev.dataTransfer.setData("text/plain", "block"); ev.dataTransfer.effectAllowed = "move"; document.body.classList.add("sc-dragging", "drag-" + SC.drag.shape); };
    b.ondragend = () => scEndDrag();
  });
  const accept = z => {
    if (!SC.drag || (SC.drag.id && SC.drag.box !== o.id)) return false;
    if (z.classList.contains("sc-dz")) return SC.drag.shape === "stmt";
    if (z.dataset.slot) return z.dataset.slot.endsWith("|v") ? SC.drag.shape === "val" : SC.drag.shape === "bool";
    return false;
  };
  // ---- where a dragged block goes
  // value / condition: into the slot under the pointer.
  // a block: next to the block under the pointer (upper half = before it, lower half = after it);
  // anywhere else on the workspace = at the end of the script.
  const dzOf = (ref, index) => $$(".sc-dz", box).find(z => z.dataset.list === ref && +z.dataset.index === index);
  const mark = z => { $$(".sc-over").forEach(x => x.classList.remove("sc-over")); if (z) z.classList.add("sc-over"); };
  const place = (ev) => {
    if (!SC.drag || (SC.drag.id && SC.drag.box !== o.id)) return null;
    if (SC.drag.shape !== "stmt") {
      const z = ev.target.closest("[data-slot]");
      if (!z || !box.contains(z)) return null;
      return (z.dataset.slot.endsWith("|v") ? SC.drag.shape === "val" : SC.drag.shape === "bool") ? { slot: z } : null;
    }
    // the statement block under the pointer (not the one being dragged)
    let blk = ev.target.closest(".sc-ws .sc-b.stmt, .sc-ws .sc-b.c");
    if (blk && SC.drag.id && blk.closest(`[data-id="${CSS.escape(SC.drag.id)}"]`)) blk = null;
    if (blk) {
      const before = blk.previousElementSibling;
      if (before && before.classList.contains("sc-dz")) {
        const r = blk.getBoundingClientRect();
        let y0 = r.top, y1 = r.bottom;
        if (blk.classList.contains("c")) { const h = blk.querySelector(":scope > .sc-h").getBoundingClientRect(); const f = blk.querySelector(":scope > .sc-f").getBoundingClientRect(); if (ev.clientY < h.bottom) { y1 = h.bottom; } else if (ev.clientY > f.top) { y0 = f.top; y1 = r.bottom; return { ref: before.dataset.list, index: +before.dataset.index + 1 }; } }
        const after = ev.clientY > (y0 + y1) / 2;
        return { ref: before.dataset.list, index: +before.dataset.index + (after ? 1 : 0) };
      }
    }
    // an empty inner list (the mouth of an if / loop) or its "+ add" button
    const stack = ev.target.closest(".sc-stack");
    const ref = stack && box.contains(stack) ? stack.dataset.list : "root|script";
    const list = scList(o, ref) || o.script;
    // at the end of that list, but before end-the-game / return (nothing runs after those)
    let at = list.length; while (at > 0 && ["gameOver", "nextLevel", "stop", "return", "break", "continue", "goScreen"].includes(list[at - 1].k)) at--;
    return { ref: scList(o, ref) ? ref : "root|script", index: at };
  };
  const ws = $(".sc-ws", box);
  ws.ondragover = ev => {
    const p = place(ev); if (!p) { mark(null); return; }
    ev.preventDefault(); ev.stopPropagation();
    mark(p.slot || dzOf(p.ref, p.index));
  };
  ws.ondragleave = ev => { if (!ws.contains(ev.relatedTarget)) mark(null); };
  ws.ondrop = ev => {
    const p = place(ev); if (!p) return;
    ev.preventDefault(); ev.stopPropagation();
    const d = SC.drag; scEndDrag();
    const node = d.id ? scFind(o, d.id)?.node : newBlock(d.new, cx);
    if (!node) return;
    if (!p.slot) {
      const [pid] = p.ref.split("|");
      if (d.id && pid !== "root" && scContains(node, pid)) { toast("A block can't go inside itself."); return; }
      const list = scList(o, p.ref); if (!list) return;
      let index = p.index;
      if (d.id) { const f = scFind(o, d.id); if (f && f.parent === list && f.key < index) index--; scDetach(o, d.id); }
      list.splice(Math.min(index, list.length), 0, node);
    } else {
      const [pid, key] = p.slot.dataset.slot.split("|");
      const holder = pid === "hat" ? o.trigger : scFind(o, pid)?.node;
      if (!holder) return;
      if (d.id && scContains(node, pid)) { toast("A block can't go inside itself."); return; }
      if (d.id) scDetach(o, d.id);
      holder[key] = node;
    }
    redraw();
  };
  const pal = $(".sc-pal", box);
  pal.ondragover = ev => { if (SC.drag && SC.drag.id && SC.drag.box === o.id) { ev.preventDefault(); pal.classList.add("sc-del-over"); } };
  pal.ondragleave = () => pal.classList.remove("sc-del-over");
  pal.ondrop = ev => { ev.preventDefault(); pal.classList.remove("sc-del-over"); const d = SC.drag; scEndDrag(); if (d && d.id) { scDetach(o, d.id); redraw(); } };
  // block ↔ code
  const lineMap = () => (S.gen && S.gen.blockLines && S.gen.blockLines[o.id]) || {};
  const hl = (id, on) => (lineMap()[id] || []).forEach(l => { $$(`.sc-codearea [data-ln="${l}"]`, root).forEach(x => x.classList.toggle("hl", on)); });
  $$(".sc-ws [data-id]", box).forEach(b => {
    b.onmouseover = ev => { ev.stopPropagation(); $$(".sc-codearea .hl", root).forEach(x => x.classList.remove("hl")); $$(".sc-hover").forEach(x => x.classList.remove("sc-hover")); b.classList.add("sc-hover"); hl(b.dataset.id, true); };
    b.onmouseout = ev => { ev.stopPropagation(); b.classList.remove("sc-hover"); hl(b.dataset.id, false); };
  });
  $$(`.sc-codearea[data-for="${CSS.escape(o.id)}"] [data-ln]`, root).forEach(l => l.onclick = () => {
    const ln = +l.dataset.ln, map = lineMap();
    const id = Object.keys(map).filter(k => map[k].includes(ln)).sort((a, b) => map[a].length - map[b].length)[0];
    const b = id && $(`.sc-ws [data-id="${id}"]`, box);
    if (b) { b.scrollIntoView({ block: "center", behavior: "smooth" }); b.classList.add("sc-ping"); setTimeout(() => b.classList.remove("sc-ping"), 900); }
  });
}
function wirePalette(box, cx) {
  $$(".sc-pal [data-cat]", box).forEach(b => b.onclick = () => { SC.cat = b.dataset.cat; store.set("scCat", SC.cat); $(".sc-pal", box).innerHTML = paletteHtml(cx); wirePalette(box, cx); });
  $$("[data-new]", box).forEach(b => {
    b.ondragstart = ev => { SC.drag = { new: b.dataset.new, box: cx.owner.id, shape: shapeOf(newBlock(b.dataset.new, cx).k) }; ev.dataTransfer.setData("text/plain", "block"); ev.dataTransfer.effectAllowed = "copy"; document.body.classList.add("sc-dragging", "drag-" + SC.drag.shape); };
    b.ondragend = () => scEndDrag();
    b.onclick = ev => {
      if (ev.target.closest("select,input,textarea")) return;
      const n = newBlock(b.dataset.new, cx);
      if (shapeOf(n.k) !== "stmt") { toast("Drag this one into a " + (shapeOf(n.k) === "bool" ? "condition?" : "value") + " slot of a block, or click that slot."); return; }
      cx.owner.script.push(n); changedProject();
    };
    $$("select,input,textarea", b).forEach(x => { x.disabled = true; x.tabIndex = -1; });
  });
  $$("[data-newev]", box).forEach(b => b.onclick = () => newEvent(b.dataset.newev));
  $$("[data-govars]", box).forEach(b => b.onclick = () => { ED.sel = "variables"; renderBuildList(); renderBuildMain(); });
  $$("[data-gocls]", box).forEach(b => b.onclick = () => { ED.sel = "objects:" + b.dataset.gocls; renderBuildList(); renderBuildMain(); });
}
function scEndDrag() { SC.drag = null; document.body.classList.remove("sc-dragging", "drag-stmt", "drag-val", "drag-bool"); $$(".sc-over").forEach(x => x.classList.remove("sc-over")); }

// lines of a file with clickable line numbers
function codeArea(forId, content, ranges) {
  if (!content || !ranges.length) return `<p class="muted">No C# yet (empty, or a problem above).</p>`;
  const lines = content.split("\n");
  return ranges.map(([a, b]) => `<div class="codebox sc-codearea" data-for="${esc(forId)}"><pre>${lines.slice(a - 1, b).map((t, i) => `<span class="ln" data-ln="${a + i}"><i>${a + i}</i>${highlight(t) || " "}</span>`).join("")}</pre></div>`).join("");
}

/* ------------------------------------------------------------ the event window */
function editEvent(el, e) {
  const cx = { kind: "event", owner: e };
  const play = fileFor("Screens/PlayScreen.cs");
  const name = GEN.eventMethodName(e), ranges = [];
  if (play) {
    [`private void ${name}(`, `private IEnumerator<float> ${name}Script(`].forEach(head => { const r = methodRange(play.content, head); if (r) ranges.push(r); });
    if (e.trigger.type === "start" && !GEN.isWaiting(e)) { const r = methodRange(play.content, "public override void Initialize()"); if (r) ranges.push(r); }
  }
  el.innerHTML = `<h2><input class="evname" id="evName" value="${esc(e.name)}" aria-label="Event name"></h2>
    <p class="muted">${GEN.describeEvent(P(), e).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>")}</p>
    <datalist id="scMsgs">${messages().map(m => `<option value="${esc(m)}">`).join("")}</datalist>
    ${scriptBox(cx)}
    <div class="row" style="margin-top:10px"><button class="btn small" id="evUp">Move up</button><button class="btn small" id="evDown">Move down</button><button class="btn small" id="evDup">Duplicate</button><button class="btn small" id="evDel">Delete event</button>
      <button class="btn small" id="scPipBtn">${SC.pip ? "Hide" : "Show"} the mirror</button></div>
    <p class="muted" style="margin-top:6px;font-size:12px">Events run in this order, every frame. Hover a block to see its C#; click a line of code to find its block.</p>
    <h3>The C# it writes <span class="muted mono" style="font-size:12px">Screens/PlayScreen.cs</span></h3>
    ${codeArea(e.id, play && play.content, ranges)}
    <p><button class="btn small" id="scOpenCode">Explain it line by line</button></p>
    ${pipHtml()}`;
  wireBox(el, cx);
  const t = e.trigger;
  $("#evName").onchange = ev => { e.name = ev.target.value.trim() || "Event"; changedProject(); };
  $(".sc-hatType", el).onchange = ev => {
    const type = ev.target.value, pl = P().objects.find(o => o.kind === "player").name, other = P().objects.find(o => o.kind !== "player")?.name;
    e.trigger = { type };
    if (type === "touch") Object.assign(e.trigger, { a: t.a || pl, b: t.b || other });
    if (type === "key") Object.assign(e.trigger, { key: t.key || "Space", mode: t.mode || "pressed" });
    if (type === "allGone") e.trigger.object = t.object || other;
    if (type === "when") e.trigger.cond = t.cond || null;
    if (type === "message") e.trigger.message = t.message || messages()[0] || "message1";
    if (type === "always") e.trigger.mode = "frame";
    changedProject();
  };
  [["hatA", "a"], ["hatB", "b"], ["hatKey", "key"], ["hatMode", "mode"], ["hatObj", "object"]].forEach(([c, k]) => { const s = $("." + c, el); if (s) s.onchange = ev => { e.trigger[k] = ev.target.value; changedProject(); }; });
  if ($(".hatMsg", el)) $(".hatMsg", el).onchange = ev => { e.trigger.message = ev.target.value.trim(); changedProject(); };
  $("#scOpenCode").onclick = () => { const l = $(".sc-codearea [data-ln]", el); S.file = "Screens/PlayScreen.cs"; S.line = l ? +l.dataset.ln : 1; openWin("code"); };
  $("#evDel").onclick = () => { if (!confirm("Delete the event " + e.name + "?")) return; P().events = P().events.filter(x => x !== e); ED.sel = P().events[0] ? "events:" + P().events[0].id : "map"; changedProject(); };
  $("#evDup").onclick = () => {
    const c = JSON.parse(JSON.stringify(e)); c.id = "e" + Date.now().toString(36);
    let n = e.name + " copy", i = 2; while (P().events.some(x => x.name === n)) n = e.name + " copy " + i++;
    c.name = n; GEN.eachNode([c.script, c.trigger], x => x.id = GEN.newId());
    P().events.splice(P().events.indexOf(e) + 1, 0, c); ED.sel = "events:" + c.id; changedProject();
  };
  const move = d => { const l = P().events, i = l.indexOf(e), j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; changedProject(); };
  $("#evUp").onclick = () => move(-1); $("#evDown").onclick = () => move(1);
  wirePip(el);
}
function pipHtml() { return SC.pip ? `<div class="pip" id="scPip"><div class="pip-head">mirror <span class="muted">· plays your game</span><button class="x" id="scPipX" aria-label="Hide">×</button></div><div id="scPipHost"></div></div>` : ""; }
function wirePip(el) {
  if ($("#scPipBtn", el)) $("#scPipBtn", el).onclick = () => { SC.pip = !SC.pip; store.set("scPip", SC.pip); renderBuildMain(); };
  if ($("#scPipX")) $("#scPipX").onclick = () => { SC.pip = false; store.set("scPip", false); renderBuildMain(); };
  if (SC.pip && $("#scPipHost")) mountMirror($("#scPipHost"), true);
}

// a menu of blocks, grouped by category (click to add)
function scMenu(anchor, kinds, pick) {
  closeMenu();
  const m = document.createElement("div"); m.className = "menu sc-menu";
  const groups = {};
  kinds.forEach(k => { const c = k === "num" ? "ops" : k === "ifElse" ? "control" : CAT_OF[k] || "cs"; (groups[c] = groups[c] || []).push(k); });
  m.innerHTML = Object.entries(groups).map(([c, ks]) => `<div class="sc-mg"><div class="sc-mh"><i style="background:${CATS[c].color}"></i>${CATS[c].name}</div>${ks.map(k => `<button data-mk="${k}">${esc((LABEL[k] || [k])[0])}${(LABEL[k] || [])[1] ? `<small>${esc(LABEL[k][1])}</small>` : ""}</button>`).join("")}</div>`).join("");
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect();
  m.style.left = Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 12)) + "px";
  m.style.top = Math.max(8, Math.min(r.bottom + 4, innerHeight - m.offsetHeight - 12)) + "px";
  $$("[data-mk]", m).forEach(b => b.onclick = () => { closeMenu(); pick(b.dataset.mk); });
  setTimeout(() => document.addEventListener("click", function off(ev) { if (!m.contains(ev.target)) { closeMenu(); document.removeEventListener("click", off); } }), 0);
}
