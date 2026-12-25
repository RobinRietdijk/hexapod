/** Tests for pages.ts and for reading a page. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkLinks, checkNumbers, checkOverview, checkSpecLinks, checkTone } from './pages.ts';
import { withoutCode } from './repository.ts';

/** Returns whether a file exists in these tests: only guide.md does. */
function exists(path: string): boolean {
  return path === 'cad/guide.md';
}

test('a link in a Markdown page goes to a file and heading that exist', () => {
  const guide = '# Guide\n\n## 2. Print, then build\n';
  const messages = (link: string) => checkLinks('cad/leg/a.md', new Map([['cad/leg/a.md', `[a](${link})`], ['cad/guide.md', guide]]), exists);
  assert.deepEqual(messages('https://example.com/a.md'), []);
  assert.deepEqual(messages('../guide.md#2-print-then-build'), []);
  assert.deepEqual(messages('../guide.md#3-paint'), ['link to a missing heading: ../guide.md#3-paint']);
  assert.deepEqual(messages('guide.md'), ['broken link: guide.md']);
});

test('a link in an AsciiDoc page goes to a file and chapter that exist', () => {
  const text = '[#specs]\n== Specs\n<<specs,Specs>> <<other,Other>> xref:guide.md[a] xref:b.adoc[b] link:https://example.com[c]';
  assert.deepEqual(checkSpecLinks('cad/a.adoc', text, exists), ['broken link: b.adoc', 'link to a missing chapter: other']);
});

test('a page has a complete Document Overview', () => {
  const text = 'A\n== Document Overview\n=== Goal of this document\n';
  assert.deepEqual(checkOverview('a.adoc', text), ['missing heading: === Document structure']);
  assert.equal(checkOverview('a.md', text).length, 3);
});

test('chapters and sub-chapters have the right number', () => {
  assert.deepEqual(checkNumbers('## 1. A\n### 1.1 B\n## 2. C\n### 2.1 D\n'), []);
  assert.deepEqual(checkNumbers('## 1. A\n### 1.2 B\n## 3. C\n'), ["'1.2 B' must have number 1.1", "'3. C' must have number 2."]);
});

test('a document has no informal words, except in quotes and code', () => {
  assert.deepEqual(checkTone('The robot stops. "We stop" and `your code`.'), []);
  assert.deepEqual(checkTone("We can't stop."), ['informal word: We', "informal word: can't"]);
});

test('code blocks do not count as text', () => {
  assert.equal(withoutCode('a\r\n```\r\n[b](c)\r\n```\r\nd\r\n----\r\n== E\r\n----\r\n'), 'a\n\nd\n\n');
});
