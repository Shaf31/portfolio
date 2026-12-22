/* One canvas behind everything: drifting light, and the artwork with its mirrored surroundings. */
const GL = (() => {
  const cv = document.getElementById('gl'), gl = cv.getContext('webgl2', { antialias: false, alpha: false });
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const none = () => {};
  if (!gl) { document.body.classList.add('nogl'); return { show: (u, r, t, cb) => cb && cb(), rect: none, clear: none, prefetch: none }; }
  const FS = `#version 300 es
precision highp float;
uniform vec2 R,M;uniform float T,t,D;uniform sampler2D A,B;uniform vec4 ra,rb;uniform vec2 fa,fb;uniform vec2 sa,sb;out vec4 o;
float h(vec2 p){uvec2 q=uvec2(ivec2(floor(p)))*uvec2(1597334677u,3812015801u);uint n=(q.x^q.y)*1597334677u;n^=n>>15;n*=2246822519u;n^=n>>13;return float(n)*(1./4294967295.);}
vec2 g(vec2 p){float a=h(p)*6.2831;return vec2(cos(a),sin(a));}
float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(dot(g(i),f),dot(g(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(g(i+vec2(0,1)),f-vec2(0,1)),dot(g(i+1.),f-1.),u.x),u.y);}
vec3 wisps(vec2 p){
 vec2 c=(p-.5*R)/R.y,q=c*1.5+vec2(n(c*1.7+T*.045),n(c*1.7+9.-T*.035))*1.5;
 float a=n(q*1.7+T*.02),w=n(c*2.3-4.+T*.03);
 float r=pow(max(0.,1.-abs(a)*1.6),mix(16.,110.,smoothstep(-.35,.3,w)));
 float m=smoothstep(.06,.5,n(c*3.1+20.+vec2(T*.05,-T*.04)));
 vec3 col=vec3(.50,.55,.70)*r*m*.62;
 vec2 e=(p-M)/R.y;float b=exp(-dot(e,e)*16.)*(.65+.8*n(c*3.+T*.12));
 return col+vec3(.012,.075,.235)*max(b,0.)+.012;}
vec3 plate(sampler2D s,vec4 r,vec2 f,vec2 z,vec2 p){
 if(f.x<.5)return wisps(p);
 vec2 u=(p-r.xy)/r.zw,m=1.-abs(mod(u,2.)-1.);float lod=max(0.,log2(z.x/r.z)-.35);
 vec2 d=max(max(r.xy-p,p-r.xy-r.zw),0.);
 if(f.y>.5){float side=R.x>R.y?smoothstep(.52,.30,p.x/R.x):smoothstep(.34,.14,abs(p.y/R.y-.55));vec3 c=textureLod(s,m,lod+side*3.).rgb;return c*mix(.66,.17,side);}
 if(d.x+d.y<=0.)return textureLod(s,m,lod).rgb;
 vec2 j=(vec2(h(p),h(p+7.))-.5)*.035;
 vec3 c=textureLod(s,clamp(m+j,.0,1.),lod+3.2).rgb;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.75);
 return c*(.035+.27*exp(-length(d)/R.y*2.1));}
void main(){
 vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),c=.5*R,q=p-c;
 float k=sin(3.14159*clamp(t,0.,1.));
 if(k>.002){float s=1.0471976,a=atan(q.y,q.x)+t*.9,l=length(q);a=abs(mod(a,s)-s*.5);
  q=mix(q,vec2(cos(a),sin(a))*l*1.05,smoothstep(0.,1.,k))*(1.-.22*k);}
 vec2 w=q+c;float x=smoothstep(.3,.7,t);
 vec3 col=x<=0.?plate(A,ra,fa,sa,w):x>=1.?plate(B,rb,fb,sb,w):mix(plate(A,ra,fa,sa,w),plate(B,rb,fb,sb,w),x);
 col*=1.-.45*k;
 vec4 r=rb;bool art=fb.x>.5&&fb.y<.5&&t>=1.&&p.x>=r.x&&p.y>=r.y&&p.x<=r.x+r.z&&p.y<=r.y+r.w;
 if(!art){
  if(fb.x>.5){vec2 gr=abs(fract(p/(R.y/11.))-.5);float ln=smoothstep(.5-11.*D/R.y,.5,max(gr.x,gr.y));col+=ln*.045*x;}
  col*=1.-.55*pow(length((p-c)/R)*1.25,3.);
  float gn=h(p+floor(T*14.)*17.);col+=(gn-.5)*.055*(1.+1.5*col.r);}
 o=vec4(col,1.);}`;
  const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.bindAttribLocation(pr, 0, 'p'); const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['R', 'M', 'T', 't', 'D', 'A', 'B', 'ra', 'rb', 'fa', 'fb', 'sa', 'sb'].forEach(k => U[k] = gl.getUniformLocation(pr, k));

  const blank = { r: [0, 0, 1, 1], f: [0, 0], s: [1, 1], tex: null };
  let a = blank, b = blank, t = 1, dpr = 1, dirty = true, want = null, token = 0;
  const m = [innerWidth / 2, innerHeight / 2], mt = [...m], cache = new Map();
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 1.75); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; dirty = true; };
  addEventListener('resize', size); size();
  addEventListener('pointermove', e => { mt[0] = e.clientX; mt[1] = e.clientY; }, { passive: true });

  function load(url) {
    if (cache.has(url)) return cache.get(url);
    const p = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; }).then(i => {
      const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, x);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return { tex: x, s: [i.naturalWidth, i.naturalHeight] };
    });
    p.catch(() => cache.delete(url)); cache.set(url, p);
    if (cache.size > 8) { const k = cache.keys().next().value, old = cache.get(k); cache.delete(k); old.then(v => { v.dead = true; sweep(v); }).catch(none); }
    return p;
  }
  const bin = new Set();
  const sweep = v => { if (v) bin.add(v); bin.forEach(x => { if (x.tex !== a.tex && x.tex !== b.tex) { gl.deleteTexture(x.tex); bin.delete(x); } }); };
  const go = n => { a = b; b = n; t = calm ? 1 : 0; dirty = true; };

  let last = 0, T = 30, slow = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (t < 1) { t = Math.min(1, t + dt / 1.35); dirty = true; if (t === 1) { a = blank; sweep(); } }
    if (want) { let far = 0; b.r = b.r.map((v, i) => { const d = want[i] - v; far = Math.max(far, Math.abs(d)); return v + d * (calm ? 1 : .16); }); dirty = true; if (far < .3) { b.r = want; want = null; } }
    const live = !b.f[0] || t < 1;
    if (live) { slow ^= 1; if (t === 1 && slow) return; if (!calm) T += t === 1 ? dt * 2 : dt; m[0] += (mt[0] - m[0]) * .06; m[1] += (mt[1] - m[1]) * .06; if (calm && !dirty) return; }
    else if (!dirty) return;
    dirty = false;
    gl.viewport(0, 0, cv.width, cv.height);
    [[a, gl.TEXTURE0], [b, gl.TEXTURE1]].forEach(([x, u]) => { gl.activeTexture(u); gl.bindTexture(gl.TEXTURE_2D, x.tex); });
    gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1);
    gl.uniform2f(U.R, cv.width, cv.height); gl.uniform2f(U.M, m[0] * dpr, m[1] * dpr); gl.uniform1f(U.D, dpr);
    gl.uniform1f(U.T, T); gl.uniform1f(U.t, t);
    gl.uniform4fv(U.ra, a.r.map(v => v * dpr)); gl.uniform4fv(U.rb, b.r.map(v => v * dpr));
    gl.uniform2fv(U.fa, a.f); gl.uniform2fv(U.fb, b.f); gl.uniform2fv(U.sa, a.s); gl.uniform2fv(U.sb, b.s);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  requestAnimationFrame(frame);
  return {
    show(url, rect, title, cb) { const my = ++token; load(url).then(i => { if (my !== token) return; want = null; go({ r: rect, f: [1, title ? 1 : 0], s: i.s, tex: i.tex }); cb && cb(); }).catch(() => my === token && cb && cb()); },
    rect(r, now) { if (!b.f[0]) return; if (now) { b.r = r; want = null; } else want = r; dirty = true; },
    clear() { token++; if (b.f[0]) { want = null; go(blank); } },
    prefetch(u) { load(u).catch(none); }
  };
})();
