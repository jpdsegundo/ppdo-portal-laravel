import { useEffect, useMemo, useRef, useState } from 'react';
import type { NewsItem, Service, SiteResource } from '@/types/site';
import { MUNICIPALITIES } from './municipality-map';
import { DOC_TAB, safeHref } from './utils';

type Entry = { t: string; h: string; s: string; mun?: string };

const SECTIONS: [string, string, string][] = [
    ['About PPDO', '#about', 'Who we are and what we do'],
    ['Services', '#services', 'Maps, plans, statistics and assistance'],
    [
        'Province in numbers',
        '#data',
        'Population, municipalities, barangays, land area',
    ],
    [
        'CBMS results',
        '#cbms',
        'Household population, literacy, PhilSys, poverty',
    ],
    ['Municipality map', '#map', 'All 24 towns on an interactive map'],
    ['Development agenda', '#agenda', 'Nortehanon 2040 priorities'],
    ['Gallery', '#gallery', 'Photos of the province'],
    ['Plans and publications', '#library', 'Documents and forms'],
    ['Updates', '#updates', 'News and activities'],
    ['Contact us', '#contact', 'Send a request to PPDO'],
];

type Props = {
    open: boolean;
    onClose: (restoreFocus?: boolean) => void;
    onPickTown: (name: string) => void;
    services: Service[];
    resources: SiteResource[];
    news: NewsItem[];
};

/** Site search (Ctrl/⌘+K): sections, towns, services, documents and updates. */
export function SearchDialog({
    open,
    onClose,
    onPickTown,
    services,
    resources,
    news,
}: Props) {
    const [q, setQ] = useState('');
    const box = useRef<HTMLDivElement>(null);
    const input = useRef<HTMLInputElement>(null);

    const index = useMemo<Entry[]>(
        () => [
            ...SECTIONS.map(([t, h, s]) => ({ t, h, s })),
            ...MUNICIPALITIES.map((m) => ({
                t: m.n,
                h: '#map',
                s: 'Municipality',
                mun: m.n,
            })),
            ...services.map((x) => ({
                t: x.title,
                h: safeHref(x.link),
                s: 'Service',
            })),
            ...resources.map((d) => ({
                t: d.title,
                h: '#library',
                s: DOC_TAB[d.category] ?? d.category,
            })),
            ...news.map((n) => ({ t: n.title, h: '#updates', s: 'Update' })),
        ],
        [services, resources, news],
    );

    const query = q.toLowerCase().trim();
    const results = index
        .filter(
            (x) =>
                !query ||
                x.t.toLowerCase().includes(query) ||
                x.s.toLowerCase().includes(query),
        )
        .slice(0, 8);

    useEffect(() => {
        if (!open) return;
        setQ('');
        requestAnimationFrame(() => input.current?.focus());
    }, [open]);

    // Keep keyboard focus inside the dialog while it is open.
    const trap = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') {
            e.stopPropagation();
            onClose();
            return;
        }
        if (e.key !== 'Tab' || !box.current) return;
        const f = [
            ...box.current.querySelectorAll<HTMLElement>(
                'input,button,a[href]',
            ),
        ];
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    };

    return (
        <div
            className={'search' + (open ? ' open' : '')}
            id="search"
            role="dialog"
            aria-modal="true"
            aria-label="Search"
            onClick={(e) => e.target === e.currentTarget && onClose()}
            onKeyDown={trap}
        >
            <div className="box glass" ref={box}>
                <div className="q">
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                    >
                        <circle cx={11} cy={11} r={7} />
                        <path d="m20 20-3.5-3.5" />
                    </svg>
                    <label className="sr" htmlFor="sq">
                        Search
                    </label>
                    <input
                        ref={input}
                        id="sq"
                        placeholder="Search pages, towns and documents"
                        autoComplete="off"
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        tabIndex={open ? 0 : -1}
                    />
                    <button
                        className="icon-btn"
                        type="button"
                        id="closeSearch"
                        aria-label="Close search"
                        onClick={() => onClose()}
                        tabIndex={open ? 0 : -1}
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
                </div>
                <ul className="results" id="results">
                    {results.length ? (
                        results.map((x, i) => (
                            <li key={`${x.s}-${x.t}-${i}`}>
                                <a
                                    href={x.h}
                                    tabIndex={open ? 0 : -1}
                                    onClick={() => {
                                        onClose(false);
                                        if (x.mun)
                                            window.setTimeout(
                                                () => onPickTown(x.mun!),
                                                400,
                                            );
                                    }}
                                >
                                    {x.t}
                                    <small>{x.s}</small>
                                </a>
                            </li>
                        ))
                    ) : (
                        <li className="none">
                            No match for “{q.trim()}”. Try a town name like
                            Catarman or a topic like plans.
                        </li>
                    )}
                </ul>
            </div>
        </div>
    );
}
