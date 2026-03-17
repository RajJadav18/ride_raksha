import { useEffect, useRef } from 'react';
import { gsap }         from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useScrollReveal(options = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const anim = gsap.fromTo(
      el,
      { opacity: 0, y: options.y ?? 40 },
      {
        opacity:  1,
        y:        0,
        duration: options.duration ?? 0.8,
        delay:    options.delay    ?? 0,
        ease:     options.ease     ?? 'power2.out',
        scrollTrigger: {
          trigger: el,
          start:   options.start ?? 'top 88%',
          once:    true,
        },
      }
    );

    return () => {
      anim.kill();
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  return ref;
}

export function useStaggerReveal(selector, trigger, options = {}) {
  useEffect(() => {
    const els = document.querySelectorAll(selector);
    if (!els.length) return;

    const anim = gsap.fromTo(
      els,
      { opacity: 0, y: 30 },
      {
        opacity:  1,
        y:        0,
        duration: options.duration ?? 0.7,
        stagger:  options.stagger  ?? 0.1,
        ease:     'power2.out',
        scrollTrigger: { trigger: trigger || els[0], start: 'top 85%', once: true },
      }
    );

    return () => anim.kill();
  }, [selector, trigger]);
}
