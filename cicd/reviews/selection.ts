/** Decides which pull requests Claude reviews, and what it may see of the repo. */
import { extname } from 'node:path/posix';

/** What explains the choices in this project, or gives Claude instructions. The reviewer must judge without knowing it. */
const HIDDEN_PATHS = [/(^|\/)CLAUDE(\.local)?\.md$/, /(^|\/)\.claude\//, /^documents\/project\//];

/** Files that say little or nothing as text, such as drawings and generated files. They don't start a review. */
const EXTENSIONS_WITHOUT_REVIEW = [
  '.md', '.png', '.jpg', '.svg', '.stl', '.3mf', '.step', '.blend', '.zip', '.woff2',
];

/** Returns whether the reviewer may see a file. */
export function isVisible(filePath: string): boolean {
  return !HIDDEN_PATHS.some(hiddenPath => hiddenPath.test(filePath));
}

/** Returns whether a pull request that changes these files gets a review: not when it only changes READMEs, images and the like. */
export function needsReview(changedFilePaths: string[]): boolean {
  return changedFilePaths.some(filePath => isVisible(filePath) && !EXTENSIONS_WITHOUT_REVIEW.includes(extname(filePath)));
}

/**
 * Returns the text of a file as the reviewer sees it.
 *
 * Only a page with specs differs from the real file: empty lines replace the history of each spec, which contains the reasons for
 * earlier choices. The line numbers stay the same.
 */
export function makeVisibleText(filePath: string, fileText: string): string {
  if (!/^documents\/spec\/[^/]+\.adoc$/.test(filePath)) return fileText;
  return fileText.replace(/^\.History\n\[%collapsible\]\n====\n.*?^====$/gms, history => history.replace(/.+/g, ''));
}
