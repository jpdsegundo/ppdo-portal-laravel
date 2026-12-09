import type { PointerEvent } from 'react';
import type { Service } from '@/types/site';
import { ArrowBox, Icon } from './icon';
import { SplitHeading } from './split-heading';
import { externalProps, safeHref } from './utils';

/** Pointer-following light on the dark glass service cards. */
const followPointer = (e: PointerEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
};

export function Services({ services }: { services: Service[] }) {
    return (
        <section className="band" id="services" aria-labelledby="svc-title">
            <div
                className="bgimg"
                data-par=""
                style={{ backgroundImage: 'url(/img/belat.webp)' }}
                aria-hidden="true"
            />
            <div className="wrap">
                <div className="head-row rv">
                    <div>
                        <span className="kicker">What we do for you</span>
                        <SplitHeading
                            id="svc-title"
                            text="Planning help, data and maps in one place."
                        />
                    </div>
                    <a className="btn btn-ghost" href="#contact">
                        Request assistance
                    </a>
                </div>
                <div className="svc stagger" id="svc">
                    {services.map((s) => (
                        <a
                            key={s.id}
                            className={'glass' + (s.featured ? ' feature' : '')}
                            href={safeHref(s.link)}
                            {...externalProps(s.link)}
                            onPointerMove={followPointer}
                        >
                            <span className="ic">
                                <Icon name={s.icon} />
                            </span>
                            <h3>{s.title}</h3>
                            <p>{s.description}</p>
                            <span className="go">
                                {s.link_label || 'Learn more'}
                                <ArrowBox />
                            </span>
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
}
