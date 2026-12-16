/* =====================================================================
   architecture (read from your .cs files) and history (every version)
   ===================================================================== */
/* ------------------------------------------------------------ history */
async function renderHistory() {
  const el = $("#history");
  el.innerHTML = `<p class="lead">Loading...</p>`;
  let hist = [];
  try { hist = await api("history"); } catch (e) { el.innerHTML = "<p>The dashboard is turned off.</p>"; return; }
  const files = [...new Set(hist.map(h => h.path))].sort();
  const sel = store.get("histFile", files.includes(S.file) ? S.file : files[0]);
  const versions = hist.filter(h => h.path === sel).reverse();
  el.innerHTML = `<div class="buildgrid"><aside class="side"><div class="sidehead">files</div><ul class="rows">${files.map(f => `<li><button data-hf="${esc(f)}" aria-current="${f === sel}"><span class="t mono" style="font-weight:400">${esc(f)}</span></button></li>`).join("")}</ul></aside>
    <div class="bmain"><h2>history</h2><p class="lead">Every time a .cs file changes (by you in Visual Studio, or by build), the dashboard keeps a copy. Pick a version to compare it with the file as it is now.</p>
    <div class="row">${sel ? `<select class="btn" id="hVer">${versions.map((v, i) => `<option value="${esc(v.file)}">${new Date(v.time).toLocaleString()}${i === 0 ? " (latest)" : ""}</option>`).join("")}</select>` : "No versions yet."}<button class="btn small" id="hRestore">Copy this version</button></div>
    <div class="diff" id="hDiff"></div></div></div>`;
  $$("[data-hf]", el).forEach(b => b.onclick = () => { store.set("histFile", b.dataset.hf); renderHistory(); });
  if (!sel) return;
  const show = async () => {
    const name = $("#hVer").value;
    const old = await (await fetch("/api/snapshot?f=" + encodeURIComponent(name))).text();
    $("#hDiff").innerHTML = diffHtml(old, fileText(sel));
    $("#hRestore").onclick = () => navigator.clipboard.writeText(old).then(() => toast("Copied. Paste it in Visual Studio to go back to it."));
  };
  $("#hVer").onchange = show;
  show();
}

function diffHtml(a, b) {
  const A = a ? a.replace(/\r/g, "").split("\n") : [], B = (b || "").split("\n");
  const n = A.length, m = B.length;
  if (n * m > 4e6) return B.map(l => `<div class="same">${esc(l) || " "}</div>`).join("");
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  let i = 0, j = 0, out = "", same = 0;
  while (i < n || j < m) {
    if (i < n && j < m && A[i] === B[j]) { out += `<div class="same">${esc(A[i]) || " "}</div>`; i++; j++; same++; }
    else if (j < m && (i >= n || L[i][j + 1] >= L[i + 1][j])) { out += `<div class="add">+ ${esc(B[j])}</div>`; j++; }
    else { out += `<div class="del">− ${esc(A[i])}</div>`; i++; }
  }
  return same === Math.max(n, m) ? `<p class="muted">The same as now.</p>` : out;
}
