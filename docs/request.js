// Builds the request for GET /api/v2/prices/sold from the form values. No web request.
export const BASE = "https://barcodes.gg/api/v2/prices/sold";
export function build(v) {
  const p = Object.entries(v).map(([k, x]) => [k, String(x).trim()]).filter(([k, x]) => x && !(k === "site" && x === "com") && !(k === "days" && x === "90"));
  const url = BASE + "?" + p.map(([k, x]) => k + "=" + encodeURIComponent(x).replace(/'/g, "%27")).join("&"), py = JSON.stringify(Object.fromEntries(p));
  return {
    curl: `curl "${url}" \\\n  -H "Authorization: Bearer YOUR_TOKEN" -H "Accept: application/json"`,
    python: `import requests\n\nr = requests.get("${BASE}",\n    params=${py},\n    headers={"Authorization": "Bearer YOUR_TOKEN", "Accept": "application/json"})\nr.raise_for_status()\ns = r.json()["summary"]\nprint(s["median"], s["currency"], s["units_sold"], s["sell_through"])`,
    js: `const r = await fetch("${url}", {\n  headers: { Authorization: "Bearer YOUR_TOKEN", Accept: "application/json" },\n});\nif (!r.ok) throw new Error(r.status);\nconst { summary, results } = await r.json();\nconsole.log(summary.median, summary.currency, summary.units_sold, summary.sell_through);`,
  };
}
