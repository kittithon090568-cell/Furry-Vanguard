// ตั้งค่ากราฟิก: ระดับสำเร็จรูป ความละเอียด เงา เอฟเฟกต์ FPS เต็มจอ และตัวปรับอัตโนมัติ
(function () {
  const FV = window.FV, PRE = { low: { res: .7, sh: 0, fx: 0 }, mid: { res: 1, sh: 1, fx: 1 }, high: { res: 1.25, sh: 2, fx: 2 }, ultra: { res: 1.6, sh: 3, fx: 2 } }, NAME = { low: 'ต่ำ', mid: 'กลาง', high: 'สูง', ultra: 'สูงสุด' };
  FV.GPRE = PRE; const O = FV.opt, T = window.THREE;
  // ชื่อการ์ดจอที่เบราว์เซอร์ใช้วาด ถ้าเป็นการ์ดจอในตัวเริ่มที่ระดับกลาง
  try { const x = document.createElement('canvas').getContext('webgl'), e = x.getExtension('WEBGL_debug_renderer_info'), s = e ? x.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; FV.gpu = ((/ANGLE \([^,]*, ([^,(]*(?:\((?:R|TM)\)[^,(]*)*)/.exec(s) || [])[1] || s).replace(/\((R|TM)\)|Direct3D.*|Laptop GPU/g, '').replace(/ +/g, ' ').trim(); const l = x.getExtension('WEBGL_lose_context'); if (l) l.loseContext() } catch (e) { FV.gpu = '' }
  FV.igpu = /Intel|UHD|Iris|SwiftShader|Basic Render|Mali|Adreno|PowerVR|Radeon Graphics/i.test(FV.gpu); const DEF = FV.igpu ? 'mid' : 'high';
  // ระดับต่ำและกลางใช้แสงสะท้อนแบบเบา: แสงรอบทิศคิดจาก LightProbe เงาสะท้อนอ่านภาพครั้งเดียว
  const CH = T.ShaderChunk, ENV = CH.envmap_physical_pars_fragment, LITE = ENV.replace('vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );', 'return vec3( 0.0 );').replace(/vec4 envMapColor = textureCubeUV\( envMap, worldNormal, 1\.0 \);\s*return [^;]*;/, '').replace('vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );', 'vec4 envMapColor = vec4( bilinearCubeUV( envMap, reflectVec, clamp( floor( roughnessToMip( roughness ) + .5 ), cubeUV_m0, CUBEUV_MAX_MIP ) ), 1.0 );'); let lite = false;
  T.Material.prototype.customProgramCacheKey = function () { return this.onBeforeCompile.toString() + (lite ? 'L' : '') };
  FV.an = () => ({ low: 2, mid: 4, high: 8, ultra: 16 })[O.g.q] || 8; O.g = { q: DEF, ...PRE[DEF], fps: 0, meter: false, auto: true, ...(O.g || {}) }; if (!O.g.man) Object.assign(O.g, PRE[DEF], { q: DEF }); // ยังไม่เคยเลือกเอง: ตั้งตามการ์ดจอที่ใช้อยู่ตอนนี้
  // ค่าที่ฉากใช้จริง: aura = ฝุ่นตามเท้าและประกายดาว dyn = เงาบอสขยับตาม bg = ฉากหลังเคลื่อนไหว
  FV.gq = () => { const g = O.g; return { sh: g.sh, fx: [.35, .7, 1.15][g.fx], aura: g.fx > 0, dyn: g.sh > 1, bg: g.q !== 'low' } };
  FV.gname = () => { const g = O.g, k = Object.keys(PRE).find(k => ['res', 'sh', 'fx'].every(i => PRE[k][i] === g[i])); return k ? NAME[k] : 'กำหนดเอง' };
  FV.preset = k => { Object.assign(O.g, PRE[k], { q: k, man: true }); FV.applyG() };
  // ความละเอียดภาพเทียบกับจอ มากกว่า 1 คือวาดใหญ่แล้วย่อให้คม cut = ส่วนที่ตัวปรับอัตโนมัติลดลง
  let cut = 1; FV.sharp = () => Math.max(.5, Math.min(2.6, (window.devicePixelRatio || 1) * O.g.res * cut));
  FV.applyG = () => { cut = 1; FV.saveOpt(); const st = FV.st; if (!st) return; st.gq = FV.gq(); st.fx.q = st.gq.fx; lite = O.g.q === 'low' || O.g.q === 'mid'; CH.envmap_physical_pars_fragment = lite ? LITE : ENV; st.arena.look(lite, O.g.q === 'ultra'); st.arena.quality(st.gq.sh); st.r.setPixelRatio(FV.sharp()); FV.fit() };
  FV.full = v => { const d = document, on = !!d.fullscreenElement; if (v === on) return; try { const p = v ? d.documentElement.requestFullscreen() : d.exitFullscreen(); if (p && p.catch) p.catch(() => { }) } catch (e) { } };
  // วัดเฟรมจริง: โชว์ตัวเลข และลดความละเอียดทีละขั้นเมื่อเครื่องวาดไม่ทัน พอเหลือแรงค่อยคืนกลับ
  let n = 0, sum = 0, el = null, good = 0, shown = 0; FV.frameTime = ms => {
    if (ms > 250) return; n++; sum += ms; if (O.g.meter && !el) { el = document.createElement('div'); el.className = 'BB fps'; document.querySelector('#wrap').appendChild(el) } else if (!O.g.meter && el) { el.remove(); el = null } if (sum < 700) return; const a = sum / n; if (el) el.textContent = Math.round(1000 / a) + ' FPS'; FV.fps = 1000 / a; n = sum = 0;
    if (!O.g.auto || !FV.st) return; const lim = O.g.fps === 30 ? 38 : 21, c = cut; if (a > lim && cut > .55) { cut = Math.max(.55, cut * .86); good = 0; shown++ } else if (a < lim * .82 && cut < 1) { if (++good > 9 && shown < 4) { cut = Math.min(1, cut / .9); good = 0 } } else good = 0; if (c !== cut) { FV.st.r.setPixelRatio(FV.sharp()); FV.fit() }
  };
  FV.cut = () => cut;
})();
