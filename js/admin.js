// ประตูของแผงผู้ดูแล: กด F2 หรือเปิดเกมด้วย ?admin แล้วใส่รหัส เซิร์ฟเวอร์เป็นคนตรวจ ตัวแผงไม่อยู่ในไฟล์นี้
// ตัวแผงคือ api/_panel.js เซิร์ฟเวอร์ส่งมาให้เมื่อรหัสถูกเท่านั้น
(function () {
  const FV = window.FV, D = FV.D, { poly, T, btn } = D, KEY = 'fv-pass', A = FV.Admin = { panel: null };
  const ask = A.ask = async o => { const c = new AbortController(), k = setTimeout(() => c.abort(), 15000); try { const r = await fetch('api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o), signal: c.signal, cache: 'no-store' }), j = await r.json().catch(() => ({ err: 'none' })); if (!r.ok) throw Object.assign(new Error(j.err), j); return j } finally { clearTimeout(k) } };
  const keep = v => { try { v ? sessionStorage.setItem(KEY, v) : sessionStorage.removeItem(KEY) } catch (e) { } }, kept = A.pass = () => { try { return sessionStorage.getItem(KEY) } catch (e) { return null } };
  const enter = j => { keep(j.pass); new Function('FV', j.code)(FV); A.panel.show() };
  const WHY = e => e.err === 'wrong' ? `รหัสไม่ถูก ใส่ได้อีก ${e.left} ครั้ง` : e.err === 'wait' ? `ใส่ผิดหลายครั้ง ลองใหม่ในอีก ${e.min} นาที` : e.err === 'unset' ? 'เซิร์ฟเวอร์นี้ยังไม่ได้ตั้งรหัสผู้ดูแล' : e.err === 'server' ? 'เซิร์ฟเวอร์ตรวจรหัสไม่ได้ตอนนี้ ลองใหม่อีกครั้ง' : 'ติดต่อเซิร์ฟเวอร์ตรวจรหัสไม่ได้';
  const gate = () => {
    const o = FV.UI.modal(), b = D.layer(o, 'in-d'), sh = poly(o, [0, 0, 1920, 0, 1920, 1080, 0, 1080], 'ink', { op: .7 }); o.prepend(sh); sh.classList.add('hit'); sh.style.cursor = 'default'; A.box = o; o.onclose = () => { if (A.box === o) A.box = null }; if (FV.M) FV.M.paused = true;
    poly(b, [620, 372, 1370, 372, 1320, 700, 570, 700], 'ink'); poly(b, [596, 336, 842, 325, 824, 409, 578, 420], 'white'); T(b, 'ADMIN', { s: 72, c: 'ink', x: 612, y: 328, r: 2.5 }); T(b, 'ใส่รหัสผู้ดูแล', { f: 'TH', s: 32, x: 640, y: 434 });
    const i = document.createElement('input'), web = /^http/.test(location.protocol); i.type = 'password'; i.className = 'field hit BB'; i.maxLength = 200; i.autocomplete = 'off'; i.setAttribute('aria-label', 'รหัสผู้ดูแล'); i.style.cssText = 'left:632px;top:494px;width:660px;height:72px;font-size:32px'; b.appendChild(i);
    const m = T(b, web ? '' : 'เปิดไฟล์ตรง ๆ ไม่มีเซิร์ฟเวอร์ตรวจรหัส ให้เปิดจากเว็บหรือ start-server.cmd', { f: 'BB', s: 21, c: 'yellow', x: 636, y: 578, w: 660 }), close = () => FV.UI.closeModal(o); let busy = 0;
    const go = async () => { if (busy || !web) return; if (!i.value) { m.textContent = 'ใส่รหัสก่อน'; return i.focus() } busy = 1; ok.dis(1); m.textContent = 'กำลังตรวจรหัส'; try { const j = await ask({ word: i.value }); if (!o.isConnected) return; close(); enter(j) } catch (e) { m.textContent = WHY(e); FV.Sfx.bad(); i.value = ''; i.focus() } finally { busy = 0; ok.dis(0) } };
    const ok = btn(b, 1090, 626, 190, 54, 'ENTER', { on: 1, s: 40, go }); btn(b, 620, 626, 160, 54, 'BACK', { s: 36, key: 'Esc', go: close }); if (!web) ok.dis(1); i.onkeydown = e => { if (e.isComposing) return; if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); go() } else if (e.code === 'Escape') close() }; setTimeout(() => i.isConnected && i.focus(), 60);
  };
  A.open = async () => { if (A.panel) return A.panel.toggle(); if (A.box || A.busy) return; if (kept()) { A.busy = 1; try { return enter(await ask({ pass: kept() })) } catch (e) { keep(null) } finally { A.busy = 0 } } gate() };
  A.out = () => { keep(null); if (A.panel) A.panel.end(); A.panel = null };
  addEventListener('keydown', e => { if (e.code === 'F2' && !e.repeat && FV.ready) { e.preventDefault(); A.open() } });
  if (new URLSearchParams(location.search).has('admin')) { const iv = setInterval(() => { if (FV.ready) { clearInterval(iv); A.open() } }, 100) }
})();
