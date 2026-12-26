import assert from "node:assert/strict";
import { build } from "./docs/request.js";
const r = build({ q: "lego 75192 \"x\" & o'neill $(x)", site: "de", condition: "new", min_price: "400", max_price: "", days: "90" });
assert.ok(r.curl.startsWith('curl "https://barcodes.gg/api/v2/prices/sold?q=lego%2075192%20%22x%22%20%26%20o%27neill%20%24(x)&site=de&condition=new&min_price=400" '));
assert.ok(!build({ q: "a", site: "com", days: "90" }).curl.includes("site="));
new Function("return async () => {" + r.js + "}"); // valid JavaScript
console.log("ok");
