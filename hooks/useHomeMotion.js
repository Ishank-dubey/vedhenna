import { useEffect, useRef } from 'react';

const targets = [
  '.stat strong', '.product-card', '.ingredient-chip', '.how-to-apply',
  '.benefit-card', '.feature-row', '.review-card', '.social-card', '.contact-details'
].join(', ');

function countUp(element) {
  const value = element.textContent;
  const start = performance.now();
  let frame;

  function tick(now) {
    const progress = Math.min(1, Math.max(0, (now - start) / 540));
    element.textContent = String(Math.round(Number(value) * progress));
    if (progress < 1) frame = requestAnimationFrame(tick);
  }

  frame = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(frame);
    element.textContent = value;
  };
}

export default function useHomeMotion() {
  const main = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches || !window.IntersectionObserver || !Element.prototype.animate) return;

    const cleanups = [];
    const observer = new IntersectionObserver((entries) => {
      // Stagger only siblings entering together, so single-column layouts respond immediately.
      const groups = new Map();
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (target.matches('.stat strong')) {
          cleanups.push(countUp(target));
          continue;
        }

        const group = target.parentElement;
        const index = groups.get(group) || 0;
        groups.set(group, index + 1);
        const distance = target.matches('.contact-details') ? 0 : 14;
        const animation = target.animate(
          [
            { opacity: 0.65, transform: `translateY(${distance}px)` },
            { opacity: 1, transform: 'translateY(0)' }
          ],
          {
            duration: 480,
            delay: Math.min(index * 55, 275),
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'backwards'
          }
        );
        cleanups.push(() => animation.cancel());
      }
    });

    main.current.querySelectorAll(targets).forEach((element) => observer.observe(element));

    function stop() {
      observer.disconnect();
      cleanups.forEach((cleanup) => cleanup());
      reduced.removeEventListener('change', stop);
    }

    reduced.addEventListener('change', stop);
    return stop;
  }, []);

  return main;
}
