// Rebrand Cherry -> Noctis in UI labels only (skips storage keys, routes, ids, icons, identifiers, comments and the changelog), then add Noctis command aliases. Idempotent. Run: js-exec rebrand-noctis.mjs (REBRAND_ROOT = repo root, default .)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const root = process.env.REBRAND_ROOT || process.argv[2] || '.';
const FILES = ['app/js/core.js', 'app/js/more.js', 'app/js/feed.js'];
const LIT = /"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'/g;
const SKIP_BEFORE = /\b(icon|emoji|codename|id|page|route|key|grp|privSec|srTab|data|cmd|art|kind|type)\s*:\s*$/;
const KEEP = /Cherry is now Noctis|Launching Noctis/;
const ALIAS_MARK = 'Cherry is now Noctis. Launching Noctis.';
const ALIAS_HEAD = '  // Noctis is the new name of Cherry.';
const PATH_OLD = '.replace(/^Settings, Cherry/, "Settings, Customization, Noctis")';
const PATH_NEW = '.replace(/^Settings, (Cherry|Noctis)/, "Settings, Customization, Noctis")';
let total = 0;
const report = [];

function changelogRange(lines) {
  const start = lines.findIndex(l => /^\s*\{ version: "20/.test(l));
  if (start < 0) return null;
  const end = lines.findIndex((l, i) => i > start && /^\];?\s*$/.test(l));
  if (end < 0) throw new Error('changelog end not found');
  return [start, end];
}

function rebrandLine(line) {
  const t = line.trim();
  if (t.startsWith('//') || t.startsWith('*') || t.startsWith('/*')) return line;
  return line.replace(LIT, (m, dq, sq, offset) => {
    const q = m[0];
    const body = dq !== undefined ? dq : sq;
    if (!/\bCherry\b/.test(body) || KEEP.test(body)) return m;
    if (/[\/_>]|\w-\w/.test(body)) return m;
    const before = line.slice(Math.max(0, offset - 16), offset);
    const after = line.slice(offset + m.length, offset + m.length + 4);
    if (SKIP_BEFORE.test(before)) return m;
    if (/^\s*:/.test(after)) return m;
    if (body === 'Cherry' && /"cherry",\s*$/.test(before)) return m;
    const nb = body.replace(/\bCherry\b/g, 'Noctis');
    total++;
    report.push(body + '  ->  ' + nb);
    return q + nb + q;
  });
}

function addAliases(src) {
  if (src.includes(ALIAS_MARK)) { console.log('core.js: Noctis aliases already present'); return src; }
  const anchor = '  const n = text === "?" ? "help" : lcNorm(text);\n';
  if (src.split(anchor).length !== 2) throw new Error('alias anchor not found exactly once');
  const add = [
    ALIAS_HEAD + ' Typed Noctis runs the same command as Cherry, and the Cherry words keep working.',
    '  if (/\\bnoctis\\b/i.test(text) && !/\\bcherry\\b/i.test(text)) { const r0 = lcRun(text.replace(/\\bnoctis\\b/i, "cherry"), api); if (/^(open |go to |launch |ask )?noctis$/i.test(text)) r0.say = "Launching Noctis."; return r0; }',
    '  if (n === "cherry") { const r0 = lcRun("open cherry", api); r0.say = "' + ALIAS_MARK + '"; return r0; }',
  ].join('\n') + '\n';
  console.log('core.js: Noctis aliases added');
  return src.replace(anchor, anchor + add);
}

function fixPathMap(src) {
  if (src.includes(PATH_NEW)) return src;
  const n = src.split(PATH_OLD).length - 1;
  if (n !== 1) throw new Error('path map anchor found ' + n + ' times');
  console.log('core.js: lcIosWhere accepts old and new Settings, Cherry/Noctis paths');
  return src.replace(PATH_OLD, PATH_NEW);
}

for (const rel of FILES) {
  const path = join(root, rel);
  const lines = readFileSync(path, 'utf8').split('\n');
  const cl = changelogRange(lines);
  const before = total;
  let res = lines.map((line, i) => (cl && i >= cl[0] && i <= cl[1]) ? line : rebrandLine(line)).join('\n');
  if (rel.endsWith('core.js')) { res = addAliases(res); res = fixPathMap(res); }
  writeFileSync(path, res);
  console.log(rel + ': ' + (total - before) + ' labels renamed' + (cl ? ', changelog lines ' + (cl[0] + 1) + '-' + (cl[1] + 1) + ' untouched' : ''));
}
console.log('TOTAL labels renamed: ' + total);
if (process.env.REBRAND_REPORT) console.log(report.join('\n'));
