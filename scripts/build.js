/**
 * @fileoverview Builds src/prompts.json, the file the game loads, from the
 * answer bank: data/questions.json (the questions) and data/bank/*.json
 * (every answer once, tagged with the questions it answers and its tier in
 * each). Usage: node scripts/build.js
 */

import {readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

const BANK = 'data/bank';
const {questions} = JSON.parse(readFileSync('data/questions.json', 'utf8'));
const entries = readdirSync(BANK).filter((f) => f.endsWith('.json')).sort()
    .flatMap((f) => JSON.parse(readFileSync(join(BANK, f), 'utf8')).entries.map((e) => ({...e, file: f})));

const known = new Set(questions.map((q) => q.id));
for (const e of entries) {
  for (const id of Object.keys(e.questions)) {
    if (!known.has(id)) throw new Error(`${e.file}: ${e.name} is tagged with unknown question ${id}`);
  }
}

const prompts = questions.map((q) => {
  const tagged = entries.filter((e) => e.questions[q.id]);
  const sources = [...new Set([...(q.sources || []), ...tagged.flatMap((e) => e.sources || [])])];
  return {
    id: q.id,
    prompt: q.prompt,
    checked: q.checked,
    sources,
    ...(q.retired ? {retired: true} : {}),
    answers: tagged.map((e) => ({name: e.name, aliases: e.aliases || [], tier: e.questions[q.id]})),
  };
});
writeFileSync('src/prompts.json', `${JSON.stringify({prompts}, null, 1)}\n`);
console.log(`Built ${prompts.length} questions from ${entries.length} bank entries`);
