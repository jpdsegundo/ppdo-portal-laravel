import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { CREDITS, img } from '@/data/province';
import { SplitHeading } from './split-heading';
import { prefersReducedMotion } from './utils';

const ORDER = [
    'hero',
    'caranas',
    'allen',
    'capul',
    'balicuartro',
    'magsapad',
    'laoang',
    'belat',
    'sunset',
    'capitol',
    'river',
];
const FILTERS = ['all', 'Biri', 'Coast', 'Heritage', 'Towns'] as const;
const SLIDE_SECONDS = 5.5; // keep in step with --dur in site.css

/**
 * Animated photo carousel: autoplay with a progress bar, neighbours peeking on both
 * sides (loops endlessly), arrows, dots, swipe and arrow keys, plus a full-screen viewer.
 */
export function Gallery() {
    const reduce = prefersReducedMotion();
    const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all');
    const slides = ORDER.map((_, i) => i).filter(
        (i) => filter === 'all' || CREDITS[ORDER[i]].cat === filter,
    );
    const [cur, setCur] = useState(0);
    const [userPaused, setUserPaused] = useState(reduce);
    const [hover, setHover] = useState(false);
    const [inView, setInView] = useState(false);
    const [pageHidden, setPageHidden] = useState(false);
    const [viewer, setViewer] = useState<number | null>(null); // index into ORDER
    const [cycle, setCycle] = useState(0);
    const [dragX, setDragX] = useState<number | null>(null);

    const carRef = useRef<HTMLDivElement>(null);
    const slideRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const prevOff = useRef<number[]>([]);
    const dragStart = useRef<number | null>(null);
    const moved = useRef(false);
    const instant = useRef(true);
    const lastFocus = useRef<HTMLElement | null>(null);
    const closeBtn = useRef<HTMLButtonElement>(null);

    const len = slides.length;
    const go = useCallback(
        (n: number) => setCur(((n % len) + len) % len),
        [len],
    );

    // Position slides on a circle around the current one; wrap-around slides jump while hidden.
    useLayoutEffect(() => {
        slideRefs.current.slice(0, len).forEach((el, i) => {
            if (!el) return;
            let off = (i - cur + len) % len;
            if (off > len / 2) off -= len;
            const before = prevOff.current[i] ?? off;
            const jump = instant.current || Math.abs(off - before) > 1;
            if (jump) el.style.transition = 'none';
            el.style.setProperty('--off', String(off));
            el.classList.toggle('on', off === 0);
            el.classList.toggle('far', Math.abs(off) > 1);
            el.tabIndex = off === 0 ? 0 : -1;
            el.setAttribute('aria-hidden', String(off !== 0));
            if (jump) {
                void el.offsetWidth;
                el.style.transition = '';
            }
            prevOff.current[i] = off;
        });
        instant.current = false;
    }, [cur, len, filter]);

    // Autoplay (restarts the progress bar each time anything relevant changes).
    const playing =
        !userPaused && !hover && inView && !pageHidden && viewer === null;
    useEffect(() => {
        setCycle((c) => c + 1);
        if (!playing) return;
        const t = window.setTimeout(() => go(cur + 1), SLIDE_SECONDS * 1000);
        return () => window.clearTimeout(t);
    }, [playing, cur, go]);

    useEffect(() => {
        const el = carRef.current;
        if (!el) return;
        const io = new IntersectionObserver(
            (es) => setInView(es[0].isIntersecting),
            { threshold: 0.35 },
        );
        io.observe(el);
        const vis = () => setPageHidden(document.hidden);
        document.addEventListener('visibilitychange', vis);
        return () => {
            io.disconnect();
            document.removeEventListener('visibilitychange', vis);
        };
    }, []);

    // Swipe / drag.
    useEffect(() => {
        const move = (e: globalThis.PointerEvent) => {
            if (dragStart.current === null) return;
            const dx = e.clientX - dragStart.current;
            if (Math.abs(dx) > 6) moved.current = true;
            setDragX(dx);
        };
        const up = (e: globalThis.PointerEvent) => {
            if (dragStart.current === null) return;
            const dx = e.clientX - dragStart.current;
            dragStart.current = null;
            setDragX(null);
            if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1));
            window.setTimeout(() => (moved.current = false), 0);
        };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
        return () => {
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', up);
        };
    }, [cur, go]);

    const onPointerDown = (e: PointerEvent) => {
        if ((e.target as HTMLElement).closest('.car-nav')) return;
        dragStart.current = e.clientX;
        moved.current = false;
    };

    const onCarKey = (e: KeyboardEvent) => {
        if ((e.target as HTMLElement).closest('.car-dots')) return;
        if (e.key === 'ArrowLeft') {
            e.preventDefault();
            go(cur - 1);
        }
        if (e.key === 'ArrowRight') {
            e.preventDefault();
            go(cur + 1);
        }
    };

    const chooseFilter = (f: (typeof FILTERS)[number]) => {
        instant.current = true;
        prevOff.current = [];
        setFilter(f);
        setCur(0);
    };

    // Viewer.
    const openViewer = (orderIndex: number) => {
        lastFocus.current = document.activeElement as HTMLElement;
        setViewer(orderIndex);
    };
    const closeViewer = useCallback(() => {
        if (viewer !== null) {
            const n = slides.indexOf(viewer);
            if (n >= 0 && n !== cur) {
                instant.current = true; // land on the photo last viewed without a long slide
                setCur(n);
            }
        }
        setViewer(null);
        lastFocus.current?.focus();
    }, [viewer, slides, cur]);
    const stepViewer = useCallback(
        (d: number) =>
            setViewer((v) => {
                if (v === null) return v;
                const p = slides.indexOf(v);
                return slides[(p + d + len) % len];
            }),
        [slides, len],
    );
    useEffect(() => {
        if (viewer === null) return;
        closeBtn.current?.focus();
        const onKey = (e: globalThis.KeyboardEvent) => {
            if (e.key === 'Escape') closeViewer();
            if (e.key === 'ArrowLeft') stepViewer(-1);
            if (e.key === 'ArrowRight') stepViewer(1);
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [viewer, closeViewer, stepViewer]);

    const vc = viewer !== null ? CREDITS[ORDER[viewer]] : null;

    return (
        <>
            <section className="band" id="gallery" aria-labelledby="gal-title">
                <div className="wrap">
                    <div className="head-row rv">
                        <div>
                            <span className="kicker">Gallery</span>
                            <SplitHeading
                                id="gal-title"
                                text="The province we are planning for."
                            />
                        </div>
                        <div
                            className="filters seg"
                            role="group"
                            aria-label="Filter photos"
                            id="galFilters"
                        >
                            {FILTERS.map((f) => (
                                <button
                                    key={f}
                                    type="button"
                                    aria-pressed={filter === f}
                                    onClick={() => chooseFilter(f)}
                                >
                                    {f === 'all' ? 'All' : f}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div
                        ref={carRef}
                        className={'car rv' + (userPaused ? ' paused' : '')}
                        role="region"
                        aria-roledescription="carousel"
                        aria-label="Photos of Northern Samar"
                        tabIndex={0}
                        onKeyDown={onCarKey}
                        onMouseEnter={() => setHover(true)}
                        onMouseLeave={() => setHover(false)}
                        onFocus={() => setHover(true)}
                        onBlur={(e) => {
                            if (
                                !e.currentTarget.contains(
                                    e.relatedTarget as Node,
                                )
                            )
                                setHover(false);
                        }}
                    >
                        <div className="car-view" onPointerDown={onPointerDown}>
                            <div
                                className={
                                    'car-track' +
                                    (dragX !== null ? ' drag' : '')
                                }
                                style={
                                    {
                                        '--drag': `${dragX ?? 0}px`,
                                    } as React.CSSProperties
                                }
                            >
                                {slides.map((oi, n) => {
                                    const k = ORDER[oi];
                                    const c = CREDITS[k];
                                    return (
                                        <button
                                            key={`${filter}-${k}`}
                                            ref={(el) => {
                                                slideRefs.current[n] = el;
                                            }}
                                            type="button"
                                            className="slide"
                                            role="group"
                                            aria-roledescription="slide"
                                            aria-label={`${n + 1} of ${len}: ${c.cap}`}
                                            onClick={() => {
                                                if (moved.current) return;
                                                if (n === cur)
                                                    openViewer(slides[cur]);
                                                else go(n);
                                            }}
                                        >
                                            <img
                                                src={img(k)}
                                                alt={c.cap}
                                                loading={
                                                    n > 1 ? 'lazy' : undefined
                                                }
                                                draggable={false}
                                            />
                                            <span className="cat">{c.cat}</span>
                                            <span className="cap glass">
                                                <b>{c.cap}</b>
                                                <span>
                                                    Photo by {c.artist}, {c.lic}
                                                </span>
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                            <button
                                className="icon-btn car-nav car-prev"
                                type="button"
                                aria-label="Previous photo"
                                onClick={() => go(cur - 1)}
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                    strokeLinecap="round"
                                >
                                    <path d="m15 6-6 6 6 6" />
                                </svg>
                            </button>
                            <button
                                className="icon-btn car-nav car-next"
                                type="button"
                                aria-label="Next photo"
                                onClick={() => go(cur + 1)}
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                    strokeLinecap="round"
                                >
                                    <path d="m9 6 6 6-6 6" />
                                </svg>
                            </button>
                        </div>
                        <div className="car-bar">
                            <button
                                className="icon-btn car-play"
                                type="button"
                                aria-label={
                                    userPaused
                                        ? 'Play slideshow'
                                        : 'Pause slideshow'
                                }
                                onClick={() => setUserPaused(!userPaused)}
                            >
                                <svg
                                    className="i-pause"
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                >
                                    <rect
                                        x="6.5"
                                        y={5}
                                        width={4}
                                        height={14}
                                        rx={1}
                                    />
                                    <rect
                                        x="13.5"
                                        y={5}
                                        width={4}
                                        height={14}
                                        rx={1}
                                    />
                                </svg>
                                <svg
                                    className="i-play"
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                >
                                    <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
                                </svg>
                            </button>
                            <div
                                className="car-dots"
                                role="group"
                                aria-label="Choose photo"
                            >
                                {slides.map((oi, n) => (
                                    <button
                                        key={`${filter}-${oi}`}
                                        type="button"
                                        aria-current={n === cur}
                                        aria-label={`Show photo ${n + 1}: ${CREDITS[ORDER[oi]].cap}`}
                                        onClick={() => go(n)}
                                    />
                                ))}
                            </div>
                            <span className="car-count" aria-live="polite">
                                {len ? `${cur + 1} / ${len}` : ''}
                            </span>
                        </div>
                        <div className="car-prog" aria-hidden="true">
                            <i
                                key={cycle}
                                className={playing ? 'run' : undefined}
                            />
                        </div>
                    </div>
                </div>
            </section>

            <div
                className={'lightbox' + (viewer !== null ? ' open' : '')}
                role="dialog"
                aria-modal="true"
                aria-label="Photo viewer"
                onClick={(e) => e.target === e.currentTarget && closeViewer()}
            >
                <button
                    ref={closeBtn}
                    className="icon-btn lb-close"
                    type="button"
                    aria-label="Close photo"
                    onClick={closeViewer}
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                    >
                        <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                </button>
                <button
                    className="icon-btn lb-nav lb-prev"
                    type="button"
                    aria-label="Previous photo"
                    onClick={() => stepViewer(-1)}
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                    >
                        <path d="m15 6-6 6 6 6" />
                    </svg>
                </button>
                <figure>
                    {viewer !== null && vc ? (
                        <img src={img(ORDER[viewer])} alt={vc.cap} />
                    ) : null}
                    <figcaption className="glass">
                        <b>{vc?.cap}</b>
                        <span>
                            {vc ? (
                                <>
                                    Photo by {vc.artist},{' '}
                                    <a
                                        href={vc.page}
                                        target="_blank"
                                        rel="noopener"
                                    >
                                        {vc.lic}
                                    </a>
                                </>
                            ) : null}
                        </span>
                    </figcaption>
                </figure>
                <button
                    className="icon-btn lb-nav lb-next"
                    type="button"
                    aria-label="Next photo"
                    onClick={() => stepViewer(1)}
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                    >
                        <path d="m9 6 6 6-6 6" />
                    </svg>
                </button>
            </div>
        </>
    );
}

export const PHOTO_CREDITS = Object.values(CREDITS);
