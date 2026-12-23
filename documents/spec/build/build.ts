/**
 * Builds the web page and the PDF with all specs from the AsciiDoc pages in documents/spec/.
 * With the option --separate, it also writes a document per topic to out/spec/.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { readPage, readStatuses, SPEC_FOLDER } from './read.ts';
import { renderAllSpecs, renderTopic } from './render.ts';
import { closeBrowser, writePdf } from './pdf.ts';

const SEPARATE_FOLDER = join(SPEC_FOLDER, '../../out/spec');

/** Writes a web page and the PDF made from it, both with the given name. */
async function writeDocument(folder: string, name: string, html: string): Promise<void> {
  await mkdir(folder, { recursive: true });
  await writeFile(join(folder, `${name}.html`), html);
  await writePdf(html, join(folder, `${name}.pdf`));
}

const main = await readPage('README');
// The table in README.adoc decides which topics are included, and in which order.
const topicLinks = main.overview.subChapters.map(part => part.html).join('').matchAll(/href="([\w-]+)\.html"/g);
const topics = await Promise.all([...topicLinks].map(link => readPage(link[1])));
const statuses = await readStatuses();

const allSpecs = await renderAllSpecs(main, topics, statuses);
await writeDocument(SPEC_FOLDER, 'specification', allSpecs);
if (process.argv.includes('--separate')) {
  await writeDocument(SEPARATE_FOLDER, 'specification', allSpecs);
  for (const topic of topics) {
    await writeDocument(SEPARATE_FOLDER, topic.name, await renderTopic(topic, topics, statuses));
  }
}
await closeBrowser();
