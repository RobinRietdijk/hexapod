/** Collects what a pull request is for: its title, its description and the issues that it belongs to. */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

/** The parts of a pull request or an issue that a person wrote. GitHub gives no description as null. */
interface WrittenText {
  title: string;
  body: string | null;
}

/** Returns the numbers of the issues that a pull request names as GH-43 in its title, or as 'Closes #43' or 'Part of #43'. */
export function findIssueNumbers(title: string, description: string): number[] {
  const inTitle = title.matchAll(/\bGH-(\d+)\b/g);
  const inDescription = description.matchAll(/\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?|part of):? (?:#|GH-)(\d+)\b/gi);
  return [...new Set([...inTitle, ...inDescription].map(match => Number(match[1])))];
}

/** Returns the title and description as one page, without comments that GitHub does not show. */
export function formatPage({ title, body }: WrittenText): string {
  const visibleBody = (body ?? '').replace(/<!--.*?-->/gs, '').trim();
  return `# ${title}\n\n${visibleBody || 'There is no description.'}\n`;
}

/** Returns the title and description of an issue. Needs the GitHub command line, with a token that can read issues. */
function readIssue(repository: string, issueNumber: number): WrittenText {
  return JSON.parse(execFileSync('gh', ['api', `repos/${repository}/issues/${issueNumber}`], { encoding: 'utf8' }));
}

/** Returns the pages about the goal of the pull request that started this run on GitHub, by the names of their files. */
export function collectGoalPages(eventPath: string): Map<string, string> {
  const event = JSON.parse(readFileSync(eventPath, 'utf8'));
  const pullRequest: WrittenText = event.pull_request;
  const pages = new Map([['pull-request.md', formatPage(pullRequest)]]);
  for (const issueNumber of findIssueNumbers(pullRequest.title, pullRequest.body ?? '')) {
    pages.set(`issue-${issueNumber}.md`, formatPage(readIssue(event.repository.full_name, issueNumber)));
  }
  return pages;
}
