import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { climb, LADDER } from '../public/ladder.js';
import { makeQuestion } from '../public/gen/index.js';
import { hints } from '../public/render.js';

const play = (level, outcomes) => outcomes.reduce((s, o) => climb(s, o), { level, run: 0 });

test('endless: two right in a row move up, one wrong moves down', () => {
  assert.equal(play('low', ['right']).level, 'low');
  assert.equal(play('low', ['right', 'right']).level, 'medium');
  assert.equal(play('low', ['right', 'right', 'right']).level, 'medium');
  assert.equal(play('low', Array(6).fill('right')).level, 'extreme');
  assert.equal(play('extreme', ['right', 'right']).level, 'extreme');
  assert.equal(play('high', ['wrong']).level, 'medium');
  assert.equal(play('low', ['wrong']).level, 'low');
  assert.equal(play('medium', ['right', 'wrong', 'right', 'right']).level, 'medium');
  // A hint neither moves the level nor breaks the run.
  assert.equal(play('low', ['hinted', 'hinted', 'hinted']).level, 'low');
  assert.equal(play('low', ['right', 'hinted', 'right']).level, 'medium');
});

test('endless: every task has hints, and none of them gives the answer away', () => {
  for (const type of ['figures', 'equations', 'latin']) {
    for (const level of LADDER) {
      for (let i = 0; i < 40; i++) {
        const q = makeQuestion('hints', type, level, i), list = hints(q), text = list.join(' ');
        assert.ok(list.length >= 1, `${type} ${level} #${i} has no hint`);
        assert.ok(!/undefined|NaN|\[object/.test(text), text);
        if (type === 'figures') assert.ok(!text.includes('Matrix 5:'));
        if (type === 'latin') {
          assert.ok(!text.includes('Question mark ('), text);
          assert.equal(list.length, q.chain.length);
        }
        if (type === 'equations') {
          const known = q.letters.filter((l) => new RegExp(`\\b${l} = ${q.answer[l]}(?![\\d ]*[A-E×(])`).test(text));
          assert.ok(known.length < q.letters.length, `${level} #${i}: ${text}`);
        }
      }
    }
  }
});

const files = (dir) => readdirSync(new URL(`../public/${dir}`, import.meta.url), { withFileTypes: true })
  .flatMap((f) => (f.isDirectory() ? files(`${dir}${f.name}/`) : [`${dir}${f.name}`]));

test('offline copy: lists every file of the app, and the manifest points to real icons', () => {
  const source = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
  const listed = [...source.match(/FILES = \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(listed.filter((f) => f !== './').sort(), files('').filter((f) => f !== 'sw.js').sort());
  const manifest = JSON.parse(readFileSync(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
  for (const icon of manifest.icons) assert.ok(existsSync(new URL(`../public/${icon.src}`, import.meta.url)));
});
