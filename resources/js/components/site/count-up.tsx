import { useEffect, useRef, useState } from 'react';
import { formatNumber, prefersReducedMotion } from './utils';

/**
 * A number that counts up (ease-out) once `start` turns true.
 * Renders the final value straight away for visitors who prefer reduced motion.
 */
export function CountUp({
    value,
    decimals = 0,
    start,
    duration = 1800,
}: {
    value: number;
    decimals?: number;
    start: boolean;
    duration?: number;
}) {
    const [shown, setShown] = useState(0);
    const done = useRef(false);

    useEffect(() => {
        if (!start || done.current) return;
        done.current = true;
        if (prefersReducedMotion()) {
            setShown(value);
            return;
        }
        let frame = 0;
        const t0 = performance.now();
        const tick = (now: number) => {
            const p = Math.min(1, (now - t0) / duration);
            setShown(value * (1 - Math.pow(1 - p, 4)));
            if (p < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [start, value, duration]);

    return <>{formatNumber(shown, decimals)}</>;
}

/** True once the element has scrolled into view (fires once). */
export function useInView<T extends Element>(
    threshold = 0.3,
): [React.RefObject<T | null>, boolean] {
    const ref = useRef<T>(null);
    const [seen, setSeen] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el || seen) return;
        const io = new IntersectionObserver(
            (entries) => {
                if (entries.some((e) => e.isIntersecting)) {
                    setSeen(true);
                    io.disconnect();
                }
            },
            { threshold },
        );
        io.observe(el);
        return () => io.disconnect();
    }, [threshold, seen]);
    return [ref, seen];
}
