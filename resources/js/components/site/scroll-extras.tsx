import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from './utils';

const RING = 138.2; // circumference of r=22

/** Top-of-page reading progress bar and the back-to-top button with a progress ring. */
export function ScrollExtras() {
    const bar = useRef<HTMLElement>(null);
    const ring = useRef<SVGCircleElement>(null);
    const btn = useRef<HTMLAnchorElement>(null);

    useEffect(() => {
        let tick = false;
        const draw = () => {
            const max = document.documentElement.scrollHeight - innerHeight;
            const p = max > 0 ? Math.min(1, scrollY / max) : 0;
            if (bar.current) bar.current.style.transform = `scaleX(${p})`;
            if (ring.current)
                ring.current.style.strokeDashoffset = String(RING * (1 - p));
            btn.current?.classList.toggle('show', scrollY > innerHeight * 0.8);
            tick = false;
        };
        const onScroll = () => {
            if (!tick) {
                tick = true;
                requestAnimationFrame(draw);
            }
        };
        addEventListener('scroll', onScroll, { passive: true });
        addEventListener('resize', onScroll);
        draw();
        return () => {
            removeEventListener('scroll', onScroll);
            removeEventListener('resize', onScroll);
        };
    }, []);

    return (
        <>
            <a
                ref={btn}
                className="to-top"
                id="toTop"
                href="#home"
                aria-label="Back to top"
                onClick={(e) => {
                    e.preventDefault();
                    scrollTo({
                        top: 0,
                        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
                    });
                    document
                        .querySelector<HTMLElement>('.brand')
                        ?.focus({ preventScroll: true });
                }}
            >
                <svg className="ring" viewBox="0 0 48 48" aria-hidden="true">
                    <circle cx={24} cy={24} r={22} />
                    <circle ref={ring} className="pv" cx={24} cy={24} r={22} />
                </svg>
                <svg
                    className="ar"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M12 19V5M6 11l6-6 6 6" />
                </svg>
            </a>
            <div className="scroll-prog" aria-hidden="true">
                <i ref={bar} />
            </div>
        </>
    );
}
