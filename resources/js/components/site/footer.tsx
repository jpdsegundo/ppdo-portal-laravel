import { CREDITS } from '@/data/province';
import type { SiteSettings } from '@/types/site';
import { safeHref } from './utils';

export function Footer({ settings }: { settings: SiteSettings }) {
    const dl = safeHref(settings.downloads_url);
    return (
        <footer>
            <div className="wrap">
                <div className="foot">
                    <div>
                        <a className="brand" href="#home">
                            <span className="mark mark-lg">
                                <img
                                    src="/img/ppdo_logo_256.webp"
                                    srcSet="/img/ppdo_logo_256.webp 1x, /img/ppdo_logo_512.webp 2x"
                                    alt=""
                                    width={80}
                                    height={80}
                                />
                            </span>
                            <span>
                                <b>PPDO Northern Samar</b>
                                <small>
                                    Provincial Planning and Development Office
                                </small>
                            </span>
                        </a>
                        <p
                            style={{
                                color: 'var(--mist)',
                                marginTop: '18px',
                                maxWidth: '38ch',
                            }}
                        >
                            Planning with evidence. Developing with purpose.{' '}
                            {settings.office_address}
                        </p>
                    </div>
                    <div>
                        <h3>Explore</h3>
                        <ul>
                            <li>
                                <a href="#services">Services</a>
                            </li>
                            <li>
                                <a href="#data">Province in numbers</a>
                            </li>
                            <li>
                                <a href="#map">Municipality map</a>
                            </li>
                            <li>
                                <a href="#agenda">Development agenda</a>
                            </li>
                            <li>
                                <a href="#library">Plans and publications</a>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h3>Useful links</h3>
                        <ul>
                            <li>
                                <a
                                    href="https://northernsamar.gov.ph"
                                    target="_blank"
                                    rel="noopener"
                                >
                                    Provincial Government
                                </a>
                            </li>
                            <li>
                                <a
                                    className="dl-link"
                                    href={dl}
                                    target="_blank"
                                    rel="noopener"
                                >
                                    PPDO download center
                                </a>
                            </li>
                            <li>
                                <a href="#contact">Contact and partnerships</a>
                            </li>
                            <li>
                                <a href="#home">Back to top</a>
                            </li>
                        </ul>
                    </div>
                </div>
                <details className="credits">
                    <summary>Photo credits</summary>
                    <ul>
                        {Object.values(CREDITS).map((c) => (
                            <li key={c.page}>
                                {c.cap}: {c.artist},{' '}
                                <a href={c.page} target="_blank" rel="noopener">
                                    {c.lic}, Wikimedia Commons
                                </a>
                            </li>
                        ))}
                    </ul>
                </details>
                <p className="legal">
                    <span>{settings.footer_note}</span> ·{' '}
                    <a className="staff" href="/login">
                        Staff sign-in
                    </a>
                </p>
            </div>
        </footer>
    );
}
