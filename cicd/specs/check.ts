/** Checks the pages with specs, prints the problems and fails when there are any. */
import { createHash } from 'node:crypto';
import { posix } from 'node:path';
import { fileExists, listFiles, readPages, readTextFile } from './repository.ts';
import { checkLinks, checkSpecs, countSpecs, SPEC_FOLDER, type Problem } from './specs.ts';

const BUILD_FOLDER = `${SPEC_FOLDER}/build`;
const WEB_PAGE_PATH = `${SPEC_FOLDER}/specification.html`;

/** Orders two files by their name, without their folder. */
function compareFileNames(firstPath: string, secondPath: string): number {
  return posix.basename(firstPath) < posix.basename(secondPath) ? -1 : 1;
}

/** Finds out whether the web page with all specs was built from the current files. The build puts their fingerprint in it. */
function checkWebPageIsCurrent(): Problem[] {
  const buildFilePatterns = ['ts', 'js', 'css', 'json', 'svg'].map(extension => `${BUILD_FOLDER}/*.${extension}`);
  const sourcePaths = listFiles(`${SPEC_FOLDER}/*.adoc`, ...buildFilePatterns).sort(compareFileNames);
  const hash = createHash('sha256');
  for (const sourcePath of sourcePaths) hash.update(readTextFile(sourcePath));
  const fingerprint = hash.digest('hex');
  if (readTextFile(WEB_PAGE_PATH).includes(fingerprint)) return [];
  return [{ pagePath: WEB_PAGE_PATH, message: 'out of date, run: pnpm build-spec' }];
}

const pages = readPages(SPEC_FOLDER);
const problems = [
  ...checkSpecs(pages),
  ...[...pages].flatMap(([pagePath, pageText]) => checkLinks(pagePath, pageText, fileExists)),
  ...checkWebPageIsCurrent(),
];
for (const { pagePath, message } of problems) console.log(`${pagePath}: ${message}`);
console.log(`${pages.size} pages, ${countSpecs(pages)} specs, ${problems.length} problems`);
process.exitCode = problems.length > 0 ? 1 : 0;
