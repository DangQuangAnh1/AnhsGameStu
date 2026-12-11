// Submission check (story world-asset-loading/004). Usage: node tools/check-submission.mjs [dist-single/index.html]
// Fails (exit 1) if: a glb lacks a provenance entry, an entry has ships:false / allowed_for_submission:false
// yet its file exists in assets/models, the bundle holds an external resource, or a key-like string.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const bundle = process.argv[2] ?? 'dist-single/index.html';
const errors = [];

const prov = readFileSync('assets/provenance.yaml', 'utf8');
const entries = [];
let cur = null;
for (const line of prov.split(/\r?\n/)) {
  if (/^\s*#/.test(line)) continue;
  const p = line.match(/^- path:\s*(\S+)/);
  if (p) { cur = { path: p[1], flags: {} }; entries.push(cur); continue; }
  const f = cur && line.match(/^\s+(ships|allowed_for_submission):\s*(\S+)/);
  if (f) cur.flags[f[1]] = f[2];
}
const byPath = new Map(entries.map((e) => [e.path, e]));
const dir = 'assets/models';
const glbs = existsSync(dir) ? readdirSync(dir).filter((n) => n.endsWith('.glb')) : [];
for (const g of glbs) {
  const e = byPath.get(`${dir}/${g}`);
  if (!e) errors.push(`missing provenance: ${dir}/${g}`);
  else if (e.flags.ships === 'false' || e.flags.allowed_for_submission === 'false') {
    errors.push(`not allowed for submission but present in models: ${dir}/${g}`);
  }
}

if (!existsSync(bundle)) errors.push(`bundle not found: ${bundle} (run npm run build:single)`);
else {
  const html = readFileSync(bundle, 'utf8');
  if (/<(script|link|img|source)\b[^>]*\b(src|href)\s*=\s*["']?(https?:)?\/\//i.test(html)) errors.push('external resource tag in bundle');
  if (/<script\b[^>]*\bsrc=/i.test(html)) errors.push('script src= in bundle (not single file)');
  const keyRe = /(sk-[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{35}|AKIA[0-9A-Z]{16}|api[_-]?key["'\s:=]+["'][A-Za-z0-9_-]{16,}["'])/;
  const m = html.match(keyRe);
  if (m) errors.push(`key-like string in bundle: ${m[0].slice(0, 8)}...`);
}

if (errors.length) { console.error('SUBMISSION CHECK FAILED\n' + errors.join('\n')); process.exit(1); }
console.log(`SUBMISSION CHECK OK: ${glbs.length} glb with provenance, bundle clean`);
