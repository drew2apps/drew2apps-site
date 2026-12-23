import * as THREE from 'three';
import { stage, home, clamp, mix, ease, calm } from './kit.js';

// Sizes in units of Saturn's equatorial radius. Ring edges are the measured ones.
const FLAT = 0.902, TILT = 26.73 * Math.PI / 180;
const GRAV = 0.2186, WOB = 0.2258;
// Time for one full wobble, in millions of years, from the solar torque passed on through the moons (Ward & Hamilton's q and l).
const period = (lam) => { const n = 2 * Math.PI / 29.457, w = 2 * Math.PI * 8765.8 / 10.56; return 2 * Math.PI / (1.5 * n * n / w * (0.01629 + 0.05164) / (lam + 0.00278) * Math.cos(TILT)) / 1e6; };

const RING = `
float hash(float n){return fract(sin(n*127.1)*43758.5453);}
float grain(float x){float i=floor(x),f=fract(x);return mix(hash(i),hash(i+1.),f*f*(3.-2.*f));}
// how much light a ring at radius r blocks
float ringA(float r){
  float n=grain(r*90.)*.5+grain(r*260.)*.3+grain(r*31.)*.2;
  float c=smoothstep(1.235,1.26,r)*(1.-smoothstep(1.515,1.527,r))*(.10+.22*n);
  float b=smoothstep(1.52,1.535,r)*(1.-smoothstep(1.945,1.952,r))*(.62+.38*n);
  float d=smoothstep(1.952,1.96,r)*(1.-smoothstep(2.02,2.027,r))*.07;
  float a=smoothstep(2.022,2.03,r)*(1.-smoothstep(2.262,2.27,r))*(.52+.22*n)*(1.-.9*smoothstep(.004,.0,abs(r-2.214)));
  return clamp(c+b+d+a,0.,1.);}
`;
const planetMat = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: true,
  uniforms: { sun: { value: new THREE.Vector3(1, 0.4, 0.6) }, cut: { value: 0 }, lam: { value: WOB }, inv: { value: new THREE.Matrix4() }, spin: { value: 0 }, rings: { value: 1 } },
  vertexShader: `varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `precision highp float;varying vec3 vP;uniform vec3 sun;uniform float cut,lam,spin,rings;uniform mat4 inv;uniform mat4 modelViewMatrix,projectionMatrix;${RING}
  vec3 bands(float y,float az){
    float w=.012*sin(az*7.+y*40.)+.006*sin(az*17.-y*90.);y+=w*.35;
    float s=grain((y+1.)*9.)*.55+grain((y+1.)*27.+3.)*.3+grain((y+1.)*70.)*.15;
    vec3 a=vec3(.99,.86,.63),b=vec3(.90,.66,.40),c=vec3(1.,.95,.83);
    vec3 k=mix(b,a,smoothstep(.25,.62,s));k=mix(k,c,smoothstep(.62,.86,s));
    k=mix(k,vec3(.62,.66,.60),smoothstep(.80,.97,abs(y))*.75);return k;}
  vec3 deep(float r){ // colour of the inside at depth r, by how dense it is there
    float n=1./lam-2.5,d=pow(max(0.,1.-r*r),n);
    vec3 a=vec3(1.,.93,.80),b=vec3(1.,.62,.25),c=vec3(.80,.13,.10),e=vec3(.17,.02,.08);
    float q=floor(d*13.)/13.;
    return q<.3?mix(a,b,q/.3):q<.7?mix(b,c,(q-.3)/.4):mix(c,e,(q-.7)/.3);}
  void main(){
    vec3 ro=(inv*vec4(0.,0.,0.,1.)).xyz,rd=normalize(vP-ro);vec3 k=vec3(1.,1./${FLAT},1.);
    vec3 o=ro*k,d=rd*k;float A=dot(d,d),B=dot(o,d),C=dot(o,o)-1.,D=B*B-A*C;if(D<0.)discard;
    float edge=clamp(D/max(fwidth(D),1e-6)+.5,0.,1.);float t=(-B-sqrt(D))/A;vec3 p=ro+rd*t;vec3 col;bool in_=false;float az=atan(p.z,p.x);
    if(cut>.001&&abs(az)<cut){ // inside the missing wedge: look at the two cut faces
      float best=1e9;vec3 q;
      for(int i=0;i<2;i++){float g=i==0?cut:-cut;vec3 nn=vec3(-sin(g),0.,cos(g));float dn=dot(rd,nn);if(abs(dn)<1e-5)continue;float u=-dot(ro,nn)/dn;vec3 h=ro+rd*u;
        if(u>t&&u<best&&dot(h,vec3(cos(g),0.,sin(g)))>=0.&&dot(h*k,h*k)<1.){best=u;q=h;}}
      if(best>1e8)discard;p=q;in_=true;float r=length(p*k);col=deep(r);
      vec3 fn=vec3(-sin(cut),0.,cos(cut))*(atan(p.z,p.x)>0.?-1.:1.);col*=.80+.24*max(0.,dot(fn,sun));
      col=mix(col,vec3(1.,.96,.86),smoothstep(.985,.992,r));
    }else{
      vec3 nr=normalize(p*k*k);float l=dot(nr,sun);col=bands(p.y/${FLAT},az+spin);
      float sh=1.;if(sun.y*p.y<0.){vec3 h=p-sun*(p.y/sun.y);sh=1.-ringA(length(h.xz))*.82*rings;}
      float lit=smoothstep(-.12,.9,l)*sh;
      col=mix(vec3(.36,.08,.06),col,.10+.90*lit);col+=vec3(1.,.9,.7)*pow(max(0.,1.-dot(nr,-rd)),3.)*.16*max(0.,l);
    }
    vec4 cp=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_FragDepth=(cp.z/cp.w)*.5+.5;
    gl_FragColor=vec4(col,in_?1.:edge);
  }`,
});
const ringMat = () => new THREE.ShaderMaterial({
  side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: { sun: { value: new THREE.Vector3() }, fade: { value: 1 } },
  vertexShader: `varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `precision highp float;varying vec3 vP;uniform vec3 sun;uniform float fade;${RING}
  void main(){float r=length(vP.xz),a=ringA(r);if(a<.01)discard;vec3 k=vec3(1.,1./${FLAT},1.);vec3 o=vP*k,d=sun*k;float A=dot(d,d),B=dot(o,d),D=B*B-A*(dot(o,o)-1.);
    float s=(D>0.&&B<0.)?smoothstep(0.,.05,D):0.;vec3 c=mix(vec3(.93,.77,.58),vec3(1.,.95,.86),grain(r*60.)*.8);if(r<1.527)c*=.82;
    c=mix(c,vec3(.26,.05,.05),s*.86);gl_FragColor=vec4(c,a*fade);
  }`,
});

export default function mount(root) {
  root.innerHTML = `${home}
  <div class="sat">
    <div class="sky"><h1>Saturn</h1><div class="holder"></div>
      <div class="pin" data-k="g"><b>What its gravity says</b></div><div class="pin" data-k="w"><b>What its wobble says</b></div></div>
    <section class="s-open"><p>won’t give a straight answer about what’s inside it. Two good ways of asking disagree, and I couldn’t make them agree either.</p></section>
    <section class="s-wob"><div><h2>Saturn wobbles like a spinning top</h2><p>The Sun pulls on its waist, so the pole slowly draws a circle in the sky. One lap takes about 1.8 million years. How fast it goes depends on how heavy its middle is.</p>
      <label for="yrs">Run the clock forward</label><input id="yrs" type="range" min="0" max="12" step="0.01" value="0"><output class="yrs" for="yrs"></output></div></section>
    <section class="s-cut"><div><h2>So how heavy is the middle?</h2><p>One number sums it up. A ball that’s the same all the way through scores 0.4. The more weight sits in the middle, the lower it goes. (This is a simple smooth model, not a map of the real layers.)</p>
      <label for="lam">Move the weight</label><input id="lam" type="range" min="0.17" max="0.4" step="0.0005" value="0.2258"><div class="ends"><span>All in the middle</span><span>Same all through</span></div><output class="lam" for="lam"></output>
      <div class="jump"><button data-l="${GRAV}">What gravity says</button><button data-l="${WOB}">What the wobble says</button></div></div></section>
    <section class="s-gap"><h2>They miss each other</h2>
      <div class="scale" role="img" aria-label="A scale from 0.216 to 0.230. Gravity allows at most 0.2186, or 0.2198 with every assumption stretched. The wobble gives 0.2258, give or take 0.0025."><i class="wall"></i><i class="soft"></i><svg viewBox="0 0 1000 250" preserveAspectRatio="none" aria-hidden="true"><path d="M0,250 L0,249.9 8,249.9 17,249.8 25,249.8 33,249.8 42,249.7 50,249.7 58,249.6 67,249.6 75,249.5 83,249.4 92,249.3 100,249.2 108,249.0 117,248.9 125,248.7 133,248.5 142,248.3 150,248.0 158,247.7 167,247.3 175,246.9 183,246.5 192,246.0 200,245.4 208,244.8 217,244.0 225,243.3 233,242.4 242,241.4 250,240.3 258,239.1 267,237.8 275,236.3 283,234.8 292,233.0 300,231.1 308,229.1 317,226.8 325,224.4 333,221.8 342,219.0 350,216.0 358,212.8 367,209.4 375,205.7 383,201.8 392,197.7 400,193.4 408,188.9 417,184.1 425,179.1 433,173.9 442,168.5 450,162.9 458,157.2 467,151.2 475,145.1 483,138.9 492,132.5 500,126.1 508,119.6 517,113.0 525,106.5 533,99.9 542,93.4 550,87.0 558,80.6 567,74.4 575,68.4 583,62.6 592,57.0 600,51.7 608,46.6 617,41.9 625,37.6 633,33.6 642,30.1 650,26.9 658,24.2 667,22.0 675,20.3 683,19.0 692,18.3 700,18.0 708,18.3 717,19.0 725,20.3 733,22.0 742,24.2 750,26.9 758,30.1 767,33.6 775,37.6 783,41.9 792,46.6 800,51.7 808,57.0 817,62.6 825,68.4 833,74.4 842,80.6 850,87.0 858,93.4 867,99.9 875,106.5 883,113.0 892,119.6 900,126.1 908,132.5 917,138.9 925,145.1 933,151.2 942,157.2 950,162.9 958,168.5 967,173.9 975,179.1 983,184.1 992,188.9 1000,193.4 1000,250Z"/></svg>
        <span class="a"><b>0.2186</b>The most that gravity allows</span><span class="b"><b>0.2258</b>What the wobble measures, give or take 0.0025</span></div>
      <div class="cols"><p>I pushed the gravity side as far as it would go. With every assumption stretched it reaches 0.2198, still short.</p><p>Then I built my own model of the wobble from the pull of the Sun, Jupiter and eight moons. It lands on the published value. On the way it turned up one wrong digit in the published tables.</p><p>Winds don’t fix it. Neither does the length of Saturn’s day, or Titan’s orbit. The gap is about 2.9 times the size of the error bar.</p></div></section>
    <section class="s-sure end"><h2>What would settle it</h2><p>Do the wobble fit again, and leave out one set of data each time. If one set is quietly bending the answer, that’s how you’d catch it.</p><p>I tried a shortcut, refitting the old ring measurements myself. It came out too loose to pick a side, so the puzzle is still open.</p>
      <p class="fine">The wobble measurement is R. A. Jacobson’s, from 2022.</p>
      <p class="out"><a href="https://doi.org/10.5281/zenodo.25169166">Read the paper</a><a href="/police-telegram/">Next: crack a telegram</a></p></section>
  </div>`;
  const $ = (q) => root.querySelector(q), holder = $('.holder'), sat = $('.sat');
  const s = stage(holder, { shadows: false, env: false, alpha: true }), { scene } = s;
  s.renderer.setClearColor(0, 0);
  const cam = s.camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  const lean = new THREE.Group(), body = new THREE.Group(); lean.add(body); scene.add(lean);
  const pm = planetMat(), rm = ringMat();
  const planet = new THREE.Mesh(new THREE.SphereGeometry(1.06, 48, 32), pm); planet.frustumCulled = false;
  const rg = new THREE.RingGeometry(1.2, 2.3, 200, 1); rg.rotateX(-Math.PI / 2);
  const ring = new THREE.Mesh(rg, rm); ring.renderOrder = 2; body.add(planet, ring);
  const flat = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true });
  // two poles, one for each answer, and the circle they draw
  const poles = [['#fff4dd'], ['#3a0710']].map(([c]) => { const g = new THREE.Group(), m = flat(c), a = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 2.0, 12), m), b = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 24), m); a.position.y = 1; b.position.y = 2.05; g.add(a, b); g.userData.m = m; scene.add(g); return g; });
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(2.12 * Math.sin(TILT), 0.007, 8, 160), flat('#fff4dd')); hoop.rotation.x = Math.PI / 2; hoop.position.y = 2.12 * Math.cos(TILT); scene.add(hoop);
  const pins = { g: $('[data-k=g]'), w: $('[data-k=w]') };

  const st = { yrs: 0, lam: WOB, target: WOB, auto: true, grab: 0, vel: 0, yaw: 0 };
  const yrs = $('#yrs'), lam = $('#lam'), Pg = period(GRAV), Pw = period(WOB);
  const setY = () => { const y = +yrs.value, gap = Math.abs(y / Pg - y / Pw) * 360; st.yrs = y; $('.yrs').innerHTML = y < 0.01 ? 'Today. Both answers start at the same place.' : `<b>${y.toFixed(1)} million years</b> from now the two answers are <b>${gap.toFixed(0)}°</b> apart.`; };
  const setL = (v) => { st.target = +v; $('.lam').innerHTML = `<b>${(+v).toFixed(4)}</b>${+v >= 0.395 ? 'Same all through' : +v <= 0.182 ? 'Nearly everything in the middle' : ''}`; };
  yrs.addEventListener('input', () => { st.auto = false; setY(); }); lam.addEventListener('input', () => setL(lam.value));
  $('.jump').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { lam.value = b.dataset.l; setL(b.dataset.l); } });
  setY(); setL(WOB);
  const dn = (e) => { st.grab = e.clientX; holder.setPointerCapture?.(e.pointerId); }, mv = (e) => { if (st.grab) { st.vel = (e.clientX - st.grab) * 0.006; st.yaw += st.vel; st.grab = e.clientX; } }, un = () => { st.grab = 0; };
  sat.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && !e.target.closest('input,button,a,p,h2')) dn(e); }); addEventListener('pointermove', mv); addEventListener('pointerup', un);

  // The camera moves with the scroll. Each row: page section, how far, height, look-at x/y, cut, poles shown, planet lean
  const title = $('.sky h1'), secs = ['.s-open', '.s-wob', '.s-cut', '.s-gap'].map($), v = new THREE.Vector3(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), pole = new THREE.Vector3();
  const KEY = [{ d: 8.4, e: 0.17, x: 0.62, y: 0.3, cut: 0, p: 0, rot: 0.5 }, { d: 10.4, e: 0.3, x: 1.62, y: 0.62, cut: 0, p: 1, rot: 0 }, { d: 7.6, e: 0.24, x: 1.16, y: 0, cut: 0.98, p: 0, rot: 0 }, { d: 9, e: 0.3, x: 0, y: -3.6, cut: 0, p: 0, rot: 0 }];
  let clock = 0;
  const frame = (dt) => {
    const mid = innerHeight * 0.5, tops = secs.map((e) => e.getBoundingClientRect().top + e.offsetHeight / 2 - mid); let i = 0; while (i < 2 && tops[i + 1] < 0) i++;
    const u = ease(clamp(-tops[i] / Math.max(1, tops[i + 1] - tops[i]), 0, 1)), a = KEY[i], b = KEY[i + 1], K = (k) => mix(a[k], b[k], u);
    const tall = s.w / s.h < 0.9, d = K('d') * (tall ? 1.55 : clamp(1.75 / (s.w / s.h), 1, 1.3)), ox = tall ? 0 : K('x'), oy = tall && i + u > 0.5 && i + u < 2.6 ? K('y') - 1.35 : K('y');
    if (!calm.matches) clock += dt; st.yaw += st.grab ? 0 : st.vel; st.vel *= Math.exp(-dt * 4);
    const show = K('p'); title.style.opacity = i ? 0 : 1 - clamp(u * 2.4, 0, 1); title.style.transform = `translateY(${-u * 30}vh)`;
    const spots = [];
    if (st.auto && show > 0.8 && !calm.matches && st.yrs < 6) { yrs.value = Math.min(6, st.yrs + dt * 0.8); setY(); }
    const ang = (P) => -st.yrs / P * Math.PI * 2 + 0.6;
    const dir = (t) => pole.set(Math.sin(TILT) * Math.cos(t), Math.cos(TILT), Math.sin(TILT) * Math.sin(t));
    // the body follows the wobble answer once we get to that part; at the top it just leans prettily
    dir(show > 0.02 || i > 0 ? mix(0.6, ang(Pw), show) : 0.6); q.setFromUnitVectors(up, pole); lean.quaternion.copy(q);
    body.rotation.y = st.yaw + (K('cut') > 0.01 ? -0.55 * K('cut') : 0);
    const el = K('e'); cam.position.set(ox + d * Math.sin(K('rot')) * Math.cos(el), d * Math.sin(el), d * Math.cos(K('rot')) * Math.cos(el)); cam.lookAt(ox, 0, 0); cam.translateY(oy); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    scene.updateMatrixWorld();
    // The cut always opens towards us
    if (K('cut') > 0.01) { v.copy(cam.position); body.parent.worldToLocal(v); body.rotation.y = -Math.atan2(v.z, v.x) + 0.42 + clamp(st.yaw, -0.6, 0.6); body.updateMatrixWorld(); }
    pm.uniforms.inv.value.copy(planet.matrixWorld).invert().multiply(cam.matrixWorld);
    v.set(-0.62, 0.50, 0.74).normalize(); v.applyQuaternion(body.getWorldQuaternion(q).invert()); pm.uniforms.sun.value.copy(v); rm.uniforms.sun.value.copy(v);
    pm.uniforms.cut.value = K('cut'); st.lam += (st.target - st.lam) * Math.min(1, dt * 9); pm.uniforms.lam.value = st.lam; pm.uniforms.spin.value = clock * 0.12;
    rm.uniforms.fade.value = 1 - K('cut') * 0.12;
    [Pg, Pw].forEach((P, j) => { dir(ang(P)); poles[j].quaternion.setFromUnitVectors(up, pole); poles[j].userData.m.opacity = show; poles[j].visible = show > 0.02; const pin = j ? pins.w : pins.g; v.copy(pole).multiplyScalar(2.28).project(cam); pin.style.opacity = show > 0.6 ? 1 : 0; spots.push([pin, (v.x + 1) / 2 * s.w, (1 - v.y) / 2 * s.h]); });
    const lr = spots[0][1] <= spots[1][1] ? 0 : 1; spots.forEach(([pin, x, y], j) => { pin.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${j === lr ? '-100%' : '0'},-75%)`; });
    hoop.material.opacity = show * 0.75; hoop.visible = show > 0.02;
  };
  s.onSize = (w, h) => { cam.aspect = w / h; cam.updateProjectionMatrix(); };
  s.onFrame = frame; s.start();
  return () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', un); s.dispose(); };
}
