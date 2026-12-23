/**
 * @fileoverview Merges researched questions and answers into the answer bank.
 * An answer whose name is already in the bank gets the new question's tag
 * (and any new aliases) instead of a duplicate entry; others are added to the
 * given bank file. Usage: node scripts/import.js <staging.json> <bank file>
 * e.g. node scripts/import.js staging/bank-campus.json campus
 */

import {readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

import {normalize} from '../src/match.js';

const [from, target] = process.argv.slice(2);
if (!from || !target) {
  console.error('Usage: node scripts/import.js <staging.json> <bank file>');
  process.exit(1);
}
const incoming = JSON.parse(readFileSync(from, 'utf8'));
const BANK = 'data/bank';
const files = Object.fromEntries(readdirSync(BANK).filter((f) => f.endsWith('.json'))
    .map((f) => [f, JSON.parse(readFileSync(join(BANK, f), 'utf8'))]));
const targetFile = `${target}.json`;
files[targetFile] = files[targetFile] || {entries: []};

const qfile = JSON.parse(readFileSync('data/questions.json', 'utf8'));
for (const q of incoming.questions || []) {
  const at = qfile.questions.findIndex((x) => x.id === q.id);
  if (at < 0) qfile.questions.push(q);
  else qfile.questions[at] = {...qfile.questions[at], ...q};
}

const byName = new Map();
for (const bank of Object.values(files)) {
  for (const e of bank.entries) byName.set(normalize(e.name), e);
}
let tagged = 0;
let added = 0;
for (const e of incoming.entries || []) {
  const existing = byName.get(normalize(e.name));
  if (existing) {
    Object.assign(existing.questions, e.questions);
    existing.aliases ||= [];
    const have = new Set(existing.aliases.map(normalize));
    for (const a of e.aliases || []) if (!have.has(normalize(a))) existing.aliases.push(a);
    if (e.sources) existing.sources = [...new Set([...(existing.sources || []), ...e.sources])];
    tagged++;
  } else {
    const entry = {name: e.name, aliases: e.aliases || [], questions: e.questions, ...(e.sources ? {sources: e.sources} : {})};
    files[targetFile].entries.push(entry);
    byName.set(normalize(e.name), entry);
    added++;
  }
}
for (const [f, bank] of Object.entries(files)) writeFileSync(join(BANK, f), `${JSON.stringify(bank, null, 1)}\n`);
writeFileSync('data/questions.json', `${JSON.stringify(qfile, null, 1)}\n`);
console.log(`${from}: ${added} new entries in ${targetFile}, ${tagged} existing entries tagged`);
