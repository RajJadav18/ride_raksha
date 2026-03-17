import { gsap } from 'gsap';

export function initSplash() {
  const splash = document.getElementById('splash');
  const fill   = document.getElementById('splash-fill');
  const logo   = splash?.querySelector('.splash-logo');
  const sub    = document.getElementById('splash-sub');
  if (!splash) return;

  // Animate logo in
  gsap.to(logo, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out', delay: 0.1 });
  gsap.to(sub,  { opacity: 1,       duration: 0.6, ease: 'power2.out', delay: 0.4 });

  // Progress bar
  let progress = 0;
  const iv = setInterval(() => {
    progress += Math.random() * 4 + 2;
    if (progress > 100) progress = 100;
    if (fill) fill.style.width = progress + '%';

    if (progress >= 100) {
      clearInterval(iv);
      setTimeout(() => {
        gsap.to(splash, {
          opacity:   0,
          scale:     1.04,
          duration:  0.6,
          ease:      'power2.in',
          onComplete: () => {
            splash.style.display = 'none';
            // Trigger hero animations after splash
            window.dispatchEvent(new Event('splash:done'));
          },
        });
      }, 300);
    }
  }, 40);
}
