/* =====================================================================
   The generator: project model (project.json) -> the C# files of the game.
   Every file comes back with its "parts" (segments) explained, so the code
   window can explain generated code too.
   Works in the browser and in node (for tests).
   ===================================================================== */
(function (root) {

  /* ------------------------------------------------------------ the default game: the PacMan you have now */
  const DEFAULT_PROJECT = {
    version: 1,
    title: "PAC-MAN",
    startLines: ["Arrow keys : move", "ENTER : start", "ESC : quit"],
    textures: [
      { name: "SpriteSheet", file: "maze_chase_spritesheet", rows: 8, columns: 8 }
    ],
    sounds: [
      { name: "Start", file: "start" },
      { name: "Eat", file: "eat" },
      { name: "Death", file: "death" },
      { name: "Win", file: "win" }
    ],
    startSound: "Start",
    map: {
      legend: {
        "#": { ground: "wall" }, "_": { ground: "wall" }, " ": { ground: "path" },
        "-": { ground: "door" }, "H": { ground: "house" },
        ".": { ground: "path", spawn: "Pellet" },
        "P": { ground: "path", spawn: "Player" },
        "C": { ground: "house", spawn: "ChaserGhost" },
        "A": { ground: "house", spawn: "AmbushGhost" },
        "R": { ground: "house", spawn: "RandomGhost" }
      },
      rows: [
        "############################",
        "#............##............#",
        "#.####.#####.##.#####.####.#",
        "#.####.#####.##.#####.####.#",
        "#.####.#####.##.#####.####.#",
        "#..........................#",
        "#.####.##.########.##.####.#",
        "#.####.##.########.##.####.#",
        "#......##....##....##......#",
        "######.##### ## #####.######",
        "_____#.##### ## #####.#_____",
        "_____#.##          ##.#_____",
        "_____#.## ###--### ##.#_____",
        "######.## #HHHHHH# ##.######",
        "######.   #HCHAHR#   .######",
        "######.## #HHHHHH# ##.######",
        "_____#.## ######## ##.#_____",
        "_____#.##          ##.#_____",
        "_____#.## ######## ##.#_____",
        "######.## ######## ##.######",
        "#............##............#",
        "#.####.#####.##.#####.####.#",
        "#.####.#####.##.#####.####.#",
        "#...##.......P .......##...#",
        "###.##.##.########.##.##.###",
        "###.##.##.########.##.##.###",
        "#......##....##....##......#",
        "#.##########.##.##########.#",
        "#.##########.##.##########.#",
        "#..........................#",
        "############################"
      ]
    },
    objects: [
      { name: "Player", kind: "player", texture: "SpriteSheet", sprite: 0, speed: 100, scale: 1.5, hitbox: "cell" },
      { name: "Pellet", kind: "pickup", texture: "SpriteSheet", sprite: 56, frames: 1, scale: 1, hitbox: "center" },
      { name: "ChaserGhost", kind: "enemy", texture: "SpriteSheet", sprite: 16, speed: 90, scale: 1, behaviour: "chase", releaseDelay: 0, aheadCells: 4 },
      { name: "AmbushGhost", kind: "enemy", texture: "SpriteSheet", sprite: 40, speed: 90, scale: 1, behaviour: "ambush", releaseDelay: 3, aheadCells: 4 },
      { name: "RandomGhost", kind: "enemy", texture: "SpriteSheet", sprite: 24, speed: 90, scale: 1, behaviour: "random", releaseDelay: 6, aheadCells: 4 }
    ],
    enemyBase: { name: "Ghost", scaredSprite: 48 },
    variables: [],
    events: [
      { id: "e1", name: "Eat a pellet", trigger: { type: "touch", a: "Player", b: "Pellet" }, script: [
        { k: "change", id: "b1", var: "score", value: { k: "num", id: "b2", v: 10, name: "PELLETPOINTS" } },
        { k: "sound", id: "b3", sound: "Eat" },
        { k: "remove", id: "b4", target: "other" }] },
      { id: "e2", name: "All pellets eaten", trigger: { type: "allGone", object: "Pellet" }, script: [
        { k: "sound", id: "b5", sound: "Win" },
        { k: "nextLevel", id: "b6" }] },
      { id: "e3", name: "A ghost catches you", trigger: { type: "touch", a: "Player", b: "*enemy" }, script: [
        { k: "sound", id: "b7", sound: "Death" },
        { k: "gameOver", id: "b8", won: false }] }
    ],
    levels: [{ name: "Level 1", playerSpeed: 100, ghostSpeed: 100 }],
    hud: [
      { label: "SCORE", value: "score" },
      { label: "HIGHSCORE", value: "highscore" },
      { label: "TIME", value: "time" }
    ],
    settings: { hudColumns: 6, highscoreFile: "highscores.txt", maxHighscores: 10, maxNameLength: 8, defaultPlayerName: "PLAYER", debugKey: "G" }
  };

  /* ------------------------------------------------------------ helpers */
  const NL = "\n";
  const up = s => s.toUpperCase();
  const lowerFirst = s => s.charAt(0).toLowerCase() + s.slice(1);
  const plural = s => /s$/.test(s) ? s + "es" : /y$/.test(s) && !/[aeiou]y$/.test(s) ? s.slice(0, -1) + "ies" : s + "s";
  const listField = name => "_" + lowerFirst(plural(name));
  const num = v => {
    const n = Number(v);
    return Number.isInteger(n) ? String(n) : String(n);
  };
  const flt = v => { const s = String(Number(v)); return (s.includes(".") ? s : s) + "f"; };
  const csString = s => '"' + String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';
  const charLit = ch => ch === "'" ? "'\\''" : ch === "\\" ? "'\\\\'" : "'" + ch + "'";
  const ind = (text, n) => text.split(NL).map(l => l.length ? " ".repeat(n) + l : l).join(NL);
  const safeName = s => String(s || "").replace(/[^A-Za-z0-9_]/g, "").replace(/^[0-9]+/, "") || "Thing";

  function objectByName(p, name) { return p.objects.find(o => o.name === name); }
  const upperFirst = s => s.charAt(0).toUpperCase() + s.slice(1);
  const TYPES = ["int", "float", "bool", "string"];
  /* ------------------------------------------------------------ your own C# in a class: fields, properties, methods */
  function emptyCls() { return { members: [], ctor: { id: newId(), script: [] }, update: { id: newId(), script: [] } }; }
  function clsOf(p, name) {
    if (name === p.enemyBase.name) return p.enemyBase.cls || (p.enemyBase.cls = emptyCls());
    const o = objectByName(p, name); if (!o) return null;
    return o.cls || (o.cls = emptyCls());
  }
  const parentOf = (p, name) => objectByName(p, name)?.kind === "enemy" ? p.enemyBase.name : null;
  // C# names: a private/protected field is _camelCase, everything else PascalCase
  const memberCs = m => m.kind === "field" && m.access !== "public" ? "_" + lowerFirst(safeName(m.name)) : upperFirst(safeName(m.name));
  const backingCs = m => "_" + lowerFirst(safeName(m.name));
  function findMember(p, type, name, kind) {
    for (let c = type; c; c = parentOf(p, c)) {
      const k = clsOf(p, c), m = k && k.members.find(x => x.name === name && (kind === "method" ? x.kind === "method" : x.kind !== "method"));
      if (m) return { m, owner: c };
    }
    return null;
  }
  function canAccess(p, m, owner, from) {
    if (m.access === "public" || from === owner) return true;
    return m.access === "protected" && !!from && parentOf(p, from) === owner;
  }
  const isSub = (p, sub, base) => { for (let c = sub; c; c = parentOf(p, c)) if (c === base) return true; return false; };
  const enemies = p => p.objects.filter(o => o.kind === "enemy");
  const pickups = p => p.objects.filter(o => o.kind === "pickup");
  const player = p => p.objects.find(o => o.kind === "player");
  const spawnChars = (p, name) => Object.keys(p.map.legend).filter(ch => p.map.legend[ch].spawn === name);
  // every level of the game: level 1 is p.map.rows, the others keep their own rows (same size, same legend)
  function levelsOf(p) {
    const list = p.levels && p.levels.length ? p.levels : [{}];
    return list.map((l, i) => ({
      name: String(l.name || "Level " + (i + 1)),
      rows: i === 0 || !l.rows ? p.map.rows : l.rows,
      playerSpeed: Number(l.playerSpeed) > 0 ? Number(l.playerSpeed) : 100,
      ghostSpeed: Number(l.ghostSpeed) > 0 ? Number(l.ghostSpeed) : 100
    }));
  }
  const textureProp = t => t + "Texture";
  const rowsConst = t => t === "SpriteSheet" ? "SHEETROWS" : up(t) + "ROWS";
  const colsConst = t => t === "SpriteSheet" ? "SHEETCOLUMNS" : up(t) + "COLUMNS";

  // a file under construction: lines plus "parts" (anchor + explanation)
  function File_(path) {
    const f = { path, lines: [], parts: [] };
    f.add = (text = "") => { text.split(NL).forEach(l => f.lines.push(l)); return f; };
    f.part = (anchor, title, text, how) => { f.parts.push({ anchor, title, text, how: how || [] }); return f; };
    f.done = () => ({ path: f.path, content: f.lines.join(NL).replace(/[ \t]+$/gm, "").replace(/\n{3,}/g, "\n\n").replace(/\{\n\n/g, "{\n").replace(/\n\n(\s*\})/g, "\n$1") + NL, parts: f.parts });
    return f;
  }

  /* ------------------------------------------------------------ constants (no magic numbers in the game) */
  function makeConstants(p) {
    const c = [];
    const add = (name, type, value, group) => { if (!c.some(x => x.name === name)) c.push({ name, type, value, group }); return name; };
    p.objects.forEach(o => {
      const N = up(o.name);
      add(N + "SPRITE", "int", num(o.sprite), o.name);
      if (o.kind !== "pickup") add(N + "MOVEMENTSPEED", "float", flt(o.speed), o.name);
      if (Number(o.scale) !== 1 || o.kind === "player") add(N + "SCALE", "float", flt(o.scale), o.name);
      if (o.kind === "pickup" && Number(o.frames) > 1) add(N + "FRAMES", "int", num(o.frames), o.name);
      if (o.kind === "enemy") {
        add(N + "RELEASEDELAY", "float", flt(o.releaseDelay || 0), o.name);
        if (o.behaviour === "ambush") add(N + "AHEADCELLS", "int", num(o.aheadCells || 4), o.name);
      }
    });
    if (enemies(p).length) add(up(p.enemyBase.name) + "SCAREDSPRITE", "int", num(p.enemyBase.scaredSprite), p.enemyBase.name);
    blockConstants(p, add);
    classConstants(p, add);
    p.variables.forEach(v => { const t = v.type || "int"; if (t === "int" || t === "float") add(up(v.name) + "START", t, t === "float" ? flt(v.start || 0) : num(Math.round(Number(v.start) || 0)), "variables"); });
    // where the HUD lines and the HUD message are (in cells)
    hudLayout(p).forEach(h => { add("HUD" + h.key + "X", "float", flt(h.x), "hud"); add("HUD" + h.key + "Y", "float", flt(h.y), "hud"); });
    const hm = p.hudMessage || {};
    add("HUDMESSAGEX", "float", flt(hm.x ?? p.map.rows[0].length / 2), "hud"); add("HUDMESSAGEY", "float", flt(hm.y ?? 17), "hud");
    const levels = levelsOf(p);
    levels.forEach((l, i) => {
      add("LEVEL" + (i + 1) + "NAME", "string", csString(l.name.toUpperCase()), "levels");
      if (l.playerSpeed !== 100) add("LEVEL" + (i + 1) + "PLAYERSPEEDFACTOR", "float", flt(l.playerSpeed / 100), "levels");
      if (l.ghostSpeed !== 100) add("LEVEL" + (i + 1) + "GHOSTSPEEDFACTOR", "float", flt(l.ghostSpeed / 100), "levels");
    });
    if (levels.length > 1) add("LEVELMESSAGESECONDS", "float", flt(2), "levels");
    const L = startLayout(p);
    ["logoSize", "logoY", "titleY", "firstLineY", "lineHeight"].forEach(k => add("START" + up(k), "float", flt(L[k]), "start screen"));
    return c;
  }

  // every action gets a constant name for its number (once), so generated code has no magic numbers
  function nameConstants(p) {
    const used = new Set();
    const unique = base => { let n = base, i = 2; while (used.has(n)) n = base + i++; used.add(n); return n; };
    nameBlockNumbers(p, used, unique);
    classOwners(p).forEach(([cls, label, ow]) => eachNode(ow.script, n => {
      if (n.k !== "num") return;
      n._t = Number.isInteger(Number(n.v)) ? "int" : "float";
      if (INLINE.includes(Number(n.v))) return;
      const want = n.name && /^[A-Z][A-Z0-9]*$/.test(n.name) && !used.has(n.name) ? n.name : null;
      n._c = want ? (used.add(want), want) : unique(up(cls) + up(label) + "VALUE");
    }));
  }

  function targetLabel(p, e, target) {
    if (target === "other") return e.trigger.b === "*enemy" ? p.enemyBase.name : e.trigger.b || "Target";
    if (target === "self") return e.trigger.a || "Self";
    if (target === "player") return "Player";
    if (target && target.startsWith("all:")) return target.slice(4) === "*enemy" ? plural(p.enemyBase.name) : plural(target.slice(4));
    return "Target";
  }

  /* ------------------------------------------------------------ blocks: the scripts of the events
     An event = a hat (trigger) + a script: a list of blocks. Blocks can hold
     other blocks (if, repeat, forever, for each), conditions (hexagons) and
     values (round). Every node: { k: kind, id, ... }. */
  const STMT_KINDS = ["change", "set", "sound", "remove", "gameOver", "size", "speed", "scare", "reset", "resetAll", "spawn", "broadcast",
    "wait", "waitUntil", "if", "repeat", "repeatUntil", "forever", "forEach", "stop", "code"];
  const WAITING = ["wait", "waitUntil", "forever", "repeatUntil"];
  let idCounter = 0;
  const newId = () => "b" + Date.now().toString(36).slice(-4) + (idCounter++).toString(36) + Math.random().toString(36).slice(2, 5);

  // every node (statements, conditions, values) in x, depth first
  function eachNode(x, fn, parent, key) {
    if (Array.isArray(x)) { x.forEach((n, i) => eachNode(n, fn, x, i)); return; }
    if (!x || typeof x !== "object") return;
    if (x.k) fn(x, parent, key);
    Object.keys(x).forEach(k => { if (k !== "k" && k[0] !== "_" && x[k] && typeof x[k] === "object") eachNode(x[k], fn, x, k); });
  }
  const isWaiting = e => { let w = false; eachNode(e.script, n => { if (WAITING.includes(n.k)) w = true; }); return w; };

  // old projects: trigger + conditions + actions -> hat + script
  function upgradeEvent(e) {
    if (!Array.isArray(e.script)) {
      const N = (v, name) => ({ k: "num", v: Number(v) || 0, name });
      const acts = (e.actions || []).map(a => {
        switch (a.type) {
          case "score": return { k: "change", var: "score", value: N(a.amount, a.constant) };
          case "sound": return { k: "sound", sound: a.sound };
          case "remove": return { k: "remove", target: a.target || "other" };
          case "gameOver": return { k: "gameOver", won: !!a.won };
          case "size": return { k: "size", target: a.target || "other", factor: N(a.factor ?? 2, a.constant) };
          case "speed": return { k: "speed", target: a.target || "other", op: "mul", value: N(a.factor ?? 1.5, a.constant) };
          case "scare": return { k: "scare", target: "all:*enemy", seconds: N(a.seconds ?? 6, a.constant) };
          case "resetTarget": return { k: "reset", target: a.target || "other" };
          case "resetAll": return { k: "resetAll" };
          case "variable": return { k: a.op === "=" ? "set" : "change", var: a.variable, value: N(a.op === "-" ? -(a.value ?? 1) : a.value ?? 1) };
          case "code": return { k: "code", code: a.code || "" };
        }
        return null;
      }).filter(Boolean);
      let script = acts.filter(a => a.k !== "gameOver").concat(acts.filter(a => a.k === "gameOver").slice(0, 1));
      const conds = (e.conditions || []).map(c => c.left === "otherScared" ? { k: "scared", target: "other" } : c.left === "otherNotScared" ? { k: "not", a: { k: "scared", target: "other" } } :
        { k: "cmp", a: { k: "var", var: c.left }, op: c.op || ">=", b: N(c.value) });
      if (conds.length) script = [{ k: "if", cond: conds.reduce((x, y) => ({ k: "and", a: x, b: y })), then: script, else: null }];
      if (e.trigger.type === "every") { script = [{ k: "forever", body: [{ k: "wait", seconds: N(e.trigger.seconds || 5, e.trigger.constant) }].concat(script) }]; e.trigger = { type: "start" }; }
      e.script = script;
      delete e.actions; delete e.conditions;
    }
    if (e.trigger.type === "always" && !e.trigger.mode) e.trigger.mode = "frame";
    eachNode(e.script, n => { if (!n.id) n.id = newId(); });
    if (e.trigger.cond) eachNode(e.trigger.cond, n => { if (!n.id) n.id = newId(); });
    return e;
  }
  function upgradeProject(p) {
    (p.events || []).forEach(upgradeEvent); upgradeClasses(p);
    if (!p.levels || !p.levels.length) {
      p.levels = [{ name: "Level 1", playerSpeed: 100, ghostSpeed: 100 }];
      (p.events || []).filter(e => e.trigger && e.trigger.type === "allGone").forEach(e => {
        const o = (p.objects || []).find(x => x.name === e.trigger.object);
        if (!o || o.kind !== "pickup") return;
        e.script.forEach((n, i) => { if (n.k === "gameOver" && n.won) e.script[i] = { k: "nextLevel", id: n.id }; });
      });
    }
    return p;
  }

  // the numbers in the blocks get a constant name (no magic numbers), unless they are 0, 1 or -1
  const INLINE = [0, 1, -1];
  function nameBlockNumbers(p, used, unique) {
    p.events.forEach(e => {
      const EV = up(safeName(e.name.replace(/(^|\s)(\w)/g, (m, s, c) => c.toUpperCase())));
      const other = e.trigger.type === "touch" ? up(e.trigger.b === "*enemy" ? p.enemyBase.name : e.trigger.b) : EV;
      const tname = t => t === "other" ? other : t === "self" ? up(e.trigger.a || "PLAYER") : t === "player" ? up(player(p)?.name || "PLAYER") : t && t.startsWith("all:") ? up(t.slice(4) === "*enemy" ? plural(p.enemyBase.name) : plural(t.slice(4))) : "TARGET";
      const vtype = v => v === "time" ? "float" : String(v).startsWith("set:") ? ((p._consts || []).find(c => c.name === v.slice(4))?.type || "int") : "int";
      const typeOfVal = n => !n ? "int" : n.k === "var" ? vtype(n.var) : n.k === "num" ? (Number.isInteger(Number(n.v)) ? "int" : "float") : ["prop", "distance", "csNum"].includes(n.k) ? (n.k === "prop" && (n.prop === "cellX" || n.prop === "cellY") ? "int" : "float") : n.k === "math" ? (typeOfVal(n.a) === "float" || typeOfVal(n.b) === "float" ? "float" : "int") : "int";
      const slot = (n, role, type) => {
        if (!n || n.k !== "num") return n && val(n, role, type);
        n._t = type === "float" || !Number.isInteger(Number(n.v)) ? (type === "int" ? "int" : "float") : "int";
        if (n._t === "int") n.v = Math.round(Number(n.v));
        if (INLINE.includes(Number(n.v))) return;
        const want = n.name && /^[A-Z][A-Z0-9]*$/.test(n.name) && !used.has(n.name) ? n.name : null;
        n._c = want ? (used.add(want), want) : unique(role);
      };
      function val(n, role, type) {
        if (!n) return;
        if (n.k === "math") { slot(n.a, role, type); slot(n.b, role, type); }
        if (n.k === "random") { slot(n.a, EV + "MIN", "int"); slot(n.b, EV + "MAX", "int"); }
      }
      function cond(c) {
        if (!c) return;
        if (c.k === "and" || c.k === "or") { cond(c.a); cond(c.b); }
        if (c.k === "not") cond(c.a);
        if (c.k === "cmp") {
          const ta = typeOfVal(c.a), tb = typeOfVal(c.b);
          const base = c.a && c.a.k === "var" ? up(safeName(String(c.a.var).replace(/^set:/, ""))) : EV;
          slot(c.a, base + "VALUE", tb === "float" ? "float" : ta);
          slot(c.b, base + "LIMIT", ta === "float" ? "float" : tb);
        }
        if (c.k === "chance") slot(c.percent, EV + "CHANCE", "int");
      }
      function stmts(list) {
        (list || []).forEach(n => {
          if (!n) return;
          switch (n.k) {
            case "change": case "set": {
              const step = n.k === "change" ? "STEP" : "";
              if (String(n.var).startsWith("prop:")) slot(n.value, tname(n.target) + (n.var === "prop:speed" ? "SPEED" : "SIZE") + step, "float");
              else if (n.var === "time") slot(n.value, EV + "SECONDS" + step, "float");
              else if (n.var === "score" && n.k === "change") slot(n.value, other + "POINTS", "int");
              else slot(n.value, up(safeName(n.var)) + (n.k === "change" ? "STEP" : "VALUE"), "int");
              break;
            }
            case "size": slot(n.factor, tname(n.target) + "SIZEFACTOR", "float"); break;
            case "speed": slot(n.value, tname(n.target) + (n.op === "set" ? "SPEED" : "SPEEDFACTOR"), "float"); break;
            case "scare": slot(n.seconds, "SCARESECONDS", "float"); break;
            case "wait": slot(n.seconds, EV + "WAITSECONDS", "float"); break;
            case "repeat": slot(n.times, EV + "REPEATS", "int"); break;
          }
          if (n.cond) cond(n.cond);
          ["then", "else", "body"].forEach(k => stmts(n[k]));
        });
      }
      if (e.trigger.cond) cond(e.trigger.cond);
      stmts(e.script);
    });
  }
  function blockConstants(p, add) {
    p.events.forEach(e => eachNode([e.script, e.trigger.cond], n => { if (n.k === "num" && n._c) add(n._c, n._t, n._t === "float" ? flt(n.v) : num(n.v), "events"); }));
    classOwners(p).forEach(([cls, , ow]) => eachNode(ow.script, n => { if (n.k === "num" && n._c) add(n._c, n._t, n._t === "float" ? flt(n.v) : num(n.v), cls); }));
  }
  // every block script inside the classes: [class, label, owner]
  function classOwners(p) {
    const out = [];
    [...p.objects, p.enemyBase].forEach(o => {
      const cls = o.name, k = o.cls;
      if (k) {
        out.push([cls, "START", k.ctor], [cls, "FRAME", k.update]);
        k.members.forEach(m => { if (m.kind === "method") out.push([cls, safeName(m.name), m.body]); if (m.kind === "property" && m.custom) out.push([cls, safeName(m.name) + "GET", m.get], [cls, safeName(m.name) + "SET", m.set]); });
      }
      if (o.brain) out.push([cls, "BRAIN", o.brain]);
      if (o.move) out.push([cls, "MOVE", o.move]);
    });
    return out.filter(x => x[2] && Array.isArray(x[2].script));
  }

  // ---- the compiler: blocks -> C# lines. Every line remembers the block it came from ({ t: text, id }).
  function makeCompiler(p, h) {
    const pl = player(p), B = p.enemyBase.name;
    const L = (t, id) => ({ t, id });
    const indent = (lines, n = 1) => lines.map(l => ({ t: (l.t ? "    ".repeat(n) : "") + l.t, id: l.id }));
    const isEnemyType = n => n === "*enemy" || n === B || objectByName(p, n)?.kind === "enemy";
    const hasSpeed = t => t === pl.name || isEnemyType(t);
    const typeLabel = n => n === "*enemy" ? B : n;

    function target(name, ctx) {
      if (ctx.cls) {
        if (name === "self") return { expr: "this", type: ctx.cls };
        if (name === "player") return ctx.cls === pl.name ? { expr: "this", type: pl.name } : isEnemyType(ctx.cls) ? { expr: "PacMan", type: pl.name } : null;
        if (name === "base") { const par = parentOf(p, ctx.cls); return par ? { expr: "base", type: par } : null; }
        if (name && name.startsWith("loop:")) return ctx.loops[name.slice(5)] || null;
        return null;
      }
      if (name === "other") return ctx.other || null;
      if (name === "self") return ctx.self || null;
      if (name === "player") return { expr: "_player", type: pl.name };
      if (name && name.startsWith("loop:")) return ctx.loops[name.slice(5)] || null;
      return null;
    }
    function need(t, n, what) {
      if (!t) { h.problem(`${h.where()}: a block uses “${n.target || n.a || "it"}”, which is not there${h.e && h.e.cls ? " (inside a class you have: itself" + (isEnemyType(h.e.cls) || h.e.cls === pl.name ? ", the player" : "") + ")" : " (only inside a touch event, or inside its for-each loop)"}.`); return "_player"; }
      return t.expr;
    }
    // reading or writing a member (field / property) of an object
    function member(n, ctx, name) {
      const t = target(n.target || "self", ctx);
      if (!t) { need(null, n); return null; }
      const type = t.type === "*enemy" ? B : t.type;
      const f = findMember(p, type, name);
      if (!f) { h.problem(`${h.where()}: a ${type} has no field or property ${name}.`); return null; }
      const from = ctx.cls || "PlayScreen";
      if (!canAccess(p, f.m, f.owner, from)) h.problem(`${h.where()}: ${f.owner}.${memberCs(f.m)} is ${f.m.access}: ${from} can't use it. Make it public, or give it a public property (encapsulation).`);
      const cs = memberCs(f.m);
      const c = f.m.isStatic ? `${f.owner}.${cs}` : t.expr === "this" ? cs : `${t.expr}.${cs}`;
      return { c, t: f.m.type, m: f.m, owner: f.owner, t0: t };
    }
    function callExpr(n, ctx) {
      const t = target(n.target || "self", ctx);
      if (!t) { need(null, n); return { c: "0", t: "int" }; }
      const type = t.type === "*enemy" ? B : t.type;
      const f = findMember(p, type, n.method, "method");
      if (!f) { h.problem(`${h.where()}: a ${type} has no method ${n.method || "(pick one)"}.`); return { c: "0", t: "int" }; }
      const from = ctx.cls || "PlayScreen";
      if (!canAccess(p, f.m, f.owner, from)) h.problem(`${h.where()}: ${f.owner}.${memberCs(f.m)}() is ${f.m.access}: ${from} can't call it.`);
      const args = (f.m.params || []).map((pa, i) => pa.type === "bool" ? cond(n["a" + i], ctx) : (v => pa.type === "int" && v.t === "float" ? `(int)(${v.c})` : v.c)(value(n["a" + i], ctx)));
      const cs = memberCs(f.m);
      const pre = f.m.isStatic ? f.owner + "." : t.expr === "this" ? "" : t.expr + ".";
      return { c: `${pre}${cs}(${args.join(", ")})`, t: f.m.returns || "void" };
    }
    function value(n, ctx, want) {
      if (!n) { h.problem(`${h.where()}: an empty round slot.`); return { c: "0", t: "int" }; }
      switch (n.k) {
        case "num": {
          const t = n._t || (Number.isInteger(Number(n.v)) ? "int" : "float");
          if (n._c) return { c: "GameSettings." + n._c, t };
          return { c: t === "float" ? flt(n.v) : String(Math.round(Number(n.v))), t };
        }
        case "var": {
          const v = String(n.var);
          if (v.startsWith("m:")) { const m = member(n, ctx, v.slice(2)); return m ? { c: m.c, t: m.t } : { c: "0", t: "int" }; }
          if (v.startsWith("local:")) { const nm = v.slice(6); if (!(nm in (ctx.locals || {}))) h.problem(`${h.where()}: the variable ${nm} does not exist here (scope: it only lives after its line, inside its own block).`); return { c: lowerFirst(safeName(nm)), t: (ctx.locals || {})[nm] || "int" }; }
          if (v === "value") { if (!ctx.setter) h.problem(`${h.where()}: “value” only exists inside a set.`); return { c: "value", t: ctx.setter || "int" }; }
          if (v.startsWith("b:")) { if (!ctx.cls) h.problem(`${h.where()}: a field behind a property only exists inside its class.`); return { c: backingCs({ name: v.slice(2) }), t: ctx.backing || "int" }; }
          if (ctx.cls && ["score", "time"].includes(v)) { h.problem(`${h.where()}: ${v} is a field of PlayScreen; a ${ctx.cls} can't see it (scope). Read it in an event, or pass it to a method.`); return { c: "0", t: "int" }; }
          if (ctx.cls && !v.startsWith("set:") && v !== "highscore") { h.problem(`${h.where()}: the variable ${v} belongs to PlayScreen; a ${ctx.cls} can't see it. Give the class its own field.`); return { c: "0", t: "int" }; }
        }
          if (n.var === "score") return { c: "_score", t: "int" };
          if (n.var === "time") return { c: "_elapsedSeconds", t: "float" };
          if (n.var === "highscore") return { c: "HighscoreList.Best", t: "int" };
          if (n.var === "levelNumber") return { c: "(_levelIndex + 1)", t: "int" };
          if (String(n.var).startsWith("set:")) {
            const k = (p._consts || []).find(c => c.name === n.var.slice(4));
            if (!k) h.problem(`${h.where()}: there is no setting ${n.var.slice(4)}.`);
            return { c: "GameSettings." + n.var.slice(4), t: k && k.type === "float" ? "float" : "int" };
          }
          if (!p.variables.some(v => v.name === n.var)) h.problem(`${h.where()}: there is no variable ${n.var}.`);
          return { c: h.varField(n.var), t: (p.variables.find(v => v.name === n.var) || {}).type || "int" };
        case "math": {
          const a = value(n.a, ctx), b = value(n.b, ctx);
          const wrap = (x, node) => node && node.k === "math" ? `(${x.c})` : x.c;
          return { c: `${wrap(a, n.a)} ${n.op || "+"} ${wrap(b, n.b)}`, t: a.t === "float" || b.t === "float" ? "float" : "int" };
        }
        case "random": {
          h.uses.random = true;
          const a = value(n.a, ctx), b = value(n.b, ctx);
          return { c: `_random.Next(${a.c}, ${b.c} + 1)`, t: "int" };
        }
        case "count": {
          if (!h.exists(n.object)) h.problem(`${h.where()}: counts ${n.object}, which does not exist.`);
          const sub = n.object !== "*enemy" && objectByName(p, n.object)?.kind === "enemy";
          if (sub) return { c: `${h.listOf(n.object)}.FindAll(${lowerFirst(B)} => ${lowerFirst(B)} is ${n.object}).Count`, t: "int" };
          return { c: `${h.listOf(n.object)}.Count`, t: "int" };
        }
        case "prop": {
          const t = target(n.target, ctx), x = need(t, n);
          if (n.prop === "cellX") return { c: `Grid.PointToGrid(${x}.HitBox.Center).X`, t: "int" };
          if (n.prop === "cellY") return { c: `Grid.PointToGrid(${x}.HitBox.Center).Y`, t: "int" };
          if (n.prop === "speed") { if (t && !hasSpeed(t.type)) h.problem(`${h.where()}: a ${t.type} has no speed.`); return { c: `${x}.MovementSpeed`, t: "float" }; }
          return { c: `${x}.Size.X / GameSettings.CELLSIZE`, t: "float" };
        }
        case "distance": {
          const a = need(target(n.a, ctx), { target: n.a }), b = need(target(n.b, ctx), { target: n.b });
          return { c: `Vector2.Distance(${a}.TopLeftPosition, ${b}.TopLeftPosition) / GameSettings.CELLSIZE`, t: "float" };
        }
        case "csNum": return { c: String(n.code || "0").trim() || "0", t: "float" };
        case "fn": {
          const a = value(n.a, ctx), F = n.fn || "Abs";
          if (["Max", "Min", "Pow"].includes(F)) { const b = value(n.b, ctx); const t = a.t === "float" || b.t === "float" || F === "Pow" ? "float" : "int"; return { c: F === "Pow" ? `(float)Math.Pow(${a.c}, ${b.c})` : `Math.${F}(${a.c}, ${b.c})`, t }; }
          if (F === "Abs") return { c: `Math.Abs(${a.c})`, t: a.t };
          return { c: `(float)Math.${F}(${a.c})`, t: "float" };
        }
        case "cast": { const a = value(n.a, ctx); return { c: `(${n.to || "int"})(${a.c})`, t: n.to || "int" }; }
        case "tern": { const a = value(n.a, ctx), b = value(n.b, ctx); return { c: `${cond(n.cond, ctx)} ? ${a.c} : ${b.c}`, t: a.t === b.t ? a.t : "float" }; }
        case "str": return { c: csString(n.v || ""), t: "string" };
        case "join": { const a = value(n.a, ctx), b = value(n.b, ctx); return { c: `${a.c} + ${b.c}`, t: "string" }; }
        case "callv": return callExpr(n, ctx);
        case "dt": if (!ctx.gameTime) h.problem(`${h.where()}: “seconds of this frame” only exists in every frame / movement blocks.`); return { c: "(float)gameTime.ElapsedGameTime.TotalSeconds", t: "float" };
        case "cellOf": { const t = target(n.target || "self", ctx); const x = need(t, n); if (t && t.type === pl.name && x !== "this") return { c: `${x}.CurrentCell`, t: "Point" }; return { c: `Grid.PointToGrid(${x === "this" ? "" : x + "."}HitBox.Center)`, t: "Point" }; }
        case "cellAhead": { const t = target(n.target || "player", ctx); const x = need(t, n); const k = value(n.n, ctx); const pre = x === "this" ? "" : x + "."; return { c: `${pre}CurrentCell + new Point(${pre}Direction.X * ${k.c}, ${pre}Direction.Y * ${k.c})`, t: "Point" }; }
        case "cellXY": { const a = value(n.a, ctx), b = value(n.b, ctx); return { c: `new Point(${a.c}, ${b.c})`, t: "Point" }; }
        case "cellPlus": { const a = value(n.a, ctx), b = value(n.b, ctx); return { c: `${a.c} + ${b.c}`, t: "Point" }; }
        case "dirConst": return { c: { right: "new Point(1, 0)", left: "new Point(-1, 0)", up: "new Point(0, -1)", down: "new Point(0, 1)", none: "Point.Zero" }[n.dir || "right"], t: "Point" };
        case "dirTowards": case "dirAway": { if (!ctx.brain) h.problem(`${h.where()}: “direction towards/away” only works in an enemy's brain.`); const c = value(n.cell, ctx); return { c: `${n.k === "dirTowards" ? "DirectionTowards" : "DirectionAwayFrom"}(options, ${c.c})`, t: "Point" }; }
        case "dirRandom": { if (!ctx.brain) h.problem(`${h.where()}: “a random way” only works in an enemy's brain.`); h.uses.random = true; return { c: "options[_random.Next(options.Count)]", t: "Point" }; }
        case "dirOf": { const t = target(n.target || "player", ctx); const x = need(t, n); return { c: `${x === "this" ? "" : x + "."}Direction`, t: "Point" }; }
        case "optCount": if (!ctx.brain) h.problem(`${h.where()}: “number of ways” only works in an enemy's brain.`); return { c: "options.Count", t: "int" };
      }
      return { c: "0", t: "int" };
    }
    const asInt = v => v.t === "float" ? `(int)(${v.c})` : v.c;
    function cond(n, ctx) {
      if (!n) { h.problem(`${h.where()}: an empty hexagon slot (a condition is missing).`); return "true"; }
      switch (n.k) {
        case "cmp": { const a = value(n.a, ctx), b = value(n.b, ctx); return `${a.c} ${n.op || "=="} ${b.c}`; }
        case "and": { const w = c => c && c.k === "or" ? `(${cond(c, ctx)})` : cond(c, ctx); return `${w(n.a)} && ${w(n.b)}`; }
        case "or": return `${cond(n.a, ctx)} || ${cond(n.b, ctx)}`;
        case "not": { const inner = cond(n.a, ctx); return n.a && ["scared", "keyDown", "keyPressed", "true", "touching"].includes(n.a.k) ? "!" + inner : `!(${inner})`; }
        case "keyDown": h.uses.keys = true; return `UserInput.IsKeyDown(Keys.${n.key || "Space"})`;
        case "keyPressed": h.uses.keys = true; return `UserInput.IsKeyPressed(Keys.${n.key || "Space"})`;
        case "touching": {
          const t = need(target(n.target, ctx), n);
          if (n.object === pl.name) return `${t}.IsCollidingWith(_player)`;
          if (!h.exists(n.object)) { h.problem(`${h.where()}: touching ${n.object}, which does not exist.`); return "false"; }
          const T = typeLabel(isEnemyType(n.object) ? B : n.object), v = lowerFirst(T);
          const filter = n.object !== "*enemy" && objectByName(p, n.object)?.kind === "enemy" ? `${v} is ${n.object} && ` : "";
          return `${h.listOf(n.object)}.Exists(${v} => ${filter}${t}.IsCollidingWith(${v}))`;
        }
        case "scared": { const t = target(n.target, ctx); if (t && !isEnemyType(t.type)) h.problem(`${h.where()}: only a ${B} can be scared.`); return `${need(t, n)}.IsScared`; }
        case "noneLeft": {
          const sub = n.object !== "*enemy" && objectByName(p, n.object)?.kind === "enemy";
          return sub ? `!${h.listOf(n.object)}.Exists(${lowerFirst(B)} => ${lowerFirst(B)} is ${n.object})` : `${h.listOf(n.object)}.Count == 0`;
        }
        case "chance": h.uses.random = true; return `_random.Next(100) < ${value(n.percent, ctx).c}`;
        case "csBool": return String(n.code || "true").trim() || "true";
        case "boolv": return value({ k: "var", var: n.var, target: n.target }, ctx).c;
        case "callb": return callExpr(n, ctx).c;
        case "isType": { const t = target(n.target, ctx); return `${need(t, n)} is ${n.type || B}`; }
        case "walkable": return `GameSettings.CurrentMaze.IsWalkable(${value(n.cell, ctx).c})`;
        case "canGo": if (!ctx.brain) h.problem(`${h.where()}: “can go …” only works in an enemy's brain.`); return `options.Contains(${value(n.dir, ctx).c})`;
        case "true": return "true";
      }
      return "true";
    }
    function forAll(name, fn, id, ctx, brace) {
      const T = isEnemyType(name) ? B : name, v = "each" + T + (ctx.depth ? ctx.depth + 1 : "");
      const list = h.listOf(name) + (ctx.co ? ".ToArray()" : "");
      const sub = name !== "*enemy" && objectByName(p, name)?.kind === "enemy";
      const inner = fn({ expr: v, type: sub ? name : T });
      const body = lines => brace || lines.length > 1 ? braced(lines, id) : indent(lines);
      if (sub) return [L(`foreach (${T} ${v} in ${list})`, id), L("{", id), ...indent([L(`if (${v} is ${name})`, id), ...body(inner)]), L("}", id)];
      return [L(`foreach (${T} ${v} in ${list})`, id), ...body(inner)];
    }
    // every list of blocks is its own scope: a variable made in it lives until the end of the list
    function stmts(list, ctx) { const c = Object.assign({}, ctx, { locals: Object.assign({}, ctx.locals) }); const out = []; (list || []).forEach(n => stmt(n, c).forEach(l => out.push(l))); return out; }
    const EVENT_ONLY = ["gameOver", "nextLevel", "resetAll", "spawn", "broadcast", "wait", "waitUntil", "forever", "repeatUntil", "forEach", "goScreen"];
    function braced(lines, id) { return [L("{", id), ...indent(lines), L("}", id)]; }
    function stmt(n, ctx) {
      if (!n) return [];
      const id = n.id;
      if (ctx.cls && EVENT_ONLY.includes(n.k)) { h.problem(`${h.where()}: “${n.k}” only works in an event (it needs PlayScreen${["wait", "waitUntil", "forever", "repeatUntil"].includes(n.k) ? ", where scripts can wait" : ""}).`); return []; }
      const one = t => [L(t, id)];
      const tg = () => target(n.target, ctx);
      const allOr = fn => {
        if (n.target && n.target.startsWith("all:")) return h.exists(n.target.slice(4)) ? forAll(n.target.slice(4), t => [L(fn(t), id)], id, ctx) : [];
        const t = tg(); if (!t) need(null, n);
        return one(fn(t || { expr: "_player", type: pl.name }));
      };
      switch (n.k) {
        case "change": case "set": {
          const V = String(n.var);
          if (V.startsWith("m:") || V.startsWith("local:") || V.startsWith("b:") || (n.var && p.variables.some(v => v.name === n.var && (v.type || "int") !== "int"))) {
            const write = (lhs, type) => {
              if (type === "bool") return n.k === "set" ? `${lhs} = ${cond(n.bval, ctx)};` : (h.problem(`${h.where()}: a bool can only be set (true / false), not changed by a number.`), "");
              const v = type === "string" ? value(n.value, ctx) : value(n.value, ctx);
              const rhs = type === "int" && v.t === "float" ? `(int)(${v.c})` : v.c;
              if (n.k === "set") return `${lhs} = ${rhs};`;
              if (n.value && n.value.k === "num" && !n.value._c && Number(n.value.v) === 1 && type !== "string") return `${lhs}++;`;
              if (n.value && n.value.k === "num" && !n.value._c && Number(n.value.v) === -1 && type !== "string") return `${lhs}--;`;
              return `${lhs} += ${rhs};`;
            };
            if (V.startsWith("m:")) {
              if (n.target && n.target.startsWith("all:")) {
                const nm = V.slice(2);
                return forAll(n.target.slice(4), t => { const m = member(Object.assign({}, n, { target: "loop:__all" }), Object.assign({}, ctx, { loops: Object.assign({}, ctx.loops, { __all: t }) }), nm); return m ? [L(write(m.c, m.t), id)] : []; }, id, ctx);
              }
              const m = member(n, ctx, V.slice(2)); if (!m) return [];
              if (m.m.kind === "property" && !m.m.custom && m.m.setAccess === "none") h.problem(`${h.where()}: ${memberCs(m.m)} has no set: it can only be read.`);
              if (m.m.kind === "property" && m.m.setAccess && m.m.setAccess !== "public" && m.m.setAccess !== "none" && !canAccess(p, { access: m.m.setAccess }, m.owner, ctx.cls || "PlayScreen")) h.problem(`${h.where()}: the set of ${memberCs(m.m)} is ${m.m.setAccess}: ${ctx.cls || "PlayScreen"} can only read it.`);
              return one(write(m.c, m.t));
            }
            if (V.startsWith("local:")) { const nm = V.slice(6); if (!(nm in (ctx.locals || {}))) h.problem(`${h.where()}: the variable ${nm} does not exist here (scope).`); return one(write(lowerFirst(safeName(nm)), (ctx.locals || {})[nm] || "int")); }
            if (V.startsWith("b:")) return one(write(backingCs({ name: V.slice(2) }), ctx.backing || "int"));
            if (ctx.cls) { h.problem(`${h.where()}: the variable ${V} belongs to PlayScreen; a ${ctx.cls} can't see it.`); return []; }
            const pv = p.variables.find(v => v.name === n.var);
            return one(write(h.varField(n.var), pv.type));
          }
          if (ctx.cls && !V.startsWith("prop:")) { h.problem(`${h.where()}: ${V} is a field of PlayScreen; a ${ctx.cls} can't see it (scope).`); return []; }
          if (String(n.var).startsWith("prop:")) {
            const v = value(n.value, ctx), op = n.k === "set" ? "=" : "+=";
            if (n.var === "prop:speed") {
              const t = tg(); if (t && !hasSpeed(t.type)) h.problem(`${h.where()}: a ${t.type} has no speed.`);
              if (n.target && n.target.startsWith("all:") && !isEnemyType(n.target.slice(4))) h.problem(`${h.where()}: a ${n.target.slice(4)} has no speed.`);
              return allOr(t => `${t.expr}.MovementSpeed ${op} ${v.c};`);
            }
            return allOr(t => `${t.expr}.Size ${op} new Vector2(${v.c} * GameSettings.CELLSIZE);`);
          }
          if (n.var === "time") { const v = value(n.value, ctx); return one(`_elapsedSeconds ${n.k === "set" ? "=" : "+="} ${v.c};`); }
          if (n.var === "highscore" || n.var === "levelNumber" || String(n.var).startsWith("set:")) { h.problem(`${h.where()}: ${n.var === "highscore" ? "the high score" : n.var === "levelNumber" ? "the level number (use the “next level” block)" : "a setting"} can only be read, not changed.`); return []; }
          const field = n.var === "score" ? "_score" : h.varField(n.var);
          if (n.var !== "score" && !p.variables.some(v => v.name === n.var)) h.problem(`${h.where()}: there is no variable ${n.var}.`);
          if (n.k === "set") return one(`${field} = ${asInt(value(n.value, ctx))};`);
          if (n.value && n.value.k === "num" && !n.value._c && Number(n.value.v) < 0) return one(`${field} -= ${-Number(n.value.v)};`);
          return one(`${field} += ${asInt(value(n.value, ctx))};`);
        }
        case "sound":
          if (!p.sounds.some(s => s.name === n.sound)) h.problem(`${h.where()}: there is no sound ${n.sound}.`);
          return one(`GameSettings.${n.sound}Sound.Play();`);
        case "remove": {
          const t = tg();
          if (t && t.type === pl.name && !(n.target || "").startsWith("all:")) h.problem(`${h.where()}: the player can not be removed; use end the game.`);
          return allOr(t => `${t.expr}.IsActive = false;`);
        }
        case "gameOver": return [L(`EndGame(${n.won ? "true" : "false"});`, id), L(ctx.co ? "yield break;" : "return;", id)];
        case "nextLevel": h.uses.nextLevel = true; return [L("NextLevel();", id), L(ctx.co ? "yield break;" : "return;", id)];
        case "size": { const f = value(n.factor, ctx); return allOr(t => `${t.expr}.Size *= ${f.c};`); }
        case "speed": {
          const v = value(n.value, ctx);
          if (n.target && n.target.startsWith("all:") && !isEnemyType(n.target.slice(4)) && n.target.slice(4) !== pl.name) h.problem(`${h.where()}: a ${n.target.slice(4)} has no speed.`);
          const t = tg(); if (t && !hasSpeed(t.type)) h.problem(`${h.where()}: a ${t.type} has no speed.`);
          return allOr(t => `${t.expr}.MovementSpeed ${n.op === "set" ? "=" : "*="} ${v.c};`);
        }
        case "scare": {
          const s = value(n.seconds, ctx);
          const t = tg(); if (t && !isEnemyType(t.type)) h.problem(`${h.where()}: only a ${B} can be scared.`);
          if (!h.hasEnemies && !ctx.cls) { h.problem(`${h.where()}: there are no enemies to scare.`); return []; }
          return allOr(t => `${t.expr}.Scare(${s.c});`);
        }
        case "reset": {
          const t = tg(); if (t && !hasSpeed(t.type)) h.problem(`${h.where()}: a ${t.type} has no start place to go back to.`);
          return allOr(t => `${t.expr}.ResetToStart();`);
        }
        case "resetAll": h.uses.resetAll = true; return one("ResetPositions();");
        case "spawn": {
          const o = objectByName(p, n.object);
          if (!o || o.kind === "player") { h.problem(`${h.where()}: pick what to make (not the player).`); return []; }
          h.uses.spawn = true;
          const at = need(target(n.at, ctx), { target: n.at });
          return one(`_spawnQueue.Add(new ${o.name}(Grid.PointToGrid(${at}.HitBox.Center)${o.kind === "enemy" ? ", _player" : ""}));`);
        }
        case "broadcast": {
          const rec = p.events.filter(x => x.trigger.type === "message" && x.trigger.message === n.message);
          return rec.map(x => L(isWaiting(x) ? `StartScript(${h.mname(x)}Script());` : `${h.mname(x)}();`, id));
        }
        case "wait": return one(`yield return ${value(n.seconds, ctx).c};`);
        case "waitUntil": return [L(`while (!(${cond(n.cond, ctx)}))`, id), L("    yield return 0;", id)];
        case "if": {
          const out = [L(`if (${cond(n.cond, ctx)})`, id), ...braced(stmts(n.then, ctx), id)];
          if (Array.isArray(n.else)) out.push(L("else", id), ...braced(stmts(n.else, ctx), id));
          return out;
        }
        case "repeat": {
          const i = ["i", "j", "k", "m", "n"][ctx.loopDepth || 0] || "i" + ctx.loopDepth;
          const c2 = Object.assign({}, ctx, { loopDepth: (ctx.loopDepth || 0) + 1, inLoop: true });
          const times = asInt(value(n.times, ctx));
          if (n.times && (n.times.k === "num" || n.times.k === "var")) return [L(`for (int ${i} = 0; ${i} < ${times}; ${i}++)`, id), ...braced(stmts(n.body, c2), id)];
          // a value that can change (random, a count...) is calculated once, before the loop
          return [L(`int ${i}Count = ${times};`, id), L(`for (int ${i} = 0; ${i} < ${i}Count; ${i}++)`, id), ...braced(stmts(n.body, c2), id)];
        }
        case "repeatUntil": return [L(`while (!(${cond(n.cond, ctx)}))`, id), ...braced([...stmts(n.body, Object.assign({}, ctx, { inLoop: true })), L("yield return 0;", id)], id)];
        case "forever": return [L("while (true)", id), ...braced([...stmts(n.body, Object.assign({}, ctx, { inLoop: true })), L("yield return 0;", id)], id)];
        case "forEach": {
          if (!h.exists(n.object) || objectByName(p, n.object)?.kind === "player") { h.problem(`${h.where()}: “for each” needs a pickup or an enemy.`); return []; }
          const c2 = Object.assign({}, ctx, { depth: (ctx.depth || 0) + 1, loops: Object.assign({}, ctx.loops), inLoop: true });
          return forAll(n.object, t => { c2.loops[id] = t; return stmts(n.body, c2); }, id, ctx, true);
        }
        case "stop": return one(ctx.co ? "yield break;" : "return;");
        case "local": {
          const nm = safeName(n.name || "x"), type = n.type || "int", cs = lowerFirst(nm);
          if (nm in ctx.locals) h.problem(`${h.where()}: there is already a variable ${nm} here.`);
          ctx.locals[nm] = type;
          if (type === "bool") return one(`bool ${cs} = ${n.bval ? cond(n.bval, ctx) : "false"};`);
          const v = n.value ? value(n.value, ctx) : { c: type === "string" ? '""' : "0", t: type };
          return one(`${type} ${cs} = ${type === "int" && v.t === "float" ? `(int)(${v.c})` : v.c};`);
        }
        case "call": return one(callExpr(n, ctx).c + ";");
        case "return": {
          if (ctx.co) return one("yield break;");
          if (!ctx.returns || ctx.returns === "void") return one("return;");
          const v = ctx.returns === "bool" ? { c: cond(n.bval, ctx) } : value(n.value, ctx);
          return one(`return ${ctx.returns === "int" && v.t === "float" ? `(int)(${v.c})` : v.c};`);
        }
        case "break": if (!ctx.inLoop) h.problem(`${h.where()}: “exit the loop” (break) must be inside a loop or a switch.`); return one("break;");
        case "continue": if (!ctx.inLoop) h.problem(`${h.where()}: “next round” (continue) must be inside a loop.`); return one("continue;");
        case "while": { const c2 = Object.assign({}, ctx, { inLoop: true }); return [L(`while (${cond(n.cond, ctx)})`, id), ...braced([...stmts(n.body, c2), ...(ctx.co ? [L("yield return 0;", id)] : [])], id)]; }
        case "doWhile": { const c2 = Object.assign({}, ctx, { inLoop: true }); const b = braced(stmts(n.body, c2), id); b[b.length - 1] = L(`} while (${cond(n.cond, ctx)});`, id); return [L("do", id), ...b]; }
        case "for": {
          const nm = safeName(n.name || "i"), cs = lowerFirst(nm);
          const c2 = Object.assign({}, ctx, { inLoop: true, locals: Object.assign({}, ctx.locals, { [nm]: "int" }) });
          const from = value(n.from, ctx), to = value(n.to, c2), step = n.step ? value(n.step, ctx) : { c: "1" };
          const op = n.op || "<", inc = step.c === "1" ? `${cs}++` : step.c === "-1" ? `${cs}--` : `${cs} += ${step.c}`;
          return [L(`for (int ${cs} = ${from.c}; ${cs} ${op} ${to.c}; ${inc})`, id), ...braced(stmts(n.body, c2), id)];
        }
        case "switch": {
          const v = value(n.value, ctx), c2 = Object.assign({}, ctx, { inLoop: true });
          const out = [L(`switch (${v.c})`, id), L("{", id)];
          (n.cases || []).forEach(cs => {
            const lit = v.t === "string" ? csString(cs.v || "") : String(Math.round(Number(cs.v) || 0));
            out.push(L(`    case ${lit}:`, cs.id), ...indent(stmts(cs.body, c2), 2), L("        break;", cs.id));
          });
          if (Array.isArray(n.def)) out.push(L("    default:", id), ...indent(stmts(n.def, c2), 2), L("        break;", id));
          out.push(L("}", id));
          return out;
        }
        case "hudMessage": {
          const t = value(n.text, ctx), sec = value(n.seconds, ctx);
          return one(`Hud.Show(${t.t === "string" ? t.c : n.text && n.text.k === "math" ? `(${t.c}).ToString()` : t.c + ".ToString()"}, ${sec.c});`);
        }
        case "goScreen":
          if (n.screen === "start") return [L("_gameEnded = true;", id), L("GameSettings.ChangeScreen(new StartScreen());", id), L(ctx.co ? "yield break;" : "return;", id)];
          return [L(`EndGame(${n.screen === "win" ? "true" : "false"});`, id), L(ctx.co ? "yield break;" : "return;", id)];
        case "moveBy": { if (!ctx.gameTime) h.problem(`${h.where()}: “move by” only works in every frame / movement blocks.`); const a = value(n.dx, ctx), b = value(n.dy, ctx); const x = target(n.target || "self", ctx); const pre = !x || x.expr === "this" ? "" : x.expr + "."; return one(`${pre}TopLeftPosition += new Vector2(${a.c}, ${b.c}) * (float)gameTime.ElapsedGameTime.TotalSeconds;`); }
        case "moveTo": { const c = value(n.cell, ctx); const x = target(n.target || "self", ctx); const pre = !x || x.expr === "this" ? "" : x.expr + "."; return one(`${pre}TopLeftPosition = Grid.GridToPoint(${c.c});`); }
        case "code": return String(n.code || "").split(NL).map(t => L(t, id));
      }
      return [];
    }
    return { stmts, cond, value, indent, L, target };
  }

  // a short text of the blocks, for the list and the code window
  function blockText(p, e, n) {
    if (!n) return "…";
    const B = p.enemyBase.name, one = x => x === "*enemy" ? B : x;
    const tg = t => t === "other" ? "the touched " + one(e.trigger.b) : t === "self" ? "the " + one(e.trigger.a) : t === "player" ? "the player" : t && t.startsWith("all:") ? "every " + one(t.slice(4)) : t && t.startsWith("loop:") ? "each one" : "it";
    const v = x => !x ? "…" : x.k === "num" ? String(x.v) : x.k === "var" ? String(x.var).replace(/^set:/, "") : x.k === "math" ? `${v(x.a)} ${x.op} ${v(x.b)}` : x.k === "random" ? `random ${v(x.a)}–${v(x.b)}` : x.k === "count" ? `number of ${one(x.object)}` : x.k === "prop" ? `${x.prop} of ${tg(x.target)}` : x.k === "distance" ? "distance" : "C#";
    const c = x => !x ? "…" : x.k === "cmp" ? `${v(x.a)} ${x.op} ${v(x.b)}` : x.k === "and" ? `${c(x.a)} and ${c(x.b)}` : x.k === "or" ? `${c(x.a)} or ${c(x.b)}` : x.k === "not" ? `not ${c(x.a)}` : x.k === "keyDown" ? `${x.key} held` : x.k === "keyPressed" ? `${x.key} pressed` : x.k === "touching" ? `${tg(x.target)} touches ${one(x.object)}` : x.k === "scared" ? `${tg(x.target)} is scared` : x.k === "noneLeft" ? `no ${one(x.object)} left` : x.k === "chance" ? `${v(x.percent)}% chance` : "C#";
    const s = x => blockText(p, e, x);
    const list = l => (l || []).map(s).join(", ") || "nothing";
    switch (n.k) {
      case "change": case "set": {
        const what = String(n.var).startsWith("prop:") ? `${n.var.slice(5)} of ${tg(n.target)}` : n.var === "time" ? "time" : n.var;
        return n.k === "set" ? `${what} = ${v(n.value)}` : n.var === "score" ? `+${v(n.value)} score` : `${what} + ${v(n.value)}`;
      }
      case "sound": return `play ${n.sound}`;
      case "remove": return `remove ${tg(n.target)}`;
      case "gameOver": return n.won ? "you win" : "game over";
      case "nextLevel": return "next level";
      case "size": return `${tg(n.target)} size × ${v(n.factor)}`;
      case "speed": return `${tg(n.target)} speed ${n.op === "set" ? "=" : "×"} ${v(n.value)}`;
      case "scare": return `scare ${tg(n.target)} ${v(n.seconds)} s`;
      case "reset": return `${tg(n.target)} back to start`;
      case "resetAll": return "everyone back to start";
      case "spawn": return `make a ${n.object}`;
      case "broadcast": return `send “${n.message}”`;
      case "wait": return `wait ${v(n.seconds)} s`;
      case "waitUntil": return `wait until ${c(n.cond)}`;
      case "if": return `if ${c(n.cond)}: ${list(n.then)}${Array.isArray(n.else) ? `, else: ${list(n.else)}` : ""}`;
      case "repeat": return `repeat ${v(n.times)}×: ${list(n.body)}`;
      case "repeatUntil": return `repeat until ${c(n.cond)}: ${list(n.body)}`;
      case "forever": return `forever: ${list(n.body)}`;
      case "forEach": return `for each ${one(n.object)}: ${list(n.body)}`;
      case "stop": return "stop";
      case "code": return "your C#";
    }
    return n.k;
  }
  function hatText(p, e) {
    const t = e.trigger, B = p.enemyBase.name, who = n => n === "*enemy" ? "any " + B : n;
    const c = t.cond ? blockText(p, e, { k: "if", cond: t.cond, then: [] }).replace(/^if /, "").replace(/: nothing$/, "") : "…";
    return t.type === "touch" ? `When **${who(t.a)}** touches **${who(t.b)}**` : t.type === "allGone" ? `When there is no **${who(t.object)}** left` :
      t.type === "key" ? `When **${t.key}** is ${t.mode === "released" ? "released" : t.mode === "held" ? "held (every frame)" : "pressed"}` : t.type === "always" ? "Every frame" :
      t.type === "when" ? `When **${c}** becomes true` : t.type === "message" ? `When I receive **“${t.message}”**` : "When the game starts";
  }

  /* ------------------------------------------------------------ your own C# in the classes
     o.cls = { members: [field | property | method], ctor: {script}, update: {script} }
     o.brain = {script}  (an enemy's ChooseDirection, when its brain is "blocks")
     o.move  = {script}  (MoveGameObject, when its movement is "blocks")            */
  const hasScript = s => !!(s && Array.isArray(s.script) && s.script.length);
  function initExpr(cls, m) {
    const t = m.type || "int";
    if (t === "bool") return String(m.value) === "true" ? "true" : "false";
    if (t === "string") return csString(m.value || "");
    const v = Number(m.value) || 0;
    if (INLINE.includes(v)) return t === "float" ? flt(v) : String(Math.round(v));
    return "GameSettings." + up(cls) + up(safeName(m.name)) + "START";
  }
  function classConstants(p, add) {
    [...p.objects.map(o => o.name), p.enemyBase.name].forEach(cls => {
      const k = cls === p.enemyBase.name ? p.enemyBase.cls : objectByName(p, cls)?.cls;
      (k ? k.members : []).forEach(m => {
        if (m.kind === "method" || !["int", "float"].includes(m.type || "int")) return;
        const v = Number(m.value) || 0;
        if (!INLINE.includes(v)) add(up(cls) + up(safeName(m.name)) + "START", m.type || "int", m.type === "float" ? flt(v) : num(Math.round(v)), cls);
      });
    });
  }
  function upgradeClasses(p) {
    const fix = o => { if (o && !o.id) o.id = newId(); if (o && !Array.isArray(o.script)) o.script = []; if (o) eachNode(o.script, n => { if (!n.id) n.id = newId(); }); return o; };
    [...p.objects, p.enemyBase].forEach(o => {
      if (o.cls) {
        o.cls.members = o.cls.members || [];
        o.cls.ctor = fix(o.cls.ctor || {}); o.cls.update = fix(o.cls.update || {});
        o.cls.members.forEach(m => { if (!m.id) m.id = newId(); if (m.kind === "method") m.body = fix(m.body || {}); if (m.kind === "property") { m.get = fix(m.get || {}); m.set = fix(m.set || {}); } });
      }
      if (o.brain) fix(o.brain);
      if (o.move) fix(o.move);
    });
  }

  // compile the class code of one class and put it into its file
  function applyClass(p, file, cls, o) {
    const k = clsOf(p, cls);
    const pl = player(p);
    const hc = { e: { name: cls, cls }, problems: [], uses: {}, problem: m => hc.problems.push(m), varField: v => "_" + v, listOf: () => "_nothing", exists: () => false, mname: eventMethodName, hasEnemies: false, where: () => hc.e.name };
    const C = makeCompiler(p, hc), L = C.L;
    const base = { cls, loops: {}, locals: {}, co: false };
    const fields = [], props = [], methods = [], parts = [];
    let ctorLines = [], updateLines = [], replace = {};
    const explainAccess = (m, what) => m.access === "public" ? `public: every class can use this ${what}.` : m.access === "protected" ? `protected: ${cls} and the classes that inherit from it can use it.` : `private: only ${cls} itself can use it (encapsulation).`;
    k.members.forEach(m => {
      const type = m.type || "int", cs = memberCs(m);
      if (!safeName(m.name) || safeName(m.name) === "Thing") hc.problem(`${cls}: a member needs a name.`);
      if (m.kind === "field") {
        const decl = `${m.access || "private"} ${m.isStatic ? "static " : ""}${type} ${cs}${m.isStatic ? " = " + initExpr(cls, m) : ""};`;
        fields.push(L(decl, m.id));
        if (!m.isStatic) ctorLines.push(L(`${cs} = ${initExpr(cls, m)};`, m.id));
        parts.push([decl, `${cs}: a field (${type})`, `Your own field. ${explainAccess(m, "field")}${m.isStatic ? " static: one value shared by every " + cls + "." : " Every " + cls + " object has its own."} It starts at ${m.value ?? "its default"}${m.isStatic ? "" : " (set in the constructor)"}.${m.access === "public" ? " LEHO tip: prefer a private field with a public property." : ""}`]);
      } else if (m.kind === "property") {
        const setA = m.setAccess || "public";
        const setMod = setA === "none" ? null : setA === (m.access || "public") ? "" : setA + " ";
        const head = `${m.access || "public"} ${m.isStatic ? "static " : ""}${type} ${cs}`;
        if (!m.custom) {
          props.push([L(`${head} { get;${setMod === null ? "" : ` ${setMod}set;`} }`, m.id)]);
          if (m.value !== undefined && m.value !== "" && !m.isStatic) ctorLines.push(L(`${cs} = ${initExpr(cls, m)};`, m.id));
          parts.push([`${head} { get;`, `${cs}: a property`, `A property with an automatic field behind it. Anyone can read it (get)${setMod === null ? "; nobody can change it after the constructor" : setA === "public" ? ", anyone can change it (set)" : `, only ${setA === "private" ? cls : cls + " and its children"} can change it (${setA} set)`}.`]);
        } else {
          const back = backingCs(m);
          fields.push(L(`private ${m.isStatic ? "static " : ""}${type} ${back}${m.isStatic ? " = " + initExpr(cls, m) : ""};`, m.id));
          if (!m.isStatic) ctorLines.push(L(`${back} = ${initExpr(cls, m)};`, m.id));
          const getB = hasScript(m.get) ? C.stmts(m.get.script, Object.assign({}, base, { returns: type, backing: type })) : [L(`return ${back};`, m.get && m.get.id)];
          const setB = hasScript(m.set) ? C.stmts(m.set.script, Object.assign({}, base, { setter: type, backing: type })) : [L(`${back} = value;`, m.set && m.set.id)];
          if (hasScript(m.get) && m.get.script[m.get.script.length - 1].k !== "return") hc.problem(`${cls}.${cs}: the get must end with “return …”.`);
          const block = [L(head, m.id), L("{"), L("    get", m.get.id), L("    {", m.get.id), ...C.indent(getB, 2), L("    }", m.get.id)];
          if (setMod !== null) block.push(L(`    ${setMod}set`, m.set.id), L("    {", m.set.id), ...C.indent(setB, 2), L("    }", m.set.id));
          block.push(L("}"));
          props.push(block);
          parts.push([head, `${cs}: a property with your own get / set`, `The value lives in the private field \`${back}\`. **get** runs when someone reads ${cs}; **set** runs when someone writes it, and \`value\` is what they wrote. That is where you put rules (like “never below 0”).`]);
        }
      } else if (m.kind === "method") {
        const ret = m.returns || "void";
        const params = (m.params || []).map(pa => `${pa.type || "int"} ${lowerFirst(safeName(pa.name || "x"))}`);
        const mod = m.mod === "virtual" ? "virtual " : m.mod === "override" ? "override " : "";
        if (m.mod === "override") {
          const par = parentOf(p, cls), bm = par && findMember(p, par, m.name, "method");
          if (!bm || bm.m.mod !== "virtual") hc.problem(`${cls}.${cs}: override needs a virtual method ${cs} in ${par || "a parent class"}.`);
          else if (bm.m.returns !== m.returns || JSON.stringify((bm.m.params || []).map(x => x.type)) !== JSON.stringify((m.params || []).map(x => x.type))) hc.problem(`${cls}.${cs}: an override must have the same return type and parameters as the virtual one.`);
        }
        if (m.isStatic && mod) hc.problem(`${cls}.${cs}: a static method can't be virtual or override.`);
        const head = `${m.access || "public"} ${m.isStatic ? "static " : ""}${mod}${ret} ${cs}(${params.join(", ")})`;
        const locals = {}; (m.params || []).forEach(pa => locals[safeName(pa.name || "x")] = pa.type || "int");
        const body = C.stmts(m.body.script, Object.assign({}, base, { returns: ret, locals, isStatic: !!m.isStatic }));
        if (ret !== "void" && (!m.body.script.length || m.body.script[m.body.script.length - 1].k !== "return")) hc.problem(`${cls}.${cs}: a method that returns ${ret} must end with “return …”.`);
        methods.push([L(head, m.body.id), L("{", m.body.id), ...C.indent(body), L("}", m.body.id)]);
        parts.push([head, `${cs}(): your method`, `${explainAccess(m, "method")}${m.isStatic ? " static: called on the class, not on an object." : ""}${mod ? ` ${mod.trim()}: ${m.mod === "virtual" ? "a child class may write its own version (override)." : "this replaces the virtual " + cs + " of the parent class: polymorphism."}` : ""} ${ret === "void" ? "It returns nothing (void)." : "It gives back a " + ret + "."}${params.length ? " Parameters: " + params.join(", ") + "." : ""}`]);
      }
    });
    if (hasScript(k.ctor)) ctorLines = ctorLines.concat(C.stmts(k.ctor.script, base));
    if (hasScript(k.update)) updateLines = C.stmts(k.update.script, Object.assign({}, base, { gameTime: true }));
    if (o && o.kind === "enemy" && o.behaviour === "blocks") {
      const b = C.stmts((o.brain || {}).script || [], Object.assign({}, base, { brain: true, returns: "Point" }));
      const sc = (o.brain || {}).script || [];
      if (!sc.length || sc[sc.length - 1].k !== "return") hc.problem(`${cls}: the brain must end with “return a direction”.`);
      replace["protected override Point ChooseDirection(List<Point> options)"] = b;
    }
    if (o && o.movement === "blocks") replace["public override void MoveGameObject(GameTime gameTime)"] = C.stmts((o.move || {}).script || [], Object.assign({}, base, { gameTime: true }));

    // ---- put it in the file
    const lines = file.content.replace(/\n$/, "").split(NL).map(t => ({ t, id: null }));
    const find = (pred, from = 0) => { for (let i = from; i < lines.length; i++) if (pred(lines[i].t)) return i; return -1; };
    const ind8 = arr => arr.map(l => ({ t: l.t ? "        " + l.t : "", id: l.id }));
    const classLine = find(t => /^\s*public (abstract )?class /.test(t));
    const closeOf = i => { const pad = lines[i].t.match(/^\s*/)[0]; const open = find(t => t === pad + "{", i); return find(t => t === pad + "}", open + 1); };
    function region(name) {
      let a = find(t => t.trim() === "#region " + name);
      if (a < 0) {
        const order = ["Fields", "Properties", "Constructors", "Methods"], me = order.indexOf(name);
        let at = classLine + 2;
        for (let j = me - 1; j >= 0; j--) { const r = find(t => t.trim() === "#region " + order[j]); if (r >= 0) { at = find(t => t.trim() === "#endregion", r) + 1; break; } }
        if (name === "Methods") at = lines.length - 2;
        lines.splice(at, 0, { t: "" }, { t: "        #region " + name }, { t: "" }, { t: "        #endregion" }, { t: "" });
        a = at + 1;
      }
      return find(t => t.trim() === "#endregion", a);
    }
    const addToRegion = (name, blocks, oneLine) => {
      if (!blocks.length) return;
      const end = region(name);
      const at = lines[end - 1].t === "" ? end - 1 : end;
      const ins = oneLine ? ind8(blocks) : blocks.flatMap(b => [{ t: "" }, ...ind8(b)]);
      lines.splice(at, 0, ...ins);
    };
    addToRegion("Fields", fields, true);
    addToRegion("Properties", props);
    if (ctorLines.length) {
      const h = find(t => new RegExp(`^\\s*(public|protected) ${cls}\\(`).test(t));
      if (h >= 0) { const c = closeOf(h); lines.splice(c, 0, ...ind8(C.indent(ctorLines)).map(l => l)); }
    }
    Object.entries(replace).forEach(([head, body]) => {
      const h = find(t => t.trim() === head);
      if (h >= 0) { const open = h + 1, c = closeOf(h); lines.splice(open + 1, c - open - 1, ...ind8(C.indent(body))); }
      else methods.unshift([L(head), L("{"), ...C.indent(body), L("}")]);
    });
    if (updateLines.length) {
      const h = find(t => t.trim() === "public override void Update(GameTime gameTime)");
      if (h >= 0) { const c = closeOf(h); lines.splice(c, 0, ...ind8(C.indent(updateLines))); }
      else methods.unshift([L("public override void Update(GameTime gameTime)", k.update.id), L("{"), L("    base.Update(gameTime);"), ...C.indent(updateLines), L("}")]);
    }
    addToRegion("Methods", methods);
    if (hc.uses.random && !lines.some(l => l.t.includes(" _random "))) { addToRegion("Fields", [L("private static readonly Random _random = new Random();")], true); }
    const all = lines.map(l => l.t).join(NL);
    if (/\bMath\.|\bRandom\b/.test(all) && !lines.some(l => l.t === "using System;")) lines.unshift({ t: "using System;" });
    // tidy the blank lines (on the objects, so the block → line map stays right)
    const out = [];
    lines.forEach(l => {
      const prev = out[out.length - 1];
      if (l.t === "" && prev && (prev.t === "" || /\{$/.test(prev.t.trim()) && prev.t.trim() === "{")) return;
      if (/^\s*\}/.test(l.t) && prev && prev.t === "" && out.length > 1 && out[out.length - 2].t.trim() !== "#endregion") out.pop();
      out.push(l);
    });
    file.content = out.map(l => l.t).join(NL) + NL;
    const map = {};
    out.forEach((l, i) => { if (l.id) (map[l.id] = map[l.id] || []).push(i + 1); });
    file.blockMap = map;
    parts.forEach(([a, t, x]) => file.parts.push({ anchor: a, title: t, text: x, how: [] }));
    if (hasScript(k.ctor)) file.parts.push({ anchor: lines.find(l => new RegExp(`^\\s*(public|protected) ${cls}\\(`).test(l.t))?.t.trim() || cls, title: "Your constructor blocks", text: "They run at the end of the constructor: once, when the object is made with `new`.", how: [] });
    return hc.problems;
  }

  // the HUD items with a place and colours (defaults: the column right of the map)
  function hudLayout(p) {
    const W = p.map.rows[0].length;
    return p.hud.map((h, i) => ({ label: h.label, value: h.value, key: up(safeName(h.label)) || "LINE" + i, x: h.x ?? W + 0.5, y: h.y ?? 1 + 3 * i, color: h.color || "Yellow", valueColor: h.valueColor || "White" }))
      .map((h, i, a) => a.findIndex(x => x.key === h.key) < i ? Object.assign(h, { key: h.key + i }) : h);
  }
  function startLayout(p) { return Object.assign({ logo: true, logoSize: 128, logoY: 150, titleY: 320, firstLineY: 420, lineHeight: 40, titleColor: "Yellow", lineColor: "White", key: "Enter" }, p.startLayout || {}); }
  function genHud() {
    const f = File_("Hud.cs");
    f.add(`namespace PacManPD1
{
    public static class Hud
    {
        #region Properties

        public static string Message { get; private set; }

        public static float SecondsLeft { get; private set; }

        public static bool IsShowing
        {
            get { return SecondsLeft > 0; }
        }

        #endregion

        #region Methods

        public static void Show(string message, float seconds)
        {
            Message = message;
            SecondsLeft = seconds;
        }

        public static void Update(float seconds)
        {
            if (SecondsLeft > 0)
                SecondsLeft -= seconds;
        }

        public static void Clear()
        {
            Message = "";
            SecondsLeft = 0;
        }

        #endregion
    }
}`);
    f.part("public static class Hud", "Hud: a message anyone can show", "A **static** class: there is one, and every class can call it by its name, `Hud.Show(\"Bonus!\", 2f)`, from an event, from the Player, from a ghost. PlayScreen draws the message while `SecondsLeft` is above 0.");
    f.part("public static void Show(string message, float seconds)", "Show", "Remembers the text and how long to show it. A new message replaces the old one.");
    return f.done();
  }

  /* ------------------------------------------------------------ Scripts/Script.cs: runs a block script that waits */
  function genScript() {
    const f = File_("Scripts/Script.cs");
    f.add(`using System.Collections.Generic;

namespace PacManPD1
{
    public class Script
    {
        #region Fields

        private readonly IEnumerator<float> _steps;
        private float _secondsToWait;

        #endregion

        #region Properties

        public bool IsFinished { get; private set; }

        #endregion

        #region Constructors

        public Script(IEnumerator<float> steps)
        {
            _steps = steps;
        }

        #endregion

        #region Methods

        public void Update(float seconds)
        {
            if (IsFinished)
                return;

            _secondsToWait -= seconds;
            if (_secondsToWait > 0)
                return;

            if (_steps.MoveNext())
                _secondsToWait = _steps.Current;
            else
                IsFinished = true;
        }

        #endregion
    }
}`);
    f.part("public class Script", "Script: a block script that can wait",
      "A normal method runs from top to bottom in one go, inside one frame. A script with a **wait** block can't: the game must keep running while it waits. So build writes such a script as an **iterator** (`IEnumerator<float>`): a method that can stop in the middle with `yield return seconds;` and later continue from that exact line.",
      ["`yield return 2f;` = “stop here, come back in 2 seconds”. `yield return 0;` = “come back next frame” (a forever loop does that, so the game never freezes)."]);
    f.part("public void Update(float seconds)", "Update: count down, then run to the next yield",
      "PlayScreen calls this every frame with the seconds of that frame. While there is still time to wait it does nothing. Then `MoveNext()` runs the script until the next `yield return`; `Current` is the number it gave back: the next waiting time. When the script reaches its end, `MoveNext()` gives `false` and the script is finished (PlayScreen removes it).");
    return f.done();
  }

  /* ------------------------------------------------------------ GameSettings.Project.cs */
  function genSettings(p, consts) {
    const f = File_("GameSettings.Project.cs");
    const s = p.settings;
    f.add(`using Microsoft.Xna.Framework.Audio;
using Microsoft.Xna.Framework.Graphics;

namespace PacManPD1
{
    public static partial class GameSettings
    {
        #region Constants

        public const int SHEETROWS = 8;
        public const int SHEETCOLUMNS = 8;
${p.textures.filter(t => t.name !== "SpriteSheet").map(t => `        public const int ${rowsConst(t.name)} = ${num(t.rows)};
        public const int ${colsConst(t.name)} = ${num(t.columns)};`).join(NL)}
        public const int TILESIZE = 32;
        public const int GAMESCALE = 1;
        public const int CELLSIZE = TILESIZE * GAMESCALE;
        public const int HUDWIDTH = ${num(s.hudColumns)} * CELLSIZE;
`);
    const groups = [...new Set(consts.map(c => c.group))];
    groups.forEach(g => {
      f.add(consts.filter(c => c.group === g).map(c => `        public const ${c.type} ${c.name} = ${c.value};`).join(NL));
      f.add("");
    });
    f.add(`        public const string HIGHSCOREFILE = ${csString(s.highscoreFile)};
        public const int MAXHIGHSCORES = ${num(s.maxHighscores)};
        public const int MAXNAMELENGTH = ${num(s.maxNameLength)};
        public const string DEFAULTPLAYERNAME = ${csString(s.defaultPlayerName)};

        #endregion

        #region Resources

${p.textures.map(t => `        public static Texture2D ${textureProp(t.name)} { get; set; }`).join(NL)}
        public static Texture2D WallsTexture { get; set; }
        public static SpriteFont Font { get; set; }

${p.sounds.map(x => `        public static SoundEffect ${x.name}Sound { get; set; }`).join(NL)}

        #endregion
    }
}`);
    f.part("public const int SHEETROWS", "The spritesheet and the cells",
      "The spritesheet is 8 × 8 pictures of 32 pixels. `CELLSIZE` is the size of one maze cell on the screen: a tile × `GAMESCALE`. `HUDWIDTH` is the column on the right where the score is drawn.",
      ["Bigger game: `GAMESCALE = 2` (the window becomes twice as big)."]);
    consts.length && f.part(`public const ${consts[0].type} ${consts[0].name}`, "The numbers of your objects and events",
      "Every number the game uses has a name here, so there are no unexplained numbers (magic numbers) in the code. They come from the build window: speed, size and sprite of every object, points and seconds of every event.",
      ["Change them in **build** (or here: but build writes this file again)."]);
    f.part("public const string HIGHSCOREFILE", "High scores", "The file the top 10 is saved in (next to the .exe), how many places it has, how long a name can be and the name used when you type nothing.");
    f.part("#region Resources", "Textures, font and sounds",
      "Loaded once in `Game1.LoadContent` and kept here, so every class can use them: `GameSettings.EatSound.Play()`.",
      ["A new sound or picture: add it in **build → files**."]);
    return f.done();
  }

  /* ------------------------------------------------------------ GameSettings.Maze.cs */
  function genMazeSettings(p) {
    const f = File_("GameSettings.Maze.cs");
    const levels = levelsOf(p);
    const width = Math.max(...levels.flatMap(l => l.rows.map(r => r.length)));
    const height = levels[0].rows.length;
    const mazeArray = (l, i) => `        public static readonly string[] Level${i + 1}Maze =
        {
${l.rows.map((r, j) => "            " + csString(r.padEnd(width, "#")) + (j < l.rows.length - 1 ? "," : "")).join(NL)}
        };`;
    f.add(`namespace PacManPD1
{
    public static partial class GameSettings
    {
        public const int MAZEWIDTH = ${width};
        public const int MAZEHEIGHT = ${height};

        public static Maze CurrentMaze { get; set; }

        public static readonly Level[] Levels =
        {
${levels.map((l, i) => `            new Level${i + 1}()` + (i < levels.length - 1 ? "," : "")).join(NL)}
        };

${levels.map(mazeArray).join(NL + NL)}
    }
}`);
    f.part("public const int MAZEWIDTH", "The size of the map", "Counted from the maps below; every level has the same size. The window is calculated from it in `GameSettings.cs`.");
    f.part("public static readonly Level[] Levels =", "The levels, in order",
      "An array of `Level`: every element is a different class (`Level1`, `Level2`...), but all of them are a Level, so PlayScreen can treat them the same way (polymorphism). PlayScreen starts at `Levels[0]` and goes to the next one when every pellet is eaten; after the last one you win.",
      ["A new level by hand: copy `Levels/Level2.cs` to `Level3.cs`, rename the class, give it its own map array here, and add `new Level3()` to this list.", "Or in **build → levels → + add level**."]);
    f.part("public static readonly string[] Level1Maze =", "The maps, as text",
      "One array per level. One string per row, one character per cell. " + Object.keys(p.map.legend).map(ch => "`" + (ch === " " ? "space" : ch) + "` " + legendText(p.map.legend[ch])).join(", ") + ".",
      ["Draw them in **build → levels** instead of typing them."]);
    return f.done();
  }

  /* ------------------------------------------------------------ Levels/Level.cs, Level1.cs, Level2.cs... */
  function genLevels(p) {
    const levels = levelsOf(p);
    const base = File_("Levels/Level.cs");
    base.add(`namespace PacManPD1
{
    public abstract class Level
    {
        #region Properties

        public abstract string Name { get; }

        public abstract string[] MazeText { get; }

        public virtual float PlayerSpeedFactor
        {
            get { return 1f; }
        }

        public virtual float GhostSpeedFactor
        {
            get { return 1f; }
        }

        #endregion
    }
}`);
    base.part("public abstract class Level", "Level: what every level has",
      "An **abstract** class, like `Screen`: you never make a `new Level()`, only a `new Level1()` or `new Level2()`. Every level must say its `Name` and its map (`MazeText`): those are **abstract**, without a body. The speeds are **virtual**: they have a normal value (`1f`, so the speed from the settings), and a level only overrides them when it is faster or slower.",
      ["A level that is 20% faster for the ghosts: `public override float GhostSpeedFactor { get { return GameSettings.LEVEL2GHOSTSPEEDFACTOR; } }` with the constant 1.2f in GameSettings."]);
    const files = [base.done()];
    levels.forEach((l, i) => {
      const n = i + 1, f = File_(`Levels/Level${n}.cs`);
      f.add(`namespace PacManPD1
{
    public class Level${n} : Level
    {
        #region Properties

        public override string Name
        {
            get { return GameSettings.LEVEL${n}NAME; }
        }

        public override string[] MazeText
        {
            get { return GameSettings.Level${n}Maze; }
        }
${l.playerSpeed !== 100 ? `
        public override float PlayerSpeedFactor
        {
            get { return GameSettings.LEVEL${n}PLAYERSPEEDFACTOR; }
        }
` : ""}${l.ghostSpeed !== 100 ? `
        public override float GhostSpeedFactor
        {
            get { return GameSettings.LEVEL${n}GHOSTSPEEDFACTOR; }
        }
` : ""}
        #endregion
    }
}`);
      f.part(`public class Level${n} : Level`, `Level${n}: ${l.name}`,
        `Inherits from \`Level\` and fills in what is abstract: its name and its map (\`GameSettings.Level${n}Maze\`).` +
        (l.playerSpeed !== 100 || l.ghostSpeed !== 100 ? ` It also **overrides** ${[l.playerSpeed !== 100 ? `the player speed (${l.playerSpeed}%)` : "", l.ghostSpeed !== 100 ? `the ghost speed (${l.ghostSpeed}%)` : ""].filter(Boolean).join(" and ")}; everything else keeps the value from \`Level\`.` : " The speeds are not overridden, so they stay normal (factor 1)."),
        ["Change it in **build → levels**."]);
      files.push(f.done());
    });
    return files;
  }
  function legendText(l) { return l.spawn ? `${l.ground} with a ${l.spawn}` : l.ground; }

  /* ------------------------------------------------------------ Maze/Maze.cs */
  function genMaze(p) {
    const f = File_("Maze/Maze.cs");
    const chars = Object.keys(p.map.legend);
    const groundOf = g => ({ wall: "CellType.Wall", path: "CellType.Path", house: "CellType.House", door: "CellType.Door" })[g] || "CellType.Path";
    const cases = chars.filter(ch => p.map.legend[ch].ground !== "path" || p.map.legend[ch].spawn);
    f.add(`using System.Collections.Generic;
using Microsoft.Xna.Framework;

namespace PacManPD1
{
    public class Maze
    {
        #region Fields

        private readonly CellType[,] _cells;
        private readonly Dictionary<char, List<Point>> _spawnCells = new Dictionary<char, List<Point>>();

        #endregion

        #region Properties

        public int Width { get; }
        public int Height { get; }
        public Point Door { get; set; }

        #endregion

        #region Constructors

        public Maze(int width, int height)
        {
            Width = width;
            Height = height;
            _cells = new CellType[width, height];
        }

        #endregion

        #region Methods

        public static Maze FromText(string[] rows)
        {
            Maze maze = new Maze(rows[0].Length, rows.Length);
            for (int y = 0; y < maze.Height; y++)
            {
                for (int x = 0; x < maze.Width; x++)
                {
                    char c = rows[y][x];
                    Point cell = new Point(x, y);
                    maze.SetCell(cell, GroundOf(c));
                    if (c == '-')
                        maze.Door = cell;
                    if (IsSpawn(c))
                        maze.AddSpawn(c, cell);
                }
            }
            return maze;
        }

        private static CellType GroundOf(char c)
        {
            switch (c)
            {
${cases.filter(ch => p.map.legend[ch].ground !== "path").map(ch => `                case ${charLit(ch)}:
                    return ${groundOf(p.map.legend[ch].ground)};`).join(NL)}
                default:
                    return CellType.Path;
            }
        }

        private static bool IsSpawn(char c)
        {
            return ${chars.filter(ch => p.map.legend[ch].spawn).map(ch => `c == ${charLit(ch)}`).join(" || ") || "false"};
        }

        private void AddSpawn(char c, Point cell)
        {
            if (!_spawnCells.ContainsKey(c))
                _spawnCells[c] = new List<Point>();
            _spawnCells[c].Add(cell);
        }

        public List<Point> SpawnCells(char c)
        {
            if (!_spawnCells.ContainsKey(c))
                return new List<Point>();
            return _spawnCells[c];
        }

        public bool IsInside(Point cell)
        {
            return cell.X >= 0 && cell.X < Width && cell.Y >= 0 && cell.Y < Height;
        }

        public CellType GetCell(Point cell)
        {
            if (!IsInside(cell))
                return CellType.Wall;
            return _cells[cell.X, cell.Y];
        }

        public void SetCell(Point cell, CellType type)
        {
            _cells[cell.X, cell.Y] = type;
        }

        public bool IsWalkable(Point cell)
        {
            return GetCell(cell) == CellType.Path;
        }

        public Point DoorExit()
        {
            Point[] neighbours = { new Point(0, -1), new Point(1, 0), new Point(0, 1), new Point(-1, 0) };
            foreach (Point offset in neighbours)
            {
                if (IsWalkable(Door + offset))
                    return Door + offset;
            }
            return Door;
        }

        #endregion
    }
}`);
    f.part("private readonly CellType[,] _cells;", "The data",
      "`_cells[x, y]` is what is on that cell. `_spawnCells` remembers, for every letter that places an object (`P`, `.`, `C`...), all the cells where that letter was: a **Dictionary** from a char to a list of cells.");
    f.part("public static Maze FromText(string[] rows)", "FromText: text becomes a maze",
      "A **static factory method**: you call it on the class (`Maze.FromText(...)`) and it gives you a new, filled Maze. For every character it sets the ground (wall, path, house, door) and, if the letter places an object, remembers the cell.");
    f.part("private static CellType GroundOf(char c)", "Which ground a letter means", "A `switch`: one `case` per letter. Every letter that is not listed is a path.");
    f.part("public List<Point> SpawnCells(char c)", "SpawnCells: where are the objects?",
      "PlayScreen asks `maze.SpawnCells('.')` and gets every cell with a pellet, then makes a Pellet on each. A letter that is not in the map gives an empty list (no crash).");
    f.part("public CellType GetCell(Point cell)", "GetCell", "Outside the map the answer is Wall. So nobody has to check the edges, and nothing ever crashes with index out of range.");
    f.part("public Point DoorExit()", "DoorExit", "The path cell next to the door of the ghost house: ghosts walk to it to get out.");
    return f.done();
  }

  /* ------------------------------------------------------------ the player */
  function genPlayer(p, o) {
    const f = File_(`GameObjects/${o.name}.cs`);
    const N = up(o.name);
    f.add(`${o.movement === "free" ? "using System;\n" : ""}using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;

namespace PacManPD1
{
    public class ${o.name} : GameObject
    {
        #region Fields

        private static readonly Point[] DIRECTIONS =
        {
            new Point(1, 0),
            new Point(-1, 0),
            new Point(0, -1),
            new Point(0, 1)
        };
        private static readonly Keys[] DIRECTIONKEYS = { Keys.Right, Keys.Left, Keys.Up, Keys.Down };

        private readonly SpriteSheetAnimation _animation;
        private readonly Point _startCell;
        private Point _currentCell;
        private Point _targetCell;
        private Point _direction;
        private Point _wantedDirection;${o.movement === "free" ? `
        private bool _isMoving;` : ""}

        #endregion

        #region Properties

        public float MovementSpeed { get; set; }

        public Point CurrentCell
        {
            get { return _currentCell; }
        }

        public Point Direction
        {
            get { return _direction; }
        }

        public override Rectangle HitBox
        {
            get { return ${hitbox(o)}; }
        }

        #endregion

        #region Constructors

        public ${o.name}(Point startCell) : base(new SpriteSheetAnimation(
            GameSettings.${textureProp(o.texture)},
            GameSettings.${rowsConst(o.texture)},
            GameSettings.${colsConst(o.texture)},
            Grid.GridToPoint(startCell),
            GameSettings.${N}SPRITE, GameSettings.${N}SPRITE + 1, 8))
        {
            _animation = (SpriteSheetAnimation)Visualization;
            MovementSpeed = GameSettings.${N}MOVEMENTSPEED;
            Size = new Vector2(GameSettings.CELLSIZE, GameSettings.CELLSIZE) * GameSettings.${N}SCALE;
            _startCell = startCell;
            ResetToStart();
        }

        #endregion

        #region Methods

        public void ResetToStart()
        {
            _currentCell = _startCell;
            _targetCell = _startCell;
            _direction = Point.Zero;
            _wantedDirection = Point.Zero;
            TopLeftPosition = Grid.GridToPoint(_startCell);
        }

        public override void Update(GameTime gameTime)
        {
            for (int i = 0; i < DIRECTIONS.Length; i++)
            {
                if (UserInput.IsKeyPressed(DIRECTIONKEYS[i]))
                {
                    int first = GameSettings.${N}SPRITE + 2 * i;
                    _animation.SetAnimation(first, first + 1, first);
                    _wantedDirection = DIRECTIONS[i];
                }
            }

            _animation.IsAnimationStopped = ${o.movement === "free" ? "!_isMoving" : o.movement === "blocks" ? "false" : "_targetCell == _currentCell"};
            base.Update(gameTime);
        }

${o.movement === "free" ? `        public override void MoveGameObject(GameTime gameTime)
        {
            Vector2 velocity = Vector2.Zero;
            for (int i = 0; i < DIRECTIONS.Length; i++)
            {
                if (UserInput.IsKeyDown(DIRECTIONKEYS[i]))
                    velocity += DIRECTIONS[i].ToVector2();
            }

            _isMoving = velocity != Vector2.Zero;
            if (!_isMoving)
                return;

            float step = MovementSpeed * (float)gameTime.ElapsedGameTime.TotalSeconds;
            Vector2 next = TopLeftPosition + Vector2.Normalize(velocity) * step;
            if (CanStandAt(new Vector2(next.X, TopLeftPosition.Y)))
                TopLeftPosition = new Vector2(next.X, TopLeftPosition.Y);
            if (CanStandAt(new Vector2(TopLeftPosition.X, next.Y)))
                TopLeftPosition = new Vector2(TopLeftPosition.X, next.Y);

            _currentCell = Grid.PointToGrid(HitBox.Center);
            _direction = new Point(Math.Sign(velocity.X), Math.Sign(velocity.Y));
        }

        private static bool CanStandAt(Vector2 position)
        {
            int last = GameSettings.CELLSIZE - 1;
            Point topLeft = Grid.PointToGrid(position);
            Point bottomRight = Grid.PointToGrid(position + new Vector2(last, last));
            return GameSettings.CurrentMaze.IsWalkable(topLeft)
                && GameSettings.CurrentMaze.IsWalkable(new Point(bottomRight.X, topLeft.Y))
                && GameSettings.CurrentMaze.IsWalkable(new Point(topLeft.X, bottomRight.Y))
                && GameSettings.CurrentMaze.IsWalkable(bottomRight);
        }

` : `        public override void MoveGameObject(GameTime gameTime)
        {
            float step = MovementSpeed * (float)gameTime.ElapsedGameTime.TotalSeconds;

            while (step > 0)
            {
                Vector2 target = Grid.GridToPoint(_targetCell);
                Vector2 toTarget = target - TopLeftPosition;
                float distance = toTarget.Length();
                if (distance > step)
                {
                    TopLeftPosition += toTarget / distance * step;
                    return;
                }

                TopLeftPosition = target;
                step -= distance;
                _currentCell = _targetCell;

                if (GameSettings.CurrentMaze.IsWalkable(_currentCell + _wantedDirection))
                    _direction = _wantedDirection;

                if (GameSettings.CurrentMaze.IsWalkable(_currentCell + _direction))
                    _targetCell = _currentCell + _direction;

                if (_targetCell == _currentCell)
                    return;
            }
        }

`}        public override void Draw(SpriteBatch spriteBatch)
        {
            Vector2 cellPosition = TopLeftPosition;
            Vector2 centerOffset = (Size - new Vector2(GameSettings.CELLSIZE, GameSettings.CELLSIZE)) / 2f;
            TopLeftPosition = cellPosition - centerOffset;
            base.Draw(spriteBatch);
            TopLeftPosition = cellPosition;
        }

        #endregion
    }
}`);
    f.part(`public class ${o.name} : GameObject`, `${o.name} is a GameObject`,
      "Inherits from the abstract `GameObject`: position, size, `Draw`, `IsCollidingWith` come for free. It changes (overrides) four things: `Update` (the keys), `MoveGameObject` (cell by cell), `Draw` (centered, bigger) and `HitBox` (one cell).");
    f.part("private static readonly Point[] DIRECTIONS =", "The four directions and their keys",
      "Right, left, up, down: the same order as the pictures in the spritesheet (2 per direction). So direction number `i` starts at sprite `SPRITE + 2 × i`, and `DIRECTIONKEYS[i]` is its arrow key.");
    f.part("public Point CurrentCell", "CurrentCell and Direction", "Only a `get`: anyone can read where the player is and where it goes (the ghosts do), nobody outside can change it.");
    f.part("public override Rectangle HitBox", "HitBox", "What counts for collisions: " + (o.hitbox === "center" ? "only the middle of the cell" : "exactly one cell, even when the picture is drawn bigger") + ".");
    f.part(`public ${o.name}(Point startCell) : base(`, "The constructor",
      "`: base(...)` first gives GameObject an animation (the first two sprites), on the start cell. Then speed, size and the start cell. `ResetToStart` puts everything on the start position.");
    f.part("public void ResetToStart()", "ResetToStart", "Back to the start cell, standing still. Used at the start, and by events like losing a life.");
    f.part("public override void Update(GameTime gameTime)", "Update: the arrow keys",
      "For each of the 4 directions: if its key was just pressed, the animation switches to that direction's two pictures and the player *wants* to go there. It only turns when it reaches the middle of a cell (see MoveGameObject). `base.Update` then runs GameObject's Update, which calls our MoveGameObject.");
    if (o.movement === "free") f.part("private static bool CanStandAt(Vector2 position)", "CanStandAt: free movement and walls", "Free movement: the player moves by pixels while an arrow is held. Before every step it checks the four corners of its cell-sized box: all four must be on walkable cells. X and Y are tried separately, so you slide along a wall instead of sticking to it.");
    f.part("public override void MoveGameObject(GameTime gameTime)", o.movement === "free" ? "MoveGameObject: free movement" : o.movement === "blocks" ? "MoveGameObject: your own blocks" : "MoveGameObject: cell by cell",
      "Moves toward the target cell. When it is less than one step away it snaps onto it and only **then** decides: turn if the wanted direction is free, keep going if the current direction is free, otherwise stop. That is why you can press an arrow a little early.");
    f.part("public override void Draw(SpriteBatch spriteBatch)", "Draw: centered",
      "The picture is bigger than a cell, so for drawing it moves the position up-left by half of the extra size, draws, and puts it back. The movement never notices.");
    return f.done();
  }

  function hitbox(o) {
    return o.hitbox === "center"
      ? "new Rectangle((int)TopLeftPosition.X + GameSettings.CELLSIZE / 4, (int)TopLeftPosition.Y + GameSettings.CELLSIZE / 4, GameSettings.CELLSIZE / 2, GameSettings.CELLSIZE / 2)"
      : "new Rectangle((int)TopLeftPosition.X, (int)TopLeftPosition.Y, GameSettings.CELLSIZE, GameSettings.CELLSIZE)";
  }

  /* ------------------------------------------------------------ pickups */
  function genPickup(p, o) {
    const f = File_(`GameObjects/${o.name}.cs`);
    const N = up(o.name);
    const animated = Number(o.frames) > 1;
    const scaled = Number(o.scale) !== 1;
    f.add(`using Microsoft.Xna.Framework;
${scaled ? "using Microsoft.Xna.Framework.Graphics;\n" : ""}
namespace PacManPD1
{
    public class ${o.name} : GameObject
    {
        #region Properties

        public override Rectangle HitBox
        {
            get { return ${hitbox(o)}; }
        }

        #endregion

        #region Constructors

        public ${o.name}(Point cell) : base(${animated
          ? `new SpriteSheetAnimation(
            GameSettings.${textureProp(o.texture)},
            GameSettings.${rowsConst(o.texture)},
            GameSettings.${colsConst(o.texture)},
            Grid.GridToPoint(cell),
            GameSettings.${N}SPRITE, GameSettings.${N}SPRITE + GameSettings.${N}FRAMES - 1, 8))`
          : `new SpriteSheet(
            GameSettings.${textureProp(o.texture)},
            GameSettings.${rowsConst(o.texture)},
            GameSettings.${colsConst(o.texture)},
            GameSettings.${N}SPRITE,
            Grid.GridToPoint(cell),
            new Vector2(GameSettings.CELLSIZE, GameSettings.CELLSIZE)))`}
        {
${animated || scaled ? `            Size = new Vector2(GameSettings.CELLSIZE, GameSettings.CELLSIZE)${scaled ? ` * GameSettings.${N}SCALE` : ""};` : ""}
        }

        #endregion${scaled ? `

        #region Methods

        public override void Draw(SpriteBatch spriteBatch)
        {
            Vector2 cellPosition = TopLeftPosition;
            Vector2 centerOffset = (Size - new Vector2(GameSettings.CELLSIZE, GameSettings.CELLSIZE)) / 2f;
            TopLeftPosition = cellPosition - centerOffset;
            base.Draw(spriteBatch);
            TopLeftPosition = cellPosition;
        }

        #endregion` : ""}
    }
}`);
    f.part(`public class ${o.name} : GameObject`, `${o.name}: a pickup`,
      `The smallest GameObject possible: only a picture on a cell and a HitBox. Everything else (Draw, IsActive, IsCollidingWith) comes from GameObject. What happens when you touch it is decided by the **events** in PlayScreen, not here.`);
    f.part("public override Rectangle HitBox", "HitBox", o.hitbox === "center"
      ? "Only the middle of the cell (half a cell, a quarter from each side). Otherwise the player would take it with the first pixel that enters the cell, too early."
      : "The whole cell.");
    f.part(`public ${o.name}(Point cell) : base(`, "The constructor", animated
      ? `An animation from sprite ${o.sprite} over ${o.frames} pictures, on the cell it gets.`
      : `A still picture (sprite ${o.sprite}), on the cell it gets, one cell big.`);
    return f.done();
  }

  /* ------------------------------------------------------------ enemies: the base class */
  function genEnemyBase(p) {
    const B = p.enemyBase.name;
    const f = File_(`GameObjects/${B}.cs`);
    const pl = player(p).name;
    f.add(`using System.Collections.Generic;
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;

namespace PacManPD1
{
    public abstract class ${B} : GameObject
    {
        #region Fields

        private static readonly Point[] DIRECTIONS =
        {
            new Point(1, 0),
            new Point(-1, 0),
            new Point(0, -1),
            new Point(0, 1)
        };

        private readonly SpriteSheetAnimation _animation;
        private readonly int _firstSprite;
        private readonly Point _startCell;
        private readonly float _releaseDelay;
        private Point _currentCell;
        private Point _targetCell;
        private Point _direction;
        private bool _insideHouse;
        private float _secondsUntilRelease;
        private float _scaredSeconds;

        #endregion

        #region Properties

        protected ${pl} PacMan { get; private set; }

        public float MovementSpeed { get; set; }

        public bool IsScared
        {
            get { return _scaredSeconds > 0; }
        }

        public override Rectangle HitBox
        {
            get
            {
                int quarter = GameSettings.CELLSIZE / 4;
                return new Rectangle((int)TopLeftPosition.X + quarter, (int)TopLeftPosition.Y + quarter,
                    GameSettings.CELLSIZE / 2, GameSettings.CELLSIZE / 2);
            }
        }

        #endregion

        #region Constructors

        protected ${B}(Point startCell, ${pl} pacMan, int firstSprite, float movementSpeed, float releaseDelay) : base(new SpriteSheetAnimation(
            GameSettings.SpriteSheetTexture,
            GameSettings.SHEETROWS,
            GameSettings.SHEETCOLUMNS,
            Grid.GridToPoint(startCell),
            firstSprite, firstSprite + 1, 8))
        {
            _animation = (SpriteSheetAnimation)Visualization;
            Size = new Vector2(GameSettings.CELLSIZE, GameSettings.CELLSIZE);
            PacMan = pacMan;
            MovementSpeed = movementSpeed;
            _firstSprite = firstSprite;
            _startCell = startCell;
            _releaseDelay = releaseDelay;
            ResetToStart();
        }

        #endregion

        #region Methods

        protected abstract Point ChooseDirection(List<Point> options);

        public void ResetToStart()
        {
            _currentCell = _startCell;
            _targetCell = _startCell;
            _direction = Point.Zero;
            _insideHouse = true;
            _secondsUntilRelease = _releaseDelay;
            _scaredSeconds = 0;
            TopLeftPosition = Grid.GridToPoint(_startCell);
            UpdateAnimation();
        }

        public void Scare(float seconds)
        {
            _scaredSeconds = seconds;
            UpdateAnimation();
        }

        public override void Update(GameTime gameTime)
        {
            float seconds = (float)gameTime.ElapsedGameTime.TotalSeconds;
            if (_scaredSeconds > 0)
            {
                _scaredSeconds -= seconds;
                if (_scaredSeconds <= 0)
                    UpdateAnimation();
            }

            if (_secondsUntilRelease > 0)
            {
                _secondsUntilRelease -= seconds;
                Visualization.Update(gameTime);
                return;
            }

            base.Update(gameTime);
        }

        public override void MoveGameObject(GameTime gameTime)
        {
            float step = MovementSpeed * (float)gameTime.ElapsedGameTime.TotalSeconds;

            while (step > 0)
            {
                Vector2 target = Grid.GridToPoint(_targetCell);
                Vector2 toTarget = target - TopLeftPosition;
                float distance = toTarget.Length();
                if (distance > step)
                {
                    TopLeftPosition += toTarget / distance * step;
                    return;
                }

                TopLeftPosition = target;
                step -= distance;
                _currentCell = _targetCell;

                if (GameSettings.CurrentMaze.GetCell(_currentCell) == CellType.Path)
                    _insideHouse = false;

                Point newDirection = PickDirection();
                if (newDirection != _direction)
                {
                    _direction = newDirection;
                    UpdateAnimation();
                }
                _targetCell = _currentCell + _direction;

                if (_targetCell == _currentCell)
                    return;
            }
        }

        private void UpdateAnimation()
        {
            int first;
            if (IsScared)
                first = GameSettings.${up(B)}SCAREDSPRITE;
            else
                first = _firstSprite + 2 * System.Math.Max(0, System.Array.IndexOf(DIRECTIONS, _direction));
            _animation.SetAnimation(first, first + 1, first);
        }

        private Point PickDirection()
        {
            Point back = new Point(-_direction.X, -_direction.Y);
            List<Point> options = new List<Point>();
            foreach (Point direction in DIRECTIONS)
            {
                if (direction != back && CanWalk(_currentCell + direction))
                    options.Add(direction);
            }

            if (options.Count == 0)
                return back;

            if (_insideHouse)
                return DirectionTowards(options, GameSettings.CurrentMaze.DoorExit());

            if (IsScared)
                return DirectionAwayFrom(options, PacMan.CurrentCell);

            return ChooseDirection(options);
        }

        private bool CanWalk(Point cell)
        {
            CellType type = GameSettings.CurrentMaze.GetCell(cell);
            if (type == CellType.Path)
                return true;
            return _insideHouse && (type == CellType.House || type == CellType.Door);
        }

        protected Point DirectionTowards(List<Point> options, Point targetCell)
        {
            Point best = options[0];
            float bestDistance = float.MaxValue;
            foreach (Point direction in options)
            {
                Point next = _currentCell + direction;
                float distance = Vector2.DistanceSquared(next.ToVector2(), targetCell.ToVector2());
                if (distance < bestDistance)
                {
                    bestDistance = distance;
                    best = direction;
                }
            }
            return best;
        }

        protected Point DirectionAwayFrom(List<Point> options, Point dangerCell)
        {
            Point best = options[0];
            float bestDistance = -1;
            foreach (Point direction in options)
            {
                Point next = _currentCell + direction;
                float distance = Vector2.DistanceSquared(next.ToVector2(), dangerCell.ToVector2());
                if (distance > bestDistance)
                {
                    bestDistance = distance;
                    best = direction;
                }
            }
            return best;
        }

        public override void Draw(SpriteBatch spriteBatch)
        {
            Vector2 cellPosition = TopLeftPosition;
            Vector2 centerOffset = (Size - new Vector2(GameSettings.CELLSIZE, GameSettings.CELLSIZE)) / 2f;
            TopLeftPosition = cellPosition - centerOffset;
            base.Draw(spriteBatch);
            TopLeftPosition = cellPosition;
        }

        #endregion
    }
}`);
    f.part(`public abstract class ${B} : GameObject`, `${B}: the abstract base of every enemy`,
      `Everything the enemies have in common: wait in the house, walk out through the door, move cell by cell without turning back, run away when scared. The one thing it does **not** know is which way to go at a crossing: every child class decides that in its own \`ChooseDirection\`.`);
    f.part("private static readonly Point[] DIRECTIONS =", "The four directions", "Right, left, up, down: the order of the pictures in the spritesheet, so direction `i` starts at sprite `first + 2 × i`.");
    f.part("public bool IsScared", "IsScared", "True while the scared timer runs (after a scare event). Events can ask it: “if the ghost you touched is scared...”.");
    f.part("public override Rectangle HitBox", "HitBox: the middle of the cell", "Half a cell in the middle, so passing next to each other is not a hit.");
    f.part(`protected ${B}(Point startCell, ${pl} pacMan, int firstSprite, float movementSpeed, float releaseDelay)`, "The constructor: protected",
      "`protected`: only child classes can call it (with `: base(...)`). You can never write `new " + B + "(...)`: the class is abstract. It gets the start cell, the player (to know who to hunt), the first sprite of its color, its speed and after how many seconds it leaves the house.");
    f.part("protected abstract Point ChooseDirection(List<Point> options);", "ChooseDirection: the only thing that differs",
      "An **abstract method**: no body, and every child class **must** write it. It gets the possible directions (no walls, no turning back) and returns one. " + B + " calls it without knowing which enemy it is: polymorphism.");
    f.part("public void ResetToStart()", "ResetToStart", "Back in the house, waiting again, not scared. Used when an enemy is eaten or a life is lost.");
    f.part("public void Scare(float seconds)", "Scare", "Starts the scared timer and switches to the scared pictures.");
    f.part("public override void Update(GameTime gameTime)", "Update: timers", "Counts down the scared time and the waiting time in the house. While waiting it only animates. After that, `base.Update` (GameObject) calls MoveGameObject.");
    f.part("public override void MoveGameObject(GameTime gameTime)", "MoveGameObject: like the player", "Walk to the target cell; on arrival snap onto it, decide the next direction with PickDirection and keep the rest of the step for the next cell.");
    f.part("private Point PickDirection()", "PickDirection: the shared rules",
      "(1) The possible directions: no wall and no turning back, like in the real PacMan. (2) Dead end: turn back. (3) Still in the house: go to the door. (4) Scared: go away from the player. (5) Otherwise: ask the child class, `ChooseDirection(options)`.");
    f.part("private bool CanWalk(Point cell)", "CanWalk", "Paths always. House and door only while still inside, so they can leave but never go back in.");
    f.part("protected Point DirectionTowards(List<Point> options, Point targetCell)", "DirectionTowards",
      "For each option: where would it land, and how far is that from the target in a straight line? The closest wins. `DistanceSquared` skips the square root: comparing gives the same answer, faster. `protected` so the children can use it.");
    f.part("protected Point DirectionAwayFrom(List<Point> options, Point dangerCell)", "DirectionAwayFrom", "The opposite: the option that lands furthest from the danger.");
    return f.done();
  }

  const BEHAVIOUR = {
    chase: { text: "goes the way that brings it closest to the player.", code: o => `            return DirectionTowards(options, PacMan.CurrentCell);` },
    ambush: { text: "aims a few cells in front of the player, in the direction the player walks, to cut it off.", code: o => `            Point ahead = new Point(PacMan.Direction.X * GameSettings.${up(o.name)}AHEADCELLS, PacMan.Direction.Y * GameSettings.${up(o.name)}AHEADCELLS);
            return DirectionTowards(options, PacMan.CurrentCell + ahead);` },
    random: { text: "picks a random direction at every crossing.", code: o => `            return options[_random.Next(options.Count)];` },
    flee: { text: "always runs away from the player.", code: o => `            return DirectionAwayFrom(options, PacMan.CurrentCell);` }
  };

  function genEnemy(p, o) {
    const f = File_(`GameObjects/${o.name}.cs`);
    const B = p.enemyBase.name, N = up(o.name), pl = player(p).name;
    const b = BEHAVIOUR[o.behaviour] || (o.behaviour === "blocks" ? { text: "decides with your own blocks (its brain).", code: () => "" } : BEHAVIOUR.chase);
    const custom = o.behaviour === "custom";
    f.add(`${o.behaviour === "random" ? "using System;\n" : ""}using System.Collections.Generic;
using Microsoft.Xna.Framework;

namespace PacManPD1
{
    public class ${o.name} : ${B}
    {${o.behaviour === "random" ? `
        #region Fields

        private static readonly Random _random = new Random();

        #endregion
` : ""}
        #region Constructors

        public ${o.name}(Point startCell, ${pl} pacMan)
            : base(startCell, pacMan, GameSettings.${N}SPRITE, GameSettings.${N}MOVEMENTSPEED, GameSettings.${N}RELEASEDELAY)
        {${Number(o.scale) !== 1 ? `
            Size = new Vector2(GameSettings.CELLSIZE, GameSettings.CELLSIZE) * GameSettings.${N}SCALE;` : ""}
        }

        #endregion

        #region Methods

        protected override Point ChooseDirection(List<Point> options)
        {
${custom ? ind(o.code || "return options[0];", 12) : o.behaviour === "blocks" ? "            return options[0];" : b.code(o)}
        }

        #endregion
    }
}`);
    f.part(`public class ${o.name} : ${B}`, `${o.name}`, `An enemy that ${custom ? "uses your own code to choose." : b.text} Everything else it inherits from \`${B}\`.`);
    if (o.behaviour === "random") f.part("private static readonly Random _random = new Random();", "One Random for all", "`static`: one random generator for every enemy of this type. Many `new Random()` made at almost the same moment can give the same numbers.");
    f.part(`public ${o.name}(Point startCell, ${pl} pacMan)`, "The constructor", `Passes its own numbers (sprite, speed, release delay, all in GameSettings) to the ${B} constructor with \`: base(...)\`.`);
    f.part("protected override Point ChooseDirection(List<Point> options)", "ChooseDirection: its own behaviour", `The one method every enemy must write. This one ${custom ? "runs the code you wrote in build." : b.text}`);
    return f.done();
  }

  /* ------------------------------------------------------------ PlayScreen.cs: objects, events, HUD */
  function genPlayScreen(p) {
    const f = File_("Screens/PlayScreen.cs");
    const pl = player(p);
    const B = p.enemyBase.name;
    const hasEnemies = enemies(p).length > 0;
    const enemyList = "_" + lowerFirst(plural(B));
    const listOf = name => name === "*enemy" || objectByName(p, name)?.kind === "enemy" ? enemyList : listField(name);
    const typeOf = name => name === "*enemy" ? B : objectByName(p, name)?.kind === "enemy" ? B : name;
    const varField = v => "_" + lowerFirst(safeName(v));
    const exists = n => n === "*enemy" ? hasEnemies : !!objectByName(p, n);
    const h = { e: null, problems: [], uses: {}, problem: m => h.problems.push(m), varField, listOf, exists, mname: eventMethodName, hasEnemies, where: () => `Event "${h.e ? h.e.name : "?"}"` };
    const C = makeCompiler(p, h), L = C.L;
    const evMethods = [], updateCalls = [], startLines = [], extraFields = [], extraInits = [];
    const lcName = e => lowerFirst(eventMethodName(e));

    p.events.forEach(e => {
      h.e = e;
      const t = e.trigger, name = eventMethodName(e), co = isWaiting(e);
      const base = { loops: {}, locals: {}, co, depth: 0, self: { expr: "_player", type: pl.name } };
      const scriptMethod = (params, ctx) => [L(`private IEnumerator<float> ${name}Script(${params})`), L("{"), ...C.indent(C.stmts(e.script, ctx)), L("}")];
      const methods = [];
      const body = (ctx, n) => C.indent(co ? [] : C.stmts(e.script, ctx), n);
      if (t.type === "touch") {
        if (!exists(t.a) || !exists(t.b)) { h.problem(`Event "${e.name}": an object it uses does not exist.`); return; }
        const aIsPlayer = t.a === pl.name;
        const bT = typeOf(t.b), bVar = lowerFirst(bT === B ? B : t.b) + (t.a === t.b ? "B" : "");
        const bFilter = t.b !== "*enemy" && objectByName(p, t.b)?.kind === "enemy" ? ` && ${bVar} is ${t.b}` : "";
        const aT = typeOf(t.a), aVar = lowerFirst(aT === B ? B : t.a) + "A";
        const aFilter = t.a !== "*enemy" && objectByName(p, t.a)?.kind === "enemy" ? ` && ${aVar} is ${t.a}` : "";
        const ctx = Object.assign({}, base, { other: { expr: bVar, type: t.b === "*enemy" ? B : t.b }, self: aIsPlayer ? { expr: "_player", type: pl.name } : { expr: aVar, type: t.a === "*enemy" ? B : t.a } });
        const hit = aIsPlayer ? `_player.IsCollidingWith(${bVar})${bFilter}` : `${aVar}.IsCollidingWith(${bVar})${aFilter}${bFilter}${t.a === t.b ? ` && ${aVar} != ${bVar}` : ""}`;
        let inner;
        if (!co) inner = [L(`if (${hit})`), L("{"), ...body(ctx, 1), L("}")];
        else {
          const list = "_" + lcName(e) + "Touching";
          extraFields.push(`private List<GameObject> ${list};`); extraInits.push(`${list} = new List<GameObject>();`);
          inner = [L(`bool touching = ${hit};`), L(`if (touching && !${list}.Contains(${bVar}))`), L("{"),
            L(`    ${list}.Add(${bVar});`), L(`    StartScript(${name}Script(${bVar}${aIsPlayer ? "" : ", " + aVar}));`), L("}"),
            L("else if (!touching)"), L("{"), L(`    ${list}.Remove(${bVar});`), L("}")];
          methods.push(scriptMethod(`${bT} ${bVar}${aIsPlayer ? "" : `, ${aT} ${aVar}`}`, ctx));
        }
        let loop = [L(`foreach (${bT} ${bVar} in ${listOf(t.b)})`), L("{"), ...C.indent(inner), L("}")];
        if (!aIsPlayer) loop = [L(`foreach (${aT} ${aVar} in ${listOf(t.a)})`), L("{"), ...C.indent(loop), L("}")];
        methods.unshift([L(`private void ${name}()`), L("{"), ...C.indent(loop), L("}")]);
        updateCalls.push(`${name}();`);
      } else if (t.type === "allGone" || t.type === "when") {
        if (t.type === "allGone" && (!exists(t.object) || objectByName(p, t.object)?.kind === "player")) { h.problem(`Event "${e.name}": pick a pickup or an enemy to count.`); return; }
        const was = "_" + lcName(e) + "WasTrue";
        extraFields.push(`private bool ${was};`); extraInits.push(`${was} = false;`);
        const c = C.cond(t.type === "allGone" ? { k: "noneLeft", object: t.object } : t.cond, base);
        methods.push([L(`private void ${name}()`), L("{"), L(`    bool wasTrue = ${was};`), L(`    ${was} = ${c};`), L(`    if (!${was} || wasTrue)`), L("        return;"), L(""),
          ...(co ? [L(`    StartScript(${name}Script());`)] : body(base, 1)), L("}")]);
        if (co) methods.push(scriptMethod("", base));
        updateCalls.push(`${name}();`);
      } else if (t.type === "key") {
        h.uses.keys = true;
        const test = t.mode === "released" ? "IsKeyRelease" : t.mode === "held" ? "IsKeyDown" : "IsKeyPressed";
        if (co && t.mode === "held") h.problem(`Event "${e.name}": a script that waits can not start every frame (key held). Use “pressed”.`);
        methods.push([L(`private void ${name}()`), L("{"), L(`    if (UserInput.${test}(Keys.${t.key || "Space"}))`), L("    {"),
          ...(co ? [L(`        StartScript(${name}Script());`)] : body(base, 2)), L("    }"), L("}")]);
        if (co) methods.push(scriptMethod("", base));
        updateCalls.push(`${name}();`);
      } else if (t.type === "always") {
        if (co) h.problem(`Event "${e.name}": “every frame” can not wait (it would start again every frame). Use “when the game starts” + forever.`);
        methods.push([L(`private void ${name}()`), L("{"), ...body(base, 1), L("}")]);
        updateCalls.push(`${name}();`);
      } else if (t.type === "message") {
        if (co) methods.push(scriptMethod("", base));
        else methods.push([L(`private void ${name}()`), L("{"), ...body(base, 1), L("}")]);
      } else {
        if (co) { startLines.push(`StartScript(${name}Script());`); methods.push(scriptMethod("", base)); }
        else C.stmts(e.script, base).forEach(l => startLines.push(l.t));
      }
      methods.forEach((m, i) => {
        // a `return;` right before the end of a method does nothing: leave it out
        if (m.length > 2 && m[m.length - 2].t === "    return;" && !m[0].t.includes("IEnumerator")) m.splice(m.length - 2, 1);
        evMethods.push({ e, name, lines: m, main: i === 0 });
      });
    });
    // a message that calls itself (without waiting) would never stop
    const calls = {};
    p.events.filter(e => e.trigger.type === "message" && !isWaiting(e)).forEach(e => { calls[e.trigger.message] = []; eachNode(e.script, n => { if (n.k === "broadcast") calls[e.trigger.message].push(n.message); }); });
    const loops = m => { const seen = new Set(); const go = x => { if (x === m && seen.size) return true; if (seen.has(x)) return false; seen.add(x); return (calls[x] || []).some(go); }; return go(m); };
    Object.keys(calls).forEach(m => { if (loops(m)) h.problem(`The message “${m}” sends itself again without waiting: the game would freeze. Add a wait block.`); });

    const usesScripts = p.events.some(isWaiting);
    const usesKeys = h.uses.keys || !!p.settings.debugKey;
    const pickupTypes = pickups(p);
    const spawnTypes = p.objects.filter(o => o.kind !== "player");

    f.add(`using System;
using System.Collections.Generic;
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
${usesKeys ? "using Microsoft.Xna.Framework.Input;\n" : ""}
namespace PacManPD1
{
    public class PlayScreen : Screen
    {
        #region Fields
${h.uses.random ? `
        private static readonly Random _random = new Random();
` : ""}
        private int _levelIndex;
        private Level _currentLevel;
        private MazeRenderer _mazeRenderer;
        private ${pl.name} _player;
${pickupTypes.map(o => `        private List<${o.name}> ${listField(o.name)};`).join(NL)}
${hasEnemies ? `        private List<${B}> ${enemyList};` : ""}
        private int _score;
        private float _elapsedSeconds;
        private bool _gameEnded;
${p.variables.map(v => `        private ${v.type || "int"} ${varField(v.name)};`).join(NL)}
${usesScripts ? "        private List<Script> _scripts;" : ""}
${h.uses.spawn ? "        private List<GameObject> _spawnQueue;" : ""}
${extraFields.map(x => "        " + x).join(NL)}

        #endregion

        #region Methods

        public override void Initialize()
        {
            _score = 0;
            _elapsedSeconds = 0;
            _gameEnded = false;
${p.variables.map(v => `            ${varField(v.name)} = ${(v.type || "int") === "bool" ? (String(v.start) === "true" ? "true" : "false") : v.type === "string" ? csString(v.start || "") : "GameSettings." + up(v.name) + "START"};`).join(NL)}
            Hud.Clear();
${usesScripts ? "            _scripts = new List<Script>();" : ""}
${extraInits.map(x => "            " + x).join(NL)}
            LoadLevel(0);
${startLines.length ? NL + ind(startLines.join(NL), 12) : ""}
        }

        private void LoadLevel(int levelIndex)
        {
            _levelIndex = levelIndex;
            _currentLevel = GameSettings.Levels[levelIndex];
            GameSettings.CurrentMaze = Maze.FromText(_currentLevel.MazeText);
            _mazeRenderer = new MazeRenderer(GameSettings.CurrentMaze);
            _player = new ${pl.name}(GameSettings.CurrentMaze.SpawnCells(${charLit(spawnChars(p, pl.name)[0] || "P")})[0]);
            _player.MovementSpeed *= _currentLevel.PlayerSpeedFactor;
${pickupTypes.map(o => `
            ${listField(o.name)} = new List<${o.name}>();
${spawnChars(p, o.name).map(ch => `            foreach (Point cell in GameSettings.CurrentMaze.SpawnCells(${charLit(ch)}))
                ${listField(o.name)}.Add(new ${o.name}(cell));`).join(NL)}`).join(NL)}
${hasEnemies ? `
            ${enemyList} = new List<${B}>();
${enemies(p).map(o => spawnChars(p, o.name).map(ch => `            foreach (Point cell in GameSettings.CurrentMaze.SpawnCells(${charLit(ch)}))
                ${enemyList}.Add(new ${o.name}(cell, _player));`).join(NL)).join(NL)}
            foreach (${B} ${lowerFirst(B)} in ${enemyList})
                ${lowerFirst(B)}.MovementSpeed *= _currentLevel.GhostSpeedFactor;` : ""}
${h.uses.spawn ? "            _spawnQueue = new List<GameObject>();" : ""}
${levelsOf(p).length > 1 ? "            Hud.Show(_currentLevel.Name, GameSettings.LEVELMESSAGESECONDS);" : ""}
        }

        public override void Update(GameTime gameTime)
        {${p.settings.debugKey ? `
            if (UserInput.IsKeyRelease(Keys.${p.settings.debugKey}))
            {
                EndGame(false);
                return;
            }
` : ""}
            float seconds = (float)gameTime.ElapsedGameTime.TotalSeconds;
            _elapsedSeconds += seconds;
            Hud.Update(seconds);
            _player.Update(gameTime);
${hasEnemies ? `            foreach (${B} ${lowerFirst(B)} in ${enemyList})
                ${lowerFirst(B)}.Update(gameTime);` : ""}
${pickupTypes.filter(o => Number(o.frames) > 1 || hasScript(o.cls && o.cls.update)).map(o => `            foreach (${o.name} ${lowerFirst(o.name)} in ${listField(o.name)})
                ${lowerFirst(o.name)}.Update(gameTime);`).join(NL)}
${updateCalls.map(c => `
            ${c}
            if (_gameEnded)
                return;`).join("")}
${usesScripts ? `
            for (int i = 0; i < _scripts.Count; i++)
            {
                _scripts[i].Update(seconds);
                if (_gameEnded)
                    return;
            }
            _scripts.RemoveAll(script => script.IsFinished);
` : ""}${h.uses.spawn ? `
            foreach (GameObject spawned in _spawnQueue)
            {
${spawnTypes.map((o, i) => `                ${i ? "else " : ""}if (spawned is ${o.name} spawned${o.name})
                    ${listOf(o.name)}.Add(spawned${o.name});`).join(NL)}
            }
            _spawnQueue.Clear();
` : ""}
${pickupTypes.map(o => `            ${listField(o.name)}.RemoveAll(${lowerFirst(o.name)} => !${lowerFirst(o.name)}.IsActive);`).join(NL)}
${hasEnemies ? `            ${enemyList}.RemoveAll(${lowerFirst(B)} => !${lowerFirst(B)}.IsActive);` : ""}
        }
${evMethods.map(m => NL + ind(m.lines.map(l => l.t).join(NL), 8)).join(NL)}
${usesScripts ? `
        private void StartScript(IEnumerator<float> steps)
        {
            _scripts.Add(new Script(steps));
        }
` : ""}
        private void EndGame(bool won)
        {
            _gameEnded = true;
            GameSettings.ChangeScreen(new GameOverScreen(_score, won));
        }
${h.uses.nextLevel ? `
        private void NextLevel()
        {
            if (_levelIndex + 1 >= GameSettings.Levels.Length)
            {
                EndGame(true);
                return;
            }
            LoadLevel(_levelIndex + 1);
        }
` : ""}
${h.uses.resetAll ? `        private void ResetPositions()
        {
            _player.ResetToStart();
${hasEnemies ? `            foreach (${B} ${lowerFirst(B)} in ${enemyList})
                ${lowerFirst(B)}.ResetToStart();` : ""}
        }

` : ""}        public override void Draw(SpriteBatch spriteBatch)
        {
            _mazeRenderer.Draw(spriteBatch);
${pickupTypes.map(o => `
            foreach (${o.name} ${lowerFirst(o.name)} in ${listField(o.name)})
                ${lowerFirst(o.name)}.Draw(spriteBatch);`).join(NL)}

            _player.Draw(spriteBatch);
${hasEnemies ? `
            foreach (${B} ${lowerFirst(B)} in ${enemyList})
                ${lowerFirst(B)}.Draw(spriteBatch);` : ""}

            DrawHud(spriteBatch);
        }

        private void DrawHud(SpriteBatch spriteBatch)
        {
${hudLayout(p).map(hh => `            DrawHudLine(spriteBatch, new Vector2(GameSettings.HUD${hh.key}X, GameSettings.HUD${hh.key}Y), ${csString(hh.label)}, ${hudValue(hh)}, Color.${hh.color}, Color.${hh.valueColor});`).join(NL)}

            if (Hud.IsShowing)
            {
                Vector2 size = GameSettings.Font.MeasureString(Hud.Message);
                Vector2 center = new Vector2(GameSettings.HUDMESSAGEX, GameSettings.HUDMESSAGEY) * GameSettings.CELLSIZE;
                spriteBatch.DrawString(GameSettings.Font, Hud.Message, center - size / 2f, Color.${(p.hudMessage || {}).color || "Yellow"});
            }
        }

        private static void DrawHudLine(SpriteBatch spriteBatch, Vector2 cell, string label, string value, Color labelColor, Color valueColor)
        {
            Vector2 position = cell * GameSettings.CELLSIZE;
            spriteBatch.DrawString(GameSettings.Font, label, position, labelColor);
            spriteBatch.DrawString(GameSettings.Font, value, position + new Vector2(0, GameSettings.CELLSIZE), valueColor);
        }

        #endregion
    }
}`);
    function hudValue(hh) {
      if (hh.value === "score") return "_score.ToString()";
      if (hh.value === "highscore") return "Math.Max(HighscoreList.Best, _score).ToString()";
      if (hh.value === "level") return "(_levelIndex + 1).ToString()";
      if (hh.value === "time") return 'TimeSpan.FromSeconds(_elapsedSeconds).ToString(@"mm\\:ss")';
      if (hh.value.startsWith("var:")) return varField(hh.value.slice(4)) + ".ToString()";
      if (hh.value.startsWith("pl:")) {
        const f = findMember(p, pl.name, hh.value.slice(3));
        if (!f) { h.problem(`HUD: the player has no ${hh.value.slice(3)}.`); return '""'; }
        if (f.m.access !== "public") h.problem(`HUD: ${pl.name}.${memberCs(f.m)} is ${f.m.access}; PlayScreen can't read it. Make it public or add a public property.`);
        return `_player.${memberCs(f.m)}.ToString()`;
      }
      if (hh.value === "text") return '""';
      return '""';
    }

    f.part("#region Fields", "The fields: everything on the screen",
      `The maze and its renderer, the player, ${pickupTypes.map(o => "a `List<" + o.name + ">`").join(", ")}${hasEnemies ? `, one \`List<${B}>\` that holds every enemy (of all ${enemies(p).length} kinds)` : ""}, the score, the time${p.variables.length ? ", your variables (" + p.variables.map(v => v.name).join(", ") + ")" : ""}. \`_gameEnded\` makes sure nothing runs after the game has ended in this frame.${usesScripts ? " `_scripts`: the block scripts that are waiting right now." : ""}${h.uses.spawn ? " `_spawnQueue`: objects made by a block this frame; they join their list at the end of Update (a list can't change while a foreach goes through it)." : ""}${extraFields.length ? " The other fields remember things for the events (what was touched already, whether a condition was true last frame)." : ""}`);
    f.part("public override void Initialize()", "Initialize: the game starts here",
      "Runs once, from `ChangeScreen(new PlayScreen())`. Score, time and your variables start at their start values, then `LoadLevel(0)` builds the first level." + (startLines.length ? " At the end: the events that start with **when the game starts**." : ""),
      ["Score, time and variables are set here and not in LoadLevel, so they **stay** when you go to the next level."]);
    f.part("private void LoadLevel(int levelIndex)", "LoadLevel: one level is built here",
      "(1) Which level: `GameSettings.Levels[levelIndex]`, a `Level1`, `Level2`... (2) `Maze.FromText` turns its map text into a maze, and the renderer draws it. (3) The player on its letter. (4) For every letter that places objects: one object per cell, in its list. (5) The level's speed factors: `*=` multiplies the speed from the settings (`1f` = unchanged)." + (levelsOf(p).length > 1 ? " (6) The level's name as a HUD message." : ""),
      ["Order matters: the player must exist before the enemies, because every enemy gets it."]);
    h.uses.nextLevel && f.part("private void NextLevel()", "NextLevel", "Is there a level after this one? Then `LoadLevel` builds it (score, time and variables stay). If this was the last one: `EndGame(true)`, you win.");
    f.part("public override void Update(GameTime gameTime)", "Update: one frame of the game",
      "Time goes up, the player and every enemy move (polymorphism: every enemy runs its own ChooseDirection). Then every **event** is checked, in the order of the build window. If one ended the game, the rest is skipped." + (usesScripts ? " Then every waiting **script** gets the seconds of this frame." : "") + " At the end, objects that were removed (`IsActive = false`) are taken out of their lists with `RemoveAll`.",
      ["`RemoveAll(pellet => !pellet.IsActive)`: the part with `=>` is a lambda, a small function without a name: “remove every pellet that is not active”."]);
    evMethods.forEach(m => f.part(m.lines[0].t.trim(), (m.main ? "Event: " : "Event script: ") + m.e.name, describeEvent(p, m.e) + (m.main ? "" : " This part can **wait**, so it is an iterator: every `yield return` gives the game back control; `Script.Update` continues it later.")));
    usesScripts && f.part("private void StartScript(IEnumerator<float> steps)", "StartScript", "Calling `EatAPelletScript(pellet)` does not run it yet: it only makes the iterator. `new Script(steps)` wraps it and puts it in `_scripts`; Update runs it, frame after frame.");
    f.part("private void EndGame(bool won)", "EndGame", "Remembers that the game ended (so Update stops) and goes to the GameOverScreen with the score and whether you won.");
    h.uses.resetAll && f.part("private void ResetPositions()", "ResetPositions", "Everyone back to their start cell. Events use it, for example after losing a life.");
    f.part("public override void Draw(SpriteBatch spriteBatch)", "Draw: the layers", "First the maze, then the pickups, the player, the enemies, and the HUD on top. What is drawn last is on top.");
    f.part("private void DrawHud(SpriteBatch spriteBatch)", "The HUD", "One label and value per item from **build → hud**, each at its own place (in cells, constants in GameSettings) and in its own colours. `Math.Max(HighscoreList.Best, _score)`: the best score so far, or yours if it is higher. At the end: the message of `Hud`, if one is showing, centered on its place.");
    const out = f.done();
    // which lines of PlayScreen.cs every block wrote (for the build window: hover a block, see its C#)
    const lines = out.content.split(NL);
    out.blockLines = {};
    evMethods.forEach(m => {
      const start = lines.findIndex(l => l.trim() === m.lines[0].t.trim());
      if (start < 0) return;
      const map = out.blockLines[m.e.id] = out.blockLines[m.e.id] || {};
      m.lines.forEach((l, j) => { if (l.id) (map[l.id] = map[l.id] || []).push(start + j + 1); });
    });
    out.problems = h.problems;
    return out;
  }

  function eventMethodName(e) { return safeName(String(e.name).replace(/(^|\s)(\w)/g, (m, s, c) => c.toUpperCase())) || "Event" + e.id; }
  function describeEvent(p, e) {
    const parts = (e.script || []).map(n => blockText(p, e, n));
    return `${hatText(p, e)}: ${parts.join(", ") || "nothing yet"}.` + (e.trigger.type === "touch" ? ` The loop goes through every ${e.trigger.b === "*enemy" ? p.enemyBase.name : e.trigger.b} and checks \`IsCollidingWith\`; inside, the variable is the one that was touched, so the blocks can change exactly that object.` : "");
  }

  /* ------------------------------------------------------------ StartScreen.cs */
  function genStartScreen(p) {
    const f = File_("Screens/StartScreen.cs");
    const lines = p.startLines;
    f.add(`using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;

namespace PacManPD1
{
    public class StartScreen : Screen
    {
        #region Fields

        private SpriteSheetAnimation _logo;

        #endregion

        #region Methods

        public override void Initialize()
        {
            _logo = new SpriteSheetAnimation(GameSettings.SpriteSheetTexture,
                GameSettings.SHEETROWS, GameSettings.SHEETCOLUMNS,
                new Vector2((GameSettings.TARGETWINDOWWIDTH - GameSettings.STARTLOGOSIZE) / 2f, GameSettings.STARTLOGOY), new Vector2(GameSettings.STARTLOGOSIZE, GameSettings.STARTLOGOSIZE),
                0, 7, 0, 10);
        }

        public override void Update(GameTime gameTime)
        {
            _logo.Update(gameTime);

            if (UserInput.IsKeyRelease(Keys.${startLayout(p).key}))
            {
${p.startSound ? `                GameSettings.${p.startSound}Sound.Play();\n` : ""}                GameSettings.ChangeScreen(new PlayScreen());
            }
        }

        public override void Draw(SpriteBatch spriteBatch)
        {
${startLayout(p).logo ? "            _logo.Draw(spriteBatch);\n" : ""}
            DrawCentered(spriteBatch, ${csString(p.title)}, GameSettings.STARTTITLEY, Color.${startLayout(p).titleColor});
${lines.map((l, i) => `            DrawCentered(spriteBatch, ${csString(l)}, GameSettings.STARTFIRSTLINEY + ${i} * GameSettings.STARTLINEHEIGHT, Color.${startLayout(p).lineColor});`).join(NL)}
        }

        #endregion
    }
}`);
    f.part("public class StartScreen : Screen", "StartScreen", "The first screen. Where everything goes (logo, title, lines) are named numbers in GameSettings (`STARTTITLEY`…), set in **build → start screen**.");
    f.part("public override void Initialize()", "Initialize: the animated logo", "The player's 8 pictures as an animation, 128 pixels big, centered.");
    f.part("public override void Update(GameTime gameTime)", "Update: the start key", `${startLayout(p).key} (when it is let go): play the start sound and switch to a brand new PlayScreen.`);
    f.part("public override void Draw(SpriteBatch spriteBatch)", "Draw: the manual", "The title and the lines with the keys (a mandatory part of the assignment). `DrawCentered` comes from the base class `Screen`.");
    return f.done();
  }

  /* ------------------------------------------------------------ Game1.cs */
  function genGame1(p) {
    const f = File_("Game1.cs");
    f.add(`using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Audio;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;

namespace PacManPD1
{
    public class Game1 : Game
    {
        #region Fields

        private GraphicsDeviceManager _graphics;
        private SpriteBatch _spriteBatch;

        #endregion

        #region Constructors

        public Game1()
        {
            _graphics = new GraphicsDeviceManager(this);
            _graphics.PreferredBackBufferWidth = GameSettings.TARGETWINDOWWIDTH;
            _graphics.PreferredBackBufferHeight = GameSettings.TARGETWINDOWHEIGHT;
            Content.RootDirectory = "Content";
            IsMouseVisible = true;
            Window.Title = ${csString(p.title + " - Platform Development 1")};
        }

        #endregion

        #region Methods

        protected override void Initialize()
        {
            base.Initialize();
        }

        protected override void LoadContent()
        {
            _spriteBatch = new SpriteBatch(GraphicsDevice);

${p.textures.map(t => `            GameSettings.${textureProp(t.name)} = Content.Load<Texture2D>(${csString(t.file)});`).join(NL)}
            GameSettings.WallsTexture = Content.Load<Texture2D>("maze_chase_walls");
            GameSettings.Font = Content.Load<SpriteFont>("Font");

${p.sounds.map(x => `            GameSettings.${x.name}Sound = Content.Load<SoundEffect>(${csString(x.file)});`).join(NL)}

            HighscoreList.Load();

            GameSettings.ChangeScreen(new StartScreen());
        }

        protected override void Update(GameTime gameTime)
        {
            if (Keyboard.GetState().IsKeyDown(Keys.Escape))
                Exit();

            UserInput.Update();
            GameSettings.ActiveScreen.Update(gameTime);

            base.Update(gameTime);
        }

        protected override void Draw(GameTime gameTime)
        {
            GraphicsDevice.Clear(Color.Black);

            _spriteBatch.Begin(samplerState: SamplerState.PointClamp);
            GameSettings.ActiveScreen.Draw(_spriteBatch);
            _spriteBatch.End();

            base.Draw(gameTime);
        }

        #endregion
    }
}`);
    f.part("public class Game1 : Game", "Game1: the engine room", "Inherits from MonoGame's `Game`, so MonoGame calls its `Initialize`, `LoadContent`, then `Update` and `Draw` about 60 times per second. It holds no game logic: it only runs the active screen.");
    f.part("public Game1()", "The constructor: the window", "The window size comes from `GameSettings` (calculated from the map). `Content` is the folder the pictures and sounds are loaded from.");
    f.part("protected override void LoadContent()", "LoadContent: everything loaded once",
      "(1) Every texture, the font and every sound, into `GameSettings`, so every class can use them. (2) The top 10 from highscores.txt. (3) The first screen: `ChangeScreen(new StartScreen())`.");
    f.part("protected override void Update(GameTime gameTime)", "Update: the active screen", "ESC closes the game. `UserInput.Update()` reads the keyboard once per frame, then only the active screen updates. `ActiveScreen` is a `Screen`, but holds a StartScreen, PlayScreen or GameOverScreen: polymorphism.");
    f.part("protected override void Draw(GameTime gameTime)", "Draw", "Clear the screen black, open a SpriteBatch (`PointClamp` keeps pixel art sharp), let the active screen draw, close the batch.");
    return f.done();
  }

  /* ------------------------------------------------------------ everything */
  function validate(p) {
    const problems = [];
    if (!player(p)) problems.push("There is no player object.");
    const pl = player(p);
    if (pl && !spawnChars(p, pl.name).length) problems.push(`No map letter places the ${pl.name}.`);
    const levels = levelsOf(p);
    levels.forEach((l, i) => {
      const where = levels.length > 1 ? `${l.name}: ` : "";
      if (pl && spawnChars(p, pl.name).length && !l.rows.some(r => spawnChars(p, pl.name).some(ch => r.includes(ch)))) problems.push(`${where}the map has no ${spawnChars(p, pl.name).join("/")} for the ${pl.name}.`);
      if (l.rows.length !== levels[0].rows.length || l.rows.some(r => r.length !== levels[0].rows[0].length)) { if (i) problems.push(`${where}the map must be as big as level 1 (${levels[0].rows[0].length} × ${levels[0].rows.length}).`); }
      l.rows.forEach((r, y) => [...r].forEach(ch => { if (!p.map.legend[ch]) problems.push(`${where}map row ${y + 1} uses "${ch}", which is not in the legend.`); }));
      if (enemies(p).length && !l.rows.some(r => r.includes("-"))) problems.push(`${where}enemies need a door (-) to leave the house.`);
    });
    if (levels.some(l => !l.name.trim())) problems.push("Every level needs a name.");
    const names = p.objects.map(o => o.name);
    if (new Set(names).size !== names.length) problems.push("Two objects have the same name.");
    p.objects.forEach(o => { if (!/^[A-Z][A-Za-z0-9]*$/.test(o.name)) problems.push(`"${o.name}" is not a good class name: start with a capital, letters and digits only.`); });
    const RESERVED = ["GameObject", "Game1", "Screen", "Level", ...levelsOf(p).map((l, i) => "Level" + (i + 1)), "PlayScreen", "StartScreen", "GameOverScreen", "Maze", "MazeRenderer", "Grid", "SpriteSheet", "SpriteSheetAnimation", "UserInput", "GameSettings", "HighscoreList", "HighscoreEntry", "CellType", "Program", p.enemyBase.name];
    p.objects.forEach(o => { if (RESERVED.includes(o.name)) problems.push(`"${o.name}" is already a class of the project. Pick another name.`); });
    const widths = new Set(p.map.rows.map(r => r.length));
    if (widths.size > 1) problems.push("Not every map row has the same length (the short ones get walls added).");
    const evNames = p.events.map(eventMethodName);
    if (new Set(evNames).size !== evNames.length) problems.push("Two events have the same name (their C# methods would have the same name).");
    p.events.forEach(e => { if (e.trigger.type === "message" && !e.trigger.message) problems.push(`Event "${e.name}": give the message a name.`); });
    return [...new Set(problems)];
  }

  function generate(project) {
    const p = JSON.parse(JSON.stringify(project));
    p.objects.forEach(o => o.name = safeName(o.name));
    upgradeProject(p);
    nameConstants(p);
    const consts = makeConstants(p);
    p._consts = consts;
    const play = genPlayScreen(p);
    const files = [genSettings(p, consts), genMazeSettings(p), ...genLevels(p), genMaze(p), genGame1(p), genStartScreen(p), play, genHud()];
    if (p.events.some(isWaiting)) files.push(genScript());
    const clsProblems = [], blockLines = Object.assign({}, play.blockLines);
    const withCls = (file, cls, o) => {
      clsProblems.push(...applyClass(p, file, cls, o));
      const k = clsOf(p, cls), owners = [k.ctor, k.update, ...k.members.flatMap(m => [m.body, m.get, m.set])].concat(o ? [o.brain, o.move] : []).filter(Boolean);
      owners.forEach(ow => { const m = {}; eachNode(ow.script, n => { if (file.blockMap[n.id]) m[n.id] = file.blockMap[n.id]; }); if (file.blockMap[ow.id]) m[ow.id] = file.blockMap[ow.id]; blockLines[ow.id] = m; });
      k.members.forEach(m => { if (file.blockMap[m.id]) blockLines[m.id] = { [m.id]: file.blockMap[m.id] }; });
      return file;
    };
    p.objects.forEach(o => {
      if (o.kind === "player") files.push(withCls(genPlayer(p, o), o.name, o));
      if (o.kind === "pickup") files.push(withCls(genPickup(p, o), o.name, o));
      if (o.kind === "enemy") files.push(withCls(genEnemy(p, o), o.name, o));
    });
    if (enemies(p).length) files.push(withCls(genEnemyBase(p), p.enemyBase.name, null));
    return { files, problems: [...new Set(validate(p).concat(play.problems, clsProblems))], constants: consts, blockLines };
  }

  const api = { TYPES, levelsOf, clsOf, parentOf, findMember, memberCs, emptyCls, DEFAULT_PROJECT, generate, validate, describeEvent, blockText, hatText, BEHAVIOUR, upgradeProject, upgradeEvent, eachNode, newId, isWaiting, eventMethodName, STMT_KINDS };
  if (typeof module !== "undefined") module.exports = api; else root.GEN = api;
})(this);
