export const prefersReducedMotion = (): boolean =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Only allow http(s) links, in-page anchors and site paths. */
export const safeHref = (v: string | null | undefined): string =>
    /^(https?:\/\/|#|\/(?!\/))/i.test(String(v ?? '')) ? String(v) : '#';

export const isExternal = (v: string | null | undefined): boolean =>
    /^https?:\/\//i.test(String(v ?? ''));

export const externalProps = (v: string | null | undefined) =>
    isExternal(v) ? { target: '_blank', rel: 'noopener' } : {};

export const formatNumber = (n: number, decimals: number): string =>
    n.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });

export const formatSize = (bytes: number | null): string =>
    !bytes
        ? ''
        : bytes > 1048576
          ? `${(bytes / 1048576).toFixed(1)} MB`
          : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/** Philippine numbers: "(055) 500 1098" → tel:+63555001098 so it dials from any phone. */
export const telHref = (n: string): string => {
    const d = n.replace(/[^\d+]/g, '');
    return 'tel:' + (d.startsWith('0') ? '+63' + d.slice(1) : d);
};

export const DOC_ICON: Record<string, string> = {
    'Development Plans': 'doc',
    Statistics: 'chart',
    Maps: 'map',
    Forms: 'form',
    Reports: 'book',
    'Ordinances & Policies': 'doc',
};

export const DOC_TAB: Record<string, string> = { 'Development Plans': 'Plans' };
