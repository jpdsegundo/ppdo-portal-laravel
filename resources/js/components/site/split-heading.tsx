import type { ReactNode } from 'react';

/**
 * Section heading whose words rise out of a mask when its section is revealed
 * (see "Motion layer" in site.css). Screen readers get the plain sentence.
 */
export function SplitHeading({
    id,
    text,
    as: Tag = 'h2',
}: {
    id?: string;
    text: string;
    as?: 'h2' | 'h3';
}): ReactNode {
    const words = text.split(/\s+/).filter(Boolean);
    return (
        <Tag id={id} aria-label={text}>
            {words.map((w, i) => (
                <span key={i}>
                    <span className="w" aria-hidden="true">
                        <span style={{ '--i': i } as React.CSSProperties}>
                            {w}
                        </span>
                    </span>
                    {i < words.length - 1 ? ' ' : null}
                </span>
            ))}
        </Tag>
    );
}
