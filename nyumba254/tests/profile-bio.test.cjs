const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'nk-profile-bio.js'), 'utf8'), context);
const bio = context.window.NKProfileBio;

test('bio word counter handles empty and whitespace-separated text', () => {
  assert.equal(bio.count(' \n  '), 0);
  assert.equal(bio.count('One   two\nthree'), 3);
});

test('bio cap keeps the first 100 words', () => {
  const text = Array.from({ length: 105 }, (_, index) => `word${index}`).join(' ');
  const capped = bio.cap(text);
  assert.equal(bio.count(capped), 100);
  assert.equal(capped.split(' ').at(-1), 'word99');
});
