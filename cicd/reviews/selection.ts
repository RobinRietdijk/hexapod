/** Decides what the reviewer may see of the repo. */

/** What explains the choices in this project, or gives Claude instructions. The reviewer must judge without knowing it. */
const HIDDEN_PATHS = [/(^|\/)CLAUDE(\.local)?\.md$/, /(^|\/)\.claude\//, /^documents\/project\//];

/** Returns whether the reviewer may see a file. */
export function isVisible(filePath: string): boolean {
  return !HIDDEN_PATHS.some(hiddenPath => hiddenPath.test(filePath));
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
