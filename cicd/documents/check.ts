/** Checks all documents in the repo, prints the problems and fails when there are any. */
import { createHash } from 'node:crypto';
import { posix } from 'node:path';
import { checkLinks, checkNumbers, checkOverview, checkSpecLinks, checkTone } from './pages.ts';
import { exists, listFiles, readContent, readPages, readSpecPagesOnMain, type Pages, type Problem } from './repository.ts';
import { checkChanges, checkSpecs, countSpecs, SPEC_FOLDER } from './specs.ts';

/** Finds the general mistakes on one page. Only the pages in documents/ have rules for their headings and tone. */
function checkPage(path: string, pages: Pages): Problem[] {
  const text = pages.get(path) ?? '';
  const messages = path.endsWith('.adoc') ? checkSpecLinks(path, text, exists) : checkLinks(path, pages, exists);
  if (path.startsWith('documents/')) {
    messages.push(...checkTone(text));
    if (path !== 'documents/README.md') messages.push(...checkOverview(path, text), ...checkNumbers(text));
  }
  return messages.map(message => ({ path, message }));
}

/** Finds out whether the built spec document is made from the current text. */
function checkSpecDocument(): Problem[] {
  const build = `${SPEC_FOLDER}/build`;
  const sources = listFiles(`${SPEC_FOLDER}/*.adoc`, ...['ts', 'js', 'css', 'json', 'svg'].map(type => `${build}/*.${type}`));
  const hash = createHash('sha256');
  const byName = (a: string, b: string) => (posix.basename(a) < posix.basename(b) ? -1 : 1);
  for (const source of sources.sort(byName)) hash.update(readContent(source));
  const path = `${SPEC_FOLDER}/specification.html`;
  if (readContent(path).includes(hash.digest('hex'))) return [];
  return [{ path, message: `out of date, run: npm run build --prefix ${build}` }];
}

const pages = readPages();
const specPages: Pages = new Map([...pages].filter(([path]) => path.endsWith('.adoc')));
const problems = [
  ...checkSpecs(specPages),
  ...checkChanges(readSpecPagesOnMain(SPEC_FOLDER), specPages),
  ...checkSpecDocument(),
  ...[...pages.keys()].flatMap(path => checkPage(path, pages)),
];
for (const { path, message } of problems) console.log(`${path}: ${message}`);
console.log(`${pages.size} pages, ${countSpecs(specPages)} specs, ${problems.length} problems`);
process.exitCode = problems.length ? 1 : 0;
