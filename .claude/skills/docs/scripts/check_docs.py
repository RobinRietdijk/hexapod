"""Checks the links, the format of the specs and the tone of the documents. Run it from the main folder of the repo."""

import re
import subprocess
import sys
from pathlib import Path

DOCUMENTS = Path("documents")
SPECS = DOCUMENTS / "spec"
STATUSES = "🔵 New|🟢 Active|🟠 Changed|⚫ Dropped"
INFORMAL = r"\b(?:we|us|our|you|your|let's|\w+n't|\w+'(?:re|ll|ve))\b"
SPEC_PARTS = {
    "status line": r"^\S+ \*\*\w+\*\* · Revision \d{4}-\d\d-\d\d · Overarching specs: \S",
    "row with a must": r"^</td></tr>\n<tr><td>\n\n.*\*\*must.*\n\n</td></tr>\n<tr><td>\n\n",
    "history": r"^<details>\n<summary>History</summary>\n\n",
    "end of the card": r"^</details>\n\n</td></tr>\n</table>$",
}


def read_text(path):
    """Returns the text of a page without its code blocks."""
    return re.sub(r"```.*?```", "", path.read_text(encoding="utf-8"), flags=re.S)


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


def check_overview(path):
    """Returns a problem when a page has no complete Document Overview."""
    text = read_text(path)
    parts = ["## 1. Document Overview", "### 1.1 Goal of this document", "### 1.2 Document structure"]
    return [f"missing heading: {part}" for part in parts if f"\n{part}\n" not in text]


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


def check_specs(path, known_codes):
    """Returns the problems in the specs of one page, and adds their codes to known_codes."""
    text = read_text(path)
    problems = []
    for spec in re.split(r"^### (?=HEX\.)", text, flags=re.M)[1:]:
        code = spec.split(":")[0]
        if code in known_codes:
            problems.append(f"{code}: code is used twice")
        known_codes.add(code)
        problems += [f"{code}: no {part}" for part, pattern in SPEC_PARTS.items() if not re.search(pattern, spec, re.M)]

        status = re.search(r"^(\S+) \*\*(\w+)\*\*", spec, re.M)
        status = f"{status[1]} {status[2]}" if status else "no status"
        if not re.fullmatch(STATUSES, status):
            problems.append(f"{code}: unknown status '{status}'")
        row = re.search(rf"^\| \[{re.escape(code)}\]\(.*\| (.+?) \|$", text, re.M)
        if not row:
            problems.append(f"{code}: not in the table of its chapter")
        elif row[1] != status:
            problems.append(f"{code}: status is '{status}', but the table says '{row[1]}'")

        revision = re.search(r"Revision ([\d-]+)", spec)
        history = re.findall(r"^\| (\d{4}-\d\d-\d\d) \|", spec, re.M)
        if revision and history[:1] != [revision[1]]:
            problems.append(f"{code}: revision {revision[1]} is not at the top of the history")
    return problems


def main():
    """Checks every page in git, prints the problems and returns 1 when there are any."""
    tracked = subprocess.check_output(["git", "ls-files", "-co", "--exclude-standard", "*.md"], text=True)
    pages = [path for path in map(Path, tracked.split("\n")) if path.is_file()]
    known_codes = set()
    count = 0
    for path in pages:
        problems = check_links(path)
        if DOCUMENTS in path.parents:
            problems += check_tone(path)
            if path != DOCUMENTS / "README.md":
                problems += check_overview(path)
                problems += check_numbers(path)
        if SPECS in path.parents:
            problems += check_specs(path, known_codes)
        for problem in problems:
            print(f"{path}: {problem}")
        count += len(problems)
    print(f"{len(pages)} pages, {len(known_codes)} specs, {count} problems")
    return 1 if count else 0


if __name__ == "__main__":
    sys.exit(main())
