/** Checks the pages with specs: the format of every spec, and everything the build of the spec document relies on. */
import { posix } from 'node:path';
import type { Pages } from '../repository.ts';

export const SPEC_FOLDER = 'documents/spec';
/** The page with the table of all topics and the list of statuses. */
export const INDEX_PATH = `${SPEC_FOLDER}/README.adoc`;
const ALLOWED_STATUSES = ['new', 'active', 'changed', 'dropped'];
const OVERVIEW_NAME = 'document-overview';
const OVERVIEW_HEADING = `[#${OVERVIEW_NAME}]\n== Document Overview\n`;
const OVERVIEW_SUBHEADINGS = ['=== Goal of this document', '=== Document structure'];
const SPEC_PATTERN = new RegExp(
  String.raw`^\[id=(?<code>\S+?),status=(?<status>\w+),revision=(?<revision>\d{4}-\d\d-\d\d),parents="(?<parents>[^"]*)"\]
=== \k<code>: \S.*

\S.*

(?:(?!\.History).*\n)+?
\.History
\[%collapsible\]
====
(?<history>(?:\d{4}-\d\d-\d\d:: .+\n)+)====$`,
  'gm',
);

/** A mistake on a page. */
export interface Problem {
  pagePath: string;
  message: string;
}

/** One spec that follows the template. */
interface Spec {
  pagePath: string;
  code: string;
  status: string;
  /** The date of the last change. */
  revision: string;
  /** The codes of the overarching specs. */
  parentCodes: string[];
  /** The lines with a date and a change. */
  history: string;
}

/** One row in the table of topics on the index page. */
interface Topic {
  pageFileName: string;
  title: string;
  /** The middle part of the codes of its specs, such as MOVE. */
  topicCode: string;
}

/** Returns what the first group of the pattern matches, for every match in the text. */
function findFirstGroups(text: string, pattern: RegExp): string[] {
  return [...text.matchAll(pattern)].map(match => match[1] ?? '');
}

/** Returns every value that is in the list more than once. */
function findDuplicates(values: string[]): string[] {
  return [...new Set(values.filter((value, index) => values.indexOf(value) !== index))];
}

/** Returns whether a date, written as YYYY-MM-DD, exists. */
function isExistingDate(dateText: string): boolean {
  const date = new Date(`${dateText}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(dateText);
}

/** Returns the specs on one page that follow the template. */
function readSpecsOnPage(pagePath: string, pageText: string): Spec[] {
  return [...pageText.matchAll(SPEC_PATTERN)].map(({ groups = {} }) => ({
    pagePath,
    code: groups.code ?? '',
    status: groups.status ?? '',
    revision: groups.revision ?? '',
    parentCodes: (groups.parents ?? '').split(/,\s*/).filter(parentCode => parentCode !== ''),
    history: groups.history ?? '',
  }));
}

/** Returns the codes in the headings of all specs on a page, also of specs that do not follow the template. */
function findSpecCodes(pageText: string): string[] {
  return findFirstGroups(pageText, /^=== (HEX\.[^:\s]+)/gm);
}

/** Returns the text of the first chapter of a page. */
function firstChapter(pageText: string): string {
  return pageText.split(/^== /m)[1] ?? '';
}

/** Returns the rows in the table of topics on the index page. */
function readTopics(indexText: string): Topic[] {
  const rows = indexText.matchAll(/^\| xref:([^[]+)\[(.+)\]\n\| .+\n\| `(\w+)`$/gm);
  return [...rows].map(([, pageFileName = '', title = '', topicCode = '']) => ({ pageFileName, title, topicCode }));
}

/** Finds mistakes in one spec. */
function checkSpec(spec: Spec): string[] {
  const historyDates = findFirstGroups(spec.history, /^([\d-]+)::/gm);
  const impossibleDates = [...new Set([spec.revision, ...historyDates])].filter(dateText => !isExistingDate(dateText));
  const messages = impossibleDates.map(dateText => `date ${dateText} does not exist`);
  if (!ALLOWED_STATUSES.includes(spec.status)) messages.push(`unknown status '${spec.status}'`);
  return messages.map(message => `${spec.code}: ${message}`);
}

/** Finds a missing title or Document Overview, and text before the overview, which the build leaves out. */
function checkStartOfPage(pageText: string): string[] {
  const messages: string[] = [];
  if (!/^= \S/.test(pageText)) messages.push('the first line must be the title of the page');
  const textWithoutGitHubNote = pageText.replace(/^ifdef::.*?^endif::\[\]$/gms, '');
  const [textBeforeOverview = '', textAfterOverview] = textWithoutGitHubNote.split(OVERVIEW_HEADING);
  if (textAfterOverview === undefined || /^==+ /m.test(textBeforeOverview)) {
    messages.push(`the Document Overview must be the first chapter, with the name [#${OVERVIEW_NAME}]`);
  } else if (/^(?!= |:\w+: )\S/m.test(textBeforeOverview)) {
    messages.push('text before the Document Overview is not shown in the document');
  }
  const missingSubheadings = OVERVIEW_SUBHEADINGS.filter(subheading => !pageText.includes(`\n${subheading}\n`));
  return [...messages, ...missingSubheadings.map(subheading => `missing heading: ${subheading}`)];
}

/** Finds chapters without a name, and text directly under a chapter heading, which the build leaves out. */
function checkChapters(pageText: string): string[] {
  const messages: string[] = [];
  const chapters = pageText.matchAll(/^(.*)\n== (.+)\n\s*(.*)/gm);
  for (const [, lineAbove = '', chapterTitle, firstLine = ''] of chapters) {
    if (!/^\[#[\w-]+\]$/.test(lineAbove)) {
      messages.push(`chapter '${chapterTitle}' has no name, such as [#name], on the line above it`);
    }
    if (!/^(=== |\[id=)/.test(firstLine)) {
      messages.push(`text directly under chapter '${chapterTitle}' is not shown in the document`);
    }
  }
  return messages;
}

/** Finds headings of specs without their code or at the wrong level. */
function checkSpecHeadings(pageText: string): string[] {
  const messages: string[] = [];
  for (const [, specCode, nextLine = ''] of pageText.matchAll(/^\[id=([^,\]]+).*\]\n(.*)/gm)) {
    if (!nextLine.startsWith(`=== ${specCode}: `)) {
      messages.push(`${specCode}: the next line must be '=== ${specCode}: Short description'`);
    }
  }
  const codesAtWrongLevel = findFirstGroups(pageText, /^(?:==|====+) (HEX\.[^:\s]+)/gm);
  return [...messages, ...codesAtWrongLevel.map(specCode => `${specCode}: the heading of a spec must start with ===`)];
}

/** Finds mistakes that only a page of a topic can have, such as a title that differs from the table on the index page. */
function checkTopicPage(pagePath: string, pageText: string, topics: Topic[]): string[] {
  const topic = topics.find(({ pageFileName }) => pageFileName === posix.basename(pagePath));
  if (!topic) return [`not in the table of ${INDEX_PATH}`];
  const messages: string[] = [];
  if (!pageText.startsWith(`= ${topic.title}\n`)) {
    messages.push(`the title must be '${topic.title}', as in the table of ${INDEX_PATH}`);
  }
  if (!/^:goal: \S/m.test(pageText)) messages.push("no goal under the title, such as ':goal: how the robot must move'");
  if (findSpecCodes(firstChapter(pageText)).length > 0) {
    messages.push('a spec in the Document Overview is not shown in the document');
  }
  const allowedCode = new RegExp(`^HEX\\.${topic.topicCode}\\.\\d{3}$`);
  const wrongCodes = findSpecCodes(pageText).filter(specCode => !allowedCode.test(specCode));
  return [...messages, ...wrongCodes.map(code => `${code}: a code on this page must look like HEX.${topic.topicCode}.001`)];
}

/** Finds mistakes on the index page: in its links to the topics and its list of statuses. */
function checkIndexPage(indexText: string, topics: Topic[]): string[] {
  const linkedFileNames = findFirstGroups(firstChapter(indexText), /xref:([^[]+)\[/g);
  const messages = findDuplicates(linkedFileNames).map(fileName => `more than one link to ${fileName} in the Document Overview`);
  for (const fileName of new Set(linkedFileNames)) {
    if (!topics.some(({ pageFileName }) => pageFileName === fileName)) {
      messages.push(`the row of ${fileName} in the table must have a title, a topic and a code`);
    }
  }
  const listedStatuses = findFirstGroups(indexText, /^(\w.*?):: /gm).map(status => status.toLowerCase()).join(', ');
  const expectedStatuses = ALLOWED_STATUSES.join(', ');
  if (listedStatuses !== expectedStatuses) {
    messages.push(`the only list with '::' must be the statuses ${expectedStatuses}, but it has: ${listedStatuses}`);
  }
  if (findSpecCodes(indexText).length > 0) messages.push('a spec must be on the page of its topic');
  return messages;
}

/** Finds names that two chapters in the document with all specs share. */
function checkChapterNames(pages: Pages): Problem[] {
  const namesInDocument = [...pages].flatMap(([pagePath, pageText]) => {
    const chapterNames = findFirstGroups(pageText, /^\[#([\w-]+)\]\n== /gm);
    if (pagePath === INDEX_PATH) return chapterNames;
    // Of a topic, the document leaves out the Document Overview, and the name of a chapter that is the only one.
    const namesAfterOverview = chapterNames.filter(chapterName => chapterName !== OVERVIEW_NAME);
    const topicName = posix.basename(pagePath, '.adoc');
    return namesAfterOverview.length > 1 ? [topicName, ...namesAfterOverview] : [topicName];
  });
  return findDuplicates(namesInDocument).map(chapterName => ({
    pagePath: INDEX_PATH,
    message: `two chapters in the document have the name '${chapterName}'`,
  }));
}

/** Finds active overarching specs with a spec below them that is new or changed. */
function checkOverarchingSpecs(specs: Spec[]): Problem[] {
  const activeSpecs = specs.filter(spec => spec.status === 'active');
  const unfinishedSpecs = specs.filter(spec => spec.status === 'new' || spec.status === 'changed');
  return activeSpecs.flatMap(activeSpec => {
    const unfinishedChildren = unfinishedSpecs.filter(spec => spec.parentCodes.includes(activeSpec.code));
    return unfinishedChildren.map(child => ({
      pagePath: activeSpec.pagePath,
      message: `${activeSpec.code}: can't be active, because ${child.code} is ${child.status}`,
    }));
  });
}

/** Finds codes that are used twice, and specs that do not follow the template. */
function checkSpecCodes(pages: Pages, specs: Spec[]): Problem[] {
  const problems: Problem[] = [];
  const earlierCodes = new Set<string>();
  for (const [pagePath, pageText] of pages) {
    for (const specCode of findSpecCodes(pageText)) {
      if (earlierCodes.has(specCode)) problems.push({ pagePath, message: `${specCode}: code is used twice` });
      earlierCodes.add(specCode);
      const followsTemplate = specs.some(spec => spec.pagePath === pagePath && spec.code === specCode);
      if (!followsTemplate) {
        problems.push({ pagePath, message: `${specCode}: does not follow the template in ${INDEX_PATH}` });
      }
    }
  }
  return problems;
}

/** Finds overarching specs that do not exist. */
function checkParentCodes(pages: Pages, specs: Spec[]): Problem[] {
  const existingCodes = [...pages.values()].flatMap(findSpecCodes);
  return specs.flatMap(({ pagePath, code, parentCodes }) => {
    const missingCodes = parentCodes.filter(parentCode => !existingCodes.includes(parentCode));
    return missingCodes.map(missingCode => ({ pagePath, message: `${code}: ${missingCode} does not exist` }));
  });
}

/** Returns the codes of all specs above a spec: its overarching specs, the overarching specs of those, and so on. */
function findCodesAbove(startSpec: Spec, specs: Spec[]): Set<string> {
  const codesAbove = new Set(startSpec.parentCodes);
  // A code that is added during the loop also gets its turn, and a code that is already in the set is not added again.
  for (const codeAbove of codesAbove) {
    const specAbove = specs.find(spec => spec.code === codeAbove);
    specAbove?.parentCodes.forEach(parentCode => codesAbove.add(parentCode));
  }
  return codesAbove;
}

/** Finds specs that are above themselves, directly or through other specs. */
function checkParentLoops(specs: Spec[]): Problem[] {
  const specsInLoop = specs.filter(spec => findCodesAbove(spec, specs).has(spec.code));
  return specsInLoop.map(({ pagePath, code }) => ({
    pagePath,
    message: `${code}: its overarching specs lead back to itself`,
  }));
}

/** Finds links on a page to a file or chapter that does not exist. */
export function checkLinks(pagePath: string, pageText: string, fileExists: (filePath: string) => boolean): Problem[] {
  const isWebAddress = (link: string) => /^[a-z]+:/.test(link);
  const pathFromMainFolder = (link: string) => posix.join(posix.dirname(pagePath), link);
  const fileLinks = findFirstGroups(pageText, /(?:xref|link):([^[\s]+)\[/g).filter(link => !isWebAddress(link));
  const brokenLinks = fileLinks.filter(link => !fileExists(pathFromMainFolder(link)));
  const linkedChapters = findFirstGroups(pageText, /<<([^,>]+)/g);
  const missingChapters = linkedChapters.filter(chapterName => !pageText.includes(`[#${chapterName}]\n`));
  return [
    ...brokenLinks.map(link => ({ pagePath, message: `broken link: ${link}` })),
    ...missingChapters.map(chapterName => ({ pagePath, message: `link to a missing chapter: ${chapterName}` })),
  ];
}

/** Returns the number of different codes on the pages. */
export function countSpecs(pages: Pages): number {
  return new Set([...pages.values()].flatMap(findSpecCodes)).size;
}

/** Finds all mistakes in the pages, which must include the index page. */
export function checkSpecs(pages: Pages): Problem[] {
  const topics = readTopics(pages.get(INDEX_PATH) ?? '');
  const specs = [...pages].flatMap(([pagePath, pageText]) => readSpecsOnPage(pagePath, pageText));
  const pageProblems = [...pages].flatMap(([pagePath, pageText]) => {
    const isIndexPage = pagePath === INDEX_PATH;
    const messages = [
      ...checkStartOfPage(pageText),
      ...checkChapters(pageText),
      ...checkSpecHeadings(pageText),
      ...(isIndexPage ? checkIndexPage(pageText, topics) : checkTopicPage(pagePath, pageText, topics)),
    ];
    return messages.map(message => ({ pagePath, message }));
  });
  return [
    ...pageProblems,
    ...specs.flatMap(spec => checkSpec(spec).map(message => ({ pagePath: spec.pagePath, message }))),
    ...checkSpecCodes(pages, specs),
    ...checkParentCodes(pages, specs),
    ...checkParentLoops(specs),
    ...checkChapterNames(pages),
    ...checkOverarchingSpecs(specs),
  ];
}
