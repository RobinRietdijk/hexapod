/** Checks the pages with specs: the format of every spec, and everything the build of the spec document relies on. */
import { posix } from 'node:path';
import type { Pages, Problem } from './repository.ts';

export const SPEC_FOLDER = 'documents/spec';
export const INDEX = `${SPEC_FOLDER}/README.adoc`;
const STATUSES = ['new', 'active', 'changed', 'dropped'];
const OVERVIEW_HEADINGS = ['=== Goal of this document', '=== Document structure'];
const OVERVIEW = '[#document-overview]\n== Document Overview\n';
const SPEC = new RegExp(
  String.raw`^\[id=(?<code>\S+?),status=(?<status>\w+),revision=(?<revision>\d{4}-\d\d-\d\d),parents="(?<parents>[^"]*)"\]
=== \k<code>: (?<title>\S.*)

(?<text>\S.*)

(?<description>(?:(?!\.History).*\n)+?)
\.History
\[%collapsible\]
====
(?<history>(?:\d{4}-\d\d-\d\d:: .+\n)+)====$`,
  'gm',
);

/** One spec, as it is written on its page. */
interface Spec {
  path: string;
  code: string;
  status: string;
  revision: string;
  parents: string[];
  title: string;
  text: string;
  description: string;
  history: string;
}

/** One row in the table of topics on the index page. */
interface Topic {
  file: string;
  title: string;
  code: string;
}

/** Returns the first group of every place in the text that matches the pattern. */
function findAll(text: string, pattern: RegExp): string[] {
  return [...text.matchAll(pattern)].map(match => match[1] ?? '');
}

/** Returns the specs on a page that follow the template. */
function specsOn(path: string, text: string): Spec[] {
  return [...text.matchAll(SPEC)].map(({ groups = {} }) => {
    const part = (name: string) => groups[name] ?? '';
    return {
      path,
      code: part('code'),
      status: part('status'),
      revision: part('revision'),
      parents: part('parents').split(/,\s*/).filter(Boolean),
      title: part('title'),
      text: part('text'),
      description: part('description'),
      history: part('history'),
    };
  });
}

/** Returns the specs on all pages that follow the template. */
function allSpecs(pages: Pages): Spec[] {
  return [...pages].flatMap(([path, text]) => specsOn(path, text));
}

/** Returns the codes in the headings of the specs on a page, also of specs that do not follow the template. */
function codesOn(text: string): string[] {
  return findAll(text, /^=== (HEX\.[^:\s]+)/gm);
}

/** Returns every value that is in the list more than once. */
function duplicates(values: string[]): string[] {
  return [...new Set(values.filter((value, index) => values.indexOf(value) !== index))];
}

/** Returns whether a date, written as YYYY-MM-DD, exists. */
function isDate(text: string): boolean {
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
}

/** Finds mistakes in one spec. */
function checkSpec(spec: Spec): string[] {
  const dates = findAll(spec.history, /^([\d-]+)::/gm);
  const problems: string[] = [];
  if (!spec.text.includes('*must')) problems.push('no must in the spec');
  if (!STATUSES.includes(spec.status)) problems.push(`unknown status '${spec.status}'`);
  if (spec.revision !== dates[0]) problems.push(`revision ${spec.revision} is not at the top of the history`);
  problems.push(...dates.filter(date => !isDate(date)).map(date => `date ${date} does not exist`));
  if (spec.parents.includes(spec.code)) problems.push('is its own overarching spec');
  return problems.map(problem => `${spec.code}: ${problem}`);
}

/** Finds everything on a page that the build leaves out of the document or shows in the wrong place. */
function checkStructure(page: string): string[] {
  const problems: string[] = [];
  if (!/^= \S/.test(page)) problems.push('the first line must be the title of the page');
  const text = page.replace(/^ifdef::.*?^endif::\[\]$/gms, '');
  const start = text.split(OVERVIEW)[0] ?? '';
  if (start === text || /^==+ /m.test(start)) {
    problems.push('the Document Overview must be the first chapter, with the name [#document-overview]');
  } else if (/^(?!= |:\w+: )\S/m.test(start)) {
    problems.push('text before the Document Overview is not shown in the document');
  }
  const missing = OVERVIEW_HEADINGS.filter(heading => !text.includes(`\n${heading}\n`));
  problems.push(...missing.map(heading => `missing heading: ${heading}`));
  for (const [, name = '', title, nextLine = ''] of text.matchAll(/^(.*)\n== (.+)\n\s*(.*)/gm)) {
    if (!/^\[#[\w-]+\]$/.test(name)) problems.push(`chapter '${title}' has no name, such as [#name], on the line above it`);
    if (!/^(=== |\[id=)/.test(nextLine)) problems.push(`text directly under chapter '${title}' is not shown in the document`);
  }
  for (const [, code, heading = ''] of text.matchAll(/^\[id=([^,\]]+).*\]\n(.*)/gm)) {
    if (!heading.startsWith(`=== ${code}: `)) problems.push(`${code}: the next line must be '=== ${code}: Short description'`);
  }
  for (const code of findAll(text, /^(?:==|====+) (HEX\.[^:\s]+)/gm)) {
    problems.push(`${code}: the heading of a spec must start with ===`);
  }
  return problems;
}

/** Finds links on a page to a file or chapter that does not exist. */
export function checkLinks(path: string, text: string, exists: (path: string) => boolean): Problem[] {
  const files = findAll(text, /(?:xref|link):([^[\s]+)\[/g).filter(link => !/^[a-z]+:/.test(link));
  const chapters = findAll(text, /<<([^,>]+)/g);
  return [
    ...files.filter(file => !exists(posix.join(posix.dirname(path), file))).map(file => `broken link: ${file}`),
    ...chapters.filter(name => !text.includes(`[#${name}]\n`)).map(name => `link to a missing chapter: ${name}`),
  ].map(message => ({ path, message }));
}

/** Returns the rows in the table of topics on the index page. */
function topicsIn(index: string): Topic[] {
  const rows = index.matchAll(/^\| xref:([^[]+)\[(.+)\]\n\| .+\n\| `(\w+)`$/gm);
  return [...rows].map(([, file = '', title = '', code = '']) => ({ file, title, code }));
}

/** Finds mistakes on the page of one topic. */
function checkTopic(path: string, text: string, topics: Topic[]): string[] {
  const topic = topics.find(row => row.file === posix.basename(path));
  if (!topic) return [`not in the table of ${INDEX}`];
  const problems: string[] = [];
  if (!text.startsWith(`= ${topic.title}\n`)) problems.push(`the title must be '${topic.title}', as in the table of ${INDEX}`);
  if (!/^:goal: \S/m.test(text)) problems.push("no goal under the title, such as ':goal: how the robot must move'");
  const overview = text.split(/^== /m)[1] ?? '';
  if (codesOn(overview).length) problems.push('a spec in the Document Overview is not shown in the document');
  const expected = new RegExp(`^HEX\\.${topic.code}\\.\\d{3}$`);
  for (const code of codesOn(text)) {
    if (!expected.test(code)) problems.push(`${code}: a code on this page must look like HEX.${topic.code}.001`);
  }
  return problems;
}

/** Finds mistakes on the index page: in its links to the topics and its list of statuses. */
function checkIndex(index: string, topics: Topic[]): string[] {
  const links = findAll(index.split(/^== /m)[1] ?? '', /xref:([^[]+)\[/g);
  const problems = duplicates(links).map(file => `more than one link to ${file} in the Document Overview`);
  for (const file of new Set(links)) {
    if (!topics.some(topic => topic.file === file)) {
      problems.push(`the row of ${file} in the table must have a title, a topic and a code`);
    }
  }
  const statuses = findAll(index, /^(\w.*?):: /gm).map(status => status.toLowerCase());
  if (statuses.join() !== STATUSES.join()) {
    problems.push(`the only list with '::' must be the statuses ${STATUSES.join(', ')}, but it has: ${statuses.join(', ')}`);
  }
  if (codesOn(index).length) problems.push('a spec must be on the page of its topic');
  return problems;
}

/** Finds names that two chapters in the document with all specs share. */
function checkChapterNames(pages: Pages): Problem[] {
  const names = [...pages].flatMap(([path, text]) => {
    const chapters = findAll(text, /^\[#([\w-]+)\]\n== /gm);
    if (path === INDEX) return chapters;
    // Of a topic, the document leaves out the Document Overview, and the name of a chapter that is the only one.
    const shown = chapters.filter(name => name !== 'document-overview');
    return [posix.basename(path, '.adoc'), ...(shown.length > 1 ? shown : [])];
  });
  return duplicates(names).map(name => ({ path: INDEX, message: `two chapters in the document have the name '${name}'` }));
}

/** Finds active specs with a spec below them that is new or changed. */
function checkOverarching(specs: Spec[]): Problem[] {
  return specs.filter(parent => parent.status === 'active').flatMap(parent => {
    const unfinished = specs.filter(spec => spec.parents.includes(parent.code) && ['new', 'changed'].includes(spec.status));
    return unfinished.map(({ code, status }) => ({
      path: parent.path,
      message: `${parent.code}: can't be active, because ${code} is ${status}`,
    }));
  });
}

/** Finds codes that are used twice, that do not follow the template, or that do not exist. */
function checkCodes(pages: Pages, specs: Spec[]): Problem[] {
  const problems: Problem[] = [];
  const known = new Set<string>();
  for (const [path, text] of pages) {
    for (const code of codesOn(text)) {
      if (known.has(code)) problems.push({ path, message: `${code}: code is used twice` });
      known.add(code);
      if (!specs.some(spec => spec.path === path && spec.code === code)) {
        problems.push({ path, message: `${code}: does not follow the template in ${INDEX}` });
      }
    }
  }
  for (const { path, code, parents } of specs) {
    const missing = parents.filter(parent => !known.has(parent));
    problems.push(...missing.map(parent => ({ path, message: `${code}: ${parent} does not exist` })));
  }
  return problems;
}

/** Returns the number of different codes on the pages. */
export function countSpecs(pages: Pages): number {
  return new Set([...pages.values()].flatMap(codesOn)).size;
}

/** Finds all mistakes in the pages with specs, which include the index page. */
export function checkSpecs(pages: Pages): Problem[] {
  const index = pages.get(INDEX) ?? '';
  const topics = topicsIn(index);
  const specs = allSpecs(pages);
  const messages = (path: string, text: string) => [
    ...checkStructure(text),
    ...(path === INDEX ? checkIndex(text, topics) : checkTopic(path, text, topics)),
    ...specsOn(path, text).flatMap(checkSpec),
  ];
  return [
    ...[...pages].flatMap(([path, text]) => messages(path, text).map(message => ({ path, message }))),
    ...checkCodes(pages, specs),
    ...checkChapterNames(pages),
    ...checkOverarching(specs),
  ];
}

/** Finds specs that were removed, or changed without a line in their history. */
export function checkChanges(oldPages: Pages, newPages: Pages): Problem[] {
  const newSpecs = allSpecs(newPages);
  const newCodes = new Set([...newPages.values()].flatMap(codesOn));
  return allSpecs(oldPages).flatMap(old => {
    if (!newCodes.has(old.code)) {
      return [{ path: SPEC_FOLDER, message: `${old.code}: was removed. Keep it, with the status dropped` }];
    }
    const spec = newSpecs.find(({ code }) => code === old.code);
    if (!spec || spec.history !== old.history) return [];
    const parts = ['title', 'text', 'description', 'parents'] as const;
    const changed = parts.filter(part => String(spec[part]) !== String(old[part]));
    if (!changed.length) return [];
    return [{ path: spec.path, message: `${old.code}: the ${changed.join(' and ')} changed, but the history did not` }];
  });
}
