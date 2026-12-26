/**
 * Builds the web page and the PDF with all specs from the AsciiDoc pages in documents/spec/.
 * They are written to out/spec/. With the option --separate, it also writes a document per topic.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { readPage, readStatuses, SPEC_FOLDER } from './read.ts';
import { renderAllSpecs, renderTopic } from './render.ts';
import { closeBrowser, writePdf } from './pdf.ts';

const OUTPUT_FOLDER = join(SPEC_FOLDER, '../../out/spec');

/** Writes a web page and the PDF made from it, both with the given name. */
async function writeDocument(documentName: string, webPage: string): Promise<void> {
  await mkdir(OUTPUT_FOLDER, { recursive: true });
  await writeFile(join(OUTPUT_FOLDER, `${documentName}.html`), webPage);
  await writePdf(webPage, join(OUTPUT_FOLDER, `${documentName}.pdf`));
}

const main = await readPage('README');
// The table in README.adoc decides which topics are included, and in which order.
const topicLinks = main.overview.subChapters.map(part => part.html).join('').matchAll(/href="([\w-]+)\.html"/g);
const topics = await Promise.all([...topicLinks].map(link => readPage(link[1])));
const statuses = await readStatuses();

await writeDocument('specification', await renderAllSpecs(main, topics, statuses));
if (process.argv.includes('--separate')) {
  for (const topic of topics) {
    await writeDocument(topic.name, await renderTopic(topic, topics, statuses));
  }
}
await closeBrowser();
