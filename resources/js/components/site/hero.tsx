import { ArrowBox } from './icon';

export function Hero() {
    return (
        <section className="hero" aria-labelledby="hero-title">
            <div
                className="bg"
                role="img"
                aria-label="The Northern Samar Provincial Capitol in Catarman, framed by the PPDO aqua to blue brand gradient"
            />
            <div className="wrap hero-inner">
                <div>
                    <h1 id="hero-title">
                        <span className="ln l1">
                            <span>Building a better</span>
                        </span>
                        <span className="ln l2">
                            <span>Northern Samar,</span>
                        </span>
                        <span className="ln l3">
                            <span>
                                together<i className="dot">.</i>
                            </span>
                        </span>
                    </h1>
                    <p className="pitch">
                        Development plans, provincial statistics, maps and
                        technical help for every municipality, barangay and
                        Nortehanon.
                    </p>
                    <div className="ctas">
                        <a className="btn btn-primary" href="#library">
                            Browse development plans
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                                strokeLinecap="round"
                            >
                                <path d="M5 12h14M13 6l6 6-6 6" />
                            </svg>
                        </a>
                        <a className="btn btn-ghost" href="#map">
                            Explore the 24 municipalities
                        </a>
                    </div>
                </div>
                <aside className="vision glass" aria-label="Provincial vision">
                    <div className="tag">Nortehanon 2040</div>
                    <blockquote>
                        Marig&#8209;on. Mainuswagon. Malipayon.
                    </blockquote>
                    <p>
                        Resilient, progressive and happy: the long view guiding
                        every provincial plan.
                    </p>
                    <a className="lnk" href="#agenda">
                        See the development agenda
                        <ArrowBox />
                    </a>
                    <div className="row">
                        <div>
                            <b>24</b>
                            <span>municipalities</span>
                        </div>
                        <div>
                            <b>569</b>
                            <span>barangays</span>
                        </div>
                        <div>
                            <b>1</b>
                            <span>shared vision</span>
                        </div>
                    </div>
                </aside>
            </div>
        </section>
    );
}
