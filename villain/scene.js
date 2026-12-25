/* The moving scenes of the villain edition: the throne hall at the top and the fortress at the end.
   Each is a set of pictures of the same place under one light at a time (rendered in Blender, in villain/scene).
   The shaders below add the lights together, so that each can rise, flicker and flash by itself. */
'use strict';
{
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const base = document.currentScript.src.replace(/scene\.js.*/, 'scene/');
const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

const COMMON = `precision highp float;
uniform vec2 R, M; uniform float T, P, S;
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*n2(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.1; a*=.5; } return s; }
vec3 film(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
vec3 finish(vec3 c, vec2 p){ c=max(c-.0035,0.); float l=dot(c,vec3(.25,.6,.15)); c=max(mix(vec3(l),c,1.12),0.); c=pow(film(c),vec3(1./2.2)); c*=1.-.42*pow(length((p-.5)*vec2(1.05,1.15)),2.4)*1.6; return c+(h1(p*R+fract(T)*91.)-.5)*.035; }
vec2 cover(vec2 p, float A, vec2 c){ float ra=R.x/R.y; vec2 s=ra>A?vec2(1.,A/ra):vec2(ra/A,1.); vec2 o=clamp(c,s*.5,1.-s*.5); return o+(p-.5)*s; }
`;

/* p runs from the top left (0,0) to the bottom right (1,1) */
const HALL = COMMON + `
uniform sampler2D moon, win, one, two, three, depth, word; uniform vec4 K; uniform float I, G; uniform vec4 D;   // K: lights, I: intro, G: glare, D: dive (centre and size)
const float A=16./9.; const vec3 GREEN=vec3(.05,1.,.3), GOLD=vec3(1.,.74,.24);
float dec(float v){ return 8.*v*v*v; }
float flame(vec2 q, float s){    // q: from the bowl, in bowl radii, y up
  if(q.y<-.6||q.y>4.2||abs(q.x)>1.6) return 0.;
  float t=T*1.7+s*17.; vec2 w=q*vec2(1.5,.75)-vec2(0.,t*1.25); float a=fbm(w+vec2(s*7.,0.)), b=fbm(w*2.1+vec2(3.,-t*.9));
  q.x+=(a-.5)*1.1*smoothstep(-.3,2.4,q.y); float h=q.y/(1.7+2.4*a), r=.95*pow(max(1.-h,0.),.8)*smoothstep(-.12,.4,q.y)*(.35+.95*b);
  return smoothstep(0.,.6,r-abs(q.x))*smoothstep(1.05,.2,h)*(.35+1.1*b*b);
}
vec3 hall(vec2 p){
  vec2 c=vec2(.5,.47), uv=cover(p,A,c), uv0=uv; float near=texture2D(depth,uv).r;
  float z=1.+P*(.16+1.15*near)+.035*(1.-exp(-S*.09)); uv=c+(uv-c)/z; near=texture2D(depth,uv).r; uv+=M*(near-.22)*.022;
  float far=1.-near, fl=.86+.14*n2(vec2(T*7.,1.)), f2=.86+.14*n2(vec2(T*6.,9.)), f3=.88+.12*n2(vec2(T*5.,4.));
  float wave=.82+.4*pow(.5+.5*sin(near*26.+T*1.5),3.);
  vec3 m=texture2D(moon,uv).rgb; vec3 col=2.*m*m*m*1.15;
  float g=dec(texture2D(one,uv).r)*K.x*fl+dec(texture2D(two,uv).r)*K.y*f2+dec(texture2D(three,uv).r)*K.z*f3; g*=wave;
  col+=GREEN*(g*.55+g*g*.5/(1.+g*.4))+vec3(.5,.35,.4)*max(g-1.6,0.)*.4;
  vec3 w=texture2D(win,uv).rgb; w=8.*w*w*w; float veil=.75+.45*fbm(uv*vec2(5.,3.)+vec2(T*.05,-T*.03));
  vec3 tint=mix(GOLD,vec3(.55,.95,.3),smoothstep(.12,.55,abs(uv.x-.5)*1.4)); col+=w*tint*K.w*veil*.8;
  // mist, lit by whatever burns
  float mist=fbm(uv*vec2(3.2,5.)+vec2(T*.035,T*.012)); float low=smoothstep(.35,.98,uv.y);
  float hz=pow(far,2.2)*(.35+1.1*mist); col=mix(col,col*.55,hz*.5);
  col+=hz*(GREEN*(.006*K.x+.011*K.y+.02*K.z)+GOLD*.055*K.w*exp(-3.2*length((uv-vec2(.5,.38))*vec2(1.5,1.))));
  col+=low*mist*mist*(GREEN*.022*(K.x+K.y)+GOLD*.03*K.w);
  // shafts from the great window, cut by the throne and the tracery
  vec2 L=vec2(.5,.36), d=(L-uv)/34.*.95, s=uv+d*ign(gl_FragCoord.xy); float acc=0., k=1.;
  for(int i=0;i<34;i++){ vec3 q=texture2D(win,s).rgb; acc+=max(dec(q.g)-1.1,0.)*k; k*=.97; s+=d; }
  vec2 v=uv-L, dr=normalize(v*vec2(1.3,1.)+1e-4); float beam=.3+1.5*pow(n2(dr*4.5+T*.05),2.)+.55*n2(dr*13.-T*.09); 
  acc=acc/34.*beam; col+=acc*K.w*mix(GOLD*vec3(1.,.95,.7),vec3(.35,1.,.35),smoothstep(.05,.6,length(v)))*(.135+.42*G);
  // fire in the hanging bowls
  float y=1./A; vec3 fire=vec3(0.);
  for(int i=0;i<3;i++){ vec3 b=i==0?vec3(.0866,.1511,.0556):i==1?vec3(.3431,.5156,.0199):vec3(.4031,.601,.0121); float k=i==0?K.x:i==1?K.y:K.z, nb=i==0?.59:i==1?.318:.236; vec2 ub=c+(uv0-c)/(1.+P*(.16+1.15*nb)+.035*(1.-exp(-S*.09)))+M*(nb-.22)*.022;
    for(int j=0;j<2;j++){ vec2 q=vec2((j==0?ub.x-b.x:1.-ub.x-b.x),(b.y-ub.y)*y)/b.z; float f=flame(q,float(i*2+j)); fire+=k*(f*vec3(.05,1.1,.3)*1.7+f*f*f*vec3(1.5,1.7,.9)*1.8+GREEN*.10*exp(-dot(q-vec2(0,.8),q-vec2(0,.8))*.28)); } }
  col+=fire;
  // sparks
  for(int i=0;i<3;i++){ float fi=float(i), sc=9.+fi*8.; vec2 q=uv*vec2(A,1.)*sc+vec2(sin(T*.3+fi)*.6,T*(.32+.12*fi)); vec2 id=floor(q); float r=h1(id+fi*31.); vec2 o=q-id-.5-.32*vec2(sin(T*1.1+r*40.),cos(T*.9+r*70.));
    col+=step(.8,r)*smoothstep(.055,.0,length(o))*(.55+.45*sin(T*3.+r*90.))*mix(GREEN,GOLD,step(.93,r))*1.3*(K.x+K.y+K.w)*.4; }
  return col*(1.+G*1.6)+G*vec3(.10,.22,.05);
}
vec3 letters(vec2 p){            // the name cut out of black iron, with the light behind it
  float t=I; vec2 q=D.xy+(p-D.xy)/D.z; float on=smoothstep(.35,1.6,t), go=smoothstep(.4,3.,t);
  vec2 L=vec2(mix(-.05,.62,go),.5+.16*sin(t*.9)-.05); float asp=R.x/R.y;
  float blur=texture2D(word,q,5.).r, edge=texture2D(word,q,2.5).r, w=texture2D(word,q).r;
  vec2 d=(L-q)/36.*.96, s=q+d*ign(gl_FragCoord.xy); float acc=0., k=1.;
  for(int i=0;i<36;i++){ vec2 e=s*vec2(asp,1.)*4.+vec2(-T*.35,T*.22); float fire=n2(e)*.62+n2(e*2.3+3.1)*.33; fire=.35+2.6*fire*fire; acc+=texture2D(word,s,1.).r*k*fire*exp(-3.4*length((s-L)*vec2(asp*.62,1.))); k*=.962; s+=d; }
  acc/=36.; float behind=exp(-1.9*length((q-L)*vec2(asp*.62,1.))), tex=fbm(q*vec2(asp,1.)*26.);
  vec3 lit=mix(GREEN*vec3(1.4,1.,.9),GOLD*1.3,smoothstep(.55,1.,behind)); 
  vec3 col=vec3(.010,.013,.012)*(.4+tex)*on; col+=lit*(edge*(1.-w))*.5*on*behind*(.6+tex);
  col+=w*lit*on*(.05+5.*behind*behind*behind)*(.7+.6*fbm(q*vec2(asp,1.)*7.+T*.4)); float ry=acc*acc*7.+acc*.5; col+=ry*on*mix(GREEN*vec3(1.2,1.,.9),GOLD*1.2,smoothstep(.5,.95,behind)*.8)*1.5; col+=blur*lit*.03*on;
  return col*(1.+G*7.)+G*G*vec3(.9,1.,.35);
}
void main(){ vec2 p=vec2(gl_FragCoord.x/R.x,1.-gl_FragCoord.y/R.y); vec3 c; float x=smoothstep(4.25,4.6,I); if(x>=1.) c=hall(p); else c=letters(p); gl_FragColor=vec4(finish(c,p),1.); }`;

const GATE = COMMON + `
uniform sampler2D sky, win, flash, cut, depth; uniform vec3 F;   // F: flash, its place, bolt seed
const float A=16./9.;
void main(){ vec2 p=vec2(gl_FragCoord.x/R.x,1.-gl_FragCoord.y/R.y), c=vec2(.66,.55), uv=cover(p,A,c); uv=c+(uv-c)/(1.02+.10*P);
  float dep=texture2D(depth,uv).r; uv+=M*(dep-.4)*-.008;
  float al=texture2D(cut,uv).r; vec2 q=uv*vec2(A,1.);
  // storm clouds
  vec2 w=q*vec2(1.6,2.6)/(.35+uv.y*.9)*.62+vec2(T*.012,0.); float a=fbm(w+vec2(0.,T*.01)), b=fbm(w*1.9+a*1.8+vec2(T*.02,0.)), cl=smoothstep(.2,.95,a*.55+b*.65);
  vec3 col=mix(vec3(.004,.010,.009),vec3(.05,.085,.075),cl*cl)*(1.1-.35*uv.y); float low=smoothstep(.25,.85,uv.y); col+=vec3(.07,.12,.09)*low*(.5+.7*b);
  float over=exp(-7.*length((uv-vec2(.6,.2))*vec2(1.,.8))); col+=vec3(.02,.4,.12)*over*(.2+.9*b*b)*(.8+.2*sin(T*.7));
  float fd=exp(-3.*abs(uv.x-F.y))*(1.-.5*uv.y); col+=vec3(.55,.75,.8)*F.x*fd*(.12+1.2*pow(b,2.5));
  float bx=F.y+(fbm(vec2(uv.y*7.,F.z))-.5)*.24+(fbm(vec2(uv.y*31.,F.z+4.))-.5)*.05, dx=abs(uv.x-bx); col+=vec3(.8,1.,.95)*F.x*F.x*step(uv.y,.72)*(.0016/(dx+.0007)+.03*exp(-dx*40.));
  // the fortress: storm light, window, lightning
  vec3 s=texture2D(sky,uv).rgb, g=texture2D(win,uv).rgb; s=s*s*s*4.6; g=4.*g*g*g*(2.2+.35*n2(vec2(T*4.,2.))); float f=texture2D(flash,uv).r; f=2.*f*f*f;
  vec3 body=s+g+vec3(.75,.92,1.)*f*F.x*1.5; float m=fbm(q*vec2(2.4,5.)+vec2(-T*.03,T*.006)); float fog=clamp(dep*1.15*(.55+.9*m),0.,1.);
  vec3 air=mix(vec3(.012,.026,.022),vec3(.05,.085,.07),low)+vec3(.25,.33,.33)*F.x*fd*.5; body=mix(body,air,fog);
  float vale=smoothstep(.72,1.02,uv.y+.16*(m-.5)); body=mix(body,air*(.7+1.2*m),vale*.85); col=mix(col,body,al);
  float hal=exp(-dot((uv-vec2(.648,.625))*vec2(A,1.),(uv-vec2(.648,.625))*vec2(A,1.))*60.); col+=vec3(.02,.5,.17)*hal*.5*(.7+.6*m);
  for(int i=0;i<3;i++){ float fi=float(i); vec2 r=p*vec2(R.x/R.y,1.)*(1.+fi*.6)*vec2(38.,2.6); r.x+=r.y*(1.1+.2*fi); r.y-=T*(5.2-fi*.8); vec2 id=floor(r); float h=h1(id+fi*17.); vec2 o=fract(r)-.5; col+=step(.62,h)*smoothstep(.09,.0,abs(o.x+(h-.8)*1.4))*smoothstep(.5,.1,abs(o.y))*vec3(.35,.5,.47)*(.035+.35*F.x)*(1.-fi*.25); }
  gl_FragColor=vec4(finish(col,p),1.); }`;

function stage(canvas, frag, names, ready) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, frag)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const loc = {}, u = (n, ...v) => { const l = loc[n] ??= gl.getUniformLocation(pr, n); if (l) gl[`uniform${v.length}f`](l, ...v); };
  const tex = (unit, name, src, mip) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.uniform1i(gl.getUniformLocation(pr, name), unit); };
  const load = () => Promise.all(Object.entries(names).map(([n, file], i) => { return fetch(base + file).then(r => { if (!r.ok) throw Error(file); return r.blob(); }).then(b => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).catch(() => createImageBitmap(b))).then(im => tex(i, n, im)); }));
  let scale = 1; const size = () => { const r = canvas.getBoundingClientRect(), k = Math.min(devicePixelRatio, 1.5, 1920 / r.width) * scale; const w = Math.round(r.width * k), h = Math.round(r.height * k); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); } u('R', w, h); };
  return { u, tex, load, size, draw: () => gl.drawArrays(gl.TRIANGLES, 0, 3), slower: () => { if (scale > .5) scale *= .8; } };
}
// Calls step(seconds) for each frame while the canvas is on screen, and lowers the resolution on slow machines.
function run(canvas, st, step) {
  let on = false, t0 = performance.now(), last = 0, slow = 0, seen = 0; const f = now => { if (!on) return; requestAnimationFrame(f); const dt = now - last; last = now; if (++seen > 10) { slow = dt > 30 && dt < 400 ? slow + 1 : Math.max(0, slow - .5); if (slow > 24) { slow = 0; st.slower(); } } st.size(); step((now - t0) / 1000); st.draw(); };
  new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; if (v && !on) { on = true; seen = 0; requestAnimationFrame(f); } else on = v; }, { rootMargin: '10%' }).observe(canvas);
}
const mouse = [0, 0], eased = [0, 0]; addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse[0] = e.clientX / innerWidth - .5; mouse[1] = e.clientY / innerHeight - .5; } }, { passive: true });
const ease = st => { eased[0] += (mouse[0] - eased[0]) * .04; eased[1] += (mouse[1] - eased[1]) * .04; st.u('M', -eased[0], -eased[1]); };

/* ---- the opening and the hall ---- */
const hallBox = document.querySelector('.hall');
if (hallBox) {
  const cv = hallBox.querySelector('canvas'), root = document.documentElement, skip = hallBox.querySelector('.skip');
  const END = 9.2; let start = null, from = 0; const url = new URLSearchParams(location.search);
  let seen = calm || !!location.hash || scrollY > 40; try { seen = seen || sessionStorage.wen === '1'; } catch {}
  const settle = () => { root.classList.add('awake'); hallBox.classList.remove('opening'); try { sessionStorage.wen = '1'; } catch {} };
  const scroll = () => { const r = hallBox.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))); };
  const menu = document.querySelector('.over'), vars = () => { hallBox.style.setProperty('--p', scroll().toFixed(4)); menu?.classList.toggle('solid', hallBox.getBoundingClientRect().bottom < 90); }; addEventListener('scroll', vars, { passive: true }); vars();
  let st = null; try { st = stage(cv, HALL, { moon: 'hall-moon.webp', win: 'hall-window.webp', one: 'hall-one.webp', two: 'hall-two.webp', three: 'hall-three.webp', depth: 'hall-depth.webp' }); } catch (e) { console.warn(e); }
  if (!st) settle(); else {
    const word = () => {        // the name as a mask, and the place of its I, which is the way in
      const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const x = c.getContext('2d'), asp = innerWidth / innerHeight, two = asp < .9, L = two ? ['RUI', 'WEN'] : ['RUI WEN'];
      x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 1024); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; const sq = 2048 / 1024 / asp;   // the mask is stretched to the window
      let fs = 400; x.font = `800 ${fs}px Cinzel`; const wide = Math.max(...L.map(s => x.measureText(s).width)); fs *= Math.min((two ? .82 : .8) * 2048 / (wide * sq), two ? .3 * 1024 / 290 * 400 / fs : .42 * 1024 / 290);
      x.font = `800 ${fs}px Cinzel`; const cap = fs * .7; let I = .5, Y = .5;
      L.forEach((s, i) => { const w = x.measureText(s).width * sq, y = 512 + cap / 2 + (two ? (i ? 1 : -1) * cap * .68 : 0), x0 = 1024 - w / 2; x.save(); x.translate(x0, y); x.scale(sq, 1); x.fillText(s, 0, 0); x.restore(); if (!i) { I = (x0 + (x.measureText('RU').width + x.measureText('I').width / 2) * sq) / 2048; Y = (y - cap / 2) / 1024; } });
      st.tex(6, 'word', c, true); return [I, Y];
    };
    const go = async () => {
      await Promise.all([st.load(), document.fonts.load('800 40px Cinzel', 'RUIWEN').catch(() => 0)]); let door = word(); let w0 = innerWidth / innerHeight; addEventListener('resize', () => { const a = innerWidth / innerHeight; if (Math.abs(a - w0) > .05 && hallBox.classList.contains('opening')) { w0 = a; door = word(); } });
      cv.classList.add('ready'); let jump = seen ? 20 : 0; if (!seen) hallBox.classList.add('opening'); else settle();
      if (url.has('at')) jump = +url.get('at');
      const leave = () => { if (hallBox.classList.contains('opening')) { jump += Math.max(0, 7.9 - now); settle(); } }; let now = 0;
      skip?.addEventListener('click', leave); for (const e of ['wheel', 'touchmove', 'keydown']) addEventListener(e, leave, { passive: true, once: true });
      let t0 = null; const step = t => {
        if (t0 === null) t0 = t; if (url.has('at')) t = t0; const s = now = t - t0 + jump, hit = (at, up = .16, over = .9, fall = .7) => s < at ? 0 : Math.min(1, (s - at) / up) * (1 + over * Math.exp(-(s - at) / fall));
        if (s > 7.7 && hallBox.classList.contains('opening')) settle();
        const dive = Math.pow(Math.max(0, s - 2.7) / 1.9, 2.6); st.u('D', door[0], door[1], 1 + dive * 30, 0); st.u('I', s); st.u('T', t + 40); st.u('S', Math.max(0, s - 4.6)); st.u('P', scroll());
        st.u('K', hit(5.1), hit(5.8), hit(6.5), hit(7.35, .22, 2.2, .8)); st.u('G', s < 4.6 ? Math.pow(smooth(3.7, 4.6, s), 3) : .9 * Math.exp(-(s - 4.6) * 5) + (s > 7.35 ? .75 * Math.exp(-(s - 7.35) * 2.2) : 0)); ease(st);
      };
      if (calm) { st.size(); step(20); st.draw(); addEventListener('resize', () => { st.size(); step(20); st.draw(); }); } else run(cv, st, step);
    };
    go().catch(e => { console.warn(e); settle(); });
  }
}

/* ---- the fortress in the storm ---- */
const gate = document.querySelector('.gate canvas');
if (gate) {
  const begin = async () => { let st; try { st = stage(gate, GATE, { sky: 'gate-sky.webp', win: 'gate-window.webp', flash: 'gate-flash.webp', cut: 'gate-cut.webp', depth: 'gate-depth.webp' }); if (!st) return; await st.load(); } catch (e) { console.warn(e); return; }
    gate.classList.add('ready'); let next = 1.2, at = -9, x = .4, seed = 1;
    const step = t => { if (t > next) { at = t; x = .12 + Math.random() * .8; seed = Math.random() * 50; next = t + 3.5 + Math.random() * 6; } const d = t - at; const f = d < 0 ? 0 : Math.max(Math.exp(-d * 9), d > .14 ? .8 * Math.exp(-(d - .14) * 5) : 0); const r = gate.getBoundingClientRect(); st.u('F', f, x, seed); st.u('T', t + 60); st.u('P', Math.min(1, Math.max(0, 1 - r.top / innerHeight))); st.u('S', 0); ease(st); };
    if (calm) { st.size(); step(1); st.draw(); } else run(gate, st, step); };
  const o = new IntersectionObserver(e => { if (e.some(q => q.isIntersecting)) { o.disconnect(); begin(); } }, { rootMargin: '120%' }); o.observe(gate);
}
}
