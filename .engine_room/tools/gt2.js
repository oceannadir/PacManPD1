// generate a project into a folder: node gt2.js <project.json|default> <outdir>
const G = require('/home/claude/dash/web/gen.js'); const fs = require('fs'), path = require('path');
const proj = process.argv[2] === 'default' ? G.DEFAULT_PROJECT : JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const out = process.argv[3];
const r = G.generate(proj);
console.log('problems', r.problems);
fs.rmSync(out, { recursive: true, force: true });
for (const f of r.files) { const p = path.join(out, f.path); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, f.content);
  const missing = f.parts.filter(x => !f.content.includes(x.anchor)).map(x => x.anchor); if (missing.length) console.log('MISSING ANCHOR', f.path, missing); }
// fixed files from the real project
const fixed = '/tmp/pt2/.engine_room/game/PacManPD1';
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { if (!/^(bin|obj|Content|DebugTools)$/.test(f)) walk(p); } else if (p.endsWith('.cs')) { const rel = path.relative(fixed, p); if (!r.files.some(x => x.path === rel.replace(/\\/g, '/'))) { const q = path.join(out, rel); fs.mkdirSync(path.dirname(q), { recursive: true }); if (!fs.existsSync(q)) fs.copyFileSync(p, q); } } } })(fixed);
console.log('blockLines', JSON.stringify(r.blockLines).slice(0, 300));
