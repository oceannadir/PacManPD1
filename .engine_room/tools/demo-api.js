/* =====================================================================
   The browser demo: answers the dashboard's /api/... calls without
   START.exe. Everything works in memory: build writes the C# into the
   code window, the mirror plays the game. Things that need Windows
   (dotnet, Visual Studio, the real game) say so.
   ===================================================================== */
(function () {
  const D = window.DEMO;
  const state = {
    files: D.files.slice(),
    project: D.project,
    student: null,
    editedByHand: [],
    content: D.content,
    mirrorCount: 0,
    gameRunning: false,
    root: "",
    projectName: "PacManPD1 (browser demo)"
  };
  const FULL = "Only in the full version: download PacManPD1.zip from the landing page and double-click START.exe.";
  const answers = {
    ping: () => ({ app: "demo" }),
    state: () => state,
    history: () => [],
    project: b => { state.project = b.text; return { ok: true }; },
    generate: b => {
      const now = new Date().toISOString();
      b.files.forEach(f => {
        const old = state.files.find(x => x.path === f.path);
        if (old) { old.content = f.content; old.modified = now; }
        else state.files.push({ path: f.path, content: f.content, modified: now });
      });
      return { ok: true, written: b.files.map(f => f.path), conflicts: [], removed: [] };
    },
    run: () => ({ ok: false, stage: "server", errors: [{ message: "Running C# needs dotnet. " + FULL }] }),
    play: () => ({ ok: false, error: FULL }),
    build: () => ({ ok: false, error: FULL }),
    export: () => ({ ok: false, error: FULL }),
    vs: () => ({ ok: false, error: FULL }),
    upload: () => ({ ok: false, error: FULL }),
    student: () => ({ ok: true }),
    explorer: () => ({ ok: false }),
    stop: () => ({ ok: true }),
    game: () => ({ running: false }),
    quit: () => ({ ok: true })
  };
  const realFetch = window.fetch.bind(window);
  window.fetch = function (url, opts) {
    const u = String(url);
    const m = u.match(/^\/api\/([a-z]+)/);
    if (!m) return realFetch(url, opts);
    if (m[1] === "snapshot") return Promise.resolve(new Response("", { status: 200 }));
    const body = opts && opts.body ? JSON.parse(opts.body) : undefined;
    const fn = answers[m[1]];
    const out = fn ? fn(body) : { ok: false, error: FULL };
    return Promise.resolve(new Response(JSON.stringify(out), { status: 200, headers: { "Content-Type": "application/json" } }));
  };

  // the top bar: "Play the game" opens the mirror; what needs Windows is hidden
  window.addEventListener("click", e => {
    if (!e.target.closest || !e.target.closest("#playBtn")) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (typeof openWin === "function") openWin("play");
  }, true);
  const css = document.createElement("style");
  css.textContent = "#vsBtn,#exportBtn,#quitBtn{display:none!important}" +
    ".demobar{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9999;background:var(--ink);color:var(--bg);font:13px/1.4 var(--sans);padding:8px 16px;border-radius:6px;white-space:nowrap}" +
    ".demobar a{color:inherit;margin-left:14px;text-decoration:underline;text-decoration-color:var(--ink2);text-underline-offset:3px}" +
    ".demobar a:last-child::before{content:'';display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--sig);margin-right:7px;vertical-align:1px}";
  document.head.appendChild(css);
  document.addEventListener("DOMContentLoaded", () => {
    const bar = document.createElement("div");
    bar.className = "demobar";
    bar.innerHTML = 'Browser demo: changes stay in this tab. <a href="../">About</a><a href="../#download">Download the full version</a>';
    document.body.appendChild(bar);
  });
})();
