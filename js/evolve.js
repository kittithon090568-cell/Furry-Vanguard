// เอฟเฟกต์ตอนยูนิตเปลี่ยน: ขึ้นดาว ไรด์ขึ้นเกรด ได้พลัง และลงสนาม
// สีหลักมาจากสีประจำตัวของยูนิต เศษที่ปลิวมาจากธาตุของเด็ค รูปทรงตอนระเบิดมาจากบทบาท
(function () {
  const FV = window.FV, T = window.THREE, V = FV.V, D = FV.D, R = Math.random, TAU = Math.PI * 2, P = FV.Stage.prototype, mix = FV.mix;
  const VS = 'uniform vec2 rp,of;varying vec2 q;void main(){q=uv*rp+of;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  // เงาแสงของตัวเอง ขอบสว่างกว่ากลาง และสลายจากล่างขึ้นบน
  const FS = 'uniform sampler2D m;uniform vec3 c;uniform float o,k;varying vec2 q;void main(){vec2 e=vec2(.0016,.0032);float a=texture2D(m,q).a,b=a*4.-texture2D(m,q+vec2(e.x,0.)).a-texture2D(m,q-vec2(e.x,0.)).a-texture2D(m,q+vec2(0.,e.y)).a-texture2D(m,q-vec2(0.,e.y)).a;float g=a*(.5+k*.5)+clamp(b,0.,1.)*1.2;gl_FragColor=vec4(mix(c,vec3(1.),clamp(k*.75+b*.5,0.,1.))*g*o,0.);}';
  Object.assign(P, {
    // สีของยูนิตหนึ่งตัว: สีหลัก สีสว่าง สีเข้ม กับนิสัยเศษธาตุของเด็ค
    tone(u) { const c = u.vg ? FV.TEAM[u.S.team] ? FV.TEAM[u.S.team].hex : '#FFC63D' : FV.sig(u.id); return { ...this.fx.el(u.S), c, l: mix(c, '#ffffff', .62), d: mix(c, '#121A2C', .45) } },
    // เงาแสงที่ซ้อนกับตัว o: x y จุดเริ่ม s0 s1 ขนาด t เวลา late หน่วง w ความขาว in = ลอยเข้าหาตัว
    aura(a, col, o = {}) {
      const m = new T.Mesh(this.geoSprite, new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { m: { value: a.tex }, rp: { value: a.tex.repeat }, of: { value: a.tex.offset }, c: { value: new T.Color(col).convertLinearToSRGB() }, o: { value: 0 }, k: { value: o.w || 0 } }, vertexShader: VS, fragmentShader: FS })); m.renderOrder = 41; a.pivot.add(m); const s0 = o.s0 || 1, s1 = o.s1 || 1, x = o.x || 0, y = o.y || 0;
      const go = () => this.tween(o.t || 500, k => { const e = o.in ? k * k * k : 1 - Math.pow(1 - k, 3), s = s0 + (s1 - s0) * e; m.scale.setScalar(s); m.position.set(x * (o.in ? 1 - e : e), (y * (o.in ? 1 - e : e)) - (s - 1) * 1.1, .05); m.material.uniforms.o.value = (o.al || 1) * (o.in ? Math.min(1, k * 2.4) : 1 - k) }, k => k).then(() => { m.removeFromParent(); m.material.dispose() }); return o.late ? this.wait(o.late).then(go) : go();
    },
    // เส้นแสงวิ่งเข้าหาตัว
    draw2(p, n, col, r0 = 2.2, t = .4) { const f = this.fx; for (let i = f.n(n); i--;) { const g = R() * TAU, r = r0 * (.7 + R() * .5), x = Math.cos(g) * r, y = Math.sin(g) * r; f.p('line', p.x + x, p.y + y, p.z + .1, t, .9 + R() * .6, i % 3 ? col : '#FFFFFF', { r: g + Math.PI, h: .1, v: V(-x / t * .8, -y / t * .8, 0), late: R() * t * .5, fi: .3 }) } },
    // ลำแสงตั้ง แกนขาวในม่านสี
    pillar(p, y, col, t, k = 1) { const f = this.fx; for (const [c, w, h, l, a] of [[col, .5 * k, 6.6, 0, .34], ['#FFFFFF', .07 * k, 7, .04, .3]]) f.p('glow', p.x, y + 2.1, p.z, t, 1, c, { w: w * 2.4, h, late: l, s1: 1.1, al: a, fi: .12, h1: h * 1.15 }); for (const [s, l, r] of [[2.5, 0, .06], [2, .12, -.1]]) f.p('flame', p.x + r, y + 1.35 * s * .62, p.z - .05, t * .8, s * k, col, { w: .78, h: 1.5, s1: s * 1.15 * k, r, late: l, f0: .03, al: .5, tint: '#20242c' }); for (let i = f.n(9 * k); i--;) f.p('line', p.x + (R() - .5) * 1.3 * k, y + R() * .8, p.z + .15, .45 + R() * .4, .9 + R(), i % 3 ? col : '#FFFFFF', { r: Math.PI / 2, h: .07, v: V(0, 4 + R() * 4, 0), late: R() * .25, fi: .15 }) },
    // รูปทรงประจำบทบาท
    crest(a, role, p, y, E, k) {
      const f = this.fx; if (role === 'T') { f.dome(a, E.c, 1.45 * k, 1.1); f.p('hex', p.x, p.y + .1, p.z, .6, 1.2, E.l, { s1: 3.4 * k, er: .5 }) }
      else if (role === 'F') for (let i = 0; i < 4; i++) f.p('slash', p.x, y + .3 + i * .12, p.z, .5, (4.6 - i * .5) * k, [E.c, E.l, '#FFFFFF', E.c][i], { flat: 1, r: i * 1.57, vr: -13, er: .3, late: i * .05 });
      else if (role === 'R') for (let i = 0; i < 8; i++) { const g = i / 8 * TAU + .2; f.p('line', p.x + Math.cos(g) * .7, p.y + Math.sin(g) * .7, p.z + .1, .42, 2.1 * k, i % 2 ? E.c : E.l, { r: g, h: .07, v: V(Math.cos(g) * 6, Math.sin(g) * 6, 0), dr: 3 }) }
      else for (let i = f.n(9 * k); i--;) f.p(i % 3 ? 'glint' : 'plus', p.x + (R() - .5) * 1.7, y + .2 + R() * .8, p.z + .2, .9 + R() * .4, .26 + R() * .3, i % 2 ? E.c : E.l, { v: V((R() - .5) * .5, 1.7 + R() * 1.4, 0), s1: .1, late: R() * .25, fi: .15 });
    },
    // ขึ้นดาว: ร่างแสงสองร่างพุ่งเข้ามารวม แล้วระเบิดเป็นลำแสงสีประจำตัว
    async starUp(u) {
      const a = this.actor(u); if (!a || a.held) return; const f = this.fx, E = this.tone(u), top = u.star > 2, k = top ? 1.3 : 1, SC = FV.STARC[u.star], p = this.mid(u), y = f.gy(p.x, p.z);
      f.p('rune', p.x, y, p.z, .95, 4.4 * k, E.c, { s1: 1.7, flat: 1, vr: 3.4, fi: .25, al: .7 }); this.draw2(p, 13 * k, E.l, 2.4 * k); for (const s of [-1, 1]) this.aura(a, E.c, { in: 1, x: s * 1.9, y: .2, t: 400, al: .8 }); if (top) this.aura(a, E.l, { in: 1, y: 1.9, t: 400, al: .8 }); await this.wait(390); if (a.dying || !this.actors.has(u.uid) && this.actor(u) !== a) return;
      a.flash = 1; a.squash = 1; this.shake = Math.max(this.shake, top ? .2 : .1); this.aura(a, E.c, { s1: 1.4 * k, t: 520, w: .1, al: .6 }); this.aura(a, '#FFFFFF', { s1: 1.16, t: 300, w: 1, al: .5 }); if (top) this.aura(a, SC, { s1: 2.1, t: 760, late: 120, al: .7 });
      this.pillar(p, y, E.c, top ? 1.05 : .75, k); f.p('glow', p.x, p.y, p.z, .24, 2 * k, E.l, { s1: 3.6 * k, al: .45 }); f.p('glint', p.x, p.y + .3, p.z + .2, .4, 2.4, '#FFFFFF', { s1: 4.6 * k, r: R() }); f.ring(p.x, y, p.z, .6, 4 * k, .5, E.c); f.ring(p.x, y, p.z, .4, 5.6 * k, .75, SC, { late: .08, al: .75 }); f.p('rune', p.x, y, p.z, 1.3, 1.6, SC, { s1: 3.1 * k, flat: 1, vr: 1.1, fi: .08, er: .6, al: .6 });
      f.bits(E, p.x, p.y, p.z, 22 * k, 4.6, { up: 1, w: .4, h: .8 }); this.crest(a, u.role, p, y, E, k); for (let i = f.n(12 * k); i--;) f.p('glint', p.x + (R() - .5) * 1.8, y + R() * 1.6, p.z + .25, .8 + R() * .6, .2 + R() * .32, i % 2 ? SC : E.l, { v: V((R() - .5) * .5, 1.1 + R() * 1.6, 0), s1: .05, late: R() * .5, fi: .2, vr: 2 });
    },
    // ไรด์ขึ้นเกรด: วงเวทใหญ่ โดม และคลื่นที่วิ่งผ่านทั้งทีม
    async evolve(u) {
      const a = this.actor(u); if (!a) return; const f = this.fx, E = this.tone(u), g = u.c.g, k = 1 + g * .16, p = this.mid(u), y = f.gy(p.x, p.z); f.p('rune', p.x, y, p.z, 1.6, 5.4 * k, E.c, { s1: 3 * k, flat: 1, vr: 2.4, fi: .12 }); this.draw2(p, 15, E.l, 3, .42); this.aura(a, E.l, { in: 1, y: 2.4, s0: 1.6, t: 380 }); await this.wait(370); if (a.dying) return;
      a.flash = 1; a.squash = 1; this.shake = Math.max(this.shake, .22); this.pillar(p, y, E.c, 1.15, 1.35 * k); f.dome(a, E.c, 1.75 * k, 1.2); this.aura(a, E.c, { s1: 1.45, t: 560, w: .1, al: .6 }); this.aura(a, '#FFFFFF', { s1: 1.18, t: 320, w: 1, al: .55 }); this.aura(a, '#FFC63D', { s1: 2.1, t: 850, late: 130, al: .6 }); f.p('glow', p.x, p.y, p.z, .28, 2.4, E.l, { s1: 4.4, al: .45 }); for (const [s, t, c, l] of [[6, .55, E.c, 0], [11, .9, E.l, .06], [17, 1.25, E.c, .12]]) f.ring(p.x, y, p.z, .8, s * k, t, c, { late: l, al: .8 }); f.bits(E, p.x, p.y, p.z, 40, 6.4, { up: 1, w: .5, h: 1 });
      for (let i = f.n(20); i--;) f.p('glint', p.x + (R() - .5) * 2.6, y + R() * 2, p.z + .2, .9 + R() * .7, .24 + R() * .36, i % 2 ? '#FFD98A' : E.l, { v: V((R() - .5) * .6, 1.3 + R() * 1.8, 0), s1: .05, late: R() * .5, fi: .2, vr: 2 });
      for (const w of u.S.rears) { const b = this.actor(w); if (b) this.wait(140 + Math.hypot(b.pos.x - p.x, b.pos.z - p.z) * 45).then(() => { if (!b.dying) this.power(w, .8) }) }
    },
    // ได้พลัง: เงาแสงวาบหนึ่งครั้งกับเส้นพุ่งขึ้น สั้นและไม่บังตัว
    power(u, k = 1) {
      const a = this.actor(u); if (!a || a.held || this.time - (a.pw || -9) < .45) return; a.pw = this.time; const f = this.fx, E = this.tone(u), p = this.mid(u), y = f.gy(p.x, p.z); this.aura(a, E.c, { s1: 1 + .2 * k, t: 480, w: .2, al: .8 }); f.ring(p.x, y, p.z, 2.4 * k, .9, .4, E.c, { al: .7 }); for (let i = f.n(7 * k); i--;) f.p('line', p.x + (R() - .5) * 1.2, y + R() * .4, p.z + .2, .4 + R() * .3, .5 + R() * .5, i % 2 ? E.c : E.l, { r: Math.PI / 2, h: .1, v: V(0, 2.6 + R() * 2, 0), late: R() * .15, fi: .15 });
    },
    // ลงสนาม: วงสีประจำตัวกับเศษธาตุนิดเดียว
    land(u) { const a = this.actor(u); if (!a) return; const f = this.fx, E = this.tone(u), y = f.gy(a.pos.x, a.pos.z); f.ring(a.pos.x, y, a.pos.z, .7, 2.9, .45, E.c); f.p('glow', a.pos.x, y, a.pos.z, .3, 1.6, E.c, { s1: 2.8, flat: 1, al: .7 }); f.bits(E, a.pos.x, y + .1, a.pos.z, 7, 2.4, { w: .7 }) },
  });

  // ---------- แสงระเบิดบน UI: ใช้กับที่นั่งสำรองและปุ่มกลม วาดด้วยไล่เฉดบนผืนใสแล้วหายไปเอง
  const dot = c => { const e = document.createElement('canvas'); e.width = e.height = 64; const g = e.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(.25, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return e };
  FV.uiBurst = (par, x, y, col, k = 1) => {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; const S = 420, c = document.createElement('canvas'); c.width = c.height = S; c.style.cssText = `position:absolute;left:${x - S / 2}px;top:${y - S / 2}px;width:${S}px;height:${S}px;pointer-events:none;mix-blend-mode:screen`; par.appendChild(c); const g = c.getContext('2d'), im = dot(col), L = Array.from({ length: 44 * k | 0 }, () => { const a = R() * TAU, v = 60 + R() * 260; return { x: 0, y: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, s: 8 + R() * 22, d: .4 + R() * .55 } }); let t0 = 0;
    const f = n => { t0 = t0 || n; const t = (n - t0) / 1000; if (t > 1 || !c.isConnected) return c.remove(); g.clearRect(0, 0, S, S); g.save(); g.translate(S / 2, S / 2); g.globalCompositeOperation = 'lighter'; const e = 1 - Math.pow(1 - Math.min(1, t / .5), 3); g.globalAlpha = Math.max(0, 1 - t / .45); g.drawImage(im, -150 * k, -150 * k, 300 * k, 300 * k); g.globalAlpha = Math.max(0, 1 - t / .6); for (const [w, a] of [[16, .16], [8, .4], [3, 1]]) { g.strokeStyle = col; g.globalAlpha = Math.max(0, 1 - t / .6) * a; g.lineWidth = w; g.beginPath(); g.arc(0, 0, 30 + 130 * e * k, 0, TAU); g.stroke() } for (const q of L) { if (t > q.d) continue; const h = 1 - Math.exp(-t * 3.2), m = q.s * (1 - t / q.d); g.globalAlpha = 1 - t / q.d; g.drawImage(im, q.vx * h / 1.6 - m, q.vy * h / 1.6 + 90 * t * t - m, m * 2, m * 2) } g.restore(); requestAnimationFrame(f) }; requestAnimationFrame(f);
  };
  // ดาวเด้งขึ้นทีละดวงเหนือหัว บอกว่าตอนนี้กี่ดาว
  FV.starPop = (par, x, y, n) => { const e = D.layer(par); D.svg(e, 240, 90, `<g stroke="#121A2C" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${Array.from({ length: n }, (_, i) => `<g class="spop" style="animation-delay:${.38 + i * .12}s">${D.star(120 + (i - (n - 1) / 2) * 58, 46, 29, FV.STARC[n])}</g>`).join('')}</g>`, x - 120, y - 60); setTimeout(() => e.remove(), 2000) };
})();
