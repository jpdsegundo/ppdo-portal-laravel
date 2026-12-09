import { useForm } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { SiteSettings } from '@/types/site';
import { Icon } from './icon';
import { SplitHeading } from './split-heading';
import { telHref } from './utils';

type Fields = {
    type: string;
    name: string;
    email: string;
    organization: string;
    message: string;
    consent: boolean;
    website: string;
};
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Contact({
    settings: s,
    inquiryTypes,
}: {
    settings: SiteSettings;
    inquiryTypes: string[];
}) {
    const form = useForm<Fields>({
        type: '',
        name: '',
        email: '',
        organization: '',
        message: '',
        consent: false,
        website: '',
    });
    const [clientErrors, setClientErrors] = useState<
        Partial<Record<keyof Fields | 'form', string>>
    >({});
    const [sent, setSent] = useState<{
        ref: string;
        name: string;
        email: string;
    } | null>(null);
    const formRef = useRef<HTMLFormElement>(null);
    const doneHeading = useRef<HTMLHeadingElement>(null);

    // Move focus to the confirmation once it is on screen.
    useEffect(() => {
        if (sent) doneHeading.current?.focus();
    }, [sent]);

    const errors: Partial<Record<string, string>> = {
        ...form.errors,
        ...clientErrors,
    };
    const err = (k: keyof Fields) => errors[k];

    const focusFirst = (keys: string[]) => {
        const first = keys[0];
        if (first)
            formRef.current
                ?.querySelector<HTMLElement>(`[name="${first}"]`)
                ?.focus();
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const d = form.data;
        const ce: typeof clientErrors = {};
        if (!d.name.trim()) ce.name = 'Enter your name.';
        if (!EMAIL.test(d.email.trim()))
            ce.email = 'Enter an email address like name@example.com.';
        if (!d.type) ce.type = 'Choose a topic.';
        if (!d.message.trim())
            ce.message = 'Write a short message so we know how to help.';
        if (!d.consent)
            ce.consent = 'Please agree so we can process your request.';
        setClientErrors(ce);
        if (Object.keys(ce).length) {
            focusFirst(Object.keys(ce));
            return;
        }
        form.post('/inquiries', {
            preserveScroll: true,
            onSuccess: (page) => {
                const ref = (page.flash as { inquiryRef?: string } | undefined)
                    ?.inquiryRef;
                if (!ref) return;
                setSent({
                    ref,
                    name: d.name.trim().split(' ')[0],
                    email: d.email.trim(),
                });
                form.reset();
            },
            onError: (e) => focusFirst(Object.keys(e)),
        });
    };

    const set = <K extends keyof Fields>(k: K, v: Fields[K]) => {
        form.setData(k, v as never);
        if (clientErrors[k])
            setClientErrors({ ...clientErrors, [k]: undefined });
        form.clearErrors(k);
    };

    const ways: {
        icon: string;
        label: string;
        items: { text: string; href?: string }[];
    }[] = [
        { icon: 'pin', label: 'Visit', items: [{ text: s.office_address }] },
        {
            icon: 'phone',
            label: 'Phone',
            items: s.contact_phone
                ? [{ text: s.contact_phone, href: telHref(s.contact_phone) }]
                : [],
        },
        {
            icon: 'mail',
            label: 'Email',
            items: [s.contact_email, s.contact_email_alt]
                .filter(Boolean)
                .map((e) => ({ text: e, href: `mailto:${e}` })),
        },
        {
            icon: 'clock',
            label: 'Office hours',
            items: [{ text: s.office_hours }],
        },
    ].filter((w) => w.items.length && w.items[0].text);

    const status =
        errors.form ??
        (form.processing
            ? 'Sending…'
            : 'You’ll get a reference number as soon as you send.');

    return (
        <section
            className="contact light"
            id="contact"
            aria-labelledby="ct-title"
        >
            <div className="wrap grid">
                <div className="rv">
                    <span className="kicker">Contact us</span>
                    <SplitHeading
                        id="ct-title"
                        text="Better planning starts with a conversation."
                    />
                    <p className="lede" style={{ marginTop: '18px' }}>
                        Data requests, technical assistance, consultations or
                        partnerships: send us a note and the right person will
                        get back to you.
                    </p>
                    <div className="ways">
                        {ways.map((w) => (
                            <div key={w.label} className="way glass">
                                <Icon name={w.icon} stroke={2} />
                                <div>
                                    <b>{w.label}</b>
                                    {w.items.map((i) =>
                                        i.href ? (
                                            <a key={i.text} href={i.href}>
                                                {i.text}
                                            </a>
                                        ) : (
                                            <span key={i.text}>{i.text}</span>
                                        ),
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <form
                    ref={formRef}
                    className={'glass rv' + (sent ? ' sent' : '')}
                    noValidate
                    onSubmit={submit}
                >
                    <div
                        className="fields"
                        style={{ display: 'grid', gap: '18px' }}
                    >
                        <div className="f2">
                            <label
                                htmlFor="cName"
                                className={err('name') ? 'invalid' : undefined}
                            >
                                Full name
                                <input
                                    id="cName"
                                    name="name"
                                    autoComplete="name"
                                    maxLength={120}
                                    required
                                    aria-invalid={!!err('name')}
                                    value={form.data.name}
                                    onChange={(e) =>
                                        set('name', e.target.value)
                                    }
                                />
                                <span className="err">{err('name')}</span>
                            </label>
                            <label
                                htmlFor="cEmail"
                                className={err('email') ? 'invalid' : undefined}
                            >
                                Email
                                <input
                                    id="cEmail"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    maxLength={254}
                                    required
                                    aria-invalid={!!err('email')}
                                    value={form.data.email}
                                    onChange={(e) =>
                                        set('email', e.target.value)
                                    }
                                />
                                <span className="err">{err('email')}</span>
                            </label>
                        </div>
                        <div className="f2">
                            <label
                                htmlFor="cOrg"
                                className={
                                    err('organization') ? 'invalid' : undefined
                                }
                            >
                                Office or organisation{' '}
                                <span className="opt">(optional)</span>
                                <input
                                    id="cOrg"
                                    name="organization"
                                    autoComplete="organization"
                                    maxLength={160}
                                    value={form.data.organization}
                                    onChange={(e) =>
                                        set('organization', e.target.value)
                                    }
                                />
                                <span className="err">
                                    {err('organization')}
                                </span>
                            </label>
                            <label
                                htmlFor="cTopic"
                                className={err('type') ? 'invalid' : undefined}
                            >
                                What is this about?
                                <select
                                    id="cTopic"
                                    name="type"
                                    required
                                    aria-invalid={!!err('type')}
                                    value={form.data.type}
                                    onChange={(e) =>
                                        set('type', e.target.value)
                                    }
                                >
                                    <option value="">Choose a topic</option>
                                    {inquiryTypes.map((t) => (
                                        <option key={t}>{t}</option>
                                    ))}
                                </select>
                                <span className="err">{err('type')}</span>
                            </label>
                        </div>
                        <label
                            htmlFor="cMsg"
                            className={err('message') ? 'invalid' : undefined}
                        >
                            Message
                            <textarea
                                id="cMsg"
                                name="message"
                                maxLength={4000}
                                required
                                aria-invalid={!!err('message')}
                                placeholder="Tell us what you need and for which municipality or barangay."
                                value={form.data.message}
                                onChange={(e) => set('message', e.target.value)}
                            />
                            <span className="err">{err('message')}</span>
                        </label>
                        <div className="hp" aria-hidden="true">
                            <label htmlFor="cWeb">
                                Website
                                <input
                                    id="cWeb"
                                    name="website"
                                    tabIndex={-1}
                                    autoComplete="off"
                                    value={form.data.website}
                                    onChange={(e) =>
                                        set('website', e.target.value)
                                    }
                                />
                            </label>
                        </div>
                        <label
                            className={
                                'consent' + (err('consent') ? ' invalid' : '')
                            }
                            htmlFor="cConsent"
                        >
                            <input
                                type="checkbox"
                                id="cConsent"
                                name="consent"
                                checked={form.data.consent}
                                onChange={(e) =>
                                    set('consent', e.target.checked)
                                }
                            />
                            <span>
                                {s.privacy_notice
                                    ? `I have read and agree to this privacy notice: ${s.privacy_notice}`
                                    : 'I agree that PPDO may use my details to reply to this request, in line with the Data Privacy Act of 2012.'}
                            </span>
                            <span className="err">{err('consent')}</span>
                        </label>
                        <div className="form-foot">
                            <small className="form-status" role="status">
                                {status}
                            </small>
                            <button
                                className="btn btn-primary"
                                type="submit"
                                disabled={form.processing}
                            >
                                Send message
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                    strokeLinecap="round"
                                >
                                    <path d="m4 12 16-8-6 16-2-7-8-1Z" />
                                </svg>
                            </button>
                        </div>
                    </div>
                    <div className="done" role="status">
                        <span className="ok">
                            <Icon name="check" stroke={2.4} />
                        </span>
                        <h3 tabIndex={-1} ref={doneHeading}>
                            Message sent
                        </h3>
                        <p style={{ color: 'var(--mist)', maxWidth: '42ch' }}>
                            Thanks, {sent?.name}. Your reference number is
                        </p>
                        <span className="ref">{sent?.ref}</span>
                        <p style={{ color: 'var(--mist)', maxWidth: '42ch' }}>
                            Keep it for follow-ups. PPDO staff will reply to{' '}
                            <b>{sent?.email}</b>.
                        </p>
                        <button
                            className="btn btn-ghost"
                            type="button"
                            onClick={() => {
                                setSent(null);
                                requestAnimationFrame(() =>
                                    document.getElementById('cName')?.focus(),
                                );
                            }}
                        >
                            Write another message
                        </button>
                    </div>
                </form>
            </div>
        </section>
    );
}
