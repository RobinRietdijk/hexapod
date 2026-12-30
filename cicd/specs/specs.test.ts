/** Tests for specs.ts. Every test puts one mistake in a small set of correct pages. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { removeCodeBlocks, type Pages } from './repository.ts';
import { checkLinks, checkProof, checkSpecs, CHECKS_PATH, countSpecs, INDEX_PATH, SPEC_FOLDER, type Problem } from './specs.ts';

const PRODUCT_PATH = `${SPEC_FOLDER}/product.adoc`;
const SAFETY_PATH = `${SPEC_FOLDER}/safety.adoc`;

const INDEX_TEXT = `= Specification

[#document-overview]
== Document Overview

=== Goal of this document

This document contains all specs.

=== Document structure

|===
| Chapter | Topic | Code

| xref:product.adoc[Product]
| The product as a whole
| \`PROD\`

| xref:safety.adoc[Safety]
| Protection of people
| \`SAFE\`
|===

=== Status of a spec

New:: Not yet built.
Active:: Met.
Changed:: Must be updated.
Dropped:: No longer applicable.

[#format]
== Format

=== Template

----
=== HEX.TOPIC.001: Short description
----
`;

/** Returns the text of a topic page with one spec. The parent code is the code of its overarching spec. */
function createTopicPage(title: string, specCode: string, parentCode: string): string {
  return `= ${title}
:goal: what the product must do

[#document-overview]
== Document Overview

=== Goal of this document

This document defines {goal}.

=== Document structure

The format is defined in xref:README.adoc[Specification].

[#specs]
== Specs

[id=${specCode},status=new,revision=2026-01-02,parents="${parentCode}"]
=== ${specCode}: Stop

The product *must* stop.

The reason for the spec.

.History
[%collapsible]
====
2026-01-02:: Changed the text
2026-01-01:: First version
====
`;
}

/** Returns a small set of pages without mistakes. */
function createCorrectPages(): Pages {
  return new Map([
    [INDEX_PATH, removeCodeBlocks(INDEX_TEXT)],
    [PRODUCT_PATH, createTopicPage('Product', 'HEX.PROD.001', '')],
    [SAFETY_PATH, createTopicPage('Safety', 'HEX.SAFE.001', 'HEX.PROD.001')],
  ]);
}

/** Returns the pages with one text on one page replaced, and stops when the page does not have the old text. */
function replaceOnPage(pages: Pages, pagePath: string, oldText: string, newText: string): Pages {
  const pageText = pages.get(pagePath) ?? '';
  assert.ok(pageText.includes(oldText), `'${oldText}' is not on ${pagePath}`);
  return new Map(pages).set(pagePath, pageText.replace(oldText, () => newText));
}

/** Returns the spec on one of the correct pages, up to the end of the page. */
function readSpecText(pagePath: string): string {
  const pageText = createCorrectPages().get(pagePath) ?? '';
  return pageText.slice(pageText.indexOf('[id='));
}

/** Checks that replacing one text in the correct pages gives a problem with the expected message, or a part of it. */
function assertProblem(pagePath: string, oldText: string, newText: string, expectedMessage: string): void {
  const messages = checkSpecs(replaceOnPage(createCorrectPages(), pagePath, oldText, newText)).map(problem => problem.message);
  assert.ok(
    messages.some(message => message.includes(expectedMessage)),
    `expected '${expectedMessage}', got: ${messages.join('; ')}`,
  );
}

test('correct pages have no problems', () => {
  assert.deepEqual(checkSpecs(createCorrectPages()), []);
});

test('every spec is counted', () => {
  assert.equal(countSpecs(createCorrectPages()), 2);
});

test('text before the Document Overview is a problem', () => {
  assertProblem(SAFETY_PATH, '[#document-overview]', 'Text.\n\n[#document-overview]', 'text before the Document Overview');
});

test('text directly under a chapter heading is a problem', () => {
  assertProblem(SAFETY_PATH, '== Specs\n', '== Specs\n\nText.\n', "text directly under chapter 'Specs'");
});

test('a table with a name directly under a chapter heading is a problem', () => {
  assertProblem(SAFETY_PATH, '== Specs\n', '== Specs\n\n[#limits]\n|===\n| a\n|===\n', "text directly under chapter 'Specs'");
});

test('a chapter without anything in it is not a problem', () => {
  assert.deepEqual(checkSpecs(replaceOnPage(createCorrectPages(), SAFETY_PATH, '[#specs]\n', '[#terms]\n== Terms\n\n[#specs]\n')), []);
});

test('a topic without specs is not a problem', () => {
  assert.deepEqual(checkSpecs(replaceOnPage(createCorrectPages(), SAFETY_PATH, readSpecText(SAFETY_PATH), '')), []);
});

test('a topic with only a spec without its code is a problem', () => {
  const specText = readSpecText(SAFETY_PATH);
  const textWithoutCode = specText.slice(specText.indexOf('=== ')).replace('HEX.SAFE.001: ', '');
  assertProblem(SAFETY_PATH, specText, textWithoutCode, 'no specs found');
});

test('a topic with only a spec with other text before its code is a problem', () => {
  const specText = readSpecText(SAFETY_PATH);
  const textWithOtherHeading = specText.slice(specText.indexOf('=== ')).replace('=== ', '=== The spec ');
  assertProblem(SAFETY_PATH, specText, textWithOtherHeading, 'no specs found');
});

test('a chapter before the Document Overview is a problem', () => {
  assertProblem(SAFETY_PATH, '[#document-overview]', '[#a]\n== A\n\n=== B\n\n[#document-overview]', 'must be the first chapter');
});

test('a missing heading in the Document Overview is a problem', () => {
  assertProblem(SAFETY_PATH, '=== Goal of this document', '=== Goal', 'missing heading: === Goal of this document');
});

test('a chapter without a name is a problem', () => {
  assertProblem(SAFETY_PATH, '[#specs]\n', '', "chapter 'Specs' has no name");
});

test('a chapter name that is used twice is a problem', () => {
  assertProblem(SAFETY_PATH, '[#specs]', '[#format]\n== Rules\n\n=== A\n\n[#specs]', "the name 'format'");
});

test('a page without a title is a problem', () => {
  assertProblem(SAFETY_PATH, '= Safety\n', '', 'the first line must be the title');
});

test('a title that differs from the table is a problem', () => {
  assertProblem(SAFETY_PATH, '= Safety', '= Protection', "the title must be 'Safety'");
});

test('a topic without a goal is a problem', () => {
  assertProblem(SAFETY_PATH, ':goal: what the product must do\n', '', 'no goal');
});

test('a spec without its code in the heading is a problem', () => {
  assertProblem(SAFETY_PATH, '=== HEX.SAFE.001: Stop', '=== Stop', 'the next line must be');
});

test('a spec with a heading of the wrong level is a problem', () => {
  assertProblem(SAFETY_PATH, '=== HEX.SAFE.001', '==== HEX.SAFE.001', 'must start with ===');
});

test('the code of a spec starts with the code of the project', () => {
  const pages = createCorrectPages();
  const specText = (pages.get(SAFETY_PATH) ?? '').split('== Specs\n')[1] ?? '';
  pages.set(SAFETY_PATH, pages.get(SAFETY_PATH) + specText.replaceAll('HEX.SAFE.001', 'OTHER.SAFE.002'));
  const message = "OTHER.SAFE.002: the code of a spec must start with 'HEX.', or the document does not show it as a spec";
  assert.deepEqual(checkSpecs(pages), [{ pagePath: SAFETY_PATH, message }]);
});

test('a spec with the code of another topic is a problem', () => {
  assertProblem(INDEX_PATH, '`SAFE`', '`MOVE`', 'must look like HEX.MOVE.001');
});

test('a spec in the Document Overview is a problem', () => {
  assertProblem(SAFETY_PATH, '[#specs]\n== Specs\n\n', '', 'in the Document Overview is not shown');
});

test('a spec on the index page is a problem', () => {
  assertProblem(INDEX_PATH, '=== Template', '=== HEX.PROD.002: Go', 'must be on the page of its topic');
});

test('a page that is not in the table is a problem', () => {
  assertProblem(INDEX_PATH, 'xref:safety.adoc', 'xref:other.adoc', 'not in the table');
});

test('two links to one page in the Document Overview are a problem', () => {
  assertProblem(INDEX_PATH, '=== Document structure', 'See xref:safety.adoc[Safety].', 'more than one link to safety.adoc');
});

for (const pageFileName of ['safety rules.adoc', 'sécurité.adoc', 'safety.v2.adoc']) {
  test(`the page name '${pageFileName}' is a problem, because the build leaves it out`, () => {
    assertProblem(INDEX_PATH, 'xref:safety.adoc', `xref:${pageFileName}`, `the name of ${pageFileName} can only have`);
  });
}

test('an incomplete row in the table is a problem', () => {
  assertProblem(INDEX_PATH, '| `SAFE`', '| SAFE', 'must have a title, a topic and a code');
});

test('a status with another name on the index page is a problem', () => {
  assertProblem(INDEX_PATH, 'Changed::', 'Modified::', 'must be the statuses');
});

test('another list like the statuses on the index page is a problem', () => {
  assertProblem(INDEX_PATH, '=== Document structure', 'Product:: A machine.', 'must be the statuses');
});

test('an unknown status is a problem', () => {
  assertProblem(SAFETY_PATH, 'status=new', 'status=done', "unknown status 'done'");
});

test('a revision with a date that does not exist is a problem', () => {
  assertProblem(SAFETY_PATH, 'revision=2026-01-02', 'revision=2026-02-30', 'date 2026-02-30 does not exist');
});

test('a date that does not exist in the history is a problem', () => {
  assertProblem(SAFETY_PATH, '2026-01-01::', '2026-02-30::', 'date 2026-02-30 does not exist');
});

test('an overarching spec that does not exist is a problem', () => {
  assertProblem(SAFETY_PATH, 'parents="HEX.PROD.001"', 'parents="HEX.PROD.009"', 'HEX.PROD.009 does not exist');
});

test('a spec that does not follow the template is a problem', () => {
  assertProblem(SAFETY_PATH, '.History', 'History', 'does not follow the template');
});

test('a spec that is its own overarching spec is a problem', () => {
  assertProblem(SAFETY_PATH, 'parents="HEX.PROD.001"', 'parents="HEX.SAFE.001"', 'HEX.SAFE.001: its overarching specs lead back to itself');
});

test('two specs that are above each other are a problem', () => {
  assertProblem(PRODUCT_PATH, 'parents=""', 'parents="HEX.SAFE.001"', 'HEX.SAFE.001: its overarching specs lead back to itself');
});

test('a spec can change without a line in its history', () => {
  const pages = replaceOnPage(createCorrectPages(), SAFETY_PATH, 'revision=2026-01-02', 'revision=2026-01-03');
  assert.deepEqual(checkSpecs(pages), []);
});

test('a link to a spec on another page is not a problem', () => {
  const pages = replaceOnPage(createCorrectPages(), SAFETY_PATH, 'The reason', 'See <<HEX.PROD.001,the product>>. The reason');
  assert.deepEqual(checkSpecs(pages), []);
});

test('a link to a spec that does not exist is a problem', () => {
  assertProblem(SAFETY_PATH, 'The reason', 'See <<HEX.PROD.009,the product>>. The reason', 'link to a missing spec: HEX.PROD.009');
});

test('text after the history of a spec is a problem', () => {
  assertProblem(SAFETY_PATH, 'First version\n====\n', 'First version\n====\n\nA note.\n', 'HEX.SAFE.001: text after the history');
});

test('a comment after the history of a spec is not a problem', () => {
  const pages = replaceOnPage(createCorrectPages(), SAFETY_PATH, 'First version\n====\n', 'First version\n====\n\n// A comment\n');
  assert.deepEqual(checkSpecs(pages), []);
});

test('text after the history is also a problem when an anchor is above it', () => {
  assertProblem(SAFETY_PATH, 'First version\n====\n', 'First version\n====\n\n[#note]\nA note.\n', 'HEX.SAFE.001: text after the history');
});

test('text after the history is also a problem when the description has an anchor', () => {
  const pages = replaceOnPage(createCorrectPages(), SAFETY_PATH, 'The reason', '[#reason]\nThe reason');
  const messages = checkSpecs(replaceOnPage(pages, SAFETY_PATH, 'First version\n====\n', 'First version\n====\n\nA note.\n'));
  assert.deepEqual(messages.map(problem => problem.message), ['HEX.SAFE.001: text after the history is shown in the wrong place']);
});

test('a demand without must is a problem', () => {
  assertProblem(SAFETY_PATH, 'The product *must* stop.', 'The product stops.', 'HEX.SAFE.001: the demand must have the word *must* or *must not*');
});

test('a demand with must not is not a problem', () => {
  assert.deepEqual(checkSpecs(replaceOnPage(createCorrectPages(), SAFETY_PATH, 'The product *must* stop.', 'The product *must not* stop.')), []);
});

test('a demand with must in its list is not a problem', () => {
  const newText = 'When a person comes close:\n\n* the product *must* stop\n\nThe reason';
  assert.deepEqual(checkSpecs(replaceOnPage(createCorrectPages(), SAFETY_PATH, 'The product *must* stop.\n\nThe reason', newText)), []);
});

test('a demand with must only in its description is a problem', () => {
  const newText = 'The product stops.\n\nIt *must* be safe.';
  assertProblem(SAFETY_PATH, 'The product *must* stop.\n\nThe reason for the spec.', newText, 'HEX.SAFE.001: the demand must have the word');
});

test('a demand without must is also a problem when a list in its description has it', () => {
  const newText = 'The product stops.\n\n* It *must* be safe.\n\nThe reason';
  assertProblem(SAFETY_PATH, 'The product *must* stop.\n\nThe reason', newText, 'HEX.SAFE.001: the demand must have the word');
});

test('a demand on more than one line is a problem', () => {
  assertProblem(SAFETY_PATH, 'The product *must* stop.', 'The product *must*\nstop.', 'HEX.SAFE.001: the demand must be on one line');
});

/** The demand and the description of the spec about safety, as they are in the correct pages. */
const DEMAND_AND_REASON = 'The product *must* stop.\n\nThe reason for the spec.';

test('a list below a demand with a colon is not a problem', () => {
  const newText = 'The product *must* have both:\n\n* a lamp\n\n* a tank\n\nThe reason for the spec.';
  assert.deepEqual(checkSpecs(replaceOnPage(createCorrectPages(), SAFETY_PATH, DEMAND_AND_REASON, newText)), []);
});

test('a demand with a colon but without a list is a problem', () => {
  const newText = 'The product *must* have both:\n\nThe reason for the spec.';
  assertProblem(SAFETY_PATH, DEMAND_AND_REASON, newText, 'HEX.SAFE.001: a demand that ends with a colon must have a list');
});

test('a list in the demand without a description below it is a problem', () => {
  assertProblem(SAFETY_PATH, DEMAND_AND_REASON, 'The product *must* have both:\n\n* a lamp\n* a tank', 'HEX.SAFE.001: there is no description');
});

for (const marks of ['===', '====']) {
  test(`a heading with ${marks} inside a spec is a problem`, () => {
    assertProblem(SAFETY_PATH, '.History', `${marks} Terms\n\nText.\n\n.History`, "HEX.SAFE.001: the heading 'Terms' below the start of a spec");
  });
}

test('a sub-chapter after a spec is a problem, because the document shows it above the spec', () => {
  const newText = 'First version\n====\n\n=== Terms\n\nText.\n';
  assertProblem(SAFETY_PATH, 'First version\n====\n', newText, "HEX.SAFE.001: the heading 'Terms' below the start of a spec");
});

test('a sub-chapter above the first spec is not a problem', () => {
  const pages = replaceOnPage(createCorrectPages(), SAFETY_PATH, '== Specs\n', '== Specs\n\n=== Terms\n\nText.\n');
  assert.deepEqual(checkSpecs(pages), []);
});

test('a chapter after a spec is not a problem', () => {
  const newText = 'First version\n====\n\n[#terms]\n== Terms\n\n=== Words\n\nText.\n';
  assert.deepEqual(checkSpecs(replaceOnPage(createCorrectPages(), SAFETY_PATH, 'First version\n====\n', newText)), []);
});

/** Returns the messages about the links on a page with the given text, when only README.adoc, a drawing next to it and the roadmap exist. */
function checkPageLinks(pageText: string): string[] {
  const existingPaths = [INDEX_PATH, `${SPEC_FOLDER}/drawing.pdf`, 'documents/project/roadmap.md'];
  return checkLinks(SAFETY_PATH, pageText, filePath => existingPaths.includes(filePath)).map(problem => problem.message);
}

test('a link to a file that exists is not a problem', () => {
  assert.deepEqual(checkPageLinks('xref:README.adoc[a]'), []);
});

test('a link to a missing file is a problem', () => {
  assert.deepEqual(checkPageLinks('xref:b.adoc[b]'), ['broken link: b.adoc']);
});

const DEAD_LINK = 'link that does not work in the document, which needs xref: to a page with specs, or a web address';

test('a link to a file outside the folder of the specs is a problem', () => {
  assert.deepEqual(checkPageLinks('link:../project/roadmap.md[c]'), [`${DEAD_LINK}: ../project/roadmap.md`]);
});

test('a link to a file that is not a page is a problem', () => {
  assert.deepEqual(checkPageLinks('link:drawing.pdf[c]'), [`${DEAD_LINK}: drawing.pdf`]);
});

test('a link to a page with link instead of xref is a problem', () => {
  assert.deepEqual(checkPageLinks('link:README.adoc[c]'), [`${DEAD_LINK}: README.adoc`]);
});

test('a link to any file is not a problem in a note that the document leaves out', () => {
  assert.deepEqual(checkPageLinks('ifdef::env-website[]\nSee link:../project/roadmap.md[c].\nendif::[]'), []);
});

test('a link to a missing file is also a problem in a note that the document leaves out', () => {
  assert.deepEqual(checkPageLinks('ifdef::env-website[]\nSee link:b.md[b].\nendif::[]'), ['broken link: b.md']);
});

test('a link to a web address is not checked', () => {
  assert.deepEqual(checkPageLinks('link:https://example.com[c]'), []);
});

test('a link to a chapter on the page is not a problem', () => {
  assert.deepEqual(checkPageLinks('[#specs]\n== Specs\n<<specs,Specs>>'), []);
});

test('a link to a spec is not checked as a chapter', () => {
  assert.deepEqual(checkPageLinks('<<HEX.PROD.001,the product>>'), []);
});

test('a link to a missing chapter is a problem', () => {
  assert.deepEqual(checkPageLinks('[#specs]\n== Specs\n<<other,Other>>'), ['link to a missing chapter: other']);
});

/** Returns the messages about the images on a page with the given text, when only documents/spec/a.png and images/a.png exist. */
function checkImages(pageText: string): string[] {
  const isExistingImage = (filePath: string) => [`${SPEC_FOLDER}/a.png`, 'images/a.png'].includes(filePath);
  return checkLinks(SAFETY_PATH, pageText, isExistingImage).map(problem => problem.message);
}

test('an image that exists is not a problem', () => {
  assert.deepEqual(checkImages('image::a.png[A]'), []);
});

test('a missing image on its own line is a problem', () => {
  assert.deepEqual(checkImages('image::b.png[B]'), ['missing image: b.png']);
});

test('a missing image inside a sentence is a problem', () => {
  assert.deepEqual(checkImages('See image:b.png[B] here.'), ['missing image: b.png']);
});

test('a missing image with spaces in its name is a problem', () => {
  assert.deepEqual(checkImages('image::my b 1.png[B]'), ['missing image: my b 1.png']);
});

test('an image outside the folder of the specs is a problem', () => {
  const message = 'image outside documents/spec, which the build cannot read: ../../images/a.png';
  assert.deepEqual(checkImages('image::../../images/a.png[A]'), [message]);
});

test('an image with a web address is not checked', () => {
  assert.deepEqual(checkImages('image::https://example.com/c.png[C]'), []);
});

const TEST_PATH = 'tests/stop';
const MISSING_PROOF = `${SAFETY_PATH}: HEX.SAFE.001: is active, but has no test with a mark from cicd/specs/test-marks.ts, and no written check in ${CHECKS_PATH}`;

/** Returns the messages about proof when HEX.SAFE.001 has a status, with the text of the written checks and of one test file. */
function checkSafetyProof({ status = 'active', checksText = '', testText = '' }): string[] {
  const pages = replaceOnPage(createCorrectPages(), SAFETY_PATH, 'status=new', `status=${status}`);
  const problems = checkProof(pages, checksText, new Map([[TEST_PATH, testText]]), ['@Spec(', '// Spec: ']);
  return problems.map(({ pagePath, message }) => `${pagePath}: ${message}`);
}

test('an active spec without a test or written check is a problem', () => {
  assert.deepEqual(checkSafetyProof({}), [MISSING_PROOF]);
});

for (const status of ['new', 'changed', 'dropped']) {
  test(`a spec with the status ${status} needs no test or written check`, () => {
    assert.deepEqual(checkSafetyProof({ status }), []);
  });
}

test('a test with a mark proves a spec', () => {
  assert.deepEqual(checkSafetyProof({ testText: '@Spec("HEX.SAFE.001")\nvoid stops() {}' }), []);
});

test('a project can have more than one mark', () => {
  assert.deepEqual(checkSafetyProof({ testText: '// Spec: HEX.SAFE.001' }), []);
});

test('one test can prove more than one spec, on more than one line', () => {
  assert.deepEqual(checkSafetyProof({ testText: '@Spec({\n  "HEX.PROD.001",\n  "HEX.SAFE.001",\n})' }), []);
});

test('a code without a mark proves nothing', () => {
  assert.deepEqual(checkSafetyProof({ testText: '// See HEX.SAFE.001' }), [MISSING_PROOF]);
});

test('a code further on after a mark proves nothing', () => {
  assert.deepEqual(checkSafetyProof({ testText: '@Spec("HEX.PROD.001")\nvoid stops() {} // HEX.SAFE.001' }), [MISSING_PROOF]);
});

test('a written check with the code in its heading proves a spec', () => {
  assert.deepEqual(checkSafetyProof({ checksText: '### 2.1 HEX.PROD.001, HEX.SAFE.001: Stop' }), []);
});

test('a code in the text of a written check proves nothing', () => {
  assert.deepEqual(checkSafetyProof({ checksText: '### 2.1 Stop\n\nSee HEX.SAFE.001.' }), [MISSING_PROOF]);
});

test('a test of a spec that does not exist is a problem', () => {
  const messages = checkSafetyProof({ status: 'new', testText: '@Spec("HEX.SAFE.009")' });
  assert.deepEqual(messages, [`${TEST_PATH}: proves HEX.SAFE.009, which does not exist`]);
});

test('a written check of a spec that does not exist is a problem', () => {
  const messages = checkSafetyProof({ status: 'new', checksText: '### 2.1 HEX.SAFE.009: Stop' });
  assert.deepEqual(messages, [`${CHECKS_PATH}: proves HEX.SAFE.009, which does not exist`]);
});

test('code blocks do not count as text', () => {
  assert.equal(removeCodeBlocks('a\n----\n== B\n----\nc\n'), 'a\n\nc\n');
});

test('two specs cannot have the same code', () => {
  const pages = createCorrectPages();
  const specText = (pages.get(SAFETY_PATH) ?? '').split('== Specs\n')[1] ?? '';
  pages.set(SAFETY_PATH, pages.get(SAFETY_PATH) + specText);
  assert.deepEqual(checkSpecs(pages), [{ pagePath: SAFETY_PATH, message: 'HEX.SAFE.001: code is used twice' }]);
});

/** Returns the problems when the overarching spec is active and the spec below it has the given status. */
function checkBelowActiveSpec(statusBelow: string): Problem[] {
  const pages = replaceOnPage(createCorrectPages(), PRODUCT_PATH, 'status=new', 'status=active');
  return checkSpecs(replaceOnPage(pages, SAFETY_PATH, 'status=new', `status=${statusBelow}`));
}

test('an active overarching spec with a new spec below it is a problem', () => {
  const message = "HEX.PROD.001: can't be active, because HEX.SAFE.001 is new";
  assert.deepEqual(checkBelowActiveSpec('new'), [{ pagePath: PRODUCT_PATH, message }]);
});

test('an active overarching spec can have an active spec below it', () => {
  assert.deepEqual(checkBelowActiveSpec('active'), []);
});

test('an active overarching spec can have a dropped spec below it', () => {
  assert.deepEqual(checkBelowActiveSpec('dropped'), []);
});
