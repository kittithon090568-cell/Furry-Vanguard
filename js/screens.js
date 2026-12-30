// จอเมนู เลือกเด็ค กติกา ตั้งค่า และผลการแข่ง ตรงกับไฟล์ออกแบบใน figma-ui
(function () {
  const FV = window.FV, D = FV.D, S = FV.Screens = {};
  const { poly, T, half, btn, card } = D;
  const img = (par, id, x, y, w, h, fit = 'cover') => { const i = document.createElement('img'); i.src = FV.URL[id]; i.alt = ''; i.draggable = false; i.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;object-fit:${fit}`; par.appendChild(i); return i };
  S.img = img;
  const clipImg = (par, id, x, y, w, h, clip, pos = '50% 50%') => { const i = img(par, id, x, y, w, h); i.style.clipPath = `polygon(${clip})`; i.style.objectPosition = pos; return i };
  S.clipImg = clipImg;
  // ปุ่มที่เป็นแผง: กดด้วยเมาส์ แป้น Enter หรือ Space ได้
  const hit = (par, x, y, w, h, label, go, cls = '') => { const e = document.createElement('div'); e.className = 'hit ' + cls; e.tabIndex = 0; e.setAttribute('role', 'button'); e.setAttribute('aria-label', label); e.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px`; par.appendChild(e); e.onclick = go; e.onpointerenter = () => FV.Sfx.tick(); e.onkeydown = q => { if (q.code === 'Enter' || q.code === 'Space') { q.preventDefault(); q.stopPropagation(); go() } }; return e };
  S.hit = hit;

  S.menu = go => {
    const s = FV.UI.screen(), a = D.layer(s), b = D.layer(s, 'in-r'), c = D.layer(s, 'in-l'), e = D.layer(s, 'in-l'); e.style.animationDelay = '.08s';
    poly(a, [0, 0, 1920, 0, 1920, 1080, 0, 1080], 'ink'); poly(b, [1150, 0, 1920, 0, 1920, 1080, 790, 1080], 'yellow'); poly(b, [1116, 0, 1150, 0, 790, 1080, 756, 1080], 'white'); half(b, 1010, 330, 20, 8, 910, 750, 'ink', .9); img(b, 'hero', 860, 70, 1010, 1010, 'contain');
    T(c, 'FURRY', { s: 132, x: 92, y: 92, r: 4 }); poly(c, [84, 236, 620, 199, 604, 330, 62, 368], 'white'); T(c, 'VANGUARD', { s: 132, c: 'ink', x: 96, y: 220, r: 4 });
    const M = [go.old && ['CONTINUE', 'เล่นเนื้อเรื่องต่อ', go.cont], ['STORY', 'เนื้อเรื่อง 5 ตอน', go.play], ['MATCH', 'แข่ง 6 คน กับเพื่อนหรือบอต', go.quick], ['TUTORIAL', FV.opt.tut ? 'สอนเล่น 3 รอบ' : 'เริ่มที่นี่ถ้าเพิ่งเคยเล่น', go.teach], ['RULES', 'วิธีเล่น', go.rules], ['SETTINGS', 'เสียงและกราฟิก', go.settings]].filter(Boolean); let y = 452;
    M.forEach(([t, sub, f], i) => { btn(e, 84 - (y - 452) * .1, y, i ? 470 : 520, i ? 62 : 78, t, { on: !i, bare: !!i, s: i ? 46 : 60, ss: 22, pad: 22, gap: 18, sub, go: f }); y += i ? 70 : 94 });
  };

  // ---------- เลือกเด็ค: รายชื่อซ้าย ตัวเอกกลาง รายละเอียดและยูนิตในเด็คขวา
  const PANEL = ['CI', 'TI', 'GR', 'EC'];
  S.deck = (cur, go, line) => {
    const s = FV.UI.screen(), a = D.layer(s), m = D.layer(s), l = D.layer(s, 'in-l'), r = D.layer(s, 'in-r'), t = D.layer(s); poly(a, [0, 0, 1920, 0, 1920, 1080, 0, 1080], 'navy'); D.bar(t, 'DECK SELECT', line || 'เลือกขบวนที่จะพาไปเจอ Mira'); D.foot(t);
    let sel = cur; const next = () => { S.keys = null; S.combo(sel, { ok: () => go.ok(sel), back: () => S.deck(sel, go, line) }) }; btn(t, 1576, 1010, 270, 58, 'CONFIRM', { on: 1, s: 42, sub: 'ใช้เด็คนี้', go: next }); btn(t, 64, 1012, 150, 54, 'BACK', { s: 34, key: 'Esc', go: go.back });
    const draw = first => {
      const d = FV.TEAM[sel]; m.innerHTML = l.innerHTML = r.innerHTML = ''; poly(m, [700, 72, 1270, 72, 1050, 1000, 480, 1000], d.css); half(m, 760, 300, 20, 8, 500, 700, 'ink', .4).style.clipPath = 'polygon(9.4% 0,83% 0,73% 100%,0 100%)'; const im = img(m, sel + '-06', 430, 220, 810, 710, 'contain'); if (first !== 1) im.classList.add('slam');
      PANEL.forEach((k, i) => { const q = FV.TEAM[k], on = k === sel, e = hit(l, on ? 64 : 44, 150 + i * 134, 380, 120, `เด็ค ${q.name} ${q.how}`, () => { if (sel === k) return; sel = k; FV.Sfx.ui(1); draw() }, 'deckp' + (on ? ' on' : '')); e.setAttribute('aria-pressed', on); D.svg(e, 380, 120, D.pg([24, 0, 380, 0, 356, 116, 0, 116], on ? 'yellow' : 'ink') + D.pg([24, 0, 146, 0, 122, 116, 0, 116], q.css)); const p = img(e, k + '-06', 0, -8, 146, 124, 'contain'); p.className = 'dkimg'; T(e, q.name, { s: 54, c: on ? 'ink' : 'white', x: 166, y: 14 }); T(e, q.how, { f: 'TH', s: 22, c: on ? 'ink' : 'white', x: 164, y: 72 }) });
      T(r, d.name, { s: 104, x: 1290, y: 122 }); T(r, d.how, { f: 'TH', s: 30, c: 'yellow', x: 1290, y: 246 }); T(r, d.tip, { f: 'BB', s: 24, lh: 36, x: 1290, y: 300, w: 560 }); T(r, `ใช้ ${d.need} ชื่อเปิดโบนัสทีม`, { f: 'BB', s: 22, x: 1290, y: 388 }); T(r, `สกิลแวนการ์ด ${d.ace}: ${d.act || 'ล้มครบ 4 ตัว'}`, { f: 'BB', s: 22, x: 1290, y: 422 });
      ['T', 'F', 'R', 'S'].forEach((q, i) => { const y = 492 + i * 116, R = FV.ROLE[q]; D.svg(r, 34, 34, D.role(q, 0, 0, 34), 1290, y + 34); T(r, R.name, { f: 'TH', s: 22, x: 1334, y: y + 34 }); FV.POOL.map(n => FV.id(sel, n)).filter(id => FV.CARDS[id].role === q).forEach((id, j) => { const e = document.createElement('div'); e.className = 'hit'; e.dataset.card = id; e.dataset.star = 1; e.style.cssText = `position:absolute;left:${1446 + j * 106}px;top:${y}px;width:100px;height:100px`; r.appendChild(e); D.svg(e, 100, 100, D.pg([10, 0, 100, 0, 90, 100, 0, 100], 'ink')); img(e, id, 4, 8, 92, 84, 'contain') }) });
      T(r, 'ชี้ค้างที่ตัวละครเพื่ออ่านการ์ด', { f: 'BB', s: 20, op: .75, x: 1290, y: 952 });
    }; draw(1);
    s.tabIndex = -1; S.keys = e => { const i = PANEL.indexOf(sel), v = { ArrowDown: 1, ArrowRight: 1, ArrowUp: 3, ArrowLeft: 3 }[e.code]; if (v) { sel = PANEL[(i + v) % 4]; FV.Sfx.ui(1); draw() } else if (e.code === 'Enter' && e.target === document.body) next(); else if (e.code === 'Escape') go.back() };
  };

  // หน้าต่างซ้อน: เห็นเกมข้างหลัง แผงกว้างเท่าที่เนื้อหาใช้
  const sheet = (title, x, y, w, h) => { const o = FV.UI.modal(), a = D.layer(o, 'in-f'), b = D.layer(o, 'in-l'), p = poly(a, [0, 0, 1920, 0, 1920, 1080, 0, 1080], 'ink', { op: .74 }); p.classList.add('hit'); p.style.cursor = 'default'; poly(b, [x + 20, y, x + w, y, x + w - 20, y + h, x, y + h], 'navy'); const g = D.layer(b), t = T(g, title, { s: 72, c: 'ink', x: x + 48, y: y - 38, r: 2 }), W = t.offsetWidth; g.prepend(poly(g, [x + 24, y - 36, x + W + 84, y - 50, x + W + 66, y + 44, x + 4, y + 52], 'white')); return [o, b] };
  S.sheet = sheet;
  S.rules = () => {
    const X = 300, Y = 190, [o, b] = sheet('RULES', X, Y, 1320, 740), R = [
      ['เป้าหมาย', 'ทุกคนมีป้อมเลือด 13 แพ้หนึ่งรอบป้อมเสีย 1 ป้อมแตกคือตกรอบ\nแมตช์มี 6 คน ย้ายไปแมปใหม่ทุกสเตจ จับคู่ใหม่ทุกรอบ\nคนสุดท้ายที่เหลือชนะ'],
      ['เตรียมทีม', 'ซื้อการ์ดจากร้าน แล้วลากจากที่นั่งสำรองลงช่องฝั่งเรา 10 × 10\nการ์ดชื่อเดียวกันครบ 3 ใบรวมดาวเอง\nกด RIDE เพิ่มเกรดแวนการ์ด ยูนิตลงสนามได้เมื่อเกรดไม่เกินแวนการ์ด\nหมดเวลาแล้วทีมจะล็อก วางเพิ่มไม่ได้'],
      ['วางของกั้นทาง', 'กด BUILD แล้วลากของลงช่องฝั่งเรา ใช้แต้มก่อสร้าง ไม่ใช้ทอง\nเริ่มมี 8 แต้ม ได้เพิ่มรอบละ 5 ของที่แข็งแรงใช้แต้มมากกว่า\nแตะชิ้นไหนจะมีลูกศร 4 ทิศ กดเพื่อหันหน้า หลัง ซ้าย ขวา หรือกด Q\nของ 5 ชิ้นสุ่มใหม่ทุกรอบ ไม่ถูกใจกด SHUFFLE จ่าย 1 แต้ม\nลากของที่เราวางลงแถบล่างเพื่อเก็บคืนเป็นแต้ม\nศัตรูต้องเดินอ้อมหรือพังก่อน พังแล้วหายไปจนจบสเตจ\nเริ่มสู้แล้วทุกอย่างล็อก ย้ายไม่ได้'],
      ['แมปและเส้นทาง', 'ทุกชิ้นฝั่งเราลากย้ายได้ไม่จำกัด ทั้งอาคาร รถ ราง น้ำ และแท่นสูง\nคู่แข่งก็ย้ายของฝั่งตัวเองได้เหมือนกัน แต่ย้ายของเราไม่ได้\nเส้นแดงคือทางที่ศัตรูจะเดินมา ลากของค้างไว้จะเห็นผลก่อนปล่อย\nเส้นฟ้าคือทางบุกของเรา ลากธงไปวางเพื่อเลือกทาง แตะธงเพื่อยกเลิก\nยิ่งศัตรูเดินนานและโดนยิงนาน เรายิ่งได้เปรียบ\nขึ้นสเตจใหม่ได้แมปและผังใหม่ ของที่วางไว้คืนเป็นแต้มก่อสร้าง'],
      ['สเตจและบอส', 'แต่ละสเตจมีหลายรอบ ดูไอคอนด้านบน\nPOWER CARD: เลือกการ์ดพลัง 1 ใบ มีผลทั้งแมตช์\nEVENT: รอบนั้นมีเหตุการณ์พิเศษกับทั้งสองฝั่ง\nMARKET: หยิบของฟรี 1 ชิ้น\nBOSS: ทุกคนสู้บอสในสนามตัวเอง ชนะได้ของพิเศษ แพ้ป้อมเสียเลือด 1\nตั้งแต่สเตจ 4 บุกป้อมสำเร็จแล้วบุกซ้ำได้อีกครั้ง'],
      ['พื้นที่พิเศษ', 'แท่นสูง: แครี่กับซัพพอร์ตขึ้นได้ ยิงไกลและแรงขึ้น\nถังน้ำมัน: แตกแล้วระเบิดรอบตัว โดนทั้งสองฝั่ง\nน้ำขังหรือโคลน: เดินช้าลง\nรางไฟฟ้าหรือท่อไอน้ำ: เตือนก่อนแล้วปล่อยเป็นจังหวะ\nอาคารและรถ: บังทางอยู่ พังแล้วเดินผ่านได้'],
      ['ต่อสู้', 'ยูนิตเดินหาศัตรูและสู้เอง ตัวที่ล้มไม่กลับมาในรอบนั้น\nยูนิตหมดแล้วแวนการ์ดออกมาสู้เอง ถ้าล้มอีกจึงแพ้รอบ\nหมดเวลาแล้วฝั่งที่เลือดรวมมากกว่าชนะ'],
      ['บทบาท', null],
      ['Guard', 'ตอนป้อมโดนบุก ทิ้งการ์ดจากมือให้โล่รวมถึงพลังที่บุกมา ป้อมจะไม่เสียเลือด\nฝั่งบุกยังเปิด Drive เพิ่มพลังได้อีก กันเผื่อไว้ 10000'],
      ['แวนการ์ด', 'เฝ้าป้อมจนกว่ายูนิตจะหมด แล้วจะออกมาสู้เอง\nล้มศัตรูได้หมดจะบุกไปตีป้อมคู่แข่ง\nยูนิตที่รอดช่วยเพิ่มพลังตัวละ 1000\nเปิด Drive ได้การ์ดเข้ามือ ถ้าเจอทริกเกอร์ได้พลังเพิ่ม 10000'],
      ['ห้องและบอต', 'สร้างห้องแล้วส่งรหัสให้เพื่อน เพื่อนใส่รหัสที่ JOIN\nที่ว่างเติมบอตได้จนครบ 6 คน\nใครหลุดระหว่างแข่ง ระบบเล่นแทนให้'],
      ['คีย์ลัด', [['D', 'รีเฟรชร้าน'], ['F', 'ซื้อ XP'], ['R', 'ไรด์ หรือใช้สกิลแวนการ์ดตอนสู้'], ['E', 'ขายยูนิต หรือเก็บของที่ชี้อยู่'], ['B', 'วางของ เลือกชิ้นด้วย 1-5'], ['Q', 'หันของที่เลือกทีละทิศ'], ['Enter', 'พร้อมสู้'], ['1-9', 'เลือกการ์ดตอน Guard'], ['Space', 'ยืนยัน Guard หรือกด N เพื่อไม่ Guard'], ['+ -', 'ซูม หรือหมุนล้อเมาส์ กด 0 กลับมุมเดิม'], ['P', 'พัก']]],
    ]; let at = 0; const l = D.layer(b), c = D.layer(b), draw = () => {
      l.innerHTML = c.innerHTML = ''; R.forEach((r, i) => { const y = Y + 70 + i * 53, on = i === at, e = hit(l, X + 36 - i * 1.7, y, 270, 51, r[0], () => { at = i; FV.Sfx.ui(1); draw() }, 'trow' + (on ? ' on' : '')); e.setAttribute('aria-pressed', on); D.svg(e, 270, 51, `<polygon class="bg" points="11 0 270 0 259 51 0 51" fill="${on ? '#FFE92E' : '#fff'}" fill-opacity="${on ? 1 : 0}"/>`); T(e, r[0], { f: 'TH', s: 26, c: on ? 'ink' : 'white', x: 32, y: 6 }) });
      const x = X + 372, y = Y + 84, q = R[at][1]; T(c, R[at][0], { f: 'TH', s: 44, c: 'yellow', x, y: y - 8 });
      if (typeof q === 'string') T(c, q, { f: 'BB', s: 26, lh: 44, x, y: y + 76, w: 880 });
      else if (q) q.forEach(([k, t], i) => { const Q = y + 80 + i * 46; T(c, k, { f: 'BB key', s: 20, x, y: Q + 4 }); T(c, t, { f: 'BB', s: 24, x: x + 110, y: Q }) });
      else { ['T', 'F', 'R', 'S'].forEach((k, i) => { const V = FV.ROLE[k], Q = y + 78 + i * 104; D.svg(c, 56, 56, D.role(k, 0, 0, 56), x, Q + 6); T(c, V.name, { f: 'TH', s: 28, c: V.col, x: x + 80, y: Q - 4 }); T(c, V.tip, { f: 'BB', s: 22, x: x + 210, y: Q + 1 }); T(c, `ครบ 2 ตัว ${V.team[0]}   ครบ 4 ตัว ${V.team[1]}`, { f: 'BB', s: 20, op: .8, x: x + 80, y: Q + 38 }) }); T(c, 'มานาเต็มแล้วยูนิตใช้สกิลเอง', { f: 'BB', s: 22, x, y: y + 500 }) }
    }; draw(); btn(b, X + 1130, Y + 662, 150, 54, 'BACK', { on: 1, s: 38, key: 'Esc', go: () => FV.UI.closeModal(o) });
  };
  // สองหน้า: การเล่น และกราฟิก กดปุ่มไหนมีผลทันที
  S.settings = (m, tab = 0) => {
    const X = 380, Y = 150, H = 790, W = 1160, [o, b] = sheet(m ? 'PAUSE' : 'SETTINGS', X, Y, W, H), O = FV.opt, G = O.g, body = D.layer(b), tb = D.layer(b);
    const row = (i, h, name, note, list, get, set) => { const y = Y + 158 + i * h; if (i) poly(body, [X + 52, y - 9, X + W - 56, y - 9, X + W - 56, y - 8, X + 52, y - 8], 'white', { op: .14 }); T(body, name, { f: 'TH', s: 26, x: X + 56, y: y + (note ? 0 : 12) }); if (note) T(body, note, { f: 'BB', s: 19, op: .72, x: X + 56, y: y + 36 }); const w = 500 / list.length - 8; list.forEach(([t, v], j) => btn(body, X + 596 + j * (w + 8), y + 4, w, 48, t, { on: get() === v && 'w', s: /[ก-๙]/.test(t) ? 24 : 32, go: () => { set(v); draw() } })) };
    const opt = k => [() => O[k], v => { O[k] = v; FV.saveOpt() }], gfx = k => [() => G[k], v => { G[k] = v; if (k === 'res' || k === 'sh' || k === 'fx') G.man = true; FV.applyG() }], onoff = [['เปิด', true], ['ปิด', false]];
    const draw = () => {
      body.innerHTML = tb.innerHTML = ''; ['GAME', 'GRAPHICS'].forEach((t, i) => btn(tb, X + 52 + i * 236, Y + 78, 220, 52, t, { on: tab === i && 'w', s: 38, go: () => { tab = i; draw() } }));
      if (!tab) { row(0, 104, 'เวลาตัดสินใจ Guard', 'ปกติ 18 ถึง 30 วินาทีตามการ์ดในมือ', [['เร็ว', 6], ['ปกติ', 12], ['ไม่จำกัด', 0]], ...opt('guard')); row(1, 104, 'ความเร็วช่วงต่อสู้', 'เร็วขึ้นทั้งยูนิตและภาพ', [['1X', 1], ['1.5X', 1.5], ['2X', 2]], ...opt('speed')); row(2, 104, 'เสียง', 'เสียงสังเคราะห์ในเกม', onoff, ...opt('sound')); return }
      const pre = () => Object.keys(FV.GPRE).find(k => ['res', 'sh', 'fx'].every(i => FV.GPRE[k][i] === G[i])); row(0, 68, 'คุณภาพรวม', FV.gpu ? 'กำลังใช้ ' + FV.gpu : 'เครื่องช้าเลือกต่ำ การ์ดจอแยกเลือกสูง', [['ต่ำ', 'low'], ['กลาง', 'mid'], ['สูง', 'high'], ['สูงสุด', 'ultra']], pre, FV.preset);
      row(1, 68, 'ความละเอียดภาพ', 'มีผลกับความลื่นมากที่สุด', [['70%', .7], ['100%', 1], ['125%', 1.25], ['160%', 1.6]], ...gfx('res')); row(2, 68, 'เงา', '', [['ปิด', 0], ['ต่ำ', 1], ['กลาง', 2], ['สูง', 3]], ...gfx('sh')); row(3, 68, 'เอฟเฟกต์', 'ประกายไฟ ควัน และแสงตอนสู้', [['น้อย', 0], ['กลาง', 1], ['เต็ม', 2]], ...gfx('fx')); row(4, 68, 'จำกัด FPS', '30 ประหยัดแบตเตอรี่', [['30', 30], ['60', 60], ['ไม่จำกัด', 0]], ...gfx('fps'));
      row(5, 68, 'ปรับอัตโนมัติ', 'ลดความละเอียดเองเมื่อภาพกระตุก', onoff, ...gfx('auto')); row(6, 68, 'เต็มจอ', '', onoff, () => !!document.fullscreenElement, v => { FV.full(v); setTimeout(() => body.isConnected && draw(), 400) }); row(7, 68, 'แสดงตัวเลข FPS', '', onoff, ...gfx('meter'));
    }; draw();
    const y = Y + H - 74; if (m) { btn(b, X + 40, y, 180, 54, 'LEAVE', { s: 36, sub: 'ออก', go: () => { FV.UI.closeModal(o); m.leave() } }); btn(b, X + 240, y, 150, 54, 'RULES', { s: 36, go: S.rules }); btn(b, X + W - 316, y, 260, 54, 'RESUME', { on: 1, s: 42, key: 'Esc', go: () => FV.UI.closeModal(o) }) }
    else btn(b, X + W - 226, y, 170, 54, 'BACK', { on: 1, s: 40, key: 'Esc', go: () => FV.UI.closeModal(o) });
  };

  S.result = (E, win, go, o) => {
    const me = E.sides[0], L = win ? E.sides[1] : me, s = FV.UI.screen(), a = D.layer(s), b = D.layer(s, 'in-l'), c = D.layer(s, 'in-l'), d = D.layer(s, 'in-u'), q = win ? 'yellow' : 'cinder', ink = win ? 'ink' : 'white'; c.style.animationDelay = '.2s';
    poly(a, [0, 0, 1920, 0, 1920, 1080, 0, 1080], 'navy'); clipImg(a, win ? 'hero' : o.loseImg || o.lose, 860, 0, 1060, 1000, '26% 0,100% 0,100% 100%,0 100%', win ? '50% 20%' : '60% 50%'); poly(a, [1104, 0, 1136, 0, 860, 1000, 828, 1000], 'white'); D.foot(a);
    poly(b, [0, 130, 900, 96, 852, 300, 0, 328], q); T(b, win ? 'VICTORY' : 'DEFEAT', { s: 200, c: ink, x: 74, y: 100, r: 2 }); T(b, win ? o.won : o.lost, { f: 'TH', s: 34, x: 78, y: 372 });
    [[E.round, 'รอบ'], [me.stats.hit, 'ตีป้อมสำเร็จ'], [me.stats.retire, 'ชนะศัตรู'], [me.stats.guard, 'ใช้การ์ดกัน']].forEach(([n, t], i) => { T(c, n, { s: 84, c: 'yellow', x: 78 + i * 182, y: 452 }); T(c, t, { f: 'BB', s: 22, x: 80 + i * 182, y: 552 }) });
    T(c, `การ์ดดาเมจของ ${L.name}  ${L.dmg.length}/${E.life}`, { f: 'TH', s: 26, x: 78, y: 646 }); L.dmg.forEach((q, i) => card(c, q.id, 78 + i * Math.min(136, 600 / Math.max(1, L.dmg.length - 1)), 700, .54, 1, 0, { k: 'hit' }));
    const B = (list) => { let x = 64; list.forEach(([t, sub, f], i) => { if (!i) return btn(d, 1520, 1010, 326, 58, t, { on: 1, s: 42, sub, go: f }); const w = t.length > 7 ? 300 : 220; btn(d, x, 1012, w, 54, t, { s: 34, sub, go: f }); x += w + 24 }) };
    if (go.tut) return B([['MATCH', 'แข่ง 6 คน', go.tut.play], ['MENU', 'กลับเมนู', go.menu], ['STORY', 'เนื้อเรื่อง', go.tut.story]]);
    if (go.story) return B([['NEXT', 'เล่นเนื้อเรื่องต่อ', go.story], ['MENU', 'กลับเมนู', go.menu], ['REMATCH', 'แข่งใหม่', go.again]]);
    B([['REMATCH', 'เล่นอีกครั้ง', go.again], ['MENU', 'กลับเมนู', go.menu], ['CHANGE DECK', 'เลือกเด็คใหม่', go.deck]]);
  };
})();
