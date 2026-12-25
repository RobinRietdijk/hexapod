/** Reads the AsciiDoc pages. All text in the results is HTML. */
import { join } from 'node:path';
import { loadFile, type AbstractBlock, type ListItem } from '@asciidoctor/core';

export const SPEC_FOLDER = join(import.meta.dirname, '..');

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

/** Loads the AsciiDoc page with the given name, without its extension. */
function load(name: string) {
  return loadFile(join(SPEC_FOLDER, `${name}.adoc`), { safe: 'safe' });
}

/** Returns the value, or stops the build when it is missing in the text. */
function required(value: string | null | undefined, name: string): string {
  if (value == null) throw new Error(`${name} is missing`);
  return value;
}

/** Converts blocks of AsciiDoc to HTML, one text per block. */
function toHtml(blocks: AbstractBlock[]): Promise<string[]> {
  return Promise.all(blocks.map(block => block.convert()));
}

/** Reads one spec. The first block is the spec, the last is the history, and everything between is the description. */
async function readSpec(section: AbstractBlock): Promise<Spec> {
  const blocks = await toHtml(section.getBlocks());
  const code = required(section.getId(), 'The code of a spec');
  const attribute = (name: string) => required(section.getAttribute(name), `${code}: ${name}`);
  return {
    code,
    title: required(section.getTitle(), `${code}: the title`).replace(`${code}: `, ''),
    status: attribute('status'),
    revision: attribute('revision'),
    parents: attribute('parents').split(/,\s*/).filter(Boolean),
    text: blocks[0],
    description: blocks.slice(1, -1).join(''),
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

/** Reads the page with the given name, without its extension. */
export async function readPage(name: string): Promise<Page> {
  const document = await load(name);
  const [overview, ...chapters] = await Promise.all(document.getSections().map(readChapter));
  return { name, title: required(document.getTitle(), `The title of ${name}`), goal: document.getAttribute('goal', ''), overview, chapters };
}

/** Reads the statuses and their meaning from the list in README.adoc. */
export async function readStatuses(): Promise<Statuses> {
  const [list] = (await load('README')).findBy({ context: 'dlist' });
  // The types of Asciidoctor do not say that this kind of list has pairs of terms and a meaning.
  const items = (list as unknown as { getItems(): [ListItem[], ListItem][] }).getItems();
  return new Map(items.map(([[term], meaning]) => {
    const status = required(term.getText(), 'The name of a status').toLowerCase();
    return [status, required(meaning.getText(), `The meaning of ${status}`)];
  }));
}
