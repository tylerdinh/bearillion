import assert from 'node:assert/strict';
import {test} from 'node:test';

import {Matcher} from '../src/match.js';

const answers = [
  {name: 'Lee Hall', aliases: ['lee'], tier: 'freshman'},
  {name: 'Beaumont Hall', aliases: ['beaumont'], tier: 'junior'},
  {name: 'Liggett House', aliases: ['liggett'], tier: 'senior'},
  {name: 'Koenig House', aliases: ['koenig'], tier: 'senior'},
  {name: 'Olin Library', aliases: ['olin'], tier: 'freshman'},
  {name: 'Olin Business School', aliases: ['olin business'], tier: 'junior'},
];

test('matches names, aliases and filler-word variants; suggests near misses', () => {
  const m = new Matcher(answers);
  assert.equal(m.check('  LEE hall ').answer.name, 'Lee Hall');
  assert.equal(m.check('the lee').answer.name, 'Lee Hall');
  assert.equal(m.check('Beaumont').kind, 'match');
  assert.equal(m.check('Liggett').answer.name, 'Liggett House');

  // Small slips in a word that starts right are accepted outright; ones that
  // also change the first letter only earn a "did you mean".
  assert.equal(m.check('Beaumnot').kind, 'match');
  assert.equal(m.check('Baeumnot').kind, 'match');
  const typo = m.check('Veaumnot');
  assert.equal(typo.kind, 'suggest');
  assert.equal(typo.answer.name, 'Beaumont Hall');

  // Short keys get no typo tolerance, so "lea" must not become "lee".
  assert.equal(m.check('lea').kind, 'reject');
  assert.equal(m.check('Brookings').kind, 'reject');
  assert.equal(m.check('   ').kind, 'empty');
});

test('short forms and word order match; short words are never autocorrected', () => {
  const m = new Matcher([
    {name: 'Mathematics and Computer Science', tier: 'senior'},
    {name: 'Golf', tier: 'bearillion'},
    {name: 'Cross Country', tier: 'supersenior'},
  ]);
  assert.equal(m.check('cs and math').answer.name, 'Mathematics and Computer Science');
  assert.equal(m.check('Comp Sci + Math').kind, 'match');
  assert.equal(m.check('crosscountry').answer.name, 'Cross Country');
  // "wolf" is one letter from "golf" but too short to correct silently.
  assert.equal(m.check('wolf').kind, 'suggest');
});

test('a loose key shared by two answers does not silently pick one', () => {
  const m = new Matcher([
    {name: 'Olin Hall', tier: 'freshman'},
    {name: 'Olin School', tier: 'junior'},
  ]);
  // Both collapse to "olin" once filler words go; exact names still work.
  assert.equal(m.check('Olin Hall').answer.name, 'Olin Hall');
  assert.equal(m.check('Olin School').answer.name, 'Olin School');
  assert.notEqual(m.check('olin').kind, 'match');
});
