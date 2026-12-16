// =====================================================================
//  The project model, read DIRECTLY from the .cs code (not drawn by hand):
//  classes, inheritance, fields, who creates whom, who calls whom with WHICH data,
//  and the call trees starting from Game1 (Update / Draw / LoadContent).
//  Add a class and it shows up on the map by itself.
// =====================================================================
(function (root) {
  const MONO = new Set(['Game', 'SpriteBatch', 'Texture2D', 'SpriteFont', 'ContentManager', 'GraphicsDeviceManager', 'GraphicsDevice', 'Keyboard', 'Mouse', 'KeyboardState', 'MouseState', 'GameTime', 'Vector2', 'Rectangle', 'Point', 'Color', 'MathHelper', 'Keys', 'SpriteEffects', 'SamplerState']);

  // replaces comments and string contents with spaces (keeps the positions)
  function clean(src) {
    let out = '', i = 0;
    while (i < src.length) {
      const c = src[i], n = src[i + 1];
      if (c === '/' && n === '/') { while (i < src.length && src[i] !== '\n') { out += ' '; i++; } continue; }
      if (c === '/' && n === '*') { while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) { out += src[i] === '\n' ? '\n' : ' '; i++; } out += '  '; i += 2; continue; }
      if (c === '"' || (c === '@' && n === '"') || (c === '$' && n === '"')) {
        const start = i; if (c !== '"') { out += c; i++; } out += '"'; i++;
        while (i < src.length && src[i] !== '"') { if (src[i] === '\\' && src[start] !== '@') { out += '  '; i += 2; continue; } out += src[i] === '\n' ? '\n' : ' '; i++; }
        out += '"'; i++; continue;
      }
      if (c === "'" ) { const j = src.indexOf("'", i + 1 + (src[i + 1] === '\\' ? 1 : 0)); if (j > i && j - i < 6) { out += "'" + ' '.repeat(j - i - 1) + "'"; i = j + 1; continue; } }
      out += c; i++;
    }
    return out;
  }
  const lineOf = (txt, idx) => { let n = 1; for (let i = 0; i < idx; i++) if (txt.charCodeAt(i) === 10) n++; return n; };
  function matchBrace(txt, open) { let d = 0; for (let i = open; i < txt.length; i++) { if (txt[i] === '{') d++; else if (txt[i] === '}') { d--; if (d === 0) return i; } } return txt.length - 1; }
  const MODS = /\b(public|private|protected|internal|static|virtual|override|abstract|sealed|readonly|const|new|partial|async|extern)\b/g;
  const baseType = t => { if (!t) return t; const m = t.match(/^(?:List|IList|IEnumerable|ICollection|HashSet|Queue|Stack)<\s*([\w.]+)\s*>$/) || t.match(/^([\w.]+)\[\]$/); return m ? m[1] : t.replace(/\?$/, ''); };

  function parseFile(path, src) {
    const cl = clean(src), classes = [];
    const re = /\b((?:(?:public|internal|private|protected|static|abstract|sealed|partial)\s+)*)class\s+(\w+)(?:\s*:\s*([\w.,\s<>]+?))?\s*\{/g;
    let m;
    while ((m = re.exec(cl))) {
      const mods = m[1] || '', open = cl.indexOf('{', m.index + m[0].length - 1), close = matchBrace(cl, open);
      const bases = (m[3] || '').split(',').map(s => s.trim()).filter(Boolean);
      const C = { name: m[2], file: path, line: lineOf(cl, m.index), isStatic: /static/.test(mods), isAbstract: /abstract/.test(mods), isPartial: /partial/.test(mods),
        base: bases.find(b => !/^I[A-Z]/.test(b)) || null, members: [], fields: [] };
      // the members on the first level of the class
      let i = open + 1, headStart = i, depth = 0;
      while (i < close) {
        const ch = cl[i];
        if (ch === '{' || ch === ';' || (ch === '=' && cl[i + 1] === '>')) {
          const head = cl.slice(headStart, i).trim();
          let bodyStart = i, bodyEnd;
          if (ch === '{') bodyEnd = matchBrace(cl, i);
          else if (ch === ';') bodyEnd = i;
          else { // => expression up to ;
            let j = i + 2, d2 = 0; while (j < close) { const c2 = cl[j]; if (c2 === '(' || c2 === '{') d2++; else if (c2 === ')' || c2 === '}') d2--; else if (c2 === ';' && d2 <= 0) break; j++; } bodyEnd = j;
          }
          addMember(C, head, src, cl, bodyStart, bodyEnd, headStart, ch);
          i = bodyEnd + 1; headStart = i; continue;
        }
        if (ch === '}') { headStart = i + 1; }
        i++;
      }
      classes.push(C);
    }
    return classes;
  }
  function addMember(C, head, src, cl, b0, b1, h0, kindCh) {
    head = head.split('\n').filter(l => !/^\s*#/.test(l)).join('\n').trim();
    if (!head) return;
    const h = head.replace(/\[[^\]]*\]\s*/g, '').replace(/\s+/g, ' ').trim();
    if (/^(class|struct|enum|interface)\b/.test(h.replace(MODS, '').trim())) return;
    const mods = (h.match(MODS) || []);
    const rest = h.replace(MODS, '').replace(/\s+/g, ' ').trim();
    const line = lineOf(cl, h0 + (cl.slice(h0).search(/\S/)));
    const body = src.slice(b0, b1 + 1), bodyClean = cl.slice(b0, b1 + 1);
    let mm;
    if ((mm = rest.match(/^(\w+)\s*\(([^)]*)\)\s*(?::\s*(this|base)\s*\(([^)]*)\))?$/)) && mm[1] === C.name) {
      C.members.push({ kind: 'ctor', name: C.name, params: mm[2], chain: mm[3] || null, mods, line, body, bodyClean }); return;
    }
    if ((mm = rest.match(/^([\w.<>\[\],?\s]+?)\s+(\w+)\s*\(([^)]*)\)$/))) {
      C.members.push({ kind: 'method', type: mm[1].trim(), name: mm[2], params: mm[3], mods, line, body, bodyClean, abstract: mods.includes('abstract'), virtual: mods.includes('virtual'), override: mods.includes('override'), isStatic: mods.includes('static') }); return;
    }
    if ((mm = rest.match(/^([\w.<>\[\],?\s]+?)\s+(\w+)$/)) && (kindCh === '{' || kindCh === '=')) {
      const acc = kindCh === '=' ? 'get' : (bodyClean.match(/\b(get|set|init)\b/g) || []).join('/');
      const setMod = (bodyClean.match(/\b(private|protected)\s+set\b/) || [])[1] || '';
      C.members.push({ kind: 'prop', type: mm[1].trim(), name: mm[2], mods, line, acc, setMod, body, bodyClean, isStatic: mods.includes('static'), abstract: mods.includes('abstract'), virtual: mods.includes('virtual'), override: mods.includes('override') });
      return;
    }
    if ((mm = rest.match(/^([\w.<>\[\],?\s]+?)\s+(\w+)(\s*=.*)?$/)) && kindCh === ';') {
      C.members.push({ kind: mods.includes('const') ? 'const' : 'field', type: mm[1].trim(), name: mm[2], mods, line, init: (mm[3] || '').replace(/^\s*=\s*/, ''), isStatic: mods.includes('static') || mods.includes('const') });
    }
  }

  function build(files) {
    const list = [];
    Object.entries(files).forEach(([p, f]) => parseFile(p, typeof f === 'string' ? f : f.content).forEach(c => list.push(c)));
    // partial classes (GameSettings) -> one node
    const classes = new Map();
    list.forEach(c => {
      if (!classes.has(c.name)) classes.set(c.name, Object.assign({}, c, { files: [c.file], members: c.members.slice() }));
      else { const t = classes.get(c.name); t.files.push(c.file); t.members.push(...c.members); t.base = t.base || c.base; t.isStatic = t.isStatic || c.isStatic; t.isAbstract = t.isAbstract || c.isAbstract; }
    });
    const ours = n => classes.has(n);
    classes.forEach(c => { c.children = []; });
    classes.forEach(c => { if (c.base && ours(c.base)) classes.get(c.base).children.push(c.name); });
    const edges = [], sends = [];
    const addE = (a, b, kind, label, file, line) => { if (a === b) return; let e = edges.find(x => x.a === a && x.b === b && x.kind === kind); if (!e) { e = { a, b, kind, labels: [], refs: [] }; edges.push(e); } if (label && !e.labels.includes(label)) e.labels.push(label); if (file) e.refs.push({ file, line }); };
    classes.forEach(c => {
      if (c.base) addE(c.name, c.base, 'inherits', '', c.file, c.line);
      c.members.forEach(m => {
        const memFile = c.files.find(f => (typeof files[f] === 'string' ? files[f] : files[f].content).includes(m.body || m.name)) || c.file;
        if ((m.kind === 'field' || m.kind === 'prop') && m.type) {
          const t = baseType(m.type);
          if (ours(t) || MONO.has(t)) addE(c.name, t, 'holds', m.name, memFile, m.line);
        }
        const bc = m.bodyClean || '';
        if (!bc) return;
        let x; const nre = /\bnew\s+([A-Z]\w*)\s*(?:<[^>]*>)?\s*[\({]/g;
        while ((x = nre.exec(bc))) if (ours(x[1])) {
          addE(c.name, x[1], 'creates', m.name, memFile, m.line);
          const open = bc.indexOf('(', x.index + 4);
          if (open > 0 && open < x.index + x[0].length + 1) {
            let j = open + 1, d = 1; while (j < bc.length && d > 0) { if (bc[j] === '(') d++; else if (bc[j] === ')') d--; j++; }
            const args = (m.body || '').slice(open + 1, j - 1).replace(/\s+/g, ' ').trim();
            const lineInBody = (bc.slice(0, x.index).match(/\n/g) || []).length;
            sends.push({ a: c.name, b: x[1], kind: 'creates', via: m.name, args, file: memFile, line: m.line + lineInBody, code: ((m.body || '').split('\n')[lineInBody] || '').trim() });
          }
        }
        const ure = /\b([A-Z]\w*)\s*\.\s*([A-Z]\w*)/g;
        while ((x = ure.exec(bc))) if (ours(x[1]) && x[1] !== c.name) addE(c.name, x[1], 'uses', x[1] + '.' + x[2], memFile, m.line);
      });
    });
    // what every method calls (for the call trees)
    const M = { classes, edges, files, MONO, sends };
    classes.forEach(c => c.members.forEach(m => { if (m.kind === 'method' || m.kind === 'ctor') m.calls = callsIn(M, c, m); }));
    // method->method calls between classes = "calls" edges
    classes.forEach(c => c.members.forEach(m => (m.calls || []).forEach(k => {
      if (ours(k.recvType) && k.recvType !== c.name) {
        addE(c.name, k.recvType, 'calls', k.recvType + '.' + k.method + '()', c.file, k.line);
        sends.push({ a: c.name, b: k.recvType, kind: 'calls', via: m.name, method: k.method, label: k.label, args: k.args, file: c.file, line: k.line, code: k.code, targets: k.targets });
      }
    })));
    // static data read or written: GameSettings.X = ... (writes) / ... GameSettings.X (reads)
    classes.forEach(c => c.members.forEach(m => {
      const bc = m.bodyClean || ''; if (!bc) return;
      const re = /\b([A-Z]\w*)\s*\.\s*([A-Za-z]\w*)\b(?!\s*\()/g; let x;
      while ((x = re.exec(bc))) {
        const T = x[1]; if (!ours(T) || T === c.name) continue;
        const mem = (classes.get(T).members || []).find(z => z.name === x[2]); if (!mem || !(mem.kind === 'prop' || mem.kind === 'field' || mem.kind === 'const')) continue;
        const after = bc.slice(x.index + x[0].length, x.index + x[0].length + 4);
        const writes = /^\s*(=(?!=)|\+=|-=|\+\+|--)/.test(after);
        const lineInBody = (bc.slice(0, x.index).match(/\n/g) || []).length;
        sends.push({ a: writes ? c.name : T, b: writes ? T : c.name, kind: writes ? 'writes' : 'reads', via: m.name, member: x[2], type: mem.type || '', isConst: mem.kind === 'const', owner: T, user: c.name, file: c.file, line: m.line + lineInBody, code: ((m.body || '').split('\n')[lineInBody] || '').trim() });
      }
    }));
    M.screenFlow = screenFlow(M);
    return M;
  }

  // ---------- resolving types inside a method
  function findMember(M, typeName, name) {
    for (let t = typeName; t && M.classes.has(t); t = M.classes.get(t).base) {
      const mem = M.classes.get(t).members.find(x => x.name === name && x.kind !== 'ctor');
      if (mem) return { cls: t, mem };
    }
    return null;
  }
  function typeOfVar(M, C, m, name) {
    const bc = m.bodyClean || '', params = m.params || '';
    let r;
    if ((r = params.match(new RegExp('([\\w.<>\\[\\]?]+)\\s+' + name + '\\b')))) return r[1];
    if ((r = bc.match(new RegExp('\\b([A-Z][\\w.<>\\[\\]?]*)\\s+' + name + '\\s*(=|;|in\\b)')))) return r[1];
    if ((r = bc.match(new RegExp('\\bvar\\s+' + name + '\\s*=\\s*new\\s+(\\w+)')))) return r[1];
    const f = findMember(M, C.name, name); if (f && (f.mem.kind === 'field' || f.mem.kind === 'prop')) return f.mem.type;
    if (M.classes.has(name) || M.MONO.has(name)) return name;
    return null;
  }
  function resolveChain(M, C, m, chain) {           // "GameSettings.ActiveScreen" -> "Screen"
    const parts = chain.split('.');
    let t = parts[0] === 'this' ? C.name : parts[0] === 'base' ? C.base : typeOfVar(M, C, m, parts[0]);
    let stat = parts[0] !== 'this' && parts[0] !== 'base' && (M.classes.has(parts[0]) || M.MONO.has(parts[0]));
    const norm = x => !x ? x : /[<\[]/.test(x) ? (x.match(/^(\w+)/) || [, 'List'])[1].replace(/^$/, 'Array') : x.replace(/\?$/, '');
    t = norm(t);
    for (let i = 1; i < parts.length && t; i++) { const f = findMember(M, t, parts[i]); t = f ? norm(f.mem.type) : null; stat = false; }
    return { type: t, isBase: parts[0] === 'base', stat };
  }
  // every implementation that can run for Type.method (polymorphism)
  function dispatch(M, type, method, isBase) {
    if (!M.classes.has(type)) return [{ type, method, ext: true }];
    const own = findMember(M, type, method);
    if (!own) return [{ type, method, ext: true, inherited: true }];
    const out = [];
    if (!own.mem.abstract) out.push({ type: own.cls, method, mem: own.mem });
    if (!isBase && (own.mem.abstract || own.mem.virtual || own.mem.override)) {
      const walk = t => (M.classes.get(t).children || []).forEach(ch => {
        const o = M.classes.get(ch).members.find(x => x.name === method && x.override);
        if (o) out.push({ type: ch, method, mem: o, poly: true });
        walk(ch);
      });
      walk(type);
    }
    return out;
  }
  function callsIn(M, C, m) {
    const bc = m.bodyClean || '', src = m.body || '', calls = [];
    const re = /(?:\b((?:[A-Za-z_]\w*\s*\.\s*)*[A-Za-z_]\w*)\s*\.\s*)?\b([A-Za-z_]\w*)\s*\(/g;
    let x;
    const KW = new Set(['if', 'for', 'foreach', 'while', 'switch', 'return', 'new', 'using', 'catch', 'lock', 'nameof', 'typeof', 'sizeof', 'base', 'this']);
    while ((x = re.exec(bc))) {
      const recv = x[1] ? x[1].replace(/\s+/g, '') : null, name = x[2];
      if (KW.has(name)) continue;
      const before = bc.slice(Math.max(0, x.index - 4), x.index);
      if (/new\s*$/.test(before)) continue;
      if (!recv && /\.\s*$/.test(bc.slice(Math.max(0, x.index - 3), x.index))) continue;   // a method on the result of another call: X().Y()
      if (!recv && /^[A-Z]/.test(name) && (M.classes.has(name) || M.MONO.has(name))) continue;
      if (!recv && /\b(void|int|bool|float|string|[A-Z]\w*)\s+$/.test(bc.slice(Math.max(0, x.index - 30), x.index)) && bc.slice(Math.max(0, x.index - 30), x.index).match(/[\w>\]]\s+$/) && !/return\s+$/.test(bc.slice(Math.max(0, x.index - 10), x.index))) { /* local function declaration, rare */ }
      let type, isBase = false, label;
      if (!recv) { type = C.name; label = name; }
      else { const r = resolveChain(M, C, m, recv); type = r.type; isBase = r.isBase; label = recv + '.' + name; }
      if (!type) continue;
      const lineInBody = (bc.slice(0, x.index).match(/\n/g) || []).length;
      const srcLine = src.split('\n')[lineInBody] || '';
      // the arguments (original text), for DrawString -> the drawn text
      let j = x.index + x[0].length, d = 1; while (j < bc.length && d > 0) { if (bc[j] === '(') d++; else if (bc[j] === ')') d--; j++; }
      const args = src.slice(x.index + x[0].length, j - 1).replace(/\s+/g, ' ').trim();
      const targets = dispatch(M, type, name, isBase);
      if (!M.classes.has(type) && !M.MONO.has(type) && !/^[A-Z]/.test(type)) continue;
      calls.push({ label, method: name, recvType: type, isBase, targets, args, line: m.line + lineInBody, code: srcLine.trim(), idx: x.index });
    }
    return calls;
  }

  // the call tree starting from one method (static, from the code)
  function callTree(M, typeName, method, depth = 0, seen = new Set()) {
    const C = M.classes.get(typeName); if (!C) return null;
    const mem = C.members.find(x => x.name === method && (x.kind === 'method' || x.kind === 'ctor')); if (!mem) return null;
    const key = typeName + '.' + method;
    const node = { type: typeName, method, file: C.files.find(f => (typeof M.files[f] === 'string' ? M.files[f] : M.files[f].content).includes(mem.body)) || C.file, line: mem.line, mem, children: [] };
    if (seen.has(key) || depth > 7) { node.cut = true; return node; }
    const s2 = new Set(seen); s2.add(key);
    (mem.calls || []).forEach(k => {
      const ch = { label: k.label, method: k.method, code: k.code, line: k.line, args: k.args, recvType: k.recvType, branches: [] };
      k.targets.forEach(t => {
        if (t.ext || !M.classes.has(t.type)) ch.branches.push({ ext: true, type: t.type, method: t.method });
        else { const sub = callTree(M, t.type, t.method, depth + 1, s2); if (sub) { sub.poly = !!t.poly; ch.branches.push(sub); } }
      });
      ch.poly = ch.branches.length > 1;
      node.children.push(ch);
    });
    return node;
  }

  // the screens: where the active screen changes, and with which key
  function screenFlow(M) {
    const out = [];
    M.classes.forEach(C => C.members.forEach(m => {
      if (!m.body) return;
      const lines = m.body.split('\n');
      lines.forEach((ln, i) => {
        const r = ln.match(/ActiveScreen\s*=\s*(?:GameSettings\.)?(\w+)\s*;/) || ln.match(/ChangeScreen\s*\(\s*new\s+(\w+)\s*\(/); if (!r) return;
        let key = null, cond = '';
        for (let k = i; k >= Math.max(0, i - 6); k--) { const kk = lines[k].match(/Is(Key\w*|LeftClick)\s*\(\s*(?:Keys\.)?(\w+)?/); if (kk) { key = kk[2] || 'click'; cond = lines[k].trim(); break; } const ifm = lines[k].match(/^\s*if\s*\((.*)\)/); if (ifm && k < i) { cond = ifm[1]; break; } }
        const target = (() => { const f = findMember(M, 'GameSettings', r[1]); return f ? baseType(f.mem.type) === 'Screen' ? r[1].replace(/Screen$/, '') + 'Screen' : r[1] : r[1]; })();
        out.push({ from: C.name, method: m.name, to: target, key, cond, line: m.line + i, file: C.file, code: ln.trim() });
      });
    }));
    return out;
  }

    // split "a, f(b, c), d" at the commas of the first level
  function splitArgs(s) { const out = []; let d = 0, cur = ''; for (const ch of s || '') { if ('([{<'.includes(ch)) d++; if (')]}>'.includes(ch)) d--; if (ch === ',' && d === 0) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; }
  root.ArchModel = { build, callTree, dispatch, findMember, splitArgs };
})(typeof window !== 'undefined' ? window : globalThis);
