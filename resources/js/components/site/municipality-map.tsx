import { useEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { CREDITS, img, ISLAND_TOWNS, MAP, TOWN_NOTES } from '@/data/province';
import { NoteIcon } from './icon';
import { SplitHeading } from './split-heading';
import { prefersReducedMotion } from './utils';

const DEFAULT_TEXT =
    'The province sits at the northern tip of Samar Island, facing the Pacific to the east and the San Bernardino Strait to the west.';
export const MUNICIPALITIES = [...MAP.m].sort((a, b) => a.n.localeCompare(b.n));

/**
 * Interactive map of the 24 municipalities. `selected` is owned by the page so
 * site search can jump straight to a town.
 */
export function MunicipalityMap({
    selected,
    onSelect,
}: {
    selected: string | null;
    onSelect: (name: string | null) => void;
}) {
    const [filter, setFilter] = useState<'all' | 'island'>('all');
    const [tip, setTip] = useState<{
        name: string;
        x: number;
        y: number;
    } | null>(null);
    const [draw, setDraw] = useState<'idle' | 'ready' | 'drawn' | 'done'>(
        'idle',
    );
    const svgRef = useRef<SVGSVGElement>(null);
    const pathRefs = useRef<Record<string, SVGPathElement | null>>({});
    const [lens, setLens] = useState<
        Record<string, { len: number; i: number }>
    >({});

    // Outline draw-in: each path's dash length is its perimeter, staggered west to east.
    useEffect(() => {
        if (prefersReducedMotion()) {
            setDraw('done');
            return;
        }
        const entries = MUNICIPALITIES.map((m) => ({
            n: m.n,
            el: pathRefs.current[m.n],
        })).filter((x): x is { n: string; el: SVGPathElement } => !!x.el);
        const byX = [...entries].sort(
            (a, b) => a.el.getBBox().x - b.el.getBBox().x,
        );
        setLens(
            Object.fromEntries(
                byX.map((x, i) => [
                    x.n,
                    { len: Math.ceil(x.el.getTotalLength()), i },
                ]),
            ),
        );
        setDraw('ready');
    }, []);

    useEffect(() => {
        if (draw !== 'ready' || !svgRef.current) return;
        const io = new IntersectionObserver(
            (es) => {
                if (!es[0].isIntersecting) return;
                io.disconnect();
                setDraw('drawn');
            },
            { threshold: 0.3 },
        );
        io.observe(svgRef.current);
        return () => io.disconnect();
    }, [draw]);

    useEffect(() => {
        if (draw !== 'drawn') return;
        const t = window.setTimeout(
            () => setDraw('done'),
            1800 + MUNICIPALITIES.length * 45 + 1000,
        );
        return () => window.clearTimeout(t);
    }, [draw]);

    const visibleCount =
        filter === 'all'
            ? MUNICIPALITIES.length
            : MUNICIPALITIES.filter((m) => ISLAND_TOWNS.includes(m.n)).length;
    const current = useMemo(
        () => MUNICIPALITIES.find((m) => m.n === selected) ?? null,
        [selected],
    );
    const toggle = (name: string) => onSelect(selected === name ? null : name);

    const showTip = (name: string) => (e: MouseEvent) => {
        const r = (
            e.currentTarget as SVGElement
        ).ownerSVGElement?.parentElement?.getBoundingClientRect();
        if (r) setTip({ name, x: e.clientX - r.left, y: e.clientY - r.top });
    };

    const svgClass = [
        'mapsvg',
        draw === 'ready' || draw === 'drawn' ? 'map-draw' : '',
        draw === 'drawn' ? 'drawn' : '',
    ]
        .filter(Boolean)
        .join(' ');
    const note = current ? TOWN_NOTES[current.n] : undefined;
    const credit = note ? CREDITS[note.img] : undefined;

    return (
        <section className="band" id="map" aria-labelledby="map-title">
            <div
                className="bgimg"
                data-par=""
                style={{ backgroundImage: 'url(/img/allen.webp)' }}
                aria-hidden="true"
            />
            <div className="wrap">
                <div className="rv">
                    <span className="kicker">Municipality map</span>
                    <SplitHeading
                        id="map-title"
                        text="Twenty four towns, from Capul to Gamay."
                    />
                    <p className="lede" style={{ marginTop: '18px' }}>
                        Tap a municipality on the map or in the list to see
                        where it sits and what it looks like.
                    </p>
                </div>
                <div className="mapbox rv">
                    <div className="mapcard glass">
                        <div className="maptools">
                            <div
                                className="seg"
                                role="group"
                                aria-label="Filter municipalities"
                            >
                                <button
                                    type="button"
                                    aria-pressed={filter === 'all'}
                                    onClick={() => setFilter('all')}
                                >
                                    All towns
                                </button>
                                <button
                                    type="button"
                                    aria-pressed={filter === 'island'}
                                    onClick={() => setFilter('island')}
                                >
                                    Island towns
                                </button>
                            </div>
                            <span
                                style={{
                                    color: 'var(--mist)',
                                    fontSize: '.88rem',
                                }}
                            >
                                {visibleCount}{' '}
                                {visibleCount === 24
                                    ? 'municipalities'
                                    : 'island towns'}
                            </span>
                        </div>
                        <div style={{ position: 'relative' }}>
                            <svg
                                ref={svgRef}
                                className={svgClass}
                                viewBox={`-10 -10 ${MAP.w + 20} ${MAP.h + 20}`}
                                role="group"
                                aria-label="Map of Northern Samar municipalities"
                            >
                                {MUNICIPALITIES.map((m) => {
                                    const dim =
                                        filter === 'island' &&
                                        !ISLAND_TOWNS.includes(m.n);
                                    const l = lens[m.n];
                                    return (
                                        <path
                                            key={m.n}
                                            ref={(el) => {
                                                pathRefs.current[m.n] = el;
                                            }}
                                            d={m.d}
                                            className={
                                                'mun' +
                                                (m.n === selected
                                                    ? ' sel'
                                                    : '') +
                                                (dim ? ' dim' : '')
                                            }
                                            tabIndex={0}
                                            role="button"
                                            aria-label={m.n}
                                            aria-pressed={m.n === selected}
                                            style={
                                                draw !== 'done' && l
                                                    ? ({
                                                          '--len': l.len,
                                                          '--i': l.i,
                                                      } as React.CSSProperties)
                                                    : undefined
                                            }
                                            onMouseMove={showTip(m.n)}
                                            onMouseLeave={() => setTip(null)}
                                            onClick={() => toggle(m.n)}
                                            onKeyDown={(e) => {
                                                if (
                                                    e.key === 'Enter' ||
                                                    e.key === ' '
                                                ) {
                                                    e.preventDefault();
                                                    toggle(m.n);
                                                }
                                            }}
                                        />
                                    );
                                })}
                            </svg>
                            <div
                                className={'maptip' + (tip ? ' show' : '')}
                                style={
                                    tip
                                        ? { left: tip.x, top: tip.y }
                                        : undefined
                                }
                            >
                                {tip?.name}
                            </div>
                        </div>
                        <div className="legend">
                            <span>
                                <i
                                    style={{
                                        background: 'rgba(111,163,224,.4)',
                                    }}
                                />
                                Municipality
                            </span>
                            <span>
                                <i style={{ background: 'var(--sand)' }} />
                                Selected
                            </span>
                        </div>
                    </div>
                    <article className="info glass" aria-live="polite">
                        <div className="ph">
                            {current && note && credit ? (
                                <img src={img(note.img)} alt={credit.cap} />
                            ) : (
                                <div className="empty">
                                    {current
                                        ? `Photo of ${current.n} coming soon`
                                        : 'Choose a municipality to see it here'}
                                </div>
                            )}
                        </div>
                        <div className="txt">
                            <h3>{current?.n ?? 'Northern Samar'}</h3>
                            <div className="meta">
                                {current ? (
                                    <>
                                        <span className="chip">
                                            About {current.km2} km²
                                        </span>
                                        {ISLAND_TOWNS.includes(current.n) ? (
                                            <span className="chip">
                                                Island town
                                            </span>
                                        ) : null}
                                        {current.n === 'Catarman' ? (
                                            <span className="chip">
                                                Provincial capital
                                            </span>
                                        ) : null}
                                    </>
                                ) : (
                                    <>
                                        <span className="chip">
                                            24 municipalities
                                        </span>
                                        <span className="chip">
                                            569 barangays
                                        </span>
                                    </>
                                )}
                            </div>
                            <p>
                                {current
                                    ? (note?.t ??
                                      'A municipality of Northern Samar. A full profile with population, barangays and local plans will be linked here.')
                                    : DEFAULT_TEXT}
                            </p>
                            <p className="cap">
                                {credit
                                    ? `${credit.cap}. Photo by ${credit.artist}, ${credit.lic}.`
                                    : ''}
                            </p>
                        </div>
                    </article>
                </div>
                <div className="munlist" aria-label="Municipalities">
                    {MUNICIPALITIES.map((m) => (
                        <button
                            key={m.n}
                            type="button"
                            aria-pressed={m.n === selected}
                            className={
                                filter === 'island' &&
                                !ISLAND_TOWNS.includes(m.n)
                                    ? 'dim'
                                    : undefined
                            }
                            onClick={() => toggle(m.n)}
                        >
                            {m.n}
                        </button>
                    ))}
                </div>
                <p className="note">
                    <NoteIcon />
                    Boundaries from the faeldon/philippines-json-maps dataset
                    (PSA and NAMRIA sources). Areas are computed from those
                    boundaries and are approximate.
                </p>
            </div>
        </section>
    );
}
