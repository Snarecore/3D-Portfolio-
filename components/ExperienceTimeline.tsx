'use client';

import { useSyncExternalStore } from 'react';
import { Building2, ChevronDown, MapPin } from 'lucide-react';
import { work } from '../content';
import { dhakaMonth, tenure } from './tenure';
import styles from './experience.module.css';

type Role = (typeof work)[number]['roles'][number];

const monthLabel = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
});

function subscribeToMonth(onChange: () => void) {
    // Dhaka midnight falls on a UTC hour boundary. Realign after sleep or tab suspension.
    const hour = 60 * 60 * 1000;
    let timer: number;
    function refresh() {
        window.clearTimeout(timer);
        timer = window.setTimeout(refresh, hour - (Date.now() % hour));
        onChange();
    }
    refresh();
    window.addEventListener('pageshow', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
        window.clearTimeout(timer);
        window.removeEventListener('pageshow', refresh);
        document.removeEventListener('visibilitychange', refresh);
    };
}

function OngoingTenure({ start }: { start: string }) {
    const month = useSyncExternalStore(subscribeToMonth, dhakaMonth, () => '');
    const duration = month && tenure(start, month);
    return duration ? <span>{duration}</span> : null;
}

function RoleDates({ start, end }: Role) {
    return (
        <span className={styles.dates}>
            <span>
                <time dateTime={start}>{monthLabel.format(new Date(start))}</time>
                {' – '}
                {end ? <time dateTime={end}>{monthLabel.format(new Date(end))}</time> : 'Present'}
            </span>
            {end ? <span>{tenure(start, end)}</span> : <OngoingTenure start={start} />}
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
