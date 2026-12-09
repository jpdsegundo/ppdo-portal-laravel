import { useState } from 'react';
import type { SiteResource } from '@/types/site';
import { ArrowBox, Icon, NoteIcon } from './icon';
import { SplitHeading } from './split-heading';
import {
    DOC_ICON,
    DOC_TAB,
    externalProps,
    formatSize,
    safeHref,
} from './utils';

function DocCard({ d, index }: { d: SiteResource; index: number }) {
    const ext = d.file?.name.split('.').pop()?.toUpperCase() ?? '';
    const inner = (
        <>
            <span className="ic">
                <Icon name={DOC_ICON[d.category] ?? 'doc'} />
            </span>
            <span className="txt">
                <h3>{d.title}</h3>
                <p>{d.description}</p>
                <span className={'t' + (d.highlight ? ' hl' : '')}>
                    {DOC_TAB[d.category] ?? d.category}
                    {d.status ? ` · ${d.status}` : ''}
                </span>
                {d.file ? (
                    <span className="dl">
                        <Icon name="download" stroke={2} />
                        Download {ext}
                        {d.file.size ? ` · ${formatSize(d.file.size)}` : ''}
                    </span>
                ) : null}
            </span>
            {d.url ? <ArrowBox /> : null}
        </>
    );
    const style = {
        textDecoration: 'none',
        color: 'inherit',
        animationDelay: `${index * 0.05}s`,
    };
    return d.url ? (
        <a
            className="doc glass"
            href={safeHref(d.url)}
            {...(d.file ? {} : externalProps(d.url))}
            style={style}
        >
            {inner}
        </a>
    ) : (
        <div className="doc glass" style={style}>
            {inner}
        </div>
    );
}

export function Library({
    resources,
    downloadsUrl,
}: {
    resources: SiteResource[];
    downloadsUrl: string;
}) {
    const categories = [...new Set(resources.map((r) => r.category))];
    const [tab, setTab] = useState('all');
    const active = tab === 'all' || categories.includes(tab) ? tab : 'all';
    const list = resources.filter(
        (d) => active === 'all' || d.category === active,
    );
    const dl = safeHref(downloadsUrl);

    return (
        <section className="light" id="library" aria-labelledby="lib-title">
            <div className="wrap">
                <div className="head-row rv">
                    <div>
                        <span className="kicker">Plans and publications</span>
                        <SplitHeading
                            id="lib-title"
                            text="Find the document you need."
                        />
                    </div>
                    <a
                        className="btn btn-primary dl-link"
                        href={dl}
                        target="_blank"
                        rel="noopener"
                    >
                        Open the PPDO download center
                    </a>
                </div>
                <div
                    className="tabs seg"
                    role="group"
                    aria-label="Filter documents"
                >
                    {['all', ...categories].map((c) => (
                        <button
                            key={c}
                            type="button"
                            aria-pressed={c === active}
                            onClick={() => setTab(c)}
                        >
                            {c === 'all' ? 'All' : (DOC_TAB[c] ?? c)}
                        </button>
                    ))}
                </div>
                <div className="docs">
                    {list.length ? (
                        list.map((d, i) => (
                            <DocCard
                                key={`${active}-${d.id}`}
                                d={d}
                                index={i}
                            />
                        ))
                    ) : (
                        <p className="none">
                            No documents in this category yet.
                        </p>
                    )}
                </div>
                <p className="note">
                    <NoteIcon />
                    <span>
                        Can’t find a document? Check the{' '}
                        <a
                            className="dl-link"
                            href={dl}
                            target="_blank"
                            rel="noopener"
                        >
                            PPDO download center
                        </a>{' '}
                        or <a href="#contact">send a data request</a>.
                    </span>
                </p>
            </div>
        </section>
    );
}
