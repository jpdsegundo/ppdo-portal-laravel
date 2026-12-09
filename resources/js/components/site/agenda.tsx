import { useState } from 'react';
import type { Priority } from '@/types/site';
import { ArrowBox, Icon } from './icon';
import { SplitHeading } from './split-heading';

function PriorityCard({ p, index }: { p: Priority; index: number }) {
    const [open, setOpen] = useState(false);
    const id = `pri-${p.id}`;
    return (
        <article className={'pri glass' + (open ? ' open' : '')}>
            <div className="pri-top">
                <span className="num">
                    {String(index + 1).padStart(2, '0')}
                </span>
                <span className="ic">
                    <Icon name={p.icon} />
                </span>
            </div>
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            {p.points.length > 0 ? (
                <>
                    <div className="pri-more" id={id} hidden={!open}>
                        <ul>
                            {p.points.map((t) => (
                                <li key={t}>{t}</li>
                            ))}
                        </ul>
                    </div>
                    <button
                        type="button"
                        className="pri-toggle"
                        aria-expanded={open}
                        aria-controls={id}
                        onClick={() => setOpen(!open)}
                    >
                        <span>Focus areas</span>
                        <ArrowBox icon="plus" />
                    </button>
                </>
            ) : null}
        </article>
    );
}

export function Agenda({ priorities }: { priorities: Priority[] }) {
    return (
        <section className="light" id="agenda" aria-labelledby="agenda-title">
            <div className="wrap">
                <div className="head-row rv">
                    <div>
                        <span className="kicker">Development agenda</span>
                        <SplitHeading
                            id="agenda-title"
                            text="Four directions toward Nortehanon 2040."
                        />
                    </div>
                    <a className="btn btn-ghost" href="#library">
                        Read the plans
                    </a>
                </div>
                <div className="agenda stagger" id="agendaGrid">
                    {priorities.map((p, i) => (
                        <PriorityCard key={p.id} p={p} index={i} />
                    ))}
                </div>
            </div>
        </section>
    );
}
