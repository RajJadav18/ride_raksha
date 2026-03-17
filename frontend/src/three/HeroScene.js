import * as THREE from 'three';

let scene, camera, renderer, points, lineSegments;
let animId, mouseX = 0, mouseY = 0;

const N_PARTICLES = 1800;
const positions   = new Float32Array(N_PARTICLES * 3);
const velocities  = new Float32Array(N_PARTICLES * 3);

/* ── Init ────────────────────────────────────────────────────── */
export function initHeroScene(canvas) {
  if (!canvas) return;

  // Scene
  scene    = new THREE.Scene();
  camera   = new THREE.PerspectiveCamera(60, canvas.offsetWidth / canvas.offsetHeight, 0.1, 2000);
  camera.position.z = 500;

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  // ── Particles ─────────────────────────────────────────────
  for (let i = 0; i < N_PARTICLES; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 1200;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 800;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 600;
    velocities[i * 3]    = (Math.random() - 0.5) * 0.25;
    velocities[i * 3 + 1]= (Math.random() - 0.5) * 0.15;
    velocities[i * 3 + 2]= (Math.random() - 0.5) * 0.10;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    color:       0xff5e00,
    size:        1.8,
    transparent: true,
    opacity:     0.5,
    sizeAttenuation: true,
  });

  points = new THREE.Points(geo, mat);
  scene.add(points);

  // ── Connection Lines ──────────────────────────────────────
  const MAX_LINES = 300;
  const linePos   = new Float32Array(MAX_LINES * 6);
  const lineGeo   = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));

  lineSegments = new THREE.LineSegments(
    lineGeo,
    new THREE.LineBasicMaterial({ color: 0xff5e00, transparent: true, opacity: 0.08 })
  );
  scene.add(lineSegments);

  // ── Ambient Light ─────────────────────────────────────────
  scene.add(new THREE.AmbientLight(0xff5e00, 0.1));

  // ── Events ────────────────────────────────────────────────
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('resize',   onResize);

  animate();
  return () => destroyHeroScene();
}

/* ── Animate ─────────────────────────────────────────────────── */
let t = 0;

function animate() {
  animId = requestAnimationFrame(animate);
  t += 0.003;

  const p = points.geometry.attributes.position.array;

  // Update particle positions
  for (let i = 0; i < N_PARTICLES; i++) {
    p[i * 3]     += velocities[i * 3];
    p[i * 3 + 1] += velocities[i * 3 + 1] + Math.sin(t + i * 0.1) * 0.008;
    p[i * 3 + 2] += velocities[i * 3 + 2];
    if (Math.abs(p[i * 3])     > 700) velocities[i * 3]     *= -1;
    if (Math.abs(p[i * 3 + 1]) > 500) velocities[i * 3 + 1] *= -1;
    if (Math.abs(p[i * 3 + 2]) > 400) velocities[i * 3 + 2] *= -1;
  }
  points.geometry.attributes.position.needsUpdate = true;

  // Update connection lines
  const lp     = lineSegments.geometry.attributes.position.array;
  const MAX_L  = lp.length / 6;
  let lineIdx  = 0;

  outer: for (let i = 0; i < N_PARTICLES; i += 3) {
    for (let j = i + 3; j < Math.min(i + 60, N_PARTICLES); j += 3) {
      if (lineIdx >= MAX_L) break outer;
      const dx = p[i*3]-p[j*3], dy = p[i*3+1]-p[j*3+1], dz = p[i*3+2]-p[j*3+2];
      if (dx*dx + dy*dy + dz*dz < 12000) {
        lp[lineIdx*6]   = p[i*3];   lp[lineIdx*6+1] = p[i*3+1]; lp[lineIdx*6+2] = p[i*3+2];
        lp[lineIdx*6+3] = p[j*3];   lp[lineIdx*6+4] = p[j*3+1]; lp[lineIdx*6+5] = p[j*3+2];
        lineIdx++;
      }
    }
  }
  lineSegments.geometry.setDrawRange(0, lineIdx * 2);
  lineSegments.geometry.attributes.position.needsUpdate = true;

  // Mouse parallax
  camera.position.x += (mouseX * 60 - camera.position.x) * 0.03;
  camera.position.y += (mouseY * 40 - camera.position.y) * 0.03;
  camera.lookAt(scene.position);

  renderer.render(scene, camera);
}

/* ── Event Handlers ──────────────────────────────────────────── */
function onMouseMove(e) {
  mouseX =  (e.clientX / window.innerWidth  - 0.5);
  mouseY = -(e.clientY / window.innerHeight - 0.5);
}

function onResize() {
  const canvas = renderer?.domElement;
  if (!canvas) return;
  const w = canvas.offsetWidth, h = canvas.offsetHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

/* ── Destroy ─────────────────────────────────────────────────── */
export function destroyHeroScene() {
  cancelAnimationFrame(animId);
  window.removeEventListener('mousemove', onMouseMove);
  window.removeEventListener('resize',   onResize);
  renderer?.dispose();
  scene?.clear();
}
