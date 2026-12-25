/** Checks the pages with specs, prints the problems and fails when there are any. */
import { createHash } from 'node:crypto';
import { posix } from 'node:path';
import { exists, listFiles, readContent, readSpecPages, readSpecPagesOnMain, type Problem } from './repository.ts';
import { checkChanges, checkLinks, checkSpecs, countSpecs, SPEC_FOLDER } from './specs.ts';

/** Finds out whether the built spec document is made from the current text. */
function checkSpecDocument(): Problem[] {
  const build = `${SPEC_FOLDER}/build`;
  const sources = listFiles(`${SPEC_FOLDER}/*.adoc`, ...['ts', 'js', 'css', 'json', 'svg'].map(type => `${build}/*.${type}`));
  const hash = createHash('sha256');
  const byName = (a: string, b: string) => (posix.basename(a) < posix.basename(b) ? -1 : 1);
  for (const source of sources.sort(byName)) hash.update(readContent(source));
  const path = `${SPEC_FOLDER}/specification.html`;
  if (readContent(path).includes(hash.digest('hex'))) return [];
  return [{ path, message: 'out of date, run: pnpm build-spec' }];
}

const pages = readSpecPages(SPEC_FOLDER);
const problems = [
  ...checkSpecs(pages),
  ...[...pages].flatMap(([path, text]) => checkLinks(path, text, exists)),
  ...checkChanges(readSpecPagesOnMain(SPEC_FOLDER), pages),
  ...checkSpecDocument(),
];
for (const { path, message } of problems) console.log(`${path}: ${message}`);
console.log(`${pages.size} pages, ${countSpecs(pages)} specs, ${problems.length} problems`);
process.exitCode = problems.length ? 1 : 0;
