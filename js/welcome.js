// จอแรกของทุกคนทุกครั้งที่เปิดเกม: เลือกว่าจะเรียนกับ Mira หรือเข้าเกมเลย ฝั่งที่เลือกอยู่เท่านั้นที่มีสี
// ในไฟล์นี้มีเมนูหลักด้วย เพราะใช้ภาษาภาพชุดเดียวกัน: พื้นมืด แผงซีดขอบฉีก และเส้นฟันสีเหลืองเส้นเดียว
(function () {
  const FV = window.FV, D = FV.D, S = FV.Screens, { poly, T, half, btn } = D, PALE = '#6FDCEF';
  // ขอบฉีกแบบแปรงปาด ใช้ค่าตายตัว ภาพจึงเหมือนเดิมทุกครั้ง
  const torn = (x0, y0, x1, y1, n, amp) => { const p = []; let q = 7; const rnd = () => (q = (q * 73 + 41) % 1009) / 1009; for (let i = 0; i <= n; i++) { const t = Math.min(1, Math.max(0, (i + (i && i < n ? (rnd() - .5) * 1.1 : 0)) / n)), j = (Math.sin(t * 17) * .3 + Math.sin(t * 41 + 2) * .22 + (rnd() - .5) * (rnd() > .72 ? 1.1 : .32)) * amp; p.push((x0 + (x1 - x0) * t + j).toFixed(0), (y0 + (y1 - y0) * t).toFixed(0)) } return p };
  D.torn = torn; D.PALE = PALE;
  // แผงซีดด้านขวา ใช้ทั้งเมนูและจอชนะ
  D.sheet2 = (par, xt, xb, h = 1080) => { poly(par, [1920, 0, 1920, h, ...torn(xb, h, xt, 0, 46, 46)], PALE); half(par, 1920 - xb, 330, 20, 8, xb + 90, h - 330, 'ink', .16) };
  // เส้นฟัน: เส้นเดียวเรียวปลายทั้งสองข้าง
  D.slash = (par, x0, y0, x1, y1, w, c = 'plate') => { const mx = x0 + (x1 - x0) * .62, my = y0 + (y1 - y0) * .62, l = Math.hypot(x1 - x0, y1 - y0), nx = (y0 - y1) / l * w / 2, ny = (x1 - x0) / l * w / 2, s = poly(par, [x0, y0, mx + nx, my + ny, x1, y1, mx - nx, my - ny].map(v => v.toFixed(1)), c); s.classList.add('slash'); return s };

  S.menu = go => {
    const s = FV.UI.screen(), a = D.layer(s), b = D.layer(s, 'mr'), h = D.layer(s, 'mh'), c = D.layer(s, 'ml'), e = D.layer(s);
    poly(a, [0, 0, 1920, 0, 1920, 1080, 0, 1080], 'ink'); D.sheet2(b, 1160, 800); D.slash(a, 660, 1190, 1290, -140, 15); S.img(h, 'hero', 860, 70, 1010, 1010, 'contain');
    T(c, 'FURRY', { s: 132, x: 92, y: 92, r: 4 }); poly(c, [84, 236, 620, 199, 604, 330, 62, 368], 'white'); T(c, 'VANGUARD', { s: 132, c: 'ink', x: 96, y: 220, r: 4 });
    const M = [go.old && ['CONTINUE', 'เล่นเนื้อเรื่องต่อ', go.cont], ['STORY', 'เนื้อเรื่อง 5 ตอน', go.play], ['MATCH', 'แข่ง 6 คน เลือกเด็คแล้วเข้าห้อง', go.quick], ['TUTORIAL', FV.opt.tut ? 'เรียนกับ Mira อีกครั้ง' : 'เรียนกับ Mira 4 รอบ', go.teach], ['RULES', 'วิธีเล่น', go.rules], ['SETTINGS', 'เนื้อเรื่อง ภาพ จอ เสียง', go.settings]].filter(Boolean), Y = 440, G = 76, X = i => 84 - i * G * .1;
    // แถบเหลืองมีแถบเดียว เลื่อนไปอยู่หลังรายการที่เลือก
    const bar = D.svg(e, 590, 66, D.pg([15, 0, 590, 0, 575, 66, 0, 66], 'yellow'), 0, 0, 'mbar'); let at = -1; const L = M.map(([t, sub, f], i) => { const q = btn(e, X(i), Y + i * G, 560, 66, t, { bare: 1, s: 50, ss: 21, pad: 24, gap: 18, sub, go: f }); q.classList.add('mi'); q.style.animationDelay = .12 + i * .045 + 's'; q.addEventListener('pointerenter', () => sel(i)); q.addEventListener('focus', () => sel(i)); return q });
    const sel = i => { if (at === i) return; at = i; bar.style.transform = `translate(${X(i)}px,${Y + i * G}px)`; L.forEach((q, j) => q.classList.toggle('sel', j === i)) }; sel(0);
    S.keys = q => { const v = { ArrowDown: 1, ArrowUp: -1 }[q.code]; if (v) { sel((at + v + L.length) % L.length); FV.Sfx.tick() } else if (q.code === 'Enter' && document.activeElement === document.body) L[at].click() };
  };

  // แผงเอียงสองแผง: ซ้ายคือเรียนกับ Mira ขวาคือเข้าเมนู หรือเข้าห้องถ้าเปิดมาจากลิงก์ของเพื่อน (go.room)
  const A = [[-260, 262], [1236, 262], [992, 944], [-260, 944]], B = [[1264, 262], [2180, 262], [2180, 944], [1020, 944]], FULL = [[-260, -10], [2180, -10], [2180, 1090], [-260, 1090]], clip = p => `polygon(${p.map(q => q[0] + 'px ' + q[1] + 'px').join(',')})`;
  S.welcome = go => {
    const s = FV.UI.screen(), a = D.layer(s), t = D.layer(s, 'wt'), w = D.layer(s), f = D.layer(s, 'wt'); let at = 0, done = 0; poly(a, [0, 0, 1920, 0, 1920, 1080, 0, 1080], 'ink');
    const room = go.room, out = room ? 'เข้าห้องเลย' : 'เข้าเมนูเลย'; T(t, 'อยากเรียนวิธีเล่นก่อนไหม', { f: 'TH', s: 76, x: 88, y: 52 }); T(t, go.seen ? 'เคยเรียนแล้ว จะทวนกับ Mira อีกรอบหรือเข้าเกมเลยก็ได้' : 'เกมนี้มีโหมด TUTORIAL ให้ Mira พาเล่นทีละขั้น หรือจะเข้าเกมเลยก็ได้', { f: 'BB', s: 28, c: 'mute', x: 92, y: 172 });
    const panes = [
      { p: A, cls: 'wa', label: 'เรียนกับ Mira ก่อน', f: go.teach, draw: g => {
        S.img(g, 'mira', -244, 226, 1490, 527); poly(g, [-300, 640, 2200, 640, 2200, 1100, -300, 1100], 'navy');
        T(g, 'เรียนกับ Mira', { f: 'TH', s: 54, x: 90, y: 652 }); T(g, room ? `กดตามที่มือชี้ทีละขั้น จบแล้วพาไปห้อง ${room} ต่อ` : 'กดตามที่มือชี้ทีละขั้น ข้ามหรือออกได้ตลอด', { f: 'BB', s: 23, c: 'mute', x: 92, y: 734 });
        [['รอบ 1', 'วางทีม อ่านการ์ด'], ['รอบ 2', 'คอมโบ กันป้อม'], ['รอบ 3', 'ไรด์ ใช้แมป วางของ'], ['รอบ 4', 'ปล่อยสกิลใหญ่']].forEach(([k, v], i) => { const x = 92 + i * 218 - (i > 1 ? 14 * (i - 1) : 0); T(g, k, { f: 'TH', s: 21, c: 'pick', x, y: 782 }); T(g, v, { f: 'TH', s: 22, x, y: 810 }) }) }, plate: [62, 864, 404, 60, 'TUTORIAL', 'เริ่มเรียน'] },
      { p: B, cls: 'wb', label: out, f: go.menu, draw: g => {
        poly(g, [-300, -20, 2200, -20, 2200, 1100, -300, 1100], PALE); half(g, 900, 330, 20, 8, 1050, 330, 'ink', .14); S.img(g, 'hero', 1190, 236, 700, 700, 'contain'); poly(g, [-300, 640, 2200, 640, 2200, 1100, -300, 1100], 'navy');
        T(g, out, { f: 'TH', s: 54, x: 1180, y: 652 }); T(g, (room ? `เพื่อนรออยู่ที่ห้อง ${room}` : 'เลือกเนื้อเรื่องหรือแข่งได้ทันที') + '\nอยากเรียนเมื่อไร กด TUTORIAL ในเมนู', { f: 'BB', s: 23, lh: 38, c: 'mute', x: 1168, y: 736 }) }, plate: room ? [1100, 864, 350, 60, 'JOIN', 'ไปที่ห้อง'] : [1100, 864, 350, 60, 'MENU', 'ข้ามไปก่อน'] }];
    const E = panes.map((q, i) => {
      const m = D.layer(w, 'wp ' + q.cls), g = D.layer(m, 'wc'); m.style.clipPath = clip(q.p); q.draw(g); const [x, y, W, H, en, th] = q.plate, k = D.layer(m, 'wk'); D.svg(k, W, H, `<polygon class="bg" points="13 0 ${W} 0 ${W - 13} ${H} 0 ${H}" fill="#fff"/>`, x, y); const z = T(k, en, { s: 44, c: 'ink', x: x + 32, y: y + 3 }); T(k, th, { f: 'TH', s: 22, c: 'ink', x: x + 48 + z.offsetWidth, y: y + 13 });
      const h = S.hit(m, Math.max(0, Math.min(...q.p.map(v => v[0]))), 262, 0, 682, q.label, () => pick(i), 'wh'); h.style.width = Math.min(1920, Math.max(...q.p.map(v => v[0]))) - parseFloat(h.style.left) + 'px'; h.addEventListener('pointerenter', () => sel(i)); h.addEventListener('focus', () => sel(i)); return { m, h } });
    // เส้นฟันระหว่างสองแผง
    const sl = D.slash(w, 940, 1120, 1330, 40, 13); sl.style.pointerEvents = 'none';
    T(f, '← →', { f: 'BB key', s: 19, x: 92, y: 1000 }); T(f, 'เลือก', { f: 'BB', s: 22, c: 'mute', x: 164, y: 997 }); T(f, 'Enter', { f: 'BB key', s: 19, x: 250, y: 1000 }); T(f, 'ยืนยัน', { f: 'BB', s: 22, c: 'mute', x: 330, y: 997 }); T(f, 'Esc', { f: 'BB key', s: 19, x: 430, y: 1000 }); T(f, out, { f: 'BB', s: 22, c: 'mute', x: 490, y: 997 });
    const sel = i => { if (done) return; if (at !== i) FV.Sfx.tick(); at = i; E.forEach((q, j) => q.m.classList.toggle('off2', j !== i)) }; sel(go.seen ? 1 : 0);
    // แผงที่เลือกขยายเต็มจอ แล้วค่อยเปลี่ยนฉาก
    const pick = i => { if (done) return; sel(i); done = 1; S.keys = null; FV.Sfx.ui(1); s.classList.add('wgo'); w.appendChild(E[i].m); E[i].m.style.clipPath = clip(FULL); setTimeout(panes[i].f, matchMedia('(prefers-reduced-motion:reduce)').matches ? 60 : 330) };
    S.keys = q => { if (q.code === 'ArrowLeft') sel(0); else if (q.code === 'ArrowRight') sel(1); else if (q.code === 'Enter' && document.activeElement === document.body) pick(at); else if (q.code === 'Escape') pick(1) };
  };
})();
