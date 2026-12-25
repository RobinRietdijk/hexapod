"""Tests for check_specs.py. Every test puts one mistake in a small set of correct pages. Run it with unittest."""

import unittest

from check_specs import INDEX, SPECS, check_changes, check_specs, without_code

ROBOT = SPECS / "robot.adoc"
SAFETY = SPECS / "safety.adoc"

INDEX_PAGE = """= Specification

[#document-overview]
== Document Overview

=== Document structure

|===
| Chapter | Topic | Code

| xref:robot.adoc[Robot]
| The robot as a whole
| `ROB`

| xref:safety.adoc[Safety]
| Protection of people
| `SAFE`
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
"""

TOPIC_PAGE = """= {title}
:goal: what the robot must do

[#document-overview]
== Document Overview

=== Document structure

The format is defined in xref:README.adoc[Specification].

[#specs]
== Specs

[id={code},status=new,revision=2026-01-02,parents="{parents}"]
=== {code}: Stop

The robot *must* stop.

The reason for the spec.

.History
[%collapsible]
====
2026-01-02:: Changed the text
2026-01-01:: First version
====
"""


def correct_pages():
    """Returns a small set of pages without mistakes."""
    return {
        INDEX: without_code(INDEX_PAGE),
        ROBOT: TOPIC_PAGE.format(title="Robot", code="HEX.ROB.001", parents=""),
        SAFETY: TOPIC_PAGE.format(title="Safety", code="HEX.SAFE.001", parents="HEX.ROB.001"),
    }


def pages_with(path, old, new):
    """Returns the correct pages, with one text on one page replaced."""
    pages = correct_pages()
    if old not in pages[path]:
        raise ValueError(f"'{old}' is not on {path}")
    pages[path] = pages[path].replace(old, new, 1)
    return pages


class CheckSpecsTest(unittest.TestCase):
    """Tests the checks of the pages as they are now."""

    def assert_problem(self, path, old, new, expected):
        """Checks that replacing the old text by the new text gives the expected problem."""
        _, problems = check_specs(pages_with(path, old, new))
        self.assertIn(expected, "\n".join(problem for _, problem in problems))

    def test_correct_pages_have_no_problems(self):
        """The set of pages that all other tests start from is correct."""
        self.assertEqual(check_specs(correct_pages()), (2, []))

    def test_text_that_is_not_shown(self):
        """The build leaves out text that is not in a sub-chapter or a spec."""
        self.assert_problem(SAFETY, "[#document-overview]", "Text.\n\n[#document-overview]", "text before the Document Overview")
        self.assert_problem(SAFETY, "== Specs\n", "== Specs\n\nText.\n", "text directly under chapter 'Specs'")

    def test_chapters(self):
        """The Document Overview comes first, and every chapter has a name of its own."""
        self.assert_problem(SAFETY, "[#document-overview]", "[#a]\n== A\n\n=== B\n\n[#document-overview]", "must be the first chapter")
        self.assert_problem(SAFETY, "[#specs]\n", "", "chapter 'Specs' has no name")
        self.assert_problem(SAFETY, "[#specs]", "[#format]\n== Rules\n\n=== A\n\n[#specs]", "the name 'format'")

    def test_title_and_goal(self):
        """Every topic has the title from the table and a goal."""
        self.assert_problem(SAFETY, "= Safety\n", "", "the first line must be the title")
        self.assert_problem(SAFETY, "= Safety", "= Protection", "the title must be 'Safety'")
        self.assert_problem(SAFETY, ":goal: what the robot must do\n", "", "no goal")

    def test_heading_of_a_spec(self):
        """The heading of a spec has the right level and its code."""
        self.assert_problem(SAFETY, "=== HEX.SAFE.001: Stop", "=== Stop", "the next line must be")
        self.assert_problem(SAFETY, "=== HEX.SAFE.001", "==== HEX.SAFE.001", "must start with ===")

    def test_place_of_a_spec(self):
        """A spec is on the page of its topic, and not in the Document Overview."""
        self.assert_problem(INDEX, "`SAFE`", "`MOVE`", "must look like HEX.MOVE.001")
        self.assert_problem(SAFETY, "[#specs]\n== Specs\n\n", "", "in the Document Overview is not shown")
        self.assert_problem(INDEX, "=== Template", "=== HEX.ROB.002: Go", "must be on the page of its topic")

    def test_table_of_topics(self):
        """Every topic has one complete row in the table of the index page."""
        self.assert_problem(INDEX, "xref:safety.adoc", "xref:other.adoc", "not in the table")
        self.assert_problem(INDEX, "=== Document structure", "See xref:safety.adoc[Safety].", "more than one link to safety.adoc")
        self.assert_problem(INDEX, "| `SAFE`", "| SAFE", "must have a title, a topic and a code")

    def test_list_of_statuses(self):
        """The index page explains the same statuses as the script accepts, and has no other list like it."""
        self.assert_problem(INDEX, "Changed::", "Modified::", "must be the statuses")
        self.assert_problem(INDEX, "=== Document structure", "Robot:: A machine.", "must be the statuses")

    def test_content_of_a_spec(self):
        """The status, the text, the dates and the overarching specs of a spec are correct."""
        self.assert_problem(SAFETY, "status=new", "status=done", "unknown status 'done'")
        self.assert_problem(SAFETY, "*must*", "can", "no must in the spec")
        self.assert_problem(SAFETY, "revision=2026-01-02", "revision=2026-01-01", "not at the top of the history")
        self.assert_problem(SAFETY, "2026-01-01::", "2026-02-30::", "date 2026-02-30 does not exist")
        self.assert_problem(SAFETY, 'parents="HEX.ROB.001"', 'parents="HEX.SAFE.001"', "is its own overarching spec")
        self.assert_problem(SAFETY, 'parents="HEX.ROB.001"', 'parents="HEX.ROB.009"', "HEX.ROB.009 does not exist")
        self.assert_problem(SAFETY, ".History", "History", "does not follow the template")

    def test_code_used_twice(self):
        """Two specs can't have the same code."""
        pages = correct_pages()
        pages[SAFETY] += pages[SAFETY].partition("== Specs\n")[2]
        self.assertIn((SAFETY, "HEX.SAFE.001: code is used twice"), check_specs(pages)[1])

    def test_active_overarching_spec(self):
        """An overarching spec is only active when the specs below it are active or dropped."""
        self.assert_problem(ROBOT, "status=new", "status=active", "HEX.ROB.001: can't be active, because HEX.SAFE.001 is new")
        for status in ("active", "dropped"):
            pages = pages_with(ROBOT, "status=new", "status=active")
            pages[SAFETY] = pages[SAFETY].replace("status=new", f"status={status}")
            self.assertEqual(check_specs(pages)[1], [])


class CheckChangesTest(unittest.TestCase):
    """Tests the comparison with the pages on main."""

    def test_removed_spec(self):
        """A spec is dropped, never removed."""
        pages = correct_pages()
        pages[SAFETY] = pages[SAFETY].partition("[id=")[0]
        self.assertEqual(check_changes(correct_pages(), pages), [(SPECS, "HEX.SAFE.001: was removed. Keep it, with the status dropped")])

    def test_changed_spec_without_history(self):
        """A changed text needs a line in the history."""
        pages = pages_with(SAFETY, "*must* stop", "*must not* stop")
        self.assertEqual(check_changes(correct_pages(), pages), [(SAFETY, "HEX.SAFE.001: the text changed, but the history did not")])

    def test_allowed_changes(self):
        """A new status needs no line in the history, and a changed text with a new line is correct."""
        self.assertEqual(check_changes(correct_pages(), pages_with(SAFETY, "status=new", "status=active")), [])
        pages = pages_with(SAFETY, "*must* stop", "*must not* stop")
        pages[SAFETY] = pages[SAFETY].replace("====\n2026", "====\n2026-01-03:: Reversed the demand\n2026", 1)
        self.assertEqual(check_changes(correct_pages(), pages), [])


if __name__ == "__main__":
    unittest.main()
