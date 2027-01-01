// แมตช์ 6 คน: แมปใหม่ทุกสเตจ จับคู่ใหม่ทุกรอบ และคัดคนตกรอบ เครื่องเจ้าของห้องเป็นคนจัดรอบและเล่นแทนบอต
(function () {
  const FV = window.FV, now = () => performance.now(), mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
  const quiet = (place, seed) => { const E = new FV.Engine({}, ['CI', 'TI'], { party: true, place, seed }); return E };
  // ให้บอตเตรียมทีมหนึ่งรอบ
  const botPrep = (d, round, place, seed) => { const E = quiet(place, seed), S = FV.undump(E, { ...d, ai: true }), o = E.sides[1]; E.sides = [S, o]; E.round = round; E.phase = 'prep'; E.prepSide(S, round); return { ...FV.dump(S), ai: true } };
  FV.botPrep = botPrep;
  FV.BOTS = [['RIVET', 'CI'], ['FINN', 'TI'], ['FERN', 'GR'], ['VEIL', 'EC'], ['BRASS', 'CI'], ['KELP', 'TI'], ['LARCH', 'GR'], ['MUTE', 'EC'], ['FLINT', 'CI'], ['REEF', 'TI'], ['MOSS', 'GR'], ['VICE', 'EC']];
  FV.SEATS = 6;

  class Party {
    constructor(net, seats, on) {
      this.net = net; this.id = net.id; this.on = on; this.players = seats.map(s => ({ ...s, life: FV.CFG.life, place: 0, gone: false })); this.r = 0; this.phase = 'new'; this.t0 = now(); this.teams = {}; this.res = {}; this.d = {}; this.guards = {}; this.waits = {}; this.bag = []; this.last = {}; this.M = null; this.sent = '';
      const f = m => this.recv(m); if (net.listen) { net.listen(f); net.onlost = () => this.on.lost(); net.onbeat = () => this.lead() } else net.onmsg = f; this.sentAt = 0; this.iv = setInterval(() => this.lead(), 150);
    }
    P(id) { return this.players.find(p => p.id === id) }
    get me() { return this.P(this.id) }
    // ใครเป็นคนจัดรอบตอนนี้: เจ้าของห้อง ถ้าเจ้าของเงียบเกินเวลา คนถัดไปรับช่วงแทน ทุกเครื่องยึดคำสั่งแรกที่มาถึง
    lead() { const L = this.players.filter(p => this.real(p)).map(p => p.id), h = L.includes(this.net.host) ? this.net.host : L[0]; if (h === this.id) return this.host(); const i = L.filter(id => id !== h).indexOf(this.id), age = (now() - this.t0) / 1000, max = this.phase === 'new' ? 8 : this.phase === 'prep' ? FV.prepTime(this.r) + 9 : 200; const k = this.phase + this.r, w = this.waiting(); if (!w || w.who.length) this.okAt = 0; else if (!this.okAt || this.okK !== k) { this.okAt = now(); this.okK = k } if (i >= 0 && (age > max + 12 * (i + 1) || this.okAt && now() - this.okAt > 12000 * (i + 1))) this.host() }
    // คนที่ยังต้องรอในช่วงนี้ และเวลาที่จะรอนานที่สุด
    waiting() { const age = (now() - this.t0) / 1000; if (this.phase === 'prep') return { who: this.alive.filter(p => this.real(p) && !this.teams[p.id]), left: FV.prepTime(this.r) + 9 - age }; if (this.phase !== 'fight') return null; const L = []; for (const f of this.fights) for (const id of [f.a, f.ghost || f.boss ? 0 : f.b]) { const p = id && this.P(id); if (p && this.real(p) && !this.res[id]) L.push(p) } return { who: L, left: 0 } }
    get alive() { return this.players.filter(p => p.life > 0) }
    real(p) { return !p.bot && !p.gone }
    send(t, d) { this.net.send(t, d) }
    leave() { clearInterval(this.iv); this.over = true; this.net.leave() }

    // ---------- ข้อความจากทุกเครื่อง
    recv(m) {
      if (this.over) return; const p = this.P(m.f), boss = p && !p.bot || this.net.solo;
      if (m.t === 'gone') { const q = this.P(m.id); if (!q || q.gone) return; q.gone = true; const M = this.M; for (const k in this.waits) if (k.endsWith(':' + q.id)) { this.waits[k]([]); delete this.waits[k] } if (M && !M.dead) { if (M.foeId === q.id) M.unlink(); if (q.life > 0) M.toast(q.name + ' ออกจากห้อง ระบบเล่นแทน'); M.dirty.top = true } return }
      if (m.t === 'round' && boss && m.r === this.r + 1) {
        this.r = m.r; this.phase = 'prep'; this.t0 = now(); this.teams = {}; this.res = {}; this.guards = {}; for (const q of this.players) { if (m.life[q.id] !== undefined) q.life = m.life[q.id]; if (m.out[q.id]) q.place = m.out[q.id] } Object.assign(this.d, m.d); this.place = m.place; this.s = m.s;
        if (this.me.life <= 0) { if (!this.told) { this.told = true; this.on.out(this.me.place) } else this.on.table() } else this.on.round(m, m.d[this.id]); return
      }
      if (m.t === 'team' && p && m.r === this.r) { this.teams[p.id] = m.d; return }
      if (m.t === 'go' && boss && m.r === this.r && this.phase === 'prep') { this.phase = 'fight'; this.t0 = now(); this.fights = m.fights; Object.assign(this.d, m.d); for (const f of m.fights) { if (f.boss) continue; this.last[f.a] = f.b; if (!f.ghost) this.last[f.b] = f.a } const f = m.fights.find(f => f.a === this.id || (f.b === this.id && !f.ghost)); if (f && this.me.life > 0) { if (this.M) this.M.goIn(f, m.d); else this.late = { r: m.r, f, d: m.d } } return }
      if (m.t === 'win' && m.r === this.r && this.M && this.M.foeId === m.f) return this.M.winIn(m);
      if (m.t === 'guard' && p) { const k = m.r + ':' + p.id, ids = Array.isArray(m.ids) ? m.ids : []; if (this.waits[k]) { this.waits[k](ids); delete this.waits[k] } else this.guards[k] = ids; return }
      if (m.t === 'res' && p && m.r === this.r) { this.res[p.id] = { life: m.life, d: m.d }; this.d[p.id] = m.d; const b = m.foe && this.P(m.foe); if (b && m.fd && !this.real(b)) { this.res[b.id] = { life: FV.CFG.life - m.fd.dmg.length, d: m.fd }; this.d[b.id] = m.fd } return }
      if (m.t === 'end' && boss) { this.phase = 'end'; for (const q of this.players) { q.life = m.life[q.id]; if (m.out[q.id]) q.place = m.out[q.id] } clearInterval(this.iv); if (this.me.life > 0) this.on.win(); else { if (!this.told) { this.told = true; this.on.out(this.me.place) } else this.on.table() } }
    }
    // เวลาที่เหลือตามนาฬิกาจริง เครื่องช้าหรือฉากโหลดนานก็ยังส่งทีมที่จัดไว้ทันก่อนระบบจัดแทน
    left() { return FV.prepTime(this.r) + 5 - (now() - this.t0) / 1000 }
    team(d) { this.send('team', { r: this.r, d }) }
    result(life, d, foe, fd) { this.send('res', { r: this.r, life, d, foe: fd ? foe : 0, fd }) }
    guardOf(r, id) { const k = r + ':' + id, p = this.P(id); if (this.guards[k]) return Promise.resolve(this.guards[k]); if (!p || p.gone) return Promise.resolve([]); return new Promise(ok => { this.waits[k] = ok; setTimeout(() => { if (this.waits[k] === ok) { delete this.waits[k]; ok([]) } }, 40000) }) }

    // ---------- งานของเจ้าของห้อง ทำซ้ำได้ ถ้าเจ้าของหลุด คนถัดไปรับช่วงต่อจากข้อมูลเดียวกัน
    async host() {
      if (this.over || this.lockd) return; const age = (now() - this.t0) / 1000, key = this.phase + this.r; if (this.sent === key && now() - this.sentAt < 6000) return; const A = this.alive;
      if (this.phase === 'new') { this.sent = key; this.sentAt = now(); const d = {}, s = Math.floor(Math.random() * 1e9), place = FV.placeOf(s, 1); for (const p of this.players) if (p.bot) d[p.id] = { ...FV.dump(FV.newSide(quiet(place, s), p.deck, p.name, true)), ai: true }; return this.send('round', { r: 1, place, s, life: {}, out: {}, d }) }
      if (this.phase === 'prep') {
        const wait = A.filter(p => this.real(p) && !this.teams[p.id]); if (wait.length && age < FV.prepTime(this.r) + 9) return; this.sent = key; this.sentAt = now(); const d = {};
        for (const p of A) { const t = this.teams[p.id]; if (t) { d[p.id] = { ...t, ai: !this.real(p) }; continue } const old = this.d[p.id] || FV.dump(FV.newSide(quiet(this.place, this.s), p.deck, p.name, true)); d[p.id] = { ...botPrep(old, this.r, this.place, this.s), ai: !this.real(p) } }
        const bs = FV.stageOf(this.r).type === 'boss' && FV.bossOf(this.s, this.r); return this.send('go', { r: this.r, fights: bs ? A.map(p => ({ a: p.id, b: 0, boss: bs, seed: Math.floor(Math.random() * 1e9) })) : this.pair(A), d });
      }
      if (this.phase === 'fight') {
        const F = this.fights, need = new Set(); for (const f of F) { need.add(f.a); if (!f.ghost && !f.boss) need.add(f.b) } const wait = [...need].filter(id => this.real(this.P(id)) && !this.res[id]); if (wait.length && age < 200) return; if (age < 4) return; this.sent = key; this.sentAt = now(); this.lockd = true; const R = {}, sim = {}, r0 = this.r;
        for (const f of F) { const L = [f.a, ...(f.ghost || f.boss ? [] : [f.b])], miss = L.filter(id => !this.res[id]); for (const id of L) if (this.res[id]) R[id] = this.res[id]; if (!miss.length) continue; const o = await FV.fight(this.d[f.a], this.d[f.b], f.seed, this.r, 0, this.place, { seed: this.s, boss: f.boss }); [f.a, f.b].forEach((id, i) => { if (miss.includes(id)) { R[id] = { life: FV.CFG.life - o.sides[i].dmg.length, d: o.sides[i] }; sim[id] = o.sides[i] } }) }
        this.lockd = false; if (this.over || this.r !== r0 || this.phase !== 'fight') return; const life = {}, out = {}, d = {}; for (const id in R) { life[id] = Math.max(0, R[id].life); if (sim[id] || !this.real(this.P(+id))) d[id] = R[id].d } const dead = A.filter(p => life[p.id] <= 0), left = A.length - dead.length; dead.forEach((p, i) => { out[p.id] = left + 1 + i }); for (const p of this.players) if (life[p.id] === undefined) life[p.id] = p.life;
        if (left <= 1) { const w = A.find(p => life[p.id] > 0); if (w) out[w.id] = 1; return this.send('end', { life, out }) } const st = r => FV.stageOf(r).s, r = this.r + 1; return this.send('round', { r, place: FV.placeOf(this.s, st(r)), next: FV.placeOf(this.s, st(r + 2)), s: this.s, life, out, d });
      }
    }
    // จับคู่ไม่ให้เจอคนเดิมติดกัน เหลือเศษสู้กับเงาของทีมอื่น
    pair(A) {
      let best = null; for (let i = 0; i < 12; i++) { const L = mix(A.map(p => p.id)), f = []; let bad = 0; while (L.length > 1) { const a = L.pop(), b = L.pop(); if (this.last[a] === b || this.last[b] === a) bad++; f.push({ a, b }) } if (L.length) { const o = mix(A.filter(p => p.id !== L[0]))[0]; f.push({ a: L[0], b: o.id, ghost: 1 }) } if (!best || bad < best.bad) best = { f, bad }; if (!bad) break } return best.f.map(f => ({ ...f, seed: Math.floor(Math.random() * 1e9) }));
    }
  }
  FV.Party = Party;
})();
