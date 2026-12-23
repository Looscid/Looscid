// Verifies that app/index.html pins the exact SHA-384 of js/feed.js and js/core.js. Exits non-zero on mismatch.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const index = readFileSync("app/index.html", "utf8");
let failed = false;

for (const name of ["feed", "core"]) {
  const file = "app/js/" + name + ".js";
  const want = "sha384-" + createHash("sha384").update(readFileSync(file)).digest("base64");
  const re = new RegExp("js/" + name + "\\.js\\?v=[^\"]*\" integrity=\"([^\"]*)\"");
  const m = index.match(re);
  const got = m ? m[1] : null;
  if (got !== want) {
    failed = true;
    console.error(name + " SRI mismatch: index=" + got + " file=" + want);
  } else {
    console.log(name + " SRI ok " + want);
  }
}

if (failed) process.exit(1);
