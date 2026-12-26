// node build.mjs: writes docs/index.html, one page for each other language and docs/sitemap.xml. The result table comes from examples/comps.csv.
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
  fr: { dir: "fr/", name: "Français", title: "API des prix vendus eBay : comparatif et générateur de requête", h1: "Comment obtenir les prix vendus d'eBay avec une API ?",
    description: "Quelles API renvoient les ventes terminées d'eBay, qui peut les utiliser, et un formulaire qui écrit la requête en curl, Python et JavaScript.",
    short: "eBay a une API pour les objets vendus, la Marketplace Insights API, mais seuls les développeurs approuvés par eBay peuvent l'utiliser. L'ancienne Finding API est fermée, et la Browse API ne renvoie que les annonces actives. L'autre voie est un service tiers. Barcodes.gg en est un : il renvoie la médiane, le nombre d'unités vendues, le taux de vente et les annonces vendues pour un mot-clé. Cette page est la nôtre : comparez avant de choisir.",
    cmpT: "Ventes eBay : que renvoie chaque solution ?", head: ["Solution", "Objets vendus", "Qui peut l'utiliser"],
    cmp: [["[eBay Marketplace Insights API](" + MI + ")", "Oui, 90 jours", "Les développeurs approuvés par eBay"], ["eBay Finding API (findCompletedItems)", "Autrefois oui", "Personne. eBay l'a fermée en février 2025"], ["eBay Browse API", "Non, seulement les annonces actives", "Les développeurs eBay avec un accès de production"], ["Recherche de produits (Terapeak) dans le Seller Hub", "Oui, à l'écran, 3 ans", "Les vendeurs avec le Seller Hub. Pas d'API"], ["[API des prix vendus de Barcodes.gg](" + B + "/ebay-sold-listings-api)", "Oui, jusqu'à 3 ans, 16 sites eBay", "Toute personne avec un compte. 250 appels de test en 7 jours, puis à partir de 19 EUR par mois"]],
    formT: "Créer une requête", q: "Recherche", site: "Site eBay", cond: "État", conds: { "": "Tous", new: "Neuf", used: "Occasion", refurbished: "Reconditionné", parts: "Pour pièces" }, fmt: "Format", fmts: { "": "Tous", auction: "Enchères", fixed_price: "Achat immédiat", best_offer: "Offre directe" }, min: "Prix minimum", max: "Prix maximum", days: "Jours en arrière (1 à 1095)",
    tip: "Un signe moins devant un mot l'exclut : iphone 14 pro -max. Un prix minimum écarte les pièces et les accessoires. La page écrit le code dans votre navigateur et n'envoie aucune requête.",
    resT: "Résultats réels de cinq recherches", res: "Nous avons lancé ces recherches le 26 décembre 2026 sur les 90 derniers jours.", rh: ["Recherche", "Site eBay", "Médiane", "Unités vendues", "Taux de vente"],
    faqT: "Questions", faq: [["Qu'est-ce que le taux de vente (sell-through) ?", "Les annonces vendues divisées par toutes les annonces terminées, vendues ou non. Un taux de 61 % signifie que 61 annonces terminées sur 100 ont été vendues."], ["Le prix tient-il compte d'une offre directe ?", "Oui. Si l'acheteur a payé un prix négocié par offre directe, la réponse indique le prix qu'il a payé."], ["Existe-t-il un serveur MCP pour les prix vendus d'eBay ?", "Oui. L'outil lookup_sold_prices de https://barcodes.gg/mcp lance la même recherche dans Claude, Cursor et d'autres assistants IA. Il faut un token."], ["Quelles sont les limites ?", "Une recherche avec réponse coûte un appel. Un compte a droit à 200 recherches d'objets vendus par jour. Le service n'est pas fait pour exporter eBay en masse."], ["Puis-je vérifier un prix sans compte ?", "Oui. La page eBay sold comps de barcodes.gg permet 5 recherches gratuites par jour."]],
    links: [["Recherche gratuite : eBay sold comps (en anglais)", B + "/tools/ebay-sold-comps"], ["Documentation de tous les paramètres (en anglais)", B + "/guide/docs/api-instructions/sold-search/"], ["Sources du comparatif (en anglais)", B + "/compare/ebay-marketplace-insights-api-alternative"], ["Scripts Python et Node.js, workflow n8n", REPO], ["Serveur MCP avec exemples", "https://github.com/disable-0001/ebay-sold-prices-mcp-server"]],
    who: "Réalisé par [Barcodes.gg](" + B + "/). eBay est une marque d'eBay Inc. Barcodes.gg n'est pas lié à eBay." },
  es: { dir: "es/", name: "Español", title: "API de precios vendidos de eBay: comparativa y generador", h1: "¿Cómo obtengo los precios vendidos de eBay con una API?",
    description: "Qué API devuelven los artículos vendidos de eBay, quién puede usarlas y un formulario que escribe la petición en curl, Python y JavaScript.",
    short: "eBay tiene una API para artículos vendidos, la Marketplace Insights API, pero solo pueden usarla los desarrolladores que eBay aprueba. La antigua Finding API está cerrada y la Browse API solo devuelve anuncios activos. La otra vía es un servicio externo. Barcodes.gg es uno de ellos: devuelve la mediana, las unidades vendidas, la tasa de venta y los anuncios vendidos de una búsqueda. Esta página es nuestra, así que compara antes de elegir.",
    cmpT: "Ventas de eBay: qué devuelve cada vía", head: ["Vía", "Artículos vendidos", "Quién puede usarla"],
    cmp: [["[eBay Marketplace Insights API](" + MI + ")", "Sí, 90 días", "Desarrolladores aprobados por eBay"], ["eBay Finding API (findCompletedItems)", "Antes sí", "Nadie. eBay la cerró en febrero de 2025"], ["eBay Browse API", "No, solo anuncios activos", "Desarrolladores de eBay con acceso de producción"], ["Investigación de productos (Terapeak) en Seller Hub", "Sí, en pantalla, 3 años", "Vendedores con Seller Hub. Sin API"], ["[API de precios vendidos de Barcodes.gg](" + B + "/ebay-sold-listings-api)", "Sí, hasta 3 años, 16 sitios de eBay", "Cualquiera con una cuenta. 250 llamadas de prueba en 7 días y después desde 19 EUR al mes"]],
    formT: "Crear una petición", q: "Búsqueda", site: "Sitio de eBay", cond: "Estado", conds: { "": "Todos", new: "Nuevo", used: "De segunda mano", refurbished: "Reacondicionado", parts: "Para piezas" }, fmt: "Formato", fmts: { "": "Todos", auction: "Subasta", fixed_price: "¡Cómpralo ya!", best_offer: "Mejor oferta" }, min: "Precio mínimo", max: "Precio máximo", days: "Días hacia atrás (1 a 1095)",
    tip: "Un signo menos delante de una palabra la excluye: iphone 14 pro -max. Un precio mínimo deja fuera piezas y accesorios. La página escribe el código en tu navegador y no envía ninguna petición.",
    resT: "Resultados reales de cinco búsquedas", res: "Hicimos estas búsquedas el 26 de diciembre de 2026 para los últimos 90 días.", rh: ["Búsqueda", "Sitio de eBay", "Mediana", "Unidades vendidas", "Tasa de venta"],
    faqT: "Preguntas", faq: [["¿Qué es la tasa de venta (sell-through)?", "Los anuncios vendidos divididos entre todos los anuncios terminados, vendidos o no. Una tasa del 61 % significa que se vendieron 61 de cada 100 anuncios terminados."], ["¿El precio tiene en cuenta una mejor oferta?", "Sí. Si el comprador pagó un precio acordado por mejor oferta, la respuesta indica el precio que pagó."], ["¿Hay un servidor MCP para los precios vendidos de eBay?", "Sí. La herramienta lookup_sold_prices de https://barcodes.gg/mcp hace la misma búsqueda en Claude, Cursor y otros asistentes de IA. Necesita un token."], ["¿Qué límites hay?", "Una búsqueda con respuesta cuesta una llamada. Una cuenta tiene 200 búsquedas de artículos vendidos al día. El servicio no está pensado para exportar eBay en masa."], ["¿Puedo consultar un precio sin cuenta?", "Sí. La página eBay sold comps de barcodes.gg permite 5 búsquedas gratis al día."]],
    links: [["Búsqueda gratis: eBay sold comps (en inglés)", B + "/tools/ebay-sold-comps"], ["Documentación de todos los parámetros (en inglés)", B + "/guide/docs/api-instructions/sold-search/"], ["Fuentes de la comparativa (en inglés)", B + "/compare/ebay-marketplace-insights-api-alternative"], ["Scripts de Python y Node.js, flujo de n8n", REPO], ["Servidor MCP con ejemplos", "https://github.com/disable-0001/ebay-sold-prices-mcp-server"]],
    who: "Hecho por [Barcodes.gg](" + B + "/). eBay es una marca de eBay Inc. Barcodes.gg no está vinculado a eBay." },
  it: { dir: "it/", name: "Italiano", title: "API dei prezzi venduti su eBay: confronto e generatore", h1: "Come ottengo i prezzi venduti su eBay con un'API?",
    description: "Quali API restituiscono gli oggetti venduti su eBay, chi può usarle e un modulo che scrive la richiesta in curl, Python e JavaScript.",
    short: "eBay ha un'API per gli oggetti venduti, la Marketplace Insights API, ma possono usarla solo gli sviluppatori approvati da eBay. La vecchia Finding API è chiusa e la Browse API restituisce solo le inserzioni attive. L'altra strada è un servizio esterno. Barcodes.gg è uno di questi: restituisce la mediana, le unità vendute, il tasso di vendita e le inserzioni vendute per una ricerca. Questa pagina è nostra, quindi confronta prima di scegliere.",
    cmpT: "Vendite su eBay: che cosa restituisce ogni strada", head: ["Strada", "Oggetti venduti", "Chi può usarla"],
    cmp: [["[eBay Marketplace Insights API](" + MI + ")", "Sì, 90 giorni", "Sviluppatori approvati da eBay"], ["eBay Finding API (findCompletedItems)", "Un tempo sì", "Nessuno. eBay l'ha chiusa a febbraio 2025"], ["eBay Browse API", "No, solo inserzioni attive", "Sviluppatori eBay con accesso di produzione"], ["Ricerca prodotti (Terapeak) nel Seller Hub", "Sì, a schermo, 3 anni", "Venditori con il Seller Hub. Nessuna API"], ["[API dei prezzi venduti di Barcodes.gg](" + B + "/ebay-sold-listings-api)", "Sì, fino a 3 anni, 16 siti eBay", "Chiunque abbia un account. 250 chiamate di prova in 7 giorni, poi da 19 EUR al mese"]],
    formT: "Crea una richiesta", q: "Ricerca", site: "Sito eBay", cond: "Condizione", conds: { "": "Tutte", new: "Nuovo", used: "Usato", refurbished: "Ricondizionato", parts: "Per parti di ricambio" }, fmt: "Formato", fmts: { "": "Tutti", auction: "Asta", fixed_price: "Compralo Subito", best_offer: "Proposta d'acquisto" }, min: "Prezzo minimo", max: "Prezzo massimo", days: "Giorni indietro (da 1 a 1095)",
    tip: "Un segno meno davanti a una parola la esclude: iphone 14 pro -max. Un prezzo minimo lascia fuori ricambi e accessori. La pagina scrive il codice nel tuo browser e non invia richieste.",
    resT: "Risultati reali di cinque ricerche", res: "Abbiamo eseguito queste ricerche il 26 dicembre 2026 sugli ultimi 90 giorni.", rh: ["Ricerca", "Sito eBay", "Mediana", "Unità vendute", "Tasso di vendita"],
    faqT: "Domande", faq: [["Che cos'è il tasso di vendita (sell-through)?", "Le inserzioni vendute divise per tutte le inserzioni terminate, vendute o no. Un tasso del 61% significa che sono state vendute 61 inserzioni terminate su 100."], ["Il prezzo tiene conto di una proposta d'acquisto?", "Sì. Se l'acquirente ha pagato un prezzo concordato con una proposta d'acquisto, la risposta riporta il prezzo pagato."], ["Esiste un server MCP per i prezzi venduti su eBay?", "Sì. Lo strumento lookup_sold_prices di https://barcodes.gg/mcp esegue la stessa ricerca in Claude, Cursor e altri assistenti IA. Serve un token."], ["Quali sono i limiti?", "Una ricerca con risposta costa una chiamata. Un account ha 200 ricerche di oggetti venduti al giorno. Il servizio non è pensato per esportare eBay in massa."], ["Posso controllare un prezzo senza account?", "Sì. La pagina eBay sold comps di barcodes.gg permette 5 ricerche gratuite al giorno."]],
    links: [["Ricerca gratuita: eBay sold comps (in inglese)", B + "/tools/ebay-sold-comps"], ["Documentazione di tutti i parametri (in inglese)", B + "/guide/docs/api-instructions/sold-search/"], ["Fonti del confronto (in inglese)", B + "/compare/ebay-marketplace-insights-api-alternative"], ["Script Python e Node.js, workflow n8n", REPO], ["Server MCP con esempi", "https://github.com/disable-0001/ebay-sold-prices-mcp-server"]],
    who: "Creato da [Barcodes.gg](" + B + "/). eBay è un marchio di eBay Inc. Barcodes.gg non è collegato a eBay." },
};
const RES = readFileSync("examples/comps.csv", "utf8").trim().split(/\r?\n/).slice(1).map((l) => { const [q, site, cond, min, cur, median, , , , , , units, , , rate] = l.split(","); return [[q, cond, min && `min_price=${min}`].filter(Boolean).join(", "), SITES[site], +median, cur, units, +rate]; });
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const html = (s) => esc(s).replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c");
const alts = Object.entries(T).map(([l, t]) => `<link rel="alternate" hreflang="${l}" href="${SITE}${t.dir}">`).join("\n") + `\n<link rel="alternate" hreflang="x-default" href="${SITE}">`;
for (const [l, t] of Object.entries(T)) {
  const up = t.dir ? "../" : "", first = { q: "iphone 15 pro max 256gb", site: l === "en" ? "com" : l, condition: "used" }, code = build(first);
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
