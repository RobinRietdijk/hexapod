/** Tests for read.ts, with small pages in a temporary folder. */
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { findTopicNames, readPage } from './read.ts';
import { createSpecText, writePages } from './pages-for-tests.ts';

test('the last block of a spec is its history', async () => {
  const folder = await writePages({ safety: createSpecText('HEX.SAFE.001', 'The reason.') });
  const [chapter] = (await readPage('safety', folder)).chapters;
  assert.match(chapter.specs[0].history, /First version/);
});

/** Returns the spec on a page with one spec that has the given demand. Its description is 'The reason.' */
async function readSpecWithDemand(demand: string) {
  const folder = await writePages({ safety: createSpecText('HEX.SAFE.001', 'The reason.', demand) });
  return (await readPage('safety', folder)).chapters[0].specs[0];
}

const DEMAND_WITH_LIST = 'The product *must* have both:\n\n* a lamp\n* a tank';

test('a list after a demand with a colon belongs to the demand', async () => {
  assert.match((await readSpecWithDemand(DEMAND_WITH_LIST)).text, /a tank/);
});

test('a list that belongs to the demand is not in the description', async () => {
  assert.doesNotMatch((await readSpecWithDemand(DEMAND_WITH_LIST)).description, /a tank/);
});

test('text after the list of the demand stays in the description', async () => {
  assert.match((await readSpecWithDemand(DEMAND_WITH_LIST)).description, /The reason/);
});

test('a list after a demand without a colon belongs to the description', async () => {
  assert.match((await readSpecWithDemand('The product *must* stop.\n\n* a lamp')).description, /a lamp/);
});

test('text after a demand with a colon belongs to the description', async () => {
  assert.match((await readSpecWithDemand('The product *must* stop:')).description, /The reason/);
});

/** Makes a page with a spec that shows an image with the given content, and returns its folder. */
async function writePageWithImage(imageText: string): Promise<string> {
  const folder = await writePages({ safety: createSpecText('HEX.SAFE.001', 'image::lamp.svg[]') });
  await writeFile(join(folder, 'lamp.svg'), imageText);
  return folder;
}

test('an image that Git LFS did not download stops the build', async () => {
  const folder = await writePageWithImage('version https://git-lfs\n');
  await assert.rejects(readPage('safety', folder), /not downloaded yet/);
});

test('an image that does not exist stops the build', async () => {
  const folder = await writePages({ safety: createSpecText('HEX.SAFE.001', 'image::lamp.svg[]') });
  await assert.rejects(readPage('safety', folder), /can't be found/);
});

test('an image that is there does not stop the build', async () => {
  await assert.doesNotReject(readPage('safety', await writePageWithImage('<svg xmlns="http://www.w3.org/2000/svg"/>')));
});

test('text after the history of a spec stops the build', async () => {
  const folder = await writePages({ safety: `${createSpecText('HEX.SAFE.001', 'The reason.')}\nA note.\n` });
  await assert.rejects(readPage('safety', folder), /HEX\.SAFE\.001: the history must be the last part/);
});

test('a heading inside a spec stops the build', async () => {
  const folder = await writePages({ safety: createSpecText('HEX.SAFE.001', 'The reason.\n\n==== Terms\n\nText.') });
  await assert.rejects(readPage('safety', folder), /HEX\.SAFE\.001: the history must be the last part/);
});

test('the topics are the pages that the Document Overview links to', async () => {
  const folder = await writePages({ README: 'xref:product.adoc[Product] and xref:web-shop_2.adoc[Web shop]' });
  assert.deepEqual(findTopicNames(await readPage('README', folder)), ['product', 'web-shop_2']);
});

for (const name of ['safety rules', 'sécurité', 'safety.v2']) {
  test(`a topic page with the name '${name}' stops the build`, async () => {
    const page = await readPage('README', await writePages({ README: `xref:${name}.adoc[Safety]` }));
    assert.throws(() => findTopicNames(page), /can only have/);
  });
}
