"""Checks the pages with specs: the format of every spec, and everything the build of the spec document relies on."""

import re
import subprocess
from collections import Counter
from datetime import date
from pathlib import Path

SPECS = Path("documents/spec")
INDEX = SPECS / "README.adoc"
STATUSES = ["new", "active", "changed", "dropped"]
OVERVIEW = "[#document-overview]\n== Document Overview\n"
SPEC = re.compile(
    r'''^\[id=(?P<code>\S+?),status=(?P<status>\w+),revision=(?P<revision>\d{4}-\d\d-\d\d),parents="(?P<parents>[^"]*)"\]
=== (?P=code): (?P<title>\S.*)

(?P<text>\S.*)

(?P<description>(?:(?!\.History).*\n)+?)
\.History
\[%collapsible\]
====
(?P<history>(?:\d{4}-\d\d-\d\d:: .+\n)+)====$''',
    re.M,
)


def read_text(path):
    """Returns the text of a page without its code blocks."""
    return without_code(path.read_text(encoding="utf-8"))


def without_code(text):
    """Returns the text without its code blocks."""
    return re.sub(r"```.*?```|^----$.*?^----$", "", text, flags=re.S | re.M)


def specs_in(text):
    """Returns the specs in the text of a page that follow the template, by their code."""
    return {spec["code"]: spec for spec in SPEC.finditer(text)}


def parents_of(spec):
    """Returns the codes of the overarching specs of a spec."""
    return [code for code in re.split(r",\s*", spec["parents"]) if code]


def is_date(text):
    """Returns whether the text is a date that exists, written as YYYY-MM-DD."""
    try:
        return date.fromisoformat(text).isoformat() == text
    except ValueError:
        return False


def check_spec(code, spec):
    """Returns the problems in one spec that follows the template."""
    problems = []
    dates = re.findall(r"^([\d-]+)::", spec["history"], re.M)
    if "*must" not in spec["text"]:
        problems.append("no must in the spec")
    if spec["status"] not in STATUSES:
        problems.append(f"unknown status '{spec['status']}'")
    if spec["revision"] != dates[0]:
        problems.append(f"revision {spec['revision']} is not at the top of the history")
    problems += [f"date {text} does not exist" for text in dates if not is_date(text)]
    if code in parents_of(spec):
        problems.append("is its own overarching spec")
    return [f"{code}: {problem}" for problem in problems]


def check_structure(text):
    """Returns a problem for everything on a page that the build leaves out of the document or shows in the wrong place."""
    problems = []
    if not re.match(r"= \S", text):
        problems.append("the first line must be the title of the page")
    text = re.sub(r"^ifdef::.*?^endif::\[\]$", "", text, flags=re.S | re.M)
    start, found, _ = text.partition(OVERVIEW)
    if not found or re.search(r"^==+ ", start, re.M):
        problems.append("the Document Overview must be the first chapter, with the name [#document-overview]")
    elif re.search(r"^(?!= |:\w+: )\S", start, re.M):
        problems.append("text before the Document Overview is not shown in the document")
    for name, title, next_line in re.findall(r"^(.*)\n== (.+)\n\s*(.*)", text, re.M):
        if not re.fullmatch(r"\[#[\w-]+\]", name):
            problems.append(f"chapter '{title}' has no name, such as [#name], on the line above it")
        if not re.match(r"=== |\[id=", next_line):
            problems.append(f"text directly under chapter '{title}' is not shown in the document")
    for code, heading in re.findall(r"^\[id=([^,\]]+).*\]\n(.*)", text, re.M):
        if not heading.startswith(f"=== {code}: "):
            problems.append(f"{code}: the next line must be '=== {code}: Short description'")
    for code in re.findall(r"^(?:==|====+) (HEX\.[^:\s]+)", text, re.M):
        problems.append(f"{code}: the heading of a spec must start with ===")
    return problems


def topics_in(index):
    """Returns the table of topics in the index page, as a list of a file name, a title and a topic code."""
    return re.findall(r"^\| xref:([^\[]+)\[(.+)\]\n\| .+\n\| `(\w+)`$", index, re.M)


def check_topic(name, text, topics):
    """Returns the problems on the page of one topic."""
    rows = [(title, code) for file_name, title, code in topics if file_name == name]
    if not rows:
        return [f"not in the table of {INDEX}"]
    title, topic_code = rows[0]
    problems = []
    if not text.startswith(f"= {title}\n"):
        problems.append(f"the title must be '{title}', as in the table of {INDEX}")
    if not re.search(r"^:goal: \S", text, re.M):
        problems.append("no goal under the title, such as ':goal: how the robot must move'")
    overview = re.split(r"^== ", text, flags=re.M)[1:2]
    if overview and "\n=== HEX." in overview[0]:
        problems.append("a spec in the Document Overview is not shown in the document")
    for code in re.findall(r"^=== (HEX\.[^:\s]+)", text, re.M):
        if not re.fullmatch(rf"HEX\.{topic_code}\.\d{{3}}", code):
            problems.append(f"{code}: a code on this page must look like HEX.{topic_code}.001")
    return problems


def check_index(index, topics):
    """Returns the problems on the index page: its links to the topics and its list of statuses."""
    problems = []
    overview = "".join(re.split(r"^== ", index, flags=re.M)[1:2])
    links = Counter(re.findall(r"xref:([^\[]+)\[", overview))
    problems += [f"more than one link to {name} in the Document Overview" for name, count in links.items() if count > 1]
    rows = {name for name, _, _ in topics}
    problems += [f"the row of {name} in the table must have a title, a topic and a code" for name in links if name not in rows]
    statuses = [term.lower() for term in re.findall(r"^(\w.*?):: ", index, re.M)]
    if statuses != STATUSES:
        problems.append(f"the only list with '::' must be the statuses {', '.join(STATUSES)}, but it has: {', '.join(statuses)}")
    if "\n=== HEX." in index:
        problems.append("a spec must be on the page of its topic")
    return problems


def check_chapter_names(pages):
    """Returns a problem for every name that two chapters in the document with all specs share."""
    names = Counter(path.stem for path in pages if path != INDEX)
    for path, text in pages.items():
        chapters = re.findall(r"^\[#([\w-]+)\]\n== ", text, re.M)
        # Of a topic, the document leaves out the Document Overview, and the name of a chapter that is the only one.
        if path != INDEX:
            chapters = [name for name in chapters if name != "document-overview"]
        if path == INDEX or len(chapters) > 1:
            names.update(chapters)
    return [(INDEX, f"two chapters in the document have the name '{name}'") for name, count in names.items() if count > 1]


def check_overarching(specs):
    """Returns a problem for every active spec with a spec below it that is not active. Dropped specs do not count."""
    problems = []
    for path, code, spec in specs:
        for parent_path, parent_code, parent in specs:
            if parent_code in parents_of(spec) and parent["status"] == "active" and spec["status"] in ("new", "changed"):
                problems.append((parent_path, f"{parent_code}: can't be active, because {code} is {spec['status']}"))
    return problems


def check_specs(pages):
    """
    Returns the number of specs, and the problems in them as pairs of a page and a problem.

    The pages are a dictionary with the path and the text of every page, including the index page.
    """
    topics = topics_in(pages[INDEX])
    problems = [(INDEX, problem) for problem in check_index(pages[INDEX], topics)] + check_chapter_names(pages)
    specs = []
    codes = Counter()
    for path, text in pages.items():
        found = check_structure(text)
        if path != INDEX:
            found += check_topic(path.name, text, topics)
        page_specs = specs_in(text)
        for code in re.findall(r"^=== (HEX\.[^:\s]+)", text, re.M):
            codes[code] += 1
            if codes[code] > 1:
                found.append(f"{code}: code is used twice")
            if code in page_specs:
                found += check_spec(code, page_specs[code])
                specs.append((path, code, page_specs[code]))
            else:
                found.append(f"{code}: does not follow the template in {INDEX}")
        problems += [(path, problem) for problem in found]
    for path, code, spec in specs:
        problems += [(path, f"{code}: {parent} does not exist") for parent in parents_of(spec) if parent not in codes]
    return len(codes), problems + check_overarching(specs)


def check_changes(old_pages, new_pages):
    """Returns a problem for every spec that was removed, or changed without a line in its history."""
    old_specs = {code: spec for text in old_pages.values() for code, spec in specs_in(text).items()}
    new_specs = {code: (path, spec) for path, text in new_pages.items() for code, spec in specs_in(text).items()}
    problems = []
    for code, old in old_specs.items():
        if code not in new_specs:
            if not any(f"=== {code}:" in text for text in new_pages.values()):
                problems.append((SPECS, f"{code}: was removed. Keep it, with the status dropped"))
            continue
        path, new = new_specs[code]
        changed = [part for part in ("title", "text", "description", "parents") if old[part] != new[part]]
        if changed and old["history"] == new["history"]:
            problems.append((path, f"{code}: the {' and '.join(changed)} changed, but the history did not"))
    return problems


def git(*arguments):
    """Returns the output of a git command."""
    return subprocess.check_output(["git", *arguments], text=True, encoding="utf-8")


def pages_on_main():
    """Returns the pages with specs as they were on main when the current branch was last updated with it."""
    start = git("merge-base", "HEAD", "origin/main").strip()
    names = git("ls-tree", "-r", "--name-only", start, f"{SPECS.as_posix()}/").splitlines()
    return {Path(name): without_code(git("show", f"{start}:{name}")) for name in names if name.endswith(".adoc")}
