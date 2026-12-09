import { useEffect, useRef, useState } from 'react';

const NAV = [
    ['#about', 'About'],
    ['#services', 'Services'],
    ['#data', 'Data'],
    ['#map', 'Map'],
    ['#agenda', 'Agenda'],
    ['#gallery', 'Gallery'],
    ['#library', 'Library'],
    ['#contact', 'Contact'],
] as const;

const SHEET = [
    ['#about', 'About PPDO'],
    ['#services', 'Services'],
    ['#data', 'Province in numbers'],
    ['#map', 'Municipality map'],
    ['#agenda', 'Development agenda'],
    ['#gallery', 'Gallery'],
    ['#library', 'Plans and publications'],
    ['#updates', 'Updates'],
    ['#contact', 'Contact us'],
] as const;

/** Sticky header: solid once scrolled, underlines the section in view, opens search and the mobile menu. */
export function Header({ onSearch }: { onSearch: () => void }) {
    const [scrolled, setScrolled] = useState(false);
    const [active, setActive] = useState('');
    const [menuOpen, setMenuOpen] = useState(false);
    const menuBtn = useRef<HTMLButtonElement>(null);
    const firstLink = useRef<HTMLAnchorElement>(null);
    const wasOpen = useRef(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 40);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        const io = new IntersectionObserver(
            (entries) =>
                entries.forEach(
                    (e) => e.isIntersecting && setActive('#' + e.target.id),
                ),
            { rootMargin: '-45% 0px -50% 0px' },
        );
        document
            .querySelectorAll('main section[id]')
            .forEach((s) => io.observe(s));
        return () => io.disconnect();
    }, []);

    useEffect(() => {
        if (menuOpen) firstLink.current?.focus();
        else if (wasOpen.current) menuBtn.current?.focus();
        wasOpen.current = menuOpen;
        if (!menuOpen) return;
        const onKey = (e: KeyboardEvent) =>
            e.key === 'Escape' && setMenuOpen(false);
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [menuOpen]);

    return (
        <>
            <header className={'top' + (scrolled ? ' scrolled' : '')} id="top">
                <div className="wrap">
                    <div className="bar glass">
                        <a
                            className="brand"
                            href="#home"
                            aria-label="PPDO Northern Samar, back to top"
                        >
                            <span className="mark">
                                <img
                                    src="/img/ppdo_logo_128.webp"
                                    srcSet="/img/ppdo_logo_128.webp 1x, /img/ppdo_logo_256.webp 2x"
                                    alt=""
                                    width={48}
                                    height={48}
                                />
                            </span>
                            <span>
                                <b>PPDO Northern Samar</b>
                                <small>
                                    Provincial Planning and Development Office
                                </small>
                            </span>
                        </a>
                        <nav className="nav" aria-label="Main">
                            {NAV.map(([href, label]) => (
                                <a
                                    key={href}
                                    href={href}
                                    className={
                                        active === href ? 'on' : undefined
                                    }
                                >
                                    {label}
                                </a>
                            ))}
                        </nav>
                        <div className="tools">
                            <button
                                className="icon-btn"
                                type="button"
                                id="openSearch"
                                aria-label="Search the site"
                                onClick={onSearch}
                            >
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
                            </button>
                            <button
                                ref={menuBtn}
                                id="openMenu"
                                className="icon-btn menu-btn"
                                type="button"
                                aria-label="Open menu"
                                aria-expanded={menuOpen}
                                aria-controls="sheet"
                                onClick={() => setMenuOpen(true)}
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                    strokeLinecap="round"
                                >
                                    <path d="M4 7h16M4 12h16M4 17h16" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <div
                className={'sheet' + (menuOpen ? ' open' : '')}
                id="sheet"
                aria-hidden={!menuOpen}
            >
                <div className="scrim" onClick={() => setMenuOpen(false)} />
                <div
                    className="panel glass"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Menu"
                >
                    <div className="head">
                        <span>Menu</span>
                        <button
                            className="icon-btn"
                            type="button"
                            aria-label="Close menu"
                            onClick={() => setMenuOpen(false)}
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
                    <nav aria-label="Mobile">
                        {SHEET.map(([href, label], i) => (
                            <a
                                key={href}
                                href={href}
                                ref={i === 0 ? firstLink : undefined}
                                tabIndex={menuOpen ? 0 : -1}
                                onClick={() => setMenuOpen(false)}
                            >
                                {label}
                            </a>
                        ))}
                    </nav>
                </div>
            </div>
        </>
    );
}
