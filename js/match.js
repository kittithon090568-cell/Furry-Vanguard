// ตัวคุมแมตช์: เชื่อมกติกา ฉาก 3D และ HUD เข้าด้วยกัน
(function () {
  const FV = window.FV, D = FV.D, { poly, T, half, btn, card, back } = D, Sfx = FV.Sfx, V = FV.V;
  const fmt = n => String(Math.round(n));
  // ตำแหน่งแผงล่าง: BAR = ขอบบนของแถบร้าน (ปล่อยต่ำกว่านี้คือขาย) SEAT = ขอบบนของที่นั่งสำรอง
  const BAR = 908, SEAT = 796, BX = 566, BW = 128, seat = i => BX + i * BW;
  const nameOf = c => c.latin ? c.name.toUpperCase() : c.name, nameT = (par, c, z, o) => T(par, nameOf(c), { ...o, f: c.latin ? 'L' : 'TH', s: c.latin ? z : z * .58, y: c.latin ? o.y : o.y + z * .16 });
  // แถบดำตัดเฉียงกลางจอ พร้อมแผ่นสีรองคำใหญ่
  const strip = (o, a, b, col, y = 540) => { const A = D.layer(o, 'in-l'), ink = col === 'cinder' ? 'white' : 'ink', z = a.length > 14 ? 96 : 128, t = T(A, a, { s: z, c: ink, x: 300, y: y - 82 + (128 - z) * .62, r: 1.6 }), w = t.offsetWidth; A.prepend(poly(A, [0, y - 70, 1920, y - 124, 1920, y + 44, 0, y + 98], 'ink'), poly(A, [240, y - 92, 340 + w, y - 102 - w * .03, 312 + w, y + 84 - w * .03, 212, y + 92], col)); if (b) T(A, b, { f: 'TH', s: 34, lh: 50, x: 390 + w, y: y - (/\n/.test(b) ? 66 : 42), r: 1.6, w: 1000 }); return A };
  const KIND = FV.KIND;
  const E0 = (S, M) => S === M.me ? 0 : 1;
  class Match {
    // o.party = ห้อง 6 คน ถ้าไม่มีคือแมตช์ตัวต่อตัวของเนื้อเรื่อง
    constructor(st, deck, exit, o) {
      this.o = o; this.th = o.th; this.party = o.party || null;
      this.st = st; this.exit = exit; this.hold = 0; this.free = !this.party; this.dead = false; this.firstGuard = !this.party; this.tags = new Map(); this.says = []; this.dirty = {}; this.rev = null; this.idx = 0; this.sel = null; this.drag = null; this.link = null;
      this.args = [[deck, o.deck || 'TI'], { place: o.place, seed: o.party ? o.party.s : Math.floor(Math.random() * 1e9), me: o.me, foe: o.en, mate: o.mate && o.mate.id, mid: !!o.mid, life: this.party ? 0 : FV.CFG.storyLife, ...o.rule, party: !!this.party }]; this.E = this.engine(); st.flip = false; st.setPlace(o.place);
      this.me = this.E.sides[0]; this.op = this.party ? null : this.E.sides[1]; if (this.party) this.E.sides = [this.me]; this.t = FV.TEAM[deck]; const u = FV.UI.root; this.root = D.layer(u); this.tagL = D.layer(this.root); this.tagL.style.isolation = "isolate"; this.sayL = D.layer(this.root); this.plateL = D.layer(this.root); this.hud = D.layer(this.root); this.topL = D.layer(this.root); this.rankL = D.layer(this.root); this.toastL = D.layer(this.root); this.coachL = D.layer(this.root); this.zoomL = D.layer(this.root); this.hintL = D.layer(this.root); this.zoomBtns(); this.over = D.layer(this.root);
    }
    // กติกาชุดใหม่ต่อรอบในห้อง 6 คน ฉากค้างจากรอบเก่าจะไม่มายุ่งกับรอบใหม่
    engine() { const k = this.tk = {}, ok = () => this.tk === k && !this.dead, never = () => new Promise(() => { }); return new FV.Engine({ ev: (t, d) => { if (ok()) this.on(t, d) }, stage: (n, x) => ok() ? this.stage(n, x) : never(), guard: (S, x) => ok() ? this.guard(S, x) : never() }, ...this.args) }
    reset() { this.clearPath(); this.hold = 0; this.closePick(); this.timer = this.keys = null; this.rev = null; this.revL = null; this.cx = null; this.over.innerHTML = ''; this.plateL.innerHTML = ''; this.hud.innerHTML = ''; this.coachL.innerHTML = ''; this.closeB(); this.idle(); if (this.drag) this.endDrag(null) }
    dispose() { this.dead = true; this.clearPath(); this.root.remove(); this.st.speed = 1 }
    wait(ms) { return this.st.wait(ms) }
    leave() { this.dispose(); if (this.party) this.party.leave(); this.exit('menu') }

    // ---------- เปิดแมตช์
    async start() {
      const st = this.st, E = this.E; st.bind(E); st.sync(true); if (this.party) return; await st.setView('battle', 0); st.view = 'intro';
      const as = [...st.actors.values()]; for (const a of as) a.alpha = 0;
      const o = D.layer(this.over); let skip = false; btn(o, 1700, 1002, 150, 52, 'SKIP', { s: 34, sub: 'ข้าม', go: b => { skip = true; st.speed = 14; b.remove() } });
      Sfx.train(); await st.arrive(2500); if (this.dead) return;
      const c = st.VIEWS.battle; st.camTo(c.p, c.l, 1000, undefined, c.f); await this.wait(420);
      await Promise.all(as.map((a, i) => this.wait(i * 160).then(() => { a.alpha = 1; return st.tween(300, t => { a.lift = 6 * (1 - t) }, t => t * t) }).then(() => { a.squash = 1; st.puff(a.pos); st.shake = .2; Sfx.place() }))); if (this.dead) return;
      this.versus(o); await this.wait(1500); if (this.dead) return; o.remove(); st.speed = 1; this.prep();
    }
    versus(o) {
      const A = this.me, B = this.op, ta = FV.TEAM[A.team], tb = FV.TEAM[B.team], big = n => Math.min(150, 900 / Math.max(4, n.length)), L = D.layer(o, 'in-l'), R = D.layer(o, 'in-r');
      poly(L, [0, 366, 1000, 338, 930, 520, 0, 546], A.css); FV.Screens.img(L, A.team + '-06', 60, 280, 300, 262, 'contain'); T(L, A.name, { s: big(A.name), x: 390, y: 340 + (180 - big(A.name) * 1.2) / 2, r: 1.6 }); T(L, ta.name, { s: 40, c: 'yellow', x: 396, y: 296, r: 1.6 });
      poly(R, [990, 552, 1920, 526, 1920, 706, 920, 734], B.css); FV.Screens.img(R, B.team + '-06', 1560, 460, 300, 262, 'contain').style.transform = 'scaleX(-1)'; T(R, B.name, { s: big(B.name), x: 1060, y: 548 + (180 - big(B.name) * 1.2) / 2, r: 1.6 }); T(R, tb.name, { s: 40, c: 'yellow', x: 1060, y: 734, r: 1.6 });
      if (this.o.mate) { poly(L, [420, 552, 660, 545, 646, 604, 406, 611], 'yellow'); T(L, '+ ' + this.o.mate.en, { s: 46, c: 'ink', x: 440, y: 548, r: 1.6 }) } const v = D.layer(o, 'slam'); poly(v, [890, 456, 1056, 450, 1030, 618, 864, 624], 'white'); T(v, 'VS', { s: 130, c: 'ink', x: 902, y: 460, r: 1.6 }); Sfx.whoosh();
    }

    // ---------- เตรียมทีม
    prep() {
      if (this.dead) return; const E = this.E; this.sel = null; this.mode = 'prep'; E.startPrep(); E.t = FV.prepTime(E.round); this.st.sync(); this.stageIn(); this.st.setView('prep', 1100); this.hud.innerHTML = ''; this.plateL.innerHTML = '';
      const L = (k, c) => this[k] = D.layer(this.hud, c); L('left', 'in-l'); L('ride', 'in-r'); L('base', 'in-u'); L('bench', 'in-u'); L('shop', 'in-u'); L('econ', 'in-u'); this.sellL = D.layer(this.hud); this.buildL = D.layer(this.hud); this.togL = D.layer(this.hud); this.rotL = D.layer(this.hud); this.bOn = false; this.rot = null; this.coachL.style.display = ''; this.tool = this.bd = null; this.handOpen = false;
      poly(this.base, [0, BAR, 1920, BAR, 1920, 1080, 0, 1080], 'ink', { op: .97 }); this.buildTop(); this.redraw(); if (E.late !== (this.lateK || 0)) { this.lateK = E.late; if (E.kindOf(E.round) !== 'boss') this.toast(`รอบเร่ง! แวนการ์ดบุกป้อมแรงขึ้น ${E.late}`, 3600) } const sk = E.strikes || 1; if (this.party && sk > (this.sk || 1)) this.toast(`ตั้งแต่รอบนี้ ป้อมที่กันไม่ได้โดนตีรอบละ ${sk} ครั้ง`, 5200); this.sk = sk; this.opening();
    }
    redraw() { for (const k of ['left', 'ride', 'bench', 'shop', 'econ', 'top', 'build']) this.dirty[k] = true }
    // สิ่งเดียวที่ควรทำต่อ ใช้ตัดสินว่าอะไรได้สีเหลือง ที่เหลือบนจอเป็นสีเรียบ
    next() {
      const E = this.E, me = this.me; if (this.mode !== 'prep') return { k: '' }; if (me.pick) return { k: 'pick' }; if (E.nextRide(me) && !me.rideUsed) return { k: 'ride' };
      const lim = me.vg.c.g; if (me.rears.length < me.cap && me.bench.some(u => u && u.c.g <= lim)) return { k: 'place' };
      const own = me.all().length - 1, room = me.bench.some(u => !u); let i = -1, w = 0; me.shop.forEach((id, j) => { if (!id || FV.CARDS[id].cost > me.gold) return; const c = FV.CARDS[id], v = E.copies(me, id, 1).length > 1 ? 10 + c.g : room && own < me.cap && c.g <= lim ? 3 + c.g + (FV.combo(this.t.key).includes(id) ? 1 : 0) : 0; if (v > w) { w = v; i = j } }); if (i >= 0) return { k: 'buy', i };
      if (this.bR !== E.round && me.rears.length && me.offer.some(k => k && KIND[k].cost <= me.bp)) return { k: 'build' }; return { k: 'ready' };
    }
    flush() { const d = this.dirty; this.dirty = {}; if (this.mode === 'prep' && Object.keys(d).length) { const n = this.next(), k = n.k + n.i; this.nx = n; if (k !== this.nk) { this.nk = k; d.ride = d.bench = d.shop = d.econ = d.build = true } } if (d.top) this.drawTop(); if (this.mode === 'prep') { if (d.left) this.drawLeft(); if (d.ride) this.drawRide(); if (d.bench) this.drawBench(); if (d.shop) this.drawShop(); if (d.econ) this.drawEcon(); if (d.build) { this.drawTog(); this.drawBuild() } if (Object.keys(d).length) this.coach() } if (this.mode === 'battle' && (d.hand || d.top)) this.drawHand() }

    // กลางบน: สเตจ รอบในสเตจ และเวลา
    buildTop() {
      const s = this.topL, E = this.E, r = E.round, q = FV.stageOf(r), pl = E.o.plain; s.innerHTML = ''; this.bossT = null; poly(s, [0, 0, 1920, 0, 1920, 54, 0, 54], 'ink', { op: .86 }); poly(s, [700, 0, 1220, 0, 1202, 68, 718, 68], 'ink'); let x = 738;
      if (pl) T(s, 'ROUND ' + r, { s: 48, x, y: 4 }); else {
        T(s, FV.stageName(r), { s: 58, x, y: -2 }); x = 828; q.L.forEach((_, i) => { const rr = r - q.k + 1 + i, k = E.kindOf(rr), on = i + 1 === q.k, R = FV.RTYPE[k], e = document.createElement('div'); e.className = 'hit'; e.setAttribute('role', 'button'); e.setAttribute('aria-label', FV.stageName(rr) + ' ' + R.th); e.style.cssText = `position:absolute;left:${x + i * 46}px;top:8px;width:44px;height:50px`; s.appendChild(e); D.svg(e, 44, 50, (on ? D.pg([6, 0, 44, 0, 38, 48, 0, 48], 'white') : '') + D.icon(k, 9, 11, 26, on ? '#0C0D11' : '#fff', on ? 1 : i + 1 < q.k ? .28 : .8)); this.pk(e, v => this.stageTip(v ? rr : 0)) }) }
      this.clock = T(s, '', { s: 56, cx: 1108, y: 0 }); btn(s, 1142, 9, 50, 40, 'II', { s: 28, go: () => this.pause() }).setAttribute('aria-label', 'พัก'); this.pl = D.layer(s); this.stL = D.layer(s); const ev = E.evOf(r); if (ev && this.mode !== 'move') { const v = FV.EVENT[ev], g = D.layer(s), a = T(g, v.th, { f: 'TH', s: 22, x: 0, y: 73 }), c = T(g, v.tip, { f: 'BB', s: 20, x: 0, y: 75 }), w = a.offsetWidth + c.offsetWidth + 76, L = 960 - w / 2; a.style.left = L + 44 + 'px'; c.style.left = L + 58 + a.offsetWidth + 'px'; g.prepend(poly(g, [L + 8, 72, L + w + 8, 72, L + w - 2, 108, L - 2, 108], 'ink', { op: .9 })); D.svg(g, 24, 24, D.icon('event', 0, 0, 22, '#fff'), L + 16, 79) } this.dirty.top = true;
    }
    stageTip(r) { const s = this.stL; s.innerHTML = ''; if (!r) return; const E = this.E, k = E.kindOf(r), R = FV.RTYPE[k], b = k === 'boss' && FV.BOSS[FV.bossOf(E.o.seed, r)], ev = k === 'event' && r === E.round && FV.EVENT[E.evOf(r)], a = T(s, `${FV.stageName(r)}  ${R.th}` + (b ? '  ' + b.th : ev ? '  ' + ev.th : ''), { f: 'TH', s: 24, c: 'ink', x: 0, y: 80 }), c = T(s, b ? b.tip : ev ? ev.tip : R.tip, { f: 'BB', s: 20, c: 'ink', x: 0, y: 116 }), w = Math.max(a.offsetWidth, c.offsetWidth) + 52, L = 960 - w / 2; a.style.left = L + 28 + 'px'; c.style.left = L + 26 + 'px'; s.prepend(poly(s, [L + 12, 74, L + w, 74, L + w - 12, 152, L, 152], 'white')) }
    // บอสยืนรอที่ฝั่งตรงข้ามตั้งแต่ตอนเตรียมทีม
    stageIn() { const E = this.E, r = E.round; if (E.kindOf(r) !== 'boss') return this.st.guest(null); const k = FV.bossOf(E.o.seed, r), tk = this.tk; FV.needBoss(k).then(() => { if (!this.dead && this.tk === tk && this.mode === 'prep') this.st.guest(k) }).catch(e => console.error(e)) }
    // เปิดรอบ: ป้ายสเตจ แล้วต่อด้วยการเลือกของถ้ารอบนี้มี
    async opening() {
      const E = this.E, r = E.round, me = this.me, k = E.kindOf(r), R = FV.RTYPE[k], ev = E.evOf(r), tk = this.tk, nm = FV.stageOf(r).k === 1 && E.mapInfo(), inc = r > 1 ? `ทอง +${me.income}` + (this.got ? ` เก็บได้ +${this.got}` : '') + `  แต้มก่อสร้าง +${FV.BUILD.per}` : ''; this.got = 0;
      if (E.o.plain) { if (r > 1) await this.banner('ROUND ' + r, inc, 'royal', 900) } else { if (k === 'event') Sfx.warn(); const b = k === 'boss' && FV.BOSS[FV.bossOf(E.o.seed, r)], q = ev && FV.EVENT[ev]; await this.banner(FV.stageName(r) + '  ' + (b ? b.en : nm ? 'NEW MAP' : R.en), nm && !b && !q ? `${FV.PLACES[this.st.place].th} ผัง${nm.th}\n${nm.tip}` : (b ? `${b.th}: ${b.way}` : q ? `${q.th}: ${q.tip}` : R.tip) + (nm ? `\nผัง${nm.th}: ${nm.tip}` : inc ? '\n' + inc : ''), b ? 'cinder' : 'royal', nm ? 3000 : ev || b ? 1700 : 1150) }
      if (!this.dead && this.tk === tk && this.mode === 'prep' && me.pick) this.askPick();
    }
    // ---------- เลือกการ์ดพลัง ของจากตลาด หรือรางวัล
    pickName(s) { const [t, k] = s.split(':'); return t === 'p' ? FV.PERK[k] : t === 'i' ? FV.ITEM[k] : FV.CARDS[k] }
    askPick() {
      const me = this.me, q = me.pick; if (!q || this.mode !== 'prep' || this.picking) return; this.closeB(); this.dirty.build = true; this.openBuild(false); this.endDrag(null); this.picking = true; FV.UI.zoom(null); Sfx.flip(); if (this.pickT) { this.pickT.remove(); this.pickT = null }
      const o = this.pickE = D.layer(this.over, 'in-f'), h = poly(o, [0, 72, 1920, 72, 1920, 1080, 0, 1080], 'ink', { op: .78 }); h.classList.add('hit'); h.style.cursor = 'default'; const [a, b] = { card: ['POWER CARD', 'เลือกการ์ดพลัง 1 ใบ มีผลทั้งแมตช์'], market: ['MARKET', 'หยิบฟรี 1 ชิ้น'], loot: ['TREASURE', 'เลือกของพิเศษ 1 ชิ้น'], prize: ['BOSS REWARD', 'เลือกของพิเศษ 1 ชิ้น'] }[q.t]; T(o, a, { s: 104, cx: 960, y: 136 }); T(o, b, { f: 'TH', s: 28, cx: 960, y: 256 });
      const n = q.L.length, W = n > 4 ? 310 : 330, G = 26, x0 = 960 - (n * W + (n - 1) * G) / 2, team = this.E.roles(me), L = D.layer(o, 'in-u');
      q.L.forEach((s, i) => {
        const [t, k, st] = s.split(':'), Q = this.pickName(s), x = x0 + i * (W + G), e = FV.Screens.hit(L, x, 330, W, 440, 'เลือก ' + Q.th || Q.name, () => this.take(i), 'pickc'); D.svg(e, W, 440, `<polygon class="bg" points="16 0 ${W} 0 ${W - 16} 440 0 440" fill="#17191F"/><polygon points="16 0 ${W} 0 ${W - 5} 150 5 150" fill="#262932"/>`);
        if (t === 'u') { D.card(e, k, W / 2 - 86, 20, .73, +st, 0); T(e, `ได้ ${st} ดาว`, { f: 'TH', s: 28, cx: W / 2, y: 288 }); T(e, `${FV.ROLE[Q.role].name} เกรด ${Q.g}`, { f: 'BB', s: 22, cx: W / 2, y: 332 }) }
        else { D.svg(e, 110, 110, t === 'p' ? D.role(Q.r, 0, 0, 104, Q.r === 'V' ? '#fff' : 0) : D.icon(k, 4, 4, 96, '#fff'), W / 2 - 52, 24); T(e, Q.th, { f: 'TH', s: 32, cx: W / 2, y: 172 }); T(e, Q.tip, { f: 'BB', s: 24, lh: 36, x: 30, y: 230, w: W - 60, a: 'center' }).style.textWrap = 'balance'; const c = t === 'p' && Q.r !== 'V' && team[Q.r]; if (c) T(e, `ทีมเรามี${FV.ROLE[Q.r].name} ${c} ตัว`, { f: 'BB', s: 20, cx: W / 2, y: 350, op: .8 }) } T(e, i + 1, { f: 'BB key', s: 18, cx: W / 2, y: 394, op: .8 });
      });
      btn(o, 860, 822, 190, 52, 'HIDE', { s: 34, sub: 'ดูสนามก่อน', go: () => this.hidePick() });
    }
    hidePick() { this.closePick(); const q = this.me.pick; if (!q || this.mode !== 'prep') return; this.pickT = btn(this.over, 800, 640, 310, 62, 'PICK 1', { on: 1, s: 44, sub: 'กลับไปเลือก', go: () => this.askPick() }) }
    closePick() { this.picking = false; if (this.pickE) { this.pickE.remove(); this.pickE = null } if (this.pickT) { this.pickT.remove(); this.pickT = null } }
    take(i) { if (!this.picking || !this.me.pick) return; this.closePick(); this.E.choose(this.me, i) }
    picked(id) { const [t] = id.split(':'), Q = this.pickName(id); Sfx.merge(); this.st.sync(); this.redraw(); this.toast(t === 'u' ? `ได้ ${Q.name} 2 ดาว` : `${Q.th}  ${Q.tip}`, 3000) }
    // ---------- เลือดบอส
    bossBar(a) { const q = FV.BOSS[this.op.boss], g = D.layer(a, 'in-f'); poly(g, [520, 76, 1410, 76, 1396, 142, 506, 142], 'ink', { op: .9 }); T(g, q.th, { f: 'TH', s: 26, x: 540, y: 78 }); const h = this.bossH = T(g, '', { s: 34, x: 1240, y: 74, w: 140, a: 'right' }); h.style.whiteSpace = 'pre'; D.svg(g, 860, 24, '<polygon points="6 0 850 0 845 16 1 16" fill="#fff" fill-opacity=".18"/><polygon class="g" fill="#fff"/><polygon class="h" fill="#FF4B3A"/><polygon class="m" fill="#fff" fill-opacity=".85"/>', 530, 114); this.bossT = { h: g.querySelector('.h'), g: g.querySelector('.g'), m: g.querySelector('.m'), v: 1 }; for (const e of [this.cntA, this.cntB, this.sumS]) e.style.display = 'none'; this.sumP.style.display = 'none' }
    drawBoss() { const E = this.E, u = this.op.vg, q = this.bossT, on = this.op.live.includes(u), f = on ? Math.max(0, E.hp(u) / E.max(u)) : 0, m = on ? Math.min(1, u.mp / FV.ROLE.B.mp) : 0; q.v += (f - q.v) * .06; const bar = (e, k, y0, y1) => e.setAttribute('points', `${6 - y0 * .3} ${y0} ${6 + 844 * k - y0 * .3} ${y0} ${6 + 844 * k - y1 * .3} ${y1} ${6 - y1 * .3} ${y1}`); bar(q.g, Math.max(q.v, f), 0, 16); bar(q.h, f, 0, 16); bar(q.m, m, 19, 22); const t = Math.ceil(f * 100) + '%'; if (this.bossH.textContent !== t) this.bossH.textContent = t }
    drawTop() {
      const s = this.pl; if (!s) return; s.innerHTML = ''; const N = this.E.life;
      for (const [S, r] of [[this.me, 0], [this.op, 1]]) {
        if (!S || S.boss) continue; const n = Math.max(0, S.life), low = n <= Math.max(2, this.E.lifeAt(.25)), X = v => r ? 1920 - v : v, c = low ? '#FF5A2A' : 'white'; poly(s, r ? [1836, 0, 1920, 0, 1920, 64, 1820, 64] : [0, 0, 84, 0, 100, 64, 0, 64], low ? 'cinder' : 'white'); T(s, n, { s: 58, c: low ? 'white' : 'ink', cx: r ? 1874 : 46, y: -4 });
        const e = T(s, S.name, { s: Math.min(32, 300 / Math.max(1, S.name.length)), y: 8, x: r ? 0 : 120 }), w = e.offsetWidth; if (r) e.style.left = 1800 - w + 'px'; let q = ''; const x0 = r ? 1800 - w - 24 - N * 18 : 144 + w; for (let i = 0; i < N; i++) { const j = r ? N - 1 - i : i, x = x0 + j * 18; q += `<polygon points="${x + 4} 20 ${x + 16} 20 ${x + 12} 36 ${x} 36" fill="${i < n ? c === 'white' ? '#fff' : c : 'rgba(255,255,255,.22)'}"/>` } D.svg(s, 1920, 54, q);
      } this.drawRank();
    }
    // อันดับในห้อง: เลือดป้อมของทุกคน
    // อันดับในห้อง: รูปเด็คกับเลือดป้อม แตะเพื่อดูชื่อ
    drawRank() {
      const P = this.party, s = this.rankL; if (!P) return; s.innerHTML = ''; const H = 36, L = P.players.slice().sort((a, b) => (b.life > 0) - (a.life > 0) || b.life - a.life || (a.place || 9) - (b.place || 9)), y0 = 404, big = this.rankOpen, w = big ? 290 : 108, g = document.createElement('div'); g.className = 'hit'; g.setAttribute('role', 'button'); g.setAttribute('aria-label', 'อันดับในห้อง'); g.style.cssText = `position:absolute;left:${1920 - w}px;top:${y0}px;width:${w}px;height:${L.length * H}px`; s.appendChild(g); g.onclick = () => { this.rankOpen = !this.rankOpen; Sfx.ui(1); this.drawRank() };
      L.forEach((p, i) => {
        const y = i * H, me = p.id === P.id, foe = this.op && this.mode !== 'prep' && this.foeId === p.id, out = p.life <= 0; D.svg(g, w, H, D.pg([6, 0, w, 0, w, H - 2, 0, H - 2], me ? 'white' : foe ? 'cinder' : 'ink', { op: me || foe ? 1 : .72 }), 0, y); const m = FV.Screens.img(g, p.deck + '-06', 10, y - 1, 46, 36, 'contain'); if (out) m.style.filter = 'grayscale(1) brightness(.5)';
        T(g, out ? '#' + p.place : p.life, { s: 32, c: me ? 'ink' : !out && !foe && p.life <= 3 ? '#FF7A5C' : 'white', op: out ? .5 : 1, x: 66, y: y - 3 }); if (big) { const z = Math.min(26, 270 / p.name.length); T(g, p.name, { s: z, c: me ? 'ink' : 'white', op: out ? .45 : 1, x: 110, y: y + 16 - z * .56 }) }
      });
    }
    // ซ้าย: โบนัสเป็นไอคอน คลิกเพื่ออ่าน ใต้ลงมาคือคอมโบที่เลือกไว้
    chip(s, y, o) {
      const w = 112, e = document.createElement('div'); e.className = 'hit trait'; e.setAttribute('role', 'button'); e.setAttribute('aria-label', o.name + ' ' + o.n); e.style.cssText = `position:absolute;left:0;top:${y}px;width:${w}px;height:40px`; s.appendChild(e); D.svg(e, w, 40, D.pg([0, 0, w, 0, w - 8, 38, 0, 38], 'ink', { op: o.on ? .92 : .6 }) + (o.on ? D.pg([0, 0, 5, 0, 5, 38, 0, 38], 'white') : '') + (o.role ? D.role(o.role, 10, 4, 30, o.on ? 0 : '#7d828e') : '')); if (o.img) FV.Screens.img(e, o.img, 2, -2, 48, 40, 'contain'); const n = T(e, o.n, { s: 34, op: o.on ? 1 : .7, x: 52, y: -2 }); T(e, '/' + o.of, { s: 24, op: o.on ? .75 : .5, x: 52 + n.offsetWidth + 3, y: 6 });
      const tip = v => { this.tipL.innerHTML = ''; if (!v) return; const g = this.tipL, h = 62 + o.rows.length * 34; D.svg(g, 540, h, D.pg([14, 0, 540, 0, 526, h, 0, h], 'ink'), 126, y); T(g, o.name, { f: 'TH', s: 26, c: o.col === 'yellow' ? 'white' : D.col(o.col), x: 156, y: y + 8 }); o.rows.forEach(([q, on], i) => T(g, q, { f: 'BB', s: 21, op: on ? 1 : .55, x: 156, y: y + 50 + i * 33 })) }; this.pk(e, tip);
    }
    drawLeft() {
      const s = this.left, me = this.me, E = this.E, nd = this.t.need, n = E.roles(me); s.innerHTML = ''; if (this.tipL) this.tipL.remove(); this.tipL = D.layer(this.hud); let y = 88;
      this.chip(s, y, { name: `ทีม ${this.t.name} ครบ ${nd} ชื่อ`, n: Math.min(nd, me.names), of: nd, on: me.active, col: 'yellow', img: this.t.key + '-06', rows: [['เปิดบรรทัดโบนัสสีบนการ์ดทุกใบ', me.active]] }); y += 42;
      for (const r of ['T', 'F', 'R', 'S'].filter(r => n[r]).sort((a, b) => n[b] - n[a])) { const R = FV.ROLE[r], t = E.tier(n[r]); this.chip(s, y, { role: r, name: R.name, n: n[r], of: n[r] >= 2 ? 4 : 2, on: t > 0, col: R.col, rows: [[`2 ตัว  ${R.team[0]}`, t > 0], [`4 ตัว  ${R.team[1]}`, t > 1], [`สกิล: ${R.skill}`, 0]] }); y += 42 }
      if (me.mate) { const mt = me.mate, om = this.o.mate; y += 8; poly(s, [0, y, 250, y, 238, y + 60, 0, y + 60], mt.lead ? 'yellow' : 'ink', { op: mt.lead ? 1 : .9 }); T(s, om.en, { s: 28, c: mt.lead ? 'ink' : 'white', x: 14, y: y - 1 }); T(s, mt.lead ? 'เพื่อนใกล้ตัว +' + FV.CFG.mateUp : 'ส่งการ์ดให้รอบละ 1 ใบ', { f: 'BB', s: 20, c: mt.lead ? 'ink' : 'white', x: 14, y: y + 28 }); y += 66 }
      if (this.o.tut && E.round < 2) return; const C = FV.combo(this.t.key), all = me.all(); y = 404; const own = C.filter(id => all.some(u => u.id === id)).length, b = btn(s, 0, y, 150, 38, 'COMBO', { s: 26, sub: `${own}/${C.length}`, go: () => { this.comboOn = !this.comboOn; this.dirty.left = true } }); b.setAttribute('aria-label', 'คอมโบ'); if (!this.comboOn) return; btn(s, 0, y + 162, 150, 36, 'CHANGE', { s: 26, sub: 'เปลี่ยน', go: () => this.pickCombo() }).setAttribute('aria-label', 'เปลี่ยนคอมโบ');
      C.forEach((id, i) => { const u = all.filter(u => u.id === id).sort((a, b) => b.star - a.star)[0], x = (i % 3) * 58, Y = y + 44 + (i / 3 | 0) * 56, on = u && (u === me.vg || me.field.includes(u)), e = document.createElement('div'); e.className = 'hit'; e.dataset.card = id; e.dataset.star = u ? u.star : 1; e.style.cssText = `position:absolute;left:${x}px;top:${Y}px;width:56px;height:54px`; s.appendChild(e); D.svg(e, 56, 54, D.pg([0, 0, 56, 0, 56, 54, 0, 54], u ? '#343843' : 'ink', { op: u ? 1 : .7 }) + (on ? '<rect x="1.5" y="1.5" width="53" height="51" fill="none" stroke="#fff" stroke-width="3"/>' : '')); const im = FV.Screens.img(e, id, 1, 4, 54, 46, 'contain'); if (!u) im.style.cssText += ';filter:brightness(.55) saturate(.4)'; let q = D.role(FV.CARDS[id].role, 1, 1, 20); if (u && u.star > 1) for (let k = 0; k < u.star; k++) q += D.star(12 + k * 14, 46, 6, '#FFE92E'); D.svg(e, 56, 54, q) });
    }
    pickCombo() { if (this.mode !== 'prep' || this.hold) return; const p = this.party; FV.Screens.combo(this.t.key, { modal: true, ok: () => this.redraw() }); if (!p) this.paused = true }
    drawRide() {
      const s = this.ride, me = this.me, nx = this.E.nextRide(me); s.innerHTML = ''; card(s, nx || me.vg.id, 1772, 82, .52, nx ? 1 : me.vg.star, 0, { k: 'hit' });
      if (nx) btn(s, 1748, 262, 150, 48, 'RIDE', { on: this.nx && this.nx.k === 'ride', s: 34, gap: 8, sub: me.rideUsed ? 'รอรอบหน้า' : 'เกรด ' + FV.CARDS[nx].g, ss: me.rideUsed ? 18 : 20, go: () => this.E.ride(me) }).dis(me.rideUsed); else { poly(s, [1758, 266, 1908, 266, 1900, 306, 1750, 306], 'ink', { op: .9 }); T(s, 'เกรดสูงสุด', { f: 'TH', s: 21, x: 1774, y: 270 }) } this.handBtn(s, 1748, 322);
    }
    // การ์ดในมือเก็บไว้ในปุ่มเดียว กดเพื่อกางดู
    handBtn(s, x, y) { btn(s, x, y, 150, 44, 'HAND', { on: this.handOpen, s: 32, sub: this.me.hand.length + ' ใบ', go: () => { this.handOpen = !this.handOpen; this.dirty.ride = this.dirty.hand = true } }); if (this.handOpen) this.showHand(s, y) }
    showHand(s, y0) { const me = this.me, h = me.hand, k = Math.min(112, 760 / Math.max(1, h.length - 1)), w = Math.max(430, 150 + k * Math.max(0, h.length - 1)), x = 1716 - w, y = Math.min(y0 - 16, 800), g = D.layer(s, 'in-f'); poly(g, [x, y, x + w, y, x + w - 14, y + 236, x - 14, y + 236], 'ink', { op: .96 }); T(g, `โซล ${me.soul.length}   CB ${me.cb}`, { f: 'TH', s: 22, x: x + 16, y: y + 7 }); T(g, 'ไว้กันป้อมและจ่ายค่าสกิล', { f: 'BB', s: 20, x: x + 176, y: y + 10 }); h.forEach((id, i) => card(g, id, x + 14 + i * k, y + 48, .54, 1, 0, { k: 'hit' })) }
    // ของที่คลิกแล้วมีคำอธิบาย ใช้ได้ทั้งคลิกซ้ายและขวา
    pk(e, f) { e.classList.add('pk'); e.peek = f; e.addEventListener('click', () => FV.UI.peek(e)) }
    // ---------- คำสั่งยูนิต: เลือกข้างการ์ดข้อมูล หรือชี้ที่ตัวแล้วกด T
    canOrd(u) { return this.mode === 'prep' && !this.hold && u && u.S === this.me && u !== this.me.vg && !u.mate && !u.token }
    setOrd(u, k) { const e = this.E.order(this.me, u, k); if (e) this.err(e); else Sfx.lock(); return !e }
    ordBox(par, x, y, u) {
      const g = D.layer(par), W = 338, H = 104, draw = () => { g.innerHTML = ''; poly(g, [x + 10, y, x + W, y, x + W - 8, y + 44, x + 4, y + 44], 'white'); T(g, 'คำสั่งตอนสู้', { f: 'TH', s: 24, c: 'ink', x: x + 28, y: y + 4 }); Object.keys(FV.ORD).forEach((k, i) => { const O = FV.ORD[k], on = (u.ord || 'roam') === k, Y = y + 50 + i * (H + 6), e = FV.Screens.hit(g, x - 3 - i * 5, Y, W, H, O.en + ' ' + O.th, () => { if (this.setOrd(u, k)) draw() }, 'ordr' + (on ? ' on' : '')); e.setAttribute('aria-pressed', on); D.svg(e, W, H, `<polygon class="bg" points="10 0 ${W} 0 ${W - 10} ${H} 0 ${H}" fill="${on ? '#FFE92E' : '#17191F'}"/>` + D.ord(k, 22, 14, 34, on ? '#0C0D11' : 0)); const c = on ? 'ink' : 'white', t = T(e, O.en, { s: 38, c, x: 72, y: 3 }); T(e, O.th, { f: 'TH', s: 21, c, x: 82 + t.offsetWidth, y: 11 }); T(e, O.tip, { f: 'BB', s: 17, lh: 22, c, x: 72, y: 50, w: W - 92 }) }) }; draw();
    }
    cycOrd() { const u = this.sel || this.hov || this.lp && this.unitAt(this.lp, this.le); if (!this.canOrd(u)) return; const K = Object.keys(FV.ORD), k = K[(K.indexOf(u.ord || 'roam') + 1) % 3]; FV.UI.zoom(null); if (this.setOrd(u, k)) this.toast(`${u.c.name}: ${FV.ORD[k].th}`) }
    unitImg(par, u, x, y, w) { const h = w * .8, e = FV.Screens.img(par, u.id, x, y, w, h, 'contain'); e.dataset.card = u.id; e.dataset.star = u.star; return e }
    drawBench() {
      const s = this.bench, me = this.me, n = me.rears.length, more = n < me.cap; s.innerHTML = ''; const pl = this.nx && this.nx.k === 'place', lim = me.vg.c.g; T(s, `${n}/${me.cap}`, { s: 44, c: pl ? 'yellow' : 'white', x: 458, y: 818 }); T(s, more ? 'วางเพิ่มได้' : 'วางครบแล้ว', { f: 'TH', s: 20, c: pl ? 'yellow' : 'white', op: pl ? 1 : .8, x: 440, y: 866 });
      me.bench.forEach((u, i) => { const x = seat(i); poly(s, [x + 10, 856, x + BW - 4, 856, x + BW - 14, 896, x, 896], u && (this.sel === u || pl && u.c.g <= lim) ? 'yellow' : 'ink', { op: u && pl && u.c.g <= lim ? 1 : u ? .8 : .45 }); if (!u) return; const e = this.unitImg(s, u, x + 6, 800, 112); e.classList.add('hit', 'bu'); e.dataset.uid = u.uid; if (this.fresh === u.uid) { e.classList.add('pop'); this.fresh = 0 } if (this.drag && this.drag.on && this.drag.u === u || this.fly === u) e.classList.add('ghostw'); let q = D.role(u.role, 2, 66, 26); if (u.star > 1) for (let k = 0; k < u.star; k++) q += D.star(40 + k * 17, 82, 8, '#FFE92E'); if (u.ord && u.ord !== 'roam') q += D.ord(u.ord, 88, 6, 20, 0, 1); D.svg(e, 112, 96, q, -2, 0) });
    }
    drawShop() {
      const s = this.shop, me = this.me; s.innerHTML = '';
      me.shop.forEach((id, i) => { const x = 470 + i * 212, y = BAR + 14; if (!id) { poly(s, [x + 14, y, x + 200, y, x + 186, y + 144, x, y + 144], 'navy'); T(s, 'ซื้อแล้ว', { f: 'TH', s: 22, op: .45, x: x + 62, y: y + 54 }); return } const c = FV.CARDS[id], g = document.createElement('div'); g.className = 'shopc hit' + (me.gold < c.cost ? ' poor' : ''); g.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:200px;height:144px`; g.dataset.card = id; g.dataset.star = 1; g.tabIndex = -1; g.setAttribute('role', 'button'); g.setAttribute('aria-label', `ซื้อ ${c.name} ${c.cost} ทอง`); s.appendChild(g);
        const best = this.nx && this.nx.k === 'buy' && this.nx.i === i; if (best) D.svg(g, 216, 160, D.pg([14, 0, 216, 0, 200, 160, 0, 160], 'yellow'), -8, -8); D.svg(g, 200, 144, D.pg([14, 0, 200, 0, 190, 106, 4, 106], '#343843') + D.pg([5, 100, 191, 100, 190, 106, 4, 106], this.t.css)); FV.Screens.img(g, id, 30, -6, 148, 110, 'contain'); D.svg(g, 200, 144, D.pg([4, 106, 190, 106, 186, 144, 0, 144], best ? 'yellow' : 'navy') + D.pg([14, 0, 50, 0, 46, 42, 10, 42], 'ink') + D.role(c.role, 11, 48, 30)); T(g, c.g, { s: 40, cx: 30, y: -3 }); nameT(g, c, 32, { c: best ? 'ink' : 'white', x: 14, y: 105 }); T(g, c.cost + ' G', { s: 32, c: best ? 'ink' : 'white', cx: 163, y: 105 });
        const own = this.E.copies(me, id, 1).length; if (!(this.o.tut && this.E.round < 2) && FV.combo(this.t.key).includes(id)) T(g, 'COMBO', { s: 20, op: .85, cx: 168, y: 2 }); if (own) { D.svg(g, 200, 106, D.pg([108, 74, 194, 74, 191, 100, 105, 100], own > 1 ? 'white' : 'ink')); T(g, own > 1 ? 'รวมดาว' : 'มีแล้ว 1', { f: 'TH', s: 18, c: own > 1 ? 'ink' : 'white', cx: 149, y: 73 }) }
        g.onclick = () => { const r = this.E.buy(me, i); if (r) this.err(r) } });
    }
    drawEcon() {
      const s = this.econ, me = this.me, top = me.lv >= FV.CFG.lvMax, nx = FV.XP(me.lv), f = top ? 1 : me.xp / nx, y = BAR + 14; s.innerHTML = ''; T(s, 'LV ' + me.lv, { s: 46, x: 28, y: y - 6 }); T(s, top ? 'MAX' : `XP ${me.xp}/${nx}`, { s: 28, op: .85, x: 128, y: y + 9 }); T(s, `วางได้ ${me.cap} ตัว`, { f: 'BB', s: 20, op: .85, x: 326, y: y + 12 }); poly(s, [30, y + 54, 440, y + 54, 438, y + 62, 28, y + 62], 'white', { op: .2 }); poly(s, [30, y + 54, 30 + 410 * f, y + 54, 28 + 410 * f, y + 62, 28, y + 62], 'white');
      // สามปุ่มของร้านอยู่ติดกัน: ซื้อ XP รีเฟรช ล็อก
      btn(s, 22, y + 80, 170, 58, 'BUY XP', { s: 31, gap: 7, sub: '4 G', key: 'F', go: () => this.xp() }).dis(me.gold < 4 || top); btn(s, 200, y + 80, 176, 58, 'REFRESH', { s: 31, gap: 7, sub: '2 G', key: 'D', go: () => this.reroll() }).dis(me.gold < 2);
      const L = btn(s, 384, y + 80, 56, 58, '', { on: me.lock && 'w', go: () => { me.lock = !me.lock; this.toast(me.lock ? 'ล็อกร้านแล้ว การ์ดชุดนี้อยู่ถึงรอบหน้า' : 'ปลดล็อกแล้ว รอบหน้าได้การ์ดชุดใหม่'); this.dirty.econ = true } }); L.setAttribute('aria-label', me.lock ? 'LOCK ปลดล็อกร้าน' : 'LOCK ล็อกร้านไว้ถึงรอบหน้า'); D.svg(L, 32, 34, `<path class="ic" fill="${me.lock ? '#0C0D11' : '#fff'}" fill-rule="evenodd" d="${me.lock ? 'M8 14V10A8 8 0 0 1 24 10V14H28V33H4V14ZM12.500 14H19.500V10A3.500 3.500 0 0 0 12.500 10ZM14 20V27H18V20Z' : 'M8 14V8A8 8 0 0 1 23.500 5.500L19.500 7.500A3.500 3.500 0 0 0 12.500 8V14H28V33H4V14ZM14 20V27H18V20Z'}"/>`, 19, 11);
      this.drawGold(s, y); btn(s, 1558, y + 72, 334, 66, 'READY', { on: this.nx && this.nx.k === 'ready', s: 50, key: 'Enter', go: () => this.ready() });
    }
    // ทองกับดอกเบี้ย: หกช่อง ช่องละ 10 ทอง ช่องที่เพดานสเตจนี้ยังไม่ถึงเป็นช่องจาง คลิกเพื่ออ่าน
    drawGold(s, y) {
      const E = this.E, me = this.me, st = E.o.wait || 10, cap = E.intCap(), n = E.interest(me.gold), N = E.o.plain ? 3 : FV.CFG.interest, g = T(s, me.gold + ' G', { s: 68, x: 1562, y: y - 15 }), x = Math.max(1690, 1578 + g.offsetWidth), w = (1900 - x) / N; T(s, 'ดอกเบี้ย', { f: 'TH', s: 20, x, y: y - 6 }); T(s, '+' + n, { s: 34, c: n ? 'yellow' : 'white', x: x + 84, y: y - 14 });
      let q = ''; for (let i = 0; i < N; i++) { const X = i * w, W = w - 6, on = i < n, p = i === n && n < cap ? (me.gold % st) / st : 0, P = (a, c, o) => `<polygon points="${X + 5} 0 ${X + 5 + (W - 5) * a} 0 ${X + (W - 5) * a} 16 ${X} 16" fill="${c}" fill-opacity="${o}"/>`; q += P(1, '#fff', i < cap ? .24 : .08) + (on ? P(1, '#FFE92E', 1) : p ? P(p, '#fff', .75) : '') } D.svg(s, 1900 - x, 16, q, x, y + 26);
      T(s, n < cap ? `อีก ${(n + 1) * st - me.gold} G ได้ +${n + 1}` : 'เต็มเพดานแล้ว', { f: 'BB', s: 18, op: .85, x, y: y + 43 }); const e = document.createElement('div'); e.className = 'hit goldh'; e.setAttribute('role', 'button'); e.setAttribute('aria-label', `ดอกเบี้ย รอบหน้าได้ ${n}`); e.style.cssText = `position:absolute;left:1552px;top:${y - 10}px;width:352px;height:78px`; s.appendChild(e); const t = v => { if (this.goldT) this.goldT.remove(); this.goldT = v ? this.goldTip() : null }; this.pk(e, t); if (this.goldT) { this.goldT.remove(); this.goldT = null }
    }
    goldTip() {
      const E = this.E, me = this.me, g = D.layer(this.hud, 'in-f'), st = E.o.wait || 10, cap = E.intCap(), n = E.interest(me.gold), x = 1396, y = 640, now = FV.stageOf(E.round).s; poly(g, [x + 14, y, 1908, y, 1894, y + 252, x, y + 252], 'ink', { op: .97 }); T(g, 'ดอกเบี้ย', { f: 'TH', s: 28, c: 'yellow', x: x + 34, y: y + 12 }); T(g, `ทองที่เหลือข้ามรอบทุก ${st} ได้เพิ่ม 1 ทอง`, { f: 'BB', s: 21, x: x + 34, y: y + 54 });
      T(g, `รอบหน้าได้ ${FV.CFG.income} + ดอกเบี้ย ${n} = ${FV.CFG.income + n} ทอง`, { f: 'BB', s: 21, x: x + 34, y: y + 84 }); if (E.o.plain) { T(g, 'แมตช์จริงเพดานเริ่มที่ +3\nแล้วเพิ่มสเตจละ 1 จนถึง +6', { f: 'BB', s: 21, lh: 32, x: x + 34, y: y + 130 }); return g }
      T(g, 'เพดานเพิ่มขึ้นทุกสเตจ', { f: 'TH', s: 21, x: x + 34, y: y + 126 }); [3, 4, 5, 6].forEach((c, i) => { const on = c === cap, X = x + 30 + i * 116; poly(g, [X + 8, y + 164, X + 108, y + 164, X + 100, y + 232, X, y + 232], on ? 'white' : 'royal'); T(g, 'สเตจ ' + (i + 1) + (i === 3 ? '+' : ''), { f: 'BB', s: 18, c: on ? 'ink' : 'white', cx: X + 54, y: y + 166 }); T(g, '+' + c, { s: 38, c: on ? 'ink' : 'white', cx: X + 54, y: y + 186 }) }); return g;
    }
    reroll() { if (this.mode === 'prep' && !this.hold && !this.E.reroll(this.me)) this.err('ทองไม่พอ') }
    xp() { if (this.mode === 'prep' && !this.hold && !this.E.buyXp(this.me)) this.err(this.me.lv >= FV.CFG.lvMax ? 'เลเวลสูงสุดแล้ว' : 'ทองไม่พอ'); this.redraw() }
    coach() {
      const s = this.coachL, me = this.me; s.innerHTML = ''; if (this.E.round > 1 || this.mode !== 'prep' || this.picking) return; const own = me.all().length - 1, on = me.rears.length, G = FV.HUD; let q;
      if (this.bOn) q = ['ลากของลงช่องฝั่งเรา', 'วางขวางทางไปแวนการ์ด ศัตรูต้องอ้อมหรือพังก่อน', null]; else if (!me.rideUsed) q = ['กด RIDE ขึ้นเกรด 1', 'ยูนิตลงสนามได้เมื่อเกรดไม่เกินแวนการ์ด', G.RIDE]; else if (!own) q = ['ซื้อยูนิตจากร้าน', 'กรอบเหลืองคือใบที่แนะนำ คลิกขวาเพื่ออ่านสกิล', G.SHOP]; else if (this.nx.k === 'place' || !on) q = ['ลากยูนิตลงสนาม', 'แทงก์อยู่หน้า แครี่อยู่หลัง ช่องที่เหมาะจะสว่างขึ้น', G.BENCH]; else if (this.nx.k === 'buy') q = ['ซื้อเพิ่มให้ทีมครบ', `รอบนี้วางได้ ${me.cap} ตัว กรอบเหลืองคือใบที่แนะนำ`, G.SHOP]; else if (this.nx.k === 'build') q = ['กด BUILD วางของกั้นทาง', 'พอเริ่มสู้แล้ววางเพิ่มไม่ได้', G.BUILD]; else q = ['พร้อมแล้วกด READY', this.free ? 'รอบแรกไม่จับเวลา ซื้อเพิ่มได้ถ้าทองเหลือ' : 'หมดเวลาแล้วทีมจะล็อกเอง', G.READY];
      const nt = this.o.note || (this.o.mate && this.o.mate.intro); if (nt) this.ruleBar(s, nt[0], nt[1]); this.tip(s, q[0], q[1], q[2] ? { at: q[2][0], pt: q[2][1] } : {});
    }
    async ready() {
      if (this.mode !== 'prep' || this.hold) return; if (this.me.pick) { if (this.free || this.E.t > 0) return this.askPick(); this.E.aiChoose(this.me) } this.closePick(); this.endDrag(null); this.closeB(); this.free = false; this.mode = 'move'; this.coachL.innerHTML = ''; FV.UI.zoom(null); if (this.party) { this.mode = 'wait'; this.hud.innerHTML = ''; this.idle('ล็อกทีมแล้ว รอผู้เล่นคนอื่น'); this.party.team(FV.dump(this.me)); return }
      await this.toField(); if (!this.dead) this.battle();
    }
    async toField() { const tk = this.tk, off = () => this.dead || this.tk !== tk; this.mode = 'move'; this.idle(); this.hold++; this.hud.innerHTML = ''; Sfx.whoosh(); await this.st.setView('battle', 1300); if (off()) return; if (this.op && this.op.boss) await this.bossIntro(); else if (this.party) { const o = D.layer(this.over); this.versus(o); await this.wait(1300); o.remove() } else await this.banner('BATTLE', `รอบ ${this.E.round}`, 'cinder', 750); if (!off()) this.hold-- }
    // ข้อความค้างระหว่างรอ
    // ระหว่างรอ บอกว่ารอใครและอีกกี่วินาที ถ้าเลยเวลาระบบจะเล่นแทนแล้วไปต่อ
    waitTick() {
      const P = this.party; if (!P || this.mode !== 'wait' || !this.idleE || this.me.life <= 0 || P.over) return; const w = P.waiting(); if (!w) return; const L = w.who.filter(p => p.id !== P.id).map(p => p.name), n = L.slice(0, 2).join(', ') + (L.length > 2 ? ` และอีก ${L.length - 2} คน` : '');
      const t = P.phase === 'prep' ? L.length && w.left > 0 ? `ล็อกทีมแล้ว รอ ${n} อีกไม่เกิน ${Math.ceil(w.left)} วินาที` : 'ล็อกทีมแล้ว กำลังเริ่มสู้' : L.length ? `จบรอบแล้ว รอ ${n} สู้ให้เสร็จ` : 'จบรอบแล้ว กำลังจับคู่รอบใหม่'; if (t !== this.idleT) this.idle(t, 1);
    }
    idle(t, still) { this.idleT = t; if (this.idleE) this.idleE.remove(); this.idleE = null; if (!t) return; const o = this.idleE = D.layer(this.root, still ? '' : 'in-u'), e = T(o, t, { f: 'TH', s: 26, cx: 960, y: 972 }), w = e.offsetWidth / 2 + 44; o.prepend(poly(o, [970 - w, 960, 966 + w, 960, 954 + w, 1024, 958 - w, 1024], 'ink', { op: .95 })) }

    // ---------- แมตช์ในห้อง 6 คน: เปิดรอบ จับคู่ และสลับสนาม
    async roundIn(m, d) { if (this.dead) return; if (m.next) FV.needMap(m.next).catch(() => { }); this.reset(); this.args[1].place = m.place; this.args[1].seed = m.s; for (const r of [m.r, m.r + 1]) if (FV.stageOf(r).type === 'boss') FV.needBoss(FV.bossOf(m.s, r)).catch(() => { }); const my = d || FV.dump(this.me), E = this.E = this.engine(); this.me = FV.undump(E, { ...my, ai: false }); this.op = null; this.foeId = null; this.link = null; E.sides = [this.me]; E.paint(); E.round = m.r - 1; this.st.flip = false; const nw = m.place !== this.st.place, tk = this.tk; this.st.bind(E);
      if (nw) { this.mode = 'move'; this.hud.innerHTML = ''; const s = D.layer(this.over, 'in-f'); poly(s, [0, 0, 1920, 0, 1920, 1080, 0, 1080], 'ink'); strip(s, FV.PLACES[m.place].en, `รอบ ${m.r}  ย้ายไป${FV.PLACES[m.place].th}`, 'yellow'); Sfx.train(); await Promise.all([this.st.setPlace(m.place), new Promise(r => setTimeout(r, 1100))]); s.remove(); if (this.dead || this.tk !== tk) return } this.prep() }
    async goIn(f, teams) {
      if (this.dead) return; this.reset(); const E = this.E = this.engine(), P = this.party; E.round = P.r; if (f.boss) return this.goBoss(f, teams); const i = f.a === P.id ? 0 : 1, mk = (id, g) => FV.undump(E, { ...teams[id], ai: g || teams[id].ai }); E.sides = [mk(f.a), mk(f.b, f.ghost)]; this.me = E.sides[i]; this.op = E.sides[1 - i]; this.me.ai = false; this.foeId = i ? f.a : f.b; this.ghost = !!f.ghost; if (f.ghost) this.op.name = 'เงา ' + this.op.name; this.th = this.op.name; E.paint(); this.mode = 'move'; this.dirty.top = true; this.link = !this.op.ai && !f.ghost && !P.P(this.foeId).gone ? { sent: 1, got: 1, want: false, wait: 0 } : null; if (P.P(this.foeId).gone) this.op.ai = true; const tk = this.tk; this.st.flip = !!i; this.st.bind(E); this.idle('พบคู่ต่อสู้ ' + this.op.name); try { await FV.prep(this.me.team, this.op.team) } catch (e) { console.error(e) } if (this.dead || this.tk !== tk) return; this.idle(); this.st.sync(true);
      await this.toField(); if (!this.dead && this.tk === tk) this.battle(f.seed);
    }
    // รอบบอส: แต่ละคนสู้บอสตัวเดียวกันในสนามของตัวเอง
    async goBoss(f, teams) {
      const E = this.E, P = this.party; E.sides = [FV.undump(E, { ...teams[P.id], ai: false }), null]; E.sides[1] = FV.bossSide(E, f.boss, P.r); this.me = E.sides[0]; this.op = E.sides[1]; this.foeId = 0; this.ghost = false; this.link = null; this.th = FV.BOSS[f.boss].th; E.paint(); this.mode = 'move'; this.dirty.top = true; const tk = this.tk; this.st.flip = false; this.st.bind(E); this.idle(this.th + 'กำลังมา'); try { await Promise.all([FV.prep(this.me.team, this.me.team), FV.needBoss(f.boss)]) } catch (e) { console.error(e) } if (this.dead || this.tk !== tk) return; this.idle(); this.st.sync(true); await this.toField(); if (!this.dead && this.tk === tk) this.battle(f.seed);
    }
    async bossIntro() { const q = FV.BOSS[this.op.boss], o = D.layer(this.over), A = strip(o, q.en, q.tip + '\n' + q.way, 'cinder'); Sfx.warn(); this.st.shake = .4; await this.wait(2100); o.remove() }
    // อีกเครื่องกดสกิล: เข้าคิวที่ก้าวเดียวกันทั้งสองเครื่อง
    winIn(m) { const k = this.link; if (!k) return; k.got = Math.max(k.got, m.k); if (m.act) this.cue(m.k, this.op) }
    cue(k, S) { const n = k * 10 + 1, c = this.E.cue; (c[n] = c[n] || []).push(this.E.sides.indexOf(S)); c[n].sort() }
    stepLink(dt) {
      const k = this.link, E = this.E; if (!k) return; for (const w = Math.floor(E.n / 10); k.sent < w + 2;) { k.sent++; if (k.want) this.cue(k.sent, this.me); this.party.send('win', { r: E.round, k: k.sent, act: k.want ? 1 : 0 }); k.want = false } E.limit = (k.got + 1) * 10;
      if (E.n >= E.limit) { k.wait += dt; if (k.wait > 1 && !this.idleE) this.idle('กำลังรอสัญญาณจาก ' + this.op.name); if (k.wait > 10) this.unlink() } else { k.wait = 0; if (this.idleE) this.idle() }
    }
    // คู่ต่อสู้หลุด: ให้ระบบเล่นแทนจนจบรอบ
    unlink() { if (!this.link) return; this.link = null; this.E.limit = 1e9; this.op.ai = true; this.idle(); this.toast(this.op.name + ' หลุดจากห้อง ระบบเล่นแทนให้') }

    // ---------- ต่อสู้
    battle(seed) {
      this.mode = 'battle'; if (this.toastE) this.toastE.style.top = '900px'; this.sel = this.hov = null; this.handOpen = false; this.st.canvas.parentNode.style.cursor = ''; this.buildTop(); this.hud.innerHTML = ''; const a = this.botL = D.layer(this.hud, 'in-u'), me = this.me; this.E.startBattle(seed); this.coachK = null; this.fell = null;
      // ล่างซ้าย: สกิลแวนการ์ด
      poly(a, [0, 976, 470, 976, 450, 1080, 0, 1080], 'ink', { op: .92 }); FV.Screens.img(a, me.vg.id, 0, 966, 130, 112, 'contain'); if (this.t.act) this.bI = btn(a, 138, 988, 220, 46, this.t.act, { s: 34, sub: 'R', go: () => this.ignite() }); else { this.bI = null; T(a, 'FOUR DOWN', { s: 38, c: 'yellow', x: 140, y: 984 }) } this.why = T(a, this.t.act ? '' : 'ล้มครบ 4 ตัว Mara ออกมาช่วยฟาด', { f: 'BB', s: 20, x: 140, y: 1040 });
      // ล่างกลาง: เลือดรวมของสองทีม
      this.sumP = poly(a, [690, 1034, 1240, 1034, 1230, 1072, 680, 1072], 'ink', { op: .88 }); this.sumS = D.svg(a, 640, 30, '<polygon points="8 0 312 0 304 24 0 24" fill="rgba(255,255,255,.16)"/><polygon points="328 0 636 0 628 24 320 24" fill="rgba(255,255,255,.16)"/><polygon class="a" points="" fill="#12E0FF"/><polygon class="b" points="" fill="#FF5A2A"/>', 744, 1046); this.sumS.style.cssText += ';transform:scale(.68);transform-origin:0 0'; this.sumA = this.sumS.querySelector('.a'); this.sumB = this.sumS.querySelector('.b'); this.cntA = T(a, '', { s: 34, c: '#7CF1FF', cx: 718, y: 1032 }); this.cntB = T(a, '', { s: 34, c: '#FF8A70', cx: 1204, y: 1032 });
      if (this.op.boss) this.bossBar(a); this.handL = D.layer(a); this.dirty.hand = true; this.igSt = null; this.st.sync(); this.sum = null; this.dirty.top = true;
    }
    drawHand() { const s = this.handL; if (!s) return; s.innerHTML = ''; this.handBtn(s, 1748, 1024) }

    ignite() {
      if (this.mode !== 'battle' || this.hold) return; const me = this.me, t = this.t; if (!t.act) return this.err('Tide ไม่มีสกิลสั่งใช้ ล้มศัตรูให้ครบ 4 ในรอบ'); if (this.E.canAct(me)) { if (this.link) { this.link.want = true; Sfx.ui(1) } else this.E.act(me); return } this.err(this.whyNot());
    }
    whyNot() { const me = this.me, t = this.t; return me.vg.c.num !== 6 ? 'ใช้ได้เมื่อไรด์เป็น ' + t.ace : me.ignited ? 'ใช้แล้วรอบนี้' : me.cb < 1 ? 'CB ไม่พอ ได้เพิ่มเมื่อป้อมเสียเลือด' : t.key === 'CI' ? 'รอให้มีเพื่อนล้มก่อน' : t.key === 'EC' ? 'ไม่มีศัตรูให้ล็อก' : 'รอศัตรู' }

    // ---------- เหตุการณ์จากกติกา
    on(t, d) {
      if (this.dead || !this.me) return; const mine = d.S === this.me, st = this.st;
      if (this.onField(t, d)) return; if (t === 'order') { if (mine) this.dirty.bench = true; return } if (t === 'offer') { if (mine) { this.setTool(null); Sfx.holo(); this.redraw() } return } if (t === 'pick') return void (mine && this.picked(d.id)); if (t === 'swing') { st.swing(d); return } if (t === 'cast') { st.cast(d); const g = this.tags.get(d.u.uid); if (g) { g.g.classList.remove('cast'); void g.g.offsetWidth; g.g.classList.add('cast') } return } if (t === 'hit') { if (!d.t) return; st.spark(d.a, d.t, d.v); this.num(d.t, d.v); if (this.st.time - (this.lastTap || 0) > .07) { this.lastTap = this.st.time; Sfx.tap() } return } if (t === 'boost') { st.boost(d.u, d.o); return }
      if (t === 'skill') return void this.say(d.u, d.text); if (t === 'buff') { if (d.v >= 10000) st.glow(d.u, d.crit ? "#FF5A2A" : undefined); return }
      if (t === 'ride') return void this.onRide(d); if (t === 'move') { Sfx.whoosh(); if (st.actor(d.u)) st.dash(st.actor(d.u).pos, st.actor(d.u).flip, 5); return } if (t === 'won') return void this.onWon(d.S); if (t === 'fall') { this.fell = d.S; return } if (t === 'retire') { st.retire(d.u); return } if (t === 'ignite') return void this.cutIn(d.u);
      if (t === 'deploy') { st.sync(); Sfx.place(); st.glow(d.u, d.S.hex); return } if (t === 'combo') return; if (t === 'mara') { st.impact(st.mid(d.v), 'blue', 1.3); this.say(d.u, 'ล้มครบ 4 ปลด ' + d.v.c.name); return }
      if (t === 'sow') { st.sync(); st.sprout(d.u); Sfx.place(); return } if (t === 'lock') { st.seal(d.u); Sfx.lock(); return } if (t === 'unlock') { st.glow(d.u, '#FF6DB4'); return }
      if (t === 'drop') { st.dropItem(d.it); Sfx.drop(); return }
      if (t === 'expire') return void st.offItem(d.it); if (t === 'fetch') { st.glow(d.u, mine ? undefined : d.S.hex); if (mine) Sfx.go(); return }
      if (t === 'take') { st.takeItem(d.it, d.S.hex); if (mine) Sfx.buy(); this.say(d.u, d.it.kind === 'coin' ? `+${FV.LOOT.gold} G` : 'จั่ว 1 ใบ'); if (!mine) this.toast(`${this.th} เก็บ${d.it.kind === 'coin' ? 'ทอง' : 'กล่องการ์ด'}ไปแล้ว`); return }
      if (t === 'roundEnd') return void this.roundEnd(d); if (t === 'draw' || t === 'hand' || t === 'cost' || t === 'heal') { this.dirty.hand = this.dirty.top = this.dirty.ride = this.dirty.left = true; return }
      if (!mine) return; this.redraw();
      if (t === 'buy') { Sfx.buy(); this.fresh = d.u.uid } if (t === 'shop') Sfx.flip(); if (t === 'sell') { Sfx.buy(); this.toast(`ขาย ${d.u.c.name} ได้ ${d.p} G`) } if (t === 'level') this.toast(`LV ${this.me.lv} วางยูนิตบนสนามได้ ${this.me.cap} ตัว`); if (t === 'merge') { Sfx.merge(); this.toast(`${d.u.c.name} รวมเป็น ${d.u.star} ดาว`); st.sync(); if (st.actor(d.u)) st.glow(d.u) }
      if (t === 'place') { st.sync(); Sfx.place(); if (d.first) this.askSkill(d.u) }
    }
    async onRide({ S, u }) {
      const mine = S === this.me; this.st.sync(); this.redraw(); if (!mine) { if (this.op) this.toast(`${this.th} ไรด์เป็น ${u.c.name} เกรด ${u.c.g}`, 2200); return } this.hold++; FV.UI.zoom(null); Sfx.ride(); this.st.ride(S);
      const o = D.layer(this.over), l = D.layer(o, 'in-l'); poly(l, [0, 416, 1920, 326, 1920, 660, 0, 750], 'white'); poly(l, [0, 430, 1920, 340, 1920, 646, 0, 736], S.css); T(o, 'RIDE', { s: 230, x: 300, y: 430, r: 2.7, k: 'slam' }); T(o, 'GRADE ' + u.c.g, { s: 120, c: 'yellow', x: 1220, y: 390, r: 2.7, k: 'slam' }); nameT(o, u.c, 84, { x: 1226, y: 524, r: 2.7 }); const f = document.createElement('div'); f.className = 'flip'; f.style.cssText = 'left:780px;top:270px;width:360px;height:540px'; o.appendChild(f); D.full(f, u.id, 0, 0, .75, u.star); await this.wait(1350); o.remove(); this.hold--; this.redraw(); if (u.c.g === 3) this.toast(this.t.play, 4200);
    }
    async askSkill(u) {
      const p = this.E.placeSkill(this.me, u); if (!p) return; this.hold++; const o = D.layer(this.over, 'in-f'), h = poly(o, [0, 0, 1920, 0, 1920, 1080, 0, 1080], 'ink', { op: .5 }); h.classList.add('hit'); h.style.cursor = 'default'; poly(o, [596, 400, 1370, 400, 1350, 670, 576, 670], 'navy'); card(o, u.id, 630, 424, .68, u.star, 0); T(o, `ใช้สกิล ${u.c.name}?`, { f: 'TH', s: 32, c: 'yellow', x: 826, y: 420 }); T(o, `${p.cost}: ${p.text}`, { f: 'BB', s: 24, lh: 36, x: 826, y: 476, w: 500 });
      const end = y => { if (y) { p.run(); Sfx.merge(); this.toast(p.text) } u.asked = true; o.remove(); this.hold--; this.redraw() }; btn(o, 822, 592, 200, 54, 'USE', { on: 1, s: 40, sub: p.cost, go: () => end(1) }); btn(o, 1044, 592, 140, 54, 'SKIP', { s: 36, go: () => end(0) });
    }
    async cutIn(u) { this.hold++; this.dirty.hand = this.dirty.top = true; Sfx.ride(); const o = D.layer(this.over), a = D.layer(o, 'in-l'), b = D.layer(o, 'in-r'); poly(a, [0, 420, 1920, 330, 1920, 640, 0, 730], 'white'); poly(a, [0, 434, 1920, 344, 1920, 626, 0, 716], u.S.css); half(a, 1920, 120, 18, 7, 0, 560, 'ink', .35); FV.Screens.img(b, u.id, 150, 260, 560, 450, 'contain'); const t = FV.TEAM[u.S.team]; T(o, t.act, { s: 210, x: 780, y: 380, r: 2.7, k: 'slam' }); T(o, `${u.c.name} ${t.cut}`, { f: 'TH', s: 34, c: 'yellow', x: 790, y: 612, r: 2.7 }); await this.wait(1050); o.remove(); this.hold-- }
    async roundEnd(d) { const tk = this.tk;
      this.mode = 'move'; this.endDrag(null); this.sel = null; this.coachL.innerHTML = ''; this.st.clearLoot(); this.got = this.me.loot.coin * FV.LOOT.gold; this.hold++; if (!d.S) await this.banner('DRAW', 'เสมอ ไม่มีป้อมไหนเสียเลือด', 'royal', 900); if (this.dead || this.tk !== tk) return; this.hold--;
      if (!this.party) return this.prep(); this.mode = 'wait'; this.hud.innerHTML = ''; this.plateL.innerHTML = ''; this.idle(this.me.life > 0 ? 'จบรอบแล้ว รอคู่อื่นสู้ให้เสร็จ' : 'ป้อมแตกแล้ว'); this.link = null; if (this.me.safeG) this.got += this.me.safeG; const b = this.op.ai && !this.ghost && !this.op.boss ? { ...FV.dump(this.op), ai: true } : null; this.party.result(Math.max(0, this.me.life), FV.dump(this.me), this.foeId, b);
    }

    // ยูนิตฝั่งหนึ่งหมดสนาม แวนการ์ดฝั่งที่เหลือบุกป้อม
    async onWon(S) { this.coachL.innerHTML = ''; this.coachK = null; this.st.clearLoot(); if (!S || this.op.boss) return; Sfx.warn(); this.toast(S === this.me ? `ล้มหมดแล้ว! ${S.vg.c.name} บุกป้อม ${this.op.name}` : `ยูนิตเราหมดสนาม ${S.vg.c.name} กำลังบุกป้อมเรา`, 2600) }
    // ---------- ภาพฉากแวนการ์ดบุกป้อม
    async stage(n, x) {
      if (this.dead) return new Promise(() => { }); const st = this.st;
      if (n === 'bossWin') { this.toast(this.th + 'พังแล้ว'); await this.wait(1700); Sfx.win(); return this.banner('BOSS DOWN', 'เลือกของพิเศษ 1 ชิ้นตอนเริ่มรอบหน้า', 'royal', 1500) } if (n === 'bossLose') { Sfx.lose(); this.dirty.top = true; st.shake = .5; return this.banner('FORT -1', this.th + 'ทะลวงแนวรับได้', 'cinder', 1500) } if (n === 'mate') return this.mateScene(x); if (n === 'mid') return this.mateScene(null); if (n === 'windup') { this.cx = x; this.idx = 0; await this.wait(500); this.plates(x); Sfx.whoosh(); await st.windup(x) }
      else if (n === 'guarded') { Sfx.guard(); this.dirty.hand = true; const o = D.layer(this.over), r = x.E === this.me ? 180 : 1340; poly(o, [r - 30, 676, r + 380, 662, r + 366, 728, r - 44, 742], 'cyan'); T(o, `GUARD +${x.shield}`, { s: 60, c: 'ink', x: r, y: 664, r: 2, k: 'slam' }); x.guards.forEach((id, i) => card(o, id, r + i * 90, 420, .56, 1, 0, { k: 'slam' })); await this.wait(720); o.remove() }
      else if (n === 'drive') { await this.reveal(x.S, x.c, 'drive', x.i, x.n); await this.finish(x); this.dirty.hand = true }
      else if (n === 'clash') { this.plTick(); await st.clash(x); this.idx = 0; if (this.dead) return; const o = D.layer(this.over), r = x.E === this.me ? 220 : 1300; poly(o, [r - 30, 612, r + 390, 598, r + 372, 686, r - 48, 700], x.hit ? 'cinder' : 'cyan'); T(o, x.hit ? 'FORT -1' : 'BLOCKED', { s: 84, c: x.hit ? 'white' : 'ink', x: r, y: 600, r: 2, k: 'slam' }); await this.wait(650); o.remove() }
      else if (n === 'damage') { await this.reveal(x.S, x.c, 'damage', x.i, x.n); this.dirty.top = true; await this.finish(x) }
      else if (n === 'back') { this.cx = null; this.plateL.innerHTML = ''; this.dirty.top = true; await st.back(x) }
      else if (n === 'over') { this.hold++; this.mode = 'over'; this.dirty.top = true; const w = x.win === this.me; await this.wait(500); if (this.dead) return; w ? Sfx.win() : Sfx.lose(); const E = this.E; FV.UI.wipe(() => { this.dispose(); this.exit('result', E, w) }) }
    }
    // คู่หูตัดสินใจออกมานำ: คุยสั้น ๆ แล้วเปิดตัว
    async mateScene(x) {
      this.hold++; await this.wait(400); if (this.dead) return new Promise(() => { }); FV.UI.zoom(null); const o = D.layer(this.over), h = poly(o, [0, 0, 1920, 0, 1920, 1080, 0, 1080], 'ink', { op: .72 }); h.classList.add('hit'); const om = this.o.mate; let last = null;
      for (const [w, f, t] of x ? om[x.why] : this.o.mid) {
        const g = D.layer(o), left = w !== 'hero', a = D.layer(g, last === w ? '' : left ? 'in-l' : 'in-r'); last = w; poly(a, left ? [0, 300, 1920, 170, 1920, 700, 0, 830] : [0, 170, 1920, 300, 1920, 830, 0, 700], w === 'voss' ? 'eclipse' : left ? 'tide' : 'royal'); half(a, 1920, 200, 22, 9, 0, left ? 600 : 520, 'ink', .3);
        const p = FV.Screens.img(a, w + '-' + f, left ? 90 : 1080, 60, 800, 980, 'contain'); p.style.objectPosition = '50% 0'; if (!left) p.style.transform = 'scaleX(-1)'; p.style.clipPath = left ? 'polygon(0 0,100% 0,100% 74%,0 79%)' : 'polygon(0 0,100% 0,100% 74%,0 69%)';
        const X = left ? 800 : 130; poly(g, [X + 20, 410, X + 900, 410, X + 876, 610, X - 4, 610], 'white'); poly(g, [X + 14, 358, X + 214, 358, X + 204, 422, X + 4, 422], 'ink'); T(g, w.toUpperCase(), { s: 52, c: 'yellow', x: X + 40, y: 359 }); T(g, t.replace(/แวนการ์ด/g, 'แวน\u2060การ์ด'), { f: 'TH', s: 32, lh: 50, c: 'ink', x: X + 48, y: 446, w: 780 }).style.textWrap = 'balance'; D.svg(g, 60, 44, '<path d="M6 6H54L30 40Z" fill="#E23B22"/>', X + 800, 556); Sfx.ui(1);
        await new Promise(r => { const go = () => { this.keys = null; r() }; h.onclick = go; g.onclick = go; g.classList.add('hit'); this.keys = e => { if (e.code === 'Space' || e.code === 'Enter') go() } }); if (this.dead) return new Promise(() => { }); g.remove();
      }
      if (!x) { o.remove(); this.hold--; this.redraw(); return }
      h.remove(); Sfx.ride(); const a = D.layer(o, 'in-l'), b = D.layer(o, 'in-r'); poly(a, [0, 420, 1920, 330, 1920, 640, 0, 730], 'white'); poly(a, [0, 434, 1920, 344, 1920, 626, 0, 716], 'tide'); half(a, 1920, 120, 18, 7, 0, 560, 'ink', .35); FV.Screens.img(b, x.u.id, 150, 260, 560, 450, 'contain'); T(o, om.en + ' LEADS', { s: 200, x: 780, y: 384, r: 2.7, k: 'slam' }); T(o, `${x.u.c.name} ออกนำทีม เพื่อนใกล้ตัว +${FV.CFG.mateUp}`, { f: 'TH', s: 34, c: 'yellow', x: 790, y: 612, r: 2.7 }); await this.wait(1500); o.remove(); this.hold--; this.redraw();
    }
    plates(x) {
      const s = this.plateL; s.innerHTML = ''; const mk = (u, atk) => { const t = u.S, g = document.createElement('div'); g.className = 'tag'; s.appendChild(g); D.svg(g, 210, 70, D.pg([14, 4, 208, 0, 196, 60, 0, 64], atk ? t.css : 'white'), -105, -34); const e = T(g, '', { s: 60, c: atk ? 'white' : 'ink', cx: 0, y: -38 }); const q = atk ? 'พลังบุกป้อม' : 'โล่ป้อม'; D.svg(g, 140, 32, D.pg([8, 0, 140, 0, 132, 30, 0, 30], 'ink'), -70, 30); T(g, q, { f: 'TH', s: 20, cx: 0, y: 30 }); return { g, e, u } };
      this.pA = mk(x.A, 1); this.pT = mk(x.T, 0); this.plTick();
    }
    plTick() { const x = this.cx; if (!x || !this.pA || !this.pA.g.isConnected) return; const st = this.st; for (const [p, v] of [[this.pA, x.atk()], [this.pT, x.def()]]) { const a = st.actor(p.u) || { off: { x: 0 }, lift: 0, pos: V((st.vs(p.u.S) ? 1 : -1) * (FV.GEO.LEN / 2 * FV.GEO.CW + 2.6), .12, 0) }; const q = st.project(V(a.pos.x + a.off.x, a.pos.y + a.lift + (p.u === p.u.S.vg ? 3.7 : 3.2), a.pos.z)); let px = q.x; if (p === this.pA) this.ax = px; else if (Math.abs(px - this.ax) < 230) px = this.ax + (px >= this.ax ? 230 : -230); p.g.style.transform = `translate(${Math.max(150, Math.min(1770, px))}px,${Math.max(130, q.y)}px)`; const t = fmt(v); if (p.e.textContent !== t) p.e.textContent = t } }

    // ---------- เปิดการ์ด Drive / Damage
    async reveal(S, c, kind, i, n) {
      if (this.rev === c) return; this.rev = c; this.hold++; const mine = S === this.me, o = this.revL = D.layer(this.over), x0 = mine ? 130 : 1560, title = kind === 'drive' ? 'DRIVE' : 'DAMAGE'; if (i === undefined) i = this.idx; this.idx = i + 1;
      const p = D.layer(o, mine ? 'in-l' : 'in-r'); poly(p, [x0 - 30, 300, x0 + 266, 300, x0 + 242, 690, x0 - 54, 690], 'ink', { op: .94 }); poly(p, [x0 - 26, 300, x0 + 266, 300, x0 + 262, 356, x0 - 30, 356], kind === 'drive' ? 'yellow' : 'cinder'); T(p, title, { s: 46, c: kind === 'drive' ? 'ink' : 'white', x: x0, y: 299 }); if (n > 1) T(p, `${i + 1}/${n}`, { s: 40, c: kind === 'drive' ? 'ink' : 'white', x: x0 + 190, y: 303 });
      const f = document.createElement('div'); f.className = 'flip'; f.style.cssText = `left:${x0 + 4}px;top:378px;width:204px;height:285px`; p.appendChild(f); card(f, c.id, 0, 0, .86, 1); Sfx.flip(); if (kind === 'damage') this.st.shake = .3; await this.wait(c.trig ? 520 : mine ? 700 : 480); if (c.trig) await this.trigShow(S, c, kind, i, n);
    }
    async trigShow(S, c, kind, i, n) {
      const o = this.revL, fort = kind === 'damage', col = { CRITICAL: 'yellow', HEAL: '#41E08A', DRAW: '#FF7A4A', FRONT: 'cyan' }[c.trig]; o.innerHTML = ''; Sfx.trig(); poly(o, [0, 0, 1920, 0, 1920, 1080, 0, 1080], 'ink', { op: .72 }); const l = D.layer(o, 'in-l'), r = D.layer(o, 'in-r'); poly(l, [0, 420, 1920, 330, 1920, 690, 0, 780], 'white'); poly(l, [0, 436, 1920, 346, 1920, 674, 0, 764], col); half(l, 1920, 130, 18, 7, 0, 600, 'ink', .22);
      this.bk = D.layer(o); back(this.bk, 330, 420, .9, 8); card(o, c.id, 460, 300, 1.5, 1, 3, { k: 'slam' }); T(o, (fort ? 'DAMAGE' : 'DRIVE') + (n > 1 ? ` ${i + 1}/${n}` : ''), { s: 56, x: 930, y: 296, r: 2.7 }); if (S !== this.me) T(o, 'ทริกเกอร์คู่แข่ง', { f: 'TH', s: 28, x: 1300, y: 292, r: 2.7 });
      T(r, c.trig, { s: 170, c: 'ink', x: 926, y: 384, r: 2.7 }); poly(r, [936, 598, 1216, 585, 1200, 676, 920, 689], 'ink'); T(r, fort ? 'FORT' : c.trig === 'CRITICAL' ? '+20000' : '+10000', { s: 76, x: 956, y: 592, r: 2.7 }); poly(r, [1240, 584, 1500, 572, 1484, 663, 1224, 675], 'white'); T(r, fort && (c.trig === 'CRITICAL' || c.trig === 'FRONT') ? '+2 G' : { CRITICAL: 'CRIT', HEAL: 'HEAL 1', DRAW: 'DRAW 1', FRONT: 'FRONT' }[c.trig], { s: 76, c: 'ink', x: 1258, y: 579, r: 2.7 }); await this.wait(620);
    }
    async finish(x) { if (x.trig && x.S !== this.me) await this.wait(500); else if (x.trig === 'FRONT') await this.wait(400); if (x.heal) this.toast(`ป้อม${x.S === this.me ? 'เรา' : ' ' + this.th}ฟื้นเลือด 1`); if (this.revL) this.revL.remove(); this.revL = null; this.rev = null; this.hold--; await this.wait(80) }
    countdown(o, time, end) { const L = D.layer(o); poly(L, [0, 0, 1920, 0, 1920, 12, 0, 12], 'rgba(255,255,255,.25)'); const b = document.createElement('div'); b.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:12px;background:var(--yellow);transform-origin:0 0'; L.appendChild(b); poly(L, [884, 0, 1036, 0, 1018, 74, 902, 74], 'yellow'); const t = T(L, '', { s: 68, c: 'ink', cx: 960, y: -5 }); let left = time, sec = 0; this.timer = dt => { left -= dt; if (left < 5 && Math.ceil(left) !== sec) { sec = Math.ceil(left); Sfx.beep() } if (left <= 0) { this.timer = null; end(); return } b.style.transform = `scaleX(${left / time})`; t.textContent = Math.ceil(left) } }

    // ---------- Guard
    async guard(S, x) {
      if (this.dead) return new Promise(() => { }); const E = this.E; if (S.ai) { await this.wait(160); return E.aiGuard(S, x) } if (S !== this.me) { this.idle(`รอ ${S.name} เลือก Guard`); const g = await this.party.guardOf(E.round, this.foeId); this.idle(); return g }
      const a = x.need(), w = E.ward(S); if (!S.hand.length) { this.party && this.party.send('guard', { r: E.round, ids: [] }); return [] }
      this.hold++; Sfx.guard(); const X = x, cr = 1, lethal = S.life <= 1, best = E.bestGuard(S, a, x), pick = new Set(), used = []; if (best && !this.o.tut && (lethal || S.life <= E.lifeAt(.4) || best.length === 1)) for (const id of best) { const i = S.hand.findIndex((h, k) => h === id && !used.includes(k)); used.push(i); pick.add(i) }
      const base = FV.guardTime(S), time = this.party ? base : this.firstGuard || !FV.opt.guard ? 0 : FV.opt.guard === 6 ? Math.round(base * .6) : base, first = this.firstGuard; this.firstGuard = false; const o = D.layer(this.over), f = D.layer(o, 'in-f'), e = D.layer(o, 'in-r'), g = D.layer(o, 'in-l'), h = D.layer(o, 'in-u');
      const bg = poly(f, [0, 0, 1920, 0, 1920, 1080, 0, 1080], 'ink', { op: .8 }); bg.classList.add('hit'); bg.style.cursor = 'default'; poly(e, [0, 96, 1920, 44, 1920, 318, 0, 370], 'white'); FV.Screens.clipImg(e, 'eyes', 0, 52, 1920, 312, '0 17%,100% 0,100% 83%,0 100%'); D.foot(f);
      poly(g, [0, 334, 474, 320, 448, 462, 0, 476], 'yellow'); T(g, 'GUARD?', { s: 140, c: 'ink', x: 64, y: 315, r: 1.6 }); T(o, `ป้อมเหลือ ${S.life}/${E.life}`, { f: 'TH', s: 28, x: 66, y: 490 }); const tip = lethal ? 'ถ้าโดนครั้งนี้ป้อมแตก' : 'โดนแล้วป้อมเสียเลือด 1'; T(o, tip, { f: 'BB', s: 22, c: lethal ? 'yellow' : 'white', x: 66, y: 532 });
      const P = T(e, fmt(a), { s: 124, c: 'yellow', x: 560, y: 366 }), px = 584 + P.offsetWidth; nameT(e, x.A.c, 44, { x: px, y: 388 }); T(e, `พลังบุกป้อม เปิด Drive อีก ${x.drives} ใบ` + (w ? ` ป้อมช่วยลดแล้ว ${w}` : ''), { f: 'BB', s: 22, x: px, y: 448 });
      const R = D.layer(o), H = D.layer(h); if (this.toastE) this.toastE.remove(); T(o, 'ตัวเลขเหนือการ์ดคือค่าโล่' + (first ? '  ครั้งแรกไม่จับเวลา' : ''), { f: 'BB', s: 22, x: 700, y: 1024 });
      const n = S.hand.length, k = .8, step = Math.min(204, 1590 / Math.max(1, n - 1)), X0 = 960 - (step * (n - 1) + 236 * k) / 2; return new Promise(res => {
        let done = false; const end = ok => { if (done) return; done = true; this.timer = null; this.keys = null; FV.UI.zoom(null); o.remove(); this.hold--; const ids = ok ? [...pick].map(i => S.hand[i]) : []; if (this.party) this.party.send('guard', { r: E.round, ids }); res(ids) };
        const draw = () => {
          H.innerHTML = ''; R.innerHTML = ''; let s = 0; for (const i of pick) s += E.shieldOf(S, S.hand[i], x); const ok = s >= a, W = 1290, q = Math.min(1, s / a) * W, sure = s >= a + 10000 * x.drives; poly(R, [568, 500, 568 + W, 500, 562 + W, 518, 562, 518], 'white', { op: .2 }); if (q) poly(R, [568, 500, 568 + q, 500, 562 + q, 518, 562, 518], ok ? 'cyan' : 'white'); T(R, `โล่ ${s} จาก ${fmt(a)}`, { f: 'TH', s: 28, x: 562, y: 528 }); T(R, ok ? sure ? 'กันได้แน่' : 'กันได้ถ้าไม่ออกทริกเกอร์' : 'ยังไม่พอ', { f: 'TH', s: 28, c: ok ? 'cyan' : 'white', x: 1358, y: 528, w: 500, a: 'right' });
          S.hand.forEach((id, i) => { const on = pick.has(i), y = on ? 654 : 686, w = document.createElement('div'); w.className = 'guardc hit'; w.style.cssText = `left:${X0 + i * step}px;top:${y}px;width:${236 * k}px;height:${330 * k}px`; w.dataset.card = id; H.appendChild(w); if (on) D.svg(w, 204, 282, D.pg([0, 0, 176, 0, 204, 28, 204, 282, 0, 282], 'yellow'), -8, -8); card(w, id, 0, 0, k, 1, 0); const lw = Math.min(110, step - 8), fs = Math.min(36, lw * .38); D.svg(w, 120, 36, D.pg([6, 0, lw, 0, lw - 6, 34, 0, 34], on ? 'yellow' : 'white'), 0, -44); T(w, fmt(E.shieldOf(S, id, X)), { s: fs, c: 'ink', cx: lw / 2, y: -27 - fs * .6 }); w.onclick = () => { on ? pick.delete(i) : pick.add(i); Sfx.ui(!on); draw() } }); if (this.gb) this.gb.dis(!pick.size);
        };
        this.gb = btn(h, 1540, 1010, 306, 58, 'GUARD', { on: 1, s: 42, key: 'Space', go: () => end(1) }); const auto = () => { const b = E.bestGuard(S, a, x) || E.bestGuard(S, 1, x); pick.clear(); if (!b) return Sfx.bad(); for (const id of b) pick.add(S.hand.findIndex((h, k) => h === id && !pick.has(k))); Sfx.ui(1); draw() }; btn(h, 1290, 1012, 220, 54, 'AUTO', { s: 34, sub: 'เลือกให้', key: 'A', go: auto }); btn(h, 64, 1012, 230, 54, 'NO GUARD', { s: 34, key: 'N', go: () => end(0) }); draw();
        this.keys = q => { if (q.code === 'Space' || q.code === 'Enter') end(1); else if (q.code === 'KeyN' || q.code === 'Escape') { end(0); return true } else if (q.code === 'KeyA') auto(); else if (/^Digit[1-9]$/.test(q.code)) { const i = +q.code[5] - 1; if (i < n) { pick.has(i) ? pick.delete(i) : pick.add(i); Sfx.ui(1); draw() } } }; if (time) this.countdown(o, time, () => end(1));
      });
    }

    // ---------- ข้อความ
    say(u, text) { if (!text || !this.st.actor(u)) return; const n = this.says.filter(s => s.u === u).length, e = document.createElement('div'); e.className = 'say TH'; e.style.cssText = `font-size:22px;padding:3px 18px;background:var(--${u.S.css});clip-path:polygon(10px 0,100% 0,calc(100% - 10px) 100%,0 100%)`; e.textContent = text; this.sayL.appendChild(e); const q = { u, e, n, t: 1.5 }; this.says.push(q) }
    err(t) { Sfx.bad(); this.toast(t) }
    toast(t, ms = 1900) { if (this.toastE) this.toastE.remove(); const e = this.toastE = document.createElement('div'); e.className = 'toast TH'; e.style.cssText = `position:absolute;left:0;right:0;margin:0 auto;width:max-content;top:${this.mode === 'prep' ? 736 : 900}px;padding:7px 34px;font-size:24px;background:#fff;color:var(--ink);clip-path:polygon(20px 0,100% 0,calc(100% - 20px) 100%,0 100%);animation-duration:${ms}ms`; e.textContent = t; this.toastL.appendChild(e); e.onanimationend = () => e.remove() }
    async banner(a, b, col, ms) { const o = D.layer(this.over); strip(o, a, b, col === 'royal' ? 'yellow' : col); await this.wait(ms); o.remove() }
    pause() { if (this.paused || this.dead) return; FV.Screens.settings(this); this.paused = true }

    // ---------- ป้ายเหนือหัวยูนิต: บทบาท เลือด มานา ดาว
    isBase(u) { return !!u.vg && !u.S.live.includes(u) }
    tagOf(u) {
      let t = this.tags.get(u.uid); if (t) return t; const g = document.createElement('div'), v = this.isBase(u), mine = u.S === this.me; g.className = 'tag'; this.tagL.appendChild(g); t = { g, v }; this.tags.set(u.uid, t);
      if (v) { D.svg(g, 116, 34, D.pg([10, 0, 112, 0, 102, 30, 0, 30], 'ink') + D.pg([10, 0, 18, 0, 8, 30, 0, 30], mine ? '#12E0FF' : '#FF4B3A'), -56, -34); t.n = T(g, '', { s: 28, cx: 2, y: -36 }); return t }
      const big = !u.token, w = big ? 78 : 52; t.w = w; D.svg(g, 130, 50, `<g class="st"></g><g class="od"></g><rect x="${big ? 20 : 33}" y="20" width="${w + 6}" height="${big ? 19 : 12}" rx="3" fill="#0C0D11"/><rect class="hp" x="${big ? 23 : 36}" y="23" height="7" fill="${mine ? '#3BE27A' : '#FF4B3A'}"/><rect class="sh" y="23" height="7" fill="#fff"/>${big ? `<path class="tk" stroke="#0C0D11" stroke-width="1.5" fill="none"/><rect class="mp" x="23" y="32" height="4" fill="#4FA8FF"/>${D.role(u.role, 0, 16, 26)}` : ''}<g class="lk" style="display:none"><polygon points="28 -4 108 -4 102 16 22 16" fill="#FF2E93"/><text class="L lt" x="36" y="12" font-size="20" fill="#fff"></text></g>`, -62, -42);
      for (const k of ['st', 'od', 'hp', 'sh', 'tk', 'mp', 'lk', 'lt']) t[k] = g.querySelector('.' + k); t.x = big ? 23 : 36; if (u.mate) { D.svg(g, 90, 24, D.pg([6, 0, 90, 0, 84, 22, 0, 22], 'ink'), -46, -64); t.m = T(g, '', { f: 'TH', s: 15, c: 'yellow', cx: 0, y: -63 }) } return t;
    }
    drawTags() {
      const live = new Set(), st = this.st, B = this.mode === 'battle' || this.mode === 'over', E = this.E, L = [], set = (e, k, v) => { if (e['_' + k] !== v) { e['_' + k] = v; e.setAttribute(k, v) } }; for (const a of st.actors.values()) {
        if (a.tall) continue; const u = a.u; let t = this.tags.get(u.uid); if (t && t.v !== this.isBase(u)) { t.g.remove(); this.tags.delete(u.uid) } t = this.tagOf(u); live.add(u.uid); a.sel = this.sel === u || this.hov === u; const show = a.alpha > .5 && !a.dying && !a.held && st.view !== 'intro' && this.mode !== 'move' && E.phase !== 'siege'; if (t.show !== show) { t.show = show; t.g.style.display = show ? '' : 'none' } if (!show) continue;
        const p = st.head(a); t.px = p.x; t.py = Math.max(112, p.y); L.push(t); if (t.v) { const pw = fmt(E.power(u)); if (t.pw !== pw) { t.pw = pw; t.n.textContent = pw } continue }
        const mx = Math.max(1, E.max(u)), hp = B ? E.hp(u) : mx, sh = B && u.shT > E.clock ? u.sh : 0, all = Math.max(mx, hp + sh), w = t.w * hp / all, s = t.w * sh / all; set(t.hp, 'width', w.toFixed(1)); set(t.sh, 'x', (t.x + w).toFixed(1)); set(t.sh, 'width', s.toFixed(1));
        if (t.mp) { const R = FV.ROLE[u.role]; set(t.mp, 'width', (t.w * (B ? Math.min(1, u.mp / R.mp) : 0)).toFixed(1)); let d = ''; for (let k = 5000; k < all; k += 5000) d += `M${(t.x + t.w * k / all).toFixed(1)} 23v7`; set(t.tk, 'd', d) }
        if (t.star !== u.star) { t.star = u.star; let q = ''; if (u.star > 1) for (let i = 0; i < u.star; i++) q += D.star(62 + (i - (u.star - 1) / 2) * 18, 10, 9, u.star > 2 ? '#FFE92E' : '#fff'); t.st.innerHTML = q ? `<g stroke="#0C0D11" stroke-width="3" paint-order="stroke">${q}</g>` : '' }
        const od = u.S === this.me && !u.token && !u.mate ? E.ordOf(u) : 'roam'; if (t.o !== od) { t.o = od; t.od.innerHTML = od === 'roam' ? '' : D.ord(od, 108, 18, 20, 0, 1) }
        const ls = B && u.lock ? 'LOCK ' + Math.max(1, Math.ceil(u.lock - E.clock)) : ''; if (t.ls !== ls) { t.ls = ls; t.lk.style.display = ls ? '' : 'none'; t.lt.textContent = ls } if (t.m) { const q = u.lead ? this.o.mate.en : 'หลบอยู่'; if (t.m.textContent !== q) t.m.textContent = q }
      }
      // ป้ายที่ชนกันขยับขึ้นทีละชั้น เรียงจากตัวหน้าไปหลัง
      L.sort((a, b) => b.py - a.py); L.forEach((t, i) => { let y = t.py; for (let n = 0; n < 6; n++) { const o = L.slice(0, i).find(q => Math.abs(q.px - t.px) < 92 && Math.abs(q.fy - y) < 23); if (!o) break; y = o.fy - 23 } t.fy = Math.max(y, t.py - 96); const d = t.fy - t.py; t.oy = t.oy === undefined ? d : t.oy + (d - t.oy) * .2; t.g.style.transform = `translate(${t.px.toFixed(1)}px,${(t.py + t.oy).toFixed(1)}px)`; const z = Math.round(t.py); if (t.z !== z) { t.z = z; t.g.style.zIndex = z } });
      for (const [k, t] of this.tags) if (!live.has(k)) { t.g.remove(); this.tags.delete(k) }
    }
    // ตัวเลขดาเมจลอย
    num(u, v) { const a = this.st.actor(u); if (!a || this.numN > 26) return; this.numN = (this.numN || 0) + 1; const q = this.st.project(V(a.pos.x + (Math.random() - .5) * .5, 1.35 + a.gy, a.pos.z)), e = document.createElement('div'); e.className = 'dmg L'; e.style.cssText = `left:${q.x.toFixed(0)}px;top:${q.y.toFixed(0)}px;font-size:${v >= 4000 ? 36 : 28}px;color:${u.S === this.me ? '#FF8A70' : '#fff'}`; e.textContent = v; this.sayL.appendChild(e); e.onanimationend = () => { this.numN--; e.remove() } }

    // ---------- ลากวางในช่วงเตรียมทีม
    unitAt(p, el) {
      const b = el && el.closest && el.closest('[data-uid]'); if (b) return this.me.bench.find(x => x && x.uid === +b.dataset.uid) || null; if (el && el.closest && el.closest('.hit,button')) return null; const q = this.st.pickUnit(p.x / 1920, p.y / 1080); return q && q.S === this.me ? q : null;
    }
    down(p, el, touch) {
      if (this.mode !== 'prep' || this.hold || this.picking) return; if (this.rot) { if (el && el.closest && this.rotL.contains(el)) return; const ui = el && el.closest && el.closest('.hit,button'); if (!ui && this.pickB(p, el) !== this.rot.b) this.pickR(null) } if (this.grabF(p, el, touch)) return; if (this.bOn && (this.downB(p, el, touch) || KIND[this.tool])) return; let u = this.unitAt(p, el); if (u && u.mate) { this.toast(u.lead ? 'Mira ยืนนำอยู่แล้ว ไม่กินช่องในทีม' : 'Mira ยังไม่กล้าออกไป'); return } if (u === this.me.vg) u = null;
      if (this.sel && this.sel !== u) { const s = this.sel, w = this.where(p); if (w && !(w.sell && el.closest('.hit,button'))) { this.sel = null; this.settle(s, w, null); this.dirty.bench = true; return } if (!u) { this.sel = null; this.dirty.bench = true } }
      if (u) this.drag = { u, x: p.x, y: p.y, px: p.x, py: p.y, on: false, far: touch ? 12 : 5 }; else if (this.tool !== 'fix' && this.tool !== 'scrap') this.grabB(p, el, touch);
    }
    where(p) {
      if (p.y >= BAR) return { sell: true }; if (p.y > SEAT) { if (this.bOn) return null; const i = Math.floor((p.x - BX) / BW); if (i >= 0 && i < 7) return { bench: i }; const f = this.me.bench.indexOf(null); return f < 0 ? null : { bench: f } }
      const c = this.st.pick(p.x / 1920, p.y / 1080); if (c && c.side === 0 && c.slot !== undefined) return { slot: c.slot }; const u = this.st.pickUnit(p.x / 1920, p.y / 1080); return u === this.me.vg ? { vg: true } : null;
    }
    // จุดเท้าบนจอของช่องหรือที่นั่งสำรอง
    spot(w) { if (w.bench !== undefined) return { x: seat(w.bench) + 62, y: 890 }; if (w.vg) return this.st.project(this.st.actor(this.me.vg).pos); return this.st.project(this.st.foot(0, w.slot)) }
    home(u) { const i = this.me.field.indexOf(u); return i >= 0 ? { slot: i } : { bench: this.me.bench.indexOf(u) } }
    benchEl(u) { return this.bench && this.bench.querySelector(`[data-uid="${u.uid}"]`) }
    dim(u, on) { const a = this.st.actor(u), b = this.benchEl(u); if (a) a.alpha = on ? 0 : 1; if (b) b.classList.toggle('ghostw', on) }
    // ยกตัวขึ้น: ตัวจริงซ่อน ภาพลอยตามนิ้วแทน จุดที่จับอยู่เท่าเดิม
    liftUp(d) {
      this.pickR(null);
      if (this.bOn) this.openBuild(false, null, true); d.on = true; this.sel = this.hov = null; this.hintL.innerHTML = ''; if (this.toastE) this.toastE.remove(); FV.UI.zoom(null); d.home = this.home(d.u); const f = this.spot(d.home); d.ox = Math.max(-50, Math.min(50, f.x - d.x)); d.oy = Math.max(0, Math.min(96, f.y - d.y)); d.gx = f.x; d.gy = f.y; d.r = 0; d.k = 1; const g = d.g = document.createElement('div'); g.className = 'lift'; this.over.appendChild(g); FV.Screens.img(g, d.u.id, -96, -146, 192, 154, 'contain'); this.dim(d.u, true); Sfx.tick();
      const s = this.sellL; s.innerHTML = ''; const z = D.layer(s, 'in-s'); d.z = poly(z, [0, BAR, 1920, BAR, 1920, 1080, 0, 1080], 'ink').querySelector('polygon'); T(z, 'SELL', { s: 96, x: 742, y: BAR + 26 }); T(z, `+${this.E.price(d.u)} G`, { s: 64, c: 'yellow', x: 916, y: BAR + 24 }); T(z, 'ปล่อยตรงนี้เพื่อขาย', { f: 'TH', s: 24, x: 918, y: BAR + 96 }); d.b = D.layer(s); this.stepDrag(0);
    }
    move(p, el, mouse) {
      const d = this.drag, m = this.bd; this.lp = p; this.le = el; if (m && m.fl) return this.dragF(p); if (m && m.mv) { m.px = p.x; m.py = p.y; if (!m.on && this.mode === 'prep' && Math.hypot(p.x - m.x, p.y - m.y) > m.far) this.liftB(m); return } if (this.mode === 'prep' && !this.hold && this.bOn && !(d && d.on)) { this.moveB(p); if (this.tool || this.bd) return } if (d) { d.px = p.x; d.py = p.y; if (!d.on && this.mode === 'prep' && Math.hypot(p.x - d.x, p.y - d.y) > d.far) this.liftUp(d); return }
      const fl = mouse && this.hitF(p, el), u = mouse && !fl && this.mode === 'prep' && !this.hold ? this.unitAt(p, el) : null, h = u && u !== this.me.vg && !u.mate ? u : null; const b = mouse && !u && !fl ? this.pickB(p, el) : null; if (h !== this.hov || b !== this.hob) { if (b !== this.hob && this.mode === 'prep') this.feet(b, [.4, '#38E8FF']); this.hov = h; this.hob = b; this.st.canvas.parentNode.style.cursor = h || b ? 'grab' : '' } if (mouse && fl !== this.hfl) { this.hfl = fl; this.st.canvas.parentNode.style.cursor = fl || h || b ? 'grab' : '' } if (mouse && this.pt0 && Math.hypot(p.x - this.pt0.x, p.y - this.pt0.y) > 70) this.peekT(null)
    }
    leaveHover() { this.hov = null; if (this.hob) { this.hob = null; this.st.hiCells() } this.lp = null; this.hintL.innerHTML = '' }
    // ทุกเฟรมตอนลาก: ภาพไล่ตามนิ้วแบบนุ่ม แล้วคิดช่องเป้าหมายครั้งเดียวต่อเฟรม
    stepDrag(dt) {
      const d = this.drag; if (!d || !d.on) return; const tx = d.px + d.ox, ty = d.py + d.oy, k = 1 - Math.exp(-dt * 30), vx = tx - d.gx; d.gx += vx * k; d.gy += (ty - d.gy) * k; d.r += (Math.max(-14, Math.min(14, vx * .22)) - d.r) * (1 - Math.exp(-dt * 14)); d.k += (1.12 - d.k) * (1 - Math.exp(-dt * 18)); d.g.style.transform = `translate3d(${d.gx.toFixed(1)}px,${(d.gy - 14).toFixed(1)}px,0) rotate(${d.r.toFixed(2)}deg) scale(${d.k.toFixed(3)})`;
      const w = d.py >= BAR ? { sell: true } : this.where({ x: tx, y: Math.min(ty, d.py > SEAT ? BAR - 2 : SEAT - 1) }), key = w ? Object.entries(w)[0].join() : ''; if (key === d.key) return; d.key = key; d.w = w; const { me, E, st } = this, u = d.u, ok = E.canPlace(me, u, w), can = u.c.g <= me.vg.c.g, full = !me.field.includes(u) && me.rears.length >= me.cap, best = { T: [7, 9], F: [6, 8], S: [2, 4], R: [1, 4] }[u.role], hi = u.role === 'R' || u.role === 'S';
      st.hiCells(i => w && w.slot === i ? [.7, ok ? '#FFE92E' : '#FF4B3A'] : !can || full && !me.field[i] || E.slotWhy(me, u, i) ? null : hi && E.terrOf(me, i % 10, i / 10 | 0) === 'H' ? [.5, FV.ROLE[u.role].col] : i % 10 >= best[0] && i % 10 <= best[1] ? [.26, FV.ROLE[u.role].col] : [.09, '#fff']); d.z.setAttribute('fill', w && w.sell ? '#E23B22' : '#0C0D11');
      if (d.pv) { d.pv.pv = null; d.pv = null } const o = w && w.slot !== undefined && me.field[w.slot]; if (ok && o && o !== u && d.home.slot !== undefined) { d.pv = st.actor(o); if (d.pv) d.pv.pv = st.cellPos(0, d.home.slot) }
      d.b.innerHTML = ''; if (w && w.bench !== undefined) { D.svg(d.b, 140, 50, D.pg([14, 4, BW, 4, BW - 10, 44, 4, 44], 'none', { st: ok ? 'yellow' : '#FF4B3A', sw: 5 }), seat(w.bench) - 4, 852) }
      if (w && !w.sell && !ok) { const t = !can && w.slot !== undefined ? `ต้องไรด์เป็นเกรด ${u.c.g} ก่อน` : full && w.slot !== undefined ? `วางครบ ${me.cap} ตัวแล้ว` : w.slot !== undefined && E.slotWhy(me, u, w.slot) || ''; if (t) { const e = T(d.b, t, { f: 'TH', s: 24, cx: 964, y: 740 }), z = e.offsetWidth / 2 + 28; d.b.prepend(poly(d.b, [974 - z, 736, 964 + z, 736, 952 + z, 780, 962 - z, 780], 'cinder')) } }
    }
    // วางลงจริง แล้วให้ภาพลอยบินเข้าที่ก่อนตัวจริงโผล่
    settle(u, w, d) {
      const st = this.st, me = this.me, from = d ? d.home : this.home(u); let to = from, err = null; st.quiet = u.uid;
      if (w && w.sell) { const ok = this.E.sell(me, u); st.sync(); st.quiet = 0; if (ok !== false) { if (d) { d.g.style.transition = 'transform .16s ease-in,opacity .16s'; d.g.style.transform += ' scale(.2)'; d.g.style.opacity = 0; setTimeout(() => d.g.remove(), 170) } this.redraw(); return } }
      else if (w && !(w.slot === from.slot && w.bench === from.bench && !w.vg)) { err = this.E.place(me, u, w); if (err) this.err(err); else to = w }
      st.sync(); st.quiet = 0; this.dirty.bench = true; const done = () => { this.dim(u, false); if (d) d.g.remove(); const a = st.actor(u); if (a && !u.vg) { a.squash = 1; st.puff(V(a.pos.x, a.gy, a.pos.z)) } }, a = st.actor(u); if (a) { a.lift = 0; a.pos.copy(a.goal()); a.gy = st.props ? st.props.height(a.pos.x, a.pos.z) : 0 }
      if (!d || to.vg) return done(); this.fly = u; this.dim(u, true); const p = this.spot(to), far = Math.hypot(p.x - d.gx, p.y - d.gy), ms = Math.min(220, 90 + far * .16); d.g.style.transition = `transform ${ms}ms cubic-bezier(.2,.8,.3,1)`; void d.g.offsetWidth; d.g.style.transform = `translate3d(${p.x}px,${p.y}px,0) rotate(0deg) scale(1)`; setTimeout(() => { if (this.fly === u) this.fly = null; done() }, ms);
    }
    endDrag(p) {
      if (this.bd && this.bd.fl) return this.dropF(p); if (this.bd) { this.upB(p); if (!this.drag) return } const d = this.drag; this.drag = null; if (!d) return;
      if (!d.on) { if (p) { this.sel = this.sel === d.u ? null : d.u; this.dirty.bench = true; if (this.sel) this.toast(`เลือก ${d.u.c.name} แล้ว แตะช่องที่ต้องการวาง`) } return }
      this.sellL.innerHTML = ''; this.st.hiCells(); if (d.pv) d.pv.pv = null; if (!p) { d.g.remove(); this.dim(d.u, false); this.dirty.bench = true; return }
      d.px = p.x; d.py = p.y; const w = p.y >= BAR ? { sell: true } : this.where({ x: p.x + d.ox, y: Math.min(p.y + d.oy, p.y > SEAT ? BAR - 2 : SEAT - 1) }); this.settle(d.u, w, d);
    }
    // ขายตัวที่ชี้อยู่ด้วยปุ่ม E
    quickSell() { if (this.hob && !this.drag && !this.bd) { const b = this.hob; if (b.city) this.err('ของที่ติดมากับแมปเก็บไม่ได้ แต่ลากย้ายได้'); else { this.hob = null; this.st.hiCells(); this.hintL.innerHTML = ''; this.E.scrap(this.me, b) } return } const u = this.drag ? this.drag.u : this.lp && this.unitAt(this.lp, document.elementFromPoint ? this.le : null); if (!u || u === this.me.vg || u.mate) return; if (this.drag) this.endDrag(null); FV.UI.zoom(null); this.hov = null; this.settle(u, { sell: true }, null) }
    key(e) {
      if (this.keys) return this.keys(e); if (e.code === 'Escape' && this.rot) return this.pickR(null); if (e.code === 'Escape' && this.bOn) { if (this.tool) this.setTool(null); else this.openBuild(false); return true } if (e.key === '+' || e.key === '=') return this.st.zoomAt(1.3); if (e.key === '-') return this.st.zoomAt(1 / 1.3); if (e.key === '0') return this.st.zoomOff(); if (e.code === 'KeyP' || e.code === 'Escape') { this.pause(); return true } if (this.hold) return; if (this.picking) { if (/^Digit[1-5]$/.test(e.code) && this.me.pick && this.me.pick.L[+e.code[5] - 1]) this.take(+e.code[5] - 1); return }
      if (this.mode === 'prep') { if (e.code === 'KeyB') return this.openBuild(!this.bOn); if (/^Digit[1-5]$/.test(e.code)) { const k = this.me.offer[+e.code[5] - 1]; if (!k) return this.err('ช่องนี้ใช้ไปแล้ว รอบหน้ามีของชุดใหม่'); if (!this.bOn) this.openBuild(true, k); else this.setTool(this.tool === k ? null : k); Sfx.holo(); return } if (e.code === 'KeyD') this.bOn ? this.reoffer() : this.reroll(); if (e.code === 'KeyF') this.xp(); if (e.code === 'Enter') this.ready(); if (e.code === 'KeyR') this.E.ride(this.me); if (e.code === 'KeyE') this.quickSell(); if (e.code === 'KeyQ') this.keyR(); if (e.code === 'KeyT') this.cycOrd() } else if (this.mode === 'battle' && e.code === 'KeyR') this.ignite();
    }
    // คำแนะนำในรอบแรก
    bcoach() {
      const s = this.coachL, E = this.E, k = E.round > 1 || this.hold || E.clock > 9 ? null : 'a'; if (k === this.coachK) return; this.coachK = k; s.innerHTML = ''; if (!k) return;
      this.tip(s, 'ยูนิตสู้เองแล้ว', 'หมุนล้อเมาส์เพื่อซูม ลากเพื่อเลื่อนมุมมอง');
    }
    drawBattle() {
      const E = this.E, me = this.me, op = this.op, sg = E.phase === 'siege'; if (this.botL.sg !== sg) { this.botL.sg = sg; this.botL.style.transition = 'opacity .2s'; this.botL.style.opacity = sg ? 0 : 1; this.botL.style.visibility = sg ? 'hidden' : '' } if (E.rush !== this.rushK) { this.rushK = E.rush; if (E.rush) { Sfx.warn(); this.toast('20 วินาทีสุดท้าย ทุกตัวเดินเร็วและตีแรงขึ้น', 2600) } } this.bcoach();
      const h = S => [S.live.reduce((s, u) => s + E.hp(u), 0), S.live.length], a = h(me), b = h(op); this.sum = this.sum || [Math.max(1, a[0]), Math.max(1, b[0])]; for (const [q, v, i] of [[this.sumA, a, 0], [this.sumB, b, 1]]) { this.sum[i] = Math.max(this.sum[i], v[0]); const f = v[0] / this.sum[i], w = 304 * f, k = w.toFixed(0); if (q.k !== k) { q.k = k; q.setAttribute('points', i ? `328 0 ${328 + w} 0 ${320 + w} 24 320 24` : `${312 - w} 0 312 0 304 24 ${304 - w} 24`) } const c = i ? this.cntB : this.cntA; if (c.textContent !== '' + v[1]) c.textContent = v[1] }
      if (this.bossT) this.drawBoss(); if (!this.t.act) { const q = me.vg.c.num === 6 ? `ล้มแล้ว ${Math.min(4, me.count)}/4 ครบแล้ว Mara ช่วยฟาด` : 'ใช้ได้เมื่อไรด์เป็น Mara'; if (this.why.textContent !== q) this.why.textContent = q }
      if (!this.bI) return; const ig = E.canAct(me) && !(this.link && this.link.want), y = ig ? 'พร้อมใช้ กด R' : this.whyNot(); if (this.why.textContent !== y) this.why.textContent = y; if (ig !== this.igSt) { this.igSt = ig; this.bI.classList.toggle('on', ig); this.bI.classList.toggle('pulse', ig); this.bI.classList.toggle('dis', !ig); this.bI.main.style.color = this.bI.sub.style.color = ig ? 'var(--ink)' : '#fff' }
    }

    // ---------- ทุกเฟรม
    frame(dt0) {
      if (this.dead) return; const p = this.paused && !this.party, E = this.E, dt = p ? 0 : dt0, sp = (this.mode === 'battle' && !this.party ? FV.opt.speed : 1) * (this.slow || 1); if (this.st.speed < 10) this.st.speed = sp;
      if (!p) { if (this.timer) this.timer(dt); else if (!this.hold && !this.keys) { if (this.mode === 'prep' && !this.free) { const o = Math.ceil(E.t); E.t -= dt; if (this.party) E.t = Math.min(E.t, this.party.left()); if (E.t < 6 && Math.ceil(E.t) !== o) Sfx.beep(); if (E.t <= 0) { E.t = 0; this.ready() } } else if (this.mode === 'battle') { this.stepLink(dt); E.tick(dt * sp) } } }
      if (this.dead) return; this.waitTick(); this.stepDrag(dt0); this.stepObj(); this.stepRot(); this.stepPath(dt0); this.st.render(dt); this.stepBuild(dt0); const zv = ['prep', 'battle'].includes(this.mode) && E.phase !== 'siege', zk = (zv ? 1 : 0) + (Math.abs(this.st.zt - 1) > .01 ? 2 : 0); if (zk !== this.zk) { this.zk = zk; this.zoomL.style.display = zv ? '' : 'none'; this.zr.style.display = zk & 2 ? '' : 'none' } if (this.st.props) this.st.props.bars(zv); if (this.dead) return; this.flush(); if (this.rankL) { const h = this.mode === 'battle' ? 'none' : ''; if (this.rankL.hk !== h) this.rankL.style.display = this.rankL.hk = h } this.drawTags(); this.plTick(); if (this.clock) { const t = String(Math.max(0, Math.ceil(E.t))); if (this.clock.textContent !== t) { this.clock.textContent = t; const w = E.t < 10 && this.mode === 'prep' && !this.free ? '#FF5A2A' : '#fff'; if (this.clock.ck !== w) this.clock.style.color = this.clock.ck = w } }
      for (const s of this.says) { s.t -= dt; const a = this.st.actor(s.u); if (s.t <= 0 || !a) { s.e.remove(); s.dead = true; continue } const q = this.st.head(a); s.e.style.left = q.x + 'px'; s.e.style.top = q.y - 84 - s.n * 34 + 'px' } this.says = this.says.filter(s => !s.dead);
      if (this.mode === 'battle') this.drawBattle();
    }
  }
  FV.Match = Match;
})();
