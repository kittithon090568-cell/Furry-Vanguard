// บอกหน้าเกมว่าห้องออนไลน์พร้อมใช้ไหม ห้องต้องมีฐานข้อมูลกลางก่อน
export default (req, res) => {
  const has = n => Object.keys(process.env).some(k => k.endsWith(n) && process.env[k]), ready = has("TURSO_DATABASE_URL") && has("TURSO_AUTH_TOKEN") || process.env.VERCEL_ENV === 'preview';
  res.setHeader('Cache-Control', 'no-store'); res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.statusCode = ready ? 200 : 503; res.end(JSON.stringify(ready ? { ok: 1, ws: 1 } : { err: 'nodb' }));
};
