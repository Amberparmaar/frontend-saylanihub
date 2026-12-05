import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const animatePageEntrance = (containerEl) => {
  if (!containerEl || prefersReducedMotion()) return () => {};

  const ctx = gsap.context(() => {
    const heroItems = containerEl.querySelectorAll('[data-gsap="hero"]');
    const staggerItems = containerEl.querySelectorAll('[data-gsap="stagger"]');

    if (heroItems.length > 0) {
      gsap.fromTo(
        heroItems,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }

    if (staggerItems.length > 0) {
      gsap.fromTo(
        staggerItems,
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.42,
          stagger: 0.05,
          delay: 0.06,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      );
    }

    const scrollBlocks = containerEl.querySelectorAll('[data-gsap="scroll"]');
    scrollBlocks.forEach((block) => {
      gsap.fromTo(
        block,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: block,
            start: 'top 90%',
            once: true,
          },
        }
      );
    });
  }, containerEl);

  return () => ctx.revert();
};
