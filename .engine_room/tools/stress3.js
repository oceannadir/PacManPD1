const G = require('/home/claude/dash/web/gen.js');
const p = JSON.parse(JSON.stringify(G.DEFAULT_PROJECT)); const N = v => ({ k: "num", v }); const V = (v, t) => ({ k: "var", var: v, target: t });
const pl = p.objects.find(o => o.kind === "player"); pl.movement = "free";
pl.cls = { members: [
  { kind: "field", name: "hits", type: "int", access: "private", value: 0 },
  { kind: "property", name: "Lives", type: "int", access: "public", setAccess: "private", custom: true, value: 3,
    get: { script: [{ k: "return", value: V("b:Lives") }] },
    set: { script: [{ k: "if", cond: { k: "cmp", a: V("value"), op: "<", b: N(0) }, then: [{ k: "set", var: "b:Lives", value: N(0) }], else: [{ k: "set", var: "b:Lives", value: V("value") }] }] } },
  { kind: "property", name: "Name", type: "string", access: "public", setAccess: "public", value: "PAC" },
  { kind: "field", name: "MaxHits", type: "int", access: "public", isStatic: true, value: 5 },
  { kind: "method", name: "Hit", access: "public", returns: "bool", params: [{ name: "damage", type: "int" }], body: { script: [
     { k: "local", name: "left", type: "int", value: { k: "math", a: V("m:Lives", "self"), op: "-", b: V("local:damage") } },
     { k: "set", var: "m:Lives", target: "self", value: V("local:left") },
     { k: "change", var: "m:hits", target: "self", value: N(1) },
     { k: "for", name: "i", from: N(0), to: N(3), op: "<", body: [{ k: "if", cond: { k: "cmp", a: V("local:i"), op: "==", b: N(2) }, then: [{ k: "break" }], else: [{ k: "continue" }] }] },
     { k: "switch", value: V("local:left"), cases: [{ k: "case", v: 0, body: [{ k: "sound", sound: "Death" }] }, { k: "case", v: 1, body: [] }], def: [{ k: "set", var: "m:Name", target: "self", value: { k: "join", a: { k: "str", v: "PAC " }, b: V("local:left") } }] },
     { k: "return", bval: { k: "cmp", a: V("local:left"), op: "<=", b: N(0) } } ] } } ],
  ctor: { script: [{ k: "set", var: "m:hits", target: "self", value: N(0) }] },
  update: { script: [{ k: "doWhile", body: [{ k: "change", var: "m:hits", target: "self", value: N(0) }], cond: { k: "true" } }] } };
p.enemyBase.cls = { members: [{ kind: "method", name: "Mood", access: "public", mod: "virtual", returns: "int", params: [], body: { script: [{ k: "return", value: N(1) }] } }] };
const ch = p.objects.find(o => o.name === "ChaserGhost");
ch.cls = { members: [{ kind: "method", name: "Mood", access: "public", mod: "override", returns: "int", params: [], body: { script: [{ k: "return", value: { k: "fn", fn: "Max", a: N(2), b: { k: "cast", to: "int", a: { k: "fn", fn: "Sqrt", a: N(16) } } } }] } }] };
const rg = p.objects.find(o => o.name === "RandomGhost"); rg.behaviour = "blocks";
rg.brain = { script: [{ k: "if", cond: { k: "and", a: { k: "canGo", dir: { k: "dirConst", dir: "up" } }, b: { k: "chance", percent: N(30) } }, then: [{ k: "return", value: { k: "dirConst", dir: "up" } }], else: null },
  { k: "if", cond: { k: "scared", target: "self" }, then: [{ k: "return", value: { k: "dirAway", cell: { k: "cellOf", target: "player" } } }], else: null },
  { k: "return", value: { k: "tern", cond: { k: "cmp", a: { k: "optCount" }, op: ">", b: N(2) }, a: { k: "dirRandom" }, b: { k: "dirTowards", cell: { k: "cellAhead", target: "player", n: N(4) } } } }] };
const am = p.objects.find(o => o.name === "AmbushGhost"); am.movement = "blocks";
am.move = { script: [{ k: "moveBy", dx: { k: "math", a: N(30), op: "*", b: { k: "dt" } }, dy: N(0) }, { k: "if", cond: { k: "not", a: { k: "walkable", cell: { k: "cellOf", target: "self" } } }, then: [{ k: "moveTo", cell: { k: "cellXY", a: N(13), b: N(11) } }], else: null }] };
p.events[2].script.unshift({ k: "if", cond: { k: "callb", target: "player", method: "Hit", a0: N(1) }, then: [{ k: "set", var: "m:Name", target: "player", value: { k: "str", v: "OUCH" } }], else: [{ k: "return" }] },
  { k: "local", name: "mood", type: "int", value: { k: "callv", target: "other", method: "Mood" } }, { k: "while", cond: { k: "cmp", a: V("local:mood"), op: ">", b: N(0) }, body: [{ k: "change", var: "local:mood", value: N(-1) }] },
  { k: "if", cond: { k: "isType", target: "other", type: "ChaserGhost" }, then: [{ k: "change", var: "score", value: V("set:PELLETPOINTS") }], else: null });
G.upgradeProject(p);
require('fs').writeFileSync('/tmp/stress3.json', JSON.stringify(p));
