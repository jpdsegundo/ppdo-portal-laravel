import { SplitHeading } from './split-heading';

export function About() {
    return (
        <section
            className="about light"
            id="about"
            aria-labelledby="about-title"
        >
            <div className="wrap grid">
                <div className="rv">
                    <span className="kicker">About PPDO</span>
                    <SplitHeading
                        id="about-title"
                        text="The office that turns the province’s goals into plans people can follow."
                    />
                    <div className="body">
                        <p>
                            The Provincial Planning and Development Office
                            prepares the province’s development and physical
                            framework plans, keeps its socioeconomic and spatial
                            data, and helps municipalities plan with the same
                            evidence.
                        </p>
                        <p>
                            We work with the Provincial Development Council,
                            national agencies, municipal planners and
                            communities so that budgets, projects and programs
                            line up with what Northern Samar needs most.
                        </p>
                    </div>
                    <div className="facts">
                        <span className="chip">
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
                                <circle cx={12} cy="9.5" r="2.5" />
                            </svg>
                            Provincial Capitol, Catarman
                        </span>
                        <span className="chip">
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6" />
                            </svg>
                            Eastern Visayas, Region VIII
                        </span>
                        <span className="chip">
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M3 10 12 4l9 6M5 10v9h14v-9M9 19v-5h6v5" />
                            </svg>
                            Under the Office of the Governor
                        </span>
                    </div>
                </div>
                <figure className="frame rv">
                    <img
                        src="/img/capitol.webp"
                        alt="White columned facade of the Northern Samar Provincial Capitol with a statue and gardens in front"
                        loading="lazy"
                    />
                    <figcaption className="glass">
                        <b>Provincial Capitol, Catarman</b>
                        <span>
                            Photo by Jojit Ballesteros, CC BY&#8209;SA 4.0
                        </span>
                    </figcaption>
                </figure>
            </div>
        </section>
    );
}
