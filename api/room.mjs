// เซิร์ฟเวอร์ห้องบน Vercel: ผู้เล่นต่อเข้ามาด้วย WebSocket ข้อความทุกอันเก็บในฐานข้อมูลกลาง
// ผู้เล่นห้องเดียวกันอาจอยู่คนละเครื่องของ Vercel ทุกเครื่องจึงอ่านลำดับข้อความจากฐานข้อมูลเดียวกัน
// กติกาเหมือน server/FurryServer.cs: รหัส 5 ตัว 6 ที่นั่ง หลุดเกิน 25 วินาทีถือว่าออก
import http from 'node:http';
import { createHash, randomBytes, randomInt } from 'node:crypto';

const SEATS = 6, MAX_ROOMS = 200, MAX_MSG = 512 * 1024, GONE = 25000, BEAT = 8000, KEEP = 180000, IDLE_ROOM = 600000, LIFE = 285000;
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

// ---------- ฐานข้อมูล: Turso ผ่าน HTTP ตัวทดสอบ (preview) ที่ยังไม่มีฐานข้อมูลใช้ SQLite ในหน่วยความจำ
const env = n => process.env[n] || process.env[Object.keys(process.env).find(k => k.endsWith("_" + n))] || "", URL_ = env("TURSO_DATABASE_URL").replace(/^libsql:/, 'https:').replace(/\/$/, ''), TOKEN = env("TURSO_AUTH_TOKEN");
const SCHEMA = [
  ['CREATE TABLE IF NOT EXISTS rooms (code TEXT PRIMARY KEY, locked INTEGER NOT NULL, used INTEGER NOT NULL)'],
  ['CREATE TABLE IF NOT EXISTS members (code TEXT NOT NULL, id INTEGER NOT NULL, key TEXT NOT NULL, seen INTEGER NOT NULL, gone INTEGER NOT NULL, PRIMARY KEY (code, id))'],
  ['CREATE TABLE IF NOT EXISTS msgs (seq INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT NOT NULL, mid INTEGER NOT NULL, n INTEGER NOT NULL, x TEXT NOT NULL, at INTEGER NOT NULL)'],
  ['CREATE UNIQUE INDEX IF NOT EXISTS msgs_once ON msgs (code, mid, n)'],
  ['CREATE INDEX IF NOT EXISTS msgs_next ON msgs (code, seq)'],
];
const turso = async list => {
  const requests = list.map(([sql, ...a]) => ({ type: 'execute', stmt: { sql, args: a.map(v => typeof v === 'number' ? { type: 'integer', value: String(v) } : { type: 'text', value: v }) } })); requests.push({ type: 'close' });
  const r = await fetch(URL_ + '/v2/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify({ requests }), signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('db http ' + r.status); const j = await r.json();
  return list.map((_, i) => { const x = j.results[i]; if (x.type !== 'ok') throw new Error('db ' + (x.error && x.error.message)); return x.response.result.rows.map(row => row.map(c => c.type === 'integer' ? Number(c.value) : c.value)) });
};
let mem; const memory = async list => { if (!mem) { const { DatabaseSync } = await import('node:sqlite'); mem = new DatabaseSync(':memory:') } return list.map(([sql, ...a]) => mem.prepare(sql).all(...a).map(o => Object.values(o))) };
const raw = URL_ && TOKEN ? turso : process.env.VERCEL_ENV === 'preview' ? memory : null;
let ready; const db = async (...list) => { if (!raw) throw new Error('no database'); if (!ready) ready = raw(SCHEMA).catch(e => { ready = null; throw e }); await ready; return raw(list) };

// ---------- WebSocket ขั้นต่ำตาม RFC 6455 ข้อความล้วน ไม่บีบอัด
class Sock {
  constructor(s, head) {
    this.s = s; this.buf = head && head.length ? Buffer.from(head) : Buffer.alloc(0); this.part = []; this.size = 0; this.heard = Date.now(); this.open = true; this.onText = this.onClose = null;
    s.setNoDelay(true); s.setTimeout(0); s.on('data', d => { this.heard = Date.now(); this.buf = this.buf.length ? Buffer.concat([this.buf, d]) : d; this.read() }); s.on('error', () => this.end()); s.on('close', () => this.end()); s.on('end', () => this.end());
  }
  read() {
    while (this.open) {
      const b = this.buf; if (b.length < 2) return; const fin = b[0] & 128, op = b[0] & 15; let len = b[1] & 127, p = 2; if (!(b[1] & 128) || b[0] & 112) return this.close(1002);
      if (len === 126) { if (b.length < 4) return; len = b.readUInt16BE(2); p = 4 } else if (len === 127) { if (b.length < 10) return; const h = b.readBigUInt64BE(2); if (h > BigInt(MAX_MSG)) return this.close(1009); len = Number(h); p = 10 }
      if (this.size + len > MAX_MSG) return this.close(1009); if (b.length < p + 4 + len) return; const mask = b.subarray(p, p + 4), d = Buffer.from(b.subarray(p + 4, p + 4 + len)); for (let i = 0; i < len; i++) d[i] ^= mask[i & 3]; this.buf = b.subarray(p + 4 + len);
      if (op === 8) return this.close(1000); if (op === 9) { this.frame(10, d); continue } if (op === 10) continue; if (op === 2) return this.close(1003); if (op !== 0 && op !== 1) return this.close(1002);
      this.part.push(d); this.size += len; if (!fin) continue; const t = Buffer.concat(this.part).toString('utf8'); this.part = []; this.size = 0; if (this.onText) this.onText(t);
    }
  }
  frame(op, d) { if (!this.open) return; const n = d.length, h = n < 126 ? Buffer.from([128 | op, n]) : n < 65536 ? Buffer.from([128 | op, 126, n >> 8, n & 255]) : Buffer.alloc(10); if (n >= 65536) { h[0] = 128 | op; h[1] = 127; h.writeBigUInt64BE(BigInt(n), 2) } this.s.write(Buffer.concat([h, d])) }
  send(o) { this.frame(1, Buffer.from(JSON.stringify(o))) }
  ping() { this.frame(9, Buffer.alloc(0)) }
  close(code) { if (!this.open) return; this.frame(8, Buffer.from([code >> 8, code & 255])); this.s.end(); this.end() }
  end() { if (!this.open) return; this.open = false; this.s.destroySoon ? this.s.destroySoon() : this.s.destroy(); if (this.onClose) this.onClose() }
}

// ---------- ห้องที่มีคนต่ออยู่กับเครื่องนี้ อ่านข้อความใหม่จากฐานข้อมูลครั้งเดียวแล้วแจกทุกคน
const rooms = new Map();
class Room {
  constructor(code) { this.code = code; this.cur = 0; this.log = []; this.on = []; this.set = new Set(); this.busy = this.again = false; this.beat = 0; this.hot = Date.now(); this.locked = false }
  add(c) { this.set.add(c); this.beat = 0; this.tick() }
  drop(c) { this.set.delete(c); if (!this.set.size) { clearTimeout(this.tm); rooms.delete(this.code) } }
  async tick() {
    if (this.busy) { this.again = true; return } this.busy = true; clearTimeout(this.tm);
    try { do { this.again = false; await this.round() } while (this.again && this.set.size) } catch (e) { console.error('room', e.message) } finally { this.busy = false }
    if (this.set.size) this.tm = setTimeout(() => this.tick(), Date.now() - this.hot < 15000 ? 200 : 600);
  }
  async round() {
    const now = Date.now(), k = this.code;
    if (now - this.beat > BEAT) {
      this.beat = now; const mine = [...this.set], ids = [...new Set(mine.map(c => c.id))].join(','); if (!ids) return;
      const [ok, , , r, , on] = await db([`UPDATE members SET seen=? WHERE code=? AND gone=0 AND id IN (${ids}) RETURNING id`, now, k], ['UPDATE members SET gone=1 WHERE code=? AND gone=0 AND seen<?', k, now - GONE], GONES(k, now), ['UPDATE rooms SET used=? WHERE code=? RETURNING locked', now, k], ['DELETE FROM msgs WHERE code=? AND at<? AND EXISTS (SELECT 1 FROM rooms WHERE code=? AND locked=1)', k, now - KEEP, k], CREW(k)); this.on = on.map(x => x[0]); // อ่านจากตารางสมาชิกเสมอ ข้อความเข้าห้องเก่าถูกลบไปแล้วเมื่อเล่นเกิน 3 นาที
      const live = new Set(ok.map(x => x[0])); this.locked = !!(r[0] && r[0][0]); for (const c of mine) if (!live.has(c.id)) c.fail('none'); if (this.locked) this.log = this.log.filter(m => m[3] > now - KEEP);
    }
    const [L] = await db(['SELECT seq, mid, x, at FROM msgs WHERE code=? AND seq>? ORDER BY seq', k, this.cur]);
    if (L.length) { this.hot = now; this.log.push(...L); this.cur = L[L.length - 1][0]; if (L.some(m => m[1] === 0)) this.on = (await db(CREW(k)))[0].map(x => x[0]) }
    for (const c of this.set) { if (c.since >= this.cur) continue; const m = this.log.filter(x => x[0] > c.since).map(x => [x[0], x[1], x[2]]); c.since = this.cur; if (m.length) c.w.send({ o: 'msgs', host: this.on[0] || 0, on: this.on, msgs: m }) }
  }
}
const CREW = k => ['SELECT id FROM members WHERE code=? AND gone=0 ORDER BY id', k];
const GONES = (k, now) => ["INSERT OR IGNORE INTO msgs (code, mid, n, x, at) SELECT code, 0, 1000000+id, '{\"t\":\"gone\",\"id\":' || id || '}', ? FROM members WHERE code=? AND gone=1", now, k];

const clip = (v, n, d) => typeof v === 'string' && v.length <= n ? v : d, code5 = v => typeof v === 'string' && /^[A-Z0-9]{5}$/.test(v) ? v : null;
class Fail extends Error { }
class Client {
  constructor(w) {
    this.w = w; this.id = 0; this.since = 0; this.room = null; this.q = []; this.work = false; this.n = 0; this.t0 = Date.now(); w.onText = t => this.text(t); w.onClose = () => this.bye();
    this.iv = setInterval(() => { const n = Date.now(); this.n = 0; if (n - w.heard > GONE || n - this.t0 > LIFE || !this.id) return w.close(1001); w.ping(); w.send({ o: 'hb' }) }, 10000);
  }
  bye() { clearInterval(this.iv); if (this.room) this.room.drop(this); this.room = null }
  fail(err) { this.w.send({ o: 'err', err }); this.w.close(1000) }
  text(t) { let m; try { m = JSON.parse(t) } catch (e) { return this.fail('bad') } if (!m || typeof m !== 'object' || ++this.n > 300) return this.fail('bad'); this.q.push(m); this.run() }
  // ทำทีละอย่างตามลำดับที่ส่งมา ข้อความที่ค้างอยู่ติดกันเขียนลงฐานข้อมูลพร้อมกัน
  async run() {
    if (this.work) return; this.work = true;
    try {
      while (this.q.length && this.w.open) {
        const m = this.q[0];
        if (!this.id) { this.q.shift(); await this.hello(m); continue }
        if (m.o === 'send') {
          const L = []; while (this.q.length && this.q[0].o === 'send') L.push(this.q.shift()); if (L.some(x => !Number.isSafeInteger(x.n) || x.n < 1 || typeof x.x !== 'string' || x.x[0] !== '{')) throw new Fail('bad'); const k = this.room.code, now = Date.now();
          await db(...L.map(x => ['INSERT OR IGNORE INTO msgs (code, mid, n, x, at) SELECT ?,?,?,?,? WHERE EXISTS (SELECT 1 FROM members WHERE code=? AND id=? AND gone=0)', k, this.id, x.n, x.x, now, k, this.id])); this.w.send({ o: 'ack', n: L[L.length - 1].n }); if (this.room) this.room.tick(); continue
        }
        this.q.shift(); const k = this.room.code;
        if (m.o === 'lock') { await db(['UPDATE rooms SET locked=1 WHERE code=? AND ?=(SELECT MIN(id) FROM members WHERE code=? AND gone=0)', k, this.id, k]); this.w.send({ o: "ack", n: m.n }) }
        else if (m.o === "leave") { const r = this.room; await db(['UPDATE members SET gone=1 WHERE code=? AND id=?', k, this.id], GONES(k, Date.now())); r.tick(); this.w.close(1000) }
      }
    } catch (e) { if (e instanceof Fail) this.fail(e.message); else { console.error('client', e.message); this.w.close(1011) } } finally { this.work = false }
  }
  async hello(m) {
    let code = code5(m.code), key = clip(m.key, 40, ''); const now = Date.now();
    if (m.o === 'resume') {
      const [r] = code && key ? await db(['SELECT id FROM members WHERE code=? AND key=? AND gone=0', code, key]) : [[]]; if (!r.length) throw new Fail('none'); this.id = r[0][0]; this.since = Number.isSafeInteger(m.since) && m.since > 0 ? m.since : 0;
    } else if (m.o === 'create' || m.o === 'join') {
      if (m.o === 'create') {
        const old = 'SELECT code FROM rooms WHERE used<?', t = now - IDLE_ROOM; await db([`DELETE FROM msgs WHERE code IN (${old})`, t], [`DELETE FROM members WHERE code IN (${old})`, t], ['DELETE FROM rooms WHERE used<?', t]);
        for (let i = 0; ; i++) { code = Array.from({ length: 5 }, () => ABC[randomInt(ABC.length)]).join(''); const [r] = await db([`INSERT OR IGNORE INTO rooms (code, locked, used) SELECT ?,0,? WHERE (SELECT COUNT(*) FROM rooms)<${MAX_ROOMS} RETURNING code`, code, now]); if (r.length) break; if (i > 3) throw new Fail('busy') }
      }
      if (!code) throw new Fail('none'); key = randomBytes(16).toString('hex'); const f = m.info || {}, info = JSON.stringify({ name: clip(f.name, 12, ''), deck: clip(f.deck, 2, 'CI') });
      const [r, , a] = await db([`INSERT INTO members (code, id, key, seen, gone) SELECT ?, COALESCE((SELECT MAX(id) FROM members WHERE code=?),0)+1, ?, ?, 0 WHERE EXISTS (SELECT 1 FROM rooms WHERE code=? AND locked=0) AND (SELECT COUNT(*) FROM members WHERE code=? AND gone=0)<${SEATS} RETURNING id`, code, code, key, now, code, code],
        ["INSERT OR IGNORE INTO msgs (code, mid, n, x, at) SELECT code, 0, id, '{\"t\":\"join\",\"id\":' || id || ',\"info\":' || ? || '}', ? FROM members WHERE code=? AND key=?", info, now, code, key], ['SELECT locked FROM rooms WHERE code=?', code]);
      if (!r.length) throw new Fail(!a.length ? 'none' : a[0][0] ? 'started' : 'full'); this.id = r[0][0];
    } else throw new Fail('bad');
    if (!this.w.open) return; let R = rooms.get(code); if (!R) rooms.set(code, R = new Room(code)); this.room = R; this.w.send({ o: 'ok', code, id: this.id, key }); R.add(this);
  }
}

const server = http.createServer((q, r) => { r.statusCode = 426; r.setHeader('Content-Type', 'text/plain'); r.end('WebSocket only') });
server.on('upgrade', (q, s, head) => {
  const h = q.headers, key = h['sec-websocket-key']; let same = false; try { same = new URL(h.origin).host === (h['x-forwarded-host'] || h.host) } catch (e) { }
  if (!key || h['sec-websocket-version'] !== '13' || !same || !raw) { s.end(`HTTP/1.1 ${!raw ? 503 : same ? 400 : 403} Error\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`); return }
  s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64') + '\r\n\r\n'); const w = new Sock(s, head); new Client(w); w.read();
});
export default server;
