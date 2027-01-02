// เอฟเฟกต์ของทั้งสองฝั่ง: อนุภาคเนื้อเนียนรวมวาดเป็นสองชุด รอยฟัน กระสุน โล่พลัง และพื้นที่เตือนบนพื้น
(function () {
  const FV = window.FV, T = window.THREE, V = (x, y, z) => new T.Vector3(x, y, z), TAU = Math.PI * 2, R = Math.random, N = 512;
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  // ชุดภาพเคลื่อนไหวจากการจำลองใน tools/fx-bake.js แผ่น 16 × 16 ช่อง  n เฟรม loop หมุนวน pick สุ่มหนึ่งแบบ
  const FLIP = { boom: { at: 0, n: 64, tint: '#57504b' }, flame: { at: 64, n: 31, tint: '#3a2d26' }, smoke: { at: 112, n: 48, dull: 1 }, splash: { at: 160, n: 30, dull: 1 }, leaf: { at: 192, n: 16, loop: 1, dull: 1 }, shard: { at: 208, n: 16, loop: 1, dull: 1 }, drop: { at: 224, n: 8, pick: 1, dull: 1 }, slash: { at: 232, n: 4, pick: 1 }, bolt: { at: 236, n: 8, pick: 1 }, chunk: { at: 244, n: 8, loop: 1, dull: 1 }, ring: { at: 252, n: 1 }, dust: { at: 253, n: 1, dull: 1 }, rune: { at: 254, n: 1 }, burn: { at: 255, n: 1, dull: 1 } };
  const CELL = { glow: 0, line: 1, glint: 2, plus: 3, hex: 4 };
  const SPARE = { boom: ['glow'], flame: ['glow'], smoke: ['glow', 0, .25], splash: ['glow'], leaf: ['glint'], shard: ['glint'], drop: ['glint'], slash: ['line', .3], bolt: ['line', .12], chunk: ['glint'], ring: ['glow', 0, .4], rune: ['hex', 0, .6] };

  // ---------- รูปแสงพื้นฐาน 4 ช่องต่อแถว คำนวณทีละจุดให้ขอบนุ่มจริง
  const atlas = () => {
    const c = document.createElement('canvas'); c.width = c.height = N * 4; const g = c.getContext('2d', { willReadFrequently: false });
    const cell = (i, f) => { g.save(); g.beginPath(); g.rect(i % 4 * N, (i >> 2) * N, N, N); g.clip(); g.translate(i % 4 * N + N / 2, (i >> 2) * N + N / 2); f(rng(i * 91 + 7)); g.restore() };
    const rad = (x, y, r, L) => { const q = g.createRadialGradient(x, y, 0, x, y, r); L.forEach(([k, a]) => q.addColorStop(k, `rgba(255,255,255,${a})`)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2) };
    const px = (i, f) => { const M = 256, e = document.createElement('canvas'); e.width = e.height = M; const q = e.getContext('2d'), I = q.createImageData(M, M); for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) { const j = (y * M + x) * 4, v = f((x + .5) / M * 2 - 1, (y + .5) / M * 2 - 1); I.data[j] = I.data[j + 1] = I.data[j + 2] = 255; I.data[j + 3] = Math.max(0, Math.min(255, v * 255 + Math.random() - .5)) } q.putImageData(I, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(e, i % 4 * N, (i >> 2) * N, N, N) }, sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) };
    // แสงฟุ้งแบบเลนส์: แกนเล็กจ้า แล้วจางยาว
    px(0, (x, y) => { const r = Math.hypot(x, y); return (.62 * Math.exp(-r * r * 26) + .42 / (1 + r * r * 34) - .012) * (1 - sm(.72, 1, r)) });
    // เส้นประกาย: หัวร้อนจัด หางยาวบางลง
    px(1, (x, y) => { const k = sm(-1, .86, x), w = .035 + .2 * k * k, h = 1 - sm(.86, .97, x); return Math.min(1, Math.exp(-y * y / (w * w)) * k * k * h + .25 * Math.exp(-y * y / (w * w * 9)) * k * k * h) });
    // จุดวาววับ: แกนกลมกับแฉกแสงบางไม่เท่ากัน
    px(2, (x, y) => { const r = Math.hypot(x, y), s = (a, l, w) => { const c = Math.cos(a), n = Math.sin(a), u = Math.abs(x * c + y * n), v = Math.abs(-x * n + y * c); return Math.exp(-v / (w * (1.02 - Math.min(1, u / l)))) * Math.pow(Math.max(0, 1 - u / l), 2.2) }; return Math.min(1, Math.exp(-r * r * 150) + .22 * Math.exp(-r * r * 22) + .5 * s(.12, .95, .02) + .3 * s(1.62, .7, .018) + .12 * s(.8, .5, .015) + .12 * s(-.75, .45, .015)) * (1 - sm(.85, 1, r)) });
    cell(3, () => { for (const [s, a] of [[1.3, .06], [1.18, .1], [1, 1]]) { g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); const w = 50 * s, l = 150 * s, q = 24; g.roundRect(-w, -l, w * 2, l * 2, q); g.roundRect(-l, -w, l * 2, w * 2, q); g.fill() } rad(0, 0, 240, [[0, .3], [1, 0]]) });
    cell(4, () => { const H = (r, w, a, x = 0, y = 0) => { g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(x + Math.cos(i * TAU / 6 + .5236) * r, y + Math.sin(i * TAU / 6 + .5236) * r); g.closePath(); if (w) { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = w; g.stroke() } else { g.fillStyle = `rgba(255,255,255,${a})`; g.fill() } }; H(226, 0, .1); for (const [w, a] of [[26, .08], [14, .18], [5, 1]]) H(226, w, a); g.save(); g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(Math.cos(i * TAU / 6 + .5236) * 224, Math.sin(i * TAU / 6 + .5236) * 224); g.clip(); for (let y = -4; y < 5; y++) for (let x = -4; x < 5; x++) H(36, 2, .16 + .5 * Math.pow(Math.hypot(x + (y % 2) / 2, y) / 4.5, 2), (x + (y & 1) / 2) * 66, y * 57); g.restore() });
    const t = new T.CanvasTexture(c); t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return t;
  };

  // a ขนาด มุม แบนราบ  c สีกับความทึบ  b ช่อง เรืองแสง สลาย กวาด  h สีร้อนกับเฟรม (เฉพาะชุดภาพเคลื่อนไหว)
  const VERT = `attribute vec3 p;attribute vec4 a,c,b,h;varying vec2 q;varying vec4 k,e,w;void main(){float s=sin(a.z),o=cos(a.z);vec2 r=position.xy*a.xy;r=vec2(r.x*o-r.y*s,r.x*s+r.y*o);vec4 m;if(a.w>.5)m=viewMatrix*vec4(p+vec3(r.x,0.,-r.y),1.);else{m=viewMatrix*vec4(p,1.);m.xy+=r;}gl_Position=projectionMatrix*m;q=position.xy+.5;k=c;e=b;w=h;}`;
  // ไล่สีตามความเข้มแบบของร้อน: จางเป็นสีเข้ม กลางเป็นสีแท้ แรงสุดเป็นขาว
  const RAMP = `vec3 ramp(float g,vec3 c){return pow(vec3(max(g,1e-4)),.62/max(c,vec3(.12)))*step(1e-3,g);}float sweep(float x,float z){return z>0.?(1.-smoothstep(z-.1,z,x))*smoothstep(z-1.05,z-.25,x):1.;}`;
  const FRAG = `uniform sampler2D m;varying vec2 q;varying vec4 k,e,w;${RAMP}void main(){float i=floor(e.x+.5);float t=texture2D(m,(vec2(mod(i,4.),3.-floor(i/4.))+mix(vec2(.004),vec2(.996),q))/4.).a;t=clamp((t-e.z)/max(.08,1.-e.z),0.,1.)*sweep(q.x,e.w);float a=t*k.a;if(a<.003)discard;gl_FragColor=vec4(mix(k.rgb*a,ramp(t,k.rgb)*1.2*k.a,e.y),a*(1.-e.y*.95));}`;
  // ชุดภาพเคลื่อนไหว: R แสงบนเนื้อ G แสงในตัว B ความทึบ เกลี่ยระหว่างสองเฟรม
  const FLIPF = `uniform sampler2D m;varying vec2 q;varying vec4 k,e,w;${RAMP}vec3 tile(float i){return texture2D(m,(vec2(mod(i,16.),15.-floor(i/16.))+clamp(q,.006,.994))/16.).rgb;}void main(){float n=abs(e.y),i=floor(w.w),j=i+1.;if(e.y<0.){i=mod(i,n);j=mod(j,n);}else j=min(j,n-1.);vec3 s=mix(tile(e.x+i),tile(e.x+j),fract(w.w));float d=e.z>0.?smoothstep(e.z*.8,e.z*.8+.3,max(s.b,s.g)):1.;s*=d*sweep(q.x,e.w);float a=s.b*k.a;vec3 o=(k.rgb*s.r+ramp(s.g,w.rgb)*1.15)*k.a;if(a+o.r+o.g+o.b<.006)discard;gl_FragColor=vec4(o,a);}`;
  class Batch {
    constructor(max, tx, order, frag) {
      this.max = max; const g = this.g = new T.InstancedBufferGeometry(); g.setIndex([0, 1, 2, 2, 1, 3]); g.setAttribute('position', new T.Float32BufferAttribute([-.5, .5, 0, .5, .5, 0, -.5, -.5, 0, .5, -.5, 0], 3)); this.A = {}; for (const [k, n] of [['p', 3], ['a', 4], ['c', 4], ['b', 4], ['h', 4]]) { const t = this.A[k] = new T.InstancedBufferAttribute(new Float32Array(max * n), n); t.setUsage(T.DynamicDrawUsage); g.setAttribute(k, t) }
      this.m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { m: { value: tx } }, vertexShader: VERT, fragmentShader: frag, transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); this.m.frustumCulled = false; this.m.renderOrder = order; this.L = [];
    }
    write() {
      const { p, a, c, b, h } = this.A, L = this.L, n = Math.min(this.max, L.length); for (let i = 0; i < n; i++) { const q = L[i], j = i * 4; q.p.toArray(p.array, i * 3); a.array[j] = q.sx; a.array[j + 1] = q.sy; a.array[j + 2] = q.r; a.array[j + 3] = q.flat; c.array[j] = q.cr; c.array[j + 1] = q.cg; c.array[j + 2] = q.cb; c.array[j + 3] = q.al; b.array[j] = q.cell; b.array[j + 1] = q.add; b.array[j + 2] = q.er; b.array[j + 3] = q.sw; const z = q.hot; if (z) { h.array[j] = z[0]; h.array[j + 1] = z[1]; h.array[j + 2] = z[2]; h.array[j + 3] = q.fr } } this.g.instanceCount = n; this.m.visible = n > 0; if (n) for (const k in this.A) { const t = this.A[k]; t.clearUpdateRanges ? (t.clearUpdateRanges(), t.addUpdateRange(0, n * t.itemSize)) : 0; t.needsUpdate = true }
    }
  }

  // ---------- พื้นที่บนพื้น: วงกลม กรวย หรือแถบตรง ใช้บอกระยะของวางและท่าของบอส
  const ZF = `uniform float k,r,w,t,f,o;uniform vec2 d;uniform vec3 c;varying vec2 q;void main(){float L=length(q),a=dot(q,d),b=abs(q.x*d.y-q.y*d.x),i,s;if(k<.5){i=r-L;s=L/r;}else if(k<1.5){i=min(r-L,(a-b*w)*.75);s=L/r;}else{i=min(min(a,r-a),w-b);s=a/r;}if(i<0.)discard;float e=(1.-smoothstep(.015,.075,i))+exp(-i*5.)*.5,v=k<.5?L-t*.7:a-b*.55-t*1.5,h=(.5+.5*sin(v*5.65))*(.5+.5*sin(v*5.65))*.15,g=f<0.?0.:(1.-smoothstep(f-.03,f+.01,s))*.26+exp(-abs(s-f)*26.)*.5;gl_FragColor=vec4(c*1.25,(.1+e*.8+h+g)*o);}`;
  class Zone {
    constructor(par, order) { const m = this.m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide, uniforms: { k: { value: 0 }, r: { value: 1 }, w: { value: 1 }, t: { value: 0 }, f: { value: -1 }, o: { value: 1 }, d: { value: new T.Vector2(1, 0) }, c: { value: new T.Color('#38E8FF') }, z: { value: 1 } }, vertexShader: 'uniform float z;varying vec2 q;void main(){q=vec2(position.x,-position.y)*z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: ZF })); m.rotation.x = -Math.PI / 2; m.renderOrder = order; m.visible = false; par.add(m) }
    // k 0 วงกลม 1 กรวย 2 แถบ  r = ระยะเป็นช่อง  w = ความกว้าง
    set(x, y, z, k, r, w, dx, dz, col, f = -1, o = 1) { const m = this.m, u = m.material.uniforms, s = r * 2 + 1, G = FV.GEO; m.visible = true; m.position.set(x, y, z); m.scale.set(s * G.CW, s * G.LZ, 1); u.z.value = s; u.k.value = k; u.r.value = r; u.w.value = w; u.d.value.set(dx, dz); u.c.value.set(col).convertLinearToSRGB(); u.f.value = f; u.o.value = o }
    off() { this.m.visible = false }
  }

  // ธาตุของแต่ละเด็ค: สีหลัก สีเข้ม สีสว่าง เศษที่ปลิว และนิสัยของเศษ
  const EL = { CI: { c: '#FF6A1F', d: '#C22A0A', l: '#FFD27A', bit: 'flame', s: [.34, .6], g: 2.4, puff: '#3a2a26' }, TI: { c: '#2FA0FF', d: '#0B55C9', l: '#BFF3FF', bit: 'drop', s: [.12, .26], g: -8, puff: '#cfeaff' }, GR: { c: '#48D66E', d: '#13803F', l: '#E4FF9A', bit: 'leaf', s: [.2, .38], g: -1.6, puff: '#d8e8c0' }, EC: { c: '#A64BFF', d: '#5A16B8', l: '#FFB8F0', bit: 'shard', s: [.16, .36], g: 1.1, puff: '#2a1838' }, boss: { c: '#FF7A2A', d: '#7a2a10', l: '#FFE3A0', bit: 'flame', s: [.3, .6], g: 2, puff: '#4a403a' } };


  class Fx {
    constructor(st) {
      this.st = st; this.tx = atlas(); this.sheet(); this.air = new Batch(2200, this.tx, 42, FRAG); this.gnd = new Batch(500, this.tx, 11, FRAG); this.vol = new Batch(900, this.tf, 41, FLIPF); this.low = new Batch(300, this.tf, 11, FLIPF);
      st.scene.add(this.low.m, this.gnd.m, this.vol.m, this.air.m); this.q = 1; this.zones = []; this.domes = []; this.time = 0; this.cc = {};
    }
    // แผ่นภาพจำลอง โหลดเบื้องหลัง เครื่องการ์ดจอในตัวย่อเหลือครึ่งเพื่อประหยัดหน่วยความจำ
    sheet() {
      const t = this.tf = new T.Texture(), im = new Image(); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; im.onload = async () => { try { await im.decode() } catch (e) { } let s = im; if (FV.igpu) { s = document.createElement('canvas'); s.width = s.height = 2048; const g = s.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, 2048, 2048) } t.image = s; t.needsUpdate = true; this.ready = true }; let n = 0; const go = () => { if (FV.WEB) im.src = 'art/fx/sheet.webp?v=1' + (n ? '&r=' + n : ''); else FV.loadJs('art/fx/sheet.js').then(() => { im.src = FV.FXSHEET }, again) }, again = () => { if (n++ < 5) setTimeout(go, n * 3000) }; im.onerror = again; go();
    }
    el(S) { return S && S.boss ? EL.boss : EL[S && S.team] || EL.CI }
    rgb(c) { return this.cc[c] || (this.cc[c] = (() => { const q = new T.Color(c); q.convertLinearToSRGB(); return [q.r, q.g, q.b] })()) }
    // หนึ่งอนุภาค o: v ความเร็ว g แรงโน้มถ่วง dr แรงต้าน s ขนาด (s1 ปลายทาง) w/h อัตราส่วน r มุม vr หมุน add เรืองแสง er สลาย sw กวาด al ความทึบ late หน่วงเวลา
    // st ยืดตามทิศที่พุ่ง  wb ปลิวส่าย  fl วูบวาบ  hot สีแสงในตัว  f0 เฟรมเริ่ม (0 ถึง 1)  sp เฟรมต่อวินาทีของชุดหมุนวน
    p(cell, x, y, z, t, s, col, o = {}) {
      if (!this.ready && FLIP[cell]) { const k = SPARE[cell]; if (!k) return null; cell = k[0]; if (k[1]) o = { ...o, h: k[1] }; if (k[2]) o = { ...o, al: (o.al || 1) * k[2] } }   // แผ่นภาพยังไม่มา ใช้รูปแสงพื้นฐานแทนไปก่อน
      const F = FLIP[cell], L = (F ? o.flat ? this.low : this.vol : o.flat ? this.gnd : this.air), max = L.max - 20; if (L.L.length >= max) return null; const c0 = this.rgb(F && F.tint ? o.tint || F.tint : col), q = { p: V(x, y, z), v: o.v || null, g: o.g || 0, dr: o.dr || 0, t: -(o.late || 0), d: t, s0: s, s1: o.s1 === undefined ? s : o.s1, w: o.w || 1, h: o.h || 1, h1: o.h1, r: o.r || 0, vr: o.vr || 0, flat: o.flat ? 1 : 0, cell: F ? F.at : CELL[cell] || 0, add: F ? F.loop ? -F.n : F.n : o.add === undefined ? 1 : o.add, e: o.er || 0, er: 0, sweep: o.sw || 0, sw: 0, al0: o.al || 1, fi: o.fi || 0, al: 0, cr: c0[0], cg: c0[1], cb: c0[2], sx: 0, sy: 0, f: o.f || null, still: o.still, st: o.st || 0, wb: o.wb || 0, fl: o.fl || 0, ph: R() * 40, hot: null, fr: 0 };
      if (F) { const h = o.hot ? this.rgb(o.hot) : F.dull ? c0.map(v => .45 + v * .55) : this.rgb(col); q.hot = h; q.F = F; q.n = F.n; q.f0 = F.pick ? Math.floor(R() * F.n) : F.loop ? R() * F.n : (o.f0 || 0) * (F.n - 1); q.fr = q.f0; q.sp = o.sp === undefined ? 14 + R() * 12 : o.sp } else if (o.c1) { q.c1 = this.rgb(o.c1); q.c0 = c0 }
      L.L.push(q); return q;
    }
    n(k) { return Math.max(1, Math.round(k * this.q)) }
    step(d) {
      this.time += d; for (const B of [this.low, this.gnd, this.vol, this.air]) {
        let j = 0; const L = B.L; for (let i = 0; i < L.length; i++) {
          const q = L[i]; q.t += d; if (q.t >= q.d) continue; L[j++] = q; if (q.t < 0) { q.al = 0; q.sx = q.sy = 0; continue } const k = q.t / q.d, e = 1 - (1 - k) * (1 - k) * (1 - k), v = q.v;
          if (v) { v.y += q.g * d; if (q.wb) { v.x += Math.sin(q.t * 7 + q.ph) * q.wb * d; v.y += Math.cos(q.t * 5 + q.ph * 2) * q.wb * .6 * d; v.z += Math.cos(q.t * 6 + q.ph) * q.wb * .6 * d } if (q.dr) v.multiplyScalar(Math.exp(-q.dr * d)); q.p.addScaledVector(v, d) } if (q.f) q.f(q, k, d);
          const s = q.s0 + (q.s1 - q.s0) * e; q.sx = s * q.w; q.sy = s * (q.h1 === undefined ? q.h : q.h + (q.h1 - q.h) * k); if (q.st && v) { const a = v.x, b = v.y * .74 - v.z * .67, l = Math.hypot(a, b); q.r = Math.atan2(b, a); q.sx = q.sy * (1 + l * q.st) } else q.r += q.vr * d; q.er = q.e * k; q.sw = q.sweep ? .02 + k * q.sweep : 0;
          q.al = q.al0 * (q.still ? 1 : k < .45 ? 1 : (1 - k) / .55) * (q.fi ? Math.min(1, k / q.fi) : 1); if (q.fl) q.al *= 1 - q.fl * (.5 + .5 * Math.sin(q.t * 46 + q.ph * 9)); if (q.F) { if (q.F.loop) q.fr = (q.f0 + q.t * q.sp) % q.n; else if (!q.F.pick) q.fr = q.f0 + (q.n - 1 - q.f0) * k } if (q.c1) { q.cr = q.c0[0] + (q.c1[0] - q.c0[0]) * k; q.cg = q.c0[1] + (q.c1[1] - q.c0[1]) * k; q.cb = q.c0[2] + (q.c1[2] - q.c0[2]) * k }
        } L.length = j; B.write();
      }
      for (const z of this.zones) if (z.m.visible) { z.m.material.uniforms.t.value = this.time; if (z.t !== undefined) { z.t += d; const k = z.t / z.d; z.m.material.uniforms.f.value = Math.min(1.05, k * 1.05); z.m.material.uniforms.o.value = k < 1 ? 1 : Math.max(0, 1 - (k - 1) * 5); if (k > 1.2) { z.off(); z.t = undefined; z.free = true } } }
      for (const m of this.domes) if (m.visible) { m.k += d / m.d; const k = m.k; if (k >= 1) { m.visible = false; continue } m.scale.setScalar(m.s * (.72 + .28 * (1 - Math.pow(1 - Math.min(1, k * 5), 3)))); const u = m.material.uniforms; u.t.value = this.time; u.k.value = k; u.o.value = k > .7 ? (1 - k) / .3 : Math.min(1, k * 9); if (m.a && !m.a.dying) m.position.set(m.a.pos.x, .3 + m.a.gy, m.a.pos.z) }
    }
    zone(...a) { let z = this.zones.find(q => q.free); if (!z) { z = new Zone(this.st.scene, 9.5); this.zones.push(z) } z.free = false; z.set(...a); return z }
    // เตือนพื้นที่ก่อนโดน เติมสีจนเต็มพอดีกับเวลาที่โดน
    tell(x, y, z, k, r, w, dx, dz, col, sec) { const q = this.zone(x, y, z, k, r, w, dx, dz, col, 0); q.t = 0; q.d = sec; return q }
    clear() { for (const B of [this.air, this.gnd, this.vol, this.low]) { B.L.length = 0; B.write() } for (const z of this.zones) { z.off(); z.t = undefined; z.free = true } for (const m of this.domes) m.visible = false }
    // โล่พลัง: ฟิล์มโปร่งแบบฟองสบู่ ขอบสว่าง มีคลื่นพลังไหลและลายหกเหลี่ยมจาง ๆ ตรงที่คลื่นวิ่งผ่าน
    dome(a, col, s, sec) {
      let m = this.domes.find(q => !q.visible); if (!m) { if (this.domes.length > 7) return; m = new T.Mesh(this.dg || (this.dg = new T.SphereGeometry(1, 64, 48)), new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { t: { value: 0 }, o: { value: 1 }, k: { value: 0 }, c: { value: new T.Color() } }, vertexShader: 'varying vec3 n,v,l;void main(){l=position;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}', fragmentShader: `uniform float t,o,k;uniform vec3 c;varying vec3 n,v,l;${RAMP}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float hx(vec2 p){p.x*=1.1547;p.y+=mod(floor(p.x),2.)*.5;p=abs(mod(p,1.)-.5);return abs(max(p.x*1.5+p.y,p.y*2.)-1.);}
void main(){vec3 N=normalize(n),E=normalize(v);float f=clamp(1.-abs(dot(N,E)),0.,1.),b=smoothstep(-.35,.05,l.y);float w=ns(l*2.6+vec3(0.,-t*.9,t*.4));w=ns(l*3.1+w*1.8+vec3(t*.5,0.,-t*.3));float fl=pow(max(0.,1.-abs(2.*w-1.)),7.);vec2 g=vec2(atan(l.z,l.x)*3.2,asin(clamp(l.y,-1.,1.))*3.6);float e=1.-smoothstep(.02,.09,hx(g)),y=mix(1.2,-.5,clamp(k*3.,0.,1.)),u=(l.y-y)/.16,s=exp(-u*u);float rim=pow(f,3.4),sp=pow(max(0.,dot(reflect(-normalize(vec3(-.45,.8,.5)),N),E)),46.);float I=(rim*.95+fl*(.1+.22*f)+e*(s*.5+.05*f)+s*.14+sp*.7)*b*o;gl_FragColor=vec4(ramp(min(I,1.),c)*1.1+c*.07*b*o,(.05+rim*.16)*b*o);}` })); m.renderOrder = 41.5; m.visible = false; this.st.scene.add(m); this.domes.push(m) }
      m.a = a; m.s = s; m.d = sec; m.k = 0; m.visible = true; m.material.uniforms.c.value.set(col).convertLinearToSRGB(); m.position.set(a.pos.x, .3 + a.gy, a.pos.z);
    }

    // ---------- ชุดท่าสำเร็จ
    // แสงสะท้อนบนพื้นใต้จุดที่เกิดเหตุ ทำให้เอฟเฟกต์อยู่ในฉากเดียวกับสนาม
    lit(x, z, col, s, t, al = .5) { this.p('glow', x, this.gy(x, z) + .01, z, t, s, col, { flat: 1, al }) }
    // ประกายร้อนลอยตามแรงลม
    ember(x, y, z, n, v, col, o = {}) { for (let i = this.n(n); i--;) { const a = R() * TAU, u = (.25 + R() * .75) * v, k = R(); this.p('line', x + Math.cos(a) * (o.w || .1), y + R() * (o.h || .2), z + Math.sin(a) * (o.w || .1) * .7, .4 + k * .7, .05 + R() * .06, R() < .3 ? '#FFF0C8' : col, { v: V(Math.cos(a) * u, v * (.35 + R() * .8), Math.sin(a) * u * .7), g: o.g === undefined ? -3.2 : o.g, dr: 1.7, wb: 9, st: .32, s1: .03, fl: .55 }) } }
    bits(E, x, y, z, n, v, o = {}) {
      const W = o.w || .15, H = o.h || .3, up = o.up === undefined ? .6 : o.up, K = o.k || 1, go = (c, k) => { for (let i = this.n(k); i--;) { const a = R() * TAU, u = R() * .9 + .1; c(x + Math.cos(a) * W, y + (R() - .3) * H, z + Math.sin(a) * W * .7, V(Math.cos(a) * v * u, v * (up + R() * .5) * (.4 + u * .6), Math.sin(a) * v * u * .7), R()) } };
      if (E.bit === 'flame') { this.ember(x, y, z, n * 1.1, v, E.c, { w: W, h: H, g: -2.4 }); if (n > 5) go((X, Y, Z, q, r) => this.p('flame', X, Y + .2, Z, .34 + r * .3, (.55 + r * .5) * K, E.c, { v: q.multiplyScalar(.45), dr: 2.2, s1: (.9 + r * .6) * K, r: (R() - .5) * .9, f0: .12 + r * .2 }), Math.min(7, n * .22)) }
      else if (E.bit === 'drop') go((X, Y, Z, q, r) => this.p('drop', X, Y, Z, .42 + r * .4, (.05 + r * r * .12) * K, r < .4 ? '#DDF4FF' : E.c, { v: q, g: -9.5, dr: .7, h: 1.25, r: R() * TAU, vr: (R() - .5) * 8, al: .95, hot: '#FFFFFF' }), n * 1.15);
      else if (E.bit === 'leaf') { go((X, Y, Z, q, r) => this.p('leaf', X, Y, Z, .75 + r * .65, (.17 + r * .17) * K, r < .3 ? '#B9D95A' : r < .6 ? '#5FAE3C' : '#3C8A35', { v: q.multiplyScalar(.9), g: -1.7, dr: 2.1, wb: 11, r: R() * TAU, vr: (R() - .5) * 5, hot: '#E9FFC0', still: r > .5 }), n * .75); go((X, Y, Z, q, r) => this.p('glow', X, Y, Z, .5 + r * .5, .07 + r * .07, E.l, { v: q.multiplyScalar(.55), dr: 2, wb: 8, s1: .02, fl: .5 }), n * .4) }
      else if (E.bit === 'shard') { go((X, Y, Z, q, r) => this.p('shard', X, Y, Z, .45 + r * .5, (.13 + r * r * .24) * K, r < .35 ? '#D9A6FF' : E.c, { v: q, g: -5.5, dr: 1.1, r: R() * TAU, vr: (R() - .5) * 7, hot: '#F3DCFF', sp: 10 + r * 22 }), n * .8); go((X, Y, Z, q, r) => this.p('glow', X, Y, Z, .35 + r * .5, .08 + r * .1, E.c, { v: q.multiplyScalar(.5), dr: 2, s1: .02, fl: .6 }), n * .4) }
      else go((X, Y, Z, q, r) => this.p('glow', X, Y, Z, .35 + r * .4, E.s[0] + r * (E.s[1] - E.s[0]), r < .4 ? E.l : E.c, { v: q, g: E.g, dr: 1.6, s1: .02, fl: .4, wb: 5 }), n);
    }
    // ประกายโลหะ: พุ่งเร็ว ตกตามแรงโน้มถ่วง เย็นลงจากขาวเป็นสีธาตุ
    spark(x, y, z, n, v, col, w = .8) { for (let i = this.n(n * 1.6); i--;) { const a = R() * TAU, u = v * (.3 + R() * R() * 1.1); this.p('line', x, y, z, .14 + R() * .3, .045 + R() * .05 * w, R() < .4 ? '#FFFFFF' : col, { v: V(Math.cos(a) * u, Math.sin(a) * u * .8 + v * .22, Math.sin(a * 3) * u * .35), g: -13, dr: 2.6, st: .62, c1: col }) } }
    ring(x, y, z, s0, s1, t, col, o = {}) { this.p('ring', x, y, z, t, s0, col, { s1: s1 * 1.1, flat: 1, r: R() * TAU, er: .55, ...o }) }
    gy(x, z) { const p = this.st.props; return .17 + (p ? p.height(x, z) : 0) }
    // รอยฟัน: เส้นคมหนึ่งเส้นกับลมที่ตามมา
    slash(x, y, z, E, dir, s, flip) { const r = (flip ? .55 : -.45) * dir + (R() - .5) * .3, o = { sw: 2, er: .5, r: dir < 0 ? r + Math.PI * .5 : r - Math.PI * .5 }; this.p('slash', x, y, z, .34, s * 1.14, E.c, o); this.p('slash', x, y, z, .22, s * 1.02, E.l, { ...o, late: .015, h: .94, al: .85 }); this.lit(x, z, E.c, s * 1.3, .22, .3) }
    // เนื้อธาตุที่แตกออกตอนโดน: ไฟลุก น้ำกระเซ็น ใบไม้กับละออง หรือพลังม่วงกับผลึก
    burst(x, y, z, E, k) { k *= .82;
      if (E.bit === 'flame') this.p('flame', x, y + .42 * k, z, .5, 1.5 * k, E.c, { s1: 2.1 * k, r: (R() - .5) * .7, f0: .05 }); else if (E.bit === 'drop') { this.p('splash', x, y + .2 * k, z, .62, 1.7 * k, '#A9DCFF', { s1: 2.5 * k, r: (R() - .5) * .5, f0: .1, hot: '#FFFFFF' }); this.p('smoke', x, y, z, .4, 1.1 * k, '#DCEFF8', { s1: 1.7 * k, f0: .35, al: .35, r: R() * TAU }) }
      else if (E.bit === 'leaf') this.p('smoke', x, y, z, .5, 1.1 * k, '#BBD79A', { s1: 1.9 * k, f0: .3, al: .5, r: R() * TAU }); else if (E.bit === 'shard') this.p('flame', x, y + .15, z, .44, 1.3 * k, E.c, { s1: 2 * k, r: R() * TAU, f0: .18, tint: '#2a1440' });
    }
    // จุดปะทะ: แสงวาบสั้นมาก เนื้อธาตุ ประกาย และแสงที่ทอดลงพื้น
    hit(x, y, z, E, k) { this.p('glow', x, y, z, .13, 1.9 * k, E.l, { s1: 1.1 * k, al: .95 }); this.p('glint', x, y, z, .16, 1.5 * k, E.l, { s1: 2.1 * k, r: R() * TAU, al: .9 }); this.burst(x, y, z, E, k); this.lit(x, z, E.c, 3.4 * k, .3, .45); this.spark(x, y, z, 5 * k, 7, E.l, .8); this.bits(E, x, y, z, 5 * k, 2.9) }
    smoke(x, y, z, n, s, col, o = {}) { for (let i = this.n(n * .8); i--;) { const a = R() * TAU, k = .6 + R() * .5; this.p('smoke', x + Math.cos(a) * s * .3, y + .25 * s + R() * s * .2, z + Math.sin(a) * s * .25, (o.t || .8) * (1 + R() * .7), s * k * 1.5, col, { v: V(Math.cos(a) * (o.v || 1), (o.up || .7) * (.4 + R()), Math.sin(a) * (o.v || 1) * .6), dr: 1.6, s1: s * k * 2.3, r: (R() - .5) * 2.4, vr: (R() - .5) * .5, late: o.late, f0: .04 + R() * .16, al: (o.al || .7) * (.8 + R() * .35), fi: .05 }) } }
    // ระเบิดเต็มรูปแบบ
    blast(x, y, z, k, E = EL.boss) {
      this.p('glow', x, y + .5, z, .16, 7 * k, '#FFE2A8', { s1: 4.5 * k }); this.lit(x, z, '#FF8A2E', 11 * k, .7, .7); this.p('boom', x, y + 1.15 * k, z, 1.55, 4.4 * k, '#FF7A22', { s1: 5.2 * k, r: (R() - .5) * .3 }); this.p('boom', x + (R() - .5) * 1.4 * k, y + .9 * k, z + .2, 1.25, 2.9 * k, '#FF6A1A', { s1: 3.9 * k, r: (R() - .5) * 1.4, late: .05 }); const g = this.gy(x, z); this.ring(x, g, z, 1.5, 7 * k, .26, '#FFC98A', { al: .38, er: .8 }); this.p('dust', x, g, z, 1.1, 2 * k, '#B7A793', { s1: 8.6 * k, flat: 1, r: R() * TAU, al: .8, er: .4 });
      this.spark(x, y + .4, z, 16 * k, 12, '#FFB45A', 1.3); this.ember(x, y + .4, z, 22 * k, 5.5, '#FF8A2E', { w: .6, h: .8, g: -2 }); this.smoke(x, y, z, 4 * k, 1.5 * k, '#5d5650', { late: .3, v: 2.2, t: 1.3, up: 1.2, al: .6 });
    }
  }
  FV.Fx = Fx; FV.FxZone = Zone; FV.FXEL = EL; FV.FXCELL = CELL;
})();
