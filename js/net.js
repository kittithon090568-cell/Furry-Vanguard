// สายส่งข้อความของห้อง: เล่นคนเดียวส่งในเครื่อง เล่นหลายคนส่งผ่านเซิร์ฟเวอร์ห้อง
(function () {
  const FV = window.FV;
  // ข้อความทุกอันมีหน้าตา { f: คนส่ง, t: ชนิด, ... } ทุกเครื่องได้ลำดับเดียวกัน
  class LocalNet {
    constructor() { this.id = 1; this.host = 1; this.on = [1]; this.onmsg = null; this.solo = true }
    send(t, d) { const m = JSON.parse(JSON.stringify({ ...d, t, f: 1 })); setTimeout(() => this.onmsg && this.onmsg(m), 0) }
    leave() { this.onmsg = null }
  }
  const call = async (path, body, ms = 12000) => {
    const c = new AbortController(), k = setTimeout(() => c.abort(), ms); try { const r = await fetch('api/' + path, { method: body === undefined ? 'GET' : 'POST', body, signal: c.signal, cache: 'no-store' }); const j = await r.json(); if (!r.ok) throw Object.assign(new Error(j.err || 'http'), { code: j.err || 'http' }); return j } finally { clearTimeout(k) }
  };
  class RoomNet {
    constructor(j) { Object.assign(this, { code: j.code, id: j.id, key: j.key, host: 0, on: [], onmsg: null, onlost: null, seq: 0, q: [], busy: false, dead: false, fail: 0, hold: [] }); this.poll() }
    static async ping() { if (!/^http/.test(location.protocol)) return false; try { return (await call('ping', undefined, 4000)).ok === 1 } catch (e) { return false } }
    static async create(info) { return new RoomNet(await call('create', JSON.stringify(info))) }
    static async join(code, info) { return new RoomNet(await call('join/' + encodeURIComponent(code), JSON.stringify(info))) }
    send(t, d) { if (this.dead) return; this.q.push(JSON.stringify({ ...d, t })); this.pump() }
    async pump() {
      if (this.busy) return; this.busy = true; while (this.q.length && !this.dead) { try { await call(`send/${this.code}/${this.key}`, this.q[0]); this.q.shift(); this.fail = 0 } catch (e) { if (this.bad(e)) break; await new Promise(r => setTimeout(r, 700)) } } this.busy = false;
    }
    bad(e) { if (e.code === 'none' || ++this.fail > 14) { this.close(); return true } return false }
    async poll() {
      while (!this.dead) {
        try {
          const j = await call(`poll/${this.code}/${this.key}/${this.seq}`, undefined, 32000); if (this.dead) return; this.fail = 0; this.host = j.host; this.on = j.on;
          for (const [s, f, x] of j.msgs) { this.seq = s; let m; try { m = JSON.parse(x) } catch (e) { continue } if (!m || typeof m !== 'object') continue; m.f = f; if ((m.t === 'join' || m.t === 'gone') && f) continue; if (this.onmsg) { while (this.hold.length) this.give(this.hold.shift()); this.give(m) } else this.hold.push(m) }
        } catch (e) { if (this.bad(e)) return; await new Promise(r => setTimeout(r, 900)) }
      }
    }
    give(m) { try { this.onmsg(m) } catch (e) { console.error(e) } }
    listen(f) { this.onmsg = f; while (this.hold.length) this.give(this.hold.shift()) }
    lock() { call(`lock/${this.code}/${this.key}`, '').catch(() => { }) }
    close() { if (this.dead) return; this.dead = true; if (this.onlost) this.onlost() }
    leave() { if (this.dead) return; this.dead = true; this.onmsg = null; try { navigator.sendBeacon(`api/leave/${this.code}/${this.key}`, '') } catch (e) { } }
  }
  FV.LocalNet = LocalNet; FV.RoomNet = RoomNet;
})();
