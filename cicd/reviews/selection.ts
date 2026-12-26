/** Decides which reviews a pull request gets, and which files each reviewer may see. */
import { basename, extname } from 'node:path/posix';
import { removeCodeBlocks, type ChangedFile } from '../repository.ts';

/**
 * - cold-read: can a stranger understand the code?
 * - spec-check: is the code correct, and does it do what the specs say?
 * - spec-read: are the specs themselves clear and complete?
 */
export type ReviewName = 'cold-read' | 'spec-check' | 'spec-read';

const CODE_EXTENSIONS = ['.rs', '.py', '.ts', '.js', '.css'];
const CODE_FILE_NAMES = ['Cargo.toml', 'package.json', 'tsconfig.json'];

/** Returns whether a file is code or a test, outside the folders that explain the project or instruct Claude. */
export function isCode(filePath: string): boolean {
  if (/(^|\/)\.claude\/|^documents\/project\//.test(filePath)) return false;
  if (/^\.github\/workflows\/[^/]+\.yml$/.test(filePath)) return true;
  return CODE_EXTENSIONS.includes(extname(filePath)) || CODE_FILE_NAMES.includes(basename(filePath));
}

/** Returns whether a file is a page with specs, or the page that explains their format. */
export function isSpecPage(filePath: string): boolean {
  return /^documents\/spec\/[^/]+\.adoc$/.test(filePath);
}

/** Returns the reviews for a pull request that changes these files. */
export function chooseReviews(changedFiles: ChangedFile[]): ReviewName[] {
  const reviewNames: ReviewName[] = [];
  if (changedFiles.some(({ filePath }) => isCode(filePath))) reviewNames.push('cold-read', 'spec-check');
  if (changedFiles.some(({ filePath }) => isSpecPage(filePath))) reviewNames.push('spec-read');
  return reviewNames;
}

/** Returns whether the reviewer may see a file. Everything that is not code or a page with specs is hidden from all reviewers. */
export function isVisible(reviewName: ReviewName, filePath: string): boolean {
  if (reviewName === 'cold-read') return isCode(filePath);
  if (reviewName === 'spec-read') return isSpecPage(filePath);
  return isCode(filePath) || isSpecPage(filePath);
}

/**
 * Returns a page with specs without the history of each spec, which contains the reasons for earlier choices.
 *
 * Empty lines take its place, so that the line numbers in a review are right.
 */
function removeHistory(pageText: string): string {
  return pageText.replace(/^\.History\n\[%collapsible\]\n====\n.*?^====$/gms, history => history.replace(/.+/g, ''));
}

/** Returns the text of a file as the reviewers see it. Only pages with specs differ from the real file. */
export function makeVisibleText(filePath: string, fileText: string): string {
  return isSpecPage(filePath) ? removeHistory(fileText) : fileText;
}

/** Returns the text of every spec on a page, by its code. The history is left out, and so is the template of a spec. */
function readSpecTexts(pageText: string): Map<string, string> {
  const startOfSpecOrChapter = /^(?=\[id=|\[#[\w-]+\]\n== )/m;
  const pageParts = removeHistory(removeCodeBlocks(pageText)).split(startOfSpecOrChapter);
  const specTexts = pageParts.filter(pagePart => pagePart.startsWith('[id='));
  return new Map(specTexts.map(specText => [/^\[id=([^,\]]+)/.exec(specText)?.[1] ?? '', specText.trim()]));
}

/** Returns the text of a page without its specs, their history and empty lines. */
function readTextOutsideSpecs(pageText: string): string {
  let remainingText = removeHistory(pageText);
  for (const specText of readSpecTexts(pageText).values()) remainingText = remainingText.replace(specText, () => '');
  return remainingText.replace(/\n+/g, '\n').trim();
}

/** Returns what differs between two versions of a page: the codes of the specs, and whether other text changed. */
export function describePageChanges(oldPageText: string, newPageText: string): string[] {
  const oldSpecTexts = readSpecTexts(oldPageText);
  const newSpecTexts = readSpecTexts(newPageText);
  const newOrChangedCodes = [...newSpecTexts.keys()].filter(code => newSpecTexts.get(code) !== oldSpecTexts.get(code));
  const deletedCodes = [...oldSpecTexts.keys()].filter(code => !newSpecTexts.has(code));
  const isOtherTextChanged = readTextOutsideSpecs(oldPageText) !== readTextOutsideSpecs(newPageText);
  return [
    ...newOrChangedCodes,
    ...deletedCodes.map(code => `${code} (deleted)`),
    ...(isOtherTextChanged ? ['text outside the specs'] : []),
  ];
}
