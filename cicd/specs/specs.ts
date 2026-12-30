/** Checks the pages with specs: the format of every spec, and everything the build of the spec document relies on. */
import { posix } from 'node:path';
import type { Pages } from './repository.ts';

export const SPEC_FOLDER = 'documents/spec';
/** The page with the checks that people do, for specs that no test can prove. */
export const CHECKS_PATH = 'documents/project/checks.md';
/** Folders and types of files that have no tests of the robot. A mark in them is only an example, such as in a README or the annotation itself. */
export const PLACES_WITHOUT_TESTS = ['documents', '.claude', 'cicd/specs', 'cicd/spec-document', 'crates/spec-annotation', '*.md', '*.adoc'];
/** The page with the table of all topics and the list of statuses. */
export const INDEX_PATH = `${SPEC_FOLDER}/README.adoc`;
const ALLOWED_STATUSES = ['new', 'active', 'changed', 'dropped'];
/** The notes that only the website of the repo shows. The document leaves them out. */
const HOST_NOTES = /^ifdef::.*?^endif::\[\]$/gms;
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

/** Returns the text of a page after its first chapter. */
function textAfterOverview(pageText: string): string {
  return pageText.split(/^== /m).slice(2).join('== ');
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
  const textWithoutHostNotes = pageText.replace(HOST_NOTES, '');
  const [textBeforeOverview = '', textAfterOverview] = textWithoutHostNotes.split(OVERVIEW_HEADING);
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
  const chapters = pageText.matchAll(/^(.*)\n== (.+)\n(?=\s*(.*(?:\n.*)?))/gm);
  for (const [, lineAbove = '', chapterTitle, firstLines = ''] of chapters) {
    if (!/^\[#[\w-]+\]$/.test(lineAbove)) {
      messages.push(`chapter '${chapterTitle}' has no name, such as [#name], on the line above it`);
    }
    // A chapter can be empty, such as that of a topic without specs yet. The next lines are then the start of another chapter, or nothing.
    if (!/^(=== |\[id=|\[#[\w-]+\]\n={2,3} |== |$)/.test(firstLines)) {
      messages.push(`text directly under chapter '${chapterTitle}' is not shown in the document`);
    }
  }
  return messages;
}

/** Finds specs with the code of another project, and headings of specs without their code or at the wrong level. */
function checkSpecHeadings(pageText: string): string[] {
  const messages: string[] = [];
  for (const [, specCode, nextLine = ''] of pageText.matchAll(/^\[id=([^,\]]+).*\]\n(.*)/gm)) {
    if (specCode?.startsWith('HEX.') === false) {
      messages.push(`${specCode}: the code of a spec must start with 'HEX.', or the document does not show it as a spec`);
    }
    if (!nextLine.startsWith(`=== ${specCode}: `)) {
      messages.push(`${specCode}: the next line must be '=== ${specCode}: Short description'`);
    }
  }
  const codesAtWrongLevel = findFirstGroups(pageText, /^(?:==|====+) (HEX\.[^:\s]+)/gm);
  return [...messages, ...codesAtWrongLevel.map(specCode => `${specCode}: the heading of a spec must start with ===`)];
}

/** Returns whether a part of the text of a spec is an item of a list. */
function isListItem(block: string): boolean {
  return /^\s*(?:[*-]+|\.+|\d+\.) \S|^\S.*:: ?/.test(block);
}

/** Returns the demand of a spec, the list that is a part of it when the demand ends with a colon, and the blocks below them. */
function splitDemand(specText: string) {
  const [demand = '', ...blocksBelow] = specText.trim().split(/\n{2,}/);
  // The colon can be inside bold or italic text.
  const endsWithColon = /:[*_]*$/.test(demand);
  // The history always ends the list, because it isn't an item.
  const listLength = endsWithColon ? blocksBelow.findIndex(block => !isListItem(block)) : 0;
  return { demand, endsWithColon, list: blocksBelow.slice(0, listLength), description: blocksBelow.slice(listLength) };
}

/** Finds a demand on more than one line, without *must* or *must not*, or with a colon but no list, and a list of a demand without a description below it. */
function checkDemand(specText: string): string[] {
  const { demand, endsWithColon, list, description } = splitDemand(specText);
  const messages: string[] = [];
  if (demand.includes('\n')) messages.push('the demand must be on one line, with an empty line below it');
  if (!/\*must(?: not)?\*/i.test([demand, ...list].join('\n'))) {
    messages.push('the demand must have the word *must* or *must not*, between stars');
  }
  if (endsWithColon && list.length === 0) messages.push('a demand that ends with a colon must have a list below it');
  if (list.length > 0 && description[0]?.startsWith('.History')) messages.push('there is no description below the list of the demand');
  return messages;
}

/** Finds text after the history of a spec, and headings below its start. The document shows both in the wrong place. */
function checkSpecContents(pageText: string): string[] {
  const messages: string[] = [];
  // The text of a spec ends at the next spec or chapter. A sub-chapter belongs above the first spec.
  const specTexts = pageText.matchAll(/^=== (HEX\.[^:\s]+).*\n([\s\S]*?)(?=^\[id=|^(?:\[#.*\]\n)?== |(?![\s\S]))/gm);
  for (const [, specCode, specText = ''] of specTexts) {
    messages.push(...checkDemand(specText).map(message => `${specCode}: ${message}`));
    for (const heading of findFirstGroups(specText, /^={3,} (?!HEX\.)(.+)/gm)) {
      messages.push(`${specCode}: the heading '${heading}' below the start of a spec is shown in the wrong place. Sub-chapters go above the first spec`);
    }
    const textAfterHistory = specText.split(/^\.History\n\[%collapsible\]\n====\n[\s\S]*?^====$/m)[1] ?? '';
    // The document leaves out lines that start with //, because they are comments.
    if (/^(?!\/\/).*\S/m.test(textAfterHistory)) messages.push(`${specCode}: text after the history is shown in the wrong place`);
  }
  return messages;
}

/** Finds mistakes that only a page of a topic can have, such as a title that differs from the table on the index page. */
function checkTopicPage(pagePath: string, pageText: string, topics: Topic[]): string[] {
  const topic = topics.find(({ pageFileName }) => pageFileName === posix.basename(pagePath));
  if (!topic) return [`not in the table of ${INDEX_PATH}`];
  const messages: string[] = [];
  if (!pageText.startsWith(`= ${topic.title}\n`)) {
    messages.push(`the title must be '${topic.title}', as in the table of ${INDEX_PATH}`);
  }
  if (!/^:goal: \S/m.test(pageText)) messages.push("no goal under the title, such as ':goal: how the product must be protected'");
  // A topic can be without specs, but not because a mistake hides them.
  if (findSpecCodes(pageText).length === 0 && /^\.History$|\bstatus=|^=.*\bHEX\.\w+\.\d/m.test(textAfterOverview(pageText))) {
    messages.push(`no specs found, but the page has parts of one. Compare it with the template in ${INDEX_PATH}`);
  }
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
  for (const fileName of new Set(linkedFileNames)) {
    if (!/^[\w-]+\.adoc$/.test(fileName)) {
      messages.push(`the name of ${fileName} can only have letters without accents, digits, - and _ before .adoc`);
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

/** Finds links in the text to specs that do not exist. */
function checkSpecLinks(pages: Pages): Problem[] {
  const existingCodes = [...pages.values()].flatMap(findSpecCodes);
  return [...pages].flatMap(([pagePath, pageText]) => {
    const missingCodes = findFirstGroups(pageText, /<<(HEX\.[^,>]+)/g).filter(specCode => !existingCodes.includes(specCode));
    return missingCodes.map(missingCode => ({ pagePath, message: `link to a missing spec: ${missingCode}` }));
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

/** Finds links to a file or chapter that does not exist, and links and images that do not work in the built document. Links to specs are not checked. */
export function checkLinks(pagePath: string, pageText: string, fileExists: (filePath: string) => boolean): Problem[] {
  const isWebAddress = (link: string) => /^[a-z]+:/.test(link);
  const pathFromMainFolder = (link: string) => posix.join(posix.dirname(pagePath), link);
  const findFileLinks = (text: string) => findFirstGroups(text, /((?:xref|link):[^[\s]+)\[/g)
    .map(link => ({ isPageLink: /^xref:.*\.adoc$/.test(link), path: link.replace(/^(?:xref|link):/, '') }))
    .filter(({ path }) => !isWebAddress(path));
  const isInSpecFolder = (link: string) => pathFromMainFolder(link).startsWith(`${SPEC_FOLDER}/`);
  const brokenLinks = findFileLinks(pageText).filter(({ path }) => !fileExists(pathFromMainFolder(path)));
  // The document is one file, so only links to the pages in it work there.
  const linksInDocument = findFileLinks(pageText.replace(HOST_NOTES, '')).filter(({ path }) => fileExists(pathFromMainFolder(path)));
  const deadLinks = linksInDocument.filter(({ isPageLink, path }) => !isPageLink || !isInSpecFolder(path));
  const images = findFirstGroups(pageText, /image::?([^:[\s](?:[^[\n]*[^[\s])?)\[/g).filter(image => !isWebAddress(image));
  const outsideImages = images.filter(image => !isInSpecFolder(image));
  const missingImages = images.filter(image => isInSpecFolder(image) && !fileExists(pathFromMainFolder(image)));
  const linkedChapters = findFirstGroups(pageText, /<<(?!HEX\.)([^,>]+)/g);
  const missingChapters = linkedChapters.filter(chapterName => !pageText.includes(`[#${chapterName}]\n`));
  return [
    ...brokenLinks.map(({ path }) => ({ pagePath, message: `broken link: ${path}` })),
    ...deadLinks.map(({ path }) => ({ pagePath, message: `link that does not work in the document, which needs xref: to a page with specs, or a web address: ${path}` })),
    ...outsideImages.map(image => ({ pagePath, message: `image outside ${SPEC_FOLDER}, which the build cannot read: ${image}` })),
    ...missingImages.map(image => ({ pagePath, message: `missing image: ${image}` })),
    ...missingChapters.map(chapterName => ({ pagePath, message: `link to a missing chapter: ${chapterName}` })),
  ];
}

/** Returns the codes of specs right after each mark. More codes can follow each other, also on the next lines, with only symbols in between. */
function readTestedCodes(fileText: string, testMarks: string[]): string[] {
  const textsAfterMarks = testMarks.flatMap(testMark => fileText.split(testMark).slice(1));
  const codeLists = textsAfterMarks.map(textAfterMark => textAfterMark.match(/^(?:\W*HEX\.\w+\.\w+)+/)?.[0] ?? '');
  return codeLists.flatMap(codeList => findFirstGroups(codeList, /(HEX\.\w+\.\w+)/g));
}

/** Returns the codes of specs in the headings of the written checks. */
function readCheckedCodes(checksText: string): string[] {
  return findFirstGroups(checksText, /^(#+ .*)$/gm).flatMap(heading => findFirstGroups(heading, /(HEX\.\w+\.\w+)/g));
}

/** Finds active specs without a test or written check, and tests and checks of specs that do not exist. */
export function checkProof(pages: Pages, checksText: string, testFiles: Pages, testMarks: string[]): Problem[] {
  const existingCodes = [...pages.values()].flatMap(findSpecCodes);
  const provenCodes = [
    ...readCheckedCodes(checksText).map(specCode => ({ pagePath: CHECKS_PATH, specCode })),
    ...[...testFiles].flatMap(([pagePath, fileText]) => readTestedCodes(fileText, testMarks).map(specCode => ({ pagePath, specCode }))),
  ];
  const activeSpecs = [...pages].flatMap(([pagePath, pageText]) => readSpecsOnPage(pagePath, pageText)).filter(spec => spec.status === 'active');
  const specsWithoutProof = activeSpecs.filter(spec => !provenCodes.some(({ specCode }) => specCode === spec.code));
  const unknownCodes = provenCodes.filter(({ specCode }) => !existingCodes.includes(specCode));
  return [
    ...specsWithoutProof.map(({ pagePath, code }) => ({
      pagePath,
      message: `${code}: is active, but has no test with a mark from cicd/specs/test-marks.ts, and no written check in ${CHECKS_PATH}`,
    })),
    ...unknownCodes.map(({ pagePath, specCode }) => ({ pagePath, message: `proves ${specCode}, which does not exist` })),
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
      ...checkSpecContents(pageText),
      ...(isIndexPage ? checkIndexPage(pageText, topics) : checkTopicPage(pagePath, pageText, topics)),
    ];
    return messages.map(message => ({ pagePath, message }));
  });
  return [
    ...pageProblems,
    ...specs.flatMap(spec => checkSpec(spec).map(message => ({ pagePath: spec.pagePath, message }))),
    ...checkSpecCodes(pages, specs),
    ...checkParentCodes(pages, specs),
    ...checkSpecLinks(pages),
    ...checkParentLoops(specs),
    ...checkChapterNames(pages),
    ...checkOverarchingSpecs(specs),
  ];
}
