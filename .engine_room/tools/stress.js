const G = require('/home/claude/dash/web/gen.js');
const p = JSON.parse(JSON.stringify(G.DEFAULT_PROJECT));
p.variables = [{ name: "lives", start: 3 }, { name: "level", start: 1 }];
const N = v => ({ k: "num", v });
p.events.push(
 { id: "e4", name: "Spawner", trigger: { type: "start" }, script: [
   { k: "forever", body: [ { k: "wait", seconds: N(10) },
     { k: "if", cond: { k: "and", a: { k: "cmp", a: { k: "count", object: "*enemy" }, op: "<", b: N(8) }, b: { k: "or", a: { k: "chance", percent: N(50) }, b: { k: "keyDown", key: "Space" } } },
       then: [ { k: "spawn", object: "ChaserGhost", at: "player" }, { k: "repeat", times: N(3), body: [ { k: "change", var: "level", value: N(1) }, { k: "repeat", times: { k: "random", a: N(2), b: N(5) }, body: [ { k: "change", var: "score", value: { k: "math", a: N(5), op: "*", b: { k: "var", var: "level" } } } ] } ] } ],
       else: [ { k: "broadcast", message: "boost" } ] } ] } ] },
 { id: "e5", name: "Boost", trigger: { type: "message", message: "boost" }, script: [
   { k: "forEach", object: "*enemy", body: [ { k: "if", cond: { k: "not", a: { k: "scared", target: "loopX" } }, then: [] } ] },
   { k: "speed", target: "player", op: "mul", value: N(1.2) } ] },
 { id: "e6", name: "Grow ghost", trigger: { type: "touch", a: "Player", b: "ChaserGhost" }, script: [
   { k: "size", target: "other", factor: N(1.5) }, { k: "wait", seconds: N(2) }, { k: "size", target: "other", factor: N(0.5) },
   { k: "waitUntil", cond: { k: "cmp", a: { k: "prop", target: "other", prop: "cellX" }, op: ">", b: N(10) } }, { k: "reset", target: "other" } ] },
 { id: "e7", name: "Lose life", trigger: { type: "when", cond: { k: "cmp", a: { k: "var", var: "lives" }, op: "<=", b: N(0) } }, script: [ { k: "gameOver", won: false } ] },
 { id: "e8", name: "Panic", trigger: { type: "key", key: "Q", mode: "pressed" }, script: [ { k: "scare", target: "all:*enemy", seconds: N(4) },
   { k: "repeatUntil", cond: { k: "cmp", a: { k: "var", var: "time" }, op: ">", b: N(99.5) }, body: [ { k: "set", var: "lives", value: { k: "csNum", code: "_score / 100" } } ] } ] },
 { id: "e9", name: "Ghost meets ghost", trigger: { type: "touch", a: "*enemy", b: "*enemy" }, script: [ { k: "forEach", object: "Pellet", body: [ { k: "forEach", object: "RandomGhost", body: [ { k: "remove", target: "other" } ] } ] }, { k: "code", code: "_score++;" } ] }
);
// loop target real id
G.upgradeProject(p);
p.events.find(e => e.id === "e5").script[0].body[0].cond.a.target = "loop:" + p.events.find(e => e.id === "e5").script[0].id;
require('fs').writeFileSync('/tmp/stress.json', JSON.stringify(p, null, 1));
