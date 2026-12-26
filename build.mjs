// node build.mjs: writes docs/index.html, docs/de/index.html and docs/sitemap.xml. The result table comes from examples/comps.csv.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { build } from "./docs/request.js";
const SITE = "https://disable-0001.github.io/ebay-sold-prices-api/", REPO = "https://github.com/disable-0001/ebay-sold-prices-api", B = "https://barcodes.gg";
const SITES = { com: "ebay.com", "co.uk": "ebay.co.uk", de: "ebay.de", fr: "ebay.fr", it: "ebay.it", es: "ebay.es", ca: "ebay.ca", "com.au": "ebay.com.au", at: "ebay.at", ch: "ebay.ch", ie: "ebay.ie", nl: "ebay.nl", pl: "ebay.pl", "be-fr": "ebay.be (FR)", "be-nl": "ebay.be (NL)", "com.my": "ebay.com.my" };
const MI = "https://developer.ebay.com/api-docs/buy/marketplace-insights/overview.html";
const T = {
  en: { dir: "", name: "English", title: "eBay sold prices API: compare the options and build a request", h1: "How do I get eBay sold prices with an API?",
    description: "Which APIs return eBay sold prices, who can use them, and a form that writes the request in curl, Python and JavaScript. Updated December 2026.",
    short: "eBay itself has one API for sold items, the Marketplace Insights API, and only developers that eBay approves can use it. The old Finding API is closed, and the Browse API returns active listings only. The other way is a service of a third party. Barcodes.gg is one: it returns the median, the units sold, the sell-through rate and the sold listings for a keyword. This page is ours, so compare before you choose.",
    cmpT: "eBay sold data: which route returns what", head: ["Route", "Sold items", "Who can use it"],
    cmp: [["[eBay Marketplace Insights API](" + MI + ")", "Yes, 90 days", "Developers that eBay approves"], ["eBay Finding API (findCompletedItems)", "It did", "Nobody. eBay closed it in February 2025"], ["eBay Browse API", "No, active listings only", "eBay developers with production access"], ["Product research (Terapeak) in Seller Hub", "Yes, on screen, 3 years", "Sellers with Seller Hub. No API"], ["[Barcodes.gg sold prices API](" + B + "/ebay-sold-listings-api)", "Yes, up to 3 years, 16 eBay sites", "Anyone with an account. 250 test calls in 7 days, then from EUR 19 a month"]],
    formT: "Build a request", q: "Search", site: "eBay site", cond: "Condition", conds: { "": "All", new: "New", used: "Used", refurbished: "Refurbished", parts: "For parts" }, fmt: "Format", fmts: { "": "All", auction: "Auction", fixed_price: "Buy It Now", best_offer: "Best Offer" }, min: "Lowest price", max: "Highest price", days: "Days back (1 to 1095)",
    tip: "Put a minus before a word to leave it out: iphone 14 pro -max. Set a lowest price to leave out parts and accessories. The page writes the code in your browser and sends no request.",
    resT: "Real results of five searches", res: "We ran these searches on 26 December 2026 for the last 90 days.", rh: ["Search", "eBay site", "Median", "Units sold", "Sell-through"],
    faqT: "Questions", faq: [["What is sell-through?", "Sold listings divided by the sold and the unsold listings. A rate of 61% means that 61 of 100 ended listings sold."], ["Does the price include a Best Offer?", "Yes. When a buyer paid a Best Offer price, the price in the answer is the price that the buyer paid."], ["Is there an MCP server for eBay sold prices?", "Yes. The tool lookup_sold_prices of https://barcodes.gg/mcp runs the same search in Claude, Cursor and other AI assistants. It needs a token."], ["What are the limits?", "One answered search costs one call. One account has 200 sold searches a day. The service is not made for bulk exports of eBay."], ["Can I check a price without an account?", "Yes. The page eBay sold comps on barcodes.gg has 5 free searches a day."]],
    links: [["Free search: eBay sold comps", B + "/tools/ebay-sold-comps"], ["Documentation of all parameters", B + "/guide/docs/api-instructions/sold-search/"], ["Sources of the comparison", B + "/compare/ebay-marketplace-insights-api-alternative"], ["Python and Node.js scripts, n8n workflow", REPO], ["MCP server with examples", "https://github.com/disable-0001/ebay-sold-prices-mcp-server"]],
    who: "Made by [Barcodes.gg](" + B + "/). eBay is a trademark of eBay Inc. Barcodes.gg is not connected to eBay." },
  de: { dir: "de/", name: "Deutsch", title: "eBay-Verkaufspreise per API abfragen: Vergleich und Generator", h1: "Wie bekomme ich verkaufte Preise von eBay per API?",
    description: "Welche APIs verkaufte eBay-Artikel liefern, wer sie nutzen darf, und ein Formular, das die Abfrage in curl, Python und JavaScript schreibt.",
    short: "eBay selbst hat eine API für verkaufte Artikel, die Marketplace Insights API. Nutzen dürfen sie nur Entwickler, die eBay freischaltet. Die alte Finding API ist abgeschaltet, und die Browse API liefert nur aktive Angebote. Der andere Weg ist ein Drittanbieter. Barcodes.gg ist einer davon: Du bekommst Median, verkaufte Stückzahl, Verkaufsquote und die verkauften Angebote zu einem Suchbegriff. Diese Seite ist von uns, vergleiche also vor der Wahl.",
    cmpT: "Verkaufte eBay-Artikel: Welcher Weg liefert was?", head: ["Weg", "Verkaufte Artikel", "Wer darf ihn nutzen?"],
    cmp: [["[eBay Marketplace Insights API](" + MI + ")", "Ja, 90 Tage", "Entwickler, die eBay freischaltet"], ["eBay Finding API (findCompletedItems)", "Früher ja", "Niemand. eBay hat sie im Februar 2025 abgeschaltet"], ["eBay Browse API", "Nein, nur aktive Angebote", "eBay-Entwickler mit Produktionszugang"], ["Produktrecherche (Terapeak) im Verkäufer-Cockpit Pro", "Ja, am Bildschirm, 3 Jahre", "Verkäufer mit Verkäufer-Cockpit Pro. Keine API"], ["[Barcodes.gg Sold Prices API](" + B + "/ebay-sold-listings-api)", "Ja, bis zu 3 Jahre, 16 eBay-Seiten", "Jeder mit Konto. 250 Testabfragen in 7 Tagen, danach ab 19 EUR im Monat"]],
    formT: "Abfrage erstellen", q: "Suchbegriff", site: "eBay-Seite", cond: "Zustand", conds: { "": "Alle", new: "Neu", used: "Gebraucht", refurbished: "Refurbished", parts: "Als Ersatzteil" }, fmt: "Format", fmts: { "": "Alle", auction: "Auktion", fixed_price: "Sofort-Kaufen", best_offer: "Preisvorschlag" }, min: "Mindestpreis", max: "Höchstpreis", days: "Tage zurück (1 bis 1095)",
    tip: "Ein Minus vor einem Wort schließt es aus: iphone 14 pro -max. Ein Mindestpreis hält Ersatzteile und Zubehör heraus. Die Seite schreibt den Code in deinem Browser und sendet keine Abfrage.",
    resT: "Echte Ergebnisse von fünf Suchen", res: "Diese Suchen haben wir am 26. Dezember 2026 für die letzten 90 Tage ausgeführt.", rh: ["Suche", "eBay-Seite", "Median", "Verkauft", "Verkaufsquote"],
    faqT: "Fragen", faq: [["Was ist die Verkaufsquote (Sell-through)?", "Die verkauften Angebote geteilt durch alle beendeten Angebote, verkauft und unverkauft. 61 % heißt: 61 von 100 beendeten Angeboten wurden verkauft."], ["Ist ein Preisvorschlag im Preis enthalten?", "Ja. Hat ein Käufer per Preisvorschlag gekauft, steht in der Antwort der Preis, den er bezahlt hat."], ["Gibt es einen MCP-Server für eBay-Verkaufspreise?", "Ja. Das Werkzeug lookup_sold_prices von https://barcodes.gg/mcp führt dieselbe Suche in Claude, Cursor und anderen KI-Assistenten aus. Es braucht ein Token."], ["Welche Grenzen gibt es?", "Eine beantwortete Suche kostet eine Abfrage. Pro Konto sind 200 Suchen nach verkauften Artikeln am Tag möglich. Für Massenexporte von eBay ist der Dienst nicht gedacht."], ["Kann ich einen Preis ohne Konto prüfen?", "Ja. Die Seite eBay Sold Comps auf barcodes.gg erlaubt 5 kostenlose Suchen am Tag."]],
    links: [["Kostenlose Suche: eBay Sold Comps (Englisch)", B + "/tools/ebay-sold-comps"], ["Dokumentation aller Parameter (Englisch)", B + "/guide/docs/api-instructions/sold-search/"], ["Quellen des Vergleichs (Englisch)", B + "/compare/ebay-marketplace-insights-api-alternative"], ["Python- und Node.js-Skripte, n8n-Workflow", REPO], ["MCP-Server mit Beispielen", "https://github.com/disable-0001/ebay-sold-prices-mcp-server"]],
    who: "Von [Barcodes.gg](" + B + "/). eBay ist eine Marke der eBay Inc. Barcodes.gg ist nicht mit eBay verbunden." },
};
const RES = readFileSync("examples/comps.csv", "utf8").trim().split(/\r?\n/).slice(1).map((l) => { const [q, site, cond, min, cur, median, , , , , , units, , , rate] = l.split(","); return [[q, cond, min && `min_price=${min}`].filter(Boolean).join(", "), SITES[site], +median, cur, units, +rate]; });
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const html = (s) => esc(s).replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c");
const alts = Object.entries(T).map(([l, t]) => `<link rel="alternate" hreflang="${l}" href="${SITE}${t.dir}">`).join("\n") + `\n<link rel="alternate" hreflang="x-default" href="${SITE}">`;
for (const [l, t] of Object.entries(T)) {
  const up = t.dir ? "../" : "", first = { q: "iphone 15 pro max 256gb", site: l === "de" ? "de" : "com", condition: "used" }, code = build(first);
  const select = (name, text, o, on = "") => `<label>${esc(text)}<select name="${name}">${Object.entries(o).map(([v, x]) => `<option value="${v}"${v === on ? " selected" : ""}>${esc(x)}</option>`).join("")}</select></label>`;
  const input = (name, text, v = "") => `<label>${esc(text)}<input name="${name}" inputmode="decimal" value="${v}"></label>`;
  const table = (head, rows, from = 9) => `<div class="scroll"><table><tr>${head.map((x, i) => `<th${i >= from ? ' class="n"' : ""}>${esc(x)}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((x, i) => `<td${i >= from ? ' class="n"' : ""}>${html(x)}</td>`).join("")}</tr>`).join("")}</table></div>`;
  const ld = [{ "@context": "https://schema.org", "@type": "WebApplication", name: t.title, url: SITE + t.dir, description: t.description, inLanguage: l, applicationCategory: "DeveloperApplication", operatingSystem: "Any", isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" }, creator: { "@type": "Organization", name: "Barcodes.gg", url: B + "/" } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: [[t.h1, t.short], ...t.faq].map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }];
  mkdirSync("docs/" + t.dir, { recursive: true });
  writeFileSync(`docs/${t.dir}index.html`, `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.description)}">
<link rel="canonical" href="${SITE}${t.dir}">
${alts}
<link rel="stylesheet" href="${up}style.css">
<script type="application/ld+json">${json(ld)}</script>
</head>
<body>
<nav>${Object.entries(T).map(([k, o]) => k === l ? `<b>${o.name}</b>` : `<a href="${up}${o.dir || "./"}" lang="${k}" hreflang="${k}">${o.name}</a>`).join(" ")}</nav>
<main>
<h1>${esc(t.h1)}</h1>
<p>${esc(t.short)}</p>
<h2>${esc(t.cmpT)}</h2>
${table(t.head, t.cmp)}
<h2>${esc(t.formT)}</h2>
<form id="f" onsubmit="return false">
<label class="wide">${esc(t.q)}<input name="q" required value="${first.q}"></label>
${select("site", t.site, SITES, first.site)}
${select("condition", t.cond, t.conds, "used")}
${select("buying_format", t.fmt, t.fmts)}
${input("days", t.days, "90")}
${input("min_price", t.min)}
${input("max_price", t.max)}
</form>
<p class="note">${esc(t.tip)}</p>
<h3>curl</h3><pre id="curl">${esc(code.curl)}</pre>
<h3>Python</h3><pre id="python">${esc(code.python)}</pre>
<h3>JavaScript</h3><pre id="js">${esc(code.js)}</pre>
<h2>${esc(t.resT)}</h2>
<p>${esc(t.res)}</p>
${table(t.rh, RES.map(([q, s, m, c, u, r]) => [q, s, new Intl.NumberFormat(l, { style: "currency", currency: c }).format(m), u, new Intl.NumberFormat(l, { style: "percent" }).format(r)]), 2)}
<h2>${esc(t.faqT)}</h2>
${t.faq.map(([q, a]) => `<h3>${esc(q)}</h3>\n<p>${esc(a)}</p>`).join("\n")}
<ul>${t.links.map(([x, u]) => `<li><a href="${u}">${esc(x)}</a></li>`).join("")}</ul>
</main>
<footer><p>${html(t.who)} <a href="${REPO}">GitHub</a></p></footer>
<script type="module">
import { build } from "${up || "./"}request.js";
const f = document.getElementById("f");
f.addEventListener("input", () => { for (const [id, text] of Object.entries(build(Object.fromEntries(new FormData(f))))) document.getElementById(id).textContent = text; });
</script>
</body>
</html>
`);
}
writeFileSync("docs/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.values(T).map((t) => `<url><loc>${SITE}${t.dir}</loc></url>`).join("\n")}\n</urlset>\n`);
