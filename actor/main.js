import { Actor, log } from 'apify';
import { soldPrices } from './ebay-sold.mjs';
import { periods } from './periods.mjs';

await Actor.init();
const { apiToken, searches = [], barcodes = [], site = 'com', condition = '', days = 90, minPrice, maxPrice,
    buyingFormat = '', output = 'summary', period = 'quarter', historyMonths = 36, listingsPerSearch = 50 } = (await Actor.getInput()) ?? {};

if (!apiToken) {
    // Apify test runs have no token. Say so instead of a failed run.
    await Actor.pushData({ notice: 'Set apiToken. Get a token at https://barcodes.gg/pricing (test: 250 calls in 7 days, no payment method).' });
    await Actor.exit('No API token.');
}

const options = { site, condition, days, min_price: minPrice, max_price: maxPrice, buying_format: buyingFormat,
    count: output === 'listings' ? Number(listingsPerSearch) : 10 };
for (const key of Object.keys(options)) if (options[key] === undefined || options[key] === null || options[key] === '') delete options[key];

const jobs = [...searches.map((q) => ({ q })), ...barcodes.map((barcode) => ({ barcode }))]
    .filter((job) => String(Object.values(job)[0]).trim());
// Output 'history': one search for each full calendar period, and the current one.
const parts = output === 'history' ? periods(period, Math.round(historyMonths * 30.44)) : [null];
if (output === 'history') delete options.days;
let done = 0;
for (const job of jobs) {
    const search = Object.values(job)[0];
    try {
        for (const part of parts) {
            const dates = part && { sold_after: part.from, sold_before: part.to };
            const { query, summary: s, results } = await soldPrices({ ...job, ...options, ...dates }, apiToken);
            const base = { search, site, ...(part && { period: part.name, finished: part.finished }), from: query.sold_after, to: query.sold_before, currency: s.currency };
            await Actor.pushData(output === 'listings'
                ? results.map((r) => ({ ...base, soldAt: r.sold_at, title: r.title, price: r.price, shipping: r.shipping, total: r.total,
                    unitsSold: r.units_sold, format: r.format, bids: r.bids, url: r.url, image: r.image }))
                : { ...base, median: s.median, average: s.average, min: s.min, max: s.max, averageShipping: s.average_shipping,
                    salesUsed: s.sales_used, unitsSold: s.units_sold, listingsSold: s.listings_sold, listingsUnsold: s.listings_unsold,
                    sellThrough: s.sell_through, sellers: s.sellers });
        }
        done += 1;
    } catch (error) {
        if (/^HTTP 40[13]/.test(error.message)) await Actor.fail(`The API refused the token. ${error.message}`);
        log.warning(`${search}: ${error.message}`);
        // The daily limit of the account: the next searches fail too.
        if (/^HTTP 429/.test(error.message)) break;
    }
}
await Actor.exit(`${done} of ${jobs.length} searches have an answer.`);
