import { useEffect } from 'react';

const targets = [
  '.stat strong', '#product .product-card', '#ingredients .ingredient-chip', '.how-to-apply',
  '.benefit-card', '.feature-list > h3', '.feature-row', '.review-card', '.social-card', '.contact-details',
  '.ingredient-info-card', '.ingredient-next .ingredient-chip', '.apply-video-card',
  '.botanical-photo-frame', '.botanical-visual'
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

export default function usePageMotion(path) {
  useEffect(() => {
    const main = document.querySelector('main');
    if (!main) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches || !window.IntersectionObserver || !Element.prototype.animate) return;

    const cleanups = [];
    const observer = new IntersectionObserver((entries) => {
      // Stagger only siblings entering together, so single-column layouts respond immediately.
      const groups = new Map();
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || reduced.matches) continue;
        observer.unobserve(target);
        if (target.matches('.stat strong')) {
          cleanups.push(countUp(target));
          continue;
        }

        const group = target.parentElement;
        const index = groups.get(group) || 0;
        groups.set(group, index + 1);
        const feature = group.matches('.feature-list');
        const secondGroup = feature && group.matches('.feature-list-compact');
        // Offset the second heading only when both columns enter together.
        const offset = secondGroup && groups.has(group.previousElementSibling) ? 100 : 0;
        const fadeOnly = target.matches('.contact-details, .botanical-photo-frame, .botanical-visual');
        const distance = fadeOnly ? 0 : feature ? 10 : 14;
        const animation = target.animate(
          [
            { opacity: 0.65, transform: `translateY(${distance}px)` },
            { opacity: 1, transform: 'translateY(0)' }
          ],
          {
            duration: 480,
            delay: offset + Math.min(index * 55, 275),
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'backwards'
          }
        );
        cleanups.push(() => animation.cancel());
      }
    });

    main.querySelectorAll(targets).forEach((element) => observer.observe(element));

    function stop() {
      observer.disconnect();
      cleanups.forEach((cleanup) => cleanup());
      reduced.removeEventListener('change', stop);
    }

    reduced.addEventListener('change', stop);
    return stop;
  }, [path]);
}
