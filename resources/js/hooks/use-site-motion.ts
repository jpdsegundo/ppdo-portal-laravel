import { useEffect } from 'react';
import { prefersReducedMotion } from '@/components/site/utils';

/**
 * Page-level motion for the public site: reveal-on-scroll for .rv / .stagger
 * and gentle parallax on [data-par] backgrounds. The `motion` class on <html>
 * is set by an inline script in site.blade.php before first paint.
 */
export function useSiteMotion() {
    useEffect(() => {
        const reduce = prefersReducedMotion();
        document.documentElement.classList.toggle('motion', !reduce);

        const rv = new IntersectionObserver(
            (es) =>
                es.forEach((e) => {
                    if (e.isIntersecting) {
                        e.target.classList.add('in');
                        rv.unobserve(e.target);
                    }
                }),
            { threshold: 0.12 },
        );
        document
            .querySelectorAll('.rv,.stagger')
            .forEach((el) => rv.observe(el));

        if (reduce) return () => rv.disconnect();

        const pars = [...document.querySelectorAll<HTMLElement>('[data-par]')];
        let tick = false;
        const run = () => {
            pars.forEach((p) => {
                const r = p.parentElement!.getBoundingClientRect();
                const c =
                    (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
                p.style.transform = `translateY(${c * -60}px)`;
            });
            tick = false;
        };
        const onScroll = () => {
            if (!tick) {
                tick = true;
                requestAnimationFrame(run);
            }
        };
        addEventListener('scroll', onScroll, { passive: true });
        run();
        return () => {
            rv.disconnect();
            removeEventListener('scroll', onScroll);
        };
    }, []);
}
