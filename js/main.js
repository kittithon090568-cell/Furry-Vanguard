// โหลดไฟล์ ปรับขนาดจอ รับอินพุต และสลับจอ
(function () {
  const FV = window.FV = window.FV || {}, $ = s => document.querySelector(s);
  // จดข้อผิดพลาดล่าสุดไว้ให้ผู้ดูแลเปิดอ่าน เก็บในหน้านี้เท่านั้น
  const errs = FV.errs = [], jot = t => { const o = errs.find(e => e.t === t); if (o) { o.n++; o.at = Date.now() } else { errs.push({ t, n: 1, at: Date.now() }); if (errs.length > 40) errs.shift() } }, say0 = console.error; addEventListener('error', e => jot(e.message ? `${e.message} ${(e.filename || '').split('/').pop()}:${e.lineno}` : 'โหลดไม่ได้ ' + ((e.target && (e.target.src || e.target.href)) || '').split('/').slice(-2).join('/')), true); addEventListener('unhandledrejection', e => jot(String(e.reason && e.reason.stack || e.reason).slice(0, 300))); console.error = (...a) => { jot(a.map(x => x && x.stack || String(x)).join(' ').slice(0, 300)); say0.apply(console, a) };
  FV.opt = { guard: 12, speed: 1, sound: true, deck: 'CI' }; try { Object.assign(FV.opt, JSON.parse(localStorage.getItem('fv-opt') || '{}')) } catch (e) { } if (![0, 6, 12].includes(FV.opt.guard)) FV.opt.guard = 12; if (!['CI', 'TI', 'GR', 'EC'].includes(FV.opt.deck)) FV.opt.deck = 'CI';
  // เสียงเก็บเป็นระดับ 0 ถึง 1 ของแต่ละช่อง ค่าที่อ่านแล้วเพี้ยนใช้ค่าตั้งต้นแทน
  FV.applySnd = () => { const O = FV.opt, S = FV.Sfx; S.on = O.sound !== false; if (!O.vol || typeof O.vol !== 'object') O.vol = {}; for (const k in S.DEF) { const v = O.vol[k]; O.vol[k] = typeof v === 'number' && v >= 0 && v <= 1 ? v : S.DEF[k] } S.vol = O.vol; S.duck = O.duck !== false; S.bg = !!O.bgm; S.set(); FV.Music.tick() };
  FV.saveOpt = () => { FV.applySnd(); try { localStorage.setItem('fv-opt', JSON.stringify(FV.opt)) } catch (e) { } };
  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.async = false; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.appendChild(s) });
  // เปิดผ่านเว็บใช้ไฟล์ภาพจริง โหลดพร้อมกันได้และเบราว์เซอร์จำไว้ เปิดจากไฟล์ในเครื่องต้องใช้ภาพที่ฝังใน .js เพราะ 3D อ่านไฟล์ตรง ๆ ไม่ได้
  const WEB = FV.WEB = /^http/.test(location.protocol), J = FV.jobs = { n: 0, d: 0 }, track = FV.track = p => { J.n++; const f = () => { J.d++ }; p.then(f, f); return p };
  FV.loadJs = src => track(load(src)); FV.artJs = k => FV.loadJs(`art/${k}${WEB ? '.web' : ''}.js`); const bar = (k, t) => { $('#bar').style.width = k * 100 + '%'; if (t) $('#msg').textContent = t };
  const wrap = $('#wrap'), ui = $('#ui'); let W = 1920, st = null, M = null, scr = null;
  const fit = () => { const w = innerWidth, h = innerHeight, k = Math.min(w / 1920, h / 1080); W = Math.round(1920 * k); wrap.style.width = W + 'px'; wrap.style.height = Math.round(1080 * k) + 'px'; ui.style.transform = `scale(${k})`; if (st) st.resize(W, Math.round(1080 * k)) }; FV.fit = fit; addEventListener('resize', fit); fit();

  const U = FV.UI = { root: ui };
  const calm = () => { for (const e of document.querySelectorAll('.fresh')) e.classList.remove('fresh') }; addEventListener('pointerdown', calm, true); addEventListener('keydown', calm, true); const fresh = e => {  e.classList.add('fresh'); setTimeout(() => e.classList.remove('fresh'), 1300); return e }; U.screen = () => { U.clear(); return scr = fresh(FV.D.layer(ui)) }; U.clear = () => { if (FV.Screens) FV.Screens.keys = null; if (scr) scr.remove(); scr = null; U.zoom(null) };
  // นอกแมตช์ หน้าต่างที่เปิดอยู่ปิดปุ่มของหน้าข้างหลังทั้งหมด ปิดแล้วโฟกัสกลับไปที่ปุ่มเดิม
  U.modals = []; U.modal = () => { const a = document.activeElement, back = M ? [] : [...ui.children].filter(e => !e.inert), m = fresh(FV.D.layer(ui)); for (const e of back) e.inert = true; m.back = () => { for (const e of back) e.inert = false; if (a && a !== document.body && a.isConnected && !M) a.focus({ preventScroll: true }) }; m.style.zIndex = 20; U.modals.push(m); U.zoom(null); return m }; U.closeModal = m => { m.remove(); m.back(); if (m.onclose) setTimeout(m.onclose); U.modals = U.modals.filter(x => x !== m); if (!U.modals.length && M) M.paused = false };
  U.wipe = f => FV.splash(ui, f); wrap.addEventListener('pointerdown', e => { const r = wrap.getBoundingClientRect(); if (FV.splashFrom) FV.splashFrom((e.clientX - r.left) / r.width * 1920, (e.clientY - r.top) / r.height * 1080) }, true);
  // การ์ดข้อมูล เปิดด้วยคลิกขวา ค้างไว้จนคลิกที่อื่น ถ้าเป็นยูนิตของเราตอนจัดทีมจะมีคำสั่งให้เลือกข้างการ์ด
  let zk = null, zl = null, pk = null; U.zoomed = () => !!zk; U.zoom = (id, star, x, u) => { const k = id ? id + star + (x > 960) + (u ? u.uid : '') : null; if (k === zk) return; zk = k; if (zl) zl.remove(); zl = null; if (M) M.dirty.coach = true; if (!id) return; zl = FV.D.layer(ui, 'in-f zoomc'); zl.style.zIndex = 25; FV.D.full(zl, id, x > 960 ? 60 : 1370, 112, 1, star, x > 960 ? 2 : -2); if (u && M && M.canOrd(u)) M.ordBox(zl, x > 960 ? 584 : 1002, 470, u) };
  U.peek = e => { const o = pk; pk = null; if (o) o.peek(0); if (e && e !== o) { pk = e; e.peek(1); FV.Sfx.tick() } };
  U.look = (p, el) => {
    const on = zk, q = el && el.closest ? el : null; if (q && q.closest('.zoomc')) return; const t = q && q.closest('.pk'); if (t) { U.zoom(null); return U.peek(t) } U.peek(null); const o = over({ target: el }, p); U.zoom(null);
    if (!o) { if (M && !M.paused && !U.modals.length) M.peekT(p, el); return } const [id, star, u] = o; if (on && on.startsWith(id + star) && (!u || on.endsWith(u.uid))) return; U.zoom(id, star, p.x, u); FV.Sfx.flip(); if (M && M.looked) M.looked(u);
  };

  // ภาพพื้นผิวของแต่ละสนาม โหลดเมื่อจะใช้
  const maps = {}; FV.needMap = k => maps[k] || (maps[k] = (WEB ? Promise.resolve() : FV.loadJs(`art/map-${k}.js`)).catch(e => { delete maps[k]; throw e }));
  // โหลดสไปรต์เฉพาะเด็คที่เลือกกับเด็คของคู่แข่ง ทีละคำขอ
  const got = {}, pre = {}; let chain = Promise.resolve();
  // ขอไฟล์ภาพไว้ล่วงหน้าทั้งหมดพร้อมกัน ตอนใช้จริงจะหยิบจากที่เบราว์เซอร์จำไว้
  const fetchArt = L => { if (WEB) for (const u of L) if (!pre[u]) { const i = pre[u] = new Image(); i.src = u; i.onload = i.onerror = () => { pre[u] = 1 } } };
  const sheets = async t => { if (got[t]) return; if (WEB) for (const i of [...FV.POOL.map(n => FV.id(t, n)), ...(t === 'GR' ? ['GR-T'] : [])]) FV.SHEET[i] = `art/sheet/${i}.webp?v=2`; else await FV.loadJs(`art/sheets-${t}.js`); got[t] = 1 }, idsOf = t => Object.keys(FV.SHEET).filter(i => i.startsWith(t));
  // ของที่จะใช้แน่ ๆ ในแมตช์หน้า โหลดเงียบ ๆ ระหว่างอยู่ในเมนู
  const warm = async () => { const k = FV.opt.deck; await sheets(k); fetchArt([...idsOf(k).map(i => FV.SHEET[i]), ...Object.keys(FV.CARDS).filter(i => i.startsWith(k)).map(i => FV.URL[i])]); FV.Props.need().catch(() => { }); FV.needMap('common').catch(() => { }) };
  // นับยูนิตที่เตรียมเสร็จในแมตช์นี้ แยกจากงานโหลดล่วงหน้าของเมนู
  const wait = L => {
    const D = FV.D, k = L.dataset.w, d = FV.TEAM[k];
    const ticket = D.perf(364, 346, 1192, 388, { e: 'lr', r: 44, R: 12, st: 44 });
    D.path(L, ticket, 'edge').style.translate = '12px 16px';
    D.path(L, ticket, 'ink', { st: 'bk', sw: 8 });
    D.svg(L, 328, 328, '<circle cx="164" cy="164" r="156" fill="var(--d1)" stroke="var(--bk)" stroke-width="7"/><circle cx="164" cy="164" r="142" fill="none" stroke="#fff" stroke-width="5"/>', 410, 376);
    FV.Screens.img(L, k + '-06', 384, 387, 380, 306, 'contain');
    D.path(L, D.stub(798, 405, 256, 65), 'bk');
    D.T(L, d.name, { s: 48, cx: 926, y: 408, c: 'yellow' });
    const msg = D.T(L, 'กำลังเรียกยูนิต', { f: 'TH', s: 52, x: 798, y: 493 });
    msg.setAttribute('role', 'status');
    const count = D.T(L, '', { s: 44, x: 1482, y: 505, c: 'mute' });
    count.style.transform = 'translateX(-100%)';
    const track = document.createElement('div');
    track.className = 'unit-load pending';
    track.setAttribute('role', 'progressbar');
    track.setAttribute('aria-label', 'ยูนิตที่พร้อมแล้ว');
    track.appendChild(document.createElement('span'));
    L.appendChild(track);
    return {
      update(done, total) {
        if (!total || !L.isConnected) return;
        count.textContent = done + ' / ' + total;
        track.classList.remove('pending');
        track.setAttribute('aria-valuemax', total);
        track.setAttribute('aria-valuenow', done);
        track.firstChild.style.width = (100 * done / total) + '%';
        if (done === total) msg.textContent = 'กำลังเข้าสนาม';
      },
      fail() {
        track.hidden = true;
        count.textContent = '';
        msg.textContent = 'โหลดยูนิตไม่สำเร็จ';
        msg.style.color = 'var(--warn)';
      }
    };
  };
  FV.prep = (k, foe = k, mate, progress) => {
    const p = chain.then(async () => {
      const need = [...new Set([k, foe, mate && mate.slice(0, 2)].filter(Boolean))];
      st.drop(need);
      await Promise.all(need.map(sheets));
      const groups = need.map(t => mate && t !== k && t !== foe ? [mate] : idsOf(t));
      const all = groups.flat();
      fetchArt(all.map(id => FV.SHEET[id]));
      let done = 0;
      for (const ids of groups) {
        for (let i = 0; i < ids.length; i += 4) {
          const batch = ids.slice(i, i + 4);
          await st.load(batch);
          done += batch.length;
          if (progress) progress(done, all.length);
        }
      }
    });
    chain = p.catch(() => { });
    return p;
  };
  let inv = ''; const invite = () => { const c = inv; inv = ''; return c || undefined };   // รหัสห้องจากลิงก์ของเพื่อน ใช้ต่อหลังเลือกเรียนหรือไม่เรียน
  const duel = async key => {
    const o = FV.DUELS[key || 'ch1'], story = !!key && !o.tut && !o.lab, deck = o.use || FV.opt.deck;
    U.clear(); const L = scr = FV.D.world(FV.D.layer(ui), deck); FV.D.field(L); const loading = wait(L);
    try { await Promise.all([FV.prep(deck, o.deck, o.mate && o.mate.id, loading.update), st.setPlace(o.place), o.tut && FV.Story.faces && Promise.all(['mira', 'hero'].flatMap(w => FV.Story.faces.map(f => { const i = new Image(); i.src = FV.URL[w + '-' + f]; return i.decode().catch(() => { }) })))]) } catch (e) { console.error(e); loading.fail(); FV.D.btn(L, 1576, 1000, 270, 58, 'MENU', { on: 1, s: 42, go: () => U.wipe(show.menu) }); return }
    if (!L.isConnected) return; U.clear(); M = FV.M = new FV.Match(st, deck, (w, E, win) => { M = FV.M = null; w === 'menu' ? o.tut && inv ? show.multi(invite()) : show.menu() : FV.Screens.result(E, win, { tut: o.tut && { play: () => U.wipe(() => show.multi(invite())), story: () => U.wipe(() => FV.Story.route(() => U.wipe(show.menu), k => U.wipe(() => FV.Story.start(k, tale)))) }, story: story && (() => U.wipe(() => FV.Story.resume({ win: win ? 'yes' : 'no' }))), again: () => U.wipe(() => duel(key)), deck: () => U.wipe(show.deck), menu: () => U.wipe(show.menu) }, o) }, o); if (o.tut) { M.tut = new FV.Tutor(M); FV.opt.tut = 1; FV.saveOpt() } M.start();
  };
  // ---------- แมตช์ 6 คน
  let P = null; const nameNow = () => FV.cleanName(FV.opt.name) || 'PLAYER', me = () => ({ name: nameNow(), deck: FV.opt.deck });
  const party = async (net, seats) => {
    U.clear(); const L = scr = FV.D.world(FV.D.layer(ui), (seats.find(p => p.id === net.id) || {}).deck || FV.opt.deck); FV.D.field(L); const loading = wait(L); const mine = seats.find(p => p.id === net.id); const drop = () => { if (M) { M.dispose(); M = FV.M = null } }, again = () => U.wipe(() => { if (P) P.leave(); P = null; show.play() }), menu = () => U.wipe(() => { if (P) P.leave(); P = null; show.menu() });
    const table = win => U.wipe(() => { drop(); FV.Screens.rank(P, win, { again, menu }) }); let q = Promise.resolve();
    P = FV.P = new FV.Party(net, seats, {
      round: (m, d) => { q = q.then(async () => { if (P.over || P.r !== m.r) return; if (!M) { await Promise.all([FV.prep(mine.deck, mine.deck, null, loading.update), st.setPlace(m.place)]); if (P.over) return; U.clear(); M = FV.M = new FV.Match(st, mine.deck, () => { M = FV.M = null; P = null; show.menu() }, { party: P, me: mine.name, place: m.place, th: '' }); P.M = M; await M.start(); if (P.late && P.late.r === P.r) M.goIn(P.late.f, P.late.d); else M.roundIn(m, d) } else { M.roundIn(m, d) } }).catch(e => { console.error(e); if (L.isConnected && !L.querySelector('button')) { loading.fail(); FV.D.btn(L, 1200, 600, 270, 58, 'MENU', { on: 1, go: menu }) } }) },
      out: () => { FV.Sfx.lose(); table(false) }, win: () => { FV.Sfx.win(); table(true) }, table: () => { if (!M && FV.Screens.rankTable) FV.Screens.rankTable() }, lost: () => { drop(); P = null; U.wipe(() => { show.play(); note('หลุดจากเซิร์ฟเวอร์ เข้าห้องใหม่ได้') }) }
    });
    for (const t of new Set(seats.map(p => p.deck))) chain = chain.then(async () => { await sheets(t); fetchArt(idsOf(t).map(i => FV.SHEET[i])) }).catch(() => { }); behind();
  };
  // สลับแท็บหรือย่อหน้าต่างระหว่างแข่ง เบราว์เซอร์จะหยุดวาดภาพ ใช้ตัวจับเวลาแยกเดินเกมต่อ เพื่อนในห้องจะได้ไม่ต้องรอ
  let wk = null; const behind = () => { if (wk) return; try { wk = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),100)'], { type: 'text/javascript' }))) } catch (e) { return } wk.onmessage = () => { if (!P || P.over) { wk.terminate(); wk = null; return } P.lead(); if (!document.hidden || !M) return; const n = performance.now(); let d = Math.min(.5, (n - last) / 1000); last = n; for (; d > .001 && M; d -= .05) M.frame(Math.min(.05, d)) } };
  const note = t => { const L = FV.D.layer(scr, 'pnote'); FV.D.T(L, t, { f: 'TH', s: 24, c: 'warn', x: 260, y: 1021 }) };
  const WHY = { none: 'ไม่พบห้องรหัสนี้', full: 'ห้องเต็มแล้ว', started: 'ห้องนี้เริ่มแข่งไปแล้ว', busy: 'เซิร์ฟเวอร์เต็ม ลองใหม่อีกครั้ง' }, NOSRV = location.protocol === "https:" ? "ห้องออนไลน์ยังไม่พร้อม ลองใหม่อีกครั้ง" : 'หน้านี้ไม่ได้เปิดผ่านเซิร์ฟเวอร์ห้อง เปิด start-server.cmd ในโฟลเดอร์เกมก่อน';
  let LB = null; const lobby = async (f, say, off) => { const up = await FV.RoomNet.ping(); if (!up && !off) return say(NOSRV); try { const net = up ? await f() : new FV.LocalNet(me()); U.wipe(() => { LB = new FV.Lobby(net, { start: (n, s) => U.wipe(() => party(n, s)), back: m => U.wipe(() => { show.play(); if (m) note(m) }) }) }) } catch (e) { say(WHY[e.code] || 'ต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง') } };
  // จุดที่เนื้อเรื่องส่งต่อให้จอเลือกเด็คและแมตช์
  const tale = { menu: () => U.wipe(show.menu), duel: k => U.wipe(() => duel(k)), deck: () => U.wipe(() => FV.Screens.deck(FV.opt.deck, { ok: k => { FV.opt.deck = k; FV.saveOpt(); FV.prep(k).catch(() => { }); U.wipe(() => FV.Story.resume({ deck: k })) }, back: () => U.wipe(FV.Story.back) }, (FV.DUELS[FV.Story.id] || {}).ask)) };
  // เข้าโหมดแข่ง: เลือกเด็คและคอมโบก่อน แล้วค่อยถึงเมนูสร้างหรือเข้าห้อง
  const show = { multi(pre) { FV.Screens.deck(FV.opt.deck, { ok: k => { FV.opt.deck = k; FV.saveOpt(); FV.prep(k).catch(() => { }); warm(); U.wipe(() => show.name(pre)) }, back: () => U.wipe(show.menu) }, 'เลือกเด็คที่จะใช้แข่ง') }, name(pre) { FV.Screens.name({ ok: () => U.wipe(() => show.play(pre)), back: () => U.wipe(() => show.multi(pre)) }, pre) }, play(pre) { if (!FV.hasName()) return show.name(pre); FV.Screens.play({ name: () => U.wipe(() => show.name(pre)), create: say => lobby(() => FV.RoomNet.create(me()), say, 1), join: (c, say) => lobby(() => FV.RoomNet.join(c, me()), say), deck: () => U.wipe(() => show.multi(pre)), back: () => U.wipe(show.menu) }, pre) }, deck() { FV.Screens.deck(FV.opt.deck, { ok: k => { FV.opt.deck = k; FV.saveOpt(); FV.prep(k).catch(() => { }); U.wipe(show.talk) }, back: () => U.wipe(show.menu) }) }, first() { const go = f => () => U.wipe(f); FV.Screens.welcome({ room: inv, seen: !!FV.opt.tut, teach: go(() => duel('tutorial')), menu: go(() => inv ? show.multi(invite()) : show.menu()) }) }, menu() { const old = FV.Story.saved(); FV.Screens.menu({ old, cont: () => U.wipe(() => FV.Story.load(old, tale)), play: () => U.wipe(() => FV.Story.route(() => U.wipe(show.menu), k => U.wipe(() => FV.Story.start(k, tale)))), quick: () => U.wipe(() => show.multi()), teach: () => U.wipe(() => duel('tutorial')), rules: FV.Screens.rules, settings: () => FV.Screens.settings() }) }, talk() { FV.Story.start('quick', { duel: () => U.wipe(show.match), leave: () => U.wipe(show.deck), menu: () => U.wipe(show.menu) }) }, match: k => duel(k) }; FV.show = show;
  // ทางเข้าของแผงผู้ดูแล: ออกจากสิ่งที่ค้างอยู่ให้หมดก่อน แล้วค่อยเปิดหน้าหรือแมตช์ใหม่
  FV.app = { duel, party, tale, room() { LB = new FV.Lobby(new FV.LocalNet(me()), { start: (n, s) => U.wipe(() => party(n, s)), back: () => U.wipe(() => show.play()) }) }, leave() { FV.Story.halt(); if (LB && !LB.dead) { LB.stop(); LB.net.leave() } LB = null; if (P) P.leave(); P = FV.P = null; if (M) M.dispose(); M = FV.M = null; for (const m of U.modals) { m.remove(); m.back() } U.modals = []; U.zoom(null); U.peek(null) } };

  // อินพุต
  const pt = e => { const r = wrap.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 1920, y: (e.clientY - r.top) / r.height * 1080 } }; let ht = 0, press = 0, rdn = null;
  const over = (e, p) => { const c = e.target.closest && e.target.closest('[data-card]'); if (c) return [c.dataset.card, +c.dataset.star || 1, c.dataset.uid && M ? M.me.bench.find(u => u && u.uid === +c.dataset.uid) : null]; if (M && !M.hold && !M.paused && !U.modals.length && (!e.target.closest || !e.target.closest('.hit,button'))) { const u = st.pickUnit(p.x / 1920, p.y / 1080); if (u) return [u.id, u.star, u] } return null };
  // เมาส์: คลิกขวาดูข้อมูล ลากขวาเลื่อนกล้อง จอสัมผัส: กดค้าง
  const hush = t => { const z = t.closest && t; if (!(z && z.closest('.zoomc'))) U.zoom(null); if (pk && !(z && z.closest('.pk'))) U.peek(null) };
  wrap.addEventListener('pointermove', e => { const p = pt(e); if (M) M.shift = e.shiftKey; if (M) M.move(p, e.target, e.pointerType === 'mouse'); if (press && Math.hypot(p.x - press.x, p.y - press.y) > 14) { clearTimeout(ht); press = 0 } });
  wrap.addEventListener('pointerdown', e => { const p = pt(e), t = e.target; if (e.button === 2) { rdn = p; return } hush(t); if (e.pointerType !== 'mouse') { press = p; clearTimeout(ht); ht = setTimeout(() => { if (!press || M && (M.drag && M.drag.on || M.bd && M.bd.on)) return; if (M) { M.drag = null; if (M.bd && M.bd.mv) M.bd = null } U.look(p, t) }, 450) } if (M && !M.paused && !U.modals.length && !(t.closest && t.closest('.zoomc'))) { M.down(p, t, e.pointerType !== 'mouse'); if (M.drag || M.bd) try { wrap.setPointerCapture(e.pointerId) } catch (q) { } } });
  wrap.addEventListener('pointerup', e => { if (e.button !== 2 || !rdn) return; const p = pt(e), d = rdn; rdn = null; if (Math.hypot(p.x - d.x, p.y - d.y) < 10) U.look(p, e.target) });
  wrap.addEventListener('pointerleave', () => M && M.leaveHover && M.leaveHover()); addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') { clearTimeout(ht); press = 0 } if (M && (M.drag || M.bd)) M.endDrag(pt(e)) }); addEventListener('pointercancel', () => M && M.endDrag(null)); addEventListener('blur', () => M && M.endDrag(null)); addEventListener('contextmenu', e => { if (e.target.tagName !== 'INPUT') e.preventDefault() }); addEventListener('pagehide', () => { if (P) P.leave() });
  addEventListener('keydown', e => { if (e.repeat || !FV.D || e.target.tagName === 'INPUT') return; if (e.code === 'Escape' && (zk || pk)) { U.zoom(null); U.peek(null); return e.preventDefault() } if (U.modals.length) { const top = U.modals[U.modals.length - 1]; if (top.onkey && top.onkey(e)) return e.preventDefault(); if (e.code === 'Escape' || e.code === 'KeyP') { U.closeModal(U.modals[U.modals.length - 1]) } return } if (M && !M.paused) { if (['Space', 'Enter'].includes(e.code)) e.preventDefault(); M.key(e) } else if (!M && FV.Screens && FV.Screens.keys) FV.Screens.keys(e) });

  // ---------- เลื่อนกล้องด้วย WASD หรือลูกศร กดค้างได้ กดสองปุ่มพร้อมกันไปแนวเฉียง
  const GO = { KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }, held = new Set(), roam = () => M && !M.paused && !M.keys && !U.modals.length && ['prep', 'battle', 'wait'].includes(M.mode) && !document.querySelector('input:focus');
  addEventListener('keydown', e => { if (!GO[e.code] || e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'INPUT') return; held.add(e.code); if (roam()) e.preventDefault() }); addEventListener('keyup', e => held.delete(e.code)); addEventListener('blur', () => held.clear()); document.addEventListener('visibilitychange', () => held.clear());
  FV.steer = () => { let x = 0, z = 0; if (held.size && roam()) for (const k of held) { x += GO[k][0]; z += GO[k][1] } const l = Math.hypot(x, z) || 1; st.go = [x / l, z / l] };
  // ---------- ซูมและเลื่อนกล้อง: ล้อเมาส์ ลากพื้นว่าง หรือถ่างสองนิ้ว
  const can = e => M && !M.paused && !U.modals.length && ['prep', 'battle'].includes(M.mode) && !(e.target.closest && e.target.closest('.hit,button')), tp = new Map(); let pan = null, pin = 0;
  wrap.addEventListener('wheel', e => { if (!M || M.paused || U.modals.length) return; e.preventDefault(); if (!['prep', 'battle'].includes(M.mode)) return; const p = pt(e); st.zoomAt(Math.exp(-Math.max(-160, Math.min(160, e.deltaY * (e.deltaMode ? 30 : 1))) * .0016), p.x / 1920, p.y / 1080) }, { passive: false });
  wrap.addEventListener('pointerdown', e => { const p = pt(e); if (e.pointerType === 'touch') tp.set(e.pointerId, p); if (tp.size === 2) { pan = null; const [a, b] = [...tp.values()]; pin = Math.hypot(a.x - b.x, a.y - b.y); if (M && (M.drag || M.bd)) M.endDrag(null) } else if (can(e) && (!M.drag && !M.bd || e.button === 2)) pan = p });
  addEventListener('pointermove', e => { const p = pt(e); if (tp.has(e.pointerId)) tp.set(e.pointerId, p); if (tp.size === 2 && M) { const [a, b] = [...tp.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pin && d) st.zoomAt(d / pin, (a.x + b.x) / 3840, (a.y + b.y) / 2160); pin = d; return } if (pan && M && !(M.drag && M.drag.on)) { st.panBy((p.x - pan.x) / 1920, (p.y - pan.y) / 1080); pan = p } });
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { tp.delete(e.pointerId); pan = null; pin = 0 });

  // จำกัด FPS ตามที่ตั้งไว้ และส่งเวลาจริงให้ตัวปรับอัตโนมัติใน gfx.js
  let last = 0; const loop = n => { const cap = FV.opt.g.fps; if (cap && n - last < 1000 / cap - 2) return requestAnimationFrame(loop); const dt = Math.min(.05, (n - last) / 1000); if (M) FV.frameTime(n - last); last = n; if (M) { FV.steer(); M.frame(dt) } requestAnimationFrame(loop) };
  (async () => {
    try {
      bar(.05, 'กำลังโหลดเกม'); const L = ['cards', 'data', 'sig', 'field', 'stages', 'maps', 'engine', 'sfx', 'draw', 'motion', 'card', 'gfx', 'arena', 'props', 'fx', 'boss', 'stage', 'evolve', 'screens', 'welcome', 'combo', 'places', 'chapter1', 'chapter2', 'chapter3', 'chapter4', 'chapter5', 'story', 'net', 'party', 'rooms', 'match', 'guide', 'build', 'path', 'shop', 'tutorial', 'admin'], three = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js'; let n = 0;
      // ขอทุกไฟล์พร้อมกัน แต่ให้ทำงานเรียงตามลำดับเดิม
      await Promise.all([three, ...L.map(f => `js/${f}.js`)].map(src => load(src).then(() => bar(.05 + ++n / (L.length + 1) * .75), () => { throw new Error(src === three ? 'โหลด three.js ไม่ได้ เกมนี้ต้องต่ออินเทอร์เน็ตตอนเปิด' : 'โหลดไฟล์ ' + src + ' ไม่ได้') })));
      FV.applySnd(); FV.Sfx.load(); FV.URL = {}; for (const k of [...Object.keys(FV.CARDS), 'GR-T']) FV.URL[k] = `art/card/${k}.webp?v=2`; for (const k of ['hero', 'mira', 'eyes', 'dive', 'guide', 'win']) FV.URL[k] = `art/scene/${k}.webp?v=7`; FV.URL.sky = 'art/ui/sky.webp?v=1'; for (const w of ['hero', 'mira', 'voss']) for (const f of FV.Story.faces) FV.URL[w + '-' + f] = `art/story/${w}-${f}.webp?v=4`; bar(.86, 'กำลังเปิดเมนู');
      const F = ['italic 900 40px "FV Pop"', '600 40px "FV Head"', '500 40px "FV Body"', '700 40px "FV Body"'], pics = ['dive', 'guide', 'win'].map(k => { const i = new Image(); i.src = FV.URL[k]; return i.decode().catch(() => { }) }); await Promise.race([Promise.all([...pics, ...F.map(f => document.fonts.load(f, 'Aก'))]), new Promise(r => setTimeout(r, 4000))]);
      FV.D.defs(); st = FV.st = new FV.Stage($('#gl')); FV.applyG(); st.setView('battle', 0); bar(1);
      $('#load').remove(); const room = (new URLSearchParams(location.search).get('room') || '').toUpperCase(); if (/^[A-Z0-9]{5}$/.test(room)) inv = room; show.first(); requestAnimationFrame(n => { last = n; loop(n) }); FV.ready = true; setTimeout(warm, 300);
    } catch (e) { console.error(e); bar(0, 'เปิดเกมไม่สำเร็จ: ' + e.message) }
  })();
})();
