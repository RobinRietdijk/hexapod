/** Tests for specs.ts. Every test puts one mistake in a small set of correct pages. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withoutCode, type Pages } from './repository.ts';
import { checkChanges, checkLinks, checkSpecs, countSpecs, INDEX, SPEC_FOLDER } from './specs.ts';

const ROBOT = `${SPEC_FOLDER}/robot.adoc`;
const SAFETY = `${SPEC_FOLDER}/safety.adoc`;

const INDEX_PAGE = `= Specification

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

/** Returns the page of a topic with one spec. */
function topicPage(title: string, code: string, parents: string): string {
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

[id=${code},status=new,revision=2026-01-02,parents="${parents}"]
=== ${code}: Stop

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
function correctPages(): Pages {
  return new Map([
    [INDEX, withoutCode(INDEX_PAGE)],
    [ROBOT, topicPage('Robot', 'HEX.ROB.001', '')],
    [SAFETY, topicPage('Safety', 'HEX.SAFE.001', 'HEX.ROB.001')],
  ]);
}

/** Returns the pages with one text on one page replaced, and stops when the page does not have that text. */
function replace(pages: Pages, path: string, old: string, text: string): Pages {
  const page = pages.get(path) ?? '';
  assert.ok(page.includes(old), `'${old}' is not on ${path}`);
  return new Map(pages).set(path, page.replace(old, () => text));
}

/** Checks that replacing one text in the correct pages gives the expected problem. */
function assertProblem(path: string, old: string, text: string, expected: string): void {
  const messages = checkSpecs(replace(correctPages(), path, old, text)).map(problem => problem.message);
  assert.ok(messages.some(message => message.includes(expected)), `expected '${expected}', got: ${messages.join('; ')}`);
}

test('the correct pages have no problems', () => {
  assert.deepEqual(checkSpecs(correctPages()), []);
  assert.equal(countSpecs(correctPages()), 2);
});

test('the build leaves out text that is not in a sub-chapter or a spec', () => {
  assertProblem(SAFETY, '[#document-overview]', 'Text.\n\n[#document-overview]', 'text before the Document Overview');
  assertProblem(SAFETY, '== Specs\n', '== Specs\n\nText.\n', "text directly under chapter 'Specs'");
});

test('the Document Overview comes first, and every chapter has a name of its own', () => {
  assertProblem(SAFETY, '[#document-overview]', '[#a]\n== A\n\n=== B\n\n[#document-overview]', 'must be the first chapter');
  assertProblem(SAFETY, '=== Goal of this document', '=== Goal', 'missing heading: === Goal of this document');
  assertProblem(SAFETY, '[#specs]\n', '', "chapter 'Specs' has no name");
  assertProblem(SAFETY, '[#specs]', '[#format]\n== Rules\n\n=== A\n\n[#specs]', "the name 'format'");
});

test('every topic has the title from the table and a goal', () => {
  assertProblem(SAFETY, '= Safety\n', '', 'the first line must be the title');
  assertProblem(SAFETY, '= Safety', '= Protection', "the title must be 'Safety'");
  assertProblem(SAFETY, ':goal: what the robot must do\n', '', 'no goal');
});

test('the heading of a spec has the right level and its code', () => {
  assertProblem(SAFETY, '=== HEX.SAFE.001: Stop', '=== Stop', 'the next line must be');
  assertProblem(SAFETY, '=== HEX.SAFE.001', '==== HEX.SAFE.001', 'must start with ===');
});

test('a spec is on the page of its topic, and not in the Document Overview', () => {
  assertProblem(INDEX, '`SAFE`', '`MOVE`', 'must look like HEX.MOVE.001');
  assertProblem(SAFETY, '[#specs]\n== Specs\n\n', '', 'in the Document Overview is not shown');
  assertProblem(INDEX, '=== Template', '=== HEX.ROB.002: Go', 'must be on the page of its topic');
});

test('every topic has one complete row in the table of the index page', () => {
  assertProblem(INDEX, 'xref:safety.adoc', 'xref:other.adoc', 'not in the table');
  assertProblem(INDEX, '=== Document structure', 'See xref:safety.adoc[Safety].', 'more than one link to safety.adoc');
  assertProblem(INDEX, '| `SAFE`', '| SAFE', 'must have a title, a topic and a code');
});

test('the index page explains the same statuses as the script accepts, and has no other list like it', () => {
  assertProblem(INDEX, 'Changed::', 'Modified::', 'must be the statuses');
  assertProblem(INDEX, '=== Document structure', 'Robot:: A machine.', 'must be the statuses');
});

test('the status, the text, the dates and the overarching specs of a spec are correct', () => {
  assertProblem(SAFETY, 'status=new', 'status=done', "unknown status 'done'");
  assertProblem(SAFETY, '*must*', 'can', 'no must in the spec');
  assertProblem(SAFETY, 'revision=2026-01-02', 'revision=2026-01-01', 'not at the top of the history');
  assertProblem(SAFETY, '2026-01-01::', '2026-02-30::', 'date 2026-02-30 does not exist');
  assertProblem(SAFETY, 'parents="HEX.ROB.001"', 'parents="HEX.SAFE.001"', 'is its own overarching spec');
  assertProblem(SAFETY, 'parents="HEX.ROB.001"', 'parents="HEX.ROB.009"', 'HEX.ROB.009 does not exist');
  assertProblem(SAFETY, '.History', 'History', 'does not follow the template');
});

test('a link goes to a file and chapter that exist', () => {
  const text = '[#specs]\n== Specs\n<<specs,Specs>> <<other,Other>> xref:README.adoc[a] xref:b.adoc[b] link:https://example.com[c]';
  const messages = checkLinks(SAFETY, text, path => path === INDEX).map(problem => problem.message);
  assert.deepEqual(messages, ['broken link: b.adoc', 'link to a missing chapter: other']);
});

test('code blocks do not count as text, also with the line endings of Windows', () => {
  assert.equal(withoutCode('a\r\n----\r\n== B\r\n----\r\nc\r\n'), 'a\n\nc\n');
});

test('two specs cannot have the same code', () => {
  const pages = correctPages();
  const spec = (pages.get(SAFETY) ?? '').split('== Specs\n')[1] ?? '';
  pages.set(SAFETY, pages.get(SAFETY) + spec);
  assert.deepEqual(checkSpecs(pages), [{ path: SAFETY, message: 'HEX.SAFE.001: code is used twice' }]);
});

test('an overarching spec is only active when the specs below it are active or dropped', () => {
  const pages = replace(correctPages(), ROBOT, 'status=new', 'status=active');
  const message = "HEX.ROB.001: can't be active, because HEX.SAFE.001 is new";
  assert.deepEqual(checkSpecs(pages), [{ path: ROBOT, message }]);
  assert.deepEqual(checkSpecs(replace(pages, SAFETY, 'status=new', 'status=active')), []);
  assert.deepEqual(checkSpecs(replace(pages, SAFETY, 'status=new', 'status=dropped')), []);
});

test('a spec is dropped, never removed', () => {
  const pages = correctPages();
  pages.set(SAFETY, (pages.get(SAFETY) ?? '').split('[id=')[0] ?? '');
  const message = 'HEX.SAFE.001: was removed. Keep it, with the status dropped';
  assert.deepEqual(checkChanges(correctPages(), pages), [{ path: SPEC_FOLDER, message }]);
});

test('a changed text needs a line in the history', () => {
  const pages = replace(correctPages(), SAFETY, '*must* stop', '*must not* stop');
  const message = 'HEX.SAFE.001: the text changed, but the history did not';
  assert.deepEqual(checkChanges(correctPages(), pages), [{ path: SAFETY, message }]);
  const withLine = replace(pages, SAFETY, '====\n2026', '====\n2026-01-03:: Reversed the demand\n2026');
  assert.deepEqual(checkChanges(correctPages(), withLine), []);
});

test('a new status needs no line in the history', () => {
  assert.deepEqual(checkChanges(correctPages(), replace(correctPages(), SAFETY, 'status=new', 'status=active')), []);
});
