/** Checks the pages with specs, prints the problems and fails when there are any. */
import { fileExists, readPages } from '../repository.ts';
import { checkLinks, checkSpecs, countSpecs, SPEC_FOLDER } from './specs.ts';

const pages = readPages(SPEC_FOLDER);
const problems = [
  ...checkSpecs(pages),
  ...[...pages].flatMap(([pagePath, pageText]) => checkLinks(pagePath, pageText, fileExists)),
];
for (const { pagePath, message } of problems) console.log(`${pagePath}: ${message}`);
console.log(`${pages.size} pages, ${countSpecs(pages)} specs, ${problems.length} problems`);
process.exitCode = problems.length > 0 ? 1 : 0;
