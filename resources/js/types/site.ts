// Props the Laravel HomeController sends to the public landing page.

export type SiteSettings = {
    office_address: string;
    contact_email: string;
    contact_email_alt: string;
    contact_phone: string;
    office_hours: string;
    downloads_url: string;
    stats_note: string;
    footer_note: string;
    privacy_notice: string;
};

export type Stat = {
    id: number;
    label: string;
    value: number;
    decimals: number;
    unit: string;
    bar: number;
};

export type Service = {
    id: number;
    icon: string;
    title: string;
    description: string;
    link: string;
    link_label: string;
    featured: boolean;
};

export type Priority = {
    id: number;
    icon: string;
    title: string;
    description: string;
    points: string[];
};

export type SiteResource = {
    id: number;
    category: string;
    title: string;
    description: string;
    status: string;
    highlight: boolean;
    file: { name: string; size: number | null; type: string | null } | null;
    url: string | null;
    downloads: number;
};

export type NewsItem = {
    id: number;
    category: string;
    title: string;
    summary: string;
    link: string;
    link_label: string;
    icon: string;
    tone: string;
    image: string | null;
    illustrative: boolean;
    published_on: string;
};

export type HomeProps = {
    settings: SiteSettings;
    stats: Stat[];
    services: Service[];
    priorities: Priority[];
    resources: SiteResource[];
    news: NewsItem[];
    inquiryTypes: string[];
};
