'use client';

import { useEffect, useState } from 'react';
import { Building2, ChevronDown, MapPin } from 'lucide-react';
import { work } from '../content';
import styles from './experience.module.css';

type Role = (typeof work)[number]['roles'][number];

const monthLabel = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
});

function monthIndex(date: string) {
    const [year, month] = date.split('-').map(Number);
    return year * 12 + month - 1;
}

function tenure(start: string, end: string) {
    // Both the first and last calendar months count towards the role.
    const total = monthIndex(end) - monthIndex(start) + 1;
    const years = Math.floor(total / 12);
    const months = total % 12;
    return [
        years > 0 && `${years} yr${years === 1 ? '' : 's'}`,
        months > 0 && `${months} mo${months === 1 ? '' : 's'}`,
    ]
        .filter(Boolean)
        .join(' ');
}

function RoleDates({ start, end }: Role) {
    // The page is statically generated. Resolve the ongoing tenure when it is viewed.
    const [current, setCurrent] = useState('');
    useEffect(() => {
        if (!end) {
            const date = new Intl.DateTimeFormat('sv-SE', {
                timeZone: 'Asia/Dhaka',
                year: 'numeric',
                month: '2-digit',
            }).format(new Date());
            setCurrent(date);
        }
    }, [end]);

    return (
        <span className={styles.dates}>
            <span>
                <time dateTime={start}>{monthLabel.format(new Date(start))}</time>
                {' – '}
                {end ? <time dateTime={end}>{monthLabel.format(new Date(end))}</time> : 'Present'}
            </span>
            {(end || current) && <span>{tenure(start, end || current)}</span>}
        </span>
    );
}

export function ExperienceTimeline({ expanded = false }: { expanded?: boolean }) {
    return (
        <ol className={styles.timeline} aria-label="Employment history">
            {work.map(({ company, mark, city, type, mode, address, roles, highlights, tags }) => {
                const latest = roles[0];
                const multiple = roles.length > 1;
                return (
                    <li key={company} className={styles.entry}>
                        <details open={expanded}>
                            <summary>
                                <span
                                    className={styles.mark}
                                    data-company={mark}
                                    aria-hidden="true"
                                />
                                <span className={styles.employer}>{company}</span>
                                {!latest.end && <span className={styles.current}>Current</span>}
                                <span className={styles.meta}>
                                    <span>
                                        <MapPin size={14} aria-hidden /> {city}
                                    </span>
                                    <span>{type}</span>
                                    <span>{mode}</span>
                                    {multiple && latest.end && (
                                        <span>
                                            {tenure(roles[roles.length - 1].start, latest.end)}
                                        </span>
                                    )}
                                </span>
                                <span className={styles.roles} data-multiple={multiple}>
                                    {roles.map((role) => (
                                        <span className={styles.role} key={role.start}>
                                            <strong>{role.title}</strong>
                                            <RoleDates {...role} />
                                        </span>
                                    ))}
                                </span>
                                <span className={styles.toggle} aria-hidden="true">
                                    <ChevronDown size={19} />
                                </span>
                            </summary>
                            <div className={styles.info}>
                                {highlights && (
                                    <ul>
                                        {highlights.map((item) => (
                                            <li key={item}>{item}</li>
                                        ))}
                                    </ul>
                                )}
                                {tags && (
                                    <div className={styles.skills}>
                                        {tags.map((tag) => (
                                            <span key={tag}>{tag}</span>
                                        ))}
                                    </div>
                                )}
                                <div className={styles.address}>
                                    <Building2 size={15} aria-hidden /> {address}
                                </div>
                            </div>
                        </details>
                    </li>
                );
            })}
        </ol>
    );
}
