/** Tests for the links between specs, and topics without specs, in render.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readPage } from './read.ts';
import { renderAllSpecs, renderTopic } from './render.ts';
import { createSpecText, writePages } from './pages-for-tests.ts';

/** Returns the index page and two topics. The spec about safety links to the one about the product. */
async function readLinkedPages() {
  const folder = await writePages({
    README: 'xref:product.adoc[Product] and xref:safety.adoc[Safety]',
    product: createSpecText('HEX.PROD.001', 'The reason.'),
    safety: createSpecText('HEX.SAFE.001', 'See <<HEX.PROD.001,the product>>.'),
  });
  const [main, product, safety] = await Promise.all(['README', 'product', 'safety'].map(name => readPage(name, folder)));
  return { main, product, safety };
}

test('a link to a spec goes to its card in the document with all specs', async () => {
  const { main, product, safety } = await readLinkedPages();
  const html = await renderAllSpecs(main, [product, safety], new Map());
  assert.ok(html.includes('<a href="#HEX.PROD.001">the product</a>'));
});

test('a link to a spec of another topic goes to the document of that topic', async () => {
  const { product, safety } = await readLinkedPages();
  const html = await renderTopic(safety, [product, safety], new Map());
  assert.ok(html.includes('<a href="product.html#HEX.PROD.001">the product</a>'));
});

test('a link to the index page goes to the Document Overview in the document with all specs', async () => {
  const [main, safety] = await readTopic(createSpecText('HEX.SAFE.001', 'See xref:README.adoc[the specification].'));
  const html = await renderAllSpecs(main, [safety], new Map());
  assert.ok(html.includes('<a href="#document-overview">the specification</a>'));
});

/** Returns the index page and a topic with the given text. */
async function readTopic(topicText: string) {
  const folder = await writePages({ README: 'xref:safety.adoc[Safety]', safety: topicText });
  return Promise.all(['README', 'safety'].map(name => readPage(name, folder)));
}

for (const [description, topicText] of [
  ['an empty chapter', '[#specs]\n== Specs'],
  ['only a sub-chapter', '[#specs]\n== Specs\n\n=== Terms\n\nA term.'],
  ['only the Document Overview', ''],
]) {
  test(`a topic with ${description} says that it has no specs`, async () => {
    const [main, safety] = await readTopic(topicText);
    assert.equal((await renderAllSpecs(main, [safety], new Map())).split('No specs yet.').length, 2);
  });
}

test('the document of one topic says that it has no specs', async () => {
  const [, safety] = await readTopic('[#specs]\n== Specs');
  assert.equal((await renderTopic(safety, [safety], new Map())).split('No specs yet.').length, 2);
});

test('an empty chapter of a topic with specs does not say that there are no specs', async () => {
  const [main, safety] = await readTopic(`[#terms]\n== Terms\n\n${createSpecText('HEX.SAFE.001', 'The reason.')}`);
  assert.ok(!(await renderAllSpecs(main, [safety], new Map())).includes('No specs yet.'));
});

test('the cover has no date when there are no specs', async () => {
  const folder = await writePages({ README: '' });
  const html = await renderAllSpecs(await readPage('README', folder), [], new Map());
  assert.ok(html.includes('<p>0 specs</p>'));
});

test('the title at the bottom of a page of the PDF has no codes of HTML', async () => {
  const folder = await writePages({ safety: '' });
  const safety = { ...(await readPage('safety', folder)), title: 'Teacher&#8217;s &quot;food&quot; &amp; drink' };
  const html = await renderTopic(safety, [safety], new Map());
  assert.ok(html.includes('content: "Hexapod specification: Teacher\u2019s \\22 food\\22  & drink"'));
});
