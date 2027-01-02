// เมนูหลัก และจอแรกที่ถามว่าจะเรียนกับ Mira หรือเข้าเกมเลย ทั้งสองจอใช้ตั๋วรถไฟเป็นตัวเลือก
(function () {
  const FV = window.FV, D = FV.D, S = FV.Screens, { T, btn } = D, BK = 'var(--bk)', BL = '#23B4FF', p = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
  const keys = (u, L, x, y, c) => { for (const [z, t] of L) { const q = T(u, z, { f: 'BB key', s: 19, c: c || '#fff', x, y: y + 5 }); x += q.offsetWidth + 10; const e = T(u, t, { f: 'BB', s: 23, c: c || '#F4E6FF', x, y }); x += e.offsetWidth + 30 } return x };

  // เมาส์ขยับจริงหรือเปล่า: รายการที่โผล่มาอยู่ใต้เมาส์ที่วางนิ่งต้องไม่แย่งการเลือกจากแป้นพิมพ์
  let mx = -1, my = -1, moved = false; addEventListener('pointermove', e => { moved = mx >= 0 && (e.screenX !== mx || e.screenY !== my); mx = e.screenX; my = e.screenY }, true);
  // ---------- เมนูหลัก: พื้นเหลืองไล่เฉดลงมาถึงกระดาษตั๋วสีครีม รายการเป็นตัวหนังสือล้วนเอียงไล่ลงข้างตัว ตัวที่เลือกขยายใหญ่แล้วดันตัวอื่นหลบ
  // ตัวที่เลือกสีขาวบนพื้นเหลืองและสีเหลืองบนกระดาษ แม้ตอนกำลังเลื่อน: วาดรายการสองชุดซ้อนกัน ชุดบนเห็นเฉพาะตรงที่ทับกระดาษ
  const AMB = 'M0 560L1920 40V1080L0 1080Z';
  const tear = dy => { const A = Math.atan2(-373, 1920), c = Math.cos(A), s = Math.sin(A), n = 42, st = Math.hypot(1920, 373) / n, r = 11, at = d => `${(c * d).toFixed(1)} ${(dy + s * d).toFixed(1)}`; let d = `M0 ${dy}`; for (let i = 0; i < n; i++) d += `L${at(i * st + st / 2 - r)}A${r} ${r} 0 0 0 ${at(i * st + st / 2 + r)}`; return d + `L1920 ${dy - 373}V1400H0Z` };
  S.menu = go => {
    const s = FV.UI.screen(), a = D.layer(s), sk = D.layer(s, 'msky'), cl = D.layer(sk, 'mpar'), pl = D.layer(s, 'mplum'), ft = D.layer(s, 'mfoot'), hp = D.layer(s, 'mpar'), h = D.layer(hp, 'mdive'), c = D.layer(s, 'mlist'), c2 = D.layer(s), ci = D.layer(c2), u = D.layer(s, 'mhud'); s.classList.add('menu'); D.world(s, 'HQ'); D.field(a);
    sk.prepend(D.path(sk, AMB, '#FFB91A')); sk.style.clipPath = `path("${AMB}")`; for (const [x, y, r, n] of [[1590, 350, 310, 22], [800, 620, 180, 16]]) D.svg(cl, r * 2, r * 2, p(D.seal(n, r, .03), '#FFCA3D') + `<circle cx="${r}" cy="${r}" r="${r * .84}" fill="none" stroke="#FFE07A" stroke-width="7"/>`, x - r, y - r, 'hst').style.transformOrigin = '50% 50%'; D.svg(sk, 1920, 1080, `<path d="M-20 565.400L1940 34.600" stroke="#fff" stroke-width="12"/>`, 0, 0);
    const edge = tear(0); D.path(pl, tear(-16), '#EE9A00'); D.path(pl, edge, '#FFF8DC'); D.svg(pl, 560, 700, `<g transform="rotate(14 280 280) scale(5.4)">${D.pawG('#FFEDB0')}</g>`, 1390, -330); D.path(ft, 'M0 1030L1920 854V1090H0Z', '#fff'); D.path(ft, 'M0 1044L1920 868V1090H0Z', '#FDD741'); S.img(h, 'dive', -14, -84, 860, 1290, 'contain'); c2.style.clipPath = `path("${edge}")`; c2.style.pointerEvents = 'none'; c2.setAttribute('aria-hidden', 'true'); c2.classList.add('mon');
    const M = [go.old && ['CONTINUE', 'เล่นเนื้อเรื่องต่อจากที่ค้างไว้', go.cont], ['STORY', 'เนื้อเรื่อง 5 ตอน', go.play], ['MATCH', 'แข่ง 6 คน เลือกเด็คแล้วเข้าห้อง', go.quick], ['TUTORIAL', FV.opt.tut ? 'เรียนกับ Mira อีกครั้ง' : 'เรียนกับ Mira 4 รอบ', go.teach], ['RULES', 'ดูวิธีเล่น', go.rules], ['SETTINGS', 'ตั้งค่าเนื้อเรื่อง ภาพ จอ เสียง', go.settings]].filter(Boolean);
    // F ขนาดตัวที่เลือก B แถวแรกบนกระดาษ ขอบกระดาษขยับตามให้รอยปรุอยู่ระหว่างแถวเสมอ
    // K สัดส่วนตัวอื่น ระยะแถวรวมคงที่เสมอ แถวที่ชี้อยู่จึงไม่หลุดจากเมาส์ตอนขยาย
    const n = M.length, F = 212, BH = 172, K = .55, PS = 176, PN = n > 5 ? 108 : 116, GAP = 36, B = n - 2, Y0 = (n > 5 ? 584 : 566) - (PS + GAP + PN * (n - 1)) / 2, X0 = 1070 - 38 * (n - 1); let at = -1, gone = false;
    const word = (par, tag, i) => { const e = document.createElement(tag), q = (e.className = 'mi', par.appendChild(e), D.layer(e, 'mfly')); q.style.animationDelay = .3 + i * .05 + 's'; const t = T(q, M[i][0], { s: F, x: 0, y: 0, k: 'mw' }), w = t.offsetWidth; t.style.lineHeight = BH + 'px'; e.style.cssText = `width:${w}px;height:${BH}px`; D.svg(q, 84, 84, `<g transform="rotate(16 42 42) scale(.84)">${D.pawG('#fff')}</g>`, w + 12, 46, 'mpaw'); return e };
    const L = M.map(([t, sub, f], i) => {
      const e = word(c, 'button', i); e.setAttribute('aria-label', t + ' ' + sub);
      e.onclick = z => { z.stopPropagation(); if (gone) return; sel(i); gone = true; FV.Sfx.ui(1); FV.splashFrom(X0 + i * 38 + 300, Y0 + i * PN + PS / 2 - 40); if (!FV.still()) s.classList.add('mgo'); setTimeout(() => { s.classList.remove('mgo'); f(); setTimeout(() => { gone = false }, document.querySelector('.wipe') ? 1500 : 0) }, FV.still() ? 0 : 240) };
      e.addEventListener('pointermove', () => { if (!moved || gone) return; sel(i); if (document.activeElement !== e && L.includes(document.activeElement)) e.focus({ preventScroll: true }) }); e.addEventListener('focus', () => sel(i)); return e;
    }), L2 = M.map((_, i) => word(ci, 'div', i)); if (!FV.still()) { c.inert = true; setTimeout(() => { c.inert = false }, 560) } // ตัวหนังสือยังบินเข้ามาไม่ถึง ห้ามกดโดน
    // คำอธิบายของรายการที่เลือกอยู่มุมขวาล่าง เปลี่ยนตามการเลือก
    const hb = D.layer(u, 'mhelp'), say = t => { hb.textContent = ''; const x = T(hb, t, { f: 'TH', s: 30, c: 'pen', x: 0, y: 938 }), w = x.offsetWidth; x.style.left = 1852 - w + 'px'; x.before(D.svg(hb, w + 98, 60, p(D.rr(0, 0, w + 94, 58, 29), '#fff', `stroke="${BK}" stroke-width="5"`) + `<circle cx="31" cy="29" r="20" fill="${BK}"/><g transform="translate(16.500 13.500) scale(.29)">${D.pawG('#FDD741')}</g>`, 1786 - w, 928)) };
    const sel = i => { if (gone || at === i) return; if (at >= 0) FV.Sfx.tick(); at = i; let y = Y0; M.forEach((_, j) => { const on = j === i, h = on ? PS : PN, x = X0 + j * 38; if (j === B) { const e = y + 14 + x * 373 / 1920; pl.style.transform = c2.style.transform = `translateY(${e}px)`; ci.style.transform = `translateY(${-e}px)`; y += GAP } const t = `translate(${x - (on ? 14 : 0)}px,${y + h / 2 - BH / 2}px) rotate(-11deg) scale(${on ? 1 : K})`; y += h; for (const e of [L[j], L2[j]]) { e.classList.toggle('sel', on); e.style.transform = t; e.style.setProperty('--d', j < i ? -1 : 1) } }); cl.style.transform = `translate(${-i * 26}px,${i * 7}px)`; hp.style.transform = `translateY(${-i * 7}px)`; say(M[i][1]) }; sel(0);
    // ป้ายชื่อเกมมุมขวาบน เด็คที่ใช้อยู่ล่างกลาง
    const g = D.layer(u, 'bar1'), t1 = T(g, 'FURRY', { s: 50, c: 'pen', x: 0, y: 7 }), t2 = T(g, 'VANGUARD', { s: 50, c: '#FDD741', x: 0, y: 7 }), w1 = t1.offsetWidth + 42, w2 = t2.offsetWidth + 38, gx = 1880 - w1 - w2; t1.style.left = gx + 21 + 'px'; t2.style.left = gx + w1 + 14 + 'px'; t1.before(D.svg(g, 1920, 120, p(D.rr(gx, -40, w1 + w2, 114, 24), '#fff', `stroke="${BK}" stroke-width="6"`) + p(D.rr(gx + w1 - 5, -40, w2 + 5, 114, 24, 24), BK)));
    const k = FV.opt.deck, tm = FV.TEAM[k], dk = D.layer(u, 'mdeck'); let x = 640; FV.combo(k).slice(0, 3).forEach((id, i) => { const g = D.layer(dk, 'mpal'); g.style.animationDelay = .6 + i * .07 + 's'; D.svg(g, 66, 66, p(D.rr(0, 0, 66, 66, 16), tm.lt) + p(D.rr(2, 2, 62, 62, 15), 'none', `stroke="${BK}" stroke-width="5"`), x, 985); S.img(g, id, x + 3, 988, 60, 58, 'contain'); x += 76 }); x += 10;
    T(dk, FV.hasName() ? FV.cleanName(FV.opt.name) : 'เด็คที่ใช้', { f: 'TH', s: 22, c: 'pen', x, y: 982 }); T(dk, tm.name, { s: 46, c: 'pen', x, y: 1003 });
    const z = D.layer(u), zx = keys(z, [['↑ ↓', 'เลื่อน'], ['Enter', 'เลือก']], 0, 1012, BK); z.style.transform = `translateX(${1910 - zx}px)`;
    S.keys = q => { const v = { ArrowDown: 1, ArrowUp: -1 }[q.code]; const a = document.activeElement, mine = L.includes(a); if (v) { q.preventDefault(); const n = (at + v + L.length) % L.length; sel(n); if (mine) L[n].focus({ preventScroll: true }) } else if (q.code === 'Enter' && (mine || a === document.body)) { q.preventDefault(); L[at].click() } };
  };

  // ---------- จอแรก: ตั๋วสองใบ ซ้ายคือเรียนกับ Mira ขวาคือเข้าเมนู
  S.welcome = go => {
    const s = D.world(FV.UI.screen(), 'HQ'), a = D.layer(s), t = D.layer(s, 'wt'), w = D.layer(s), f = D.layer(s, 'wt'); let at = 0, done = 0; D.field(a); D.foot(a);
    const out = 'เข้าเมนูเลย'; T(t, 'อยากเรียนวิธีเล่นก่อนไหม', { f: 'TH', s: 78, x: 92, y: 40 }); T(t, go.seen ? 'เคยเรียนแล้ว จะทวนกับ Mira อีกรอบหรือเข้าเกมเลยก็ได้' : 'เกมนี้มีโหมด TUTORIAL ให้ Mira พาเล่นทีละขั้น หรือจะเข้าเกมเลยก็ได้', { f: 'BB', s: 28, x: 96, y: 156 });
    const Y = 232, H = 716, C = 404, panes = [
      { x: 92, w: 1040, top: '#1C0630', disc: '#FDD741', cls: 'wa', label: 'เรียนกับ Mira ก่อน', f: go.teach, img: ['guide', 250, 14, 620, 780], go: ['TUTORIAL', 'เริ่มเรียน'], draw: (g, x, y) => {
        T(g, 'เรียนกับ Mira', { f: 'TH', s: 52, x: x + 44, y: y + 14 }); T(g, 'กดตามที่มือชี้ทีละขั้น ข้ามหรือออกได้ตลอด', { f: 'BB', s: 23, x: x + 46, y: y + 92 });
        [['รอบ 1', 'วางทีม อ่านการ์ด'], ['รอบ 2', 'คอมโบ กันป้อม'], ['รอบ 3', 'ไรด์ ใช้แมป วางของ'], ['รอบ 4', 'ปล่อยสกิลใหญ่']].forEach(([k, v], i) => { const X = x + 46 + i * 244; T(g, k, { f: 'TH', s: 21, x: X, y: y + 140, op: .8 }); T(g, v, { f: 'TH', s: 23, x: X, y: y + 166 }) }) } },
      { x: 1172, w: 656, top: '#A66BFF', disc: '#FFF8DC', cls: 'wb', label: out, f: go.menu, img: ['win', 20, 10, 620, 780], go: ['MENU', 'ข้ามไปก่อน'], draw: (g, x, y) => { T(g, out, { f: 'TH', s: 52, x: x + 44, y: y + 14 }); T(g, 'เลือกเนื้อเรื่องหรือแข่งได้ทันที\nอยากเรียนเมื่อไร กด TUTORIAL ในเมนู', { f: 'BB', s: 23, lh: 40, x: x + 46, y: y + 94 }) } }];
    const E = panes.map((q, i) => {
      const m = D.layer(w, 'wp ' + q.cls), g = D.layer(m, 'wi'), { x, w: W } = q, P = D.perf(x, Y, W, H, { e: 'lr', r: 38, R: 11, st: 42 }), R = 236, cx = x + q.img[1] + q.img[3] / 2; m.style.transformOrigin = `${x + W / 2}px ${Y + H / 2}px`; D.path(g, P, 'edge').style.transform = 'translate(0,16px)'; D.path(g, P, 'ink').firstChild.classList.add('wbody');
      const v = D.layer(g); v.style.clipPath = `path("${P}")`; D.svg(v, 1920, 1080, `<rect x="${x}" y="${Y}" width="${W}" height="${C}" fill="${q.top}"/>`); const d = D.svg(v, R * 2, R * 2, p(D.seal(18, R, .03), q.disc), cx - R, Y + C / 2 - R + 10, 'hst'); d.style.transformOrigin = '50% 50%'; const r = D.layer(v); r.style.clipPath = `inset(${Y}px 0 ${1080 - Y - C}px 0)`; const [id, ix, iy, iw, ih] = q.img; S.img(r, id, x + ix, Y + iy, iw, ih, 'contain').className = 'wimg'; r.lastChild.style.objectPosition = '50% 0'; D.svg(v, 1920, 1080, `<rect x="${x}" y="${Y + C - 4}" width="${W}" height="8" fill="${BK}"/>`);
      D.path(g, P, 'none', { st: 'bk', sw: 7 }); const tx = D.layer(g, 'wtx'); q.draw(tx, x, Y + C);
      const [en, th] = q.go, k = D.layer(g, 'wk'), z = T(k, en, { s: 44, x: x + 74, y: Y + H - 79 }), z2 = T(k, th, { f: 'TH', s: 22, x: x + 88 + z.offsetWidth, y: Y + H - 69 }); k.prepend(D.svg(k, 1920, 1080, p(D.stub(x + 44, Y + H - 82, z.offsetWidth + z2.offsetWidth + 74, 56), '', 'class="bg"')));
      const h = S.hit(m, x, Y, W, H, q.label, () => pick(i), 'wh'); h.addEventListener('pointerenter', () => sel(i)); h.addEventListener('focus', () => sel(i)); return { m, h } });
    keys(f, [['← →', 'เลือก'], ['Enter', 'ยืนยัน'], ['Esc', out]], 92, 1024);
    const sel = i => { if (done) return; if (at !== i) FV.Sfx.tick(); at = i; E.forEach((q, j) => q.m.classList.toggle('sel', j === i)) }; sel(go.seen ? 1 : 0);
    // ตั๋วที่เลือกพุ่งเข้าหาจอ อีกใบหลบออก แล้วค่อยเปลี่ยนฉาก
    const pick = i => { if (done) return; sel(i); done = 1; S.keys = null; FV.Sfx.ui(1); s.classList.add('wgo'); setTimeout(panes[i].f, matchMedia('(prefers-reduced-motion:reduce)').matches ? 60 : 330) };
    const mv = i => { const on = E.some(q => q.h === document.activeElement); sel(i); if (on) E[i].h.focus({ preventScroll: true }) };
    S.keys = q => { if (q.code === 'ArrowLeft') mv(0); else if (q.code === 'ArrowRight') mv(1); else if (q.code === 'Enter' && document.activeElement === document.body) pick(at); else if (q.code === 'Escape') pick(1) };
  };
})();
