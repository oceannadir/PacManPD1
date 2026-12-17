/* =====================================================================
   the mirror: your game, running right here in the browser.
   It reads the same project as build (map, objects, events = blocks)
   and plays it the way the generated C# does, so every change in build
   shows up at once, without compiling. The blocks that run light up.
   (Your own C# blocks only run in the real game.)
   ===================================================================== */
const MR = {
  g: null, raf: 0, last: 0, paused: false, speed: 1, muted: null, stepOnce: false,
  keys: { down: new Set(), pressed: new Set(), released: new Set() },
  flash: {}, fired: {}, log: [], imgs: {}, sounds: {}, canvas: null, host: null, sel: null, csWarned: false, version: 0
};
const CELL = 32;
const DIRS = [[1, 0], [-1, 0], [0, -1], [0, 1]];
const DIRKEYS = ["Right", "Left", "Up", "Down"];

/* ------------------------------------------------------------ assets */
function mrImage(file) {
  if (!MR.imgs[file]) { const i = new Image(); i.src = "/content/" + file + ".png"; MR.imgs[file] = i; }
  return MR.imgs[file];
}
function mrSound(name) {
  if (MR.muted || !MR.g) return;
  const s = MR.g.p.sounds.find(x => x.name === name); if (!s) return;
  try { const a = new Audio("/content/" + s.file + ".wav"); a.volume = .5; a.play().catch(() => {}); } catch (e) {}
}
function mrLog(text) { MR.log.unshift({ t: MR.g ? MR.g.time : 0, text }); MR.log.length = Math.min(MR.log.length, 40); }

/* ------------------------------------------------------------ build the game from the project (= PlayScreen.Initialize) */
function mrBuild(project) {
  const p = GEN.upgradeProject(JSON.parse(JSON.stringify(project)));
  const g = { statics: {}, p, objs: [], score: 0, time: 0, vars: {}, scripts: [], over: null, touching: {}, wasTrue: {}, spawnQueue: [], frame: 0, levelIndex: 0 };
  p.variables.forEach(v => g.vars[v.name] = mrInitial(v.type, v.start));
  MR.fired = {}; MR.flash = {}; MR.log = []; MR.csWarned = false;
  MR.g = g;
  mrLoadLevel(g, 0);
  if (p.startSound) mrSound(p.startSound);
  p.events.filter(e => e.trigger.type === "start").forEach(e => mrStartEvent(e, {}));
  return g;
}

/* ------------------------------------------------------------ one level (= PlayScreen.LoadLevel): score, time and variables stay */
function mrLoadLevel(g, index) {
  const p = g.p, level = GEN.levelsOf(p)[index];
  g.levelIndex = index;
  const rows = level.rows, H = rows.length, W = Math.max(...rows.map(r => r.length));
  const cells = [], spawns = {};
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ch = rows[y][x] ?? "#", l = p.map.legend[ch] || { ground: "wall" };
    cells.push(l.ground);
    if (l.spawn) (spawns[l.spawn] = spawns[l.spawn] || []).push([x, y]);
  }
  Object.assign(g, { W, H, cells, objs: [], touching: {}, spawnQueue: [] });
  let door = null;
  for (let i = 0; i < cells.length; i++) if (cells[i] === "door") door = [i % W, Math.floor(i / W)];
  g.door = door || [0, 0];
  const pl = p.objects.find(o => o.kind === "player");
  const make = (o, cell, factor) => {
    const scale = Number(o.scale) || 1;
    const ob = { o, name: o.name, kind: o.kind, x: cell[0] * CELL, y: cell[1] * CELL, w: CELL * scale, h: CELL * scale, active: true,
      start: cell.slice(), cur: cell.slice(), target: cell.slice(), dir: [0, 0], wanted: [0, 0], speed: (Number(o.speed) || 0) * factor,
      first: Number(o.sprite) || 0, anim: 0, animCount: 0, scared: 0, release: Number(o.releaseDelay) || 0, inHouse: true, uid: Math.random() };
    if (o.kind === "enemy") ob.first = Number(o.sprite);
    mrInitObject(g, ob);
    return ob;
  };
  if (pl) g.player = make(pl, spawns[pl.name] ? spawns[pl.name][0] : [1, 1], level.playerSpeed / 100);
  p.objects.filter(o => o.kind === "pickup").forEach(o => (spawns[o.name] || []).forEach(c => g.objs.push(make(o, c, 1))));
  p.objects.filter(o => o.kind === "enemy").forEach(o => (spawns[o.name] || []).forEach(c => g.objs.push(make(o, c, level.ghostSpeed / 100))));
  if (GEN.levelsOf(p).length > 1) { g.hud = { text: level.name.toUpperCase(), left: 2 }; mrLog("Level " + (index + 1) + ": " + level.name); }
}
function mrNextLevel(g) {
  if (g.levelIndex + 1 >= GEN.levelsOf(g.p).length) { mrEnd(g, true); return; }
  mrLoadLevel(g, g.levelIndex + 1);
}

/* ------------------------------------------------------------ your own C# in the classes (fields, properties, methods) */
const mrInitial = (type, v) => type === "bool" ? String(v) === "true" : type === "string" ? String(v ?? "") : Number(v) || 0;
const mrParent = (g, name) => g.p.objects.find(o => o.name === name)?.kind === "enemy" ? g.p.enemyBase.name : null;
const mrClsOf = (g, name) => name === g.p.enemyBase.name ? g.p.enemyBase.cls : g.p.objects.find(o => o.name === name)?.cls;
function mrFind(g, cls, name, kind) {
  for (let c = cls; c; c = mrParent(g, c)) {
    const k = mrClsOf(g, c), m = k && k.members.find(x => x.name === name && (kind === "method" ? x.kind === "method" : x.kind !== "method"));
    if (m) return { m, owner: c };
  }
  return null;
}
function mrInitObject(g, ob) {
  const chain = []; for (let c = ob.name; c; c = mrParent(g, c)) chain.unshift(c);
  ob.f = {};
  chain.forEach(c => {
    const k = mrClsOf(g, c); if (!k) return;
    k.members.forEach(m => {
      if (m.kind === "method") return;
      const key = m.kind === "property" && m.custom ? "b:" + m.name : m.name;
      if (m.isStatic) { g.statics[c] = g.statics[c] || {}; if (!(key in g.statics[c])) g.statics[c][key] = mrInitial(m.type, m.value); }
      else ob.f[key] = mrInitial(m.type, m.value);
    });
  });
  // the constructor: the parent's first, then the child's
  chain.forEach(c => { const k = mrClsOf(g, c); if (k && k.ctor && k.ctor.script.length) mrSync(g, k.ctor.script, { self: ob, cls: c, loops: {} }); });
}
const mrStore = (g, ob, owner, m) => m.isStatic ? (g.statics[owner] = g.statics[owner] || {}) : ob.f;
function mrGet(g, ob, name, ctx) {
  if (!ob) return 0;
  const f = mrFind(g, ob.name === "*base" ? ctx.cls : ob.name, name); if (!f) return 0;
  if (f.m.kind === "property" && f.m.custom && f.m.get && f.m.get.script.length) { const r = mrSync(g, f.m.get.script, { self: ob, cls: f.owner, loops: {}, backing: "b:" + name }); return r && r.sig === "return" ? r.v : 0; }
  const key = f.m.kind === "property" && f.m.custom ? "b:" + name : name;
  return mrStore(g, ob, f.owner, f.m)[key];
}
function mrSetM(g, ob, name, v) {
  if (!ob) return;
  const f = mrFind(g, ob.name, name); if (!f) return;
  if (f.m.kind === "property" && f.m.custom && f.m.set && f.m.set.script.length) { mrSync(g, f.m.set.script, { self: ob, cls: f.owner, loops: {}, value: v, backing: "b:" + name }); return; }
  const key = f.m.kind === "property" && f.m.custom ? "b:" + name : name;
  mrStore(g, ob, f.owner, f.m)[key] = v;
}
function mrCall(g, ob, method, args, fromBase, ctx) {
  if (!ob) return 0;
  const start = fromBase ? mrParent(g, ctx.cls) : ob.name;
  const f = mrFind(g, start, method, "method"); if (!f) return 0;
  const vars = {}; (f.m.params || []).forEach((pa, i) => vars[pa.name] = args[i]);
  const r = mrSync(g, f.m.body.script, { self: ob, cls: f.owner, loops: {}, scope: { vars, up: null } });
  return r && r.sig === "return" ? r.v : undefined;
}
// run blocks that never wait, right now
function mrSync(g, list, ctx) { const it = mrRun(g, list, ctx); let r = it.next(), n = 0; while (!r.done && n++ < 20000) r = it.next(); return r.value; }
function mrLocal(ctx, name) { for (let s = ctx.scope; s; s = s.up) if (name in s.vars) return s; return null; }
const mrSame = (a, b) => Array.isArray(a) && Array.isArray(b) ? a[0] === b[0] && a[1] === b[1] : a === b;
const mrCellOf = ob => { const hb = mrHitBox(ob); return [Math.floor((hb.x + hb.w / 2) / CELL), Math.floor((hb.y + hb.h / 2) / CELL)]; };

/* ------------------------------------------------------------ the maze */
const mrCell = (g, x, y) => x < 0 || y < 0 || x >= g.W || y >= g.H ? "wall" : g.cells[y * g.W + x];
const mrWalkable = (g, c) => mrCell(g, c[0], c[1]) === "path";
function mrDoorExit(g) {
  for (const d of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { const c = [g.door[0] + d[0], g.door[1] + d[1]]; if (mrWalkable(g, c)) return c; }
  return g.door;
}

/* ------------------------------------------------------------ objects (= Player.cs, Ghost.cs) */
function mrAnimate(ob, first, last, stopped) {
  if (ob.animFirst !== first) { ob.animFirst = first; ob.anim = first; ob.animCount = 0; }
  if (stopped) return;
  if (++ob.animCount >= 8) { ob.animCount = 0; ob.anim = ob.anim >= last ? first : ob.anim + 1; }
}
function mrStep(ob, dt, onArrive) {
  // the rest of the step after reaching a cell goes on to the next cell (no small stop at every cell)
  let step = ob.speed * dt;
  while (step > 0) {
    const tx = ob.target[0] * CELL, ty = ob.target[1] * CELL;
    const dx = tx - ob.x, dy = ty - ob.y, len = Math.hypot(dx, dy);
    if (len > step) { ob.x += dx / len * step; ob.y += dy / len * step; return; }
    ob.x = tx; ob.y = ty; step -= len; ob.cur = ob.target.slice(); onArrive();
    if (ob.target[0] === ob.cur[0] && ob.target[1] === ob.cur[1]) return;
  }
}
function mrUpdatePlayer(g, ob, dt) {
  DIRKEYS.forEach((k, i) => { if (MR.keys.pressed.has(k)) { ob.wanted = DIRS[i]; ob.animDir = i; } });
  const mode = ob.o.movement || "grid";
  if (mode !== "grid") {
    const first = ob.first + 2 * (ob.animDir || 0);
    if (mode === "free") {
      let vx = 0, vy = 0; DIRKEYS.forEach((k, i) => { if (MR.keys.down.has(k)) { vx += DIRS[i][0]; vy += DIRS[i][1]; } });
      const len = Math.hypot(vx, vy);
      if (len) {
        const step = ob.speed * dt, nx = ob.x + vx / len * step, ny = ob.y + vy / len * step;
        const can = (x, y) => [[x, y], [x + CELL - 1, y], [x, y + CELL - 1], [x + CELL - 1, y + CELL - 1]].every(([a, b]) => mrWalkable(g, [Math.floor(a / CELL), Math.floor(b / CELL)]));
        if (can(nx, ob.y)) ob.x = nx;
        if (can(ob.x, ny)) ob.y = ny;
        ob.cur = mrCellOf(ob); ob.dir = [Math.sign(vx), Math.sign(vy)];
      }
      mrAnimate(ob, first, first + 1, !len);
    } else {
      mrAnimate(ob, first, first + 1, false);
      if (ob.o.move && ob.o.move.script.length) mrSync(g, ob.o.move.script, { self: ob, cls: ob.name, loops: {}, dt });
    }
    return;
  }
  const first = ob.first + 2 * (ob.animDir || 0);
  mrAnimate(ob, first, first + 1, ob.target[0] === ob.cur[0] && ob.target[1] === ob.cur[1]);
  mrStep(ob, dt, () => {
    if (mrWalkable(g, [ob.cur[0] + ob.wanted[0], ob.cur[1] + ob.wanted[1]])) ob.dir = ob.wanted;
    if (mrWalkable(g, [ob.cur[0] + ob.dir[0], ob.cur[1] + ob.dir[1]])) ob.target = [ob.cur[0] + ob.dir[0], ob.cur[1] + ob.dir[1]];
  });
}
function mrGhostFirst(g, ob) {
  if (ob.scared > 0) return Number(g.p.enemyBase.scaredSprite);
  const i = DIRS.findIndex(d => d[0] === ob.dir[0] && d[1] === ob.dir[1]);
  return ob.first + 2 * Math.max(0, i);
}
function mrUpdateGhost(g, ob, dt) {
  if (ob.scared > 0) ob.scared -= dt;
  const first = mrGhostFirst(g, ob);
  mrAnimate(ob, first, first + 1, false);
  if (ob.release > 0) { ob.release -= dt; return; }
  if (ob.o.movement === "blocks") { if (ob.o.move && ob.o.move.script.length) mrSync(g, ob.o.move.script, { self: ob, cls: ob.name, loops: {}, dt }); return; }
  mrStep(ob, dt, () => {
    if (mrCell(g, ob.cur[0], ob.cur[1]) === "path") ob.inHouse = false;
    ob.dir = mrPickDirection(g, ob);
    ob.target = [ob.cur[0] + ob.dir[0], ob.cur[1] + ob.dir[1]];
  });
}
function mrPickDirection(g, ob) {
  const back = [-ob.dir[0], -ob.dir[1]];
  const canWalk = c => { const t = mrCell(g, c[0], c[1]); return t === "path" || ob.inHouse && (t === "house" || t === "door"); };
  const options = DIRS.filter(d => !(d[0] === back[0] && d[1] === back[1]) && canWalk([ob.cur[0] + d[0], ob.cur[1] + d[1]]));
  if (!options.length) return back;
  const dist = (d, c) => (ob.cur[0] + d[0] - c[0]) ** 2 + (ob.cur[1] + d[1] - c[1]) ** 2;
  const towards = c => options.reduce((b, d) => dist(d, c) < dist(b, c) ? d : b, options[0]);
  const away = c => options.reduce((b, d) => dist(d, c) > dist(b, c) ? d : b, options[0]);
  const pc = g.player ? g.player.cur : [0, 0];
  if (ob.inHouse) return towards(mrDoorExit(g));
  if (ob.scared > 0) return away(pc);
  const b = ob.o.behaviour;
  if (b === "blocks" && ob.o.brain) {
    const r = mrSync(g, ob.o.brain.script, { self: ob, cls: ob.name, loops: {}, options });
    if (r && r.sig === "return" && Array.isArray(r.v) && options.some(o => mrSame(o, r.v))) return r.v;
    return options[0];
  }
  if (b === "chase") return towards(pc);
  if (b === "ambush") { const pd = g.player ? g.player.dir : [0, 0], n = Number(ob.o.aheadCells) || 4; return towards([pc[0] + pd[0] * n, pc[1] + pd[1] * n]); }
  if (b === "flee") return away(pc);
  return options[Math.floor(Math.random() * options.length)];
}
function mrHitBox(ob) {
  if (ob.kind === "enemy") return { x: ob.x + CELL / 4, y: ob.y + CELL / 4, w: CELL / 2, h: CELL / 2 };
  if (ob.o.hitbox === "center") return { x: ob.x + CELL / 4, y: ob.y + CELL / 4, w: CELL / 2, h: CELL / 2 };
  return { x: ob.x, y: ob.y, w: CELL, h: CELL };
}
function mrColliding(a, b) {
  if (!a || !b || !a.active || !b.active || a === b) return false;
  const A = mrHitBox(a), B = mrHitBox(b);
  return A.x < B.x + B.w && B.x < A.x + A.w && A.y < B.y + B.h && B.y < A.y + A.h;
}
function mrResetObj(ob) {
  ob.cur = ob.start.slice(); ob.target = ob.start.slice(); ob.dir = [0, 0]; ob.wanted = [0, 0];
  ob.x = ob.start[0] * CELL; ob.y = ob.start[1] * CELL;
  if (ob.kind === "enemy") { ob.inHouse = true; ob.release = Number(ob.o.releaseDelay) || 0; ob.scared = 0; }
}

/* ------------------------------------------------------------ the blocks (= the C# that build writes) */
const isEnemyName = (g, n) => n === "*enemy" || g.p.objects.find(o => o.name === n)?.kind === "enemy";
function mrListOf(g, name) {
  if (name === "*enemy") return g.objs.filter(o => o.kind === "enemy");
  if (g.player && name === g.player.name) return [g.player];
  return g.objs.filter(o => o.name === name);
}
function mrTarget(g, t, ctx) {
  if (ctx.cls && (t === "self" || t === "base")) return ctx.self;
  if (t === "other") return ctx.other;
  if (t === "self") return ctx.self || g.player;
  if (t === "player") return g.player;
  if (t && t.startsWith("loop:")) return ctx.loops && ctx.loops[t.slice(5)];
  return null;
}
function mrVal(g, n, ctx) {
  if (!n) return 0;
  switch (n.k) {
    case "num": return Number(n.v) || 0;
    case "var": {
      const v = String(n.var);
      if (v.startsWith("m:")) return mrGet(g, mrTarget(g, n.target || "self", ctx), v.slice(2), ctx);
      if (v.startsWith("local:")) { const s = mrLocal(ctx, v.slice(6)); return s ? s.vars[v.slice(6)] : 0; }
      if (v === "value") return ctx.value;
      if (v.startsWith("b:")) return ctx.self ? ctx.self.f["b:" + v.slice(2)] : 0;
    }
      if (n.var === "score") return g.score;
      if (n.var === "time") return g.time;
      if (n.var === "highscore") return store.get("mrBest", 0);
      if (n.var === "levelNumber") return g.levelIndex + 1;
      if (String(n.var).startsWith("set:")) { const k = (S.gen && S.gen.constants || []).find(c => c.name === n.var.slice(4)); return k ? parseFloat(k.value) : 0; }
      return g.vars[n.var] || 0;
    case "math": {
      const a = mrVal(g, n.a, ctx), b = mrVal(g, n.b, ctx);
      switch (n.op) {
        case "-": return a - b; case "*": return a * b;
        case "/": return b === 0 ? 0 : Number.isInteger(a) && Number.isInteger(b) ? Math.trunc(a / b) : a / b;
        case "%": return b === 0 ? 0 : a % b;
      }
      return a + b;
    }
    case "random": { const a = Math.round(mrVal(g, n.a, ctx)), b = Math.round(mrVal(g, n.b, ctx)); return a + Math.floor(Math.random() * (b - a + 1)); }
    case "count": return mrListOf(g, n.object).filter(o => o.active || true).length;
    case "prop": {
      const t = mrTarget(g, n.target, ctx); if (!t) return 0;
      const hb = mrHitBox(t);
      if (n.prop === "cellX") return Math.floor((hb.x + hb.w / 2) / CELL);
      if (n.prop === "cellY") return Math.floor((hb.y + hb.h / 2) / CELL);
      if (n.prop === "speed") return t.speed;
      return t.w / CELL;
    }
    case "distance": { const a = mrTarget(g, n.a, ctx), b = mrTarget(g, n.b, ctx); return a && b ? Math.hypot(a.x - b.x, a.y - b.y) / CELL : 0; }
    case "csNum": mrCsOnly(); return 0;
    case "fn": { const a = mrVal(g, n.a, ctx), b = mrVal(g, n.b, ctx); const F = n.fn || "Abs"; return F === "Max" ? Math.max(a, b) : F === "Min" ? Math.min(a, b) : F === "Pow" ? Math.pow(a, b) : F === "Abs" ? Math.abs(a) : F === "Sqrt" ? Math.sqrt(a) : F === "Round" ? Math.round(a) : F === "Floor" ? Math.floor(a) : F === "Ceiling" ? Math.ceil(a) : a; }
    case "cast": { const a = mrVal(g, n.a, ctx); return n.to === "float" ? a : Math.trunc(a); }
    case "tern": return mrCond(g, n.cond, ctx) ? mrVal(g, n.a, ctx) : mrVal(g, n.b, ctx);
    case "str": return String(n.v || "");
    case "join": return String(mrVal(g, n.a, ctx)) + String(mrVal(g, n.b, ctx));
    case "callv": { const t = mrTarget(g, n.target || "self", ctx); const f = t && mrFind(g, n.target === "base" ? mrParent(g, ctx.cls) : t.name, n.method, "method"); const args = ((f && f.m.params) || []).map((pa, i) => pa.type === "bool" ? mrCond(g, n["a" + i], ctx) : mrVal(g, n["a" + i], ctx)); return mrCall(g, t, n.method, args, n.target === "base", ctx) ?? 0; }
    case "dt": return ctx.dt || 0;
    case "cellOf": { const t = mrTarget(g, n.target || "self", ctx); return t ? (t === g.player ? t.cur.slice() : mrCellOf(t)) : [0, 0]; }
    case "cellAhead": { const t = mrTarget(g, n.target || "player", ctx), k = mrVal(g, n.n, ctx); return t ? [t.cur[0] + t.dir[0] * k, t.cur[1] + t.dir[1] * k] : [0, 0]; }
    case "cellXY": return [Math.trunc(mrVal(g, n.a, ctx)), Math.trunc(mrVal(g, n.b, ctx))];
    case "cellPlus": { const a = mrVal(g, n.a, ctx), b = mrVal(g, n.b, ctx); return [a[0] + b[0], a[1] + b[1]]; }
    case "dirConst": return { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1], none: [0, 0] }[n.dir || "right"];
    case "dirTowards": case "dirAway": {
      const c = mrVal(g, n.cell, ctx), self = ctx.self, opts = ctx.options || [];
      if (!opts.length || !self) return [0, 0];
      const d = o => (self.cur[0] + o[0] - c[0]) ** 2 + (self.cur[1] + o[1] - c[1]) ** 2;
      return opts.reduce((b, o) => n.k === "dirTowards" ? (d(o) < d(b) ? o : b) : (d(o) > d(b) ? o : b), opts[0]);
    }
    case "dirRandom": { const o = ctx.options || []; return o.length ? o[Math.floor(Math.random() * o.length)] : [0, 0]; }
    case "dirOf": { const t = mrTarget(g, n.target || "player", ctx); return t ? t.dir.slice() : [0, 0]; }
    case "optCount": return (ctx.options || []).length;
  }
  return 0;
}
function mrCond(g, n, ctx) {
  if (!n) return true;
  switch (n.k) {
    case "cmp": {
      const a = mrVal(g, n.a, ctx), b = mrVal(g, n.b, ctx);
      if (Array.isArray(a) || typeof a === "string") return n.op === "!=" ? !mrSame(a, b) : mrSame(a, b);
      switch (n.op) { case "<": return a < b; case ">": return a > b; case "<=": return a <= b; case ">=": return a >= b; case "!=": return a !== b; }
      return a === b;
    }
    case "and": return mrCond(g, n.a, ctx) && mrCond(g, n.b, ctx);
    case "or": return mrCond(g, n.a, ctx) || mrCond(g, n.b, ctx);
    case "not": return !mrCond(g, n.a, ctx);
    case "keyDown": return MR.keys.down.has(n.key);
    case "keyPressed": return MR.keys.pressed.has(n.key);
    case "touching": { const t = mrTarget(g, n.target, ctx); return !!t && mrListOf(g, n.object).some(o => mrColliding(t, o)); }
    case "scared": { const t = mrTarget(g, n.target, ctx); return !!t && t.scared > 0; }
    case "noneLeft": return mrListOf(g, n.object).length === 0;
    case "chance": return Math.random() * 100 < mrVal(g, n.percent, ctx);
    case "csBool": mrCsOnly(); return false;
    case "boolv": return !!mrVal(g, { k: "var", var: n.var, target: n.target }, ctx);
    case "callb": return !!mrVal(g, Object.assign({}, n, { k: "callv" }), ctx);
    case "isType": { const t = mrTarget(g, n.target, ctx); return !!t && (t.name === n.type || (n.type === g.p.enemyBase.name && t.kind === "enemy")); }
    case "walkable": { const c = mrVal(g, n.cell, ctx); return Array.isArray(c) && mrWalkable(g, c); }
    case "canGo": { const d = mrVal(g, n.dir, ctx); return (ctx.options || []).some(o => mrSame(o, d)); }
    case "true": return true;
  }
  return true;
}
function mrCsOnly() { if (!MR.csWarned) { MR.csWarned = true; mrLog("A “my own C#” block runs only in the real game (Play the real game)."); } }
const mrEach = (g, n, ctx, fn) => {
  if (n.target && n.target.startsWith("all:")) { mrListOf(g, n.target.slice(4)).forEach(fn); return; }
  const t = mrTarget(g, n.target, ctx); if (t) fn(t);
};
// a block list as a generator: `yield seconds` is a wait, exactly like `yield return` in the C#
function* mrRun(g, list, ctx) {
  ctx = Object.assign({}, ctx, { scope: { vars: {}, up: ctx.scope || null } });
  for (const n of list || []) {
    if (!n || g.over) return;
    MR.flash[n.id] = performance.now();
    switch (n.k) {
      case "change": case "set":
        if (/^(m:|local:|b:)/.test(String(n.var)) || ["bool", "string", "float"].includes((g.p.variables.find(v => v.name === n.var) || {}).type)) {
          const V = String(n.var);
          const cur = () => V.startsWith("m:") ? null : V.startsWith("local:") ? (mrLocal(ctx, V.slice(6)) || { vars: {} }).vars[V.slice(6)] : V.startsWith("b:") ? ctx.self && ctx.self.f["b:" + V.slice(2)] : g.vars[V];
          const calc = old => {
            if (n.bval !== undefined && n.k === "set" && !n.value) return mrCond(g, n.bval, ctx);
            const v = mrVal(g, n.value, ctx);
            return n.k === "set" ? v : (typeof old === "string" ? old + v : (Number(old) || 0) + v);
          };
          const put = (ob) => { const nm = V.slice(2); mrSetM(g, ob, nm, calc(mrGet(g, ob, nm, ctx))); };
          if (V.startsWith("m:")) { if (n.target && n.target.startsWith("all:")) mrListOf(g, n.target.slice(4)).forEach(put); else put(mrTarget(g, n.target || "self", ctx)); }
          else if (V.startsWith("local:")) { const s = mrLocal(ctx, V.slice(6)); if (s) s.vars[V.slice(6)] = calc(cur()); }
          else if (V.startsWith("b:")) { if (ctx.self) ctx.self.f["b:" + V.slice(2)] = calc(cur()); }
          else g.vars[V] = calc(cur());
          break;
        }
        if (String(n.var).startsWith("prop:") || n.var === "time") {
          const v = mrVal(g, n.value, ctx), set = n.k === "set";
          if (n.var === "time") g.time = set ? v : g.time + v;
          else mrEach(g, n, ctx, o => {
            if (n.var === "prop:speed") { if (o.kind !== "pickup") o.speed = set ? v : o.speed + v; }
            else { const w = set ? v * CELL : o.w + v * CELL, hh = set ? v * CELL : o.h + v * CELL; o.w = Math.max(0, w); o.h = Math.max(0, hh); }
          });
          break;
        }
        if (n.k === "set") { if (n.var === "score") g.score = Math.trunc(mrVal(g, n.value, ctx)); else if (!String(n.var).startsWith("set:") && n.var !== "highscore") g.vars[n.var] = Math.trunc(mrVal(g, n.value, ctx)); break; }
        if (n.var === "score") g.score += Math.trunc(mrVal(g, n.value, ctx)); else if (n.var !== "time") g.vars[n.var] = (g.vars[n.var] || 0) + Math.trunc(mrVal(g, n.value, ctx)); break;
      case "sound": mrSound(n.sound); break;
      case "remove": mrEach(g, n, ctx, o => { if (o !== g.player) o.active = false; }); break;
      case "gameOver": mrEnd(g, !!n.won); return;
      case "nextLevel": mrNextLevel(g); return "stop";
      case "size": { const f = mrVal(g, n.factor, ctx); mrEach(g, n, ctx, o => { o.w *= f; o.h *= f; }); break; }
      case "speed": { const v = mrVal(g, n.value, ctx); mrEach(g, n, ctx, o => { o.speed = n.op === "set" ? v : o.speed * v; }); break; }
      case "scare": { const s = mrVal(g, n.seconds, ctx); mrEach(g, n, ctx, o => { if (o.kind === "enemy") o.scared = s; }); break; }
      case "reset": mrEach(g, n, ctx, mrResetObj); break;
      case "resetAll": mrResetObj(g.player); g.objs.filter(o => o.kind === "enemy").forEach(mrResetObj); break;
      case "spawn": {
        const o = g.p.objects.find(x => x.name === n.object), at = mrTarget(g, n.at, ctx);
        if (o && o.kind !== "player" && at) {
          const hb = mrHitBox(at), cell = [Math.floor((hb.x + hb.w / 2) / CELL), Math.floor((hb.y + hb.h / 2) / CELL)];
          const scale = Number(o.scale) || 1;
          const nob = { o, name: o.name, kind: o.kind, x: cell[0] * CELL, y: cell[1] * CELL, w: CELL * scale, h: CELL * scale, active: true, start: cell.slice(), cur: cell.slice(), target: cell.slice(), dir: [0, 0], wanted: [0, 0], speed: Number(o.speed) || 0, first: Number(o.sprite) || 0, anim: 0, animCount: 0, scared: 0, release: 0, inHouse: mrCell(g, cell[0], cell[1]) !== "path", uid: Math.random() };
          mrInitObject(g, nob);
          g.spawnQueue.push(nob);
        }
        break;
      }
      case "broadcast": g.p.events.filter(e => e.trigger.type === "message" && e.trigger.message === n.message).forEach(e => mrStartEvent(e, {})); break;
      case "wait": yield mrVal(g, n.seconds, ctx); break;
      case "waitUntil": while (!mrCond(g, n.cond, ctx)) { yield 0; if (g.over) return; } break;
      case "if": {
        const ok = mrCond(g, n.cond, ctx);
        const r = yield* mrRun(g, ok ? n.then : (Array.isArray(n.else) ? n.else : []), ctx);
        if (r) return r;
        break;
      }
      case "repeat": { const times = Math.trunc(mrVal(g, n.times, ctx)); for (let i = 0; i < times; i++) { const r = yield* mrRun(g, n.body, ctx); if (r && r.sig === "break") break; if (r && r.sig !== "continue") return r; if (g.over) return "stop"; } break; }
      case "repeatUntil": while (!mrCond(g, n.cond, ctx)) { const r = yield* mrRun(g, n.body, ctx); if (r && r.sig === "break") break; if (r && r.sig !== "continue") return r; if (g.over) return "stop"; yield 0; } break;
      case "forever": for (;;) { const r = yield* mrRun(g, n.body, ctx); if (r && r.sig === "break") break; if (r && r.sig !== "continue") return r; if (g.over) return "stop"; yield 0; } break;
      case "forEach": {
        const list = mrListOf(g, n.object).slice();
        for (const it of list) {
          const c2 = Object.assign({}, ctx, { loops: Object.assign({}, ctx.loops, { [n.id]: it }) });
          const r = yield* mrRun(g, n.body, c2); if (r && r.sig === "break") break; if (r && r.sig !== "continue") return r; if (g.over) return "stop";
        }
        break;
      }
      case "stop": return "stop";
      case "code": mrCsOnly(); break;
      case "local": ctx.scope.vars[n.name || "x"] = n.type === "bool" ? (n.bval ? mrCond(g, n.bval, ctx) : false) : n.value ? (n.type === "int" ? Math.trunc(mrVal(g, n.value, ctx)) : mrVal(g, n.value, ctx)) : mrInitial(n.type, ""); break;
      case "call": mrVal(g, Object.assign({}, n, { k: "callv" }), ctx); break;
      case "return": return { sig: "return", v: n.bval ? mrCond(g, n.bval, ctx) : n.value ? mrVal(g, n.value, ctx) : undefined };
      case "break": return { sig: "break" };
      case "continue": return { sig: "continue" };
      case "while": { let guard = 0; while (mrCond(g, n.cond, ctx)) { const r = yield* mrRun(g, n.body, ctx); if (r && r.sig === "break") break; if (r && r.sig !== "continue") return r; if (g.over) return "stop"; if (++guard > 5000) { mrLog("A while loop ran 5000 times in one go: in the real game it would freeze."); return "stop"; } if (ctx.co) yield 0; } break; }
      case "doWhile": { let guard = 0; do { const r = yield* mrRun(g, n.body, ctx); if (r && r.sig === "break") break; if (r && r.sig !== "continue") return r; if (++guard > 5000) return "stop"; } while (mrCond(g, n.cond, ctx)); break; }
      case "for": {
        const c2 = Object.assign({}, ctx, { scope: { vars: {}, up: ctx.scope } }), nm = n.name || "i";
        const op = n.op || "<", step = n.step ? mrVal(g, n.step, ctx) : 1;
        const test = () => { const a = c2.scope.vars[nm], b = mrVal(g, n.to, c2); return op === "<" ? a < b : op === "<=" ? a <= b : op === ">" ? a > b : a >= b; };
        let guard = 0;
        for (c2.scope.vars[nm] = Math.trunc(mrVal(g, n.from, ctx)); test(); c2.scope.vars[nm] += step) {
          const r = yield* mrRun(g, n.body, c2); if (r && r.sig === "break") break; if (r && r.sig !== "continue") return r; if (g.over || ++guard > 5000) return "stop";
        }
        break;
      }
      case "switch": {
        const v = mrVal(g, n.value, ctx);
        const hit = (n.cases || []).find(c => typeof v === "string" ? String(c.v) === v : Number(c.v) === v);
        if (hit) MR.flash[hit.id] = performance.now();
        const r = yield* mrRun(g, hit ? hit.body : (Array.isArray(n.def) ? n.def : []), ctx);
        if (r && r.sig !== "break") return r;
        break;
      }
      case "hudMessage": { const t = mrVal(g, n.text, ctx); g.hud = { text: String(t), left: mrVal(g, n.seconds, ctx) }; break; }
      case "goScreen": if (n.screen === "start") { g.over = { won: false, score: g.score, toStart: true }; mrLog("Go to the start screen."); } else mrEnd(g, n.screen === "win"); return "stop";
      case "moveBy": { const t = mrTarget(g, n.target || "self", ctx); if (t) { t.x += mrVal(g, n.dx, ctx) * (ctx.dt || 0); t.y += mrVal(g, n.dy, ctx) * (ctx.dt || 0); t.cur = mrCellOf(t); } break; }
      case "moveTo": { const t = mrTarget(g, n.target || "self", ctx), c = mrVal(g, n.cell, ctx); if (t && Array.isArray(c)) { t.x = c[0] * CELL; t.y = c[1] * CELL; t.cur = c.slice(); t.target = c.slice(); } break; }
    }
  }
}
function mrStartEvent(e, ctx) {
  const g = MR.g; if (!g || g.over) return;
  MR.fired[e.id] = (MR.fired[e.id] || 0) + 1;
  MR.flash["hat:" + e.id] = performance.now();
  const it = mrRun(g, e.script, Object.assign({ loops: {}, co: GEN.isWaiting(e) }, ctx));
  if (GEN.isWaiting(e)) g.scripts.push({ it, wait: 0, e, done: false });
  else { let r = it.next(); let guard = 0; while (!r.done && guard++ < 10000) r = it.next(); }
}
function mrEnd(g, won) {
  if (g.over) return;
  g.over = { won, score: g.score };
  mrLog(won ? "You win! Score " + g.score : "Game over. Score " + g.score);
}

/* ------------------------------------------------------------ one frame (= PlayScreen.Update) */
function mrUpdate(g, dt) {
  if (g.over) return;
  g.frame++;
  if (g.p.settings.debugKey && MR.keys.released.has(g.p.settings.debugKey)) { mrEnd(g, false); return; }
  g.time += dt;
  if (g.hud && g.hud.left > 0) g.hud.left -= dt;
  if (g.player) mrUpdatePlayer(g, g.player, dt);
  g.objs.filter(o => o.kind === "enemy").forEach(o => mrUpdateGhost(g, o, dt));
  // every-frame blocks of the classes (the end of each object's Update): parent first, then child
  [g.player, ...g.objs].forEach(ob => {
    if (!ob) return;
    for (const c of [mrParent(g, ob.name), ob.name]) { const k = c && mrClsOf(g, c); if (k && k.update && k.update.script.length) mrSync(g, k.update.script, { self: ob, cls: c, loops: {}, dt }); }
  });
  for (const e of g.p.events) {
    const t = e.trigger, co = GEN.isWaiting(e);
    if (t.type === "touch") {
      const As = t.a === g.player?.name ? [g.player] : mrListOf(g, t.a), Bs = mrListOf(g, t.b);
      const seen = g.touching[e.id] = g.touching[e.id] || new Set();
      for (const a of As) for (const b of Bs) {
        const hit = mrColliding(a, b);
        if (!co) { if (hit) mrStartEvent(e, { other: b, self: a }); }
        else if (hit && !seen.has(b.uid)) { seen.add(b.uid); mrStartEvent(e, { other: b, self: a }); }
        else if (!hit && !As.some(x => mrColliding(x, b))) seen.delete(b.uid);
        if (g.over) return;
      }
    } else if (t.type === "allGone" || t.type === "when") {
      const now = t.type === "allGone" ? mrListOf(g, t.object).length === 0 : mrCond(g, t.cond, {});
      const was = g.wasTrue[e.id]; g.wasTrue[e.id] = now;
      if (now && !was) mrStartEvent(e, {});
    } else if (t.type === "key") {
      const k = t.key || "Space";
      const hit = t.mode === "released" ? MR.keys.released.has(k) : t.mode === "held" ? MR.keys.down.has(k) : MR.keys.pressed.has(k);
      if (hit) mrStartEvent(e, {});
    } else if (t.type === "always") mrStartEvent(e, {});
    if (g.over) return;
  }
  for (let i = 0; i < g.scripts.length; i++) {
    const s = g.scripts[i];
    if (s.done) continue;
    s.wait -= dt;
    if (s.wait > 0) continue;
    const r = s.it.next();
    if (r.done) s.done = true; else s.wait = Number(r.value) || 0;
    if (g.over) return;
  }
  g.scripts = g.scripts.filter(s => !s.done);
  g.spawnQueue.forEach(o => g.objs.push(o)); g.spawnQueue = [];
  g.objs = g.objs.filter(o => o.active);
}

/* ------------------------------------------------------------ drawing (= PlayScreen.Draw) */
function mrDraw(g, cv) {
  const p = g.p, ctx = cv.getContext("2d");
  const hudW = (Number(p.settings.hudColumns) || 6) * CELL;
  const Wpx = g.W * CELL + hudW, Hpx = g.H * CELL;
  if (cv.width !== Wpx || cv.height !== Hpx) { cv.width = Wpx; cv.height = Hpx; }
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, Wpx, Hpx);
  const walls = mrImage("maze_chase_walls");
  const tile = (i, x, y) => { if (walls.complete && walls.naturalWidth) ctx.drawImage(walls, (i % 8) * 32, Math.floor(i / 8) * 32, 32, 32, x * CELL, y * CELL, CELL, CELL); };
  const solid = (x, y) => x >= 0 && y >= 0 && x < g.W && y < g.H && (mrCell(g, x, y) === "wall" || mrCell(g, x, y) === "door");
  for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) {
    tile(21, x, y);
    const t = mrCell(g, x, y);
    if (t === "wall") tile((solid(x, y - 1) ? 1 : 0) + (solid(x + 1, y) ? 2 : 0) + (solid(x, y + 1) ? 4 : 0) + (solid(x - 1, y) ? 8 : 0), x, y);
    else if (t === "door") tile(mrCell(g, x, y + 1) === "house" || mrCell(g, x, y - 1) === "house" ? 16 : 18, x, y);
  }
  const sprite = (ob, index) => {
    const tex = p.textures.find(t => t.name === (ob.o.texture || "SpriteSheet")) || p.textures[0];
    const img = mrImage(tex.file); if (!img.complete || !img.naturalWidth) return;
    const cols = Number(tex.columns) || 8, rows = Number(tex.rows) || 8, sw = img.naturalWidth / cols, sh = img.naturalHeight / rows;
    const dx = ob.x - (ob.w - CELL) / 2, dy = ob.y - (ob.h - CELL) / 2;
    ctx.drawImage(img, (index % cols) * sw, Math.floor(index / cols) * sh, sw, sh, dx, dy, ob.w, ob.h);
  };
  g.objs.filter(o => o.kind === "pickup").forEach(o => {
    const frames = Number(o.o.frames) || 1;
    sprite(o, o.first + (frames > 1 ? Math.floor(g.time * 8) % frames : 0));
  });
  if (g.player) sprite(g.player, g.player.anim || g.player.first);
  g.objs.filter(o => o.kind === "enemy").forEach(o => sprite(o, o.anim || mrGhostFirst(g, o)));
  if (MR.sel) { const hb = mrHitBox(MR.sel); ctx.strokeStyle = "#ff0"; ctx.lineWidth = 2; ctx.strokeRect(hb.x, hb.y, hb.w, hb.h); }
  // the HUD: every line at its own place and colours, then the message
  ctx.font = "bold 20px 'Courier New', monospace"; ctx.textBaseline = "top";
  const W = g.W;
  p.hud.forEach((h, i) => {
    const hx = (h.x ?? W + 0.5) * CELL, hy = (h.y ?? 1 + 3 * i) * CELL;
    let val = h.value === "score" ? g.score : h.value === "highscore" ? Math.max(g.score, store.get("mrBest", 0)) : h.value === "time" ? new Date(g.time * 1000).toISOString().slice(14, 19) : h.value === "level" ? g.levelIndex + 1 : h.value.startsWith("var:") ? (g.vars[h.value.slice(4)] ?? 0) : h.value.startsWith("pl:") ? mrGet(g, g.player, h.value.slice(3), {}) : "";
    if (typeof val === "number" && !Number.isInteger(val)) val = Math.round(val * 100) / 100;
    ctx.fillStyle = mrColor(h.color || "Yellow"); ctx.fillText(h.label, hx, hy);
    ctx.fillStyle = mrColor(h.valueColor || "White"); ctx.fillText(String(val ?? ""), hx, hy + CELL);
  });
  if (g.hud && g.hud.left > 0) {
    const hm = p.hudMessage || {};
    ctx.font = "bold 22px 'Courier New', monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = mrColor(hm.color || "Yellow"); ctx.fillText(g.hud.text, (hm.x ?? g.W / 2) * CELL, (hm.y ?? 17) * CELL);
    ctx.textAlign = "start"; ctx.textBaseline = "top";
  }
  if (g.over) {
    ctx.fillStyle = "rgba(0,0,0,.72)"; ctx.fillRect(0, 0, Wpx, Hpx);
    ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.font = "bold 44px 'Courier New', monospace";
    ctx.fillText(g.over.won ? "YOU WIN" : "GAME OVER", g.W * CELL / 2, Hpx / 2 - 50);
    ctx.font = "22px 'Courier New', monospace";
    ctx.fillText("score " + g.over.score + "   ·   ENTER = play again", g.W * CELL / 2, Hpx / 2 + 10);
    ctx.textAlign = "start";
  }
  if (MR.paused) { ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fillRect(8, 8, 96, 30); ctx.fillStyle = "#000"; ctx.font = "bold 16px Arial"; ctx.fillText("PAUSED", 18, 15); }
}

const mrColor = c => ({ Yellow: "#ffff00", White: "#ffffff", Red: "#ff3b30", Cyan: "#00ffff", Orange: "#ffa500", Pink: "#ffc0cb", LimeGreen: "#32cd32", Gray: "#808080", Black: "#000000", Blue: "#4c7dff", Magenta: "#ff00ff", Gold: "#ffd700" }[c] || "#fff");
/* ------------------------------------------------------------ the loop, the keyboard */
function mrTick(now) {
  const g = MR.g;
  // nothing to show (another window is open): stop the loop; mountMirror starts it again
  if (!g || !MR.canvas || !MR.canvas.isConnected || document.hidden) { MR.raf = 0; MR.last = 0; return; }
  MR.raf = requestAnimationFrame(mrTick);
  const dt = Math.min(1 / 20, (now - (MR.last || now)) / 1000) * MR.speed; MR.last = now;
  if (!MR.paused || MR.stepOnce) { mrUpdate(g, MR.stepOnce ? 1 / 60 : dt); MR.stepOnce = false; if (g.over && g.score > store.get("mrBest", 0)) store.set("mrBest", g.score); }
  MR.keys.pressed.clear(); MR.keys.released.clear();
  mrDraw(g, MR.canvas);
  mrPanelTick();
}
const KEYMAP = { ArrowRight: "Right", ArrowLeft: "Left", ArrowUp: "Up", ArrowDown: "Down", Space: "Space", Enter: "Enter", Tab: "Tab", ShiftLeft: "LeftShift", Escape: "Escape" };
const keyName = e => KEYMAP[e.code] || (/^Key[A-Z]$/.test(e.code) ? e.code.slice(3) : /^Digit\d$/.test(e.code) ? "D" + e.code.slice(5) : e.code);
function mrKeys(on) {
  const down = e => {
    if (!MR.canvas || document.activeElement !== MR.canvas) return;
    const k = keyName(e); e.preventDefault();
    if (MR.g && MR.g.over && k === "Enter") { mrRestart(); return; }
    if (!MR.keys.down.has(k)) MR.keys.pressed.add(k);
    MR.keys.down.add(k);
  };
  const up = e => { const k = keyName(e); if (MR.keys.down.has(k)) MR.keys.released.add(k); MR.keys.down.delete(k); };
  if (on && !mrKeys.on) { mrKeys.on = true; addEventListener("keydown", down); addEventListener("keyup", up); addEventListener("blur", () => MR.keys.down.clear()); }
}

/* ------------------------------------------------------------ mounting: the play window and the small one in build */
function mrRestart() { if (S.project) { mrBuild(S.project); MR.sel = null; } }
// called by build after every change: the game starts again with the new version
function mirrorReload() { MR.version++; if (MR.canvas && document.body.contains(MR.canvas)) mrRestart(); }

function mountMirror(host, compact) {
  if (!S.project) { host.innerHTML = `<p class="muted">Loading the project…</p>`; return; }
  MR.host = host;
  if (MR.muted === null) MR.muted = store.get("mrMuted", false);
  host.innerHTML = `<div class="mr ${compact ? "compact" : ""}">
    <div class="mr-bar"><button class="btn small" id="mrRestart" title="Restart (R)">↻ restart</button><button class="btn small" id="mrPause">${MR.paused ? "▶ resume" : "❚❚ pause"}</button><button class="btn small" id="mrStep" title="one frame">+1 frame</button>
      <select class="btn small" id="mrSpeed">${[0.25, 0.5, 1, 2].map(s => `<option value="${s}" ${MR.speed === s ? "selected" : ""}>${s}×</option>`).join("")}</select>
      <button class="btn small" id="mrMute">${MR.muted ? "sound off" : "sound on"}</button></div>
    <canvas id="mrCanvas" tabindex="0" aria-label="The game. Click it, then use the arrow keys."></canvas>
    <p class="mr-hint">Click the game, then play with the arrow keys. It restarts by itself when you change something in build.</p></div>`;
  MR.canvas = $("#mrCanvas", host);
  if (!MR.g) mrBuild(S.project);
  mrKeys(true);
  MR.canvas.onclick = ev => {
    MR.canvas.focus();
    const r = MR.canvas.getBoundingClientRect(), x = (ev.clientX - r.left) * MR.canvas.width / r.width, y = (ev.clientY - r.top) * MR.canvas.height / r.height;
    const all = [MR.g.player, ...MR.g.objs].filter(Boolean);
    MR.sel = all.find(o => { const hb = { x: o.x, y: o.y, w: CELL, h: CELL }; return x >= hb.x && x <= hb.x + hb.w && y >= hb.y && y <= hb.y + hb.h; }) || null;
  };
  $("#mrRestart", host).onclick = () => { mrRestart(); MR.canvas.focus(); };
  $("#mrPause", host).onclick = e => { MR.paused = !MR.paused; e.target.textContent = MR.paused ? "▶ resume" : "❚❚ pause"; MR.canvas.focus(); };
  $("#mrStep", host).onclick = () => { MR.paused = true; MR.stepOnce = true; $("#mrPause", host).textContent = "▶ resume"; };
  $("#mrSpeed", host).onchange = e => { MR.speed = Number(e.target.value); MR.canvas.focus(); };
  $("#mrMute", host).onclick = e => { MR.muted = !MR.muted; store.set("mrMuted", MR.muted); e.target.textContent = MR.muted ? "sound off" : "sound on"; };
  if (!MR.raf) MR.raf = requestAnimationFrame(mrTick);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !MR.raf && MR.canvas && MR.canvas.isConnected) MR.raf = requestAnimationFrame(mrTick); });
  setTimeout(() => MR.canvas && MR.canvas.focus(), 50);
}

/* ------------------------------------------------------------ the play window */
function renderPlay() {
  const r = S.lastBuild;
  $("#play").innerHTML = `<div class="playgrid">
    <div>
      <h2>play</h2>
      <p class="lead">Your game, running here in the browser from the same project as <b>build</b>. Change something in build and it starts again with the change, no compiling. The panel on the right shows what runs, live.</p>
      <div id="mrHost"></div>
      <div class="panel" style="margin-top:16px"><b>The real game.</b> <span class="muted">The mirror is for fast trying. The game you hand in is the C#: <b>Play the game</b> (top right) builds it with <code>dotnet build</code> and starts it.</span>
      ${r ? (r.ok ? `<p><b>Last build: OK</b> · ${(r.ms / 1000).toFixed(1)} s</p>`
        : `<p><b>Last build: ${r.errors && r.errors.length ? r.errors.length + " error" + (r.errors.length > 1 ? "s" : "") : "failed"}</b></p>${r.hint ? `<p>${esc(r.hint)}</p>` : ""}
          <ul class="errlist">${(r.errors || []).map(e => `<li><a href="#" data-err="${esc(e.file)}|${e.line}">${esc(e.file)}</a> line <b>${e.line}</b> · ${esc(e.code)}: ${esc(e.message)}</li>`).join("")}</ul>
          ${!r.errors || !r.errors.length ? `<div class="log">${esc(r.output || r.error || "")}</div>` : ""}`) : ""}</div>
    </div>
    <div class="mr-side" id="mrSide"></div></div>`;
  $$("[data-err]").forEach(a => a.onclick = e => { e.preventDefault(); const [f, l] = a.dataset.err.split("|"); S.file = f; S.line = +l; openWin("code"); });
  mountMirror($("#mrHost"));
  mrPanel();
}
function stopLive() {}

// the processes: what runs right now
function mrPanel() {
  const el = $("#mrSide"); if (!el) return;
  el.innerHTML = `<h3>What runs</h3>
    <div class="mr-stats" id="mrStats"></div>
    <h3>Events</h3><p class="muted" style="font-size:12px">Checked every frame, in this order. A row lights up when its blocks run; the number is how many times.</p>
    <table class="legend mr-ev" id="mrEvents"></table>
    <h3>Scripts that wait</h3><div id="mrScripts" class="muted"></div>
    <h3>Variables</h3><table class="legend" id="mrVars"></table>
    <h3>Objects</h3><table class="legend" id="mrObjs"></table>
    <h3>Inspector</h3><div id="mrInspect" class="muted">Click something in the game.</div>
    <h3>Log</h3><div id="mrLog" class="mr-log"></div>`;
  mrPanelTick(true);
}
let mrPanelAt = 0;
function mrPanelTick(force) {
  const now = performance.now();
  if (!force && now - mrPanelAt < 150) return;
  mrPanelAt = now;
  const g = MR.g;
  if (g) $$("[data-flash]").forEach(b => b.classList.toggle("running", now - (MR.flash[b.dataset.flash] || -1e9) < 250));
  if (!g || !$("#mrSide")) return;
  const fps = MR.paused ? "paused" : g.over ? "ended" : "running";
  $("#mrStats").innerHTML = `<span><b>${fps}</b></span><span>frame <b>${g.frame}</b></span><span>time <b>${g.time.toFixed(1)} s</b></span><span>score <b>${g.score}</b></span>`;
  $("#mrEvents").innerHTML = g.p.events.map(e => {
    const hot = now - (MR.flash["hat:" + e.id] || -1e9) < 250;
    return `<tr class="${hot ? "hot" : ""}"><td><button class="linkbtn" data-goev="${esc(e.id)}">${esc(e.name)}</button><div class="muted" style="font-size:11px">${GEN.hatText(g.p, e).replace(/\*\*/g, "")}${GEN.isWaiting(e) ? " · waits" : ""}</div></td><td class="num">${MR.fired[e.id] || 0}</td></tr>`;
  }).join("");
  $("#mrScripts").innerHTML = g.scripts.length ? g.scripts.map(s => `<div>${esc(s.e.name)} · ${s.wait > 0 ? "waits " + s.wait.toFixed(1) + " s" : "runs"}</div>`).join("") : "none";
  $("#mrVars").innerHTML = `<tr><td>score</td><td class="num">${g.score}</td></tr><tr><td>time</td><td class="num">${g.time.toFixed(1)}</td></tr>` + Object.entries(g.vars).map(([k, v]) => `<tr><td>${esc(k)}</td><td class="num">${v}</td></tr>`).join("");
  const counts = {}; [g.player, ...g.objs].filter(Boolean).forEach(o => counts[o.name] = (counts[o.name] || 0) + 1);
  $("#mrObjs").innerHTML = Object.entries(counts).map(([k, v]) => `<tr><td>${esc(k)}</td><td class="num">${v}</td></tr>`).join("");
  const o = MR.sel;
  $("#mrInspect").innerHTML = o ? `<b>${esc(o.name)}</b> <span class="muted">(${o.kind})</span><br>cell (${o.cur[0]}, ${o.cur[1]}) · TopLeftPosition (${o.x.toFixed(0)}, ${o.y.toFixed(0)})<br>Size ${o.w.toFixed(0)} × ${o.h.toFixed(0)}${o.kind !== "pickup" ? ` · MovementSpeed ${o.speed.toFixed(0)}` : ""}${o.kind === "enemy" ? `<br>${o.inHouse ? "in the house" : "outside"} · ${o.scared > 0 ? "scared " + o.scared.toFixed(1) + " s" : "not scared"}${o.release > 0 ? " · leaves in " + o.release.toFixed(1) + " s" : ""} · brain: ${esc(o.o.behaviour)}` : ""}${!o.active ? "<br>removed" : ""}` : "Click something in the game.";
  $("#mrLog").innerHTML = MR.log.map(l => `<div><span class="muted">${l.t.toFixed(1)} s</span> ${esc(l.text)}</div>`).join("") || `<span class="muted">nothing yet</span>`;
  $$("[data-goev]").forEach(b => b.onclick = () => { ED.sel = "events:" + b.dataset.goev; store.set("bsel", ED.sel); openWin("build"); });
}
