import type { CSSProperties, ReactNode } from 'react';
import type { Stat } from '@/types/site';
import { CountUp, useInView } from './count-up';
import { NoteIcon } from './icon';
import { SplitHeading } from './split-heading';

/** One CBMS card: its counters, bars and rings start when the card scrolls into view. */
function Cb({
    className = '',
    style,
    children,
}: {
    className?: string;
    style?: CSSProperties;
    children: (go: boolean) => ReactNode;
}) {
    const [ref, go] = useInView<HTMLElement>(0.3);
    return (
        <article ref={ref} className={'cb glass ' + className} style={style}>
            {children(go)}
        </article>
    );
}

const bar = (
    go: boolean,
    pct: number,
    extra: CSSProperties = {},
): CSSProperties => ({ ...extra, width: go ? `${pct}%` : undefined });
const RING = 326.7; // circumference of the r=52 ring
const ringStyle = (
    go: boolean,
    pct: number,
    extra: CSSProperties = {},
): CSSProperties => ({
    ...extra,
    strokeDashoffset: go ? RING * (1 - pct / 100) : undefined,
});

export function DataSection({ stats, note }: { stats: Stat[]; note: string }) {
    const [statsRef, statsGo] = useInView<HTMLDivElement>(0.35);

    return (
        <section className="light" id="data" aria-labelledby="data-title">
            <div className="wrap">
                <div className="rv">
                    <span className="kicker">Province in numbers</span>
                    <SplitHeading
                        id="data-title"
                        text="Northern Samar at a glance."
                    />
                    <p className="lede" style={{ marginTop: '18px' }}>
                        The figures planners reach for first, kept in one place.
                    </p>
                </div>
                <div className="stats stagger" id="stats" ref={statsRef}>
                    {stats.map((s) => (
                        <div key={s.id} className="stat glass">
                            <b>
                                <CountUp
                                    value={Number(s.value)}
                                    decimals={s.decimals}
                                    start={statsGo}
                                />
                                {s.unit ? <small>{s.unit}</small> : null}
                            </b>
                            <span>{s.label}</span>
                            <div className="bar">
                                <i
                                    style={{
                                        width: statsGo
                                            ? `${Math.min(100, Math.max(0, s.bar))}%`
                                            : undefined,
                                    }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
                <p className="note">
                    <NoteIcon />
                    <span>{note}</span>
                </p>

                <div className="cbms" id="cbms">
                    <div className="rv">
                        <h3 className="cb-title">What the CBMS tells us</h3>
                        <p className="lede" style={{ marginTop: '12px' }}>
                            Household level results from the 2022 and 2023
                            Community Based Monitoring System rounds, the data
                            PPDO and municipalities use to target programs.
                        </p>
                    </div>
                    <div className="cb-grid stagger">
                        <Cb className="w2">
                            {(go) => (
                                <>
                                    <span className="lbl">
                                        Household population
                                    </span>
                                    <b className="big">
                                        <CountUp
                                            value={611050}
                                            start={go}
                                            duration={1600}
                                        />
                                    </b>
                                    <div
                                        className="split"
                                        role="img"
                                        aria-label="51.22 percent male, 48.48 percent female"
                                    >
                                        <i
                                            style={bar(go, 51.22, {
                                                background: 'var(--lagoon)',
                                            })}
                                        />
                                        <i
                                            style={bar(go, 48.48, {
                                                background: 'var(--sand)',
                                            })}
                                        />
                                    </div>
                                    <div className="keys">
                                        <span
                                            style={
                                                {
                                                    '--c': 'var(--lagoon)',
                                                } as CSSProperties
                                            }
                                        >
                                            Male 51.22%
                                        </span>
                                        <span
                                            style={
                                                {
                                                    '--c': 'var(--sand)',
                                                } as CSSProperties
                                            }
                                        >
                                            Female 48.48%
                                        </span>
                                        <span>
                                            105 males for every 100 females
                                        </span>
                                    </div>
                                </>
                            )}
                        </Cb>
                        <Cb>
                            {(go) => (
                                <>
                                    <span className="lbl">
                                        Literacy, age 5 and over
                                    </span>
                                    <div className="ringrow">
                                        <div className="ring">
                                            <svg
                                                viewBox="0 0 120 120"
                                                aria-hidden="true"
                                            >
                                                <circle
                                                    className="tr"
                                                    cx={60}
                                                    cy={60}
                                                    r={52}
                                                />
                                                <circle
                                                    className="pv"
                                                    cx={60}
                                                    cy={60}
                                                    r={52}
                                                    style={ringStyle(go, 96.2)}
                                                />
                                            </svg>
                                            <b>96.2%</b>
                                        </div>
                                        <p className="lbl">
                                            <b style={{ color: 'var(--foam)' }}>
                                                536,232
                                            </b>{' '}
                                            people can read and write. 21,416
                                            cannot yet.
                                        </p>
                                    </div>
                                </>
                            )}
                        </Cb>
                        <Cb>
                            {(go) => (
                                <>
                                    <span className="lbl">
                                        PhilSys national ID
                                    </span>
                                    <div className="ringrow">
                                        <div className="ring">
                                            <svg
                                                viewBox="0 0 120 120"
                                                aria-hidden="true"
                                            >
                                                <circle
                                                    className="tr"
                                                    cx={60}
                                                    cy={60}
                                                    r={52}
                                                />
                                                <circle
                                                    className="pv"
                                                    cx={60}
                                                    cy={60}
                                                    r={52}
                                                    style={ringStyle(go, 59.3, {
                                                        stroke: 'var(--sand)',
                                                    })}
                                                />
                                            </svg>
                                            <b>59.3%</b>
                                        </div>
                                        <p className="lbl">
                                            <b style={{ color: 'var(--foam)' }}>
                                                289,405
                                            </b>{' '}
                                            have completed Step 2 registration.
                                            199,015 still need to.
                                        </p>
                                    </div>
                                </>
                            )}
                        </Cb>
                        <Cb className="w2">
                            {(go) => (
                                <>
                                    <span className="lbl">
                                        Civil status of the household population
                                    </span>
                                    <div
                                        className="split"
                                        style={{ height: '22px' }}
                                        role="img"
                                        aria-label="Single 56.83 percent, married 22.57 percent, living together 15.68 percent, other 4.92 percent"
                                    >
                                        <i
                                            style={bar(go, 56.83, {
                                                background: 'var(--lagoon)',
                                            })}
                                        />
                                        <i
                                            style={bar(go, 22.57, {
                                                background: 'var(--sand)',
                                            })}
                                        />
                                        <i
                                            style={bar(go, 15.68, {
                                                background: 'var(--sage)',
                                            })}
                                        />
                                        <i
                                            style={bar(go, 4.92, {
                                                background:
                                                    'rgba(187,201,221,.5)',
                                            })}
                                        />
                                    </div>
                                    <div className="keys">
                                        <span
                                            style={
                                                {
                                                    '--c': 'var(--lagoon)',
                                                } as CSSProperties
                                            }
                                        >
                                            Single 56.83%
                                        </span>
                                        <span
                                            style={
                                                {
                                                    '--c': 'var(--sand)',
                                                } as CSSProperties
                                            }
                                        >
                                            Married 22.57%
                                        </span>
                                        <span
                                            style={
                                                {
                                                    '--c': 'var(--sage)',
                                                } as CSSProperties
                                            }
                                        >
                                            Living together 15.68%
                                        </span>
                                        <span
                                            style={
                                                {
                                                    '--c': 'rgba(187,201,221,.5)',
                                                } as CSSProperties
                                            }
                                        >
                                            Widowed, separated and others 4.92%
                                        </span>
                                    </div>
                                    <p className="lbl">
                                        Single counts everyone who has never
                                        married, children included.
                                    </p>
                                </>
                            )}
                        </Cb>
                        <Cb>
                            {(go) => (
                                <div className="pair">
                                    <div>
                                        <b className="big">
                                            <CountUp
                                                value={73956}
                                                start={go}
                                                duration={1600}
                                            />
                                        </b>
                                        <p
                                            className="lbl"
                                            style={{ marginTop: '8px' }}
                                        >
                                            people whose births are not yet
                                            registered with the civil registry
                                        </p>
                                    </div>
                                    <div>
                                        <b className="big">
                                            <CountUp
                                                value={10183}
                                                start={go}
                                                duration={1600}
                                            />
                                        </b>
                                        <p
                                            className="lbl"
                                            style={{ marginTop: '8px' }}
                                        >
                                            solo parents identified for support
                                            programs
                                        </p>
                                    </div>
                                </div>
                            )}
                        </Cb>
                        <Cb className="w2">
                            {(go) => (
                                <>
                                    <span className="lbl">
                                        Poverty incidence, PSA official poverty
                                        statistics
                                    </span>
                                    <div className="pov">
                                        <div>
                                            <span>2021</span>
                                            <span className="trk">
                                                <i style={bar(go, 77.2)} />
                                            </span>
                                            <b>19.3%</b>
                                        </div>
                                        <div>
                                            <span>2023</span>
                                            <span className="trk">
                                                <i style={bar(go, 87.2)} />
                                            </span>
                                            <b>21.8%</b>
                                        </div>
                                        <div className="now">
                                            <span>2025</span>
                                            <span className="trk">
                                                <i style={bar(go, 50)} />
                                            </span>
                                            <b>12.5%</b>
                                        </div>
                                    </div>
                                    <p className="lbl">
                                        The lowest rate on record. Poor families
                                        fell from about 31,530 in 2023 to 19,760
                                        in 2025, roughly 11,770 families out of
                                        poverty.
                                    </p>
                                </>
                            )}
                        </Cb>
                    </div>
                    <p className="note">
                        <NoteIcon />
                        <span>
                            Sources:{' '}
                            <a
                                href="https://rsso08.psa.gov.ph/content/20222023-community-based-monitoring-system-demographics-province-northern-samar"
                                target="_blank"
                                rel="noopener"
                            >
                                PSA Region VIII, 2022 and 2023 CBMS, Province of
                                Northern Samar
                            </a>
                            . Poverty figures from the PSA 2025 Full Year
                            Official Poverty Statistics released 26 August 2026,
                            as reported by{' '}
                            <a
                                href="https://tribune.net.ph/2026/08/28/northern-samar-posts-significant-poverty-drop"
                                target="_blank"
                                rel="noopener"
                            >
                                Daily Tribune
                            </a>
                            . The 4.92% civil status remainder is calculated.
                        </span>
                    </p>
                </div>
            </div>
        </section>
    );
}
