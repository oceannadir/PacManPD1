// START.exe - opens the PacMan PD1 dashboard.
// One small program that is also the dashboard web server (http://localhost:port).
// Built with: mcs -target:winexe -out:START.exe Start.cs Json.cs Zip.cs Http.cs
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;

static class Start
{
    const string APP = "pacman_pd1";
    static readonly UTF8Encoding Utf8 = new UTF8Encoding(false);

    static string Root;        // folder of START.exe: the only thing students see
    static string Engine;      // Root\.engine_room (hidden)
    static string Dash;        // .engine_room\dashboard
    static string Web;         // .engine_room\dashboard\web
    static string GameDir;     // .engine_room\game: the .sln
    static string Project;     // .engine_room\game\PacManPD1: the game project
    static string Mirror;      // .engine_room\dashboard\history
    static string Runner;      // .engine_room\dashboard\runner
    static TcpListener Listener;
    static Process Game;
    static readonly object Lock = new object();
    static string LogPath;

    [STAThread]
    static void Main(string[] args)
    {
        Root = AppDomain.CurrentDomain.BaseDirectory.TrimEnd('\\', '/');
        Engine = Path.Combine(Root, ".engine_room");
        Dash = Path.Combine(Engine, "dashboard");
        Web = Path.Combine(Dash, "web");
        GameDir = Path.Combine(Engine, "game");
        Project = FindProject();
        AppDomain.CurrentDomain.UnhandledException += (s, e) => Log("CRASH " + e.ExceptionObject);
        Mirror = Path.Combine(Dash, "history");
        Runner = Path.Combine(Dash, "runner");
        LogPath = Path.Combine(Dash, "server_log.txt");

        if (!Directory.Exists(Web) || Project == null)
        {
            Message("The folder .engine_room is missing or incomplete next to START.exe.\nUnzip the whole folder again.");
            return;
        }
        try { File.SetAttributes(Engine, File.GetAttributes(Engine) & ~FileAttributes.Hidden); } catch { }
        Directory.CreateDirectory(Mirror);
        Directory.CreateDirectory(Runner);
        Environment.SetEnvironmentVariable("DOTNET_CLI_TELEMETRY_OPTOUT", "1");
        Environment.SetEnvironmentVariable("DOTNET_NOLOGO", "1");

        string portFile = Path.Combine(Dash, "port.txt");
        int running = ReadInt(portFile);
        if (running > 0 && IsOurs(running)) { OpenUrl(Url(running)); return; }
        StopOldCopies();

        int port = 0;
        for (int p = 48765; p < 48800 && port == 0; p++)
        {
            try
            {
                var l = new TcpListener(IPAddress.Loopback, p);
                l.Start();
                Listener = l; port = p;
            }
            catch (Exception e) { Log("port " + p + " not free: " + e.Message); }
        }
        if (port == 0) { Message("No free port found on this computer (48765-48799)."); return; }
        File.WriteAllText(portFile, port.ToString());
        Log("started on " + port + ", project " + Project);
        if (!args.Contains("--no-browser")) OpenUrl(Url(port));

        while (true)
        {
            TcpClient client;
            try { client = Listener.AcceptTcpClient(); } catch (Exception e) { Log("accept failed: " + e.Message); break; }
            ThreadPool.QueueUserWorkItem(_ =>
            {
                try
                {
                    using (client)
                    {
                        Ctx ctx = Ctx.Read(client);
                        if (ctx != null) Handle(ctx);
                    }
                }
                catch (Exception e) { Log("request failed: " + e.Message); }
            });
        }
    }

    // an older START.exe from this folder that does not answer any more: stop it, so it frees its port
    static void StopOldCopies()
    {
        int me = Process.GetCurrentProcess().Id;
        foreach (Process p in Process.GetProcesses())
        {
            try
            {
                if (p.Id == me || !p.ProcessName.StartsWith("START", StringComparison.OrdinalIgnoreCase)) continue;
                string file = p.MainModule.FileName;
                if (file.StartsWith(Root, StringComparison.OrdinalIgnoreCase))
                {
                    Log("stopping an old copy, process " + p.Id + " " + file);
                    p.Kill();
                }
            }
            catch { }
        }
    }

    static string FindProject()
    {
        if (!Directory.Exists(GameDir)) return null;
        foreach (string dir in Directory.GetDirectories(GameDir))
            if (Directory.GetFiles(dir, "*.csproj").Length > 0) return dir;
        return null;
    }

    static string Url(int port) { return "http://127.0.0.1:" + port + "/"; }

    static bool IsOurs(int port)
    {
        try
        {
            var req = (HttpWebRequest)WebRequest.Create(Url(port) + "api/ping");
            req.Timeout = 800;
            using (var res = req.GetResponse())
            using (var sr = new StreamReader(res.GetResponseStream()))
                return sr.ReadToEnd().Contains(APP);
        }
        catch { return false; }
    }

    static int ReadInt(string path)
    {
        try { return int.Parse(File.ReadAllText(path).Trim()); } catch { return 0; }
    }

    static void OpenUrl(string url)
    {
        try { Process.Start(new ProcessStartInfo(url) { UseShellExecute = true }); } catch { }
    }

    static void Message(string text)
    {
        Log("message: " + text);
        try
        {
            var psi = new ProcessStartInfo("mshta.exe", "\"javascript:alert('" + text.Replace("'", "").Replace("\n", "\\n") + "');close()\"") { UseShellExecute = false };
            Process.Start(psi);
        }
        catch { Console.WriteLine(text); }
    }

    static void Log(string line)
    {
        try { lock (Lock) File.AppendAllText(LogPath, DateTime.Now.ToString("s") + " " + line + Environment.NewLine); } catch { }
    }

    // ------------------------------------------------------------------ http
    static void Handle(Ctx ctx)
    {
        string path = ctx.Path;
        try
        {
            if (path.StartsWith("/api/")) Api(ctx, path.Substring(5), ctx.Method == "POST" ? Body(ctx) : null);
            else if (path.StartsWith("/content/")) ServeFile(ctx, Path.Combine(Project, "Content"), path.Substring(9));
            else ServeFile(ctx, Web, path == "/" ? "index.html" : path.TrimStart(new[] { '/' }));
        }
        catch (Exception e)
        {
            Log("error " + path + ": " + e);
            try { SendJson(ctx, J.Obj("ok", false, "error", e.Message), 500); } catch { }
        }
    }

    static Dictionary<string, object> Body(Ctx ctx)
    {
        string text = ctx.BodyText;
        return text.Trim().Length == 0 ? new Dictionary<string, object>() : (Dictionary<string, object>)J.Parse(text);
    }

    static readonly Dictionary<string, string> Mime = new Dictionary<string, string>
    {
        { ".html", "text/html; charset=utf-8" }, { ".js", "text/javascript; charset=utf-8" }, { ".css", "text/css; charset=utf-8" },
        { ".json", "application/json; charset=utf-8" }, { ".png", "image/png" }, { ".jpg", "image/jpeg" }, { ".svg", "image/svg+xml" },
        { ".wav", "audio/wav" }, { ".ogg", "audio/ogg" }, { ".mp3", "audio/mpeg" }, { ".woff2", "font/woff2" }, { ".ico", "image/x-icon" }
    };

    static void ServeFile(Ctx ctx, string baseDir, string rel)
    {
        rel = Uri.UnescapeDataString(rel).Replace('/', Path.DirectorySeparatorChar);
        string full = Path.GetFullPath(Path.Combine(baseDir, rel));
        if (!full.StartsWith(Path.GetFullPath(baseDir)) || !File.Exists(full)) { ctx.NotFound(); return; }
        string type;
        if (!Mime.TryGetValue(Path.GetExtension(full).ToLower(), out type)) type = "application/octet-stream";
        SendBytes(ctx, ReadShared(full), type, 200);
    }

    static void SendBytes(Ctx ctx, byte[] bytes, string type, int status)
    {
        ctx.Send(status, type, bytes);
    }

    static void SendJson(Ctx ctx, object obj, int status = 200)
    {
        SendBytes(ctx, Utf8.GetBytes(J.Write(obj)), "application/json; charset=utf-8", status);
    }

    static byte[] ReadShared(string path)
    {
        using (var fs = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete))
        using (var ms = new MemoryStream()) { fs.CopyTo(ms); return ms.ToArray(); }
    }

    static string ReadText(string path) { return Utf8.GetString(ReadShared(path)).TrimStart(new[] { '\uFEFF' }); }

    static string Hash(string text)
    {
        using (var sha = SHA1.Create())
            return BitConverter.ToString(sha.ComputeHash(Utf8.GetBytes(text.Replace("\r\n", "\n")))).Replace("-", "").Substring(0, 12);
    }

    static string S(Dictionary<string, object> b, string key, string fallback = "")
    {
        object v; return b != null && b.TryGetValue(key, out v) && v != null ? v.ToString() : fallback;
    }

    // ------------------------------------------------------------------ api
    static void Api(Ctx ctx, string name, Dictionary<string, object> body)
    {
        switch (name)
        {
            case "ping": SendJson(ctx, J.Obj("app", APP)); return;
            case "state": SendJson(ctx, State()); return;
            case "history": SendJson(ctx, LoadIndex()); return;
            case "snapshot":
                {
                    string f; ctx.Query.TryGetValue("f", out f); f = Path.GetFileName(f ?? "");
                    string full = Path.Combine(Mirror, f);
                    if (File.Exists(full)) SendBytes(ctx, ReadShared(full), "text/plain; charset=utf-8", 200);
                    else ctx.NotFound();
                    return;
                }
            case "project":
                File.WriteAllText(Path.Combine(Dash, "project.json"), S(body, "text"), Utf8);
                SendJson(ctx, J.Obj("ok", true)); return;
            case "generate": SendJson(ctx, Generate(body)); return;
            case "build": SendJson(ctx, BuildGame()); return;
            case "play": SendJson(ctx, PlayGame()); return;
            case "stop": StopGame(); SendJson(ctx, J.Obj("ok", true)); return;
            case "game": SendJson(ctx, J.Obj("running", Game != null && !Game.HasExited)); return;
            case "vs": SendJson(ctx, OpenVisualStudio()); return;
            case "explorer": SendJson(ctx, OpenFolder(S(body, "path"))); return;
            case "student":
                File.WriteAllText(Path.Combine(Dash, "student.json"), J.Write(body), Utf8);
                SendJson(ctx, J.Obj("ok", true)); return;
            case "export": SendJson(ctx, Export(body)); return;
            case "run": SendJson(ctx, RunExercise(S(body, "source"))); return;
            case "upload": SendJson(ctx, Upload(body)); return;
            case "quit":
                SendJson(ctx, J.Obj("ok", true));
                StopGame();
                try { File.Delete(Path.Combine(Dash, "port.txt")); } catch { }
                new Thread(() => { Thread.Sleep(300); Environment.Exit(0); }).Start();
                return;
        }
        ctx.NotFound();
    }

    // .cs files of the game + project.json + which files were edited by hand since the dashboard wrote them
    static object State()
    {
        var files = new List<object>();
        var mirrorFiles = new List<KeyValuePair<string, string>>();
        var generated = LoadGenerated();
        var edited = new List<object>();
        foreach (string full in Directory.GetFiles(Project, "*.cs", SearchOption.AllDirectories))
        {
            string rel = full.Substring(Project.Length + 1).Replace('\\', '/');
            if (Regex.IsMatch(rel, @"^(bin|obj|DebugTools)/")) continue;
            string content = ReadText(full);
            files.Add(J.Obj("path", rel, "modified", File.GetLastWriteTimeUtc(full).ToString("o"), "content", content));
            mirrorFiles.Add(new KeyValuePair<string, string>(rel, content));
            string h;
            if (generated.TryGetValue(rel, out h) && h != Hash(content)) edited.Add(rel);
        }
        int mirrorCount = UpdateMirror(mirrorFiles);
        string projectPath = Path.Combine(Dash, "project.json");
        string studentPath = Path.Combine(Dash, "student.json");
        var assets = new List<object>();
        string contentDir = Path.Combine(Project, "Content");
        if (Directory.Exists(contentDir))
            foreach (string f in Directory.GetFiles(contentDir))
                assets.Add(J.Obj("name", Path.GetFileName(f), "size", new FileInfo(f).Length));
        return J.Obj(
            "files", files,
            "project", File.Exists(projectPath) ? ReadText(projectPath) : null,
            "student", File.Exists(studentPath) ? J.Parse(ReadText(studentPath)) : null,
            "editedByHand", edited,
            "content", assets,
            "mirrorCount", mirrorCount,
            "gameRunning", Game != null && !Game.HasExited,
            "root", Root,
            "projectName", Path.GetFileName(Project));
    }

    static Dictionary<string, string> LoadGenerated()
    {
        var result = new Dictionary<string, string>();
        string path = Path.Combine(Dash, "generated.json");
        if (!File.Exists(path)) return result;
        var obj = J.Parse(ReadText(path)) as Dictionary<string, object>;
        if (obj != null) foreach (var kv in obj) result[kv.Key] = kv.Value.ToString();
        return result;
    }

    static bool TrashFile(string full, string rel)
    {
        try
        {
            string trash = Path.Combine(Engine, "trash", DateTime.Now.ToString("yyyyMMdd-HHmmss") + "_" + rel.Replace('/', '_'));
            Directory.CreateDirectory(Path.GetDirectoryName(trash));
            if (File.Exists(trash)) File.Delete(trash);
            File.Copy(full, trash);
            File.Delete(full);
            return true;
        }
        catch (Exception e) { Log("could not remove " + rel + ": " + e.Message); return false; }
    }

    // writes the files the dashboard generated; a file changed by hand since the last write is only overwritten with force
    static object Generate(Dictionary<string, object> body)
    {
        bool force = S(body, "force") == "True" || S(body, "force") == "true";
        var generated = LoadGenerated();
        var written = new List<object>();
        var conflicts = new List<object>();
        var removed = new List<object>();
        var list = body["files"] as List<object>;
        lock (Lock)
        {
            foreach (Dictionary<string, object> f in list)
            {
                string rel = S(f, "path").Replace('\\', '/');
                string text = S(f, "content");
                string full = Path.GetFullPath(Path.Combine(Project, rel));
                if (!full.StartsWith(Project)) continue;
                if (File.Exists(full))
                {
                    string now = ReadText(full);
                    if (Hash(now) == Hash(text)) { generated[rel] = Hash(text); continue; }
                    string h;
                    bool ours = generated.TryGetValue(rel, out h) && h == Hash(now);
                    if (!ours && !force) { conflicts.Add(rel); continue; }
                }
                Directory.CreateDirectory(Path.GetDirectoryName(full));
                File.WriteAllText(full, text.Replace("\r\n", "\n").Replace("\n", "\r\n"), new UTF8Encoding(true));
                generated[rel] = Hash(text);
                written.Add(rel);
            }
            if (S(body, "complete") == "True")
            {
                var now = new HashSet<string>();
                foreach (Dictionary<string, object> f in list) now.Add(S(f, "path").Replace('\\', '/'));
                // every file build made before and does not make now goes to the trash (a copy stays in the history)
                foreach (string rel in generated.Keys.ToList())
                {
                    if (now.Contains(rel)) continue;
                    string full = Path.Combine(Project, rel.Replace('/', Path.DirectorySeparatorChar));
                    if (File.Exists(full) && TrashFile(full, rel)) removed.Add(rel);
                    if (!File.Exists(full)) generated.Remove(rel);
                }
                // left-overs: a class file that asks GameSettings for a constant that no longer exists (an object that was deleted)
                var defined = new HashSet<string>();
                var texts = new Dictionary<string, string>();
                foreach (string full in Directory.GetFiles(Project, "*.cs", SearchOption.AllDirectories))
                {
                    string rel = full.Substring(Project.Length + 1).Replace('\\', '/');
                    if (Regex.IsMatch(rel, @"^(bin|obj|DebugTools)/")) continue;
                    string t = ReadText(full);
                    texts[rel] = t;
                    if (t.Contains("class GameSettings"))
                        foreach (Match m in Regex.Matches(t, @"\b([A-Za-z_][A-Za-z0-9_]*)\s*(=|\{|;|\(|=>)")) defined.Add(m.Groups[1].Value);
                }
                foreach (var kv in texts)
                {
                    if (now.Contains(kv.Key) || !Regex.IsMatch(kv.Key, @"^(GameObjects|Screens)/")) continue;
                    bool stale = false;
                    foreach (Match m in Regex.Matches(kv.Value, @"GameSettings\.([A-Za-z_][A-Za-z0-9_]*)"))
                        if (!defined.Contains(m.Groups[1].Value)) { stale = true; break; }
                    if (!stale) continue;
                    string full = Path.Combine(Project, kv.Key.Replace('/', Path.DirectorySeparatorChar));
                    if (TrashFile(full, kv.Key)) { removed.Add(kv.Key); generated.Remove(kv.Key); }
                }
            }
            var obj = new Dictionary<string, object>();
            foreach (var kv in generated) obj[kv.Key] = kv.Value;
            File.WriteAllText(Path.Combine(Dash, "generated.json"), J.Write(obj), Utf8);
        }
        return J.Obj("ok", conflicts.Count == 0, "written", written, "conflicts", conflicts, "removed", removed);
    }

    // ------------------------------------------------------------------ history (every version of every .cs file)
    static List<object> LoadIndex()
    {
        string p = Path.Combine(Mirror, "index.json");
        return File.Exists(p) ? (J.Parse(ReadText(p)) as List<object>) ?? new List<object>() : new List<object>();
    }

    static int UpdateMirror(List<KeyValuePair<string, string>> files)
    {
        lock (Lock)
        {
            var index = LoadIndex();
            var last = new Dictionary<string, string>();
            foreach (Dictionary<string, object> e in index) last[S(e, "path")] = S(e, "hash");
            bool changed = false;
            foreach (var f in files)
            {
                string h = Hash(f.Value), old;
                if (last.TryGetValue(f.Key, out old) && old == h) continue;
                string name = DateTime.Now.ToString("yyyyMMdd-HHmmss") + "__" + f.Key.Replace('/', '_').Replace('\\', '_');
                File.WriteAllText(Path.Combine(Mirror, name), f.Value, Utf8);
                index.Add(J.Obj("time", DateTime.Now.ToString("o"), "path", f.Key, "hash", h, "file", name));
                last[f.Key] = h; changed = true;
            }
            if (changed) File.WriteAllText(Path.Combine(Mirror, "index.json"), J.Write(index), Utf8);
            return index.Count;
        }
    }

    // ------------------------------------------------------------------ dotnet
    class ProcResult { public string Out = "", Err = ""; public int Code; public bool TimedOut; }

    static ProcResult Dotnet(string args, string dir, int timeoutMs)
    {
        var psi = new ProcessStartInfo("dotnet", args)
        {
            WorkingDirectory = dir, UseShellExecute = false, CreateNoWindow = true,
            RedirectStandardOutput = true, RedirectStandardError = true, RedirectStandardInput = true,
            StandardOutputEncoding = Utf8, StandardErrorEncoding = Utf8
        };
        var r = new ProcResult();
        Process p;
        try { p = Process.Start(psi); }
        catch (Exception e) { r.Code = -2; r.Err = "dotnet could not be started. Is the .NET 8 SDK installed? (" + e.Message + ")"; return r; }
        p.StandardInput.Close();
        var o = p.StandardOutput.ReadToEndAsync();
        var er = p.StandardError.ReadToEndAsync();
        r.TimedOut = !p.WaitForExit(timeoutMs);
        if (r.TimedOut) try { p.Kill(); } catch { }
        if (o.Wait(3000)) r.Out = o.Result;
        if (er.Wait(3000)) r.Err = er.Result;
        r.Code = r.TimedOut ? -1 : p.ExitCode;
        return r;
    }

    static List<object> Errors(string text)
    {
        var list = new List<object>();
        var seen = new HashSet<string>();
        foreach (Match m in Regex.Matches(text, @"^(.*?)\((\d+),(\d+)\): (error|warning) ([A-Z]+\d+): (.*?)(?: \[.*\])?$", RegexOptions.Multiline))
        {
            if (m.Groups[4].Value != "error") continue;
            string file = m.Groups[1].Value.Trim();
            int i = file.Replace('\\', '/').IndexOf(Path.GetFileName(Project) + "/");
            string rel = i >= 0 ? file.Replace('\\', '/').Substring(i + Path.GetFileName(Project).Length + 1) : Path.GetFileName(file);
            string key = rel + m.Groups[2].Value + m.Groups[6].Value;
            if (!seen.Add(key)) continue;
            list.Add(J.Obj("file", rel, "line", int.Parse(m.Groups[2].Value), "col", int.Parse(m.Groups[3].Value), "code", m.Groups[5].Value, "message", m.Groups[6].Value.Trim()));
        }
        return list;
    }

    static object BuildGame()
    {
        StopGame();
        var sw = Stopwatch.StartNew();
        var r = Dotnet("build -nologo -v q -clp:NoSummary", Project, 300000);
        string text = r.Out + "\n" + r.Err;
        var errors = Errors(text);
        bool ok = r.Code == 0 && errors.Count == 0;
        if (!ok) Log("build failed (" + r.Code + "): " + (text.Length > 6000 ? text.Substring(text.Length - 6000) : text));
        string hint = Regex.IsMatch(text, "being used by another process|MSB3027|MSB3021") ? "A file of the game is locked: is the game still running? Close it and press Play again." : "";
        return J.Obj("ok", ok, "hint", hint, "errors", errors, "output", ok ? "" : text, "ms", sw.ElapsedMilliseconds);
    }

    static object PlayGame()
    {
        var build = (Dictionary<string, object>)BuildGame();
        if (!(bool)build["ok"]) return build;
        string exe = Directory.GetFiles(Path.Combine(Project, "bin"), Path.GetFileName(Project) + ".exe", SearchOption.AllDirectories)
            .OrderByDescending(File.GetLastWriteTimeUtc).FirstOrDefault();
        string dll = exe == null ? Directory.GetFiles(Path.Combine(Project, "bin"), Path.GetFileName(Project) + ".dll", SearchOption.AllDirectories)
            .OrderByDescending(File.GetLastWriteTimeUtc).FirstOrDefault() : null;
        if (exe == null && dll == null) { build["ok"] = false; build["output"] = "Built, but the game .exe was not found in bin."; return build; }
        var psi = exe != null ? new ProcessStartInfo(exe) : new ProcessStartInfo("dotnet", "\"" + dll + "\"");
        psi.WorkingDirectory = Path.GetDirectoryName(exe ?? dll);
        psi.UseShellExecute = false;
        Game = Process.Start(psi);
        build["started"] = true;
        return build;
    }

    static void StopGame()
    {
        try { if (Game != null && !Game.HasExited) Game.Kill(); } catch { }
        Game = null;
    }

    static object OpenVisualStudio()
    {
        string sln = Directory.GetFiles(GameDir, "*.sln").FirstOrDefault();
        if (sln == null) return J.Obj("ok", false, "error", "No .sln file in .engine_room\\game.");
        try { Process.Start(new ProcessStartInfo(sln) { UseShellExecute = true }); return J.Obj("ok", true); }
        catch (Exception e) { return J.Obj("ok", false, "error", "Windows could not open the .sln: " + e.Message); }
    }

    static object OpenFolder(string path)
    {
        if (string.IsNullOrEmpty(path)) path = Root;
        string downloads = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), "Downloads");
        string full = Path.GetFullPath(path);
        if (!full.StartsWith(Root) && !full.StartsWith(downloads)) return J.Obj("ok", false);
        string args = File.Exists(full) ? "/select,\"" + full + "\"" : "\"" + full + "\"";
        try { Process.Start(new ProcessStartInfo("explorer.exe", args) { UseShellExecute = true }); return J.Obj("ok", true); }
        catch (Exception e) { return J.Obj("ok", false, "error", e.Message); }
    }

    // ------------------------------------------------------------------ export for LEHO
    // name like 1DAE17_PD1Game_FINAL_Lastname_Firstname: a folder with the .sln and the game project, zipped
    static string Clean(string s)
    {
        s = (s ?? "").Trim();
        s = Regex.Replace(s, @"\s+", "-");
        return Regex.Replace(s, @"[^A-Za-z0-9\-À-ž]", "");
    }

    static object Export(Dictionary<string, object> b)
    {
        string prefix = Clean(S(b, "prefix", "1DAE")) + Clean(S(b, "group"));
        string name = prefix + "_PD1Game_" + Clean(S(b, "version", "FINAL")) + "_" + Clean(S(b, "lastName")) + "_" + Clean(S(b, "firstName"));
        if (name.Contains("__") || name.EndsWith("_")) return J.Obj("ok", false, "error", "Fill in every field.");

        string outDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), "Downloads");
        if (!Directory.Exists(outDir)) outDir = Root;
        Directory.CreateDirectory(outDir);
        string zipPath = Path.Combine(outDir, name + ".zip");
        if (File.Exists(zipPath)) File.Delete(zipPath);

        var files = new List<string>();
        using (var zip = new ZipWriter(zipPath))
        {
            foreach (string sln in Directory.GetFiles(GameDir, "*.sln"))
            {
                zip.AddFile(name + "/" + Path.GetFileName(sln), sln);
                files.Add(Path.GetFileName(sln));
            }
            string projName = Path.GetFileName(Project);
            foreach (string full in Directory.GetFiles(Project, "*", SearchOption.AllDirectories))
            {
                string rel = full.Substring(Project.Length + 1).Replace('\\', '/');
                if (Regex.IsMatch(rel, @"(^|/)(bin|obj|DebugTools|\.vs)/") || rel.EndsWith(".user")) continue;
                string entry = name + "/" + projName + "/" + rel;
                if (rel.EndsWith(".csproj")) zip.Add(entry, Utf8.GetBytes(CleanCsproj(ReadText(full))));
                else zip.Add(entry, ReadShared(full));
                files.Add(projName + "/" + rel);
            }
        }
        File.WriteAllText(Path.Combine(Dash, "student.json"), J.Write(b), Utf8);
        return J.Obj("ok", true, "name", name, "zip", zipPath, "folder", outDir, "files", files);
    }

    // removes everything that only exists for the dashboard (Harmony, the tracer)
    static string CleanCsproj(string text)
    {
        text = Regex.Replace(text, @"\s*<!--[^>]*?dashboard[\s\S]*?-->", "", RegexOptions.IgnoreCase);
        text = Regex.Replace(text, @"\s*<ItemGroup Condition=""'\$\(Configuration\)' == 'Debug'"">[\s\S]*?</ItemGroup>", "");
        text = Regex.Replace(text, @"\s*<ItemGroup Condition=""'\$\(Configuration\)' != 'Debug'"">[\s\S]*?</ItemGroup>", "");
        return text;
    }

    // ------------------------------------------------------------------ assets
    static object Upload(Dictionary<string, object> b)
    {
        string name = Path.GetFileName(S(b, "name"));
        string ext = Path.GetExtension(name).ToLower();
        if (ext != ".png" && ext != ".wav") return J.Obj("ok", false, "error", "Only .png and .wav files.");
        string contentDir = Path.Combine(Project, "Content");
        File.WriteAllBytes(Path.Combine(contentDir, name), Convert.FromBase64String(S(b, "data")));
        string mgcb = Path.Combine(contentDir, "Content.mgcb");
        string text = ReadText(mgcb);
        if (!text.Contains("#begin " + name))
        {
            string block = ext == ".png"
                ? "#begin " + name + "\n/importer:TextureImporter\n/processor:TextureProcessor\n/processorParam:ColorKeyColor=255,0,255,255\n/processorParam:ColorKeyEnabled=True\n/processorParam:GenerateMipmaps=False\n/processorParam:PremultiplyAlpha=True\n/processorParam:ResizeToPowerOfTwo=False\n/processorParam:MakeSquare=False\n/processorParam:TextureFormat=Color\n/build:" + name + "\n\n"
                : "#begin " + name + "\n/importer:WavImporter\n/processor:SoundEffectProcessor\n/processorParam:Quality=Best\n/build:" + name + "\n\n";
            text = text.TrimEnd() + "\n\n" + block;
            File.WriteAllText(mgcb, text.Replace("\r\n", "\n").Replace("\n", "\r\n"), Utf8);
        }
        return J.Obj("ok", true, "name", name);
    }

    // ------------------------------------------------------------------ C# exercises (Learn section)
    static object RunExercise(string source)
    {
        string csproj = Path.Combine(Runner, "Runner.csproj");
        if (!File.Exists(csproj))
            File.WriteAllText(csproj, "<Project Sdk=\"Microsoft.NET.Sdk\">\n  <PropertyGroup>\n    <OutputType>Exe</OutputType>\n    <TargetFramework>net8.0</TargetFramework>\n    <ImplicitUsings>enable</ImplicitUsings>\n    <Nullable>disable</Nullable>\n    <NoWarn>CS0168;CS0219;CS8321;CS0162;CS1998</NoWarn>\n    <AssemblyName>Runner</AssemblyName>\n  </PropertyGroup>\n</Project>\n", Utf8);
        lock (Runner)
        {
            File.WriteAllText(Path.Combine(Runner, "Program.cs"), source, Utf8);
            var sw = Stopwatch.StartNew();
            var b = Dotnet("build -nologo -v q -clp:NoSummary", Runner, 120000);
            long buildMs = sw.ElapsedMilliseconds;
            string text = b.Out + "\n" + b.Err;
            var errors = Errors(text);
            if (b.Code != 0 || errors.Count > 0)
                return J.Obj("ok", false, "stage", "compile", "errors", errors, "output", text, "ms", buildMs);
            sw.Restart();
            var r = Dotnet("bin/Debug/net8.0/Runner.dll", Runner, 8000);
            return J.Obj("ok", !r.TimedOut && r.Code == 0, "stage", "run", "output", r.Out, "stderr", r.Err,
                "timedOut", r.TimedOut, "exitCode", r.Code, "ms", sw.ElapsedMilliseconds, "buildMs", buildMs);
        }
    }
}
