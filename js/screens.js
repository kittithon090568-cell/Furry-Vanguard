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

  // ---------- เลือกเด็ค: รายชื่อซ้าย ตัวเอกกลาง รายละเอียดและยูนิตในเด็คขวา
  const PANEL = ['CI', 'TI', 'GR', 'EC'];
  S.deck = (cur, go, line) => {
    const s = D.world(FV.UI.screen(), cur), a = D.layer(s), m = D.layer(s), l = D.layer(s, 'in-l'), r = D.layer(s, 'in-r'), t = D.layer(s); D.field(a); D.bar(t, 'DECK SELECT', line || 'เลือกขบวนที่จะพาไปเจอ Mira'); D.foot(t);
    let sel = cur, hero = null; const next = () => { S.keys = null; S.combo(sel, { ok: () => go.ok(sel), back: () => S.deck(sel, go, line) }) }; btn(t, 1576, 1010, 270, 58, 'CONFIRM', { on: 1, s: 42, sub: 'ใช้เด็คนี้', go: next }); btn(t, 64, 1012, 150, 54, 'BACK', { s: 34, key: 'Esc', go: go.back });
    // รายชื่อเด็คอยู่กับที่ตลอด แผ่นเหลืองแผ่นเดียวเลื่อนไปหาเด็คที่เลือก
    const Y = i => 150 + i * 134; PANEL.forEach((k, i) => poly(l, [68, Y(i), 424, Y(i), 400, Y(i) + 116, 44, Y(i) + 116], 'ink')); const pl = D.layer(l, 'selp'); poly(pl, [80, 158, 454, 158, 430, 274, 56, 274], 'bk'); poly(pl, [68, 150, 444, 150, 420, 266, 44, 266], 'yellow');
    const rows = PANEL.map((k, i) => { const q = FV.TEAM[k], e = hit(l, 44, Y(i), 380, 120, `เด็ค ${q.name} ${q.how}`, () => pick(k, 1), 'deckp'); D.svg(e, 380, 120, D.pg([24, 0, 146, 0, 122, 116, 0, 116], q.lt) + D.pg([146, 0, 152, 0, 128, 116, 122, 116], '#fff')); const p = img(e, k + '-06', 8, 4, 130, 108, 'contain'); p.className = 'dkimg'; T(e, q.name, { s: 54, x: 170, y: 14 }); T(e, q.how, { f: 'TH', s: 22, x: 168, y: 72 }); return e });
    const slab = D.layer(m), hl = D.layer(m), body = D.layer(r);
    const draw = first => {
      const d = FV.TEAM[sel], at = PANEL.indexOf(sel); D.world(s, sel); rows.forEach((e, i) => { e.classList.toggle('on', i === at); e.setAttribute('aria-pressed', i === at) }); pl.style.transform = `translateY(${at * 134}px)`; slab.innerHTML = body.innerHTML = ''; D.slab(slab, [700, 72, 1270, 72, 1050, 1000, 480, 1000], d);
      if (hero) { const o = hero; o.className = 'hero hout'; setTimeout(() => o.remove(), 360) } hero = D.hero(hl, sel + '-06', 430, 220, 810, 710); const r = D.layer(body, first === 1 ? '' : 'swap');
      T(r, d.name, { s: 104, x: 1290, y: 122 }); T(r, d.how, { f: 'TH', s: 30, c: 'yellow', x: 1290, y: 246 }); T(r, d.tip, { f: 'BB', s: 24, lh: 36, x: 1290, y: 300, w: 560 }); T(r, `ใช้ ${d.need} ชื่อเปิดโบนัสทีม`, { f: 'BB', s: 22, c: 'mute', x: 1290, y: 388 }); T(r, `สกิลแวนการ์ด ${d.ace}: ${d.act || 'ล้มครบ 4 ตัว'}`, { f: 'BB', s: 22, c: 'mute', x: 1290, y: 422 });
      ['T', 'F', 'R', 'S'].forEach((q, i) => { const y = 492 + i * 116, R = FV.ROLE[q]; D.svg(r, 34, 34, D.role(q, 0, 0, 34), 1290, y + 34); T(r, R.name, { f: 'TH', s: 22, x: 1334, y: y + 34 }); FV.POOL.map(n => FV.id(sel, n)).filter(id => FV.CARDS[id].role === q).forEach((id, j) => { const e = document.createElement('div'); e.className = 'hit dku'; e.dataset.card = id; e.dataset.star = 1; e.style.cssText = `position:absolute;left:${1446 + j * 106}px;top:${y}px;width:100px;height:100px;animation-delay:${(.05 + (i + j) * .035).toFixed(3)}s`; r.appendChild(e); D.svg(e, 100, 100, D.pg([10, 0, 100, 0, 90, 100, 0, 100], 'hb')); img(e, id, 4, 8, 92, 84, 'contain') }) });
      T(r, 'คลิกขวาที่ตัวละครเพื่ออ่านการ์ด', { f: 'BB', s: 20, c: 'mute', x: 1290, y: 952 });
    }, pick = k => { if (sel === k) return; sel = k; FV.Sfx.ui(1); draw() }; draw(1);
    s.tabIndex = -1; S.keys = e => { const i = PANEL.indexOf(sel), v = { ArrowDown: 1, ArrowRight: 1, ArrowUp: 3, ArrowLeft: 3 }[e.code]; if (v) pick(PANEL[(i + v) % 4]); else if (e.code === 'Enter' && e.target === document.body) next(); else if (e.code === 'Escape') go.back() };
  };

  // หน้าต่างซ้อน: เห็นเกมข้างหลัง แผงกว้างเท่าที่เนื้อหาใช้
  const sheet = (title, x, y, w, h) => { const o = D.world(FV.UI.modal(), 'HQ'), a = D.layer(o, 'in-f'), b = D.layer(o, 'in-l'), p = poly(a, [0, 0, 1920, 0, 1920, 1080, 0, 1080], 'bk', { op: .8 }); p.classList.add('hit'); p.style.cursor = 'default'; const F = [x + 20, y, x + w, y, x + w - 20, y + h, x, y + h]; poly(b, F, 'edge').style.transform = 'translate(-12px,12px)'; poly(b, F, 'yellow').style.transform = 'translate(12px,-10px)'; poly(b, F, 'navy'); const fx = D.layer(b); fx.style.clipPath = `polygon(${F[0]}px ${F[1]}px,${F[2]}px ${F[3]}px,${F[4]}px ${F[5]}px,${F[6]}px ${F[7]}px)`; D.field(fx).remove(); const g = D.layer(b), t = T(g, title, { s: 72, x: x + 48, y: y - 38, r: 2 }), W = t.offsetWidth; g.prepend(poly(g, [x + 24, y - 36, x + W + 84, y - 50, x + W + 66, y + 44, x + 4, y + 52], 'bk')); t.style.color = 'var(--yellow)'; g.classList.add('plate'); return [o, b] };
  S.sheet = sheet;
  S.rules = () => {
    const X = 300, Y = 190, [o, b] = sheet('RULES', X, Y, 1320, 740), R = [
      ['เป้าหมาย', 'โหมดแข่งมีป้อมเลือด 13 เนื้อเรื่องมี 6\nแพ้หนึ่งรอบป้อมเสีย 1 ป้อมแตกคือตกรอบ\nโหมดแข่งมี 6 คน ย้ายไปแมปใหม่ทุกสเตจ จับคู่ใหม่ทุกรอบ\nคนสุดท้ายที่เหลือชนะ'],
      ['ทองและร้านค้า', 'ได้ทองรอบละ 5 บวกดอกเบี้ย ดูที่วงแหวนรอบทอง\nดอกเบี้ย: ทองที่เหลือข้ามรอบทุก 10 ได้เพิ่ม 1\nเพดานสเตจ 1 คือ +3 แล้วเพิ่มสเตจละ 1 จนถึง +6 ตั้งแต่สเตจ 4\nBUY XP จ่าย 4 ทอง เลเวลคือจำนวนยูนิตที่วางได้\nREFRESH จ่าย 2 ทอง สุ่มการ์ดชุดใหม่ 5 ใบ\nปุ่มแม่กุญแจใต้ REFRESH เก็บการ์ดชุดนี้ไว้ถึงรอบหน้า'],
      ['เตรียมทีม', 'ซื้อการ์ดจากร้าน แล้วลากจากที่นั่งสำรองลงช่องฝั่งเรา 10 × 10\nการ์ดชื่อเดียวกันครบ 3 ใบรวมดาวเอง\nกด RIDE เพิ่มเกรดแวนการ์ด ยูนิตลงสนามได้เมื่อเกรดไม่เกินแวนการ์ด\nหมดเวลาแล้วทีมจะล็อก วางเพิ่มไม่ได้'],
      ['วางของกั้นทาง', 'กด BUILD แล้วลากของลงช่องฝั่งเรา ใช้แต้มก่อสร้าง ไม่ใช้ทอง\nเริ่มมี 8 แต้ม ได้เพิ่มรอบละ 5 ของที่แข็งแรงใช้แต้มมากกว่า\nแตะชิ้นไหนจะมีลูกศร 4 ทิศ กดเพื่อหันหน้า หลัง ซ้าย ขวา หรือกด Q\nของ 5 ชิ้นสุ่มใหม่ทุกรอบ ไม่ถูกใจกด NEW จ่าย 1 แต้ม\nลากของที่เราวางลงมุมขวาล่างเพื่อเก็บคืนเป็นแต้ม\nศัตรูต้องเดินอ้อมหรือพังก่อน พังแล้วหายไปจนจบสเตจ\nเริ่มสู้แล้วทุกอย่างล็อก ย้ายไม่ได้'],
      ['แมปและเส้นทาง', 'ทุกชิ้นฝั่งเราลากย้ายได้ไม่จำกัด ทั้งอาคาร รถ ราง น้ำ และแท่นสูง\nคู่แข่งก็ย้ายของฝั่งตัวเองได้เหมือนกัน แต่ย้ายของเราไม่ได้\nเส้นแดงคือทางที่ศัตรูจะเดินมา ลากของค้างไว้จะเห็นผลก่อนปล่อย\nเส้นฟ้าคือทางบุกของเรา ลากธงไปวางเพื่อเลือกทาง แตะธงเพื่อยกเลิก\nยิ่งศัตรูเดินนานและโดนยิงนาน เรายิ่งได้เปรียบ\nขึ้นสเตจใหม่ได้แมปและผังใหม่ ของที่วางไว้คืนเป็นแต้มก่อสร้าง'],
      ['สเตจและบอส', 'แต่ละสเตจมีหลายรอบ ดูไอคอนด้านบน\nPOWER CARD: เลือกการ์ดพลัง 1 ใบ มีผลทั้งแมตช์\nEVENT: รอบนั้นมีเหตุการณ์พิเศษกับทั้งสองฝั่ง\nMARKET: หยิบของฟรี 1 ชิ้น\nBOSS: ทุกคนสู้บอสในสนามตัวเอง ชนะได้ของพิเศษ แพ้ป้อมเสียเลือด 1\nตั้งแต่สเตจ 4 บุกป้อมสำเร็จแล้วบุกซ้ำได้อีกครั้ง'],
      ['พื้นที่พิเศษ', 'แท่นสูง: แครี่กับซัพพอร์ตขึ้นได้ ยิงไกลและแรงขึ้น\nถังน้ำมัน: แตกแล้วระเบิดรอบตัว โดนทั้งสองฝั่ง\nน้ำขังหรือโคลน: เดินช้าลง\nรางไฟฟ้าหรือท่อไอน้ำ: เตือนก่อนแล้วปล่อยเป็นจังหวะ\nอาคาร รถ และสิ่งของ: ยูนิตพังเฉพาะของฝั่งตรงข้าม ของฝั่งตัวเองจะเดินอ้อม'],
      ['ต่อสู้', 'ยูนิตเดินหาศัตรูและสู้เอง ตัวที่ล้มไม่กลับมาในรอบนั้น\nยูนิตหมดแล้วแวนการ์ดออกมาสู้เอง ถ้าล้มอีกจึงแพ้รอบ\nหมดเวลาแล้วฝั่งที่เลือดรวมมากกว่าชนะ'],
      ['คำสั่งยูนิต', 'คลิกขวาที่ยูนิตของเราก่อนเริ่มสู้ แล้วเลือกคำสั่งข้างการ์ด\nหรือชี้ที่ตัวแล้วกด T เพื่อสลับ คำสั่งอยู่ต่อทุกรอบจนกว่าจะเปลี่ยน\n\nROAM เดินอิสระ: หาศัตรูเอง เดินตามธง ถอยเมื่อโดนประชิด\nHOLD อยู่กับที่: เฝ้าจุดที่วาง ให้ศัตรูเดินเข้ามาหา แต่ตีเบาลง ไม่เก็บของ\nALL IN สู้จนตาย: พุ่งใส่ทันที ไม่ถอย ใกล้ล้มแล้วตีแรงขึ้น\n\nเหลือแต่ตัวที่ HOLD กับซัพพอร์ตที่เดินตามทั้งสองฝั่ง ทุกตัวจะออกเดินทันที\n20 วินาทีสุดท้ายก็เช่นกัน'],
      ['บทบาท', null],
      ['Guard', 'ตอนป้อมโดนบุก ทิ้งการ์ดจากมือให้โล่รวมถึงพลังที่บุกมา ป้อมจะไม่เสียเลือด\nฝั่งบุกยังเปิด Drive เพิ่มพลังได้อีก กันเผื่อไว้ 10000'],
      ['แวนการ์ด', 'เฝ้าป้อมจนกว่ายูนิตจะหมด แล้วจะออกมาสู้เอง\nล้มศัตรูได้หมดจะบุกไปตีป้อมคู่แข่ง\nยูนิตที่รอดช่วยเพิ่มพลังตัวละ 1000\nเปิด Drive ได้การ์ดเข้ามือ ถ้าเจอทริกเกอร์ได้พลังเพิ่ม 10000'],
      ['ห้องและบอต', 'เลือกเด็คและคอมโบก่อน แล้วสร้างห้องหรือใส่รหัสที่ JOIN\nที่ว่างเติมบอตได้จนครบ 6 คน อยากเล่นคนเดียวก็เติมบอตให้เต็ม\nใครหลุดระหว่างแข่ง ระบบเล่นแทนให้'],
      ['คีย์ลัด', [['W A S D', 'เลื่อนกล้อง'], ['Space', 'เปิดหรือซ่อนร้านค้า'], ['X', 'รีเฟรชร้าน'], ['F', 'ซื้อ XP'], ['R', 'ไรด์ หรือใช้สกิลแวนการ์ดตอนสู้'], ['คลิกขวา', 'ดูข้อมูลยูนิต การ์ด หรือของบนสนาม จอสัมผัสใช้กดค้าง'], ['T', 'เปลี่ยนคำสั่งของยูนิตที่ชี้อยู่'], ['E', 'ขายยูนิต หรือเก็บของที่ชี้อยู่'], ['B', 'วางของ เลือกชิ้นด้วย 1-5'], ['Q', 'หันของที่เลือกทีละทิศ'], ['Enter', 'พร้อมสู้'], ['1-9', 'เลือกการ์ดตอน Guard'], ['N', 'ไม่ Guard'], ['+ -', 'ซูม หรือหมุนล้อเมาส์ กด 0 กลับมุมเดิม'], ['P', 'พัก']]],
    ]; let at = 0; const l = D.layer(b), c = D.layer(b), draw = () => {
      l.innerHTML = c.innerHTML = ''; R.forEach((r, i) => { const y = Y + 66 + i * 46.5, on = i === at, e = hit(l, X + 36 - i * 1.7, y, 270, 45, r[0], () => { at = i; FV.Sfx.ui(1); draw() }, 'trow' + (on ? ' on' : '')); e.setAttribute('aria-pressed', on); D.svg(e, 270, 45, `<polygon class="bg" points="11 0 270 0 259 45 0 45" fill="${on ? 'var(--yellow)' : '#fff'}" fill-opacity="${on ? 1 : 0}"/>`); T(e, r[0], { f: 'TH', s: 26, c: on ? 'pen' : 'fg', x: 32, y: 3 }) });
      const x = X + 372, y = Y + 84, q = R[at][1]; T(c, R[at][0], { f: 'TH', s: 44, c: 'yellow', x, y: y - 8 });
      if (typeof q === 'string') T(c, q, { f: 'BB', s: 26, lh: 44, x, y: y + 76, w: 880 });
      else if (q) q.forEach(([k, t], i) => { const Q = y + 72 + i * 41; T(c, k, { f: 'BB key', s: 20, x, y: Q + 4 }); T(c, t, { f: 'BB', s: 24, x: x + 110, y: Q }) });
      else { ['T', 'F', 'R', 'S'].forEach((k, i) => { const V = FV.ROLE[k], Q = y + 78 + i * 104; D.svg(c, 56, 56, D.role(k, 0, 0, 56), x, Q + 6); T(c, V.name, { f: 'TH', s: 28, c: 'yellow', x: x + 80, y: Q - 4 }); T(c, V.tip, { f: 'BB', s: 22, x: x + 210, y: Q + 1 }); T(c, `ครบ 2 ตัว ${V.team[0]}   ครบ 4 ตัว ${V.team[1]}`, { f: 'BB', s: 20, op: .8, x: x + 80, y: Q + 38 }) }); T(c, 'มานาเต็มแล้วยูนิตใช้สกิลเอง', { f: 'BB', s: 22, x, y: y + 500 }) }
    }; draw(); btn(b, X + 1130, Y + 662, 150, 54, 'BACK', { on: 1, s: 38, key: 'Esc', go: () => FV.UI.closeModal(o) }); btn(b, X + 870, Y + 662, 230, 54, 'PICTURES', { s: 36, sub: 'ภาพสอน', go: () => S.guide(FV.M ? FV.M.t.key : FV.opt.deck) });
  };
  // ตั้งค่า: แท็บบนสุดคือหมวด ในแท็บแบ่งเป็นกลุ่มมีหัวข้อ ชี้แถวไหนช่องขวาอธิบายแถวนั้น กดแล้วมีผลทันที
  // STORY = จังหวะการเล่น ใช้ได้เฉพาะเล่นคนเดียว ห้องแข่งใช้ค่ามาตรฐานเท่ากันทุกคน
  S.settings = (m, tab) => {
    const lock = !!(m && m.party), X = 150, Y = 112, H = 880, W = 1620, PX = X + 1096, PW = 476, [o, b] = sheet(m ? 'PAUSE' : 'SETTINGS', X, Y, W, H), O = FV.opt, G = O.g, tb = D.layer(b), body = D.layer(b), info = D.layer(b); if (tab === undefined) tab = lock ? 1 : 0;
    const opt = k => [() => O[k], v => { O[k] = v; FV.saveOpt() }], gfx = k => [() => G[k], v => { G[k] = v; if (k === 'res' || k === 'sh' || k === 'fx') G.man = true; FV.applyG() }], onoff = (a, b) => [['เปิด', true, a], ['ปิด', false, b]], pre = () => Object.keys(FV.GPRE).find(k => ['res', 'sh', 'fx'].every(i => FV.GPRE[k][i] === G[i]));
    const TRY = { all: () => FV.Sfx.boom(), music: () => FV.Music.tick(), sfx: () => [() => FV.Sfx.cast(-.3, 'CI'), () => FV.Sfx.cast(.3, 'TI'), () => FV.Sfx.cut(0, 1), () => FV.Sfx.boom()][tr++ % 4](), ui: () => FV.Sfx.ui(1), alert: () => FV.Sfx.warn() }, vol = k => [() => O.vol[k], v => { O.vol[k] = v; if (v && !O.sound) O.sound = true; FV.saveOpt() }, k]; let tr = 0;
    // [ชื่อ, คำอธิบาย, [ปุ่ม, ค่า, ความหมาย], อ่านค่า, ตั้งค่า], ชื่อช่องเสียงถ้าเป็นแถบเลื่อน
    const TABS = [
      ['STORY', 'โหมดเนื้อเรื่อง', [['จังหวะการเล่น', [
        ['เวลาตัดสินใจ Guard', 'เวลาเลือกการ์ดกันตอนป้อมโดนบุก ครั้งแรกของแมตช์ไม่จับเวลา', [['เร็ว', 6, '60% ของเวลาปกติ'], ['ปกติ', 12, '18 ถึง 30 วินาที การ์ดในมือเยอะได้เวลาเพิ่ม'], ['ไม่จำกัด', 0, 'คิดได้นานเท่าที่ต้องการ']], ...opt('guard')],
        ['ความเร็วช่วงต่อสู้', 'เร็วขึ้นทั้งยูนิตและภาพ ผลการสู้เหมือนเดิม', [['1X', 1, 'ความเร็วปกติ'], ['1.5X', 1.5, 'เร็วขึ้นครึ่งหนึ่ง'], ['2X', 2, 'เร็วขึ้นเท่าตัว']], ...opt('speed')]]]]],
      ['GRAPHICS', 'ภาพและจอ', [
        ['ภาพ', [
          ['คุณภาพรวม', 'ปรับความละเอียด เงา เอฟเฟกต์ในครั้งเดียว', [['ต่ำ', 'low', 'เครื่องเก่าหรือโน้ตบุ๊กทั่วไป'], ['กลาง', 'mid', 'การ์ดจอในตัว'], ['สูง', 'high', 'การ์ดจอแยก'], ['สูงสุด', 'ultra', 'การ์ดจอแยกแรง ๆ']], pre, FV.preset],
          ['ความละเอียด', 'มีผลกับความลื่นมากที่สุด ภาพกระตุกให้ลดข้อนี้ก่อน', [['70%', .7, 'ลื่นสุด ภาพนุ่มลง'], ['100%', 1, 'เท่าจอ'], ['125%', 1.25, 'ขอบคมขึ้น'], ['160%', 1.6, 'คมสุด ใช้การ์ดจอหนัก']], ...gfx('res')],
          ['เงา', 'เงาของยูนิต อาคาร และบอส', [['ปิด', 0, 'ไม่มีเงา'], ['ต่ำ', 1, 'เงาหยาบ'], ['กลาง', 2, 'เงาบอสขยับตามตัว'], ['สูง', 3, 'ขอบเงาคม']], ...gfx('sh')],
          ['เอฟเฟกต์', 'ประกายไฟ ควัน และแสงตอนสู้', [['น้อย', 0, 'เห็นยูนิตชัดสุด'], ['กลาง', 1, 'ลดจำนวนลงเล็กน้อย'], ['เต็ม', 2, 'ครบทุกอย่าง']], ...gfx('fx')]]],
        ['จอ', [
          ['จำกัด FPS', 'จำนวนภาพต่อวินาทีสูงสุด', [['30', 30, 'ประหยัดแบตเตอรี่'], ['60', 60, 'พอดีกับจอทั่วไป'], ['ไม่จำกัด', 0, 'ตามความเร็วของจอ']], ...gfx('fps')],
          ['ปรับอัตโนมัติ', 'เกมลดความละเอียดให้เองเมื่อภาพกระตุก', onoff('ลื่นก่อน ภาพอาจนุ่มลงชั่วคราว', 'คงความละเอียดที่เลือกไว้'), ...gfx('auto')],
          ['เต็มจอ', 'ซ่อนแถบของเบราว์เซอร์ กด Esc เพื่อออก', onoff('ใช้ทั้งจอ', 'อยู่ในหน้าต่าง'), () => !!document.fullscreenElement, v => { FV.full(v); setTimeout(() => body.isConnected && draw(), 400) }],
          ['แสดงตัวเลข FPS', 'ตัวเลขมุมขวาล่างระหว่างเล่น', onoff('แสดง', 'ซ่อน'), ...gfx('meter')]]]]],
      ['SOUND', 'เสียงและเพลง', [
        ['ระดับเสียง', [
          ['เสียงรวม', 'คุมทุกเสียงในเกมพร้อมกัน ลากแถบ กดปุ่ม หรือใช้ลูกศรซ้ายขวา', [['ทุกช่อง', 1, 'เบาหรือดังขึ้นพร้อมกัน'], ['สัดส่วน', 1, 'ระหว่างช่องยังเหมือนเดิม']], ...vol('all')],
          ['เพลง', 'เพลงเปลี่ยนตามจอที่เล่นอยู่', Object.entries({ menu: 'เมนู', story: 'เนื้อเรื่อง', prep: 'จัดทีม', battle: 'ต่อสู้', boss: 'บอส' }).map(([k, t]) => [t, k, `${FV.Music.SONG[k][1]} โดย ${FV.Music.SONG[k][2]}`]), ...vol('music')],
          ['การต่อสู้และสนาม', 'ทุกเสียงที่เกิดบนสนาม', [['อาวุธ', 1, 'ฟัน ยิง และเสียงกระทบ'], ['ธาตุ', 1, 'ไฟ น้ำ ใบไม้ คริสตัล'], ['สนาม', 1, 'ระเบิด อาคารพัง วางของ'], ['ฉากใหญ่', 1, 'ไรด์ ไดรฟ์ทริกเกอร์ การ์ดกัน']], ...vol('sfx')],
          ['ปุ่มและเมนู', 'เสียงตอนชี้ กด ซื้อขาย และพลิกการ์ด', [['ปุ่ม', 1, 'ชี้และกดในทุกหน้า'], ['ร้านค้า', 1, 'ซื้อ ขาย และเงินไม่พอ'], ['การ์ด', 1, 'เปิดข้อมูลและพลิกการ์ด']], ...vol('ui')],
          ['สัญญาณเตือน', 'นับถอยหลัง เวลาใกล้หมด และบอสกำลังจะโจมตี', [['เวลา', 1, 'นับถอยหลังก่อนเริ่มสู้'], ['ป้อม', 1, 'ป้อมโดนบุก'], ['บอส', 1, 'ท่าใหญ่กำลังจะลง']], ...vol('alert')]]],
        ['การเล่นเสียง', [
          ['เสียงในเกม', 'ปิดทุกเสียงโดยระดับที่ตั้งไว้ยังอยู่', onoff('มีเสียงตามระดับที่ตั้ง', 'เงียบทั้งเกม'), ...opt('sound')],
          ['เบาเพลงตอนฉากใหญ่', 'ลดเพลงชั่วครู่ตอนระเบิดหรือไรด์ เสียงสำคัญจะได้ชัด', onoff('เพลงเบาลงแล้วกลับมาเอง', 'เพลงดังเท่าเดิมตลอด'), () => O.duck !== false, v => { O.duck = v; FV.saveOpt() }],
          ['เพลงตอนสลับแท็บ', 'เล่นเพลงต่อเมื่อไปเปิดหน้าอื่น', onoff('เล่นต่อ', 'หยุดไว้จนกว่าจะกลับมา'), () => !!O.bgm, v => { O.bgm = v; FV.saveOpt() }]]]]],
    ]; let at = 0, R = [];
    // ช่องขวา: ข้อที่ชี้อยู่หมายถึงอะไร แต่ละตัวเลือกต่างกันยังไง
    const show = i => {
      at = i; R.forEach((r, j) => r.bg.style.opacity = j === i ? 1 : 0); info.innerHTML = ''; const y = Y + 156, r = R[i].r, hh = tab ? 470 : 620, cur = r[5] === 'music' ? FV.Music.now : r[5] ? null : r[3](); poly(info, [PX + 18, y, PX + PW, y, PX + PW - 18, y + hh, PX, y + hh], 'ink'); T(info, r[0], { f: 'TH', s: 32, x: PX + 44, y: y + 18 }); const d = T(info, r[1], { f: 'BB', s: 22, lh: 34, c: 'mute', x: PX + 42, y: y + 72, w: PW - 84 }); let q = y + 92 + d.offsetHeight;
      r[2].forEach(([t, v, tip]) => { const on = cur === v; if (on) poly(info, [PX + 38, q, PX + PW - 26, q, PX + PW - 34, q + 66, PX + 30, q + 66], 'yellow'); T(info, t, { f: /[ก-๙]/.test(t) ? 'TH' : 'L', s: /[ก-๙]/.test(t) ? 24 : 32, c: on ? 'pen' : 'yellow', x: PX + 52, y: q + (/[ก-๙]/.test(t) ? 13 : 12) }); const e = T(info, tip, { f: 'BB', s: 19, lh: 26, c: on ? 'pen' : 'fg', x: PX + (r[5] ? 178 : 162), y: q, w: PW - (r[5] ? 224 : 208) }); e.style.top = q + 33 - e.offsetHeight / 2 + 'px'; q += 74 });
      bar = null; if (tab === 2) { const z = y + hh + 18, bx = PX + 34, bw = PW - 80; poly(info, [PX + 10, z, PX + PW - 8, z, PX + PW - 14, z + 130, PX, z + 130], 'royal'); T(info, 'เสียงที่ออกตอนนี้', { f: 'TH', s: 22, x: bx, y: z + 10 }); poly(info, [bx + 4, z + 46, bx + bw, z + 46, bx + bw - 4, z + 60, bx, z + 60], 'fg', { op: .2 }); bar = poly(info, [bx + 4, z + 46, bx + bw, z + 46, bx + bw - 4, z + 60, bx, z + 60], 'yellow'); bar.style.transformOrigin = bx + 'px 0'; bar.style.transform = 'scaleX(0)'; btn(info, bx, z + 74, 190, 44, 'ลองฟัง', { s: 24, go: () => TRY[r[5] || 'all']() }); btn(info, bx + 204, z + 74, 190, 44, 'ค่าเริ่มต้น', { s: 24, go: () => { O.vol = { ...FV.Sfx.DEF }; O.sound = true; O.duck = true; O.bgm = false; FV.saveOpt(); draw() } }) }
      if (tab === 1) { const z = y + hh + 18; poly(info, [PX + 10, z, PX + PW - 8, z, PX + PW - 14, z + 130, PX, z + 130], 'royal'); T(info, 'เครื่องนี้', { f: 'TH', s: 22, x: PX + 34, y: z + 10 }); T(info, FV.gpu || 'ไม่ทราบชื่อการ์ดจอ', { f: 'BB', s: 20, x: PX + 34, y: z + 46, w: PW - 80 }); fps = T(info, `${rate || '-'} FPS`, { s: 38, x: PX + 34, y: z + 76 }); const c = FV.st && FV.st.r.domElement; if (c) T(info, `${c.width} × ${c.height}`, { s: 30, op: .8, x: PX + 190, y: z + 82 }) }
    };
    let fps = null, bar = null, lv = 0, rate = 0, cnt = 0, t0 = performance.now(); const tick = n => { if (!b.isConnected) return; cnt++; if (bar) { lv = Math.max(FV.Sfx.level(), lv * .93); bar.style.transform = `scaleX(${Math.min(1, Math.sqrt(lv)).toFixed(3)})` } if (n - t0 > 700) { rate = Math.round(cnt * 1000 / (n - t0)); cnt = 0; t0 = n; if (fps && fps.isConnected) fps.textContent = rate + ' FPS' } requestAnimationFrame(tick) }; requestAnimationFrame(tick);
    // แถบเลื่อน: ลากหรือคลิกบนแถบ ปุ่มลบบวกทีละ 5 ลูกศรบนคีย์บอร์ดก็ได้
    const slide = (e, r, H) => {
      const A = 506, Z = 850, c = H / 2, t = document.createElement('div'); t.className = 'hit vtrk'; t.tabIndex = 0; t.setAttribute('role', 'slider'); t.setAttribute('aria-label', r[0]); t.setAttribute('aria-valuemin', 0); t.setAttribute('aria-valuemax', 100); t.style.cssText = `position:absolute;left:${A - 14}px;top:0;width:${Z - A + 28}px;height:${H}px`; e.appendChild(t);
      const W = Z - A, y = c - 8, s = D.svg(t, W + 28, H, D.pg([18, y, 14 + W, y, 10 + W, y + 16, 14, y + 16], 'bk', { op: .7 }) + '<g>' + D.pg([18, y, 14 + W, y, 10 + W, y + 16, 14, y + 16], 'yellow') + '</g><g>' + D.pg([-7, c - 19, 13, c - 19, 7, c + 19, -13, c + 19], 'bk') + D.pg([-3, c - 13, 7, c - 13, 3, c + 13, -7, c + 13], '#fff') + '</g>'), [f, k] = s.querySelectorAll('g'), n = T(e, '', { s: 34, x: 918, y: c - 18, w: 64 }); n.style.textAlign = 'right'; f.style.transformOrigin = '14px 0';
      const paint = () => { const v = r[3](); f.style.transform = `scaleX(${v})`; k.style.transform = `translateX(${14 + v * W}px)`; n.textContent = Math.round(v * 100); t.setAttribute('aria-valuenow', Math.round(v * 100)) }, set = (v, go) => { v = Math.round(Math.max(0, Math.min(1, v)) * 100) / 100; if (v !== r[3]()) { r[4](v); paint(); for (const q of R) if (q.fill) q.fill() } if (go && v && r[5] !== 'music') TRY[r[5]]() }, by = d => set(Math.round((r[3]() + d) * 20) / 20, 1); let drag = null; const at = q => { const b = t.getBoundingClientRect(); return ((q.clientX - b.left) / b.width * (W + 28) - 14) / W };
      t.onpointerdown = q => { if (q.button || drag !== null) return; drag = q.pointerId; t.setPointerCapture(q.pointerId); set(at(q)) }; t.onpointermove = q => { if (drag === q.pointerId) set(at(q)) }; t.onpointerup = q => { if (drag === q.pointerId) { drag = null; set(at(q), 1) } }; t.onpointercancel = t.onlostpointercapture = q => { if (drag === q.pointerId) drag = null };
      t.onkeydown = q => { const d = { ArrowRight: .05, ArrowUp: .05, ArrowLeft: -.05, ArrowDown: -.05, PageUp: .2, PageDown: -.2, Home: -1, End: 1 }[q.code]; if (d) { q.preventDefault(); q.stopPropagation(); by(d) } };
      for (const [x, s, d, w] of [[446, '−', -.05, 'ลด'], [868, '+', .05, 'เพิ่ม']]) btn(e, x, c - 21, 42, 42, s, { s: 30, go: () => by(d) }).setAttribute('aria-label', w + r[0]); paint();
    };
    const draw = () => {
      body.innerHTML = tb.innerHTML = ''; R = []; TABS.forEach(([t, sub], i) => btn(tb, X + 52 + i * 392, Y + 72, 370, 56, t, { on: tab === i && 'w', s: 42, sub, ss: 21, go: () => { tab = i; at = 0; draw() } }));
      const off = !tab && lock; let y = Y + 156; const h = [92, 55, 66][tab], w0 = 994; if (!tab) { const t = off ? 'กำลังแข่งในห้อง ทุกคนใช้ 1X และเวลา Guard ปกติเท่ากัน' : 'ใช้ในเนื้อเรื่องเท่านั้น โหมดแข่งใช้ 1X และเวลา Guard ปกติเท่ากันทุกคน'; T(body, t, { f: 'BB', s: 22, c: off ? 'warn' : 'mute', x: X + 58, y: y + 262 }) }
      for (const [head, L] of TABS[tab][2]) {
        const t = T(body, head, { f: 'TH', s: 22, c: 'pen', x: X + 70, y: y + 1 }), w = t.offsetWidth + 40; t.before(poly(body, [X + 58, y, X + 52 + w, y, X + 44 + w, y + 34, X + 50, y + 34], 'plate')); poly(body, [X + 52 + w, y + 16, X + 48 + w0, y + 16, X + 48 + w0, y + 18, X + 52 + w, y + 18], 'fg', { op: .28 }); y += 43;
        for (const r of L) {
          const i = R.length, e = document.createElement('div'); e.className = 'hit srow' + (off ? ' off1' : ''); e.style.cssText = `position:absolute;left:${X + 48}px;top:${y}px;width:${w0}px;height:${h - 3}px`; body.appendChild(e); const bg = D.svg(e, w0, h - 3, D.pg([10, 0, w0, 0, w0 - 10, h - 3, 0, h - 3], 'w2') + D.pg([10, 0, 18, 0, 8, h - 3, 0, h - 3], 'yellow')); T(e, r[0], { f: 'TH', s: tab ? 24 : 28, x: 34, y: Math.round((h - 3) / 2 - (tab ? 18 : 22)) }); const Q = tab ? 42 : 52, w = 520 / r[2].length - 8, by = (h - 3 - Q) / 2;
          let fill = null; if (r[5]) slide(e, r, h - 3); else {   // ตัวเลือกอยู่บนรางเดียว แผ่นเหลืองเลื่อนไปหาค่าที่เลือก
            const n = r[2].length, W = 520 / n, pg = c => D.pg([12, 0, W + 12, 0, W, Q, 0, Q], c); D.svg(e, 540, Q, D.pg([12, 0, 532, 0, 520, Q, 0, Q], 'bk', { op: .62 }), 446, by); const p = document.createElement('div'); p.className = 'segp'; p.style.cssText = `left:446px;top:${by}px;width:${W + 12}px;height:${Q}px`; D.svg(p, W + 12, Q, pg('yellow')); e.appendChild(p);
            const Z = r[2].map(([t, v]) => { const z = btn(e, 446 + r[2].findIndex(q => q[1] === v) * W, by, W, Q, t, { bare: 1, kf: 1, s: /[ก-๙]/.test(t) ? 23 : 30, go: () => { r[4](v); at = i; for (const q of R) if (q.fill) q.fill(); show(i) } }); z.classList.add('seg'); z.firstChild.remove(); if (off) z.dis(1); return z });
            fill = () => { const k = r[2].findIndex(q => q[1] === r[3]()); p.style.opacity = k < 0 ? 0 : 1; if (k >= 0) p.style.transform = `translateX(${k * W}px)`; Z.forEach((z, j) => { z.classList.toggle('cur', j === k); z.setAttribute('aria-pressed', j === k) }) }; fill() } e.onpointerenter = () => at !== i && show(i); e.addEventListener('focusin', () => at !== i && show(i)); R.push({ r, bg, fill }); y += h;
        } y += 8;
      } show(Math.min(at, R.length - 1));
    }; draw();
    const y = Y + H - 72; if (m) { btn(b, X + 40, y, 180, 54, 'LEAVE', { s: 36, sub: 'ออก', go: () => { FV.UI.closeModal(o); m.leave() } }); btn(b, X + 240, y, 150, 54, 'RULES', { s: 36, go: S.rules }); btn(b, X + W - 316, y, 260, 54, 'RESUME', { on: 1, s: 42, key: 'Esc', go: () => FV.UI.closeModal(o) }) }
    else btn(b, X + W - 226, y, 170, 54, 'BACK', { on: 1, s: 40, key: 'Esc', go: () => FV.UI.closeModal(o) });
  };

  // จอชนะ: เศษแผ่นพุ่งออกจากกลางภาพหนึ่งครั้งแล้วค้างเป็นฉากหลังตัวเอก
  const shards = par => { const cx = 1420, cy = 470; [[0, 120, 640, 'white'], [38, 60, 520, '#2A0840'], [74, 100, 600, 'white'], [112, 70, 560, '#2A0840'], [150, 130, 520, 'edge'], [196, 80, 520, 'yellow'], [228, 110, 540, 'yellow'], [262, 64, 500, '#2A0840'], [296, 120, 560, 'white'], [330, 70, 620, 'yellow']].forEach(([a, w, r, c], i) => { const g = a * Math.PI / 180, f = (d, q) => [(cx + Math.cos(g + q) * d).toFixed(0), (cy + Math.sin(g + q) * d * .82).toFixed(0)], e = poly(par, [...f(r * .5, -w / 900), ...f(r, -w / 1500), ...f(r * 1.12, w / 1300), ...f(r * .58, w / 620)], c, { op: c === 'white' ? 1 : .9 }), p = e.firstChild; p.setAttribute('class', 'brk'); p.style.setProperty('--dx', (-Math.cos(g) * r * .8).toFixed(0) + 'px'); p.style.setProperty('--dy', (-Math.sin(g) * r * .66).toFixed(0) + 'px'); p.style.animationDelay = .1 + (i % 4) * .03 + 's' }) };
  S.result = (E, win, go, o) => {
    const me = E.sides[0], L = win ? E.sides[1] : me, s = FV.UI.screen(), a = D.layer(s), b = D.layer(s, 'in-l'), c = D.layer(s, 'in-l'), d = D.layer(s, 'in-u'), q = win ? 'fame' : 'cinder', ink = win ? 'pen' : '#fff'; c.style.animationDelay = '.2s'; D.world(s, win ? 'SUN' : 'HQ');
    D.field(a); if (win) { const v = D.layer(a); v.style.clipPath = 'polygon(1136px 0,1920px 0,1920px 1000px,860px 1000px)'; poly(v, [860, 0, 1920, 0, 1920, 1000, 860, 1000], 'w2'); shards(v); half(v, 1060, 420, 26, 12, 860, 580, 'yellow', .9); } clipImg(a, win ? 'win' : o.loseImg || o.lose, 860, 0, 1060, 1000, '26% 0,100% 0,100% 100%,0 100%', win ? '50% 20%' : '60% 50%'); poly(a, [1094, 0, 1122, 0, 846, 1000, 818, 1000], '#fff'); poly(a, [1116, 0, 1136, 0, 860, 1000, 840, 1000], 'bk'); D.foot(a);
    poly(b, [0, 130, 900, 96, 852, 300, 0, 328], 'edge').style.transform = 'translate(12px,12px)'; poly(b, [0, 130, 900, 96, 852, 300, 0, 328], win ? 'bk' : q); T(b, win ? 'VICTORY' : 'DEFEAT', { s: 200, c: win ? 'yellow' : ink, x: 74, y: 100, r: 2 }); T(b, win ? o.won : o.lost, { f: 'TH', s: 34, x: 78, y: 372 });
    [[E.round, 'รอบ'], [me.stats.hit, 'ตีป้อมสำเร็จ'], [me.stats.retire, 'ชนะศัตรู'], [me.stats.guard, 'ใช้การ์ดกัน']].forEach(([n, t], i) => { T(c, n, { s: 84, x: 78 + i * 182, y: 452 }); T(c, t, { f: 'BB', s: 22, c: 'mute', x: 80 + i * 182, y: 552 }) });
    T(c, `การ์ดดาเมจของ ${L.name}  ${L.dmg.length}/${E.life}`, { f: 'TH', s: 26, c: 'mute', x: 78, y: 646 }); L.dmg.forEach((q, i) => card(c, q.id, 78 + i * Math.min(136, 600 / Math.max(1, L.dmg.length - 1)), 700, .54, 1, 0, { k: 'hit' }));
    const B = (list) => { let x = 64; list.forEach(([t, sub, f], i) => { if (!i) return btn(d, 1520, 1010, 326, 58, t, { on: 1, s: 42, sub, go: f }); const w = t.length > 7 ? 300 : 220; btn(d, x, 1012, w, 54, t, { s: 34, sub, go: f }); x += w + 24 }) };
    if (go.tut) return B([['MATCH', 'แข่ง 6 คน', go.tut.play], ['MENU', 'กลับเมนู', go.menu], ['STORY', 'เนื้อเรื่อง', go.tut.story]]);
    if (go.story) return B([['NEXT', 'เล่นเนื้อเรื่องต่อ', go.story], ['MENU', 'กลับเมนู', go.menu], ['REMATCH', 'แข่งใหม่', go.again]]);
    B([['REMATCH', 'เล่นอีกครั้ง', go.again], ['MENU', 'กลับเมนู', go.menu], ['CHANGE DECK', 'เลือกเด็คใหม่', go.deck]]);
  };
})();
