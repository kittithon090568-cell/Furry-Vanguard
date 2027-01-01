// ตรวจรหัสผู้ดูแลที่เซิร์ฟเวอร์ รหัสอยู่ในค่า ADMIN_PASSWORD ของโปรเจกต์เท่านั้น ไม่อยู่ในโค้ด
// รหัสถูกแล้วจึงส่งโค้ดของแผงผู้ดูแล (api/_panel.js) กลับไป พร้อมบัตรผ่านอายุ 8 ชั่วโมง เปลี่ยนรหัสแล้วบัตรเก่าใช้ไม่ได้ทันที
import { createHmac, pbkdf2Sync, timingSafeEqual } from 'node:crypto';
import { readFileSync } from 'node:fs';

const PASS = process.env.ADMIN_PASSWORD || '', LIFE = 8 * 3600e3, WAIT = 10 * 60e3, TRY = 6, TRY_ALL = 200;
const KEY = PASS ? pbkdf2Sync(PASS, 'furry-vanguard-admin', 120000, 32, 'sha256') : null, mac = s => createHmac('sha256', KEY).update(s).digest(), same = (a, b) => a.length === b.length && timingSafeEqual(a, b);
const ticket = () => { const t = String(Date.now() + LIFE); return t + '.' + mac('t' + t).toString('hex') };
const valid = v => { const m = /^(\d{13})\.([0-9a-f]{64})$/.exec(typeof v === 'string' ? v : ''); return !!m && +m[1] > Date.now() && same(Buffer.from(m[2], 'hex'), mac('t' + m[1])) };

// ---------- ฐานข้อมูลเดียวกับห้อง ใช้นับจำนวนครั้งที่ใส่ผิดและอ่านรายชื่อห้อง ถ้าไม่มีให้นับในหน่วยความจำของเครื่องนี้
const env = n => process.env[n] || process.env[Object.keys(process.env).find(k => k.endsWith('_' + n))] || '', URL_ = env('TURSO_DATABASE_URL').replace(/^libsql:/, 'https:').replace(/\/$/, ''), TOKEN = env('TURSO_AUTH_TOKEN');
const db = async (...list) => {
  const requests = list.map(([sql, ...a]) => ({ type: 'execute', stmt: { sql, args: a.map(v => typeof v === 'number' ? { type: 'integer', value: String(v) } : { type: 'text', value: v }) } })); requests.push({ type: 'close' });
  const r = await fetch(URL_ + '/v2/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify({ requests }), signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('db http ' + r.status); const j = await r.json(); return list.map((_, i) => { const x = j.results[i]; if (x.type !== 'ok') throw new Error('db ' + (x.error && x.error.message)); return x.response.result.rows.map(row => row.map(c => c.type === 'integer' ? Number(c.value) : c.value)) });
};
const mem = [], TABLE = ['CREATE TABLE IF NOT EXISTS admin_tries (who TEXT NOT NULL, at INTEGER NOT NULL)'];
// จองหนึ่งครั้งก่อนตรวจรหัสเสมอ ยิงพร้อมกันหลายคำขอจึงไม่ได้สิทธิ์เพิ่ม คืน [จำนวนของเครื่องนี้, จำนวนรวม, เวลาของครั้งแรก]
const book = async who => {
  const now = Date.now(), from = now - WAIT; if (!URL_ || !TOKEN) { while (mem.length && mem[0][1] < from) mem.shift(); mem.push([who, now]); const my = mem.filter(m => m[0] === who); return [my.length, mem.length, my[0][1]] }
  const r = await db(TABLE, ['DELETE FROM admin_tries WHERE at<?', from], ['INSERT INTO admin_tries (who, at) VALUES (?,?)', who, now], ['SELECT COUNT(*), MIN(at) FROM admin_tries WHERE who=?', who], ['SELECT COUNT(*) FROM admin_tries']); return [r[3][0][0], r[4][0][0], r[3][0][1]];
};
const clear = async who => { for (let i = mem.length; i--;) if (mem[i][0] === who) mem.splice(i, 1); if (URL_ && TOKEN) await db(['DELETE FROM admin_tries WHERE who=?', who]) };

const read = async req => { let b = req.body; if (b === undefined) { let n = 0; const L = []; for await (const c of req) { n += c.length; if (n > 2000) throw new Error('big'); L.push(c) } b = Buffer.concat(L).toString('utf8') } if (Buffer.isBuffer(b)) b = b.toString('utf8'); if (typeof b === 'string') b = JSON.parse(b); return b && typeof b === 'object' ? b : {} };
export default async (req, res) => {
  const out = (code, o) => { res.statusCode = code; res.setHeader('Cache-Control', 'no-store'); res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(o)) };
  try {
    if (req.method !== 'POST') return out(405, { err: 'method' }); if (!PASS) return out(503, { err: 'unset' }); let b; try { b = await read(req) } catch (e) { return out(400, { err: 'bad' }) }
    const open = () => out(200, { pass: ticket(), code: readFileSync(new URL('./_panel.js', import.meta.url), 'utf8') });
    if (b.pass !== undefined) {
      if (!valid(b.pass)) return out(401, { err: 'expired' }); if (b.ask !== 'rooms') return open(); if (!URL_ || !TOKEN) return out(200, { rooms: [], db: 0 });
      const now = Date.now(), r = await db(['SELECT r.code, r.locked, r.used, (SELECT COUNT(*) FROM members m WHERE m.code=r.code AND m.gone=0) FROM rooms r ORDER BY r.used DESC LIMIT 40']); return out(200, { db: 1, rooms: r[0].map(([code, locked, used, n]) => ({ code, play: !!locked, n, ago: Math.max(0, Math.round((now - used) / 1000)) })) });
    }
    const who = mac('ip' + (String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || (req.socket && req.socket.remoteAddress) || '')).toString('hex').slice(0, 24), [n, all, t0] = await book(who);
    if (n > TRY || all > TRY_ALL) return out(429, { err: 'wait', min: Math.max(1, Math.ceil((t0 + WAIT - Date.now()) / 60e3)) });
    const word = typeof b.word === 'string' && b.word.length <= 200 ? b.word : ''; if (!same(mac('w' + word), mac('w' + PASS))) return out(401, { err: 'wrong', left: TRY - n });
    await clear(who); return open();
  } catch (e) { console.error('admin', e.message); return out(500, { err: 'server' }) }
};
