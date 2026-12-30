// ฉาก 3D ของสถานีและสไปรต์ 2D (Three.js)
(function () {
  const FV = window.FV, T = window.THREE;
  const C = { ink: '#020A26', navy: '#071647', royal: '#0F37A8', cyan: '#12E0FF', yellow: '#FFE92E', white: '#FFFFFF', cinder: '#E23B22', tide: '#1F7BFF' };
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const MB = o => { const m = new T.MeshBasicMaterial(o); m.toneMapped = false; return m };
  const ease = { out: t => 1 - Math.pow(1 - t, 3), io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, in: t => t * t * t, back: t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2), lin: t => t };
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c };
  const tex = (c, o = {}) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; if (o.rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...o.rep) } return t };
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath() };
  const dots = (g, x, y, w, h, st, r0, col, dir = 1) => { g.fillStyle = col; let j = 0; for (let yy = 0; yy < h; yy += st, j++) for (let xx = (j % 2) * st / 2; xx < w; xx += st) { const r = r0 * (dir > 0 ? yy / h : 1 - yy / h); if (r > .6) { g.beginPath(); g.arc(x + xx, y + yy, r, 0, 7); g.fill() } } };

  // ---------- ลวดลายบนลาน
  // สีที่พ่นบนลานหนึ่งฝั่ง โปร่งให้เห็นเนื้อหินและไม้ข้างใต้
  const fieldTex = (side, t) => cv(2560, 2560, (g, W, H) => {
    const cw = W / 10, ch = H / 10, bx = side ? W : 0, dir = side ? -1 : 1, r = rng(side ? 31 : 17), q = g.createLinearGradient(bx, 0, bx + dir * W, 0); q.addColorStop(0, t.hex); q.addColorStop(.5, t.hex + '66'); q.addColorStop(1, t.hex + '14'); g.globalAlpha = .62; g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
    g.fillStyle = 'rgba(255,255,255,.10)'; for (let i = 0; i < 3; i++) { const x = bx + dir * (cw * (.5 + i * 1.05)), w = dir * cw * .42; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w + dir * cw * 1.6, H / 2); g.lineTo(x + w, H); g.lineTo(x, H); g.lineTo(x + dir * cw * 1.6, H / 2); g.fill() }
    g.strokeStyle = 'rgba(255,255,255,.62)'; g.lineWidth = 7; for (let l = 0; l <= 10; l++) for (let c = 0; c <= 10; c++) { const x = c * cw, y = l * ch, s = 26; g.beginPath(); g.moveTo(x - s, y); g.lineTo(x + s, y); g.moveTo(x, y - s); g.lineTo(x, y + s); g.stroke() }
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 16; g.strokeRect(side ? -40 : 14, 14, W + 26, H - 28);
    // รอยสึกของสี
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 7000; i++) { g.globalAlpha = .1 + r() * .4; const x = r() * W, y = r() * H, a = 1 + r() * r() * 9; g.beginPath(); g.ellipse(x, y, a * (1 + r() * 2), a, r() * 3, 0, 7); g.fill() }
  });
  // วงเล็งเป้าบนพื้น
  const aimTex = () => cv(256, 256, g => { g.strokeStyle = '#FFE92E'; g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 92, 0, 7); g.stroke(); g.fillStyle = '#FFE92E'; for (let i = 0; i < 4; i++) { g.save(); g.translate(128, 128); g.rotate(i * Math.PI / 2); g.beginPath(); g.moveTo(0, -62); g.lineTo(-24, -118); g.lineTo(24, -118); g.fill(); g.restore() } });
  const starTex = (n, a, b, col, core) => cv(512, 512, g => { g.translate(256, 256); const f = (k, c) => { g.fillStyle = c; g.beginPath(); const r = rng(n * 7 + 3); for (let i = 0; i < n * 2; i++) { const t = i / (n * 2) * Math.PI * 2, q = (i % 2 ? b : a * (.72 + r() * .28)) * k; g.lineTo(Math.cos(t) * q, Math.sin(t) * q) } g.fill() }; f(1.06, C.ink); f(1, col); f(.55, core) });
  const ringTex = () => cv(256, 256, g => { g.strokeStyle = '#fff'; g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke() });
  const hexTex = () => cv(512, 512, g => { const hx = (r, f, s, w) => { g.beginPath(); for (let i = 0; i < 6; i++)g.lineTo(256 + Math.cos(i * 1.0472 + .52) * r, 256 + Math.sin(i * 1.0472 + .52) * r); g.closePath(); if (f) { g.fillStyle = f; g.fill() } if (s) { g.strokeStyle = s; g.lineWidth = w; g.stroke() } }; hx(236, 'rgba(18,224,255,.32)', '#fff', 14); hx(196, null, C.cyan, 9); hx(110, 'rgba(255,255,255,.35)', '#fff', 6) });
  const lineTex = () => cv(256, 32, g => { const q = g.createLinearGradient(0, 0, 256, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(1, '#fff'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 16); g.lineTo(256, 4); g.lineTo(256, 28); g.fill() });
  const beamTex = () => cv(64, 256, g => { const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(255,255,255,.95)'); g.fillStyle = q; g.fillRect(0, 0, 64, 256) });
  const glowTex = () => cv(128, 128, g => { const q = g.createRadialGradient(64, 64, 4, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.3, 'rgba(255,247,184,.6)'); q.addColorStop(1, 'rgba(255,233,46,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128) });

  // ของตกบนชานชาลา วาดเส้นหมึกแบบเดียวกับสไปรต์
  const coinTex = () => cv(256, 256, g => {
    g.lineJoin = 'round'; const disc = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, r * .98, 0, 0, 7); g.fill() };
    disc(136, 142, 104, C.ink); disc(122, 126, 108, C.ink); disc(134, 136, 94, '#C98A00'); disc(122, 126, 96, C.yellow); disc(122, 126, 74, '#F2B705'); disc(126, 130, 68, '#FFD91A');
    g.save(); g.beginPath(); g.arc(122, 126, 96, 0, 7); g.clip(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.moveTo(40, 20); g.lineTo(84, 20); g.lineTo(20, 190); g.lineTo(-24, 190); g.fill(); dots(g, 110, 130, 110, 100, 13, 5.5, 'rgba(12,13,17,.5)'); g.restore();
    g.font = 'italic 900 150px "Sofia Sans Extra Condensed"'; g.textAlign = 'center'; g.lineWidth = 16; g.strokeStyle = '#fff'; g.strokeText('G', 118, 178); g.fillStyle = C.ink; g.fillText('G', 118, 178);
  });
  const boxTex = () => cv(256, 256, g => {
    g.lineJoin = 'round'; const P = (p, c, w = 11) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fillStyle = c; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = C.ink; g.stroke() } };
    P([[92, 22], [154, 10], [174, 96], [112, 110]], '#fff'); P([[103, 34], [147, 25], [160, 84], [118, 94]], C.cyan, 0); P([[138, 30], [198, 44], [180, 122], [122, 106]], '#fff'); P([[147, 44], [186, 53], [172, 108], [134, 97]], '#FF2E93', 0);
    P([[20, 106], [168, 92], [236, 116], [90, 134]], '#0A2A86'); P([[20, 106], [90, 134], [96, 240], [30, 204]], '#0F37A8'); P([[90, 134], [236, 116], [228, 216], [96, 240]], '#1F7BFF');
    g.save(); g.beginPath(); g.moveTo(90, 134); g.lineTo(236, 116); g.lineTo(228, 216); g.lineTo(96, 240); g.clip(); dots(g, 90, 160, 150, 90, 13, 6, 'rgba(12,13,17,.55)'); g.restore();
    P([[142, 127], [180, 123], [178, 225], [144, 231]], C.yellow, 9); g.font = 'italic 900 58px "Sofia Sans Extra Condensed"'; g.fillStyle = C.ink; g.textAlign = 'center'; g.save(); g.translate(161, 194); g.rotate(-.14); g.fillText('FV', 0, 0); g.restore();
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
      this.blob = new T.Mesh(st.geoBlob, MB({ color: C.ink, transparent: true, opacity: .6, depthWrite: false })); this.blob.rotation.x = -Math.PI / 2; this.blob.renderOrder = 8; st.scene.add(this.blob);
      this.ring = new T.Mesh(st.geoRing, MB({ color: this.own, transparent: true, depthWrite: false })); this.ring.rotation.x = -Math.PI / 2; this.ring.renderOrder = 9; st.scene.add(this.ring);
      this.pos = this.goal().clone();
    }
    // ตำแหน่งตามกติกา: ช่วงสู้ใช้ x และ zจริง ช่วงเตรียมใช้ช่องที่วาง
    goal() { const u = this.u, S = u.S; if (this.pv) return this.pv; if (u.vg && !S.live.includes(u)) return V(this.side ? VX : -VX, .12, 0); if (S.live.includes(u)) return V(this.st.X(u.x), .12, wz(u.z) + this.jz); const i = S.field.indexOf(u); if (u.mate) return u.lead ? V(wx(7.5), .12, wz(3)) : V(-VX - .3, .12, -2.7); return i >= 0 ? this.st.cellPos(this.side, i) : this.pos || V(0, .12, 0) }
    frame(i, row) { this.tex.offset.set(i / 6, row ? 0 : .5) }
    play(a) { this.anim = a; this.at = 0 }
    dispose() { for (const m of [this.pivot, this.blob, this.ring]) this.st.scene.remove(m); this.mesh.material.dispose(); this.xr.material.dispose(); this.blob.material.dispose(); this.ring.material.dispose(); this.tex.dispose() }
    update(dt, yaw, pitch) {
      const u = this.u, lk = !!u.lock; if (lk !== this.lk) { this.lk = lk; this.ring.material.color.set(lk ? '#FF2E93' : this.own) } if (!lk || this.held) this.at += dt * 1000; const k = K * (u.vg ? 1.32 : u.token ? .84 : u.role === 'T' ? 1.1 : 1) * (1 + (u.star - 1) * .08); let walking = false;
      if (!this.held && !this.dying) { const g = this.goal(), q = Math.min(1, dt * (this.st.view === 'battle' ? 13 : 9)), ox = this.pos.x, oz = this.pos.z; this.pos.lerp(g, q); const m = Math.hypot(this.pos.x - ox, this.pos.z - oz); walking = m > dt * .3; if (u.trip && Math.abs(this.pos.x - ox) > dt * .3) this.face = (this.pos.x - ox) * this.flip > 0 ? 1 : -1; else if (!u.trip) this.face = this.st.E.phase === "battle" && u.look < 0 ? -1 : 1 }
      let sy = 1; const pr = this.st.props, gh = pr && !this.held ? pr.height(this.pos.x, this.pos.z) : 0; this.gy += (gh - this.gy) * Math.min(1, dt * (gh > this.gy ? 16 : 11));
      if (this.anim === 'attack') { let t = this.at, i = 0; while (i < 5 && t > FR[i]) { t -= FR[i]; i++ } if (this.holdAt !== undefined && i > this.holdAt) i = this.holdAt; this.frame(i, 1); if (i === 5 && this.at > 660) this.anim = 'idle' }
      else if (this.anim === 'walk' || walking) this.frame(Math.floor(this.at / 85) % 6, 0);
      else { this.frame(0, 0); sy = lk ? 1 : 1 + Math.sin(this.st.time * 2.6 + this.phase) * .014 }
      this.flash = Math.max(0, this.flash - dt * 6); this.squash = Math.max(0, this.squash - dt * 5); sy *= 1 - this.squash * .16; if (u.trip && u.trip.leg === 'pick') sy *= .9 + Math.sin(this.st.time * 16) * .06;
      const p = this.pivot; p.position.set(this.pos.x + this.off.x, this.pos.y + this.off.y + this.lift + this.gy, this.pos.z + this.off.z); p.rotation.set(0, yaw, 0, 'YXZ'); p.rotation.x = -pitch * .55; p.scale.set(k * this.flip * this.face * (1 + this.squash * .1), k * sy, k); this.mesh.renderOrder = 20 + (this.pos.z + 5) * .1;
      if (lk) this.mesh.material.color.setRGB(1.05 + this.flash * 4, .62 + this.flash * 4, 1.15 + this.flash * 4); else this.mesh.material.color.setScalar(1 + this.flash * 4); this.mesh.material.opacity = this.alpha * (lk ? .62 : 1); p.visible = this.alpha > .01; this.xr.material.opacity = this.alpha * .6; this.xr.visible = !this.held && this.st.view !== 'intro';
      this.blob.position.set(p.position.x, .14 + this.gy, p.position.z); this.blob.scale.setScalar(k * (1 - Math.min(.5, this.lift * .1))); this.blob.material.opacity = .6 * this.alpha; this.ring.position.set(p.position.x, .145 + this.gy, p.position.z); this.ring.scale.setScalar(k * (this.sel ? 1.18 + Math.sin(this.st.time * 9) * .06 : 1)); this.ring.material.opacity = this.alpha * .95; if (this.sel !== this.sl) { this.sl = this.sel; this.ring.material.color.set(this.sel ? C.yellow : this.own) }
    }
  }

  class Stage {
    constructor(canvas) {
      this.canvas = canvas; this.time = 0; this.speed = 1; this.actors = new Map(); this.fx = []; this.tw = []; this.shake = 0; this.view = 'intro';
      const r = this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.setPixelRatio(FV.sharp()); this.uz = this.zt = 1; this.pan = V(0, 0, 0); this.zp = null; r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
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
    tint(sides) { sides.forEach(S => { const i = this.vs(S); const m = this.boards[i].material, k = S.css; if (m.userData.k === k) return; m.userData.k = k; const t = { hex: k === 'royal' ? '#0F37A8' : FV.TEAM[S.team].hex }; m.map.dispose(); m.map = tex(fieldTex(i, t)); m.needsUpdate = true; this.arena.tint(i, t.hex) }) }
    async load(ids) { await Promise.all(ids.map(async id => { if (this.sheets[id]) return; const im = new Image(); im.src = FV.SHEET[id]; await im.decode(); const t = new T.Texture(im); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; t.needsUpdate = true; this.sheets[id] = t; this.r.initTexture(t) })) }

    build() {
      const s = this.scene, gt = tex(glowTex()); this.boards = [];
      for (const sd of [0, 1]) { const m = new T.Mesh(new T.PlaneGeometry(COLS * CW, LANES * LZ), MB({ map: tex(fieldTex(sd, FV.TEAM[sd ? 'TI' : 'CI'])), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set((sd ? 1 : -1) * COLS * CW / 2, .117, 0); m.renderOrder = 6; s.add(m); this.boards.push(m) }
      this.arena = new FV.Arena(this);
      this.hl = []; const hg = new T.PlaneGeometry(CW - .1, LZ - .1); for (let i = 0; i < LANES * COLS; i++) { const h = new T.Mesh(hg, MB({ color: C.yellow, transparent: true, opacity: 0, depthWrite: false })); h.rotation.x = -Math.PI / 2; const p = this.cellPos(0, i); h.position.set(p.x, .13, p.z); h.renderOrder = 7; h.visible = false; s.add(h); this.hl.push(h) }
      // เอฟเฟกต์
      const mt = (c, o = {}) => ({ map: tex(c), ...o }); this.fxT = { star: tex(starTex(11, 240, 104, C.yellow, '#fff')), blue: tex(starTex(11, 240, 104, C.cyan, '#fff')), red: tex(starTex(13, 240, 110, '#FF5A2A', C.yellow)), ring: tex(ringTex()), hex: tex(hexTex()), line: tex(lineTex()), beam: tex(beamTex()), glow: gt, coin: tex(coinTex()), box: tex(boxTex()) };
      this.beam = new T.Mesh(new T.CylinderGeometry(1.25, 1.25, 7, 48, 1, true), MB({ map: this.fxT.beam, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending })); this.beam.renderOrder = 18; s.add(this.beam);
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
    get VIEWS() { return { battle: { p: V(0, 27.6, 21.6), l: V(0, 0, -.3), f: 32.5 }, prep: { p: V(-5.2, 32.4, 19.2), l: V(-5.2, 0, 2.9), f: 32 } } }
    get props() { return this.arena.cur && this.arena.cur.props }
    // สิ่งกีดขวางบนฉากให้ตรงกับกติกา ฝั่งที่ยังไม่รู้คู่ต่อสู้ใช้เมืองสภาพเดิม
    syncBlocks() { const p = this.props, E = this.E; if (!p || !E || !E.sides) return; const L = E.sides.map(S => ({ side: this.vs(S), blocks: S.blocks })); if (L.length < 2) { if (this.fk !== p) { this.fk = p; this.fake = E.city() } L.push({ side: 1 - L[0].side, blocks: this.fake }) } p.sync(L) }
    // ---------- ซูมและเลื่อนมุมมองด้วยมือ
    zoomAt(k, x = .5, y = .5) { this.zt = Math.max(.86, Math.min(4, this.zt * k)); this.zp = [x, y] }
    panBy(dx, dy) { const a = this.at(.5, .5), b = this.at(.5 - dx, .5 - dy); if (a && b) { this.pan.x += b.x - a.x; this.pan.z += b.z - a.z; this.clampPan() } }
    zoomOff(now) { this.zt = 1; this.zp = null; if (now) { this.uz = 1; this.pan.set(0, 0, 0) } }
    clampPan() { const k = Math.max(0, 1 - 1 / this.uz), X = 17.5, Z = 8.5; this.pan.x = Math.max((-X - this.cl.x) * k, Math.min((X - this.cl.x) * k, this.pan.x)); this.pan.z = Math.max((-Z - this.cl.z) * k, Math.min((Z - this.cl.z) * k, this.pan.z)) }
    at(nx, ny) { this.ray.setFromCamera(new T.Vector2(nx * 2 - 1, 1 - ny * 2), this.cam); return this.ray.ray.intersectPlane(this.ground || (this.ground = new T.Plane(V(0, 1, 0), -.12)), V(0, 0, 0)) }
    aim() { const z = 1 / this.uz, l = this.cl, p = this.cp; this.cam.position.set(l.x + this.pan.x + (p.x - l.x) * z, l.y + (p.y - l.y) * z, l.z + this.pan.z + (p.z - l.z) * z); this.cam.lookAt(l.x + this.pan.x, l.y, l.z + this.pan.z); this.cam.updateMatrixWorld() }
    stepZoom(dt) { if (Math.abs(this.zt - this.uz) > .001) { const g = this.zp && this.at(...this.zp); this.uz += (this.zt - this.uz) * Math.min(1, dt * 14); if (Math.abs(this.zt - this.uz) < .002) this.uz = this.zt; if (g) { this.aim(); const h = this.at(...this.zp); if (h) { this.pan.x += g.x - h.x; this.pan.z += g.z - h.z } } } if (!this.zp && this.zt === 1) this.pan.multiplyScalar(1 - Math.min(1, dt * 9)); this.clampPan(); this.aim() }
    async arrive(ms) { const b = this.ship; if (b) { this.arena.moving = true; b.position.x = -78; this.cp.set(-9.5, 2.3, 7.5); this.cl.set(1.5, 1.7, -7); this.camTo(V(6.5, 2.6, 8.5), V(-1.5, 1.8, -7), ms); await this.tween(ms, t => { b.position.x = -78 * (1 - t) }, ease.out); this.arena.moving = false } else { this.cp.set(-12, 6, 15); this.cl.set(-3, 1, -3); await this.camTo(V(7, 4.6, 13), V(1, 1.2, -4), ms) } }
    async setView(v, ms = 1400) { this.view = v; this.zoomOff(!ms); const c = this.VIEWS[v]; if (ms) await this.orbit(c, ms); else { this.camId = (this.camId || 0) + 1; this.cp.copy(c.p); this.cl.copy(c.l); this.cam.fov = c.f; this.cam.updateProjectionMatrix() } }

    // ---------- ยูนิต
    bind(E) { this.E = E; this.clearLoot(); for (const a of this.actors.values()) a.dispose(); this.actors.clear(); this.tint(E.sides) }
    cellPos(side, i) { const c = i % COLS + .5, l = Math.floor(i / COLS); return V(wx(side ? LEN - c : c), .12, wz(l)) }
    seal(u) { const p = this.mid(u); this.add(this.fxT.hex, p, 2.4, 520, { grow: 1.2, color: '#FF6DB4', order: 42 }); this.add(this.fxT.ring, V(p.x, p.y - .92, p.z), 1.2, 420, { flat: true, grow: 2.4, color: '#FF2E93', order: 11 }) }
    sprout(u) { const p = this.mid(u); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; this.add(this.fxT.line, V(p.x, .4, p.z), 1, 420, { vel: V(Math.cos(a) * 3, 2.6 + Math.random() * 3, Math.sin(a) * 1.4), line: a, w: .6, h: .14, color: i % 2 ? '#A6DB4E' : '#FFFFFF', order: 43 }) } }
    // ตัวละครบนฉากให้ตรงกับกติกา
    sync(snap) {
      this.syncBlocks(); const live = new Set(), B = ['battle', 'siege', 'over', 'end'].includes(this.E.phase); for (const S of this.E.sides) for (const u of [S.vg, ...(B ? S.live : S.field), ...(S.mate && !(B && S.mate.lead) ? [S.mate] : [])]) { if (!u || B && u.vg && S.vgOut && !S.live.includes(u)) continue; live.add(u.uid); let a = this.actors.get(u.uid); if (a && a.dying) { a.dispose(); this.actors.delete(u.uid); a = null } if (!a) { a = new Actor(this, u); this.actors.set(u.uid, a); if (!snap && this.quiet !== u.uid) this.land(a) } else if (snap) a.pos.copy(a.goal()) }
      for (const [k, a] of this.actors) if (!live.has(k) && !a.dying) { a.dispose(); this.actors.delete(k) }
    }
    land(a, h = 3.4) { a.lift = h; return this.tween(280, t => { a.lift = h * (1 - t) }, ease.in).then(() => { a.lift = 0; a.squash = 1; this.puff(V(a.pos.x, a.gy, a.pos.z)) }) }
    actor(u) { return this.actors.get(u.uid) }
    // จุดเหนือหัวสไปรต์ ใช้วางป้ายไม่ให้บังตัว
    head(a) { return this.project(V(0, SPR * .83, 0).applyMatrix4(a.pivot.matrixWorld)) }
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
    takeItem(it, hex) { this.offItem(it); const p = V(this.X(it.x), .9, wz(it.z) + .1); this.add(this.fxT.ring, p, 1, 360, { grow: 3.4, color: hex, order: 41 }); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; this.add(this.fxT.line, p.clone(), 1, 380, { vel: V(Math.cos(a) * 4, Math.sin(a) * 4 + 1.5, 0), line: a, w: .7, h: .13, color: i % 2 ? C.yellow : '#fff', order: 43 }) } }
    stepItems(d) {
      for (const L of this.loot.values()) {
        L.sq = Math.max(0, L.sq - d * 4); const last = L.it.left < 4 && Math.sin(this.time * 14) > .2 ? .35 : 1, up = Math.min(1, L.y / 6), s = .88 * (1 + Math.sin(this.time * 3 + L.Z) * .03);
        L.m.position.set(L.X, L.gy + .12 + .56 + L.y + (L.y ? 0 : Math.abs(Math.sin(this.time * 2.4 + L.Z)) * .1), L.Z); L.m.quaternion.copy(this.cam.quaternion); L.m.scale.set(s * (1 + L.sq * .25), s * (1 - L.sq * .3), 1); L.m.material.opacity = last;
        L.sh.scale.setScalar(.66 * (1 - up * .5)); L.sh.material.opacity = .55 * (1 - up); L.rg.scale.setScalar(.74 + (this.time * .8 % 1) * .3); L.rg.material.opacity = L.y ? 0 : 1 - this.time * .8 % 1;
      }
    }

    // ---------- เอฟเฟกต์
    add(tx, pos, size, ms, o = {}) { const m = new T.Mesh(this.unit || (this.unit = new T.PlaneGeometry(1, 1)), MB({ map: tx, color: o.color || '#fff', transparent: true, depthWrite: false, depthTest: false, blending: o.add ? T.AdditiveBlending : T.NormalBlending })); m.renderOrder = o.order || 40; m.position.copy(pos); this.scene.add(m); this.fx.push({ m, t: 0, d: ms / 1000, size, o }); return m }
    puff(p) { this.add(this.fxT.ring, V(p.x, .16 + (p.y > .12 ? p.y : 0), p.z), .8, 380, { flat: true, grow: 3.2, order: 10 }) }
    impact(p, kind = 'star', big = 1) {
      this.add(this.fxT[kind], p, 2.7 * big, 210, { grow: 1.25, rot: Math.random() * 6, order: 42 }); this.add(this.fxT.ring, p, 1.2 * big, 340, { grow: 4.5, color: kind === 'blue' ? C.cyan : C.yellow, order: 41 });
      for (let i = 0; i < 14; i++) { const a = Math.random() * 6.28, v = 4 + Math.random() * 7; this.add(this.fxT.line, p.clone(), 1, 300 + Math.random() * 180, { vel: V(Math.cos(a) * v, Math.sin(a) * v + 1.5, (Math.random() - .5) * 3), line: a, w: .9 + Math.random() * .8, h: .1, color: i % 3 ? (kind === 'blue' ? '#CFFBFF' : C.yellow) : '#fff', order: 43 }) }
    }
    dash(p, dir, n = 9) { for (let i = 0; i < n; i++) this.add(this.fxT.line, V(p.x - dir * (1 + Math.random() * 2.5), .5 + Math.random() * 1.6, p.z + (Math.random() - .5)), 1, 260, { line: dir > 0 ? 0 : Math.PI, w: 2 + Math.random() * 2, h: .07, vel: V(dir * 6, 0, 0), color: i % 2 ? C.yellow : '#fff', order: 19 }) }
    mid(u) { const a = this.actor(u); return a ? V(a.pos.x + a.off.x, 1.1 + a.gy, a.pos.z + a.off.z + .1) : V(0, 1, 0) }

    // ---------- การปะทะสดบนสนาม
    swing({ u, t, b: bk, far, heavy }) {
      const a = this.actor(u); if (!a || a.held) return; a.holdAt = undefined; a.play('attack'); if (!far) { const d = a.flip; this.tween(420, k => { a.off.x = d * a.face * .3 * Math.sin(Math.max(0, k * 1.5 - .45) * Math.PI / 1.05) * (k < .98 ? 1 : 0) }, ease.lin).then(() => { a.off.x = 0 }) } else this.wait(300).then(() => {
        const b = bk || this.actor(t); if (!b || a.dying) return; const s = V(a.pos.x + a.flip * a.face * .7, .95 + a.gy, a.pos.z + .1), e = bk ? this.midB(bk) : this.mid(t), sa = this.project(s), sb = this.project(e), an = -Math.atan2(sb.y - sa.y, sb.x - sa.x), col = u.S.hex, rc = FV.ROLE[u.role].col, g = this.add(this.fxT.glow, s, heavy ? 2.1 : 1.6, far * 1000 + 40, { add: true, color: col, order: 41, still: true }), c = this.add(this.fxT.line, s.clone(), 1, far * 1000 + 40, { line: an, w: 1.7, h: heavy ? .42 : .3, color: '#fff', order: 43, still: true }), w = this.add(this.fxT.line, s.clone(), 1, far * 1000 + 40, { line: an, w: 2.5, h: heavy ? .62 : .46, color: rc, order: 42, still: true }); this.add(this.fxT.ring, s.clone(), .5, 200, { grow: 2.2, color: rc, order: 42 }); this.tween(far * 1000, k => { g.position.lerpVectors(s, e, k); c.position.lerpVectors(s, e, k); w.position.lerpVectors(s, e, Math.max(0, k - .12)) }, ease.lin) });
    }
    midB(b) { const o = this.props && this.props.of(b); return o ? V(o.x, .8, o.z + b.h * .35) : V(this.X(b.x || 10), .8, wz(b.z || ZC)) }
    spark(a, t, v) { const b = this.actor(t); if (!b) return; b.flash = .8; b.squash = Math.max(b.squash, .6); const p = this.mid(t), k = b.side === 0 ? 'blue' : 'star'; p.z += .2; this.add(this.fxT[k], p, v >= 4000 ? 1.7 : 1.15, 170, { grow: 1.25, rot: Math.random() * 6, order: 42 }); for (let i = 0; i < 4; i++) { const g = Math.random() * 6.28; this.add(this.fxT.line, p.clone(), 1, 240, { vel: V(Math.cos(g) * 5, Math.sin(g) * 5, 0), line: g, w: .6, h: .08, color: i % 2 ? '#fff' : C.yellow, order: 43 }) } }
    boost(u, o) { const a = this.actor(u), b = this.actor(o); if (!a || !b) return; a.holdAt = undefined; a.play('attack'); const s = this.mid(u), e = this.mid(o); for (let i = 0; i < 5; i++) { const g = this.add(this.fxT.line, s.clone(), 1, 420, { line: a.flip > 0 ? 0 : Math.PI, w: 1, h: .12, color: i % 2 ? '#fff' : '#41E08A', still: true, order: 41 }), y = .4 + i * .3; this.tween(300 + i * 25, k => { g.position.set(s.x + (e.x - s.x) * k, y + Math.sin(k * 3.1) * .3, s.z) }, ease.lin) } this.add(this.fxT.ring, V(e.x, .18, e.z), 1, 460, { flat: true, grow: 2.1, color: '#41E08A', order: 11 }) }

    // สกิลมานา แต่ละบทบาทใช้สีและรูปทรงของตัวเอง
    cast({ u, hit, far, c }) {
      const a = this.actor(u); if (!a || a.held) return; const col = FV.ROLE[u.role].col, p = this.mid(u), g = V(p.x, .18, p.z); a.holdAt = undefined; a.play('attack');
      if (u.role === 'T') { this.add(this.fxT.hex, p, 1.5, 420, { grow: 1.25, color: col, order: 42 }); for (const d of [0, 110]) this.wait(d).then(() => this.add(this.fxT.ring, g, 1.4, 460, { flat: true, grow: 3.8, color: col, order: 11 })); for (const e of hit) { const q = this.mid(e); this.add(this.fxT.ring, V(q.x, .18, q.z), 1.6, 420, { flat: true, grow: .5, color: '#fff', order: 11 }) } }
      else if (u.role === 'F') this.wait(240).then(() => { this.add(this.fxT.ring, g, 1.6, 340, { flat: true, grow: 2.6, color: col, order: 11 }); for (let i = 0; i < 12; i++) { const k = i / 12 * 6.28; this.add(this.fxT.line, V(p.x + Math.cos(k) * .9, .5, p.z + Math.sin(k) * .7), 1, 300, { vel: V(Math.cos(k) * 5, .8, Math.sin(k) * 4), line: Math.atan2(-Math.sin(k), Math.cos(k)), w: 1.1, h: .16, color: i % 2 ? '#fff' : col, order: 43 }) } });
      else if (u.role === 'R') { this.add(this.fxT.glow, p, 2.2, 300, { add: true, color: col, order: 41 }); this.wait(300).then(() => { const e = hit[0], b = this.actor(e); if (!b || a.dying) return; const s = V(a.pos.x + a.flip * a.face * .7, .95, a.pos.z + .1), q = this.mid(e), x = this.project(s), y = this.project(q), an = -Math.atan2(y.y - x.y, y.x - x.x), m = this.add(this.fxT.line, s.clone(), 1, far * 1000 + 60, { line: an, w: 3, h: .5, color: col, order: 42, still: true }), n = this.add(this.fxT.line, s.clone(), 1, far * 1000 + 60, { line: an, w: 2.2, h: .2, color: '#fff', order: 43, still: true }); this.tween(far * 1000, k => { m.position.lerpVectors(s, q, k); n.position.lerpVectors(s, q, k) }, ease.lin).then(() => this.add(this.fxT.star, q, 2.1, 220, { grow: 1.3, order: 42 })) }) }
      else for (const [o, k] of [[hit[0], col], [c, '#5AA8FF']]) { if (!o || !this.actor(o)) continue; const e = this.mid(o); this.add(this.fxT.ring, V(e.x, .18, e.z), 1.1, 520, { flat: true, grow: 2, color: k, order: 11 }); for (let i = 0; i < 5; i++) this.add(this.fxT.line, V(e.x + (i - 2) * .28, .4 + i % 2 * .3, e.z + .2), 1, 560, { vel: V(0, 2.4, 0), line: Math.PI / 2, w: .5, h: .16, color: i % 2 ? '#fff' : k, order: 43 }) }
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
    async retire(u) { const a = this.actor(u); if (!a || a.dying) return; a.dying = true; FV.Sfx && FV.Sfx.down(); await this.tween(340, k => { a.off.x = -a.flip * k * 1.5; a.lift = Math.sin(k * 2.4) * 1.2; a.alpha = 1 - k }); if (a.dying) this.vanish(a) }
    async ride(S) { const i = this.vs(S), p = V(i ? VX : -VX, 0, 0); this.beam.position.set(p.x, 3.5, p.z); this.beam.material.color.set(i ? C.cyan : FV.TEAM[S.team].lt); this.shake = .25; this.puff(p); this.puff(p); await this.tween(1000, k => { this.beam.material.opacity = Math.sin(k * Math.PI) * .95; this.beam.scale.set(.6 + k * .6, 1, .6 + k * .6); this.beam.rotation.y = k * 3 }, ease.lin); this.beam.material.opacity = 0 }
    glow(u, col) { const a = this.actor(u); if (!a) return; const p = this.mid(u); this.add(this.fxT.ring, V(p.x, .18, p.z), 1.1, 420, { flat: true, grow: 2.3, color: col || C.yellow, order: 11 }); this.add(this.fxT.glow, p, 2.8, 360, { add: true, grow: 1.2, color: col || C.yellow }) }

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
    pickUnit(nx, ny) { let best = null, bd = 1e9; for (const a of this.actors.values()) { if (a.alpha < .5 || a.dying) continue; const f = this.project(V(a.pos.x, a.pos.y + a.gy, a.pos.z)), t = this.project(V(a.pos.x, a.pos.y + a.gy + (a.u.vg ? 2.7 : 2.1), a.pos.z)), hh = Math.max(40, Math.abs(f.y - t.y)), x = nx * 1920, y = ny * 1080; if (y < f.y + 16 && y > t.y - 4 && Math.abs(x - f.x) < hh * .45) { const d = Math.abs(x - f.x) - f.y * .4; if (d < bd) { bd = d; best = a.u } } } return best }
    // จุดยืนบนช่อง รวมความสูงของพื้น
    foot(side, i) { const p = this.cellPos(side, i); if (this.props) p.y += this.props.height(p.x, p.z); return p }
    project(v) { const p = v.clone().project(this.cam); return { x: (p.x + 1) * 960, y: (1 - p.y) * 540 } }

    resize(w, h) { this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix() }
    render(dt) {
      if (this.freeze > 0) { this.freeze -= dt; dt *= .08 } const d = dt * this.speed; this.time += d;
      const tw = this.tw; this.tw = []; for (const w of tw) { w.t += d; const k = Math.min(1, w.t / w.d); w.f(w.e(k)); if (k < 1) this.tw.push(w); else w.res() }
      this.arena.step(d, this.time, this.view !== 'prep' || this.cp.y < 9); this.shake *= Math.pow(.0025, dt); this.stepZoom(dt); const q = this.shake / this.uz; if (q > .002) { this.cam.position.x += (Math.random() - .5) * q; this.cam.position.y += (Math.random() - .5) * q; this.cam.updateMatrixWorld() }
      const dir = V(0, 0, 0); this.cam.getWorldDirection(dir); const yaw = Math.atan2(-dir.x, -dir.z), pitch = Math.asin(-dir.y); for (const a of this.actors.values()) a.update(d, yaw, pitch); this.stepItems(d); if (this.onFrame) this.onFrame(dt);
      this.fx = this.fx.filter(f => { f.t += d; const k = f.t / f.d; if (k >= 1) { this.scene.remove(f.m); f.m.material.dispose(); return false } const o = f.o, s = f.size * (1 + ((o.grow || 1) - 1) * ease.out(k)); if (o.vel) f.m.position.addScaledVector(o.vel, d); if (o.flat) { f.m.rotation.set(-Math.PI / 2, 0, 0); f.m.scale.set(s, s, 1) } else { f.m.quaternion.copy(this.cam.quaternion); if (o.line !== undefined) { f.m.rotateZ(o.line); f.m.scale.set(o.w * (1 - k * .5), o.h * (1 - k), 1) } else { if (o.rot) f.m.rotateZ(o.rot); f.m.scale.setScalar(s) } } f.m.material.opacity = k < .5 ? 1 : 2 - 2 * k; return true });
      this.r.render(this.scene, this.cam);
    }
  }
  FV.PLACES = { station: { th: 'ชานชาลากลาง', en: 'CENTRAL PLATFORM' }, pier: { th: 'ท่าเรือหมอก', en: 'TIDE HARBOR' }, garden: { th: 'สวนหลังเมือง', en: 'GROVE GARDEN' }, depot: { th: 'โรงซ่อมรถ', en: 'CINDER DEPOT' }, terminal: { th: 'สถานีปลายทาง', en: 'LAST STOP' } };
  // ความละเอียดภาพ: วาดละเอียดกว่าจอแล้วย่อลงให้คม เครื่องที่ไม่ไหวจะลดเองใน main.js
  FV.sharp = () => Math.min(2.5, Math.max(1.5, (window.devicePixelRatio || 1) * 1.25)); FV.Stage = Stage; FV.V = V;
})();
