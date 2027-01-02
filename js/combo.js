// จอเลือกคอมโบ: ชุดตัวละครที่จะตามหาในร้าน เลือกจากชุดแนะนำหรือแตะจัดเอง ใช้ได้ทั้งก่อนแข่งและระหว่างแมตช์
(function () {
  const FV = window.FV, D = FV.D, S = FV.Screens, { poly, T, btn } = D, ROWS = ['T', 'F', 'R', 'S'];
  const same = (a, b) => a.length === b.length && a.every(n => b.includes(n));
  // go: ok() หลังบันทึก, back() ไม่บันทึก, modal = เปิดซ้อนบนแมตช์
  S.combo = (k, go) => {
    const s = go.modal ? FV.UI.modal() : FV.UI.screen(), d = FV.TEAM[k], P = FV.COMBO[k], a = D.layer(s), L = D.layer(s, 'in-l'), G = D.layer(s, 'in-r'), B = D.layer(s); let pick = FV.combo(k).map(id => +id.slice(3)), last = 0; D.world(s, k);
    const bg = D.field(a); bg.classList.add('hit'); bg.style.cursor = 'default'; D.bar(B, 'COMBO', 'เลือกตัวที่จะตามหา ตัวในชุดมีป้ายบอกตอนขึ้นร้าน'); D.foot(B); const cnt = T(B, '', { f: 'TH', s: 24, c: '#fff', x: 1290, y: 1022, w: 260, a: 'right' });
    const close = f => { S.keys = null; if (go.modal) FV.UI.closeModal(s); f && f() }, save = () => { FV.opt.combo = { ...(FV.opt.combo || {}), [k]: pick.slice() }; FV.saveOpt(); close(go.ok) };
    const ok = btn(B, 1590, 1010, 256, 58, 'CONFIRM', { on: 1, s: 42, sub: 'ใช้ชุดนี้', go: save }); btn(B, 64, 1012, 150, 54, 'BACK', { s: 34, key: 'Esc', go: () => close(go.back) }); const pl = D.layer(L), gr = D.layer(G);
    const draw = () => {
      pl.innerHTML = gr.innerHTML = ''; ok.dis(!pick.length); cnt.textContent = `เลือกแล้ว ${pick.length} จาก ${FV.COMBO_MAX}`; T(pl, 'ชุดแนะนำ', { f: 'TH', s: 26, x: 66, y: 122 });
      P.forEach((c, i) => {
        const on = same(c.ids, pick), ink = on ? 'pen' : 'fg', e = S.hit(pl, on ? 62 : 48, 176 + i * 208, 440, 192, 'คอมโบ ' + c.th, () => { pick = c.ids.slice(); last = -1; FV.Sfx.ui(1); draw() }, 'cpre'); e.setAttribute('aria-pressed', on);
        D.svg(e, 440, 192, D.pg([22, 0, 440, 0, 418, 192, 0, 192], on ? 'yellow' : 'ink') + (on ? '' : D.pg([22, 0, 32, 0, 10, 192, 0, 192], 'w2'))); const n = T(e, c.en, { s: 42, c: ink, x: 38, y: 6 }); T(e, c.th, { f: 'TH', s: 22, c: ink, x: 52 + n.offsetWidth, y: 16 }); c.ids.forEach((n, j) => S.img(e, FV.id(k, n), 24 + j * 64, 58, 66, 56, 'contain')); T(e, c.tip, { f: 'BB', s: 20, lh: 29, c: ink, x: 26, y: 122, w: 384 });
      });
      ROWS.forEach((r, i) => {
        const y = 122 + i * 216, R = FV.ROLE[r], all = FV.POOL.filter(n => FV.CARDS[FV.id(k, n)].role === r), n = pick.filter(x => all.includes(x)).length, t = n >= 4 ? 2 : n >= 2 ? 1 : 0; if (i) poly(gr, [560, y - 10, 1856, y - 10, 1856, y - 9, 560, y - 9], 'fg', { op: .3 });
        D.svg(gr, 44, 44, D.role(r, 0, 0, 44), 560, y + 6); T(gr, R.name, { f: 'TH', s: 30, x: 618, y: y + 4 }); T(gr, n, { s: 44, c: t ? 'yellow' : 'mute', x: 780, y }); T(gr, R.tip, { f: 'BB', s: 20, lh: 28, c: 'mute', x: 560, y: y + 58, w: 290 });
        [2, 4].forEach((m, j) => { const on = t > j; T(gr, `${m} ตัว ${R.team[j]}`, { f: 'BB', s: 20, c: on ? 'pick' : 'mute', x: 560, y: y + 128 + j * 29 }) });
        all.forEach((c, j) => {
          const id = FV.id(k, c), C = FV.CARDS[id], on = pick.includes(c), e = S.hit(gr, 890 + j * 242, y + 2, 230, 188, C.name, () => { if (on) pick = pick.filter(x => x !== c); else if (pick.length >= FV.COMBO_MAX) return FV.Sfx.bad(); else pick.push(c); last = c; FV.Sfx.ui(!on); draw() }, 'cunit' + (on ? ' on' : '') + (last === c || last < 0 && on ? ' pop1' : '')); e.dataset.card = id; e.dataset.star = 1; e.setAttribute('aria-pressed', on);
          D.svg(e, 230, 188, D.pg([20, 0, 230, 0, 214, 146, 4, 146], on ? 'hb' : 'ink') + D.pg([4, 146, 214, 146, 210, 188, 0, 188], on ? 'yellow' : 'royal')); const im = S.img(e, id, 26, 4, 176, 142, 'contain'); im.className = 'cim';
          T(e, C.latin ? C.name.toUpperCase() : C.name, { f: C.latin ? 'L' : 'TH', s: C.latin ? 32 : C.name.length > 13 ? 18 : 21, c: on ? 'pen' : 'fg', x: 16, y: C.latin ? 147 : C.name.length > 13 ? 153 : 150 }); T(e, C.cost + ' G', { s: 30, c: on ? 'pen' : 'yellow', x: 170, y: 148 }); if (on) D.svg(e, 32, 32, D.pg([5, 0, 32, 0, 27, 30, 0, 30], 'bk') + '<path d="M8 15l6 6 11-13" fill="none" stroke="#FFD60A" stroke-width="5"/>', 190, 6);
        });
      });
    }; draw(); if (!go.modal) S.keys = e => { if (e.code === 'Escape') close(go.back); else if (e.code === 'Enter' && e.target === document.body && pick.length) save() }; return () => close();
  };
})();
