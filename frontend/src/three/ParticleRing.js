import * as THREE from 'three';

let scene2, camera2, renderer2, ring, animId2;

export function initParticleRing(canvas) {
  if (!canvas) return;

  scene2   = new THREE.Scene();
  camera2  = new THREE.PerspectiveCamera(75, canvas.offsetWidth / canvas.offsetHeight, 0.1, 1000);
  camera2.position.z = 3;

  renderer2 = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer2.setSize(canvas.offsetWidth, canvas.offsetHeight);
  renderer2.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer2.setClearColor(0x000000, 0);

  /* ── Ring of particles ──────────────────────────────────── */
  const N      = 200;
  const pos    = new Float32Array(N * 3);
  const radius = 1.5;

  for (let i = 0; i < N; i++) {
    const angle     = (i / N) * Math.PI * 2;
    const jitter    = (Math.random() - 0.5) * 0.15;
    pos[i * 3]     = Math.cos(angle) * (radius + jitter);
    pos[i * 3 + 1] = Math.sin(angle) * (radius + jitter);
    pos[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

  ring = new THREE.Points(geo, new THREE.PointsMaterial({
    color:       0xff5e00,
    size:        0.04,
    transparent: true,
    opacity:     0.7,
  }));

  scene2.add(ring);

  const onResize = () => {
    camera2.aspect = canvas.offsetWidth / canvas.offsetHeight;
    camera2.updateProjectionMatrix();
    renderer2.setSize(canvas.offsetWidth, canvas.offsetHeight);
  };
  window.addEventListener('resize', onResize);

  let t = 0;
  const tick = () => {
    animId2 = requestAnimationFrame(tick);
    t += 0.005;
    ring.rotation.z = t * 0.4;
    ring.rotation.x = Math.sin(t * 0.3) * 0.2;
    renderer2.render(scene2, camera2);
  };
  tick();

  return () => {
    cancelAnimationFrame(animId2);
    window.removeEventListener('resize', onResize);
    renderer2?.dispose();
  };
}
