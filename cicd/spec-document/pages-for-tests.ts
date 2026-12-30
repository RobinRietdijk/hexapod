/** Makes small AsciiDoc pages for the tests. */
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/** Returns a chapter with one spec that has the given code, description and demand. */
export function createSpecText(code: string, description: string, demand = 'The product *must* stop.'): string {
  return `[#specs]
== Specs

[id=${code},status=new,revision=2026-01-01,parents=""]
=== ${code}: Stop

${demand}

${description}

.History
[%collapsible]
====
2026-01-01:: First version
====
`;
}

/** Writes pages to a new temporary folder and returns its path. The text of each page, by its name, goes below the start of the page. */
export async function writePages(pages: Record<string, string>): Promise<string> {
  const folder = await mkdtemp(join(tmpdir(), 'spec-pages-'));
  for (const [name, text] of Object.entries(pages)) {
    const overview = `[#document-overview]\n== Document Overview\n\n=== Goal of this document\n\n`;
    await writeFile(join(folder, `${name}.adoc`), `= ${name}\n\n${overview}${text}\n`);
  }
  return folder;
}
