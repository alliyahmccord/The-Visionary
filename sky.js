/* The living sky: tonight's real moon over black water. One picture; each screen moves the camera. */
(() => {
const FS = `
precision highp float;
uniform vec2 R; uniform float T, ph, hz, under, deep, stars, warm, dim, wide; uniform vec4 M; uniform sampler2D tex;
float h1(float n){return fract(sin(n)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
const vec3 PEARL=vec3(.93,.92,.90), STONE=vec3(.62,.72,.84), ROSE=vec3(.86,.58,.47);
vec3 starry(vec2 p){
  vec3 c=vec3(0);
  for(int k=0;k<3;k++){float s=k==0?16.:k==1?31.:58.;vec2 g=p*s+float(k)*17.3,i=floor(g),f=fract(g)-.5;float h=h2(i+float(k)*3.1);
    vec2 o=(vec2(h2(i+.7),h2(i+2.3))-.5)*.7;float d=length(f-o),on=step(k==0?.93:k==1?.86:.80,h);
    float tw=.65+.35*sin(T*(.5+h*1.7)+h*60.);float b=k==0?.0042:k==1?.0022:.0011;
    c+=on*tw*mix(STONE,mix(PEARL,ROSE,.35),h2(i+9.))*(b*.42/(d*d+.0011))*smoothstep(.40,.04,d);}
  float m=dot(p,normalize(vec2(.55,.83)));float band=exp(-m*m*5.)*fbm(p*3.+3.);
  c+=band*band*vec3(.050,.055,.072)+exp(-m*m*24.)*pow(fbm(p*7.),2.)*vec3(.030,.024,.027);
  return c;}
float lum(){return .10+.90*(.5-.5*cos(ph));}
vec4 moon(vec2 p){
  vec2 d=(p-M.xy)/M.z;float r=length(d),aa=1.8/(M.z*min(R.x,R.y*.62));if(r>1.+aa)return vec4(0);
  float c=cos(.36),s=sin(.36);d=mat2(c,s,-s,c)*d;vec3 n=vec3(d,sqrt(max(0.,1.-dot(d,d))));
  vec2 uv=vec2(atan(n.x,n.z),asin(clamp(n.y,-1.,1.)))/3.14159+.5;
  float a=texture2D(tex,uv).r,e=.0022;float bx=texture2D(tex,uv+vec2(e,0)).r-texture2D(tex,uv-vec2(e,0)).r;
  a=pow(smoothstep(.10,.98,a),1.25);vec3 S=vec3(sin(ph),0.,-cos(ph));
  float L=dot(n,S)+bx*.35*(1.-abs(cos(ph)));float lit=L>0.?L/(L+n.z*.55+.06)*1.22:0.;lit*=smoothstep(0.,.10,L);
  vec3 col=mix(vec3(.80,.86,.95),vec3(1.,.965,.90),a)*(a*1.75+.13)*lit+a*vec3(.010,.013,.019);
  return vec4(col*M.w,1.-smoothstep(1.-aa,1.+aa,r));}
vec3 glow(vec2 p){
  float r=length(p-M.xy)/M.z,k=lum()*M.w;
  float a=exp(-max(r-1.,0.)*1.7),b=1./(1.+r*r*.55),ring=exp(-pow((r-2.35)/.55,2.));
  k*=min(1.,.26/M.z);return k*(PEARL*a*.13+STONE*b*b*.075+ROSE*ring*.012);}
vec3 sky(vec2 p){
  vec3 c=vec3(.0011,.0012,.0018);float up=p.y-hz;
  c+=vec3(.0040,.0050,.0075)*exp(-max(up,0.)*2.6);
  c+=warm*(ROSE*exp(-max(up,0.)*6.5)*.20+vec3(.30,.20,.24)*exp(-max(up,0.)*2.4)*.13);
  vec3 g=glow(p);c+=starry(p)*stars*(1.-warm*.6)*smoothstep(0.,.35,up)*(1.-clamp(g.g*3.5,0.,.85));
  float cl=smoothstep(.42,.86,fbm(vec2(p.x*1.5+T*.012,p.y*4.6)+fbm(p*2.+T*.01)*.8));
  c+=g*(.8+cl*1.5)+cl*vec3(.0007,.0008,.001);
  vec4 m=moon(p);c=mix(c,m.rgb+c*.15,m.a);c-=cl*m.a*.10*m.rgb;return c;}
vec2 wave(vec2 q){ /* slope of the water */
  vec2 s=vec2(0);float a=.55,f=1.;vec2 w=vec2(fbm(q*.35+T*.03),fbm(q*.35-T*.025+4.))*2.2;q+=w;
  for(int i=0;i<6;i++){float k=float(i),an=k*1.9+.4;vec2 d=vec2(cos(an)*.45,sin(an));d=normalize(d);float t=dot(q,d)*f+T*(.32+.17*k);s+=d*cos(t+sin(t*.5+k)*.8)*a;f*=1.83;a*=.70;}
  return s;}
vec3 water(vec2 p){
  float dy=max(hz-p.y,0.),z=1./(dy+.035);vec2 q=vec2(p.x*z*2.3,z*4.6);
  vec2 s=wave(q)*smoothstep(30.,5.,z);float near=smoothstep(0.,1.1,dy);
  vec2 rf=vec2(p.x+s.x*(.02+dy*.16),2.*hz-p.y+s.y*(.03+dy*.34));
  float up=max(rf.y-hz,0.);vec3 c=vec3(.0006,.0007,.0010)+vec3(.0050,.0062,.0090)*exp(-up*2.4)*pow(smoothstep(-1.,1.1,s.y),2.);
  c+=warm*ROSE*exp(-up*5.)*.10*(.6+.5*s.y);
  float my=M.y-hz,k=lum()*M.w;float nx=(p.x-M.x)/(.045+dy*.26)+s.x*1.25,ny=(dy-my*.8)/(.12+dy*.95)+s.y*1.25;
  float gl=exp(-nx*nx*1.5-ny*ny*2.3);float path=exp(-pow((p.x-M.x)/(.05+dy*.34),2.));
  float sp=pow(gl,2.2);
  c+=k*(mix(STONE,PEARL,.65)*sp*1.05+STONE*gl*gl*.05+PEARL*path*exp(-dy*2.)*.008);
  float line=exp(-dy*70.);c+=k*PEARL*line*path*.10;
  c*=mix(1.,.30,near*near);return c;}
vec3 below(vec2 p){
  float d=clamp(deep,0.,1.);vec2 L=vec2(M.x*.5,1.45);vec2 v=p-L;float a=atan(v.x,-v.y),dist=length(v);
  float sh=fbm(vec2(a*7.+T*.020,T*.05))*fbm(vec2(a*17.-T*.030,3.-T*.04));sh=smoothstep(.12,.52,sh);
  float fall=exp(-dist*(.85+d*1.6));vec3 tint=mix(vec3(.50,.66,.76),STONE,.35);
  vec3 c=vec3(.0010,.0016,.0024)*(1.-d*.6);
  c+=tint*fall*(.020+sh*sh*.62)*(1.-d*.80)*(.5+.5*lum());
  float s=(p.y-.72)*2.4;vec2 q=vec2(p.x*2.6,(1.25-p.y)*5.);float ca=pow(1.-abs(2.*fbm(q+vec2(T*.05,T*.09))-1.),7.);
  c+=tint*ca*smoothstep(-.4,1.,s)*(1.-d)*(1.-d)*.30*(.4+.6*lum());
  for(int k=0;k<2;k++){float z=k==0?9.:17.;vec2 g=p*z+vec2(sin(T*.05+float(k))*.8,T*(.05+.03*float(k)));vec2 i=floor(g),f=fract(g)-.5;float h=h2(i+float(k)*5.);vec2 o=(vec2(h2(i+.3),h2(i+1.7))-.5)*.75;float r=length(f-o);c+=step(.84,h)*PEARL*(k==0?.0007:.0004)/(r*r+.0035)*(.25+.5*fall+.35*d)*smoothstep(.5,.1,r)*.55;}
  float e=smoothstep(.62,1.,d);vec2 b=p-vec2(0.,-1.02+.06*sin(T*.3));float bl=length(b*vec2(1.,1.35));
  c+=e*(ROSE*exp(-bl*3.4)*.50+vec3(.55,.28,.22)*exp(-bl*2.1)*.055)*(.92+.08*sin(T*.9));
  return c;}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*R)/min(R.x,R.y*.62);vec3 c;
  if(under<.999){c=p.y>hz?sky(p):water(p);if(under>.001)c=mix(c,below(p),smoothstep(0.,1.,under));}else c=below(p);
  c*=dim;c=c/(1.+c*.22);c=pow(max(c,0.),vec3(.4545*1.06));
  c+=(h2(gl_FragCoord.xy+fract(T)*61.)-.5)*.016;gl_FragColor=vec4(c,1.);}`;
const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

/* where the camera is on each screen: horizon, moon x y size brightness, stars, underwater, depth */
const PLACE = {
  Today:   { hz: -.16, M: [.13, .50, .215, 1], stars: 1, under: 0, deep: 0 },
  Cosmos:  { hz: -1.9, M: [.9, 1.7, .12, 1],   stars: .62, under: 0, deep: 0 },
  Vision:  { hz: -1.7, M: [.27, .93, .56, 1],  stars: .7, under: 0, deep: 0 },
  Play:    { hz: .50,  M: [.18, .80, .10, 1],   stars: 1, under: 0, deep: 0 },
  Journey: { hz: .36,  M: [.31, .70, .085, 1], stars: 1, under: 0, deep: 0 },
  Within:  { hz: 1.7,  M: [.1, 2.2, .12, 1],   stars: 0, under: 1, deep: .12 }
};
const S = window.Sky = { ok: false, ph: Math.PI, warm: 0, T: 0, dim: 1, place: PLACE };
let gl, U = {}, cv, cur = null, from = null, to = null, t0 = 0, dur = 1, raf = 0, last = 0, dirty = true, q = 1, slow = 0, seen = 0, ready = false;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const flat = o => [o.hz, ...o.M, o.stars, o.under, o.deep];
S.go = (p, ms = 1500) => { if (S.still) return S.still(typeof p === 'string' ? PLACE[p] : { ...PLACE.Today, ...p }); const o = flat(typeof p === 'string' ? PLACE[p] : { ...PLACE.Today, ...p }); if (!cur || calm.matches) { cur = o; to = null; dirty = true; return; } from = cur.slice(); to = o; t0 = performance.now(); dur = ms; dirty = true; };
function boot() {
  gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power', preserveDrawingBuffer: !!window.__film }); if (!gl) return;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(P)); gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  ['R', 'T', 'ph', 'hz', 'under', 'deep', 'stars', 'warm', 'dim', 'M'].forEach(k => U[k] = gl.getUniformLocation(P, k));
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 1, 1, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, new Uint8Array([90]));
  const put = () => { const m = S.image; gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); const c = document.createElement('canvas'); c.width = c.height = 1024; c.getContext('2d').drawImage(m, 0, 0, 1024, 1024); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); ready = true; dirty = true; };
  S.loaded.then(put, () => { ready = true; dirty = true; }); S.ok = true;
}
function fit() { const w = innerWidth, h = cv.clientHeight || innerHeight, k = Math.min(Math.min(devicePixelRatio || 1, 2) * .8 * q, Math.sqrt(9e5 * q / (w * h))); const a = Math.max(2, Math.round(w * k)), b = Math.max(2, Math.round(h * k)); if (Math.abs(a - cv.width) > 2 || Math.abs(b - cv.height) > 2) { cv.width = a; cv.height = b; gl.viewport(0, 0, a, b); } }
S.draw = () => {
  fit(); if (to) { const k = Math.min(1, (performance.now() - t0) / dur), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; cur = from.map((v, i) => v + (to[i] - v) * e); if (k >= 1) to = null; }
  gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, S.T); gl.uniform1f(U.ph, S.ph); gl.uniform1f(U.hz, cur[0]); gl.uniform4f(U.M, cur[1], cur[2], cur[3], cur[4]); gl.uniform1f(U.stars, cur[5]); gl.uniform1f(U.under, cur[6]); gl.uniform1f(U.deep, cur[7]); gl.uniform1f(U.warm, S.warm); gl.uniform1f(U.dim, S.dim); gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (ready && !cv.classList.contains('on')) cv.classList.add('on');
};
function loop(now) {
  raf = requestAnimationFrame(loop); if (document.hidden || !S.ok || !cur || window.__film) { last = now; return; }
  const gap = S.busy ? 90 : to ? 0 : 32; if (now - last < gap) return; if (calm.matches && !dirty) return;
  const dt = Math.min(.1, (now - last) / 1000); last = now; S.T += dt; dirty = false;
  if (!to) { seen++; if (dt > .055 && !S.busy) slow++; if (seen > 60) { if (slow > 30 && q > .4) q *= .75; seen = slow = 0; } }
  try { S.draw(); } catch (e) { S.ok = false; }
}
S.start = c => { cv = c; const im = S.image = new Image(); S.loaded = new Promise((y, n) => { im.onload = () => y(im); im.onerror = n; }); im.src = S.src || 'moon.jpg'; try { boot(); } catch (e) { S.ok = false; console.warn('Still sky:', e.message); }
  if (S.ok) { cv.addEventListener('webglcontextlost', e => { e.preventDefault(); S.ok = false; }); cv.addEventListener('webglcontextrestored', () => { try { boot(); } catch (e) { S.ok = false; } }); addEventListener('resize', () => dirty = true); document.addEventListener('visibilitychange', () => dirty = true); raf = requestAnimationFrame(loop); } else flatSky(); };

/* no live picture on this device: the same scene from stills, with the right moon and the same camera moves */
function flatSky() {
  document.documentElement.classList.add('nosky'); const b = document.createElement('div'); b.id = 'flat'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = '<i class="sk"></i><canvas width="480" height="480"></canvas><i class="wt"></i><i class="ud"></i>'; cv.replaceWith(b); const [sk, mo, wt, ud] = b.children; let at = null;
  S.still = o => { at = o; const w = innerWidth, h = b.clientHeight || innerHeight, k = Math.min(w, h * .62), r = o.M[2] * k, x = w / 2 + o.M[0] * k, y = h / 2 - o.M[1] * k; mo.style.width = mo.style.height = 2 * r + 'px'; mo.style.transform = `translate(${x - r}px,${y - r}px)`; mo.style.boxShadow = `0 0 ${r * .9}px ${r * .12}px rgba(214,218,226,.20)`; wt.style.transform = `translate(${x - w / 2}px,${h / 2 - o.hz * k}px)`; sk.style.opacity = Math.min(1, .35 + o.stars * .65) * (1 - o.under); mo.style.opacity = wt.style.opacity = 1 - o.under; ud.style.opacity = o.under; ud.style.setProperty('--d', o.deep); };
  S.disc(mo, S.ph); addEventListener('resize', () => at && S.still(at));
}

/* a small moon of any phase, painted from the same lunar map */
let px = null; const N = 512;
S.disc = async (c, ph, lit = 1) => { await S.loaded.catch(() => 0); if (!px) { const k = document.createElement('canvas'); k.width = k.height = N; const x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(S.image, 0, 0, N, N); px = x.getImageData(0, 0, N, N).data; }
  const w = c.width, x = c.getContext('2d'), o = x.createImageData(w, w), D = o.data, r = w / 2 - 1, C = Math.cos(.36), Z = Math.sin(.36), sx = Math.sin(ph), sz = -Math.cos(ph);
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { let a = (i + .5 - w / 2) / r, b = -(j + .5 - w / 2) / r; const R = Math.hypot(a, b); if (R > 1.02) continue; const X = a * C - b * Z, Y = a * Z + b * C, n = Math.sqrt(Math.max(0, 1 - X * X - Y * Y)); const u = Math.min(N - 1, Math.max(0, (Math.atan2(X, n) / Math.PI + .5) * N | 0)), v = Math.min(N - 1, Math.max(0, (.5 - Math.asin(Math.max(-1, Math.min(1, Y))) / Math.PI) * N | 0));
    let t = px[(v * N + u) * 4] / 255; t = Math.min(1, Math.max(0, (t - .1) / .88)); t = Math.pow(t * t * (3 - 2 * t), 1.25); const L = X * sx + n * sz; let l = L > 0 ? L / (L + n * .55 + .06) * 1.22 * Math.min(1, L / .1) : 0; const s = Math.pow((t * 1.02 + .05) * l * lit + t * .03 + .006, .45) * 255, k = (j * w + i) * 4; D[k] = s; D[k + 1] = s * .985; D[k + 2] = s * .96; D[k + 3] = 255 * Math.min(1, Math.max(0, (1 - R) * r + .5)); }
  x.putImageData(o, 0, 0); };
})();
