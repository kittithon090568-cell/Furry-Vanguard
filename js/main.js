// โหลดไฟล์ ปรับขนาดจอ รับอินพุต และสลับจอ
(function () {
  const FV = window.FV = window.FV || {}, $ = s => document.querySelector(s);
  FV.opt = { guard: 12, speed: 1, sound: true, deck: 'CI' }; try { Object.assign(FV.opt, JSON.parse(localStorage.getItem('fv-opt') || '{}')) } catch (e) { } if (![0, 6, 12].includes(FV.opt.guard)) FV.opt.guard = 12; if (!['CI', 'TI', 'GR', 'EC'].includes(FV.opt.deck)) FV.opt.deck = 'CI';
  FV.saveOpt = () => { FV.Sfx.on = FV.opt.sound; try { localStorage.setItem('fv-opt', JSON.stringify(FV.opt)) } catch (e) { } };
  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.appendChild(s) });
  FV.loadJs = load; const bar = (k, t) => { $('#bar').style.width = k * 100 + '%'; if (t) $('#msg').textContent = t };
  const wrap = $('#wrap'), ui = $('#ui'); let W = 1920, st = null, M = null, scr = null;
  const fit = () => { const w = innerWidth, h = innerHeight, k = Math.min(w / 1920, h / 1080); W = Math.round(1920 * k); wrap.style.width = W + 'px'; wrap.style.height = Math.round(1080 * k) + 'px'; ui.style.transform = `scale(${k})`; if (st) st.resize(W, Math.round(1080 * k)) }; addEventListener('resize', fit); fit();

  const U = FV.UI = { root: ui };
  U.screen = () => { U.clear(); scr = FV.D.layer(ui); return scr }; U.clear = () => { if (FV.Screens) FV.Screens.keys = null; if (scr) scr.remove(); scr = null; U.zoom(null) };
  U.modals = []; U.modal = () => { const m = FV.D.layer(ui); m.style.zIndex = 20; U.modals.push(m); U.zoom(null); return m }; U.closeModal = m => { m.remove(); U.modals = U.modals.filter(x => x !== m); if (!U.modals.length && M) M.paused = false };
  U.wipe = f => { const w = FV.D.layer(ui, 'wipe'); w.style.zIndex = 30; FV.D.poly(w, [-700, 0, 2300, 0, 1900, 1080, -1100, 1080], 'yellow'); FV.D.poly(w, [-560, 0, 2160, 0, 1760, 1080, -960, 1080], 'ink'); FV.D.T(w, 'FURRY VANGUARD', { s: 120, x: 610, y: 468 }); FV.Sfx.whoosh(); setTimeout(f, 450); setTimeout(() => w.remove(), 980) };
  let zk = null, zl = null; U.zoom = (id, star, x) => { const k = id ? id + star + (x > 960) : null; if (k === zk) return; zk = k; if (zl) zl.remove(); zl = null; if (!id) return; zl = FV.D.layer(ui, 'in-f'); zl.style.zIndex = 25; FV.D.full(zl, id, x > 960 ? 60 : 1370, 170, 1, star, x > 960 ? 2 : -2) };

  // ภาพพื้นผิวของแต่ละสนาม โหลดเมื่อจะใช้
  const maps = {}; FV.needMap = k => maps[k] || (maps[k] = load(`art/map-${k}.js`).catch(e => { delete maps[k]; throw e }));
  // โหลดสไปรต์เฉพาะเด็คที่เลือกกับเด็คของคู่แข่ง ทีละคำขอ
  const got = {}; let chain = Promise.resolve();
  FV.prep = (k, foe = 'TI', mate) => { const p = chain.then(async () => { const need = [...new Set([k, foe, mate && mate.slice(0, 2)].filter(Boolean))]; st.drop(need); for (const t of need) { if (!got[t]) { await load(`art/sheets-${t}.js`); got[t] = 1 } const ids = Object.keys(FV.SHEET).filter(i => i.startsWith(t)); if (mate && t !== k && t !== foe) { await st.load([mate]); continue } for (let i = 0; i < ids.length; i += 4) await st.load(ids.slice(i, i + 4)) } }); chain = p.catch(() => { }); return p };
  const duel = async key => {
    const o = FV.DUELS[key || 'ch1'], story = !!key && !o.tut, deck = o.use || FV.opt.deck;
    U.clear(); const L = scr = FV.D.layer(ui); FV.D.poly(L, [0, 0, 1920, 0, 1920, 1080, 0, 1080], 'navy'); const m = FV.D.T(L, 'กำลังเรียกยูนิต', { f: 'TH', s: 30, x: 64, y: 1000 });
    try { await Promise.all([FV.prep(deck, o.deck, o.mate && o.mate.id), st.setPlace(o.place), o.tut && FV.Story.faces && Promise.all(['mira', 'hero'].flatMap(w => FV.Story.faces.map(f => { const i = new Image(); i.src = FV.URL[w + '-' + f]; return i.decode().catch(() => { }) })))]) } catch (e) { console.error(e); m.textContent = 'โหลดยูนิตไม่สำเร็จ'; FV.D.btn(L, 1576, 1000, 270, 58, 'MENU', { on: 1, s: 42, go: () => U.wipe(show.menu) }); return }
    if (!L.isConnected) return; U.clear(); M = FV.M = new FV.Match(st, deck, (w, E, win) => { M = FV.M = null; w === 'menu' ? show.menu() : FV.Screens.result(E, win, { tut: o.tut && { play: () => U.wipe(() => show.play()), story: () => U.wipe(() => FV.Story.route(() => U.wipe(show.menu), k => U.wipe(() => FV.Story.start(k, tale)))) }, story: story && (() => U.wipe(() => FV.Story.resume({ win: win ? 'yes' : 'no' }))), again: () => U.wipe(() => duel(key)), deck: () => U.wipe(show.deck), menu: () => U.wipe(show.menu) }, o) }, o); if (o.tut) { new FV.Tutor(M); FV.opt.tut = 1; FV.saveOpt() } M.start();
  };
  // ---------- แมตช์ 6 คน
  let P = null; const nameNow = () => FV.cleanName(FV.opt.name) || 'PLAYER', me = () => ({ name: nameNow(), deck: FV.opt.deck });
  const party = async (net, seats) => {
    U.clear(); const L = scr = FV.D.layer(ui); FV.D.poly(L, [0, 0, 1920, 0, 1920, 1080, 0, 1080], 'navy'); FV.D.T(L, 'กำลังเรียกยูนิต', { f: 'TH', s: 30, x: 64, y: 1000 }); const mine = seats.find(p => p.id === net.id); const drop = () => { if (M) { M.dispose(); M = FV.M = null } }, again = () => U.wipe(() => { if (P) P.leave(); P = null; show.play() }), menu = () => U.wipe(() => { if (P) P.leave(); P = null; show.menu() });
    const table = win => U.wipe(() => { drop(); FV.Screens.rank(P, win, { again, menu }) }); let q = Promise.resolve();
    P = FV.P = new FV.Party(net, seats, {
      round: (m, d) => { q = q.then(async () => { if (P.over || P.r !== m.r) return; if (!M) { await Promise.all([FV.prep(mine.deck, mine.deck), st.setPlace(m.place)]); if (P.over) return; U.clear(); M = FV.M = new FV.Match(st, mine.deck, () => { M = FV.M = null; P = null; show.menu() }, { party: P, me: mine.name, place: m.place, th: '' }); P.M = M; await M.start(); M.roundIn(m) } else { M.roundIn(m, d) } }).catch(e => console.error(e)) },
      out: () => { FV.Sfx.lose(); table(false) }, win: () => { FV.Sfx.win(); table(true) }, table: () => { if (!M && FV.Screens.rankTable) FV.Screens.rankTable() }, lost: () => { drop(); P = null; U.wipe(() => { show.play(); note('หลุดจากเซิร์ฟเวอร์ เข้าห้องใหม่ได้') }) }
    });
    for (const t of ['CI', 'TI', 'GR', 'EC']) chain = chain.then(async () => { if (!got[t]) { await load(`art/sheets-${t}.js`); got[t] = 1 } }).catch(() => { });
  };
  const note = t => { const L = FV.D.layer(scr, 'pnote'); FV.D.T(L, t, { f: 'TH', s: 24, c: 'yellow', x: 260, y: 1021 }) };
  const solo = () => { const B = FV.BOTS.slice().sort(() => Math.random() - .5).slice(0, FV.SEATS - 1).map(([name, deck], i) => ({ id: 101 + i, name, deck, bot: true })); U.wipe(() => party(new FV.LocalNet(), [{ id: 1, ...me() }, ...B])) };
  const WHY = { none: 'ไม่พบห้องรหัสนี้', full: 'ห้องเต็มแล้ว', started: 'ห้องนี้เริ่มแข่งไปแล้ว', busy: 'เซิร์ฟเวอร์เต็ม ลองใหม่อีกครั้ง' }, NOSRV = 'หน้านี้ไม่ได้เปิดผ่านเซิร์ฟเวอร์ห้อง เปิด start-server.cmd ในโฟลเดอร์เกมก่อน ระหว่างนี้เล่น SOLO ได้';
  const lobby = async (f, say) => { if (!await FV.RoomNet.ping()) return say(NOSRV); try { const net = await f(); U.wipe(() => { new FV.Lobby(net, { start: (n, s) => U.wipe(() => party(n, s)), back: m => U.wipe(() => { show.play(); if (m) note(m) }) }) }) } catch (e) { say(WHY[e.code] || 'ต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง') } };
  // จุดที่เนื้อเรื่องส่งต่อให้จอเลือกเด็คและแมตช์
  const tale = { menu: () => U.wipe(show.menu), duel: k => U.wipe(() => duel(k)), deck: () => U.wipe(() => FV.Screens.deck(FV.opt.deck, { ok: k => { FV.opt.deck = k; FV.saveOpt(); FV.prep(k).catch(() => { }); U.wipe(() => FV.Story.resume({ deck: k })) }, back: () => U.wipe(FV.Story.back) }, (FV.DUELS[FV.Story.id] || {}).ask)) };
  const show = { play(pre) { FV.Screens.play({ solo: () => U.wipe(() => FV.Screens.deck(FV.opt.deck, { ok: k => { FV.opt.deck = k; FV.saveOpt(); solo() }, back: () => U.wipe(show.play) }, 'เลือกเด็คสู้กับบอต 5 ตัว')), create: say => lobby(() => FV.RoomNet.create(me()), say), join: (c, say) => lobby(() => FV.RoomNet.join(c, me()), say), back: () => U.wipe(show.menu) }, pre) }, deck() { FV.Screens.deck(FV.opt.deck, { ok: k => { FV.opt.deck = k; FV.saveOpt(); FV.prep(k).catch(() => { }); U.wipe(show.talk) }, back: () => U.wipe(show.menu) }) }, menu() { const old = FV.Story.saved(); FV.Screens.menu({ old, cont: () => U.wipe(() => FV.Story.load(old, tale)), play: () => U.wipe(() => FV.Story.route(() => U.wipe(show.menu), k => U.wipe(() => FV.Story.start(k, tale)))), quick: () => U.wipe(() => show.play()), teach: () => U.wipe(() => duel('tutorial')), rules: FV.Screens.rules, settings: () => FV.Screens.settings() }) }, talk() { FV.Story.start('quick', { duel: () => U.wipe(show.match), leave: () => U.wipe(show.deck), menu: () => U.wipe(show.menu) }) }, match: () => duel() }; FV.show = show;

  // อินพุต
  const pt = e => { const r = wrap.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 1920, y: (e.clientY - r.top) / r.height * 1080 } }; let hov = null, ht = 0, hp = null, press = 0;
  const over = (e, p) => { const c = e.target.closest && e.target.closest('[data-card]'); if (c) return [c.dataset.card, +c.dataset.star || 1]; if (M && !M.hold && !M.paused && !U.modals.length && (!e.target.closest || !e.target.closest('.hit,button'))) { const u = st.pickUnit(p.x / 1920, p.y / 1080); if (u) return [u.id, u.star] } return null };
  const aim = (e, d) => { const p = pt(e), o = over(e, p), k = o ? o.join() : null; hp = p; if (k !== hov) { hov = k; clearTimeout(ht); U.zoom(null); if (o) ht = setTimeout(() => { if (!(M && (M.drag && M.drag.on || M.bd))) U.zoom(o[0], o[1], hp.x) }, M && M.mode === 'prep' ? Math.max(d, 450) : d) } };
  wrap.addEventListener('pointermove', e => { const p = pt(e); if (M) M.shift = e.shiftKey; if (M) M.move(p, e.target, e.pointerType === 'mouse'); if (e.pointerType === 'mouse') { if (M && (M.drag && M.drag.on || M.bd)) { hov = null; clearTimeout(ht) } else aim(e, 380) } else if (press && Math.hypot(p.x - press.x, p.y - press.y) > 14) { clearTimeout(ht); hov = null } });
  wrap.addEventListener('pointerdown', e => { const p = pt(e); if (e.pointerType !== 'mouse') { press = p; hov = null; aim(e, 450) } else { clearTimeout(ht); U.zoom(null) } if (M && !M.paused && !U.modals.length && e.button !== 2) { M.down(p, e.target, e.pointerType !== 'mouse'); if (M.drag || M.bd) try { wrap.setPointerCapture(e.pointerId) } catch (q) { } } });
  wrap.addEventListener('pointerleave', () => M && M.leaveHover && M.leaveHover()); addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') { clearTimeout(ht); hov = null; press = 0; U.zoom(null) } if (M && (M.drag || M.bd)) M.endDrag(pt(e)) }); addEventListener('pointercancel', () => M && M.endDrag(null)); addEventListener('blur', () => M && M.endDrag(null)); addEventListener('contextmenu', e => { if (e.target.tagName !== 'INPUT') e.preventDefault() }); addEventListener('pagehide', () => { if (P) P.leave() });
  addEventListener('keydown', e => { if (e.repeat || !FV.D || e.target.tagName === 'INPUT') return; if (U.modals.length) { if (e.code === 'Escape' || e.code === 'KeyP') { U.closeModal(U.modals[U.modals.length - 1]) } return } if (M && !M.paused) { if (['Space', 'Enter'].includes(e.code)) e.preventDefault(); M.key(e) } else if (!M && FV.Screens && FV.Screens.keys) FV.Screens.keys(e) });

  // ---------- ซูมและเลื่อนกล้อง: ล้อเมาส์ ลากพื้นว่าง หรือถ่างสองนิ้ว
  const can = e => M && !M.paused && !U.modals.length && ['prep', 'battle'].includes(M.mode) && !(e.target.closest && e.target.closest('.hit,button')), tp = new Map(); let pan = null, pin = 0;
  wrap.addEventListener('wheel', e => { if (!M || M.paused || U.modals.length) return; e.preventDefault(); if (!['prep', 'battle'].includes(M.mode)) return; const p = pt(e); st.zoomAt(Math.exp(-Math.max(-160, Math.min(160, e.deltaY * (e.deltaMode ? 30 : 1))) * .0016), p.x / 1920, p.y / 1080) }, { passive: false });
  wrap.addEventListener('pointerdown', e => { const p = pt(e); if (e.pointerType === 'touch') tp.set(e.pointerId, p); if (tp.size === 2) { pan = null; const [a, b] = [...tp.values()]; pin = Math.hypot(a.x - b.x, a.y - b.y); if (M && (M.drag || M.bd)) M.endDrag(null) } else if (can(e) && (!M.drag && !M.bd || e.button === 2)) pan = p });
  addEventListener('pointermove', e => { const p = pt(e); if (tp.has(e.pointerId)) tp.set(e.pointerId, p); if (tp.size === 2 && M) { const [a, b] = [...tp.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pin && d) st.zoomAt(d / pin, (a.x + b.x) / 3840, (a.y + b.y) / 2160); pin = d; return } if (pan && M && !(M.drag && M.drag.on)) { st.panBy((p.x - pan.x) / 1920, (p.y - pan.y) / 1080); pan = p } });
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { tp.delete(e.pointerId); pan = null; pin = 0 });

  // ลดความละเอียดเองเมื่อเครื่องวาดไม่ทัน
  let last = 0, slow = 0, cnt = 0; const tune = ms => { if (ms > 200) return; slow += ms; if (++cnt < 45) return; const a = slow / cnt, r = st.r.getPixelRatio(); slow = cnt = 0; if (a > 21 && r > .8) { st.r.setPixelRatio(Math.max(.8, r * .85)); fit() } };
  const loop = n => { const dt = Math.min(.05, (n - last) / 1000); if (M) tune(n - last); last = n; if (M) M.frame(dt); requestAnimationFrame(loop) };
  (async () => {
    try {
      const L = ['js/cards.js', 'js/data.js', 'js/field.js', 'js/engine.js', 'js/sfx.js', 'js/draw.js', 'art/scenes.js', 'art/cards-CI.js', 'art/cards-TI.js', 'art/cards-GR.js', 'art/cards-EC.js']; bar(.03, 'กำลังโหลดฉาก');
      try { await load('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js') } catch (e) { throw new Error('โหลด three.js ไม่ได้ เกมนี้ต้องต่ออินเทอร์เน็ตตอนเปิด') }
      for (let i = 0; i < L.length; i++) { await load(L[i]); bar(.1 + i / L.length * .5, i > 5 ? 'กำลังโหลดการ์ด' : '') } for (const f of ['js/arena.js', 'js/props.js', 'js/stage.js', 'js/screens.js', 'js/combo.js', 'js/places.js', 'js/chapter1.js', 'js/chapter2.js', 'js/chapter3.js', 'js/chapter4.js', 'js/chapter5.js', 'js/story.js', 'js/net.js', 'js/party.js', 'js/rooms.js', 'js/match.js', 'js/build.js', 'js/tutorial.js']) await load(f);
      FV.Sfx.on = FV.opt.sound; FV.URL = {}; for (const o of [FV.ART, FV.SCENE]) for (const k in o) { const s = atob(o[k].split(',')[1]), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); FV.URL[k] = URL.createObjectURL(new Blob([b], { type: 'image/webp' })) } for (const w of ['hero', 'mira', 'voss']) for (const f of FV.Story.faces) FV.URL[w + '-' + f] = `art/story/${w}-${f}.webp`; FV.ART = null; bar(.66, 'กำลังเตรียมชานชาลา');
      const F = ['italic 900 40px "Sofia Sans Extra Condensed"', '700 40px "Sofia Sans Extra Condensed"', 'italic 700 40px Kanit', '500 40px Anuphan', '700 40px Anuphan']; await Promise.race([Promise.all(F.map(f => document.fonts.load(f, 'Aก'))), new Promise(r => setTimeout(r, 6000))]);
      FV.D.defs(); st = FV.st = new FV.Stage($('#gl')); fit(); bar(.8, 'กำลังเรียกยูนิต'); await Promise.all([FV.prep(FV.opt.deck), st.setPlace('station')]); st.setView('battle', 0); bar(1);
      $('#load').remove(); const room = (new URLSearchParams(location.search).get('room') || '').toUpperCase(); /^[A-Z0-9]{5}$/.test(room) ? show.play(room) : show.menu(); requestAnimationFrame(n => { last = n; loop(n) }); FV.ready = true;
    } catch (e) { console.error(e); bar(0, 'เปิดเกมไม่สำเร็จ: ' + e.message) }
  })();
})();
