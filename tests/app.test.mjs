import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const appPath = new URL('../assets/app.js', import.meta.url);
const metadataPaths = [
  new URL('../robots.txt', import.meta.url),
  new URL('../rss.xml', import.meta.url),
  new URL('../sitemap.xml', import.meta.url),
];

async function readApp() {
  return readFile(appPath, 'utf8');
}

test('shared application JavaScript parses successfully', async () => {
  const source = await readApp();
  assert.doesNotThrow(() => new vm.Script(source, { filename: 'assets/app.js' }));
});

test('shared behaviors are initialized only once', async () => {
  const source = await readApp();
  const declarations = {
    menuBtn: /\bconst\s+menuBtn\s*=/g,
    search: /\bconst\s+search\s*=/g,
    contactForm: /\bconst\s+contactForm\s*=/g,
  };

  for (const [name, pattern] of Object.entries(declarations)) {
    const occurrences = [...source.matchAll(pattern)].length;
    assert.equal(occurrences, 1, `${name} is declared ${occurrences} times`);
  }
});

test('deployment metadata uses the published GitHub Pages URL', async () => {
  const expectedBase = 'https://djthenetrunna.github.io/dj-tech-academy/';

  for (const path of metadataPaths) {
    const contents = await readFile(path, 'utf8');
    assert.doesNotMatch(contents, /https:\/\/example\.com/);
    assert.match(contents, new RegExp(expectedBase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
});
