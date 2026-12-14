// Fastest top-10 word frequency in Node.
// Read latin1 (1 byte/char, no UTF-8 decode), cut words on anything outside a-z,
// count in a Map (V8's C++ hash table), then keep a top-10 by binary insertion.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

let caseId = '';
for (const name of readdirSync(inputDir)) if (name.endsWith('.in')) { caseId = name.slice(0, -3); break; }

const text = readFileSync(inputDir + '/' + caseId + '.in', 'latin1');

// Count with a hand-rolled byte scan: no regex engine, no intermediate matches.
const counts = new Map();
const n = text.length;
let i = 0;
while (i < n) {
  const cc = text.charCodeAt(i);
  if (cc > 96 && cc < 123) {           // a-z
    const start = i++;
    while (i < n) {
      const c2 = text.charCodeAt(i);
      if (c2 < 97 || c2 > 122) break;
      i++;
    }
    const word = text.slice(start, i);
    counts.set(word, (counts.get(word) || 0) + 1);
  } else {
    i++;
  }
}

// Order: count descending, then word ascending (plain lexicographic).
function before(a, b) {
  if (a[1] !== b[1]) return b[1] - a[1];
  const wa = a[0], wb = b[0];
  return wa < wb ? -1 : wa > wb ? 1 : 0;
}

// Only ten places are needed: binary-insert while scanning, never sort the whole map.
const top = [];
for (const entry of counts) {
  let lo = 0, hi = top.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (before(entry, top[mid]) < 0) hi = mid;
    else lo = mid + 1;
  }
  if (lo < 10) {
    top.splice(lo, 0, entry);
    if (top.length > 10) top.pop();
  }
}

let out = '';
for (let k = 0; k < top.length; k++) out += top[k][0] + ' ' + top[k][1] + '\n';
writeFileSync(outputDir + '/' + caseId + '.out', out);