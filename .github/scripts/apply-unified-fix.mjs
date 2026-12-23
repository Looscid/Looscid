// One-shot: applies two exact, single-match replacements on restore-feed-tabs. Idempotent: exits clean if already applied.
import { readFileSync, writeFileSync } from "node:fs";

const CORE = "app/js/core.js", CSS = "app/css/app.css";
const edits = [
  [CORE, 'lh(\'span\', { className: "lmenu-note" }, ", " + it.note)', 'lh(\'span\', { className: "lmenu-note" }, " " + it.note)'],
  [CSS, ".app{max-width:430px;margin:0 auto;height:100vh;height:100dvh;", ".app{max-width:430px;margin:0 auto;min-height:100vh;min-height:100dvh;"],
];

let changed = 0;
for (const [file, from, to] of edits) {
  const text = readFileSync(file, "utf8");
  const oldN = text.split(from).length - 1;
  const newN = text.split(to).length - 1;
  if (oldN === 0 && newN === 1) { console.log(file + ": already applied"); continue; }
  if (oldN !== 1) throw new Error(file + ": expected 1 match for old text, found " + oldN);
  writeFileSync(file, text.split(from).join(to));
  console.log(file + ": applied");
  changed++;
}
console.log(changed ? "changes: " + changed : "nothing to change");
