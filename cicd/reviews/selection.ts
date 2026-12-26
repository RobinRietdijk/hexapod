/** Decides which reviews a pull request gets, and which files each reviewer may see. */
import { basename, extname } from 'node:path/posix';
import type { ChangedFile } from '../repository.ts';

export type ReviewName = 'cold-read' | 'spec-check' | 'spec-read';

const CODE_EXTENSIONS = ['.rs', '.py', '.ts', '.js'];
const CODE_FILE_NAMES = ['Cargo.toml', 'package.json'];

/** Returns whether a file is code or a test. Everything that is not on this list stays hidden from the reviewers. */
export function isCode(filePath: string): boolean {
  if (filePath.startsWith('.claude/')) return false;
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

/** Returns whether the reviewer may see a file. */
export function isVisible(reviewName: ReviewName, filePath: string): boolean {
  if (reviewName === 'cold-read') return isCode(filePath);
  if (reviewName === 'spec-read') return isSpecPage(filePath);
  return isCode(filePath) || isSpecPage(filePath);
}

/** Returns a page with specs without the history of each spec, which contains the reasons for earlier choices. */
export function removeHistory(pageText: string): string {
  return pageText.replace(/^\.History\n\[%collapsible\]\n====\n.*?^====\n?/gms, '');
}

/** Returns the text of every spec on a page, by its code. The history is left out. */
function readSpecTexts(pageText: string): Map<string, string> {
  const specTexts = removeHistory(pageText).split(/^(?=\[id=)/m).slice(1);
  return new Map(specTexts.map(specText => [/^\[id=([^,\]]+)/.exec(specText)?.[1] ?? '', specText.trim()]));
}

/** Returns the codes of the specs that are new on a page or have another text than before. */
export function findChangedSpecCodes(oldPageText: string, newPageText: string): string[] {
  const oldSpecTexts = readSpecTexts(oldPageText);
  const newSpecTexts = readSpecTexts(newPageText);
  return [...newSpecTexts.keys()].filter(specCode => newSpecTexts.get(specCode) !== oldSpecTexts.get(specCode));
}
