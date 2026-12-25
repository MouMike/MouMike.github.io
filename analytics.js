/*
 * Visitor analytics configuration.
 * Create a GoatCounter site, then paste its generated count URL here, e.g.
 * https://YOUR-SITE.goatcounter.com/count
 * Leave blank to keep analytics disabled.
 */
const GOATCOUNTER_COUNT_URL = "";

if (GOATCOUNTER_COUNT_URL) {
  const counter = document.createElement("script");
  counter.async = true;
  counter.src = "https://gc.zgo.at/count.js";
  counter.dataset.goatcounter = GOATCOUNTER_COUNT_URL;
  document.head.appendChild(counter);
}
