/** Checks that apply to every document: links, headings and tone. Each check returns a list of messages. */
import { posix } from 'node:path';
import type { Pages } from './repository.ts';

const INFORMAL = /\b(?:we|us|our|you|your|let's|\w+n't|\w+'(?:re|ll|ve))\b/gi;
const MARKDOWN_OVERVIEW = ['## 1. Document Overview', '### 1.1 Goal of this document', '### 1.2 Document structure'];
const ASCIIDOC_OVERVIEW = ['== Document Overview', '=== Goal of this document', '=== Document structure'];

/** Returns the first group of every place in the text that matches the pattern. */
export function findAll(text: string, pattern: RegExp): string[] {
  return [...text.matchAll(pattern)].map(match => match[1] ?? '');
}

/** Returns whether a link goes to a website instead of a file. */
function isWebLink(link: string): boolean {
  return /^[a-z]+:/.test(link);
}

/** Returns the link names that GitHub gives to the headings of a page. */
function headingNames(text: string): string[] {
  return findAll(text, /^#+ (.+)$/gm).map(heading => heading.toLowerCase().replace(/[^\p{L}\p{N}_\- ]/gu, '').replaceAll(' ', '-'));
}

/** Finds links in a Markdown page to a file or heading that does not exist. */
export function checkLinks(path: string, pages: Pages, exists: (path: string) => boolean): string[] {
  const links = findAll(pages.get(path) ?? '', /\]\(([^)\s]+)\)/g).filter(link => !isWebLink(link));
  return links.flatMap(link => {
    const [file = '', heading] = link.split('#');
    const target = file ? posix.join(posix.dirname(path), file) : path;
    if (!exists(target)) return [`broken link: ${link}`];
    const missing = heading && target.endsWith('.md') && !headingNames(pages.get(target) ?? '').includes(heading);
    return missing ? [`link to a missing heading: ${link}`] : [];
  });
}

/** Finds links in an AsciiDoc page to a file or chapter that does not exist. */
export function checkSpecLinks(path: string, text: string, exists: (path: string) => boolean): string[] {
  const files = findAll(text, /(?:xref|link):([^[\s]+)\[/g).filter(link => !isWebLink(link));
  const chapters = findAll(text, /<<([^,>]+)/g);
  return [
    ...files.filter(file => !exists(posix.join(posix.dirname(path), file))).map(file => `broken link: ${file}`),
    ...chapters.filter(name => !text.includes(`[#${name}]\n`)).map(name => `link to a missing chapter: ${name}`),
  ];
}

/** Finds missing headings of the Document Overview. */
export function checkOverview(path: string, text: string): string[] {
  const headings = path.endsWith('.adoc') ? ASCIIDOC_OVERVIEW : MARKDOWN_OVERVIEW;
  return headings.filter(heading => !text.includes(`\n${heading}\n`)).map(heading => `missing heading: ${heading}`);
}

/** Finds chapters and sub-chapters in a Markdown page without the right number. */
export function checkNumbers(text: string): string[] {
  const problems: string[] = [];
  let chapter = 0;
  let subChapter = 0;
  for (const [, level, heading = ''] of text.matchAll(/^(##|###) (.+)$/gm)) {
    if (level === '##') {
      chapter += 1;
      subChapter = 0;
    } else {
      subChapter += 1;
    }
    const number = level === '##' ? `${chapter}.` : `${chapter}.${subChapter}`;
    if (!heading.startsWith(`${number} `)) problems.push(`'${heading}' must have number ${number}`);
  }
  return problems;
}

/** Finds informal words outside quotes and code. */
export function checkTone(text: string): string[] {
  const ownWords = text.replace(/"[^"\n]*"|`[^`\n]*`/g, '');
  return (ownWords.match(INFORMAL) ?? []).map(word => `informal word: ${word}`);
}
