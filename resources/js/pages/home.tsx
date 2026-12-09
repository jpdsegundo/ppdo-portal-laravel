import { useCallback, useEffect, useState } from 'react';
import { About } from '@/components/site/about';
import { Agenda } from '@/components/site/agenda';
import { Contact } from '@/components/site/contact';
import { DataSection } from '@/components/site/data-section';
import { Footer } from '@/components/site/footer';
import { Gallery } from '@/components/site/gallery';
import { Header } from '@/components/site/header';
import { Hero } from '@/components/site/hero';
import { Library } from '@/components/site/library';
import { MunicipalityMap } from '@/components/site/municipality-map';
import { ScrollExtras } from '@/components/site/scroll-extras';
import { SearchDialog } from '@/components/site/search-dialog';
import { Services } from '@/components/site/services';
import { Updates } from '@/components/site/updates';
import { useSiteMotion } from '@/hooks/use-site-motion';
import type { HomeProps } from '@/types/site';

export default function Home({
    settings,
    stats,
    services,
    priorities,
    resources,
    news,
    inquiryTypes,
}: HomeProps) {
    const [town, setTown] = useState<string | null>(null);
    const [searchOpen, setSearchOpen] = useState(false);
    useSiteMotion();

    const closeSearch = useCallback((restoreFocus = true) => {
        setSearchOpen(false);
        if (restoreFocus) document.getElementById('openSearch')?.focus();
    }, []);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setSearchOpen((o) => !o);
            }
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, []);

    return (
        <>
            <Header onSearch={() => setSearchOpen(true)} />
            <main id="home">
                <Hero />
                <About />
                <Services services={services} />
                <DataSection stats={stats} note={settings.stats_note} />
                <MunicipalityMap selected={town} onSelect={setTown} />
                <Agenda priorities={priorities} />
                <Gallery />
                <Library
                    resources={resources}
                    downloadsUrl={settings.downloads_url}
                />
                <Updates news={news} />
                <Contact settings={settings} inquiryTypes={inquiryTypes} />
            </main>
            <Footer settings={settings} />
            <SearchDialog
                open={searchOpen}
                onClose={closeSearch}
                onPickTown={setTown}
                services={services}
                resources={resources}
                news={news}
            />
            <ScrollExtras />
        </>
    );
}
