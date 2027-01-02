// ทำภาพของ UI: ท้องฟ้า art/ui/sky.webp และย้อมภาพตัวละครใน art/scene จากหมึกดำเป็นม่วงพลัม
// เปิดในหน้าเปล่าแล้วเรียก UISKY() หรือ await UIDYE(urlภาพ) ได้ data URL กลับมา
window.UISKY = (W = 1920, H = 1080) => {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('webgl2', { preserveDrawingBuffer: true }), sh = (t, s) => { const q = g.createShader(t); g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(q)); return q };
  const P = g.createProgram(); g.attachShader(P, sh(g.VERTEX_SHADER, `#version 300 es
  void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}`)); g.attachShader(P, sh(g.FRAGMENT_SHADER, `#version 300 es
  precision highp float;out vec4 o;uniform vec2 R;
  float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
  float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
  // ก้อนเมฆคิวมูลัส: ทรงกลมหลายลูกฐานเรียบ กัดขอบด้วยนอยส์
  const int N=17;const vec4 B[N]=vec4[](vec4(-3.1,.1,0,.95),vec4(-2.1,.55,.2,1.2),vec4(-1.1,.25,-.2,1.),vec4(-4.,-.1,.1,.65),vec4(-.3,-.05,.2,.65),vec4(3.2,1.1,.4,1.),vec4(4.2,1.5,.2,1.25),vec4(5.3,1.2,.1,1.05),vec4(2.4,.85,0.,.6),vec4(6.2,.95,.2,.7),vec4(1.3,-1.9,.3,.8),vec4(2.2,-1.6,.1,1.05),vec4(3.3,-1.8,.2,.9),vec4(4.2,-2.,.1,.6),vec4(-5.9,1.9,.1,.7),vec4(-5.,2.15,.2,.85),vec4(-4.2,1.95,0.,.55));
  float d(vec3 p){float m=-9.;for(int i=0;i<N;i++){vec3 q=p-B[i].xyz;q.y*=q.y<0.?2.3:1.05;m=max(m,1.-length(q)/B[i].w);}if(m<-.55)return 0.;float e=fb(p*1.55+3.);e+=.35*(fb(p*5.2)-.5);return clamp((m*1.15+e*1.25-.78)*3.2,0.,1.);}
  void main(){vec2 u=(gl_FragCoord.xy*2.-R)/R.y*3.1;float y=gl_FragCoord.y/R.y;vec3 sky=mix(vec3(.42,.83,1.),vec3(.03,.46,.93),smoothstep(0.,1.,y));
  vec3 L=normalize(vec3(-.5,.8,.55)),C=vec3(0);float T=1.;float j=h(vec3(gl_FragCoord.xy,1.));for(int i=0;i<72;i++){vec3 p=vec3(u,1.8-(float(i)+j)*.05);float a=d(p);if(a>.01){float s=0.;for(int k=1;k<6;k++)s+=d(p+L*float(k)*.15);float l=exp(-s*.62);vec3 c=mix(vec3(.50,.60,.90),vec3(1.,.995,.96),l);c+=vec3(.10,.07,.0)*l;float t=exp(-a*.34);C+=T*(1.-t)*c;T*=t;if(T<.01)break;}}
  vec3 q=sky*T+C;q=mix(vec3(dot(q,vec3(.3,.6,.1))),q,1.12);o=vec4(q+(j-.5)/200.,1);}`)); g.linkProgram(P); g.useProgram(P); g.viewport(0, 0, W, H); g.uniform2f(g.getUniformLocation(P, 'R'), W, H); g.drawArrays(g.TRIANGLES, 0, 3); return c.toDataURL('image/webp', .86);
};
// duo = true: สองสีล้วน พลัมไปส้มไปเหลือง ใช้กับภาพดวงตาหน้า Guard
window.UIDYE = async (u, duo) => {
  const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const I = g.getImageData(0, 0, c.width, c.height), d = I.data;
  const K = duo ? [[0, 42, 8, 64], [.3, 52, 12, 76], [.42, 255, 147, 48], [.58, 255, 200, 10], [1, 255, 226, 60]] : [[0, 38, 6, 54], [.16, 58, 12, 84], [.45, 138, 62, 196], [.72, 224, 176, 250], [.9, 255, 244, 224], [1, 255, 255, 255]], ramp = v => { let j = 1; while (K[j][0] < v) j++; const a = K[j - 1], b = K[j], t = (v - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(q => a[q] + (b[q] - a[q]) * t) };
  for (let p = 0; p < d.length; p += 4) { if (!d[p + 3]) continue; const r = d[p], G = d[p + 1], b = d[p + 2], mx = Math.max(r, G, b), mn = Math.min(r, G, b), s = mx ? (mx - mn) / mx : 0, w = ramp((r * .3 + G * .59 + b * .11) / 255), k = duo ? 0 : Math.max(0, Math.min(1, (s * (mx / 255) - .18) / .3)) * Math.max(0, Math.min(1, (r - b) / 50)), lift = 1 - mx / 255, y = [r + 38 * lift, G + 6 * lift, b + 54 * lift]; for (let q = 0; q < 3; q++) d[p + q] = w[q] * (1 - k) + y[q] * k }
  g.putImageData(I, 0, 0); return c.toDataURL('image/webp', .92);
};
