// Calendar periods of the last `days` days, oldest first. eBay keeps 3 years.
// A period that the date range holds only in part gives a wrong picture, so the first one stays out.
const STEP = { month: 1, quarter: 3, year: 12 };
const iso = (date) => date.toISOString().slice(0, 10);

export function periods(every, days, today = new Date()) {
    const now = iso(today);
    const oldest = iso(new Date(Date.parse(now) - Math.min(days, 1094) * 864e5));
    const step = STEP[every];
    let [year, month] = oldest.split('-').map(Number);
    month = Math.floor((month - 1) / step) * step; // 0 = January
    const rows = [];
    for (;; month += step) {
        const from = iso(new Date(Date.UTC(year, month, 1)));
        if (from > now) return rows;
        if (from < oldest) continue;
        const end = iso(new Date(Date.UTC(year, month + step, 0)));
        const [y, m] = from.split('-');
        rows.push({ name: { month: `${y}-${m}`, quarter: `${y} Q${Math.ceil(m / 3)}`, year: y }[every],
            from, to: end < now ? end : now, finished: end < now });
    }
}
