/** Checks the pages with specs and the proof that active specs are met, prints the problems and fails when there are any. */
import { fileExists, readFilesWith, readPages, readTextFile } from './repository.ts';
import { checkLinks, checkProof, checkSpecs, CHECKS_PATH, countSpecs, PLACES_WITHOUT_TESTS, SPEC_FOLDER } from './specs.ts';
import { TEST_MARKS } from './test-marks.ts';

const pages = readPages(SPEC_FOLDER);
const checksText = fileExists(CHECKS_PATH) ? readTextFile(CHECKS_PATH) : '';
const testFiles = readFilesWith(TEST_MARKS, PLACES_WITHOUT_TESTS);
const problems = [
  ...checkSpecs(pages),
  ...checkProof(pages, checksText, testFiles, TEST_MARKS),
  ...[...pages].flatMap(([pagePath, pageText]) => checkLinks(pagePath, pageText, fileExists)),
];
for (const { pagePath, message } of problems) console.log(`${pagePath}: ${message}`);
console.log(`${pages.size} pages, ${countSpecs(pages)} specs, ${problems.length} problems`);
process.exitCode = problems.length > 0 ? 1 : 0;
