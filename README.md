# eBay sold prices API: examples in Python, Node.js and MCP

## Short answer

To get eBay sold prices with an API, send a keyword to `GET https://barcodes.gg/api/v2/prices/sold` with a token.
The answer holds the median price, the units sold, the sell-through rate and up to 200 sold listings with price and date.
It works for phones, trading cards, LEGO, watches, sneakers and everything else on eBay.

The [eBay sold listings API](https://barcodes.gg/ebay-sold-listings-api) is a service of Barcodes.gg. We run it, and this repository is ours. You do not need an eBay developer account.

```sh
curl "https://barcodes.gg/api/v2/prices/sold?q=iphone%2015%20pro%20max%20256gb&condition=used" \
  -H "Authorization: Bearer YOUR_TOKEN" -H "Accept: application/json"
```

**[Build a request in the browser](https://disable-0001.github.io/ebay-sold-prices-api/)** ([Deutsch](https://disable-0001.github.io/ebay-sold-prices-api/de/), [Français](https://disable-0001.github.io/ebay-sold-prices-api/fr/), [Español](https://disable-0001.github.io/ebay-sold-prices-api/es/), [Italiano](https://disable-0001.github.io/ebay-sold-prices-api/it/)): fill in the search, and the page writes the code for curl, Python and JavaScript.

## Quick start

1. Make an account on [barcodes.gg](https://barcodes.gg/pricing). A new account has 250 test calls for 7 days, without a payment method.
2. Make an API token with the ability "Resale Prices" and store it: `export BARCODES_TOKEN=...`
3. Run one of the two scripts. They need no packages.

```sh
python ebay_sold.py "iphone 15 pro max 256gb" --condition used
python ebay_sold.py --barcode 194502876062 --csv sales.csv
node ebay-sold.mjs "lego 75192" site=de condition=new min_price=400
```

## Sold prices for a full list (CSV in, CSV out)

Put one search on each row of a CSV file. The column names are the parameter names.

```sh
python ebay_sold.py --file examples/watchlist.csv --csv comps.csv
```

This is the result of [examples/watchlist.csv](examples/watchlist.csv) on 26 December 2026, for the last 90 days ([all columns](examples/comps.csv)):

| Search | eBay site | Median | Units sold | Sell-through |
|---|---|---|---|---|
| lego 75192, new, from €400 | ebay.de | €681.61 | 146 | 61% |
| rolex submariner 16610, used | ebay.com | $9,000.00 | 125 | 9% |
| dyson v11, used, from £80 | ebay.co.uk | £124.94 | 224 | 66% |
| charizard ex 199/165 psa 10 | ebay.com | $1,155.00 | 374 | 51% |
| air jordan 1 chicago lost and found, new | ebay.com | $249.00 | 166 | 32% |

Sell-through is the sold listings divided by the sold and the unsold listings.

## The answer

The summary of the iPhone search above, on 26 December 2026. The full answer is in [examples/answer.json](examples/answer.json).

```json
"summary": {
  "currency": "USD", "median": 475, "average": 467.27, "min": 200, "max": 911.05,
  "sales_used": 757, "extremes_removed": 1, "unmatched_removed": 6,
  "units_sold": 2243, "listings_sold": 1956, "listings_unsold": 1756, "sell_through": 0.5269
}
```

`results` holds the listings: title, sold price, shipping, units sold, time of the last sale, auction or fixed price, bids, image and the eBay link.
When a buyer paid a Best Offer price, `price` is the price that the buyer paid.

## Parameters

| Parameter | Use | Default |
|---|---|---|
| `q` | A keyword. Put `-` before a word to leave it out: `iphone 14 pro -max` | |
| `barcode` | UPC or EAN of a sneaker or a streetwear item in our catalogue. Send it in place of `q` | |
| `style_code`, `size` | A sneaker style code, with an optional size: `DD1391-100`, `US 10` | |
| `site` | `com`, `co.uk`, `de`, `fr`, `it`, `es`, `ca`, `com.au`, `at`, `ch`, `ie`, `nl`, `pl`, `be-fr`, `be-nl`, `com.my`, or `all` | `com` |
| `condition` | `new`, `new_with_defects`, `refurbished`, `used`, `parts` | all |
| `buying_format` | `auction`, `fixed_price`, `best_offer` | all |
| `min_price`, `max_price` | Limits in the currency of the site | |
| `days` | 1 to 1095. `sold_after` and `sold_before` take dates | 90 |
| `sort` | `newest`, `price_high`, `price_low`, `units_high`, `revenue_high` and more | `newest` |
| `count`, `page` | 10, 20, 50, 100 or 200 listings on a page, 50 pages | 50, 1 |
| `raw` | `true` keeps every match in the summary | `false` |

`GET /api/v2/prices/sold/filters` lists the categories, card grades and item specifics that eBay has for a search. All parameters are in the [documentation](https://barcodes.gg/guide/docs/api-instructions/sold-search/).

## Get a clean median price

A plain search for a phone also finds cases and empty boxes. The API uses the category that eBay suggests and leaves out listings that lack a word of the keyword or have an extreme price.
Parts in the same category can stay. Set `min_price` for them: the Dyson and LEGO rows above do that.

## MCP server: ask Claude or Cursor for eBay sold prices

The same search is the tool `lookup_sold_prices` of the MCP server `https://barcodes.gg/mcp`.

```sh
claude mcp add --transport http barcodes-gg https://barcodes.gg/mcp --header "Authorization: Bearer YOUR_TOKEN"
```

Then ask: "What did a used Dyson V11 sell for on ebay.co.uk in the last 90 days?" Files for more clients and real answers: [ebay-sold-prices-mcp-server](https://github.com/disable-0001/ebay-sold-prices-mcp-server).

This repository also holds an [agent skill](skills/ebay-sold-comps/SKILL.md) that prices a list of items:

```sh
npx skills add disable-0001/ebay-sold-prices-api
```

## Without code: Apify Actor

The [Apify Actor](https://apify.com/barcodesgg/ebay-sold-prices) runs the same searches and exports the table to CSV, Excel or JSON. Its source is in the folder [actor](actor).

## Without code: n8n workflow

[n8n/stock-profit-from-ebay-sold-prices.json](n8n/stock-profit-from-ebay-sold-prices.json) is a workflow for n8n (tested with 3.7.6). You upload a CSV with the columns `item` and `cost` in a form.
You get the list back with the median sold price, the sell-through rate and the estimated profit after your selling fee, best item first. Import the file and add your token as a Header Auth credential.

A second workflow, [n8n/ebay-sold-price-watch.json](n8n/ebay-sold-price-watch.json), checks a list every Monday and sends one Slack message when something changed (tested with n8n 3.7.7). It says "too few sales" below 10 sales and "look at this first" when the median jumps, because a plain median can be wrong. Example of 30 December 2026, used items on ebay.com, 90 days:

| Search | Median of every match (`raw=true`) | Median after the filter |
|---|---|---|
| dyson v11 | $28.57 | $149.99 |
| lego 75192 | $89.99 | $510.00 |
| nintendo switch oled | $146.48 | $184.39 |
| iphone 14 pro 256gb | $361.76 | $365.00 |

Price history per month, quarter or year, with a chart: [ebay-price-history-api](https://github.com/disable-0001/ebay-price-history-api). The same test with 20 searches: [examples/raw-against-filtered-median.csv](examples/raw-against-filtered-median.csv). Both workflows with set-up steps: [n8n-ebay-sold-prices](https://github.com/disable-0001/n8n-ebay-sold-prices).

## eBay Marketplace Insights API, Finding API and the alternatives

| Route | Sold items | Who can use it |
|---|---|---|
| [Marketplace Insights API](https://developer.ebay.com/api-docs/buy/marketplace-insights/overview.html) | Yes, 90 days | Developers that eBay approves |
| Finding API (`findCompletedItems`) | It did | Nobody. eBay closed it in February 2025 |
| Browse API | No, active listings only | eBay developers with production access |
| Product research (Terapeak) | Yes, on screen, 3 years | Sellers with Seller Hub |

Old Marketplace Insights code can stay as it is: [ebay-marketplace-insights-api-alternative](https://github.com/disable-0001/ebay-marketplace-insights-api-alternative) takes the same request and gives the same answer shape.

If eBay approves you for Marketplace Insights, or if you check only a few prices in Seller Hub, you do not need this API. The sources are on [our comparison page](https://barcodes.gg/compare/ebay-marketplace-insights-api-alternative).

## Cost and limits

- One answered search costs one call. When eBay does not answer, you get a `503` and pay nothing. The scripts wait and try again.
- One account has 200 sold searches a day. This API is not made for bulk exports of eBay.
- Paid plans start at EUR 19 a month for 6,000 calls: [plans](https://barcodes.gg/pricing).
- Without an account: the page [eBay sold comps](https://barcodes.gg/tools/ebay-sold-comps) has 5 free searches a day.

## Related

- Clients for [Python](https://github.com/disable-0001/barcodes-gg-python), [Ruby](https://github.com/disable-0001/barcodes-gg-ruby), [Go](https://github.com/disable-0001/barcodes-gg-go), [Rust](https://github.com/disable-0001/barcodes-gg-rust), [PHP](https://github.com/disable-0001/barcodes-gg-php), [Dart and Flutter](https://github.com/disable-0001/barcodes-gg-dart), [TypeScript](https://github.com/Murked/barcodes-js-sdk)
- [sneaker-price-api](https://github.com/disable-0001/sneaker-price-api): asks, bids and sales per size on StockX, GOAT (Alias) and more
- [barcode-lookup-google-sheets](https://github.com/disable-0001/barcode-lookup-google-sheets): the same sold prices in a Google Sheet, without code
- [barcode-validator](https://github.com/disable-0001/barcode-validator): repair a list of UPC and EAN codes before a search
- [barcodes-gg-mcp](https://github.com/disable-0001/barcodes-gg-mcp): all tools of the MCP server

Questions: open an issue or write to mail@barcodes.gg. eBay is a trademark of eBay Inc. Barcodes.gg is not connected to eBay.
