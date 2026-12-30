/** Reads the AsciiDoc pages. All text in the results is HTML. */
import { join } from 'node:path';
import { loadFile, type AbstractBlock, type ListItem } from '@asciidoctor/core';

export const SPEC_FOLDER = join(import.meta.dirname, '../../documents/spec');

/** One spec. */
export interface Spec {
  code: string;
  title: string;
  status: string;
  revision: string;
  parents: string[];
  text: string;
  description: string;
  history: string;
}

/** A part of a chapter that is not a spec. */
export interface SubChapter {
  title: string;
  html: string;
}

/** A chapter with its sub-chapters or its specs. */
export interface Chapter {
  id: string;
  title: string;
  subChapters: SubChapter[];
  specs: Spec[];
}

/** One AsciiDoc page. */
export interface Page {
  name: string;
  title: string;
  goal: string;
  /** The first chapter: the Document Overview. */
  overview: Chapter;
  /** The chapters after the Document Overview. */
  chapters: Chapter[];
}

/** The meaning of each status, by its name in lower case. */
export type Statuses = Map<string, string>;

/** Loads the AsciiDoc page with the given name, without its extension, from a folder. Its images are put inside the HTML, so that the web page is one file. */
function load(name: string, folder: string) {
  return loadFile(join(folder, `${name}.adoc`), { safe: 'safe', attributes: { 'data-uri': '' } });
}

/** Returns the value, or stops the build when it is missing in the text. */
function required(value: string | null | undefined, name: string): string {
  if (value == null) throw new Error(`${name} is missing`);
  return value;
}

/** How an image starts in the HTML when it is still the small text file that Git LFS puts in its place. */
const IMAGE_NOT_DOWNLOADED = `base64,${Buffer.from('version https://git-l').toString('base64')}`;

/** Converts blocks of AsciiDoc to HTML, one text per block. Stops the build when an image in them is missing. */
async function toHtml(blocks: AbstractBlock[]): Promise<string[]> {
  const htmlOfBlocks = await Promise.all(blocks.map(block => block.convert()));
  if (htmlOfBlocks.some(html => html.includes(IMAGE_NOT_DOWNLOADED))) {
    throw new Error("An image in the specs is not downloaded yet. Run 'git lfs pull' first.");
  }
  // Asciidoctor leaves the content of an image empty when it can't read the file.
  if (htmlOfBlocks.some(html => html.includes('base64,"'))) {
    throw new Error("An image in the specs can't be found. Run 'pnpm -C cicd check-specs' to see which one.");
  }
  return htmlOfBlocks;
}

/** Returns whether the demand, the first block of a spec, goes on in the block below it: a list after a colon. */
function hasListInDemand(blocks: AbstractBlock[], demandHtml: string): boolean {
  const isList = ['ulist', 'olist', 'dlist'].includes(blocks[1]?.getContext());
  return isList && demandHtml.replace(/<[^>]+>/g, '').trim().endsWith(':');
}

/** Reads one spec. It starts with the demand, the last block is the history, and everything between is the description. */
async function readSpec(section: AbstractBlock): Promise<Spec> {
  const code = required(section.getId(), 'The code of a spec');
  if (section.getBlocks().at(-1)?.getTitle() !== 'History') {
    throw new Error(`${code}: the history must be the last part of a spec, and a spec can't have headings`);
  }
  const blocks = await toHtml(section.getBlocks());
  const demandCount = hasListInDemand(section.getBlocks(), blocks[0]) ? 2 : 1;
  const attribute = (name: string) => required(section.getAttribute(name), `${code}: ${name}`);
  return {
    code,
    title: required(section.getTitle(), `${code}: the title`).replace(`${code}: `, ''),
    status: attribute('status'),
    revision: attribute('revision'),
    parents: attribute('parents').split(/,\s*/).filter(Boolean),
    text: blocks.slice(0, demandCount).join(''),
    description: blocks.slice(demandCount, -1).join(''),
    history: blocks[blocks.length - 1],
  };
}

/** Reads one chapter. A part with a code as its name is a spec, every other part is a sub-chapter. */
async function readChapter(section: AbstractBlock): Promise<Chapter> {
  const isSpec = (part: AbstractBlock) => part.getId()?.startsWith('HEX.');
  const parts = section.getSections();
  return {
    id: required(section.getId(), 'The name of a chapter'),
    title: required(section.getTitle(), 'The title of a chapter'),
    subChapters: await Promise.all(
      parts.filter(part => !isSpec(part)).map(async part => ({
        title: required(part.getTitle(), 'The title of a sub-chapter'),
        html: (await toHtml(part.getBlocks())).join('\n'),
      })),
    ),
    specs: await Promise.all(parts.filter(isSpec).map(readSpec)),
  };
}

/** Reads the page with the given name, without its extension. The tests read their pages from another folder. */
export async function readPage(name: string, folder = SPEC_FOLDER): Promise<Page> {
  const document = await load(name, folder);
  const [overview, ...chapters] = await Promise.all(document.getSections().map(readChapter));
  return { name, title: required(document.getTitle(), `The title of ${name}`), goal: document.getAttribute('goal', ''), overview, chapters };
}

/**
 * Returns the names of the topic pages, in the order in which the Document Overview of README.adoc links to them.
 * Stops the build when a name has a symbol that does not work in a link, because that topic would be left out.
 */
export function findTopicNames(main: Page): string[] {
  const overviewHtml = main.overview.subChapters.map(part => part.html).join('');
  const names = [...overviewHtml.matchAll(/href="(?![a-z]+:)([^"#]+)\.html"/g)].map(link => link[1]);
  const wrongName = names.find(name => !/^[\w-]+$/.test(name));
  if (wrongName) throw new Error(`The page name '${wrongName}' can only have letters without accents, digits, - and _`);
  return names;
}

/** Reads the statuses and their meaning from the list in README.adoc. */
export async function readStatuses(): Promise<Statuses> {
  const [list] = (await load('README', SPEC_FOLDER)).findBy({ context: 'dlist' });
  // The types of Asciidoctor do not say that this kind of list has pairs of terms and a meaning.
  const items = (list as unknown as { getItems(): [ListItem[], ListItem][] }).getItems();
  return new Map(items.map(([[term], meaning]) => {
    const status = required(term.getText(), 'The name of a status').toLowerCase();
    return [status, required(meaning.getText(), `The meaning of ${status}`)];
  }));
}
