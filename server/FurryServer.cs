// เซิร์ฟเวอร์ห้องของ Furry Vanguard ไฟล์เดียวจบ
// ทำสองอย่าง: ส่งไฟล์เกม และรับส่งข้อความระหว่างผู้เล่นในห้องเดียวกันด้วยรหัส 5 ตัว
// ใช้: FurryServer.exe [พอร์ต] [lan]   ไม่ใส่ lan = เปิดเฉพาะในเครื่องนี้
using System;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;

class Member { public int Id; public string Key; public DateTime Seen; public int Polls; public long Ack; public bool Gone; }
class Msg { public long Seq; public int From; public string Text; }
class Room
{
    public string Code; public bool Locked; public long Seq; public int NextId = 1; public DateTime Used = DateTime.UtcNow;
    public List<Member> All = new List<Member>(); public List<Msg> Log = new List<Msg>(); public int Bytes;
    public int Host { get { foreach (var m in All) if (!m.Gone) return m.Id; return 0; } }
    public int Live { get { int n = 0; foreach (var m in All) if (!m.Gone) n++; return n; } }
    public void Add(int from, string text) { Log.Add(new Msg { Seq = ++Seq, From = from, Text = text }); Bytes += text.Length; Used = DateTime.UtcNow; Monitor.PulseAll(this); }
    public void Trim()
    {
        if (!Locked) return; long min = long.MaxValue; foreach (var m in All) if (!m.Gone && m.Ack < min) min = m.Ack;
        int n = 0; while (n < Log.Count && Log[n].Seq <= min) { Bytes -= Log[n].Text.Length; n++; } if (n > 0) Log.RemoveRange(0, n);
    }
}
class Fail : Exception { public int Code; public Fail(int code, string err) : base(err) { Code = code; } }

static class FurryServer
{
    const int Seats = 6, MaxRooms = 200, MaxBody = 512 * 1024, MaxLog = 8 * 1024 * 1024, HoldMs = 20000, GoneSec = 25, MaxConn = 1600;
    const string Abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    static readonly Dictionary<string, Room> Rooms = new Dictionary<string, Room>();
    static readonly Dictionary<string, KeyValuePair<string, byte[]>> Zip = new Dictionary<string, KeyValuePair<string, byte[]>>();
    static readonly Dictionary<string, string> Types = new Dictionary<string, string> { { ".html", "text/html; charset=utf-8" }, { ".js", "text/javascript; charset=utf-8" }, { ".css", "text/css; charset=utf-8" }, { ".jpg", "image/jpeg" }, { ".png", "image/png" }, { ".webp", "image/webp" }, { ".hdr", "application/octet-stream" }, { ".woff2", "font/woff2" }, { ".svg", "image/svg+xml" } };
    static readonly RNGCryptoServiceProvider Rnd = new RNGCryptoServiceProvider();
    static string Root; static int Conns;

    static int Main(string[] a)
    {
        int port = 8140; bool lan = false; foreach (var s in a) { int p; if (int.TryParse(s, out p)) port = p; else if (s == "lan") lan = true; }
        var env = Environment.GetEnvironmentVariable("PORT"); int ep; if (a.Length == 0 && int.TryParse(env, out ep)) { port = ep; lan = true; }
        Root = Path.GetFullPath(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "..")).TrimEnd(Path.DirectorySeparatorChar) + Path.DirectorySeparatorChar;
        if (!File.Exists(Root + "index.html")) { Console.WriteLine("index.html not found next to the server folder"); return 1; }
        var l = new TcpListener(lan ? IPAddress.Any : IPAddress.Loopback, port); try { l.Start(256); } catch (SocketException e) { Console.WriteLine("Port " + port + " is not available: " + e.Message); return 1; }
        Console.WriteLine("FURRY VANGUARD  room server"); Console.WriteLine("  http://localhost:" + port + "/");
        if (lan) try { foreach (var ip in Dns.GetHostEntry(Dns.GetHostName()).AddressList) if (ip.AddressFamily == AddressFamily.InterNetwork) Console.WriteLine("  http://" + ip + ":" + port + "/"); } catch (SocketException) { }
        Console.WriteLine("Close this window to stop.");
        Spawn(Sweep);
        while (true) { var c = l.AcceptTcpClient(); if (Interlocked.Increment(ref Conns) > MaxConn) { Interlocked.Decrement(ref Conns); c.Close(); continue; } Spawn(delegate { try { Serve(c); } catch (Exception) { } finally { c.Close(); Interlocked.Decrement(ref Conns); } }); }
    }
    static void Spawn(ThreadStart f) { new Thread(f, 256 * 1024) { IsBackground = true }.Start(); }

    // ---------- HTTP
    static void Serve(TcpClient c)
    {
        c.NoDelay = true; c.ReceiveTimeout = 30000; c.SendTimeout = 60000; var s = c.GetStream(); var buf = new byte[16384]; int have = 0;
        while (true)
        {
            int end; while ((end = Find(buf, have)) < 0) { if (have == buf.Length) return; int n = s.Read(buf, have, buf.Length - have); if (n <= 0) return; have += n; }
            var head = Encoding.ASCII.GetString(buf, 0, end).Split(new[] { "\r\n" }, StringSplitOptions.None); var first = head[0].Split(' '); if (first.Length != 3) return;
            var h = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase); for (int i = 1; i < head.Length; i++) { int k = head[i].IndexOf(':'); if (k > 0) h[head[i].Substring(0, k).Trim()] = head[i].Substring(k + 1).Trim(); }
            string v; if (h.ContainsKey("Transfer-Encoding")) { Send(s, 411, "text/plain", null, new byte[0], false, false); return; }
            int len = 0; if (h.TryGetValue("Content-Length", out v) && (!int.TryParse(v, out len) || len < 0 || len > MaxBody)) { Send(s, 413, "text/plain", null, new byte[0], false, false); return; }
            var body = new byte[len]; int got = Math.Min(len, have - end - 4); Buffer.BlockCopy(buf, end + 4, body, 0, got); int rest = have - end - 4 - got; if (rest > 0) Buffer.BlockCopy(buf, end + 4 + got, buf, 0, rest); have = rest;
            while (got < len) { int n = s.Read(body, got, len - got); if (n <= 0) return; got += n; }
            bool keep = !(h.TryGetValue("Connection", out v) && v.Equals("close", StringComparison.OrdinalIgnoreCase)); string path = first[1]; int q = path.IndexOf('?'); if (q >= 0) path = path.Substring(0, q);
            try { path = Uri.UnescapeDataString(path); } catch (UriFormatException) { return; }
            if (path.StartsWith("/api/")) Api(s, first[0], path.Substring(5).Split('/'), Encoding.UTF8.GetString(body), keep);
            else if (first[0] == "GET" || first[0] == "HEAD") Files(s, path, h, first[0] == "HEAD", keep);
            else Send(s, 405, "text/plain", null, new byte[0], false, keep);
            if (!keep) return;
        }
    }
    static int Find(byte[] b, int n) { for (int i = 3; i < n; i++) if (b[i] == 10 && b[i - 1] == 13 && b[i - 2] == 10 && b[i - 3] == 13) return i - 3; return -1; }
    static void Send(Stream s, int code, string type, string extra, byte[] body, bool headOnly, bool keep)
    {
        var h = Encoding.ASCII.GetBytes("HTTP/1.1 " + code + (code < 400 ? " OK" : " Error") + "\r\nContent-Type: " + type + "\r\nContent-Length: " + body.Length + "\r\nX-Content-Type-Options: nosniff\r\n" + extra + (keep ? "" : "Connection: close\r\n") + "\r\n");
        s.Write(h, 0, h.Length); if (!headOnly) s.Write(body, 0, body.Length); s.Flush();
    }

    // ---------- ไฟล์เกม ส่งเฉพาะ index.html และโฟลเดอร์ js css art
    static void Files(Stream s, string path, Dictionary<string, string> h, bool headOnly, bool keep)
    {
        if (path == "/") path = "/index.html"; string type, full = null; bool ok = path == "/index.html" || path.StartsWith("/js/") || path.StartsWith("/css/") || path.StartsWith("/art/");
        foreach (char ch in path) if (!(ch >= 'a' && ch <= 'z' || ch >= 'A' && ch <= 'Z' || ch >= '0' && ch <= '9' || ch == '/' || ch == '.' || ch == '-' || ch == '_')) ok = false;
        if (path.Contains("..") || !Types.TryGetValue(Path.GetExtension(path).ToLowerInvariant(), out type)) { ok = false; type = null; }
        if (ok) { full = Path.GetFullPath(Root + path.Substring(1).Replace('/', Path.DirectorySeparatorChar)); ok = full.StartsWith(Root, StringComparison.OrdinalIgnoreCase) && File.Exists(full); }
        if (!ok) { Send(s, 404, "text/plain", null, Encoding.ASCII.GetBytes("Not found"), headOnly, keep); return; }
        var fi = new FileInfo(full); string tag = "\"" + fi.LastWriteTimeUtc.Ticks.ToString("x") + "-" + fi.Length.ToString("x") + "\"", v, extra = "ETag: " + tag + "\r\nCache-Control: no-cache\r\n";
        if (h.TryGetValue("If-None-Match", out v) && v.Contains(tag)) { var n = Encoding.ASCII.GetBytes("HTTP/1.1 304 Not Modified\r\n" + extra + "\r\n"); s.Write(n, 0, n.Length); return; }
        byte[] data; if (type.StartsWith("text/") && h.TryGetValue("Accept-Encoding", out v) && v.Contains("gzip")) { data = Gz(full, tag); extra += "Content-Encoding: gzip\r\nVary: Accept-Encoding\r\n"; } else data = File.ReadAllBytes(full);
        Send(s, 200, type, extra, data, headOnly, keep);
    }
    static byte[] Gz(string f, string tag)
    {
        lock (Zip) { KeyValuePair<string, byte[]> z; if (Zip.TryGetValue(f, out z) && z.Key == tag) return z.Value; }
        var o = new MemoryStream(); using (var g = new GZipStream(o, CompressionLevel.Fastest)) { var b = File.ReadAllBytes(f); g.Write(b, 0, b.Length); } var r = o.ToArray(); lock (Zip) Zip[f] = new KeyValuePair<string, byte[]>(tag, r); return r;
    }

    // ---------- ห้อง
    static void Api(Stream s, string method, string[] p, string body, bool keep)
    {
        string r; int code = 200; try { r = Do(method, p, body); } catch (Fail e) { code = e.Code; r = "{\"err\":\"" + e.Message + "\"}"; }
        Send(s, code, "application/json; charset=utf-8", "Cache-Control: no-store\r\n", Encoding.UTF8.GetBytes(r), false, keep);
    }
    static string Do(string method, string[] p, string body)
    {
        if (p[0] == "ping") return "{\"ok\":1}";
        if (p[0] == "create" && method == "POST") { var r = new Room(); lock (Rooms) { if (Rooms.Count >= MaxRooms) throw new Fail(503, "busy"); do { r.Code = Code(); } while (Rooms.ContainsKey(r.Code)); Rooms[r.Code] = r; } return Join(r, body); }
        if (p[0] == "join" && method == "POST" && p.Length == 2) return Join(Get(p[1]), body);
        if (p.Length < 3) throw new Fail(404, "none"); var room = Get(p[1]);
        lock (room)
        {
            Member m = null; foreach (var x in room.All) if (Same(x.Key, p[2])) m = x; if (m == null || m.Gone) throw new Fail(404, "none"); m.Seen = DateTime.UtcNow;
            if (p[0] == "send" && method == "POST") { if (body.Length == 0 || body[0] != '{') throw new Fail(400, "bad"); if (room.Bytes + body.Length > MaxLog) throw new Fail(429, "slow"); room.Add(m.Id, body); return "{\"ok\":1}"; }
            if (p[0] == "lock" && method == "POST") { if (room.Host == m.Id) room.Locked = true; return "{\"ok\":1}"; }
            if (p[0] == "leave" && method == "POST") { Drop(room, m); return "{\"ok\":1}"; }
            long since; if (p[0] != "poll" || p.Length != 4 || !long.TryParse(p[3], out since)) throw new Fail(404, "none");
            if (since > m.Ack) { m.Ack = since; room.Trim(); } m.Polls++; var until = DateTime.UtcNow.AddMilliseconds(HoldMs);
            try { while (room.Seq <= since && !m.Gone) { int ms = (int)(until - DateTime.UtcNow).TotalMilliseconds; if (ms <= 0 || !Monitor.Wait(room, ms)) break; } } finally { m.Polls--; m.Seen = DateTime.UtcNow; }
            if (m.Gone) throw new Fail(404, "none"); var b = new StringBuilder("{\"host\":" + room.Host + ",\"on\":["); int n = 0; foreach (var x in room.All) if (!x.Gone) b.Append(n++ > 0 ? "," : "").Append(x.Id); b.Append("],\"msgs\":["); n = 0;
            foreach (var g in room.Log) if (g.Seq > since) { b.Append(n++ > 0 ? "," : "").Append('[').Append(g.Seq).Append(',').Append(g.From).Append(','); Quote(b, g.Text); b.Append(']'); } return b.Append("]}").ToString();
        }
    }
    static string Join(Room r, string body)
    {
        string name = "", deck = "CI"; try { var o = new JavaScriptSerializer { MaxJsonLength = 2000 }.DeserializeObject(body) as Dictionary<string, object>; if (o != null) { object v; if (o.TryGetValue("name", out v) && v is string) name = (string)v; if (o.TryGetValue("deck", out v) && v is string) deck = (string)v; } } catch (ArgumentException) { } catch (InvalidOperationException) { }
        if (name.Length > 12) name = name.Substring(0, 12); if (deck.Length > 2) deck = "CI";
        lock (r)
        {
            if (r.Locked) throw new Fail(409, "started"); if (r.Live >= Seats) throw new Fail(409, "full"); var m = new Member { Id = r.NextId++, Key = Token(), Seen = DateTime.UtcNow }; r.All.Add(m);
            var b = new StringBuilder("{\"t\":\"join\",\"id\":" + m.Id + ",\"info\":{\"name\":"); Quote(b, name); b.Append(",\"deck\":"); Quote(b, deck); r.Add(0, b.Append("}}").ToString());
            return "{\"code\":\"" + r.Code + "\",\"id\":" + m.Id + ",\"key\":\"" + m.Key + "\"}";
        }
    }
    static Room Get(string code) { Room r; lock (Rooms) if (code.Length != 5 || !Rooms.TryGetValue(code.ToUpperInvariant(), out r)) throw new Fail(404, "none"); return r; }
    static void Drop(Room r, Member m) { if (m.Gone) return; m.Gone = true; r.Add(0, "{\"t\":\"gone\",\"id\":" + m.Id + "}"); r.Trim(); }
    static void Sweep()
    {
        while (true)
        {
            Thread.Sleep(2000); List<Room> L; lock (Rooms) L = new List<Room>(Rooms.Values); var now = DateTime.UtcNow;
            foreach (var r in L) { bool dead; lock (r) { foreach (var m in r.All.ToArray()) if (!m.Gone && m.Polls == 0 && (now - m.Seen).TotalSeconds > GoneSec) Drop(r, m); dead = r.Live == 0 && (now - r.Used).TotalSeconds > 5 || (now - r.Used).TotalHours > 1; if (dead) foreach (var m in r.All) if (!m.Gone) { m.Gone = true; Monitor.PulseAll(r); } } if (dead) lock (Rooms) Rooms.Remove(r.Code); }
        }
    }
    static string Code() { var b = new byte[5]; var c = new char[5]; lock (Rnd) for (int i = 0; i < 5; i++) { do { Rnd.GetBytes(b); } while (b[0] >= 248); c[i] = Abc[b[0] % 31]; } return new string(c); }
    static string Token() { var b = new byte[16]; lock (Rnd) Rnd.GetBytes(b); return BitConverter.ToString(b).Replace("-", ""); }
    static bool Same(string a, string b) { if (a.Length != b.Length) return false; int d = 0; for (int i = 0; i < a.Length; i++) d |= a[i] ^ b[i]; return d == 0; }
    static void Quote(StringBuilder b, string s) { b.Append('"'); foreach (char c in s) { if (c == '"' || c == '\\') b.Append('\\').Append(c); else if (c < 32 || c == '\u2028' || c == '\u2029' || c == '<') b.Append("\\u").Append(((int)c).ToString("x4")); else b.Append(c); } b.Append('"'); }
}
