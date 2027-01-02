// ฉาก 3D ของสถานีและสไปรต์ 2D (Three.js)
(function () {
  const FV = window.FV, T = window.THREE;
  const C = { ink: '#020A26', navy: '#071647', royal: '#0F37A8', cyan: '#12E0FF', yellow: '#FFC63D', white: '#FFFFFF', cinder: '#E23B22', tide: '#1F7BFF' };
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const MB = o => { const m = new T.MeshBasicMaterial(o); m.toneMapped = false; return m };
  const ease = { out: t => 1 - Math.pow(1 - t, 3), io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, in: t => t * t * t, back: t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2), lin: t => t };
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c };
  const tex = (c, o = {}) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = FV.an(); if (o.rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...o.rep) } return t };
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath() };
  const dots = (g, x, y, w, h, st, r0, col, dir = 1) => { g.fillStyle = col; let j = 0; for (let yy = 0; yy < h; yy += st, j++) for (let xx = (j % 2) * st / 2; xx < w; xx += st) { const r = r0 * (dir > 0 ? yy / h : 1 - yy / h); if (r > .6) { g.beginPath(); g.arc(x + xx, y + yy, r, 0, 7); g.fill() } } };

  // ---------- ลวดลายบนลาน
  // สีที่พ่นบนลานหนึ่งฝั่ง โปร่งให้เห็นเนื้อหินและไม้ข้างใต้
  const fieldTex = (side, t) => cv(2560, 2560, (g, W, H) => {
    const cw = W / 10, ch = H / 10, bx = side ? W : 0, dir = side ? -1 : 1, r = rng(side ? 31 : 17), q = g.createLinearGradient(bx, 0, bx + dir * W, 0); q.addColorStop(0, t.hex); q.addColorStop(.5, t.hex + '66'); q.addColorStop(1, t.hex + '14'); g.globalAlpha = .34; g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
    g.fillStyle = 'rgba(255,255,255,.10)'; for (let i = 0; i < 3; i++) { const x = bx + dir * (cw * (.5 + i * 1.05)), w = dir * cw * .42; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w + dir * cw * 1.6, H / 2); g.lineTo(x + w, H); g.lineTo(x, H); g.lineTo(x + dir * cw * 1.6, H / 2); g.fill() }
    g.strokeStyle = 'rgba(255,255,255,.62)'; g.lineWidth = 7; for (let l = 0; l <= 10; l++) for (let c = 0; c <= 10; c++) { const x = c * cw, y = l * ch, s = 26; g.beginPath(); g.moveTo(x - s, y); g.lineTo(x + s, y); g.moveTo(x, y - s); g.lineTo(x, y + s); g.stroke() }
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 16; g.strokeRect(side ? -40 : 14, 14, W + 26, H - 28);
    // รอยสึกของสี
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 7000; i++) { g.globalAlpha = .1 + r() * .4; const x = r() * W, y = r() * H, a = 1 + r() * r() * 9; g.beginPath(); g.ellipse(x, y, a * (1 + r() * 2), a, r() * 3, 0, 7); g.fill() }
  });
  // วงเล็งเป้าบนพื้น
  const aimTex = () => cv(256, 256, g => { g.strokeStyle = '#FFC63D'; g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 92, 0, 7); g.stroke(); g.fillStyle = '#FFC63D'; for (let i = 0; i < 4; i++) { g.save(); g.translate(128, 128); g.rotate(i * Math.PI / 2); g.beginPath(); g.moveTo(0, -62); g.lineTo(-24, -118); g.lineTo(24, -118); g.fill(); g.restore() } });

  // ของตกบนชานชาลา วาดเส้นหมึกแบบเดียวกับสไปรต์
  const coinTex = () => cv(256, 256, g => {
    g.lineJoin = 'round'; const disc = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, r * .98, 0, 0, 7); g.fill() };
    disc(136, 142, 104, C.ink); disc(122, 126, 108, C.ink); disc(134, 136, 94, '#C98A00'); disc(122, 126, 96, C.yellow); disc(122, 126, 74, '#F2B705'); disc(126, 130, 68, '#FFD91A');
    g.save(); g.beginPath(); g.arc(122, 126, 96, 0, 7); g.clip(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.moveTo(40, 20); g.lineTo(84, 20); g.lineTo(20, 190); g.lineTo(-24, 190); g.fill(); dots(g, 110, 130, 110, 100, 13, 5.5, 'rgba(18,26,44,.5)'); g.restore();
    g.font = 'italic 900 150px "FV Pop"'; g.textAlign = 'center'; g.lineWidth = 16; g.strokeStyle = '#fff'; g.strokeText('G', 118, 178); g.fillStyle = C.ink; g.fillText('G', 118, 178);
  });
  const boxTex = () => cv(256, 256, g => {
    g.lineJoin = 'round'; const P = (p, c, w = 11) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fillStyle = c; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = C.ink; g.stroke() } };
    P([[92, 22], [154, 10], [174, 96], [112, 110]], '#fff'); P([[103, 34], [147, 25], [160, 84], [118, 94]], C.cyan, 0); P([[138, 30], [198, 44], [180, 122], [122, 106]], '#fff'); P([[147, 44], [186, 53], [172, 108], [134, 97]], '#FF4B3A', 0);
    P([[20, 106], [168, 92], [236, 116], [90, 134]], '#0A2A86'); P([[20, 106], [90, 134], [96, 240], [30, 204]], '#0F37A8'); P([[90, 134], [236, 116], [228, 216], [96, 240]], '#1F7BFF');
    g.save(); g.beginPath(); g.moveTo(90, 134); g.lineTo(236, 116); g.lineTo(228, 216); g.lineTo(96, 240); g.clip(); dots(g, 90, 160, 150, 90, 13, 6, 'rgba(18,26,44,.55)'); g.restore();
    P([[142, 127], [180, 123], [178, 225], [144, 231]], C.yellow, 9); g.font = 'italic 900 58px "FV Pop"'; g.fillStyle = C.ink; g.textAlign = 'center'; g.save(); g.translate(161, 194); g.rotate(-.14); g.fillText('FV', 0, 0); g.restore();
  });

  const SPR = 2.8, FR = [120, 135, 65, 100, 90, 150], K = .84;
  const { LANES, COLS, LEN, CW, LZ, ZC } = FV.GEO;
  const wx = x => (x - LEN / 2) * CW, wz = z => (z - ZC) * LZ, BX = LEN / 2 * CW, VX = BX + 1.75;

  // อ่านภาพระดับที่คมกว่าปกติเล็กน้อยเพื่อไม่ให้ตัวละครเบลอเมื่อมองจากไกล
  const crisp = m => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#ifdef USE_MAP\n vec4 sampledDiffuseColor = texture2D( map, vMapUv, -0.9 ); diffuseColor *= sampledDiffuseColor;\n#endif') }; m.customProgramCacheKey = () => 'crisp' };
  class Actor {
    constructor(st, u) {
      this.st = st; this.u = u; this.side = st.vs(u.S); this.flip = this.side ? -1 : 1; this.own = this.side ? '#FF4B3A' : '#12E0FF'; this.anim = 'idle'; this.at = 0; this.phase = Math.random() * 6; this.flash = 0; this.alpha = 1; this.off = V(0, 0, 0); this.lift = 0; this.squash = 0; this.jz = u.vg ? 0 : ((u.uid * 7) % 5 - 2) * .06; this.face = 1; this.gy = 0;
      const t = st.sheet(u.id).clone(); t.version = 1; t.repeat.set(1 / 6, .5); this.tex = t;
      const m = MB({ map: t, transparent: true, depthWrite: false, side: T.DoubleSide, alphaTest: .02 }); crisp(m);
      this.mesh = new T.Mesh(st.geoSprite, m); this.mesh.renderOrder = 20; this.pivot = new T.Group(); this.pivot.add(this.mesh);
      // เงาโปร่งเมื่อถูกอาคารบัง จะได้ไม่คลาดสายตา
      const x = MB({ map: t, transparent: true, depthWrite: false, side: T.DoubleSide, alphaTest: .02, opacity: .55, depthFunc: T.GreaterDepth }); x.color.set(this.side ? '#FF9C8E' : '#8FE9FF'); crisp(x); this.xr = new T.Mesh(st.geoSprite, x); this.xr.renderOrder = 19.5; this.pivot.add(this.xr); st.scene.add(this.pivot);
      this.blob = new T.Mesh(st.geoBlob, MB({ color: u.vg || u.token ? C.ink : FV.mix(FV.sig(u.id), '#121A2C', .4), transparent: true, opacity: .6, depthWrite: false })); this.blob.rotation.x = -Math.PI / 2; this.blob.renderOrder = 8; st.scene.add(this.blob);
      this.ring = new T.Mesh(st.geoRing, MB({ color: this.own, transparent: true, depthWrite: false })); this.ring.rotation.x = -Math.PI / 2; this.ring.renderOrder = 9; st.scene.add(this.ring);
      this.pos = this.goal().clone();
    }
    // ตำแหน่งตามกติกา: ช่วงสู้ใช้ x และ zจริง ช่วงเตรียมใช้ช่องที่วาง
    goal() { const u = this.u, S = u.S; if (this.pv) return this.pv; if (u.vg && !S.live.includes(u)) return V(this.side ? VX : -VX, .12, 0); if (S.live.includes(u)) return V(this.st.X(u.x), .12, wz(u.z) + this.jz); const i = S.field.indexOf(u); if (u.mate) return u.lead ? V(wx(7.5), .12, wz(3)) : V(-VX - .3, .12, -2.7); return i >= 0 ? this.st.cellPos(this.side, i) : this.pos || V(0, .12, 0) }
    frame(i, row) { this.tex.offset.set(i / 6, row ? 0 : .5) }
    play(a) { this.anim = a; this.at = 0 }
    dispose() { for (const m of [this.pivot, this.blob, this.ring]) this.st.scene.remove(m); this.mesh.material.dispose(); this.xr.material.dispose(); this.blob.material.dispose(); this.ring.material.dispose(); this.tex.dispose() }
    update(dt, yaw, pitch) {
      const u = this.u, lk = !!u.lock; if (lk !== this.lk) { this.lk = lk; this.ring.material.color.set(lk ? '#FF2E93' : this.own) } if (!lk || this.held) this.at += dt * 1000; const k = K * (u.vg ? 1.32 : u.token ? .84 : FV.BODY[u.c.num] || 1) * (1 + (u.star - 1) * .08); let walking = false;
      if (!this.held && !this.dying) { const g = this.goal(), q = Math.min(1, dt * (this.st.view === 'battle' ? 13 : 9)), ox = this.pos.x, oz = this.pos.z; this.pos.lerp(g, q); const m = Math.hypot(this.pos.x - ox, this.pos.z - oz); walking = m > dt * .3; if (u.trip && Math.abs(this.pos.x - ox) > dt * .3) this.face = (this.pos.x - ox) * this.flip > 0 ? 1 : -1; else if (!u.trip) this.face = this.st.E.phase === "battle" && u.look < 0 ? -1 : 1 }
      if (walking && !u.rad && (this.ft = (this.ft || 0) - dt) < 0) { this.ft = .255; const q = this.st.props, x = this.pos.x / 1.4 + 10, l = Math.max(0, Math.min(9, Math.round(this.pos.z / 1.4 + 4.5))); if (x >= 0 && x < 20) FV.Sfx.step(this.st.ear(this.pos.x), q && q.terr(Math.floor(x < 10 ? x : 20 - x), l, x < 10 ? 0 : 1) === 'W') }
      let sy = 1; const pr = this.st.props, gh = pr && !this.held ? pr.height(this.pos.x, this.pos.z) : 0; this.gy += (gh - this.gy) * Math.min(1, dt * (gh > this.gy ? 16 : 11));
      if (this.anim === 'attack') { let t = this.at, i = 0; while (i < 5 && t > FR[i]) { t -= FR[i]; i++ } if (this.holdAt !== undefined && i > this.holdAt) i = this.holdAt; this.frame(i, 1); if (i === 5 && this.at > 660) this.anim = 'idle' }
      else if (this.anim === 'walk' || walking) this.frame(Math.floor(this.at / 85) % 6, 0);
      else { this.frame(0, 0); sy = lk ? 1 : 1 + Math.sin(this.st.time * 2.6 + this.phase) * .014 }
      this.flash = Math.max(0, this.flash - dt * 6); this.squash = Math.max(0, this.squash - dt * 5); sy *= 1 - this.squash * .16; if (u.trip && u.trip.leg === 'pick') sy *= .9 + Math.sin(this.st.time * 16) * .06;
      const p = this.pivot; p.position.set(this.pos.x + this.off.x, this.pos.y + this.off.y + this.lift + this.gy, this.pos.z + this.off.z); p.rotation.set(0, yaw, 0, 'YXZ'); p.rotation.x = -pitch * .55; p.scale.set(k * this.flip * this.face * (1 + this.squash * .1), k * sy, k); this.mesh.renderOrder = 20 + (this.pos.z + 5) * .1;
      if (this.st.gq.aura && !this.dying && !this.held && this.alpha > .9) { const f = this.st.fx; if (walking && this.gy < .3 && (this.fd = (this.fd || 0) - dt) < 0) { this.fd = .2; f.smoke(this.pos.x, .24, this.pos.z + .08, 1, .42, '#c9c1b4', { t: .5, v: .4, up: .35, al: .34 }) } if (u.star > 2 && (this.sd = (this.sd || 0) - dt) < 0) { this.sd = .24; const g = Math.random() * 6.28, E = f.el(u.S); f.p('glint', this.pos.x + Math.cos(g) * .8, .25 + this.gy, this.pos.z + Math.sin(g) * .6, .9, .3, Math.random() < .5 ? E.l : '#FFE27A', { v: V(0, .9, 0), s1: .08, fi: .2 }) } }
      if (lk) this.mesh.material.color.setRGB(1.05 + this.flash * 4, .62 + this.flash * 4, 1.15 + this.flash * 4); else this.mesh.material.color.setScalar(1 + this.flash * 4); this.mesh.material.opacity = this.alpha * (lk ? .62 : 1); p.visible = this.alpha > .01; this.xr.material.opacity = this.alpha * .6; this.xr.visible = !this.held && this.st.view !== 'intro';
      this.blob.position.set(p.position.x, .14 + this.gy, p.position.z); this.blob.scale.setScalar(k * (1 - Math.min(.5, this.lift * .1))); this.blob.material.opacity = (u.vg ? .6 : .74) * this.alpha; this.ring.position.set(p.position.x, .145 + this.gy, p.position.z); this.ring.scale.setScalar(k * (this.sel ? 1.18 + Math.sin(this.st.time * 9) * .06 : 1)); this.ring.material.opacity = this.alpha * .95; if (this.sel !== this.sl) { this.sl = this.sel; this.ring.material.color.set(this.sel ? C.yellow : this.own) }
    }
  }

  class Stage {
    constructor(canvas) {
      this.canvas = canvas; this.gq = FV.gq(); this.time = 0; this.speed = 1; this.actors = new Map(); this.tw = []; this.shake = 0; this.view = 'intro';
      const r = this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.setPixelRatio(FV.sharp()); this.uz = this.zt = 1; this.pan = V(0, 0, 0); this.zp = null; this.go = [0, 0]; this.vel = V(0, 0, 0); this.homing = false; r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
      this.scene = new T.Scene(); this.scene.background = new T.Color('#0B2A86');
      this.cam = new T.PerspectiveCamera(32, 16 / 9, .3, 420); this.cp = V(0, 5.6, 16); this.cl = V(0, 1.6, 0);
      this.geoSprite = new T.PlaneGeometry(SPR, SPR); this.geoSprite.translate(0, SPR / 2 - SPR * 20 / 320, 0);
      this.geoBlob = new T.CircleGeometry(.95, 48); this.geoBlob.scale(.92, .92, 1); this.geoRing = new T.RingGeometry(.86, 1, 64); this.geoRing.scale(.92, .92, 1);
      this.geoItem = new T.PlaneGeometry(1.25, 1.25); this.loot = new Map(); this.sheets = {}; this.build(); this.ray = new T.Raycaster();
    }
    sheet(id) { return this.sheets[id] }
    // เก็บเฉพาะชีตของสองเด็คที่จะใช้ ลดหน่วยความจำการ์ดจอ
    drop(keep) { for (const id in this.sheets) if (!keep.includes(id.slice(0, 2))) { this.sheets[id].dispose(); delete this.sheets[id] } }
    // flip = เราอยู่ฝั่งขวาตามกติกา แต่จอยังวางเราไว้ซ้าย
    X(x) { return wx(this.flip ? LEN - x : x) }
    vs(S) { const i = this.E.sides.indexOf(S); return this.flip ? 1 - i : i }
    tint(sides) { sides.forEach(S => { const i = this.vs(S); const m = this.boards[i].material, k = S.css; if (m.userData.k === k) return; m.userData.k = k; const t = { hex: k[0] === '#' ? k : k === 'royal' ? '#0F37A8' : FV.TEAM[S.team].hex }; m.map.dispose(); m.map = tex(fieldTex(i, t)); m.needsUpdate = true; this.arena.tint(i, t.hex) }) }
    async load(ids) { await Promise.all(ids.map(async id => { if (this.sheets[id]) return; const im = new Image(); im.src = FV.SHEET[id]; await FV.track(im.decode()); const t = new T.Texture(im); t.colorSpace = T.SRGBColorSpace; t.anisotropy = FV.an(); t.needsUpdate = true; this.sheets[id] = t; this.r.initTexture(t) })) }

    build() {
      const s = this.scene; this.boards = [];
      for (const sd of [0, 1]) { const m = new T.Mesh(new T.PlaneGeometry(COLS * CW, LANES * LZ), MB({ map: tex(fieldTex(sd, FV.TEAM[sd ? 'TI' : 'CI'])), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set((sd ? 1 : -1) * COLS * CW / 2, .117, 0); m.renderOrder = 6; s.add(m); this.boards.push(m) }
      this.arena = new FV.Arena(this);
      this.hl = []; const hg = new T.PlaneGeometry(CW - .1, LZ - .1); for (let i = 0; i < LANES * COLS; i++) { const h = new T.Mesh(hg, MB({ color: C.yellow, transparent: true, opacity: 0, depthWrite: false })); h.rotation.x = -Math.PI / 2; const p = this.cellPos(0, i); h.position.set(p.x, .13, p.z); h.renderOrder = 7; h.visible = false; s.add(h); this.hl.push(h) }
      // เอฟเฟกต์
      const mt = (c, o = {}) => ({ map: tex(c), ...o }); this.fxT = { star: 'glint', blue: 'glint', red: 'glint', ring: 'ring', hex: 'hex', line: 'line', glow: 'glow', coin: tex(coinTex()), box: tex(boxTex()) }; this.fx = new FV.Fx(this);
     
    }

    // ---------- สนามแข่ง ดูรายชื่อใน FV.PLACES
    setPlace(k = 'station') { this.place = k; return this.arena.set(k).catch(e => console.error(e)) }
    get ship() { return this.arena.cur && this.arena.cur.ship }
    get forts() { return this.arena.cur && this.arena.cur.forts }

    // ---------- เวลาและการเคลื่อนไหว
    tween(ms, f, e = ease.out) { return new Promise(res => this.tw.push({ t: 0, d: ms / 1000, f, e, res })) }
    wait(ms) { return this.tween(ms, () => { }) }
    camTo(p, l, ms, e = ease.io, fov) { const a = this.cp.clone(), b = this.cl.clone(), f0 = this.cam.fov, id = this.camId = (this.camId || 0) + 1; return this.tween(ms, t => { if (this.camId !== id) return; this.cp.lerpVectors(a, p, t); this.cl.lerpVectors(b, l, t); if (fov) { this.cam.fov = f0 + (fov - f0) * t; this.cam.updateProjectionMatrix() } }, e) }
    // การหมุนรอบสนามจากมุมเตรียมทีมไปมุมต่อสู้
    orbit(to, ms) { const g = (p, l) => { const d = p.clone().sub(l); return { r: Math.hypot(d.x, d.z), a: Math.atan2(d.x, d.z), y: d.y } }; const A = g(this.cp, this.cl), B = g(to.p, to.l), l0 = this.cl.clone(), f0 = this.cam.fov, id = this.camId = (this.camId || 0) + 1; return this.tween(ms, t => { if (this.camId !== id) return; this.cl.lerpVectors(l0, to.l, t); const r = A.r + (B.r - A.r) * t, a = A.a + (B.a - A.a) * t; this.cp.set(this.cl.x + Math.sin(a) * r, this.cl.y + A.y + (B.y - A.y) * t, this.cl.z + Math.cos(a) * r); this.cam.fov = f0 + (to.f - f0) * t; this.cam.updateProjectionMatrix() }, ease.io) }
    get VIEWS() { return { battle: { p: V(0, 27.6, 21.6), l: V(0, 0, -.3), f: 32.5 }, prep: { p: V(-5.2, 33.6, 17.6), l: V(-5.2, 0, .95), f: 32.5 } } }
    get props() { return this.arena.cur && this.arena.cur.props }
    // สิ่งกีดขวางบนฉากให้ตรงกับกติกา ฝั่งที่ยังไม่รู้คู่ต่อสู้ใช้เมืองสภาพเดิม
    syncBlocks() { const p = this.props, E = this.E; if (!p || !E || !E.sides) return; const L = E.sides.map(S => ({ side: this.vs(S), blocks: S.blocks })); const id = E.mapId(); if (this.mk !== id) { this.mk = id; this.fk = null; p.clean() } if (L.length < 2) { if (this.fk !== p) { this.fk = p; this.fake = E.city() } L.push({ side: 1 - L[0].side, blocks: this.fake }) } p.sync(L) }
    // ---------- ซูมและเลื่อนมุมมองด้วยมือ
    zoomAt(k, x = .5, y = .5) { this.homing = false; this.zt = Math.max(.86, Math.min(4, this.zt * k)); this.zp = [x, y] }
    panBy(dx, dy) { this.homing = false; const a = this.at(.5, .5), b = this.at(.5 - dx, .5 - dy); if (a && b) { this.pan.x += b.x - a.x; this.pan.z += b.z - a.z; this.clampPan() } }
    zoomOff(now) { this.zt = 1; this.zp = null; this.homing = true; this.vel.set(0, 0, 0); if (now) { this.uz = 1; this.pan.set(0, 0, 0) } }
    clampPan() { const k = Math.max(0, 1 - 1 / this.uz), X = 17.5, Z = 8.5, mx = 9 * (1 - k), mz = 6 * (1 - k); this.pan.x = Math.max((-X - this.cl.x) * k - mx, Math.min((X - this.cl.x) * k + mx, this.pan.x)); this.pan.z = Math.max((-Z - this.cl.z) * k - mz, Math.min((Z - this.cl.z) * k + mz, this.pan.z)) }
    at(nx, ny) { this.ray.setFromCamera(new T.Vector2(nx * 2 - 1, 1 - ny * 2), this.cam); return this.ray.ray.intersectPlane(this.ground || (this.ground = new T.Plane(V(0, 1, 0), -.12)), V(0, 0, 0)) }
    aim() { const z = 1 / this.uz, l = this.cl, p = this.cp; this.cam.position.set(l.x + this.pan.x + (p.x - l.x) * z, l.y + (p.y - l.y) * z, l.z + this.pan.z + (p.z - l.z) * z); this.cam.lookAt(l.x + this.pan.x, l.y, l.z + this.pan.z); this.cam.updateMatrixWorld() }
    stepZoom(dt) { if (Math.abs(this.zt - this.uz) > .001) { const g = this.zp && this.at(...this.zp); this.uz += (this.zt - this.uz) * Math.min(1, dt * 14); if (Math.abs(this.zt - this.uz) < .002) this.uz = this.zt; if (g) { this.aim(); const h = this.at(...this.zp); if (h) { this.pan.x += g.x - h.x; this.pan.z += g.z - h.z } } } const [gx, gz] = this.go, sp = 15 / Math.sqrt(this.uz), q = 1 - Math.exp(-dt * 11); if (gx || gz) this.homing = false; this.vel.x += (gx * sp - this.vel.x) * q; this.vel.z += (gz * sp - this.vel.z) * q; if (this.vel.lengthSq() > .0004) this.pan.addScaledVector(this.vel, dt); if (this.homing) { this.pan.multiplyScalar(1 - Math.min(1, dt * 9)); if (this.pan.lengthSq() < .0001) { this.pan.set(0, 0, 0); this.homing = false } } this.clampPan(); this.aim() }
    async arrive(ms) { const b = this.ship; if (b) { this.arena.moving = true; b.position.x = -78; this.cp.set(-9.5, 2.3, 7.5); this.cl.set(1.5, 1.7, -7); this.camTo(V(6.5, 2.6, 8.5), V(-1.5, 1.8, -7), ms); await this.tween(ms, t => { b.position.x = -78 * (1 - t) }, ease.out); this.arena.moving = false } else { this.cp.set(-12, 6, 15); this.cl.set(-3, 1, -3); await this.camTo(V(7, 4.6, 13), V(1, 1.2, -4), ms) } }
    async setView(v, ms = 1400) { this.view = v; this.zoomOff(!ms); const c = this.VIEWS[v]; if (ms) await this.orbit(c, ms); else { this.camId = (this.camId || 0) + 1; this.cp.copy(c.p); this.cl.copy(c.l); this.cam.fov = c.f; this.cam.updateProjectionMatrix() } }

    // บอสยืนรออยู่ฝั่งตรงข้ามตอนเตรียมทีม
    guest(k) { if (this.gst) { this.gst.dispose(); this.gst = null } if (k) this.gst = new FV.Boss3D(this, { c: { boss: k } }, true) }
    // ---------- ยูนิต
    bind(E) { this.E = E; this.clearLoot(); this.fx.clear(); this.guest(null); for (const a of this.actors.values()) a.dispose(); this.actors.clear(); this.tint(E.sides) }
    cellPos(side, i) { const c = i % COLS + .5, l = Math.floor(i / COLS); return V(wx(side ? LEN - c : c), .12, wz(l)) }
    seal(u) { const p = this.mid(u), f = this.fx, E = FV.FXEL.EC; f.p('hex', p.x, p.y, p.z, .7, 2.9, '#FF6DB4', { s1: 1.9, add: .8, vr: -1.2 }); f.p('rune', p.x, this.fx.gy(p.x, p.z), p.z, .8, 1.6, '#C04BFF', { s1: 3, flat: 1, vr: 1.4 }); f.p('glow', p.x, p.y, p.z, .3, 2.6, '#FF4FD0', {}); f.bits(E, p.x, p.y, p.z, 12, 3.4) }
    sprout(u) { const p = this.mid(u), f = this.fx, E = FV.FXEL.GR, y = f.gy(p.x, p.z); f.p('rune', p.x, y, p.z, .9, .8, E.c, { s1: 2.8, flat: 1, vr: .8 }); f.ring(p.x, y, p.z, .5, 2.6, .5, E.l); f.bits(E, p.x, .5, p.z, 16, 3.8, { up: 1.3 }); for (let i = f.n(7); i--;) f.p('glow', p.x + (Math.random() - .5) * 1.1, .3, p.z + (Math.random() - .5) * .7, .8, .22, E.l, { v: V(0, 1.4 + Math.random() * 1.8, 0), s1: .05 }) }
    // ตัวละครบนฉากให้ตรงกับกติกา
    sync(snap) {
      this.syncBlocks(); const live = new Set(), B = ['battle', 'siege', 'over', 'end'].includes(this.E.phase); for (const S of this.E.sides) for (const u of [S.vg, ...(B ? S.live : S.field), ...(S.mate && !(B && S.mate.lead) ? [S.mate] : [])]) { if (!u || B && u.vg && S.vgOut && !S.live.includes(u)) continue; live.add(u.uid); let a = this.actors.get(u.uid); if (a && a.dying) { a.dispose(); this.actors.delete(u.uid); a = null } if (!a) { a = u.c.boss ? new FV.Boss3D(this, u) : new Actor(this, u); this.actors.set(u.uid, a); if (!snap && this.quiet !== u.uid && !u.c.boss) this.land(a) } else if (snap) a.pos.copy(a.goal()) }
      for (const [k, a] of this.actors) if (!live.has(k) && !a.dying) { a.dispose(); this.actors.delete(k) }
    }
    land(a, h = 3.4) { a.lift = h; return this.tween(280, t => { a.lift = h * (1 - t) }, ease.in).then(() => { a.lift = 0; a.squash = 1; this.puff(V(a.pos.x, a.gy, a.pos.z)) }) }
    actor(u) { return this.actors.get(u.uid) }
    // จุดเหนือหัวสไปรต์ ใช้วางป้ายไม่ให้บังตัว
    head(a) { return this.project(V(0, a.tall || SPR * .83, 0).applyMatrix4(a.pivot.matrixWorld)) }
    vanish(a) { a.dying = false; if (this.actors.get(a.u.uid) === a) this.actors.delete(a.u.uid); a.dispose() }

    // ---------- ไฮไลต์ช่องวาง

    // ---------- ของตก
    dropItem(it) {
      const X = this.X(it.x), Z = wz(it.z), gy = this.props ? this.props.height(X, Z) : 0, L = { it, gy, X, Z, y: 8, sq: 0, m: new T.Mesh(this.geoItem, MB({ map: this.fxT[it.kind], transparent: true, depthWrite: false })), sh: new T.Mesh(this.geoBlob, MB({ color: C.ink, transparent: true, opacity: 0, depthWrite: false })), rg: new T.Mesh(this.geoRing, MB({ color: C.yellow, transparent: true, opacity: 0, depthWrite: false })) };
      L.m.renderOrder = 19; for (const [o, n] of [[L.sh, 8], [L.rg, 9]]) { o.rotation.x = -Math.PI / 2; o.renderOrder = n; o.position.set(X, gy + (n === 8 ? .14 : .145), Z) } this.scene.add(L.m, L.sh, L.rg); this.loot.set(it.id, L);
      this.tween(480, t => { L.y = 8 * (1 - t) }, ease.in).then(() => { L.y = 0; L.sq = 1; this.puff(V(X, gy, Z)); this.shake = Math.max(this.shake, .08) });
    }
    itemPos(it) { return V(this.X(it.x), 1.5, wz(it.z)) }
    offItem(it) { const L = this.loot.get(it.id); if (!L) return; this.loot.delete(it.id); this.scene.remove(L.m, L.sh, L.rg); for (const o of [L.m, L.sh, L.rg]) o.material.dispose() }
    clearLoot() { for (const L of [...this.loot.values()]) this.offItem(L.it) }
    takeItem(it, hex) { this.offItem(it); const p = V(this.X(it.x), .9, wz(it.z) + .1), f = this.fx; f.p('glow', p.x, p.y, p.z, .28, 1.2, '#FFE27A', { s1: 2.6 }); f.p('ring', p.x, p.y, p.z, .36, .6, hex, { s1: 2.8, er: .5 }); for (let i = f.n(12); i--;) f.p('glint', p.x + (Math.random() - .5) * .8, p.y + (Math.random() - .3) * .5, p.z, .5 + Math.random() * .4, .5, i % 2 ? '#FFE27A' : '#FFFFFF', { v: V((Math.random() - .5) * 1.6, 1.5 + Math.random() * 2, 0), s1: .1, dr: 2, r: Math.random() * 2 }) }
    stepItems(d) {
      for (const L of this.loot.values()) {
        L.sq = Math.max(0, L.sq - d * 4); const last = L.it.left < 4 && Math.sin(this.time * 14) > .2 ? .35 : 1, up = Math.min(1, L.y / 6), s = .88 * (1 + Math.sin(this.time * 3 + L.Z) * .03);
        L.m.position.set(L.X, L.gy + .12 + .56 + L.y + (L.y ? 0 : Math.abs(Math.sin(this.time * 2.4 + L.Z)) * .1), L.Z); L.m.quaternion.copy(this.cam.quaternion); L.m.scale.set(s * (1 + L.sq * .25), s * (1 - L.sq * .3), 1); L.m.material.opacity = last;
        L.sh.scale.setScalar(.66 * (1 - up * .5)); L.sh.material.opacity = .55 * (1 - up); L.rg.scale.setScalar(.74 + (this.time * .8 % 1) * .3); L.rg.material.opacity = L.y ? 0 : 1 - this.time * .8 % 1;
      }
    }

    // ---------- เอฟเฟกต์
    // จุดเรียกเดิมของฉากอื่น แปลงเป็นอนุภาคหนึ่งตัว
    add(tx, pos, size, ms, o = {}) { const L = o.line !== undefined, f = this.fx, q = f.p(typeof tx === 'string' ? tx : 'glow', pos.x, o.flat ? Math.max(pos.y, f.gy(pos.x, pos.z)) : pos.y, pos.z, ms / 1000, size, o.color || '#FFFFFF', { v: o.vel ? o.vel.clone() : null, flat: o.flat, s1: size * (o.grow || 1), r: L ? o.line : o.rot || 0, w: L ? o.w : 1, h: L ? o.h * 3.4 : 1, h1: L && !o.still ? 0 : undefined, add: tx === 'smoke' ? 0 : .92, er: tx === 'smoke' ? .7 : tx === 'ring' ? .4 : 0, still: o.still }); return { position: q ? q.p : V(0, 0, 0) } }
    puff(p) { const f = this.fx, y = Math.max(f.gy(p.x, p.z), p.y > .12 ? p.y + .05 : 0); f.p('dust', p.x, y, p.z, .55, .8, '#cfc8bc', { s1: 3, flat: 1, er: .35, al: .75, r: Math.random() * 6 }); f.smoke(p.x, y + .1, p.z + .1, 5, .7, '#cfc8bc', { t: .55, v: 1.7, up: .5, al: .5 }) }
    impact(p, kind = 'star', big = 1) { const E = kind === 'blue' ? FV.FXEL.TI : kind === 'red' ? FV.FXEL.CI : { ...FV.FXEL.CI, c: '#FFC22A', l: '#FFF2B0' }, f = this.fx; f.hit(p.x, p.y, p.z, E, big * 1.5); f.p('glow', p.x, p.y, p.z, .22, 4.4 * big, E.c, { s1: 3 * big, al: .7 }); f.spark(p.x, p.y, p.z, 16 * big, 10, E.l, 1.3); f.bits(E, p.x, p.y, p.z, 12 * big, 5.5) }
    dash(p, dir, n = 9) { const f = this.fx; for (let i = f.n(n); i--;) f.p('line', p.x - dir * (1 + Math.random() * 2.4), .45 + Math.random() * 1.7, p.z + (Math.random() - .5), .26, 1.6 + Math.random() * 1.8, i % 2 ? '#BFEFFF' : '#FFFFFF', { r: dir > 0 ? 0 : Math.PI, h: .07, v: V(dir * 7, 0, 0), al: .75 }); f.smoke(p.x - dir * .6, .3, p.z, 4, .8, '#cfc8bc', { t: .6, al: .5 }) }
    mid(u) { const a = this.actor(u); return a ? V(a.pos.x + a.off.x, (a.tall ? 1.7 : 1.1) + a.gy, a.pos.z + a.off.z + .1) : V(0, 1, 0) }

    // ตำแหน่งซ้ายขวาของเสียง กลางสนามอยู่ตรงกลางหู
    ear(x) { return x / (BX + 2) * .6 }
    // ---------- การปะทะสดบนสนาม
    swing({ u, t, b: bk, far, heavy }) {
      const a = this.actor(u); if (!a || a.held) return; const f = this.fx, E = f.el(u.S); a.holdAt = undefined; a.play('attack'); if (a.tall) return void this.wait(300).then(() => { const e = bk ? this.midB(bk) : this.mid(t); f.hit(e.x, e.y, e.z + .2, E, 1.9); FV.Sfx.hit(); f.ring(e.x, f.gy(e.x, e.z), e.z, .8, 3.8, .45, E.l); f.smoke(e.x, .4, e.z, 6, 1.3, '#a59b8d', { v: 2 }); this.shake = Math.max(this.shake, .16) });
      if (!far) {
        const d = a.flip; this.tween(420, k => { a.off.x = d * a.face * .3 * Math.sin(Math.max(0, k * 1.5 - .45) * Math.PI / 1.05) * (k < .98 ? 1 : 0) }, ease.lin).then(() => { a.off.x = 0 }); if (heavy) for (let i = f.n(6); i--;) { const p = this.mid(u), g = Math.random() * 6.28; f.p('line', p.x + Math.cos(g) * 1.2, p.y + Math.sin(g) * 1.1, p.z, .24, .7, E.l, { r: g + Math.PI, h: .1, v: V(-Math.cos(g) * 4, -Math.sin(g) * 4, 0) }) }
        this.wait(210).then(() => { if (a.dying) return; const s = this.mid(u), e = bk ? this.midB(bk) : this.mid(t), q = e.x >= s.x ? 1 : -1, x = s.x + (e.x - s.x) * .62, z = Math.max(s.z, e.z) + .25; a.cut = !a.cut; f.slash(x, 1.15 + a.gy, z, E, q, heavy ? 2.9 : 2.15, a.cut); FV.Sfx.cut(this.ear(x), heavy) }); return;
      }
      this.wait(300).then(() => {
        const b = bk || this.actor(t); if (!b || a.dying) return; const s = V(a.pos.x + a.flip * a.face * .7, .95 + a.gy, a.pos.z + .12), e = bk ? this.midB(bk) : this.mid(t); f.p('glow', s.x, s.y, s.z, .12, 1.5, E.l, { s1: .8 }); f.p('glint', s.x, s.y, s.z, .14, 1, E.l, { s1: 1.5, r: Math.random() * 6 }); f.lit(s.x, s.z, E.c, 1.9, .18, .4); FV.Sfx.cast(this.ear(s.x), u.S.team, .5); this.shoot(s, e, far, E, heavy ? 1.5 : u.role === 'S' ? .8 : 1);
      });
    }
    // กระสุนมีหัวสว่าง หางแสง และเศษธาตุร่วงตามทาง
    shoot(s, e, far, E, k = 1, arc = 0) {
      const f = this.fx, A = this.project(s), B = this.project(e), an = -Math.atan2(B.y - A.y, B.x - A.x), o = { still: 1 }, c = Math.cos(an), n = Math.sin(an), R = Math.random, b = E.bit, T = far + .03, h = [f.p('glow', s.x, s.y, s.z, T, 1.15 * k, E.c, o), f.p('line', s.x, s.y, s.z, T, 1.7 * k, E.c, { ...o, r: an, h: .2 }), f.p('line', s.x, s.y, s.z, T, 1.05 * k, E.l, { ...o, r: an, h: .12 }), b === 'drop' ? f.p('drop', s.x, s.y, s.z, T, .4 * k, '#BFE9FF', { ...o, r: an - Math.PI / 2, h: 1.5, hot: '#FFFFFF' }) : b === 'shard' ? f.p('shard', s.x, s.y, s.z, T, .55 * k, E.l, { ...o, vr: 9, hot: '#FFFFFF' }) : null, f.p('glow', s.x, .2, s.z, T, 1.9 * k, E.c, { ...o, flat: 1, al: .35 })], off = [0, .55, .32, 0, 0]; let last = 0; const gap = Math.max(.035, .5 * k / Math.max(1, s.distanceTo(e))) / Math.max(.5, f.q);
      return this.tween(far * 1000, t => {
        const x = s.x + (e.x - s.x) * t, y = s.y + (e.y - s.y) * t + Math.sin(t * Math.PI) * arc, z = s.z + (e.z - s.z) * t; h.forEach((q, i) => q && q.p.set(x - c * off[i] * k, i === 4 ? f.gy(x, z) + .01 : y - n * off[i] * k, z));
        if (t - last > gap) { last = t; const j = () => (R() - .5) * .14 * k; if (b === 'flame' || b === 'shard') f.p('flame', x + j(), y + .12 + j(), z, .32 + R() * .14, .62 * k, E.c, { s1: 1 * k, r: an + Math.PI / 2 + (R() - .5) * .9, f0: .22 + R() * .15, tint: b === 'shard' ? '#2a1440' : undefined }); else if (b === 'drop' && R() < .6) f.p('smoke', x + j(), y + j(), z, .34, .45 * k, '#DDF2FB', { s1: .8 * k, f0: .4, al: .4, r: R() * 6 }); else f.p('glow', x + j(), y + j(), z, .28, .34 * k, E.c, { s1: .05, al: .8 }); if (R() < .7) f.bits(E, x, y, z, 1, .9, { k: .75 }) }
      }, ease.lin);
    }

    midB(b) { const o = this.props && this.props.of(b); return o ? V(o.x, .8, o.z + b.h * .35) : V(this.X(b.x || 10), .8, wz(b.z || ZC)) }
    spark(a, t, v) { const b = this.actor(t); if (!b) return; b.flash = .8; b.squash = Math.max(b.squash, .6); const p = this.mid(t); if (b.tall) { p.x += (Math.random() - .5) * 1.3; p.y += (Math.random() - .4) * 1.4 } if (b.tall && this.time - (b.lh || 0) < .09) return; b.lh = this.time; this.fx.hit(p.x, p.y, p.z + .2, this.fx.el(a && a.S || t.S.foe), b.tall ? .7 : v >= 4000 ? 1.35 : .9); if (v >= 7000) this.shake = Math.max(this.shake, .1) }
    boost(u, o) { const a = this.actor(u), b = this.actor(o); if (!a || !b) return; a.holdAt = undefined; a.play('attack'); const s = this.mid(u), e = this.mid(o), f = this.fx, E = { ...FV.FXEL.GR, bit: 'glint', s: [.12, .3], g: 0 }; for (let i = 0; i < 2; i++) this.wait(i * 90).then(() => this.shoot(s, e, .32, E, .6, i ? -.35 : .5)); this.wait(330).then(() => { const y = f.gy(e.x, e.z); f.ring(e.x, y, e.z, .8, 2.3, .5, E.c); f.p('glow', e.x, e.y, e.z, .35, 1.4, E.c, { s1: 2.6, al: .7 }); for (let i = f.n(6); i--;) f.p('line', e.x + (Math.random() - .5) * .9, .3 + Math.random() * .4, e.z + .2, .55, .8, E.l, { r: Math.PI / 2, h: .09, v: V(0, 2.4, 0) }) }) }

    // สกิลมานา แต่ละบทบาทใช้สีและรูปทรงของตัวเอง
    cast({ u, hit, far, c }) {
      const a = this.actor(u); if (!a || a.held || a.tall) return; const f = this.fx, E = f.el(u.S), col = FV.ROLE[u.role].col, role = u.role === 'V' ? 'F' : u.role, p = this.mid(u), y = f.gy(p.x, p.z), rnd = Math.random; a.holdAt = undefined; a.play('attack'); const px = this.ear(p.x); if (role === 'R') FV.Sfx.charge(px); else this.wait(role === 'F' ? 90 : 0).then(() => FV.Sfx.skill(px, role, u.S.team)); f.p('rune', p.x, y, p.z, .95, 1.2, col, { s1: 2.7, flat: 1, vr: 1.6, fi: .12 }); f.p('glow', p.x, p.y, p.z, .4, 1.4, col, { s1: 3, al: .75 });
      if (u.role === 'T') { f.dome(a, col, 1.35, 1.25); for (const d of [0, .14]) f.ring(p.x, y, p.z, 1.2, 5, .6, col, { late: d, al: .6 }); f.smoke(p.x, .3, p.z, 5, 1, '#cfc8bc', { v: 2.6, t: .6 }); for (const e of hit) { const q = this.mid(e), g = f.gy(q.x, q.z); f.p('rune', q.x, g, q.z, .7, 2.2, '#FFFFFF', { s1: 1.1, flat: 1, vr: -3, al: .8 }); f.p('line', q.x, q.y + 1.1, q.z, .5, .8, col, { r: -Math.PI / 2, h: .3, v: V(0, -1.2, 0) }) } }
      else if (role === 'F') this.wait(170).then(() => { const g = y + .55; for (let i = 0; i < 3; i++) f.p('slash', p.x, g + i * .16, p.z, .42, 4.2 - i * .5, [E.c, E.l, '#FFFFFF'][i], { flat: 1, r: i * 2.1, vr: -15, er: .3, late: i * .035 }); f.ring(p.x, y, p.z, 1.4, 4.4, .42, E.c); f.bits(E, p.x, .8, p.z, 18, 5.5, { w: .9, up: .35 }); for (let i = f.n(10); i--;) { const k = rnd() * 6.28; f.p('line', p.x + Math.cos(k) * 1.1, .6 + rnd() * .5, p.z + Math.sin(k) * .9, .3, 1.1, E.l, { v: V(Math.cos(k) * 6, .5, Math.sin(k) * 4), r: Math.atan2(-Math.sin(k) * .8, Math.cos(k)), h: .12, dr: 3 }) } this.shake = Math.max(this.shake, .1) });
      else if (u.role === 'R') {
        const s = V(a.pos.x + a.flip * a.face * .7, 1 + a.gy, a.pos.z + .12); for (let i = f.n(14); i--;) { const g = rnd() * 6.28, r = .9 + rnd() * .9; f.p('line', s.x + Math.cos(g) * r, s.y + Math.sin(g) * r, s.z, .28, .7, i % 2 ? E.l : col, { r: g + Math.PI, h: .1, v: V(-Math.cos(g) * r * 3.4, -Math.sin(g) * r * 3.4, 0) }) } f.p('glow', s.x, s.y, s.z, .32, .4, E.l, { s1: 1.9, still: 1 });
        this.wait(300).then(() => { const e = hit[0], b = this.actor(e); if (!b || a.dying) return; FV.Sfx.skill(px, 'R', u.S.team); const q = this.mid(e), A = this.project(s), B = this.project(q), an = -Math.atan2(B.y - A.y, B.x - A.x), m = s.clone().add(q).multiplyScalar(.5), len = s.distanceTo(q) * 1.12; for (const [w, k, t, z] of [[E.d, .9, .34, .5], [E.c, .55, .3, .34], ['#FFFFFF', .24, .22, .2]]) f.p('glow', m.x, m.y, m.z, t + far, len * 1.25, w, { r: an, h: k * 1.3 / len, h1: .02, late: far * z * .3, al: .95 }); this.shoot(s, q, far, E, 1.9).then(() => { FV.Sfx.slam(this.ear(q.x), u.S.team); f.hit(q.x, q.y, q.z + .2, E, 2); f.p('glint', q.x, q.y, q.z + .2, .34, 2.4, '#FFFFFF', { s1: 4, r: rnd() }); f.ring(q.x, f.gy(q.x, q.z), q.z, .6, 3, .45, E.c); this.shake = Math.max(this.shake, .14) }) });
      }
      else for (const [o, k] of [[hit[0], '#5CFF9A'], [c, '#5AB8FF']]) { if (!o || !this.actor(o)) continue; const e = this.mid(o), g = f.gy(e.x, e.z); if (o !== u) this.shoot(p, e, .28, { ...E, c: k, l: '#FFFFFF', bit: 'glint', s: [.1, .25], g: 0 }, .9, .7); this.wait(260).then(() => { f.p('rune', e.x, g, e.z, .9, .8, k, { s1: 2.3, flat: 1, vr: 1.2 }); f.p('glow', e.x, e.y, e.z, .6, 1.6, k, { s1: 2.8, al: .6 }); for (let i = f.n(8); i--;) f.p(k === '#5CFF9A' && i % 2 ? 'plus' : 'glint', e.x + (rnd() - .5) * 1.2, .35 + rnd() * .5, e.z + .25, .75 + rnd() * .35, .2 + rnd() * .22, i % 3 ? k : '#FFFFFF', { v: V((rnd() - .5) * .4, 1.3 + rnd() * 1.3, 0), late: rnd() * .25, s1: .1, fi: .15 }) }) }
    }
    // ของวางที่ทำงานเอง
    gun(d) { const o = this.props && this.props.of(d.b); if (!o) return; const E = { ...FV.FXEL.CI, c: '#FFB43A', l: '#FFF3C4', bit: 'glint', s: [.06, .14], g: 0 }, e = this.mid(d.t), r = Math.atan2(e.z - o.z, e.x - o.x), s = V(o.x + Math.cos(r) * .85, .9, o.z + Math.sin(r) * .85); o.kick = 1; o.aim = r; this.fx.p('glow', s.x, s.y, s.z, .12, 1.3, E.l, { s1: 1.8 }); this.fx.p('glint', s.x, s.y, s.z, .09, 1.1, E.l, { r: Math.random() * 6 }); this.fx.p('smoke', s.x, s.y + .1, s.z, .5, .5, '#cfc8bd', { s1: 1, f0: .3, al: .4, v: V(0, .6, 0) }); this.fx.lit(s.x, s.z, E.c, 1.6, .1, .5); FV.Sfx.gun(this.ear(s.x)); this.shoot(s, e, d.far, E, .75) }
    shock(d) { const o = this.props && this.props.of(d.b); if (!o) return; const f = this.fx, y = f.gy(o.x, o.z); f.ring(o.x, .2, o.z, .8, 6.6, .4, '#7DE3FF'); f.p('glow', o.x, 1, o.z, .3, 3, '#7DE3FF', { s1: 5 }); for (const u of d.L) { const p = this.mid(u), n = 4; for (let i = 0; i < n; i++) { const k = (i + .5) / n; f.p('bolt', o.x + (p.x - o.x) * k, 1 + (p.y - 1) * k, o.z + (p.z - o.z) * k, .2 + Math.random() * .1, 1.7, '#6FC8FF', { r: Math.atan2(p.x - o.x, 1) + (Math.random() - .5) * .5, late: i * .015, fl: .7, still: 1 }) } f.p('bolt', p.x, p.y, p.z + .2, .3, 1.9, '#8FD8FF', { r: Math.random() * 3, fl: .8, still: 1 }); f.spark(p.x, p.y, p.z + .2, 4, 6, '#9BE0FF'); f.lit(p.x, p.z, '#5CC4FF', 2.6, .28, .6) } FV.Sfx.zap(this.ear(o.x)) }
    aid(d) { const e = this.mid(d.u), o = this.props && this.props.of(d.b); this.fx.p('plus', e.x + (Math.random() - .5) * .6, 1.1, e.z + .25, .8, .26, '#5CFF9A', { v: V(0, 1.3, 0), s1: .16, fi: .15 }); if (o) this.fx.ring(o.x, .19, o.z, 1, 5, .7, '#5CFF9A', { al: .22 }) }
    // ---------- ท่าของบอส
    btell(d) { const a = this.actor(d.u), f = this.fx; if (!a || !a.tall) return; a.tell(d); const s = this.flip ? -1 : 1, x = d.dx !== undefined ? a.pos.x : this.X(d.x), z = d.dz !== undefined ? a.pos.z : wz(d.z); f.tell(x, .2, z, d.k === 'ram' ? 2 : d.k === 'boiler' ? 1 : 0, d.r, d.k === 'ram' ? 1.5 : 1.25, (d.dx || 0) * s, d.dz || 0, '#FF3B1F', d.t); FV.Sfx.warn() }
    bhit(d) {
      const a = this.actor(d.u), f = this.fx, E = FV.FXEL.boss; if (!a || !a.tall) return; a.strike(d); if (d.k === 'ram') { this.shake = Math.max(this.shake, .3); f.smoke(a.pos.x, .4, a.pos.z, 12, 1.8, '#a49a8c', { v: 2.4 }); FV.Sfx.whoosh(); return }
      if (d.k === 'boiler') { const dx = d.dx * (this.flip ? -1 : 1), dz = d.dz, n = 34; for (let i = 0; i < f.n(n); i++) this.wait(i / f.n(n) * 1500).then(() => { if (a.dying) return; const g = Math.atan2(dz, dx) + (Math.random() - .5) * .75, v = 5 + Math.random() * 3; f.p('smoke', a.pos.x + dx * 1.7, 1.5 + Math.random() * .5, a.pos.z + dz * 1.7, .9, .9, '#EEF5F8', { v: V(Math.cos(g) * v, -.8 + Math.random() * .6, Math.sin(g) * v), dr: .9, s1: 3.2, er: .7, add: .12, al: .75, r: Math.random() * 6, vr: 1 }); if (i % 3 === 0) f.p('glow', a.pos.x + dx * 1.6, 1.7, a.pos.z + dz * 1.6, .2, 1.4, '#FFB46A', { s1: 2 }) }); FV.Sfx.steam(this.ear(a.pos.x)); return }
      const x = this.X(d.x), z = wz(d.z), b = d.k === 'crane' ? 1 : 1.5, go = () => { f.p('burn', x, .2, z, 5, 3.4 * b, '#14100e', { flat: 1, add: 0, al: .75, r: Math.random() * 6 }); for (const [s, t] of [[3.5, .4], [6, .55]]) f.ring(x, .21, z, 1, s * b, t, E.l); f.hit(x, .9, z, E, 2); f.p('dust', x, .22, z, 1.2, 2, '#B3A695', { s1: 8 * b, flat: 1, er: .4, al: .9 }); f.smoke(x, .4, z, 12, 1.7 * b, '#a49a8c', { v: 3.6, t: 1 }); if (this.props) this.props.spray(V(x, .4, z), '#8d8378', 26, 5.5, .8); this.shake = Math.max(this.shake, .62); FV.Sfx.boom(this.ear(x)) }; d.k === 'crane' ? this.wait(130).then(go) : go();
    }

    // ---------- ฉากแวนการ์ดบุกป้อม
    // แวนการ์ดฝั่งที่เหลือวิ่งข้ามสนามไปหน้าป้อม ฝั่งที่ยูนิตหมดถอยเข้าป้อม
    async windup(x) {
      this.zoomOff(); this.sync(); const a = this.actor(x.A), t = this.actor(x.T); if (!a) return; const d = a.flip; a.held = true; if (t) t.held = true; a.from = a.pos.clone(); a.face = 1; const gy = a.gy;
      this.camTo(V(d * (BX - 2.6), 6.8, 15.8), V(d * (BX + .7), 1.7, -.6), 1150, ease.io, 31); this.dash(a.pos, d); a.play('walk'); const f = a.pos.clone(), to = V(d * (BX + 1.1), .12, .35), q = t && t.pos.clone(); if (t) this.tween(520, k => { t.pos.x = q.x + d * 1.5 * k; t.alpha = 1 - k });
      await this.tween(1000, k => { a.pos.lerpVectors(f, to, k); a.lift = Math.abs(Math.sin(k * Math.PI * 4)) * .22; a.gy = gy * (1 - k) }, ease.io); a.lift = 0; a.play('attack'); a.holdAt = 1; await this.wait(150);
    }
    async clash(x) {
      const a = this.actor(x.A); if (!a) return; const d = a.flip, s = a.pos.clone(), p = V(d * (BX + 2.7), 1.5, .5); a.holdAt = undefined; a.at = 255;
      if (x.hit) { this.dash(a.pos, d, 7); await this.tween(110, k => { a.pos.x = s.x + d * .9 * k }, ease.in); a.holdAt = 3; this.impact(p, d > 0 ? 'blue' : 'red', 1.7); this.impact(V(p.x, 2.6, -1.2), 'star', 1); this.shake = .55; FV.Sfx && FV.Sfx.hit(1); this.freeze = .09; this.quake(d > 0 ? 1 : 0) }
      else { await this.wait(90); this.add(this.fxT.hex, p, 4.4, 520, { grow: 1.12, order: 42 }); this.shake = .12; FV.Sfx && FV.Sfx.block(); this.tween(260, k => { a.pos.x = s.x - d * 1.2 * k }) } await this.wait(420); a.holdAt = undefined;
    }
    // ป้อมสะเทือนและเศษฝุ่น
    quake(side) { const g = this.forts && this.forts[side], k = side ? 1 : -1; for (let i = 0; i < 6; i++) this.puff(V(k * (BX + 2 + Math.random()), 0, (Math.random() - .5) * 6)); if (!g) return; const x = g.position.x; this.tween(520, t => { g.position.x = x + Math.sin(t * 40) * .09 * (1 - t); g.rotation.z = -k * Math.sin(t * Math.PI) * .018 }, ease.lin).then(() => { g.position.x = x; g.rotation.z = 0 }) }
    async back(x) {
      const a = this.actor(x.A), t = this.actor(x.T), c = this.VIEWS.battle; if (this.view === 'battle') this.camTo(c.p, c.l, 620, ease.io, c.f); if (!a) return; const s = a.pos.clone(), h = a.goal(); a.play('walk'); await this.tween(480, k => { a.pos.lerpVectors(s, h, k); a.lift = Math.sin(k * Math.PI) * 1.6 }, ease.io); a.play('idle'); a.lift = 0; a.held = false; if (t) { t.held = false; t.pos.copy(t.goal()); t.alpha = 1 }
    }
    // ล้มแล้วสลายเป็นธาตุของทีม วิญญาณลอยขึ้น
    async retire(u) {
      const a = this.actor(u); if (!a || a.dying) return; a.dying = true; FV.Sfx && FV.Sfx.down(); const p = this.mid(u), f = this.fx, E = f.el(u.S);
      if (a.tall) { for (let i = 0; i < 6; i++) this.wait(i * 190).then(() => { const x = p.x + (Math.random() - .5) * 2, y = .6 + Math.random() * 2.6, z = p.z + (Math.random() - .5) * 1.2; f.p('boom', x, y + .6, z + .2, 1.2, 2.9, '#FF7A22', { s1: 3.9, r: (Math.random() - .5) * 2 }); f.p('glow', x, y, z + .2, .14, 4, '#FFE2A8', { s1: 2.6 }); f.spark(x, y, z + .2, 9, 9, '#FFB45A'); f.lit(x, z, '#FF8A2E', 6, .4, .6); this.shake = Math.max(this.shake, .35); FV.Sfx.boom(this.ear(x)) }); await this.tween(1250, k => { a.off.x = (Math.random() - .5) * .09; a.lift = -k * .5 }, ease.lin); if (this.props) this.props.boom(p.x, p.z); await this.tween(260, k => { a.alpha = 1 - k; a.lift = -.5 - k }); if (a.dying) this.vanish(a); return }
      f.p('glow', p.x, p.y, p.z, .3, 1.6, E.l, { s1: 3.6 }); f.ring(p.x, f.gy(p.x, p.z), p.z, .8, 3.6, .5, E.c); f.bits(E, p.x, p.y, p.z, 20, 4.4, { h: 1.2, w: .4 }); f.smoke(p.x, .4, p.z, 5, 1, E.puff, { al: .55 }); for (let i = f.n(7); i--;) f.p('glow', p.x + (Math.random() - .5) * .7, .6 + Math.random(), p.z, 1 + Math.random() * .5, .28, E.l, { v: V((Math.random() - .5) * .5, 1.6 + Math.random() * 1.6, 0), s1: .05, late: Math.random() * .25 });
      await this.tween(360, k => { a.off.x = -a.flip * k * .7; a.lift = k * .5; a.flash = .6 * k; a.alpha = 1 - k }); if (a.dying) this.vanish(a);
    }
    async ride(S) { const i = this.vs(S), p = V(i ? VX : -VX, 0, 0), f = this.fx, E = f.el(S); this.shake = .25; f.p('rune', p.x, .2, p.z, 1.3, 1.6, E.c, { s1: 5, flat: 1, vr: 1.1, fi: .1 }); f.p('rune', p.x, .21, p.z, 1.1, 1, E.l, { s1: 3.2, flat: 1, vr: -1.8, late: .1 }); for (const d of [0, .16, .32]) f.ring(p.x, .22, p.z, 1, 6, .7, E.l, { late: d }); f.bits(E, p.x, .8, p.z, 30, 5, { up: 1.4, w: .8 }); for (let k = f.n(26); k--;) { const g = Math.random() * 6.28, r = .5 + Math.random() * .9; f.p('line', p.x + Math.cos(g) * r, .2, p.z + Math.sin(g) * r * .7, .7, 1.4, k % 2 ? E.l : '#FFFFFF', { r: Math.PI / 2, h: .06, v: V(0, 5 + Math.random() * 5, 0), late: Math.random() * .5 }) } this.pillar(p, .2, E.c, 1.15, 1.7); this.fx.lit(p.x, p.z, E.c, 7, 1, .5); await this.wait(1000) }
    glow(u, col) { const a = this.actor(u); if (!a) return; const p = this.mid(u), f = this.fx, c = col || '#FFD84A'; f.ring(p.x, f.gy(p.x, p.z), p.z, .9, 2.6, .5, c); f.p('glow', p.x, p.y, p.z, .4, 1.8, c, { s1: 3, al: .7 }); for (let i = f.n(6); i--;) f.p('glint', p.x + (Math.random() - .5) * 1.1, .4 + Math.random() * .9, p.z + .2, .6, .4, i % 2 ? c : '#FFFFFF', { v: V(0, 1.6 + Math.random(), 0), s1: .1, late: Math.random() * .15 }) }

    // f คืน [ความเข้ม, สี] ของแต่ละช่อง
    hiCells(f) { this.hl.forEach((h, i) => { const q = f && f(i), o = q ? q[0] : 0; h.material.opacity = o; if (q) h.material.color.set(q[1]); h.visible = o > 0; if (o > 0) { const p = this.cellPos(0, i), k = this.props && this.props.terr(i % COLS, Math.floor(i / COLS)) === 'H'; h.position.y = p.y + .01 + (k ? FV.Props.HI + .02 : .025) } }) }
    // จุดบนพื้น: ฝั่ง ช่อง และพิกัด
    pick(nx, ny) {
      this.ray.setFromCamera(new T.Vector2(nx * 2 - 1, 1 - ny * 2), this.cam); const p = this.ray.ray.intersectPlane(this.ground || (this.ground = new T.Plane(V(0, 1, 0), -.12)), V(0, 0, 0)); if (!p) return null; const z = p.z / LZ + ZC, lane = Math.floor(z + .5), x = p.x / CW + LEN / 2; if (lane < 0 || lane >= LANES || x < -1.8 || x > LEN + 1.8) return null;
      if (x < 0) return { side: 0, base: true, x: 0, z }; if (x >= LEN) return { side: 1, base: true, x: LEN, z }; const side = x < LEN / 2 ? 0 : 1, col = Math.floor(side ? LEN - x : x); return { side, z, slot: lane * COLS + Math.min(COLS - 1, col), x };
    }
    // จุดบนพื้นแบบไม่จำกัดขอบสนาม และสิ่งของที่ชี้โดน
    floor(nx, ny) { this.ray.setFromCamera(new T.Vector2(nx * 2 - 1, 1 - ny * 2), this.cam); return this.ray.ray.intersectPlane(this.ground || (this.ground = new T.Plane(V(0, 1, 0), -.12)), V(0, 0, 0)) }
    pickBlock(nx, ny) { if (!this.props) return null; this.ray.setFromCamera(new T.Vector2(nx * 2 - 1, 1 - ny * 2), this.cam); return this.props.pick(this.ray.ray) }
    // เลือกยูนิตจากตัวสไปรต์ ไม่ใช่แค่พื้นช่อง
    pickUnit(nx, ny) { let best = null, bd = 1e9; for (const a of this.actors.values()) { if (a.alpha < .5 || a.dying || a.tall) continue; const f = this.project(V(a.pos.x, a.pos.y + a.gy, a.pos.z)), t = this.project(V(a.pos.x, a.pos.y + a.gy + (a.u.vg ? 2.7 : 2.1), a.pos.z)), hh = Math.max(40, Math.abs(f.y - t.y)), x = nx * 1920, y = ny * 1080; if (y < f.y + 16 && y > t.y - 4 && Math.abs(x - f.x) < hh * .45) { const d = Math.abs(x - f.x) - f.y * .4; if (d < bd) { bd = d; best = a.u } } } return best }
    // จุดยืนบนช่อง รวมความสูงของพื้น
    foot(side, i) { const p = this.cellPos(side, i); if (this.props) p.y += this.props.height(p.x, p.z); return p }
    project(v) { const p = v.clone().project(this.cam); return { x: (p.x + 1) * 960, y: (1 - p.y) * 540 } }

    resize(w, h) { this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix() }
    render(dt) {
      if (this.freeze > 0) { this.freeze -= dt; dt *= .08 } const d = dt * this.speed; this.time += d;
      const tw = this.tw; this.tw = []; for (const w of tw) { w.t += d; const k = Math.min(1, w.t / w.d); w.f(w.e(k)); if (k < 1) this.tw.push(w); else w.res() }
      this.arena.step(d, this.time, this.view !== 'prep' || this.cp.y < 9); this.shake *= Math.pow(.0025, dt); this.stepZoom(dt); const q = this.shake / this.uz; if (q > .002) { this.cam.position.x += (Math.random() - .5) * q; this.cam.position.y += (Math.random() - .5) * q; this.cam.updateMatrixWorld() }
      const dir = V(0, 0, 0); this.cam.getWorldDirection(dir); const yaw = Math.atan2(-dir.x, -dir.z), pitch = Math.asin(-dir.y); for (const a of this.actors.values()) a.update(d, yaw, pitch); this.stepItems(d); if (this.onFrame) this.onFrame(dt);
      this.fx.step(d); if (this.gst) this.gst.update(d);
      this.r.render(this.scene, this.cam);
    }
  }
  FV.PLACES = { station: { th: 'ชานชาลากลาง', en: 'CENTRAL PLATFORM' }, pier: { th: 'ท่าเรือหมอก', en: 'TIDE HARBOR' }, garden: { th: 'สวนหลังเมือง', en: 'GROVE GARDEN' }, depot: { th: 'โรงซ่อมรถ', en: 'CINDER DEPOT' }, terminal: { th: 'สถานีปลายทาง', en: 'LAST STOP' } };
  FV.Stage = Stage; FV.V = V;
})();
