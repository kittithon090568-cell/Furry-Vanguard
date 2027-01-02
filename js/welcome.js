// จอแรกของทุกคนทุกครั้งที่เปิดเกม: เลือกว่าจะเรียนกับ Mira หรือเข้าเกมเลย ฝั่งที่เลือกอยู่เท่านั้นที่มีสี
// ในไฟล์นี้มีเมนูหลักด้วย เพราะใช้ภาษาภาพชุดเดียวกัน: พื้นมืด แผงซีดขอบฉีก และเส้นฟันสีเหลืองเส้นเดียว
(function () {
  const FV = window.FV, D = FV.D, S = FV.Screens, { poly, T, half, btn } = D, PALE = '#FFD60A';
  // ขอบฉีกแบบแปรงปาด ใช้ค่าตายตัว ภาพจึงเหมือนเดิมทุกครั้ง
  const torn = (x0, y0, x1, y1, n, amp) => { const p = []; let q = 7; const rnd = () => (q = (q * 73 + 41) % 1009) / 1009; for (let i = 0; i <= n; i++) { const t = Math.min(1, Math.max(0, (i + (i && i < n ? (rnd() - .5) * 1.1 : 0)) / n)), j = (Math.sin(t * 17) * .3 + Math.sin(t * 41 + 2) * .22 + (rnd() - .5) * (rnd() > .72 ? 1.1 : .32)) * amp; p.push((x0 + (x1 - x0) * t + j).toFixed(0), (y0 + (y1 - y0) * t).toFixed(0)) } return p };
  D.torn = torn; D.PALE = PALE;
  // แผงซีดด้านขวา ใช้ทั้งเมนูและจอชนะ
  D.sheet2 = (par, xt, xb, h = 1080) => { poly(par, [1920, 0, 1920, h, ...torn(xb, h, xt, 0, 46, 46)], PALE); half(par, 1920 - xb, 330, 20, 8, xb + 90, h - 330, 'pen', .16) };
  // เส้นฟัน: เส้นเดียวเรียวปลายทั้งสองข้าง
  D.slash = (par, x0, y0, x1, y1, w, c = 'plate') => { const mx = x0 + (x1 - x0) * .62, my = y0 + (y1 - y0) * .62, l = Math.hypot(x1 - x0, y1 - y0), nx = (y0 - y1) / l * w / 2, ny = (x1 - x0) / l * w / 2, s = poly(par, [x0, y0, mx + nx, my + ny, x1, y1, mx - nx, my - ny].map(v => v.toFixed(1)), c); s.classList.add('slash'); return s };

  // เมาส์ขยับจริงหรือเปล่า: รายการเลื่อนมาอยู่ใต้เมาส์ที่วางนิ่งต้องไม่แย่งการเลือกจากแป้นพิมพ์
  let mx = -1, my = -1, moved = false; addEventListener('pointermove', e => { moved = mx >= 0 && (e.screenX !== mx || e.screenY !== my); mx = e.screenX; my = e.screenY }, true);
  // ---------- เมนูหลัก: ตัวเอกกลับหัวร่วงลงมาทางซ้าย คำเมนูซ้อนเอียงอยู่กลางจอ คำที่เลือกมีแผ่นคมสองชั้นรองและดันคำอื่นออก
  S.menu = go => {
    const s = FV.UI.screen(), a = D.layer(s), b = D.layer(s, 'mside'), h = D.layer(s, 'mdive'), c = D.layer(s), u = D.layer(s, 'mhud'); s.classList.add('menu');
    // พื้นเหลืองไล่ส้ม ผ่าเห็นท้องฟ้าเป็นทางเฉียง แผ่นม่วงพลัมรองคำเมนู แล้วอุ้งเท้าตัดกระดาษทับรอยต่อ
    poly(a, [0, 0, 1920, 0, 1920, 1080, 0, 1080], 'url(#fvY)'); const wave = (y, h, q) => { let d = `M-200 ${y}`; for (let x = -200; x < 2200; x += 200) d += `q50 ${-h} 100 0t100 0`; d += `V${y + q}`; for (let x = 2200; x > -200; x -= 200) d += `q-50 ${h * .7} -100 0t-100 0`; return d + 'Z' };
    [[64, 24, 26], [150, 18, 15]].forEach(([y, H, q], i) => D.svg(a, 1920, 400, `<path d="${wave(y, H, q)}" fill="#fff" fill-opacity="${.5 - i * .14}"/>`, 0, 0, 'mwave w' + i)); half(a, 900, 420, 26, 11, 1060, 660, '#FF7A1F', .5);
    poly(a, [560, 322, 1920, 112, 1920, 622, 560, 740], 'white'); const sk = D.layer(a); sk.style.clipPath = 'polygon(560px 338px,1920px 128px,1920px 606px,560px 724px)'; D.sky(sk, [0, 0, 1920, 0, 1920, 1080, 0, 1080], { k: 'msky' });
    const P = D.layer(a, 'mplum'), top = torn(432, 768, 312, 1524, 30, 12).reduce((r, v, i, q) => i % 2 ? [...r, v, q[i - 1]] : r, []), E = [728, 1080, ...top, ...torn(1524, 312, 1606, 742, 20, 12), ...torn(1606, 742, 1500, 1080, 16, 14)]; poly(P, E, 'edge').style.transform = 'translate(-12px,-10px)'; poly(P, E, 'bk'); const glow = D.world(D.layer(P), 'HQ'); glow.style.clipPath = `polygon(${E.reduce((r, v, i) => r + (i % 2 ? v + 'px' : (i ? ',' : '') + v + 'px '), '')})`; D.field(glow).style.opacity = .5;
    D.bloom(a, 1436, 700, 330, 18, 'yellow'); D.bloom(a, 1412, 942, 112, -14, 'plum', { mis: 0 });
    [[1420, 46, 13, 9, 'white'], [1690, 34, 17, 2, 'yellow'], [1610, 58, 15, 6, 'white'], [1010, 30, 12, 4, 'edge'], [1830, 32, 19, 11, 'white']].forEach(([x, z, t, d, c]) => { const e = D.svg(a, z, z, `<g transform="scale(${z / 100})">${D.pawG(c)}</g>`, x, -90, 'mdrop'); e.style.animationDuration = t + 's'; e.style.animationDelay = -d + 's' });
    // แผ่นขาวซ้าย และชื่อเกมตัวยักษ์วิ่งขึ้นช้า ๆ
    poly(b, [0, 0, ...torn(640, 0, 500, 1080, 40, 34), 0, 1080], 'edge').style.transform = 'translateX(26px)'; poly(b, [0, 0, ...torn(640, 0, 500, 1080, 40, 34), 0, 1080], '#2A0840').style.transform = 'translateX(13px)'; poly(b, [0, 0, ...torn(640, 0, 500, 1080, 40, 34), 0, 1080], 'url(#fvY)'); const run = D.layer(b, 'mrun'); for (const y of [0, 1]) { const t = T(run, 'VANGUARD', { s: 400, x: -46, y: 1650 + y * 1650 }); t.classList.add('mword', 'mis') }
    S.img(h, 'dive', 96, -70, 830, 1245, 'contain');
    // รายการ
    const M = [go.old && ['CONTINUE', 'เล่นเนื้อเรื่องต่อ', go.cont], ['STORY', 'เนื้อเรื่อง 5 ตอน', go.play], ['MATCH', 'แข่ง 6 คน เลือกเด็คแล้วเข้าห้อง', go.quick], ['TUTORIAL', FV.opt.tut ? 'เรียนกับ Mira อีกครั้ง' : 'เรียนกับ Mira 4 รอบ', go.teach], ['RULES', 'วิธีเล่น', go.rules], ['SETTINGS', 'เนื้อเรื่อง ภาพ จอ เสียง', go.settings]].filter(Boolean);
    const box = D.layer(c, 'mlist'), G = 98, OPEN = 62, Z = 128, OFF = [0, -34, 26, -12, 40, 4], Y0 = 560 - (M.length * G + OPEN) / 2; let at = -1, gone = false;
    const L = M.map(([t, sub, f], i) => {
      const e = document.createElement('button'); e.className = 'mi'; box.appendChild(e); const q = D.layer(e, 'mfly'), sh = D.layer(q, 'mshard'), w = T(q, t, { s: Z, x: 0, y: -24, k: 'mw' }), W = w.offsetWidth; e.setAttribute('aria-label', t + ' ' + sub); q.style.animationDelay = .34 + i * .045 + 's'; q.style.setProperty('--fx', [-260, 320, -180, 380, -320, 240][i] + 'px'); q.style.setProperty('--fy', [-240, -120, 260, 60, 220, 340][i] + 'px'); q.style.setProperty('--fr', [-30, 24, -18, 32, 20, -26][i] + 'deg');
      D.svg(sh, W + 260, 190, `<polygon class="s2" points="18 62 ${W + 212} 10 ${W + 128} 150 62 142" fill="var(--edge)"/><polygon class="s1" points="0 40 ${W + 186} 0 ${W + 112} 122 30 128" fill="#fff"/>`, -62, -24);
      const tab = D.layer(q, 'mtab'), x = T(tab, sub, { f: 'TH', s: 28, c: 'pen', x: 64, y: 107 }); tab.prepend(D.svg(tab, x.offsetWidth + 60, 50, D.pg([12, 0, x.offsetWidth + 60, 0, x.offsetWidth + 46, 48, 0, 48], 'yellow'), 36, 104));
      e.style.width = Math.max(W + 60, x.offsetWidth + 110) + 'px'; e.onclick = z => { z.stopPropagation(); if (gone) return; gone = true; sel(i); FV.Sfx.ui(1); const r = w.getBoundingClientRect(), v = s.getBoundingClientRect(), k = 1920 / v.width; FV.splashFrom((r.left + r.width / 2 - v.left) * k, (r.top + r.height / 2 - v.top) * k); s.classList.add('mgo'); setTimeout(() => { s.classList.remove('mgo'); f(); setTimeout(() => { gone = false }, document.querySelector('.wipe') ? 1500 : 0) }, FV.still() ? 0 : 130) };
      e.addEventListener('pointermove', () => moved && sel(i)); e.addEventListener('focus', () => sel(i)); return e;
    });
    const sel = i => { if (at === i) return; if (at >= 0) FV.Sfx.tick(); at = i; L.forEach((e, j) => { e.classList.toggle('sel', j === i); e.style.transform = `translate(${OFF[j] + (j === i ? 34 : 0)}px,${Y0 + j * G + (j > i ? OPEN : 0)}px)`; e.style.height = G + (j === i ? OPEN : 0) + 'px' }) }; sel(0);
    // มุมจอ: ชื่อเกม ทีมที่ใช้อยู่ และปุ่มที่กดได้
    T(u, 'FURRY', { s: 74, x: 1560, y: 36, r: 4 }); poly(u, [1566, 116, 1900, 93, 1888, 176, 1550, 200], 'edge').style.transform = 'translate(8px,8px)'; poly(u, [1566, 116, 1900, 93, 1888, 176, 1550, 200], 'plum'); T(u, 'VANGUARD', { s: 74, c: 'yellow', x: 1576, y: 108, r: 4 });
    const k = FV.opt.deck, tm = FV.TEAM[k]; FV.combo(k).slice(0, 3).forEach((id, i) => { const y = 268 + i * 128, x = 1740 - i * 9; const g = D.layer(u, 'mpal'); g.style.animationDelay = .6 + i * .07 + 's'; poly(g, [x + 16, y, x + 150, y, x + 132, y + 112, x - 2, y + 112], 'bk').style.transform = 'translate(-7px,7px)'; poly(g, [x + 16, y, x + 150, y, x + 132, y + 112, x - 2, y + 112], '#FFF3CF'); const m = S.img(g, id, x + 12, y + 4, 124, 104, 'contain'); m.style.clipPath = 'inset(0 0 0 0)' });
    const nm = T(u, FV.hasName() ? FV.cleanName(FV.opt.name) : 'เด็คที่ใช้', { f: 'TH', s: 26, x: 0, y: 646 }), dn = T(u, tm.name, { s: 50, x: 0, y: 672 }); nm.style.left = 1856 - nm.offsetWidth + 'px'; dn.style.left = 1856 - dn.offsetWidth + 'px';
    poly(u, [1440, 1000, 1920, 1000, 1920, 1003, 1440, 1003], '#2A0840'); let kx = 1856; for (const [t, z] of [['เลือก', 'Enter'], ['เลื่อน', '↑ ↓']]) { const p = T(u, t, { f: 'TH', s: 26, x: 0, y: 1016 }); p.style.left = (kx -= p.offsetWidth) + 'px'; const q = T(u, z, { f: 'BB key', s: 19, x: 0, y: 1022 }); q.style.left = (kx -= q.offsetWidth + 10) + 'px'; kx -= 30 }
    S.keys = q => { const v = { ArrowDown: 1, ArrowUp: -1 }[q.code]; const a = document.activeElement, mine = L.includes(a); if (v) { q.preventDefault(); const n = (at + v + L.length) % L.length; sel(n); if (mine) L[n].focus({ preventScroll: true }) } else if (q.code === 'Enter' && (mine || a === document.body)) { q.preventDefault(); L[at].click() } };
  };

  // แผงเอียงสองแผง: ซ้ายคือเรียนกับ Mira ขวาคือเข้าเมนู หรือเข้าห้องถ้าเปิดมาจากลิงก์ของเพื่อน (go.room)
  const A = [[-260, 262], [1236, 262], [992, 944], [-260, 944]], B = [[1264, 262], [2180, 262], [2180, 944], [1020, 944]], FULL = [[-260, -10], [2180, -10], [2180, 1090], [-260, 1090]], clip = p => `polygon(${p.map(q => q[0] + 'px ' + q[1] + 'px').join(',')})`;
  S.welcome = go => {
    const s = FV.UI.screen(), a = D.layer(s), t = D.layer(s, 'wt'), w = D.layer(s), f = D.layer(s, 'wt'); let at = 0, done = 0; poly(a, [0, 0, 1920, 0, 1920, 1080, 0, 1080], 'bk'); D.bloom(a, 1660, -40, 300, 20, 'yellow'); D.bloom(a, 1560, 168, 92, -18, 'edge', { mis: 0 });
    const room = go.room, out = room ? 'เข้าห้องเลย' : 'เข้าเมนูเลย'; T(t, 'อยากเรียนวิธีเล่นก่อนไหม', { f: 'TH', s: 76, c: 'yellow', x: 88, y: 52 }); T(t, go.seen ? 'เคยเรียนแล้ว จะทวนกับ Mira อีกรอบหรือเข้าเกมเลยก็ได้' : 'เกมนี้มีโหมด TUTORIAL ให้ Mira พาเล่นทีละขั้น หรือจะเข้าเกมเลยก็ได้', { f: 'BB', s: 28, c: 'pale', x: 92, y: 172 });
    const panes = [
      { p: A, cls: 'wa', label: 'เรียนกับ Mira ก่อน', f: go.teach, draw: g => {
        poly(g, [-300, -20, 2200, -20, 2200, 1100, -300, 1100], 'url(#fvY)'); half(g, 1300, 300, 24, 10, 0, 340, '#FF9A1F', .8); poly(g, [0, 470, 1300, 250, 1300, 420, 0, 640], '#FFEA5C'); D.bloom(g, 84, 400, 190, -18, 'plum', { mis: 0 }); S.img(g, 'guide', 260, 206, 740, 900, 'contain').style.cssText += ';object-position:50% 0'; poly(g, [-300, 634, 2200, 634, 2200, 642, -300, 642], '#2A0840'); poly(g, [-300, 640, 2200, 640, 2200, 1100, -300, 1100], 'yellow');
        T(g, 'เรียนกับ Mira', { f: 'TH', s: 54, x: 90, y: 652 }); T(g, room ? `กดตามที่มือชี้ทีละขั้น จบแล้วพาไปห้อง ${room} ต่อ` : 'กดตามที่มือชี้ทีละขั้น ข้ามหรือออกได้ตลอด', { f: 'BB', s: 23, c: 'mute', x: 92, y: 734 });
        [['รอบ 1', 'วางทีม อ่านการ์ด'], ['รอบ 2', 'คอมโบ กันป้อม'], ['รอบ 3', 'ไรด์ ใช้แมป วางของ'], ['รอบ 4', 'ปล่อยสกิลใหญ่']].forEach(([k, v], i) => { const x = 92 + i * 218 - (i > 1 ? 14 * (i - 1) : 0); T(g, k, { f: 'TH', s: 21, c: 'mute', x, y: 782 }); T(g, v, { f: 'TH', s: 22, x, y: 810 }) }) }, plate: [62, 864, 404, 60, 'TUTORIAL', 'เริ่มเรียน'] },
      { p: B, cls: 'wb', label: out, f: go.menu, draw: g => {
        D.world(g, 'HQ'); poly(g, [0, 0, 1920, 0, 1920, 1080, 0, 1080], 'w2'); poly(g, [1100, 560, 1920, 300, 1920, 480, 1100, 740], 'w1'); half(g, 900, 300, 24, 10, 1100, 340, 'w0', .8); D.bloom(g, 1710, 290, 190, 16, 'yellow', { mis: 0 }); S.img(g, 'win', 1250, 206, 700, 900, 'contain').style.cssText += ';object-position:50% 0'; poly(g, [-300, 634, 2200, 634, 2200, 642, -300, 642], '#2A0840'); poly(g, [-300, 640, 2200, 640, 2200, 1100, -300, 1100], 'w1');
        T(g, out, { f: 'TH', s: 54, x: 1180, y: 652 }); T(g, (room ? `เพื่อนรออยู่ที่ห้อง ${room}` : 'เลือกเนื้อเรื่องหรือแข่งได้ทันที') + '\nอยากเรียนเมื่อไร กด TUTORIAL ในเมนู', { f: 'BB', s: 23, lh: 38, c: 'mute', x: 1168, y: 736 }) }, plate: room ? [1100, 864, 350, 60, 'JOIN', 'ไปที่ห้อง'] : [1100, 864, 350, 60, 'MENU', 'ข้ามไปก่อน'] }];
    const E = panes.map((q, i) => {
      const m = D.layer(w, 'wp ' + q.cls), g = D.layer(m, 'wc'); m.style.clipPath = clip(q.p); q.draw(g); const [x, y, W, H, en, th] = q.plate, k = D.layer(m, 'wk'); D.svg(k, W, H, `<polygon class="bg" points="13 0 ${W} 0 ${W - 13} ${H} 0 ${H}" fill="#fff" stroke="#2A0840" stroke-width="2.5"/>`, x, y); const z = T(k, en, { s: 44, c: 'pen', x: x + 32, y: y + 3 }); T(k, th, { f: 'TH', s: 22, c: 'pen', x: x + 48 + z.offsetWidth, y: y + 13 });
      const h = S.hit(m, Math.max(0, Math.min(...q.p.map(v => v[0]))), 262, 0, 682, q.label, () => pick(i), 'wh'); h.style.width = Math.min(1920, Math.max(...q.p.map(v => v[0]))) - parseFloat(h.style.left) + 'px'; h.addEventListener('pointerenter', () => sel(i)); h.addEventListener('focus', () => sel(i)); return { m, h } });
    // เส้นฟันระหว่างสองแผง
    const sl = D.slash(w, 940, 1120, 1330, 40, 15, 'white'); sl.style.pointerEvents = 'none';
    T(f, '← →', { f: 'BB key', s: 19, c: '#fff', x: 92, y: 1000 }); T(f, 'เลือก', { f: 'BB', s: 22, c: 'pale', x: 164, y: 997 }); T(f, 'Enter', { f: 'BB key', s: 19, c: '#fff', x: 250, y: 1000 }); T(f, 'ยืนยัน', { f: 'BB', s: 22, c: 'pale', x: 330, y: 997 }); T(f, 'Esc', { f: 'BB key', s: 19, c: '#fff', x: 430, y: 1000 }); T(f, out, { f: 'BB', s: 22, c: 'pale', x: 490, y: 997 });
    const sel = i => { if (done) return; if (at !== i) FV.Sfx.tick(); at = i; E.forEach((q, j) => q.m.classList.toggle('off2', j !== i)) }; sel(go.seen ? 1 : 0);
    // แผงที่เลือกขยายเต็มจอ แล้วค่อยเปลี่ยนฉาก
    const pick = i => { if (done) return; sel(i); done = 1; S.keys = null; FV.Sfx.ui(1); s.classList.add('wgo'); w.appendChild(E[i].m); E[i].m.style.clipPath = clip(FULL); setTimeout(panes[i].f, matchMedia('(prefers-reduced-motion:reduce)').matches ? 60 : 330) };
    S.keys = q => { if (q.code === 'ArrowLeft') sel(0); else if (q.code === 'ArrowRight') sel(1); else if (q.code === 'Enter' && document.activeElement === document.body) pick(at); else if (q.code === 'Escape') pick(1) };
  };
})();
