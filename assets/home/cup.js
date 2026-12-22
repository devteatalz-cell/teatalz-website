/* The cup of chai at 1:07 in the morning. A still picture (a/cup.webp) paints first; the moving tea, one fragment
   shader, fades in over it once the page is idle. No proper graphics chip, reduced motion or an old phone: the picture stays. */
(() => {
  const cv = document.getElementById('cup'), hero = document.getElementById('top'); let W, H, cx, cy, R;
  const place = () => { W = hero.clientWidth; H = hero.clientHeight; const wide = W > 860; R = wide ? Math.min(W * .212, H * .415) : Math.min(W * .39, H * .23); cx = wide ? W * .757 : W * .5; cy = wide ? H * .545 : H * .75;
    hero.style.setProperty('--cx', cx + 'px'); hero.style.setProperty('--cy', cy + 'px'); hero.style.setProperty('--r', R + 'px'); };
  place(); let fit = null; addEventListener('resize', () => { place(); if (fit) fit(); });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const N = 8;
  const fs = `
precision highp float;
uniform vec2 S; uniform float T; uniform vec3 C; uniform vec3 P[${N}];
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;mat2 m=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){s+=a*n(p);p=m*p*2.03+9.7;a*=.5;}return s;}
float soft(vec2 p){float a=.55,s=0.;for(int i=0;i<3;i++){s+=a*n(p);p=p*1.9+5.3;a*=.45;}return s;}
float wave(vec2 u){
  float z=.006*sin(u.x*7.+T*.8)+.005*sin(u.y*9.-T*.7+u.x*3.)+.004*sin((u.x+u.y)*13.+T*1.1);
  for(int i=0;i<${N};i++){float a=T-P[i].z;if(a>0.&&a<6.){float d=length(u-P[i].xy),w=a*.36;z+=.030*exp(-a*.85)*exp(-34.*(d-w)*(d-w))*sin(38.*(d-w));}}
  return z;}
vec3 ring(vec2 u,float slope,vec3 base){ // porcelain under a warm lamp and a cool window
  float d=length(u);vec3 q=normalize(vec3(u/max(d,.001)*slope,1.));
  float w=max(dot(q,normalize(vec3(.62,.5,.62))),0.),c=max(dot(q,normalize(vec3(-.75,.25,.5))),0.);
  float s=pow(max(dot(q,normalize(vec3(.42,.36,1.))),0.),60.);
  return base*(.14+vec3(1.15,.86,.62)*w*.95+vec3(.50,.38,1.)*c*.42)+vec3(1.,.80,.56)*s*.30;}
void main(){
  vec2 px=gl_FragCoord.xy,u=(px-C.xy)/C.z;float d=length(u),e=1.6/C.z;
  // table: dark wood, lamp pool
  float g=fbm(vec2(u.x*1.1+u.y*.25,u.y*13.+fbm(u*2.)*2.));
  vec3 col=mix(vec3(.052,.022,.046),vec3(.150,.052,.088),g*.62);
  col*=.55+1.75*exp(-1.1*length(u-vec2(.55,.45)));
  col+=vec3(.10,.06,.26)*exp(-1.3*length(u-vec2(-1.5,.9)))*.55;
  // shadow under the saucer
  col*=1.-.78*smoothstep(1.72,1.10,length(u-vec2(-.10,-.12)));
  // saucer: plum glaze, thin gold edge
  float sm=smoothstep(1.43+e,1.43-e,d);
  float lip=smoothstep(1.30,1.42,d),well=smoothstep(1.14,1.02,d);
  vec3 sc=ring(u,mix(-.24,.95,lip)-well*.8,vec3(.235,.062,.150));
  vec3 au=ring(u,.55,vec3(1.,.66,.24));
  sc=mix(sc,au,smoothstep(e*1.5,0.,abs(d-1.405)-.013));
  sc*=1.-.66*smoothstep(1.42,.96,length(u-vec2(-.08,-.10)));
  col=mix(col,sc,sm);
  // handle
  vec2 k=mat2(.82,.57,-.57,.82)*u;float hd=length((k-vec2(1.17,0.))*vec2(1.,1.18))-.215;float hh=abs(hd)-.066;
  float hs=abs(length((k-vec2(1.12,-.09))*vec2(1.,1.18))-.215)-.085;col*=1.-.38*smoothstep(.05,-.04,hs)*step(1.,d);
  vec2 dir=normalize(k-vec2(1.17,0.));vec3 hc=ring(vec2(dir.x*.82-dir.y*.57,dir.x*.57+dir.y*.82)*1.,hd*13.,vec3(.46,.105,.255));
  col=mix(col,hc,smoothstep(e*1.4,-e*1.4,hh)*smoothstep(.97,.99,d));
  // cup wall and rim
  float cm=smoothstep(1.0+e,1.0-e,d);
  vec3 wall=ring(u,(d-.965)*30.,vec3(.46,.105,.255));
  vec3 inn=ring(-u,.9,vec3(.95,.80,.72))*.92;wall=mix(wall,inn,smoothstep(.950,.940,d));
  wall=mix(wall,ring(u,.35,vec3(1.,.68,.27)),smoothstep(e*1.4,0.,abs(d-.952)-.011));
  col=mix(col,wall,cm);
  // chai
  float R=.905;vec2 o=vec2(.012,0.);float z=wave(u);
  vec2 gr=vec2(wave(u+o.xy)-z,wave(u+o.yx)-z)/.012;
  float r=length(u),an=atan(u.y,u.x);float sw=r*2.6-T*.035;vec2 v=mat2(cos(sw),sin(sw),-sin(sw),cos(sw))*u;
  float milk=fbm(v*2.3+vec2(fbm(v*2.1+T*.02),fbm(v*2.7-T*.015))*1.7);
  vec3 tea=mix(vec3(.330,.128,.050),vec3(.690,.375,.185),smoothstep(.20,.92,milk)*.86);
  tea=mix(tea,vec3(.210,.066,.032),smoothstep(.66,.905,r)*.80);
  vec3 q=normalize(vec3(-gr*1.35,1.));
  float lw=max(dot(q,normalize(vec3(.55,.45,.8))),0.);
  tea*=.42+.92*lw*exp(-.42*length(u-vec2(.45,.38)));
  vec2 m=q.xy*1.5+u;                                  // the lamp and the window, seen in the tea
  float lamp=exp(-26.*dot(m-vec2(.40,.36),m-vec2(.40,.36)));
  vec2 b=q.xy*.6+u-vec2(-.50,.40);float win=exp(-34.*dot(b,b));
  tea+=vec3(1.,.74,.42)*lamp*.85+vec3(.60,.52,1.)*win*.26;
  float foam=smoothstep(.62,.80,fbm(vec2(an*5.,r*22.)+T*.02))*smoothstep(.80,.895,r)*.34;tea=mix(tea,vec3(.86,.60,.40),foam);
  tea*=1.-.55*smoothstep(-.02,.30,.905-length(u-vec2(-.05,-.06)))*0.;
  tea*=mix(.42,1.,smoothstep(.0,.16,R-length(u-vec2(-.045,-.05))));
  col=mix(col,tea,smoothstep(R+e,R-e,d));
  // steam, curling up the screen
  vec2 s=vec2(u.x*1.15+.16*sin(u.y*1.8+T*.27),u.y*.60-T*.07);float w1=soft(s*1.5+vec2(T*.015,0.)),st=soft(s*1.9+vec2(w1*1.7,w1*.9));
  float mask=smoothstep(1.45,.10,length((u-vec2(.04,.40))*vec2(1.12,.66)));
  float a=smoothstep(.40,.98,st)*mask*.60;
  col=mix(col,vec3(.98,.84,.84)*(.66+.34*w1),a);
  col+=(h(px+fract(T))-.5)*.022;
  gl_FragColor=vec4(pow(max(col,0.),vec3(.86)),1.);
}`;
  function start() {
    const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true }); if (!gl) return;
    const par = gl.getExtension('KHR_parallel_shader_compile'), pr = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pr, o); }
    gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr);
    const wait = () => { if (par && !gl.getProgramParameter(pr, par.COMPLETION_STATUS_KHR)) return setTimeout(wait, 40); if (gl.getProgramParameter(pr, gl.LINK_STATUS)) tea(gl, pr); }; wait();
  }
  function tea(gl, pr) {
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pr, n), uS = U('S'), uT = U('T'), uC = U('C'), uP = U('P[0]'), P = new Float32Array(N * 3).fill(-99);
    let k, q = 1, raf = 0, on = true, i = 0, last = 0, t0 = performance.now(), pt = 0, slow = 0, dead = false;
    const now = () => (performance.now() - t0) / 1000 + 20;
    const draw = () => { gl.uniform2f(uS, cv.width, cv.height); gl.uniform1f(uT, now()); gl.uniform3f(uC, cx * k, (H - cy) * k, R * k); gl.uniform3fv(uP, P); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    fit = () => { k = Math.min(devicePixelRatio || 1, W > 860 ? 1.5 : 1.25) * (innerWidth > 1700 ? .8 : 1) * q; cv.width = W * k; cv.height = H * k; gl.viewport(0, 0, cv.width, cv.height); draw(); };
    const loop = t => { // a phone that cannot keep up first gets fewer pixels, then a still cup
      if (pt && t - pt < 400) slow = slow * .94 + (t - pt) * .06; pt = t; if (slow > 42) { slow = 0; if (q > .5) { q *= .7; fit(); } else { dead = true; return; } }
      draw(); raf = requestAnimationFrame(loop); };
    const run = v => { cancelAnimationFrame(raf); pt = 0; if (v && !dead) raf = requestAnimationFrame(loop); };
    window.ripple = (x, y) => { P.set([(x - cx) / R, -(y - cy) / R, now()], (i++ % N) * 3); };
    hero.addEventListener('pointermove', e => { const b = hero.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (Math.hypot(x - cx, y - cy) < R && performance.now() - last > 170) { last = performance.now(); ripple(x, y); } }, { passive: true });
    hero.addEventListener('pointerdown', e => { const b = hero.getBoundingClientRect(); ripple(e.clientX - b.left, e.clientY - b.top); }, { passive: true });
    fit(); cv.classList.add('on'); setTimeout(() => ripple(cx - R * .3, cy + R * .25), 900);
    new IntersectionObserver(([e]) => run(on = e.isIntersecting)).observe(hero); document.addEventListener('visibilitychange', () => run(!document.hidden && on));
  }
  const soon = () => (window.requestIdleCallback || (f => setTimeout(f, 300)))(start, { timeout: 2500 });
  if (document.readyState === 'complete') soon(); else addEventListener('load', soon, { once: true });
})();
