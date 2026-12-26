// eBay sold prices in Node.js 18 or later, no packages.
// BARCODES_TOKEN=... node ebay-sold.mjs "lego 75192" site=de condition=new min_price=400
import { pathToFileURL } from 'node:url';

export async function soldPrices(params, token = process.env.BARCODES_TOKEN, tries = 4) {
  const url = 'https://barcodes.gg/api/v2/prices/sold?' + new URLSearchParams(params);
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } });
    if (res.ok) {
      const answer = await res.json();
      if (answer.error) throw new Error(answer.message ?? 'No result');
      return answer;
    }
    const wait = Number(res.headers.get('retry-after') ?? 5);
    // A long wait is the daily limit of the account. Do not sleep until midnight.
    if (![429, 503].includes(res.status) || wait > 120 || attempt === tries) {
      throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
    }
    await new Promise((done) => setTimeout(done, wait * 1000));
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [q, ...rest] = process.argv.slice(2);
  if (!q || !process.env.BARCODES_TOKEN) {
    console.error('Usage: BARCODES_TOKEN=... node ebay-sold.mjs "keyword" [site=de] [condition=new] [min_price=400]');
    process.exit(1);
  }
  const extra = Object.fromEntries(rest.map((pair) => pair.split(/=(.*)/s).slice(0, 2)));
  const { summary, results } = await soldPrices({ q, count: 10, ...extra });
  console.log(summary);
  console.table(results.map(({ sold_at, price, currency, units_sold, title }) =>
    ({ sold: sold_at.slice(0, 10), price, currency, units_sold, title: title.slice(0, 60) })));
}
