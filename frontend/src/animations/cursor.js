/* ── Custom Cursor ───────────────────────────────────────────── */
export function initCursor() {
  const dot  = document.getElementById('cursor');
  const ring = document.getElementById('cursor-ring');
  if (!dot || !ring) return;

  let mx = window.innerWidth  / 2;
  let my = window.innerHeight / 2;
  let rx = mx, ry = my;

  // Move dot instantly
  document.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.left = mx - 4 + 'px';
    dot.style.top  = my - 4 + 'px';
  });

  // Lag ring for smooth follow
  (function loop() {
    rx += (mx - rx) * 0.14;
    ry += (my - ry) * 0.14;
    ring.style.left = rx - 16 + 'px';
    ring.style.top  = ry - 16 + 'px';
    requestAnimationFrame(loop);
  })();

  // Hover state
  document.addEventListener('mousedown', () => {
    dot.style.transform  = 'scale(1.8)';
    ring.style.transform = 'scale(0.7)';
  });
  document.addEventListener('mouseup', () => {
    dot.style.transform  = 'scale(1)';
    ring.style.transform = 'scale(1)';
  });

  // Enlarge on interactive elements
  const hoverEls = () => document.querySelectorAll('a, button, [data-cursor="pointer"]');

  const addHover = () => {
    hoverEls().forEach((el) => {
      el.addEventListener('mouseenter', () => {
        dot.style.transform   = 'scale(2)';
        ring.style.width      = '48px';
        ring.style.height     = '48px';
        ring.style.borderColor= 'rgba(255,94,0,0.8)';
      });
      el.addEventListener('mouseleave', () => {
        dot.style.transform   = 'scale(1)';
        ring.style.width      = '32px';
        ring.style.height     = '32px';
        ring.style.borderColor= 'rgba(255,94,0,0.5)';
      });
    });
  };

  // Observe DOM for new interactive elements
  const observer = new MutationObserver(addHover);
  observer.observe(document.body, { childList: true, subtree: true });
  addHover();
}
