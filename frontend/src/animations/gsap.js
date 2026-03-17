import { gsap }          from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/* ── Hero Entrance ───────────────────────────────────────────── */
export function animateHero() {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  tl.from('.hero-badge',     { opacity: 0, y: 20, duration: 0.8, delay: 0.2 })
    .from('.hero-title .word', { opacity: 0, y: 60, duration: 1, stagger: 0.15 }, '-=0.4')
    .from('.hero-sub',       { opacity: 0, y: 20, duration: 0.8 }, '-=0.4')
    .from('.hero-cta-btn',   { opacity: 0, y: 20, duration: 0.6, stagger: 0.1 }, '-=0.3');

  return tl;
}

/* ── Stat Counters ───────────────────────────────────────────── */
export function animateCounters() {
  const counters = document.querySelectorAll('[data-counter]');
  counters.forEach((el) => {
    const target = parseFloat(el.dataset.counter);
    const suffix = el.dataset.suffix || '';
    const decimal= el.dataset.decimal ? parseInt(el.dataset.decimal) : 0;

    ScrollTrigger.create({
      trigger: el,
      start:   'top 85%',
      once:    true,
      onEnter: () => {
        gsap.to({ val: 0 }, {
          val:      target,
          duration: 2,
          ease:     'power2.out',
          onUpdate: function () {
            el.textContent = decimal
              ? this.targets()[0].val.toFixed(decimal) + suffix
              : Math.round(this.targets()[0].val).toLocaleString() + suffix;
          },
        });
      },
    });
  });
}

/* ── Scroll Reveal ───────────────────────────────────────────── */
export function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');

  elements.forEach((el, i) => {
    const delay = parseFloat(el.dataset.delay || 0);

    gsap.fromTo(
      el,
      { opacity: 0, y: 40 },
      {
        opacity:  1,
        y:        0,
        duration: 0.8,
        delay,
        ease:     'power2.out',
        scrollTrigger: {
          trigger: el,
          start:   'top 88%',
          once:    true,
        },
      }
    );
  });
}

/* ── Stagger Children ────────────────────────────────────────── */
export function staggerReveal(selector, trigger, options = {}) {
  return gsap.fromTo(
    selector,
    { opacity: 0, y: 30 },
    {
      opacity:  1,
      y:        0,
      duration: options.duration || 0.7,
      stagger:  options.stagger  || 0.1,
      ease:     'power2.out',
      scrollTrigger: {
        trigger,
        start: 'top 85%',
        once:  true,
      },
    }
  );
}

/* ── Parallax ────────────────────────────────────────────────── */
export function parallax(selector, speed = 0.5) {
  return gsap.to(selector, {
    yPercent: -100 * speed,
    ease:     'none',
    scrollTrigger: {
      trigger: selector,
      start:   'top bottom',
      end:     'bottom top',
      scrub:   true,
    },
  });
}

/* ── Card Hover ──────────────────────────────────────────────── */
export function cardHover(el) {
  const enter = () => gsap.to(el, { y: -6, duration: 0.3, ease: 'power2.out' });
  const leave = () => gsap.to(el, { y:  0, duration: 0.3, ease: 'power2.out' });

  el.addEventListener('mouseenter', enter);
  el.addEventListener('mouseleave', leave);
  return () => {
    el.removeEventListener('mouseenter', enter);
    el.removeEventListener('mouseleave', leave);
  };
}

/* ── Text Scramble ───────────────────────────────────────────── */
export function scrambleText(el, finalText, duration = 1.5) {
  const chars   = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%';
  let iterations = 0;
  const total    = finalText.length * 8;

  const iv = setInterval(() => {
    el.textContent = finalText
      .split('')
      .map((char, idx) => {
        if (idx < Math.floor(iterations / 8)) return char;
        return chars[Math.floor(Math.random() * chars.length)];
      })
      .join('');

    if (iterations >= total) clearInterval(iv);
    iterations++;
  }, (duration * 1000) / total);
}

/* ── Page Transition ─────────────────────────────────────────── */
export function pageIn() {
  return gsap.fromTo(
    '#root > *:last-child',
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }
  );
}

export { gsap, ScrollTrigger };
