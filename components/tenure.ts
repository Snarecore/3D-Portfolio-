const dhaka = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
});

export function dhakaMonth(now = new Date()) {
    return dhaka.format(now);
}

function monthIndex(date: string) {
    const [year, month] = date.split('-').map(Number);
    return year * 12 + month - 1;
}

export function tenure(start: string, end: string) {
    // Count both the first and the last calendar month of employment.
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
