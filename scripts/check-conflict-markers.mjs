#!/usr/bin/env node
// Merge guard: fail if any tracked file still contains git conflict markers.
// Usage: node scripts/check-conflict-markers.mjs   (or `pnpm check:conflicts`)
import { execFileSync } from 'node:child_process';

// Only the markers git writes: "<<<<<<< ours", "=======", ">>>>>>> theirs" and diff3's "||||||| base",
// each at the start of a line. A bare "=======" is also a Markdown heading underline, so it only counts in a file
// that also has an opening, base or closing marker (checked below).
const PATTERN = '^(<{7}|>{7}|\\|{7})( |$)|^={7}$';
const IGNORED = [':(exclude)pnpm-lock.yaml', ':(exclude)package-lock.json'];

let output;
try {
  output = execFileSync('git', ['grep', '-n', '-I', '-E', PATTERN, '--', '.', ...IGNORED], {
    encoding: 'utf8',
  });
} catch (error) {
  // git grep exits with 1 when nothing matches.
  if (error.status === 1) process.exit(0);
  throw error;
}

const byFile = new Map();
for (const line of output.trim().split('\n')) {
  const [file, lineNo, ...rest] = line.split(':');
  const text = rest.join(':');
  if (!byFile.has(file)) byFile.set(file, []);
  byFile.get(file).push({ lineNo: Number(lineNo), text });
}

const problems = [];
for (const [file, hits] of byFile) {
  const hasOpenOrClose = hits.some((h) => /^(<{7}|>{7}|\|{7})/.test(h.text));
  for (const hit of hits) {
    if (hit.text === '=======' && !hasOpenOrClose) continue; // Markdown underline, not a conflict
    problems.push(`${file}:${hit.lineNo}: ${hit.text}`);
  }
}

if (problems.length > 0) {
  console.error('Conflict markers found — resolve the merge before committing:\n');
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
