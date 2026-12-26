/** Tests for specs.ts. Every test puts one mistake in a small set of correct pages. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { removeCodeBlocks, type Pages } from '../repository.ts';
import { checkLinks, checkSpecs, countSpecs, INDEX_PATH, SPEC_FOLDER } from './specs.ts';

const ROBOT_PATH = `${SPEC_FOLDER}/robot.adoc`;
const SAFETY_PATH = `${SPEC_FOLDER}/safety.adoc`;

const INDEX_TEXT = `= Specification

[#document-overview]
== Document Overview

=== Goal of this document

This document contains all specs.

=== Document structure

|===
| Chapter | Topic | Code

| xref:robot.adoc[Robot]
| The robot as a whole
| \`ROB\`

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
:goal: what the robot must do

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

The robot *must* stop.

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
    [ROBOT_PATH, createTopicPage('Robot', 'HEX.ROB.001', '')],
    [SAFETY_PATH, createTopicPage('Safety', 'HEX.SAFE.001', 'HEX.ROB.001')],
  ]);
}

/** Returns the pages with one text on one page replaced, and stops when the page does not have the old text. */
function replaceOnPage(pages: Pages, pagePath: string, oldText: string, newText: string): Pages {
  const pageText = pages.get(pagePath) ?? '';
  assert.ok(pageText.includes(oldText), `'${oldText}' is not on ${pagePath}`);
  return new Map(pages).set(pagePath, pageText.replace(oldText, () => newText));
}

/** Checks that replacing one text in the correct pages gives a problem with the expected message, or a part of it. */
function assertProblem(pagePath: string, oldText: string, newText: string, expectedMessage: string): void {
  const messages = checkSpecs(replaceOnPage(createCorrectPages(), pagePath, oldText, newText)).map(problem => problem.message);
  assert.ok(
    messages.some(message => message.includes(expectedMessage)),
    `expected '${expectedMessage}', got: ${messages.join('; ')}`,
  );
}

test('the correct pages have no problems', () => {
  assert.deepEqual(checkSpecs(createCorrectPages()), []);
  assert.equal(countSpecs(createCorrectPages()), 2);
});

test('the build leaves out text that is not in a sub-chapter or a spec', () => {
  assertProblem(SAFETY_PATH, '[#document-overview]', 'Text.\n\n[#document-overview]', 'text before the Document Overview');
  assertProblem(SAFETY_PATH, '== Specs\n', '== Specs\n\nText.\n', "text directly under chapter 'Specs'");
});

test('the Document Overview comes first, and every chapter has a name of its own', () => {
  assertProblem(SAFETY_PATH, '[#document-overview]', '[#a]\n== A\n\n=== B\n\n[#document-overview]', 'must be the first chapter');
  assertProblem(SAFETY_PATH, '=== Goal of this document', '=== Goal', 'missing heading: === Goal of this document');
  assertProblem(SAFETY_PATH, '[#specs]\n', '', "chapter 'Specs' has no name");
  assertProblem(SAFETY_PATH, '[#specs]', '[#format]\n== Rules\n\n=== A\n\n[#specs]', "the name 'format'");
});

test('every topic has the title from the table and a goal', () => {
  assertProblem(SAFETY_PATH, '= Safety\n', '', 'the first line must be the title');
  assertProblem(SAFETY_PATH, '= Safety', '= Protection', "the title must be 'Safety'");
  assertProblem(SAFETY_PATH, ':goal: what the robot must do\n', '', 'no goal');
});

test('the heading of a spec has the right level and its code', () => {
  assertProblem(SAFETY_PATH, '=== HEX.SAFE.001: Stop', '=== Stop', 'the next line must be');
  assertProblem(SAFETY_PATH, '=== HEX.SAFE.001', '==== HEX.SAFE.001', 'must start with ===');
});

test('a spec is on the page of its topic, and not in the Document Overview', () => {
  assertProblem(INDEX_PATH, '`SAFE`', '`MOVE`', 'must look like HEX.MOVE.001');
  assertProblem(SAFETY_PATH, '[#specs]\n== Specs\n\n', '', 'in the Document Overview is not shown');
  assertProblem(INDEX_PATH, '=== Template', '=== HEX.ROB.002: Go', 'must be on the page of its topic');
});

test('every topic has one complete row in the table of the index page', () => {
  assertProblem(INDEX_PATH, 'xref:safety.adoc', 'xref:other.adoc', 'not in the table');
  assertProblem(INDEX_PATH, '=== Document structure', 'See xref:safety.adoc[Safety].', 'more than one link to safety.adoc');
  assertProblem(INDEX_PATH, '| `SAFE`', '| SAFE', 'must have a title, a topic and a code');
});

test('the index page explains the same statuses as the script accepts, and has no other list like it', () => {
  assertProblem(INDEX_PATH, 'Changed::', 'Modified::', 'must be the statuses');
  assertProblem(INDEX_PATH, '=== Document structure', 'Robot:: A machine.', 'must be the statuses');
});

test('the status, the dates and the overarching specs of a spec are correct', () => {
  assertProblem(SAFETY_PATH, 'status=new', 'status=done', "unknown status 'done'");
  assertProblem(SAFETY_PATH, 'revision=2026-01-02', 'revision=2026-02-30', 'date 2026-02-30 does not exist');
  assertProblem(SAFETY_PATH, '2026-01-01::', '2026-02-30::', 'date 2026-02-30 does not exist');
  assertProblem(SAFETY_PATH, 'parents="HEX.ROB.001"', 'parents="HEX.ROB.009"', 'HEX.ROB.009 does not exist');
  assertProblem(SAFETY_PATH, '.History', 'History', 'does not follow the template');
});

test('overarching specs do not lead back to the same spec', () => {
  const loopMessage = 'HEX.SAFE.001: its overarching specs lead back to itself';
  assertProblem(SAFETY_PATH, 'parents="HEX.ROB.001"', 'parents="HEX.SAFE.001"', loopMessage);
  assertProblem(ROBOT_PATH, 'parents=""', 'parents="HEX.SAFE.001"', loopMessage);
});

test('a spec can change without a line in its history', () => {
  const pages = replaceOnPage(createCorrectPages(), SAFETY_PATH, 'revision=2026-01-02', 'revision=2026-01-03');
  assert.deepEqual(checkSpecs(pages), []);
});

test('a link goes to a file and chapter that exist', () => {
  const pageText = '[#specs]\n== Specs\n<<specs,Specs>> <<other,Other>> xref:README.adoc[a] xref:b.adoc[b] link:https://example.com[c]';
  const messages = checkLinks(SAFETY_PATH, pageText, filePath => filePath === INDEX_PATH).map(problem => problem.message);
  assert.deepEqual(messages, ['broken link: b.adoc', 'link to a missing chapter: other']);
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

test('an overarching spec is only active when the specs below it are active or dropped', () => {
  const pages = replaceOnPage(createCorrectPages(), ROBOT_PATH, 'status=new', 'status=active');
  const message = "HEX.ROB.001: can't be active, because HEX.SAFE.001 is new";
  assert.deepEqual(checkSpecs(pages), [{ pagePath: ROBOT_PATH, message }]);
  assert.deepEqual(checkSpecs(replaceOnPage(pages, SAFETY_PATH, 'status=new', 'status=active')), []);
  assert.deepEqual(checkSpecs(replaceOnPage(pages, SAFETY_PATH, 'status=new', 'status=dropped')), []);
});
