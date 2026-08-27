import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const appPath = new URL('../assets/app.js', import.meta.url);
const homePath = new URL('../index.html', import.meta.url);
const coursesPath = new URL('../courses.html', import.meta.url);
const bashCoursePath = new URL('../courses/bash-scripting.html', import.meta.url);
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

test('course catalog provides guided paths and trackable courses', async () => {
  const source = await readFile(coursesPath, 'utf8');
  assert.equal([...source.matchAll(/class="learning-path/g)].length, 3);
  assert.equal([...source.matchAll(/data-course-id=/g)].length, 8);
  assert.match(source, /data-progress-summary/);
  assert.match(source, /data-reset-progress/);
});

test('homepage featured courses use real local completion state', async () => {
  const source = await readFile(homePath, 'utf8');
  assert.equal([...source.matchAll(/data-course-id=/g)].length, 4);
  assert.equal([...source.matchAll(/class="progress"/g)].length, 0);
});

test('Bash course includes complete modules, assessment, and completion control', async () => {
  const source = await readFile(bashCoursePath, 'utf8');
  assert.equal([...source.matchAll(/class="lesson-module/g)].length, 6);
  assert.equal([...source.matchAll(/class="quiz-question/g)].length, 3);
  assert.match(source, /data-course-complete="bash-scripting"/);
  assert.match(source, /Build a verified backup report/);
});

test('shared application stores course progress locally', async () => {
  const source = await readApp();
  assert.match(source, /dj-tech-academy-progress/);
  assert.match(source, /localStorage\.getItem/);
  assert.match(source, /localStorage\.setItem/);
  assert.match(source, /data-course-complete/);
  assert.match(source, /memoryProgress/);
  assert.match(source, /storageAvailable/);
  assert.match(source, /courseCards\.filter/);
});
