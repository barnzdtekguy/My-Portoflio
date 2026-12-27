// Interactive excerpt of Barnabas Aba's SOLARIS concept.
let solarRunning=false, paused=matchMedia('(prefers-reduced-motion: reduce)').matches, time=0, frame, redraw=true;
const toggle=document.querySelector('button');
function sync(){toggle.textContent=paused?'Play orbits':'Pause orbits'}
toggle.onclick=()=>{paused=!paused;sync()}; sync();
function initSolar() {
  if (solarRunning || typeof THREE === 'undefined') return;
  solarRunning = true;
  const canvas = document.getElementById('solar-canvas');
  const W = canvas.offsetWidth, H = canvas.offsetHeight;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, W/H, 0.1, 1000);
  camera.position.set(0, 55, 125);
  camera.lookAt(0,0,0);
  const solarSystem = new THREE.Group();
  scene.add(solarSystem);

  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
  renderer.setSize(W, H, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  renderer.setClearColor(0x000000, 0);

  // Lighting
  scene.add(new THREE.AmbientLight(0x111133, 1));
  const sunLight = new THREE.PointLight(0xffd080, 3, 300);
  scene.add(sunLight);

  // Stars
  const sg = new THREE.BufferGeometry();
  const sp = new Float32Array(3000*3);
  for(let i=0;i<3000;i++){sp[i*3]=(Math.random()-.5)*700;sp[i*3+1]=(Math.random()-.5)*700;sp[i*3+2]=(Math.random()-.5)*700;}
  sg.setAttribute('position', new THREE.BufferAttribute(sp,3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({color:0xaabbdd,size:.8,transparent:true,opacity:.7})));

  // Sun
  const sunMat = new THREE.MeshStandardMaterial({color:0xffcc44,emissive:new THREE.Color(0xff8800),emissiveIntensity:.8,roughness:.3});
  const sun = new THREE.Mesh(new THREE.SphereGeometry(8,32,32), sunMat);
  solarSystem.add(sun);

  // Sun glow via sprite-like outer sphere
  const glowMat = new THREE.MeshBasicMaterial({color:0xff6600,transparent:true,opacity:.15,side:THREE.BackSide});
  solarSystem.add(new THREE.Mesh(new THREE.SphereGeometry(11,32,32), glowMat));

  // Planets
  const planetData = [
    {r:1.5,orbit:18,speed:2.4,color:0x8899aa,angle:0},
    {r:2.2,orbit:26,speed:1.6,color:0xe8c87a,angle:.8},
    {r:2.5,orbit:35,speed:1.0,color:0x2244aa,angle:1.6},
    {r:1.8,orbit:44,speed:.7,color:0xcc4422,angle:2.4},
    {r:5.5,orbit:60,speed:.35,color:0xddaa66,rings:true,angle:0.5},
    {r:4.0,orbit:78,speed:.22,color:0x88bbcc,rings:true,angle:1.8},
    {r:2.8,orbit:94,speed:.14,color:0x5599cc,angle:3.1},
  ];

  const planets = planetData.map(pd => {
    const pivot = new THREE.Object3D();
    pivot.rotation.y = pd.angle;
    solarSystem.add(pivot);

    // Orbit ring
    const og = new THREE.RingGeometry(pd.orbit-.1,pd.orbit+.1,96);
    const om = new THREE.MeshBasicMaterial({color:0x00d4ff,transparent:true,opacity:.07,side:THREE.DoubleSide});
    const or = new THREE.Mesh(og,om); or.rotation.x=Math.PI/2;
    solarSystem.add(or);

    const mat = new THREE.MeshStandardMaterial({color:pd.color,roughness:.7,metalness:.2});
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(pd.r,24,24), mat);
    mesh.position.x = pd.orbit;
    pivot.add(mesh);

    if (pd.rings) {
      const rm = new THREE.MeshBasicMaterial({color:0xbbaa88,transparent:true,opacity:.5,side:THREE.DoubleSide});
      const rg = new THREE.RingGeometry(pd.r*1.6,pd.r*2.6,48);
      const rings = new THREE.Mesh(rg,rm); rings.rotation.x=Math.PI*.4;
      mesh.add(rings);
    }
    return {mesh, pivot, speed:pd.speed};
  });

  // Asteroids
  const ag = new THREE.BufferGeometry();
  const ap = new Float32Array(500*3);
  for(let i=0;i<500;i++){const a=Math.random()*Math.PI*2,d=49+Math.random()*8;ap[i*3]=Math.cos(a)*d;ap[i*3+1]=(Math.random()-.5)*3;ap[i*3+2]=Math.sin(a)*d;}
  ag.setAttribute('position',new THREE.BufferAttribute(ap,3));
  const asteroids = new THREE.Points(ag,new THREE.PointsMaterial({color:0x888877,size:.25,transparent:true,opacity:.6}));
  solarSystem.add(asteroids);

  const satellitePivot = new THREE.Object3D();
  solarSystem.add(satellitePivot);
  const satellite = new THREE.Group();
  satellite.position.x = 32;
  const satelliteBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.7,1.1,1.1),
    new THREE.MeshStandardMaterial({color:0xddeeff,metalness:.55,roughness:.35})
  );
  const panelMat = new THREE.MeshBasicMaterial({color:0x00d4ff,transparent:true,opacity:.55});
  const panelL = new THREE.Mesh(new THREE.BoxGeometry(3.4,.08,1.15), panelMat);
  const panelR = panelL.clone();
  panelL.position.x = -2.5;
  panelR.position.x = 2.5;
  satellite.add(satelliteBody,panelL,panelR);
  satellitePivot.add(satellite);

  let mx=0, my=0;
  window.addEventListener('mousemove',e=>{mx=(e.clientX/window.innerWidth-.5)*2;my=(e.clientY/window.innerHeight-.5)*2;});

  const clock = new THREE.Clock();
  function animate() {
    frame = requestAnimationFrame(animate); if(paused && !redraw) return; redraw=false;
    const t = time += Math.min(clock.getDelta(), .06) * (paused ? 0 : 1);
    sun.rotation.y = t*.08;
    planets.forEach(p => { if (!paused){ p.pivot.rotation.y += p.speed*.005; p.mesh.rotation.y += .01; } });
    asteroids.rotation.y = t*.018;
    satellitePivot.rotation.y = t*.75;
    satellitePivot.rotation.z = Math.sin(t*.45)*.18;
    satellite.rotation.y = -t*1.2;
    solarSystem.rotation.x = Math.sin(t*.12)*.035;
    camera.position.x += (mx*10-camera.position.x)*.018;
    camera.position.y += (55-my*8-camera.position.y)*.018;
    camera.lookAt(0,0,0);
    renderer.render(scene,camera);
  }
  animate();

  window.addEventListener('resize',()=>{
    const W=canvas.offsetWidth,H=canvas.offsetHeight;
    camera.aspect=W/H; camera.updateProjectionMatrix();
    renderer.setSize(W,H,false);redraw=true;
  });
}

// ═══════════════════════════════════
try{
 const surface=document.querySelector('canvas');
 if (!window.THREE || !surface.getContext('webgl2',{alpha:true,antialias:true})) throw Error('3D unavailable');
 initSolar();
} catch {
 cancelAnimationFrame(frame);
 document.getElementById('fallback').hidden=false;
 toggle.hidden=true;
}