"""Checks the links, the format of the specs and the tone of the documents. Run it from the main folder of the repo."""

import hashlib
import re
import subprocess
import sys
from pathlib import Path

DOCUMENTS = Path("documents")
SPECS = DOCUMENTS / "spec"
STATUSES = ["new", "active", "changed", "dropped"]
INFORMAL = r"\b(?:we|us|our|you|your|let's|\w+n't|\w+'(?:re|ll|ve))\b"
SPEC = re.compile(
    r'''^\[id=(?P<code>\S+?),status=(?P<status>\w+),revision=(?P<revision>\d{4}-\d\d-\d\d),parents="(?P<parents>[^"]*)"\]
=== (?P=code): \S.*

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
    return re.sub(r"```.*?```|^----$.*?^----$", "", path.read_text(encoding="utf-8"), flags=re.S | re.M)


def heading_anchors(path):
    """Returns the link names that GitHub gives to the headings of a page."""
    headings = re.findall(r"^#+ (.+)$", read_text(path), re.M)
    return {re.sub(r"[^\w\- ]", "", heading.lower()).replace(" ", "-") for heading in headings}


def check_links(path):
    """Returns a problem for every link to a file or heading that does not exist."""
    problems = []
    for link in re.findall(r"\]\(([^)\s]+)\)", read_text(path)):
        if re.match(r"[a-z]+:", link):
            continue
        file_name, _, anchor = link.partition("#")
        target = path.parent / file_name if file_name else path
        if not target.exists():
            problems.append(f"broken link: {link}")
        elif anchor and target.suffix == ".md" and anchor not in heading_anchors(target):
            problems.append(f"link to a missing heading: {link}")
    return problems


def check_spec_links(path):
    """Returns a problem for every link in a page with specs to a file or chapter that does not exist."""
    text = read_text(path)
    problems = []
    for file_name in re.findall(r"(?:xref|link):([^\[\s]+)\[", text):
        if not re.match(r"[a-z]+:", file_name) and not (path.parent / file_name).exists():
            problems.append(f"broken link: {file_name}")
    for anchor in re.findall(r"<<([^,>]+)", text):
        if f"[#{anchor}]\n" not in text:
            problems.append(f"link to a missing chapter: {anchor}")
    return problems


def check_overview(path):
    """Returns a problem when a page has no complete Document Overview."""
    parts = ["## 1. Document Overview", "### 1.1 Goal of this document", "### 1.2 Document structure"]
    if path.suffix == ".adoc":
        parts = ["== Document Overview", "=== Goal of this document", "=== Document structure"]
    return [f"missing heading: {part}" for part in parts if f"\n{part}\n" not in read_text(path)]


def check_numbers(path):
    """Returns a problem for every chapter or sub-chapter without the right number. Specs have a code instead."""
    problems = []
    chapter = sub_chapter = 0
    for level, heading in re.findall(r"^(##|###) (?!HEX\.)(.+)$", read_text(path), re.M):
        if level == "##":
            chapter, sub_chapter = chapter + 1, 0
            number = f"{chapter}."
        else:
            sub_chapter += 1
            number = f"{chapter}.{sub_chapter}"
        if not heading.startswith(f"{number} "):
            problems.append(f"'{heading}' must have number {number}")
    return problems


def check_tone(path):
    """Returns a problem for every informal word outside quotes."""
    text = re.sub(r'"[^"\n]*"|`[^`\n]*`', "", read_text(path))
    return [f"informal word: {word}" for word in re.findall(INFORMAL, text, re.I)]


def check_specs(pages):
    """Returns the number of specs, and the problems in them as pairs of a page and a problem."""
    problems = []
    parents = {}
    for path in pages:
        text = read_text(path)
        specs = {spec["code"]: spec for spec in SPEC.finditer(text)}
        headings = re.findall(r"^=== (HEX\.[^:\s]+)", text, re.M)
        for code in headings:
            if code in parents:
                problems.append((path, f"{code}: code is used twice"))
            parents[code] = []
            if code not in specs:
                problems.append((path, f"{code}: does not follow the template in {SPECS / 'README.adoc'}"))
                continue
            spec = specs[code]
            parents[code] = [(path, parent) for parent in re.split(r",\s*", spec["parents"]) if parent]
            if "*must" not in spec["text"]:
                problems.append((path, f"{code}: no must in the spec"))
            if spec["status"] not in STATUSES:
                problems.append((path, f"{code}: unknown status '{spec['status']}'"))
            if not spec["history"].startswith(spec["revision"]):
                problems.append((path, f"{code}: revision {spec['revision']} is not at the top of the history"))
    for code, links in parents.items():
        problems += [(path, f"{code}: {parent} does not exist") for path, parent in links if parent not in parents]
    return len(parents), problems


def check_spec_document(pages):
    """Returns the problems with the built document: a page that is not included, or a document that was not rebuilt."""
    index = SPECS / "README.adoc"
    problems = [
        (page, f"not in the table of {index}")
        for page in pages
        if page != index and f"| xref:{page.name}[" not in read_text(index)
    ]
    build = SPECS / "build"
    sources = pages + [path for path in build.iterdir() if path.suffix in (".ts", ".js", ".css", ".json", ".svg")]
    content = b"".join(path.read_bytes().replace(b"\r\n", b"\n") for path in sorted(sources, key=lambda path: path.name))
    document = SPECS / "specification.html"
    if hashlib.sha256(content).hexdigest() not in document.read_text(encoding="utf-8"):
        problems.append((document, f"out of date, run: npm run build --prefix {build}"))
    return problems


def main():
    """Checks every page in git, prints the problems and returns 1 when there are any."""
    tracked = subprocess.check_output(["git", "ls-files", "-co", "--exclude-standard", "*.md", "*.adoc"], text=True)
    pages = [path for path in map(Path, tracked.split("\n")) if path.is_file()]
    spec_pages = [path for path in pages if path.suffix == ".adoc"]
    spec_count, problems = check_specs(spec_pages)
    problems += check_spec_document(spec_pages)
    for path in pages:
        found = check_spec_links(path) if path in spec_pages else check_links(path)
        if DOCUMENTS in path.parents:
            found += check_tone(path)
            if path != DOCUMENTS / "README.md":
                found += check_overview(path)
                found += check_numbers(path)
        problems += [(path, problem) for problem in found]
    for path, problem in problems:
        print(f"{path}: {problem}")
    print(f"{len(pages)} pages, {spec_count} specs, {len(problems)} problems")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
