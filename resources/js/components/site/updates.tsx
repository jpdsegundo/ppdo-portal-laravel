import { useCallback, useEffect, useRef, useState } from 'react';
import type { NewsItem } from '@/types/site';
import { ArrowBox, Icon, NoteIcon } from './icon';
import { SplitHeading } from './split-heading';
import { externalProps, prefersReducedMotion, safeHref } from './utils';

function Post({ n }: { n: NewsItem }) {
    const when = n.illustrative
        ? 'Topic'
        : new Date(`${n.published_on}T00:00:00`).toLocaleDateString('en-PH', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
          });
    const inner = (
        <>
            {n.image ? (
                <div className="ph">
                    <img src={n.image} alt="" loading="lazy" />
                </div>
            ) : (
                <div className={`ph icon t-${n.tone || 'sky'}`}>
                    <Icon name={n.icon} stroke={1.5} />
                </div>
            )}
            <div className="bd">
                <span className="lbl">{n.category}</span>
                <h3>{n.title}</h3>
                <p>{n.summary}</p>
                <div className="foot">
                    <time dateTime={n.published_on}>{when}</time>
                    {n.link ? (
                        <span className="lnk">
                            {n.link_label || 'Read more'}
                            <ArrowBox />
                        </span>
                    ) : null}
                </div>
            </div>
        </>
    );
    return n.link ? (
        <a
            className="post glass"
            href={safeHref(n.link)}
            {...externalProps(n.link)}
        >
            {inner}
        </a>
    ) : (
        <article className="post glass">{inner}</article>
    );
}

export function Updates({ news }: { news: NewsItem[] }) {
    const grid = useRef<HTMLDivElement>(null);
    const [ctl, setCtl] = useState({
        over: false,
        atStart: true,
        atEnd: false,
    });

    const sync = useCallback(() => {
        const el = grid.current;
        if (!el) return;
        setCtl({
            over: el.scrollWidth > el.clientWidth + 4,
            atStart: el.scrollLeft < 4,
            atEnd: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
        });
    }, []);

    useEffect(() => {
        sync();
        window.addEventListener('resize', sync);
        return () => window.removeEventListener('resize', sync);
    }, [sync, news]);

    const step = (d: number) => {
        const el = grid.current;
        const w =
            (el?.querySelector('.post') as HTMLElement | null)?.offsetWidth ??
            380;
        el?.scrollBy({
            left: d * (w + 20),
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        });
    };

    return (
        <section className="band" id="updates" aria-labelledby="upd-title">
            <div className="wrap">
                <div className="head-row rv">
                    <div>
                        <span className="kicker">Updates</span>
                        <SplitHeading
                            id="upd-title"
                            text="What’s happening at PPDO."
                        />
                    </div>
                    <div
                        className="scroll-ctl"
                        aria-label="Scroll updates"
                        hidden={!ctl.over}
                    >
                        <button
                            className="icon-btn"
                            type="button"
                            aria-label="Previous updates"
                            disabled={ctl.atStart}
                            onClick={() => step(-1)}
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
                            className="icon-btn"
                            type="button"
                            aria-label="More updates"
                            disabled={ctl.atEnd}
                            onClick={() => step(1)}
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
                </div>
                <div className="news stagger" ref={grid} onScroll={sync}>
                    {news.length ? (
                        news.map((n) => <Post key={n.id} n={n} />)
                    ) : (
                        <p className="lede">No updates yet.</p>
                    )}
                </div>
                {news.some((n) => n.illustrative) ? (
                    <p className="note">
                        <NoteIcon />
                        Cards marked “Topic” are editorial topics, not reports
                        of completed activities.
                    </p>
                ) : null}
            </div>
        </section>
    );
}
