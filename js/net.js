// สายส่งข้อความของห้อง: ห้องที่ต่อเซิร์ฟเวอร์ไม่ได้ส่งในเครื่อง ห้องออนไลน์ส่งผ่านเซิร์ฟเวอร์ห้อง
(function () {
  const FV = window.FV;
  // ข้อความทุกอันมีหน้าตา { f: คนส่ง, t: ชนิด, ... } ทุกเครื่องได้ลำดับเดียวกัน
  class LocalNet {
    constructor(info) { this.id = 1; this.host = 1; this.on = [1]; this.onmsg = null; this.solo = true; this.code = 'OFFLINE'; this.info = info }
    listen(f) { this.onmsg = f; if (this.info) { const info = this.info; this.info = null; f({ t: 'join', id: 1, f: 0, info }) } }
    lock() { }
    send(t, d) { const m = JSON.parse(JSON.stringify({ ...d, t, f: 1 })); setTimeout(() => this.onmsg && this.onmsg(m), 0) }
    leave() { this.onmsg = null }
  }
  const call = async (path, body, ms = 12000) => {
    const c = new AbortController(), k = setTimeout(() => c.abort(), ms); try { const r = await fetch('api/' + path, { method: body === undefined ? 'GET' : 'POST', body, signal: c.signal, cache: 'no-store' }); const j = await r.json(); if (!r.ok) throw Object.assign(new Error(j.err || 'http'), { code: j.err || 'http' }); return j } finally { clearTimeout(k) }
  };
  class RoomNet {
    constructor(j) { Object.assign(this, { code: j.code, id: j.id, key: j.key, first: j.first, host: 0, on: [], onmsg: null, onlost: null, seq: 0, q: [], busy: false, dead: false, fail: 0, hold: [] }); this.poll() }
    static async ping() { if (!/^http/.test(location.protocol)) return false; try { const j = await call("ping", undefined, 9000); RoomNet.web = !!j.ws; return j.ok === 1 } catch (e) { return false } }
    static async create(info) { if (RoomNet.web) return WebNet.open({ o: "create", info }); return new RoomNet(await call('create', JSON.stringify(info))) }
    static async join(code, info) { if (RoomNet.web) return WebNet.open({ o: "join", code, info }); return new RoomNet(await call('join/' + encodeURIComponent(code), JSON.stringify(info))) }
    send(t, d) { if (this.dead) return; this.q.push(JSON.stringify({ ...d, t })); this.pump() }
    async pump() {
      if (this.busy) return; this.busy = true; while (this.q.length && !this.dead) { try { await call(`send/${this.code}/${this.key}`, this.q[0]); this.q.shift(); this.fail = 0 } catch (e) { if (this.bad(e)) break; await new Promise(r => setTimeout(r, 700)) } } this.busy = false;
    }
    bad(e) { if (e.code === 'none' || ++this.fail > 14) { this.close(); return true } return false }
    async poll() {
      while (!this.dead) {
        try {
          const j = await call(`poll/${this.code}/${this.key}/${this.seq}`, undefined, 32000); if (this.dead) return; this.fail = 0; this.crew(j);
          for (const [s, f, x] of j.msgs) { this.seq = s; this.feed(f, x) }
        } catch (e) { if (this.bad(e)) return; await new Promise(r => setTimeout(r, 900)) }
      }
    }
    // รายชื่อว่างแปลว่าเซิร์ฟเวอร์เพิ่งเริ่มใหม่และยังไม่รู้ว่าใครอยู่ ให้ใช้รายชื่อเดิมต่อไปก่อน
    crew(j) { if (Array.isArray(j.on) && j.on.length) { this.on = j.on; this.host = j.host || j.on[0] } }
    feed(f, x) { let m; try { m = JSON.parse(x) } catch (e) { return } if (!m || typeof m !== "object") return; m.f = f; if ((m.t === "join" || m.t === "gone") && f) return; if (this.onmsg) { while (this.hold.length) this.give(this.hold.shift()); this.give(m) } else this.hold.push(m) }
    give(m) { try { this.onmsg(m) } catch (e) { console.error(e) } }
    listen(f) { this.onmsg = f; while (this.hold.length) this.give(this.hold.shift()) }
    lock() { call(`lock/${this.code}/${this.key}`, '').catch(() => { }) }
    close() { if (this.dead) return; this.dead = true; if (this.onlost) this.onlost() }
    leave() { if (this.dead) return; this.dead = true; this.onmsg = null; try { navigator.sendBeacon(`api/leave/${this.code}/${this.key}`, '') } catch (e) { } }
  }
  // บนเว็บ (Vercel) ใช้ WebSocket แทน ต่อใหม่เองเมื่อสายหลุดหรือครบเวลา ข้อความที่ยังไม่ยืนยันจะถูกส่งซ้ำ
  const dial = hello => new Promise((ok, no) => {
    const u = new URL("api/room", location.href); u.protocol = u.protocol === "https:" ? "wss:" : "ws:"; u.search = u.hash = ""; const w = new WebSocket(u), bad = c => { clearTimeout(k); w.onclose = w.onmessage = null; w.close(); no(Object.assign(new Error(c), { code: c })) }, k = setTimeout(() => bad("net"), 10000);
    w.onopen = () => w.send(JSON.stringify(hello)); w.onclose = () => bad("net"); w.onmessage = e => { const j = JSON.parse(e.data); if (j.o !== "ok") return bad(j.err || "net"); clearTimeout(k); w.onclose = null; w.pre = []; w.onmessage = e => w.pre.push(e); ok({ w, j }) };
  });
  class WebNet extends RoomNet {
    static async open(hello) { const { w, j } = await dial(hello); return new WebNet({ code: j.code, id: j.id, key: j.key, first: w }) }
    poll() { this.n = 0; this.use(this.first); this.first = null; this.watch = setInterval(() => { if (this.dead) return clearInterval(this.watch); const t = performance.now(); if (t - this.heard > 26000) this.redial(); else if (t - this.born > 230000) this.redial(true) }, 1000) }
    use(w) {
      const old = this.w; this.w = w; this.heard = this.born = performance.now(); w.onmessage = e => { this.heard = performance.now(); this.take(JSON.parse(e.data)) }; w.onclose = () => { if (this.w === w) this.redial() }; for (const e of w.pre) w.onmessage(e); w.pre = null; for (const x of this.q) w.send(x[1]); if (old) { old.onclose = null; setTimeout(() => old.close(), 1500) } if (w.readyState > 1) this.redial();
    }
    async redial() {
      if (this.ring || this.dead) return; this.ring = true; const t = performance.now();
      try { for (let i = 0; !this.dead; i++) { try { const { w } = await dial({ o: "resume", code: this.code, key: this.key, since: this.seq }); if (this.dead) return w.close(); this.ring = false; return this.use(w) } catch (e) { if (e.code === "none" || performance.now() - t > 40000) return this.close(); await new Promise(r => setTimeout(r, Math.min(3000, 300 * 2 ** i))) } } } finally { this.ring = false }
    }
    take(j) {
      if (this.dead) return; if (j.o === "ack") { while (this.q.length && this.q[0][0] <= j.n) this.q.shift(); return } if (j.o === "err") return this.close(); if (j.o !== "msgs") { if (this.onbeat) this.onbeat(); return } this.crew(j);
      for (const [s, f, x] of j.msgs) if (s > this.seq) { this.seq = s; this.feed(f, x) }
    }
    send(t, d) { if (this.dead) return; const n = ++this.n, s = JSON.stringify({ o: "send", n, x: JSON.stringify({ ...d, t }) }); this.q.push([n, s]); this.say(s) }
    say(s) { if (this.w && this.w.readyState === 1) this.w.send(s) }
    lock() { const n = ++this.n, s = JSON.stringify({ o: "lock", n }); this.q.push([n, s]); this.say(s) }
    close() { super.close(); clearInterval(this.watch); if (this.w) { this.w.onclose = null; this.w.close() } }
    leave() { if (this.dead) return; this.dead = true; this.onmsg = null; clearInterval(this.watch); const w = this.w; if (w) { w.onclose = null; this.say(JSON.stringify({ o: "leave" })); setTimeout(() => w.close(), 1500) } }
  }
  FV.LocalNet = LocalNet; FV.RoomNet = RoomNet;
})();
