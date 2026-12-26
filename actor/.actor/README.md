# eBay sold prices: what items really sold for

Put in a list of keywords. This Actor returns what those items **sold for on eBay**: the median price, the units sold and the sell-through rate, or the sold listings with their price and date.
It works for phones, trading cards, LEGO, watches, sneakers and everything else on eBay, on 16 eBay sites and up to 3 years back.

The data comes from the [eBay sold listings API](https://barcodes.gg/ebay-sold-listings-api) of barcodes.gg. Reactive Systems SL runs barcodes.gg and maintains this Actor. You need a barcodes.gg token, but no eBay developer account.

## What can you do with it?

- **Price a stock list** from real sales in place of asking prices. One row per item, ready for Excel.
- **See how fast an item sells:** the sell-through rate is the sold listings divided by the sold and the unsold listings.
- **Get the sold listings** with title, price, shipping, units, date, auction or fixed price, and the eBay link.
- **Compare countries:** run the same list for ebay.com, ebay.co.uk and ebay.de.
- **Follow a price:** put the Actor on a schedule and keep each dataset.

## Input

| Field | Meaning |
|---|---|
| `apiToken` | A barcodes.gg token with the `prices` ability |
| `searches` | Keywords, one for each search. `-word` leaves a word out |
| `barcodes` | UPC or EAN of a shoe size (sneakers and streetwear in our catalogue) |
| `site` | eBay site, `com` by default. `all` searches every site in USD |
| `condition` | `new`, `used`, `refurbished`, `new_with_defects` or `parts` |
| `days` | 1 to 1095, 90 by default |
| `minPrice`, `maxPrice` | Limits in the currency of the site |
| `output` | `summary` (one row per search) or `listings` (one row per sold listing) |
| `listingsPerSearch` | 10 to 200, for the output `listings` |

```json
{
  "apiToken": "YOUR_TOKEN",
  "searches": ["iphone 15 pro max 256gb"],
  "site": "com",
  "condition": "used",
  "output": "summary"
}
```

## Output

Real searches of 26 December 2026, for the last 90 days:

| search | site | median | unitsSold | sellThrough |
|---|---|---|---|---|
| iphone 15 pro max 256gb, used | com | 475 USD | 2243 | 0.53 |
| rolex submariner 16610, used | com | 9000 USD | 125 | 0.09 |
| charizard ex 199/165 psa 10 | com | 1155 USD | 374 | 0.51 |
| lego 75192, new, from €400 | de | 681.61 EUR | 146 | 0.61 |

The median leaves out most wrong matches: it uses the category that eBay suggests and drops listings that lack a word of the keyword or have an extreme price. Parts in the same category can stay. Set `minPrice` for them.
When a buyer paid a Best Offer price, `price` is the price that the buyer paid.

## What does it cost?

The Actor has no price of its own. You pay the normal Apify platform usage, and each answered search uses one call of your barcodes.gg plan.
A new barcodes.gg account has 250 test calls for 7 days, without a payment method. Paid plans start at EUR 19 a month for 6,000 calls: [plans](https://barcodes.gg/pricing).
One account has 200 sold searches a day. For bulk exports of millions of listings, use another tool.

## Questions

**Is this an alternative to the eBay Marketplace Insights API?** Yes, when eBay does not approve you for it. That API has 90 days of sales and is only for approved developers. We compare the routes [on this page](https://barcodes.gg/compare/ebay-marketplace-insights-api-alternative).

**Does it work without a token?** No. For a few searches by hand, use the free page [eBay sold comps](https://barcodes.gg/tools/ebay-sold-comps). It has 5 searches a day and needs no account.

**Can an AI assistant use it?** Yes. Use the Apify MCP server with this Actor, or the [barcodes.gg MCP server](https://barcodes.gg/ebay-mcp-server) with the same token.

**Where is the source code?** On [GitHub](https://github.com/disable-0001/ebay-sold-prices-api), with examples in Python and Node.js.

Questions: mail@barcodes.gg. eBay is a trademark of eBay Inc. This Actor is not connected to eBay.
