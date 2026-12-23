/** Makes the web pages from the text in the AsciiDoc pages. */
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import { SPEC_FOLDER, type Chapter, type Page, type Spec, type Statuses } from './read.ts';

const BUILD_FOLDER = import.meta.dirname;

/** A main chapter of a document: one chapter, or a whole topic when the document has all specs. */
interface Part {
  id: string;
  title: string;
  introduction: string;
  chapters: Chapter[];
}

/** Everything that differs between the document with all specs and the document of one topic. */
interface DocumentContent {
  label: string;
  title: string;
  parts: Part[];
  /** Returns the address of a spec, which can be in another document. */
  specAddress: (code: string) => string;
}

/** Joins the HTML of all items into one text. */
function each<T>(items: T[], toHtml: (item: T, index: number) => string): string {
  return items.map(toHtml).join('\n');
}

/** Returns the specs in the given chapters. */
function specsIn(chapters: Chapter[]): Spec[] {
  return chapters.flatMap(chapter => chapter.specs);
}

/** Returns the coloured label of a status. */
function statusLabel(status: string): string {
  return `<span class="status ${status}">${status[0].toUpperCase()}${status.slice(1)}</span>`;
}

/** Returns the list of statuses, with the number of specs that have each status. */
function statusList(statuses: Statuses, specs: Spec[]): string {
  const count = (status: string) => specs.filter(spec => spec.status === status).length;
  return `<dl class="key">
    ${each([...statuses], ([status, meaning]) => `
      <div><dt>${statusLabel(status)}</dt><dd><strong>${count(status)}</strong> <span>${meaning}</span></dd></div>`)}
  </dl>`;
}

/** Returns the Document Overview with the list of statuses as its last sub-chapter. */
function overviewWithStatuses(overview: Chapter, statuses: Statuses, specs: Spec[]): Chapter {
  const title = 'Status of a spec';
  const others = overview.subChapters.filter(part => part.title !== title);
  return { ...overview, subChapters: [...others, { title, html: statusList(statuses, specs) }] };
}

/** Returns a part that has only the given chapter. */
function partOfChapter(chapter: Chapter): Part {
  return { id: chapter.id, title: chapter.title, introduction: '', chapters: [chapter] };
}

/** Returns one line of the contents. The build fills in the page number for the PDF. */
function contentsLink(style: string, id: string, number: string, title: string): string {
  return `<a class="${style}" href="#${id}"><b>${number}</b> <span>${title}</span><i class="page"></i></a>`;
}

/** Returns the contents of a document. */
function contents(parts: Part[]): string {
  return `<ol>${each(parts, (part, i) => `
    <li>${contentsLink('top', part.id, `${i + 1}`, part.title)}
      ${each(part.chapters, (chapter, j) => `<div class="group">
        ${part.chapters.length > 1 ? contentsLink('sub', chapter.id, `${i + 1}.${j + 1}`, chapter.title) : ''}
        ${chapter.specs.length ? `<ul>${each(chapter.specs, spec => `
          <li>${contentsLink('spec', spec.code, spec.code, spec.title)}</li>`)}</ul>` : ''}
      </div>`)}
    </li>`)}</ol>`;
}

/** Returns the table with the specs of one chapter. */
function specTable(specs: Spec[]): string {
  return `<table class="specs">
    <thead><tr><th>Code</th><th>Short description</th><th>Status</th></tr></thead>
    <tbody>${each(specs, spec => `
      <tr><td><a href="#${spec.code}">${spec.code}</a></td><td>${spec.title}</td><td>${statusLabel(spec.status)}</td></tr>`)}
    </tbody>
  </table>`;
}

/** Returns the card of one spec. The children are the specs that work it out. */
function specCard(spec: Spec, children: Spec[], specAddress: (code: string) => string): string {
  const links = (codes: string[]) => codes.map(code => `<a href="${specAddress(code)}">${code}</a>`).join(', ');
  return `<article class="${spec.status}" id="${spec.code}">
    <div class="head">
      <h4><span class="code">${spec.code}</span> ${spec.title}</h4>
      ${statusLabel(spec.status)}
    </div>
    <div class="must">${spec.text}</div>
    <div class="why">${spec.description}</div>
    <div class="foot">
      <p>Revision ${spec.revision}</p>
      <p>Overarching specs: ${links(spec.parents) || 'None'}</p>
      ${children.length ? `<p class="children">Worked out in: ${links(children.map(child => child.code))}</p>` : ''}
      ${spec.history}
    </div>
  </article>`;
}

/** Returns one part of a document. A chapter only gets its own heading when the part has more than one. */
function partSection(part: Part, number: number, allSpecs: Spec[], specAddress: (code: string) => string): string {
  const several = part.chapters.length > 1;
  const childrenOf = (spec: Spec) => allSpecs.filter(other => other.parents.includes(spec.code));
  return `<section class="part" id="${part.id}">
    <h2 class="title"><b>${number}</b> ${part.title}</h2>
    ${part.introduction}
    ${each(part.chapters, (chapter, i) => {
      const chapterNumber = several ? `${number}.${i + 1}` : `${number}`;
      return `<section class="chapter" ${several ? `id="${chapter.id}"` : ''}>
        ${several ? `<h3 class="title"><b>${chapterNumber}</b> ${chapter.title}</h3>` : ''}
        ${each(chapter.subChapters, (sub, j) => `<h3 class="section">${chapterNumber}.${j + 1} ${sub.title}</h3>\n${sub.html}`)}
        ${chapter.specs.length ? specTable(chapter.specs) : ''}
        ${each(chapter.specs, spec => specCard(spec, childrenOf(spec), specAddress))}
      </section>`;
    })}
  </section>`;
}

/** Reads a stylesheet and puts its fonts inside it, so that the web page is one file. */
async function stylesheet(name: string): Promise<string> {
  let css = await readFile(join(BUILD_FOLDER, name), 'utf8');
  for (const [address, font] of css.matchAll(/url\((fonts\/[^)]+)\)/g)) {
    const content = await readFile(join(BUILD_FOLDER, font), 'base64');
    css = css.replace(address, `url(data:font/woff2;base64,${content})`);
  }
  return css;
}

/** Returns the logo as an address that contains the image itself, so that the web page is one file. */
async function logoAddress(): Promise<string> {
  return `data:image/svg+xml;base64,${await readFile(join(BUILD_FOLDER, 'logo.svg'), 'base64')}`;
}

/**
 * Returns a fingerprint of all source text.
 * check_docs.py makes the same one, to find a document that was not rebuilt.
 */
async function fingerprint(): Promise<string> {
  const inFolder = async (folder: string, extensions: string[]) =>
    (await readdir(folder)).filter(name => extensions.includes(extname(name))).map(name => join(folder, name));
  const files = [
    ...(await inFolder(SPEC_FOLDER, ['.adoc'])),
    ...(await inFolder(BUILD_FOLDER, ['.ts', '.js', '.css', '.json', '.svg'])),
  ];
  const byName = (a: string, b: string) => (basename(a) < basename(b) ? -1 : 1);
  const hash = createHash('sha256');
  for (const file of files.sort(byName)) {
    hash.update((await readFile(file, 'utf8')).replaceAll('\r\n', '\n'));
  }
  return hash.digest('hex');
}

/** Returns the complete web page of a document. */
async function renderDocument(content: DocumentContent, allSpecs: Spec[]): Promise<string> {
  const specs = specsIn(content.parts.flatMap(part => part.chapters));
  const lastRevision = specs.map(spec => spec.revision).sort().at(-1);
  const logo = await logoAddress();
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta name="source" content="${await fingerprint()}">
<title>${content.label}: ${content.title}</title>
<link rel="icon" href="${logo}">
<style>${await stylesheet('fonts.css')}</style>
<style media="screen">${await stylesheet('screen.css')}</style>
<style media="print">${await stylesheet('print.css')}
@page { @bottom-left { content: "${content.label}: ${content.title}"; } }</style>
</head>
<body>
<header>
  <div>
    <p>${content.label}</p>
    <h1>${content.title}</h1>
    <p>${specs.length} specs, last revised ${lastRevision}</p>
  </div>
  <img src="${logo}" alt="">
</header>
<div class="layout">
  <nav aria-label="Contents">
    <h2>Contents</h2>
    <label for="find">Find a spec</label>
    <input id="find" type="search" placeholder="Code or word">
    ${contents(content.parts)}
  </nav>
  <main>
    <p id="none" role="status" hidden>No spec matches this search.</p>
    ${each(content.parts, (part, i) => partSection(part, i + 1, allSpecs, content.specAddress))}
  </main>
</div>
<script>${await readFile(join(BUILD_FOLDER, 'find.js'), 'utf8')}</script>
</body>
</html>
`;
}

/** Returns the web page with the specs of all topics. */
export async function renderAllSpecs(main: Page, topics: Page[], statuses: Statuses): Promise<string> {
  const allSpecs = specsIn(topics.flatMap(topic => topic.chapters));
  const parts = [
    partOfChapter(overviewWithStatuses(main.overview, statuses, allSpecs)),
    ...topics.map(topic => ({
      id: topic.name,
      title: topic.title,
      introduction: `<p class="intro">This chapter defines ${topic.goal}.</p>`,
      chapters: topic.chapters,
    })),
    ...main.chapters.map(partOfChapter),
  ];
  const content = { label: 'Hexapod', title: main.title, parts, specAddress: (code: string) => `#${code}` };
  const html = await renderDocument(content, allSpecs);
  // A link to the page of a topic becomes a link to its chapter.
  return topics.reduce((text, topic) => text.replaceAll(`href="${topic.name}.html"`, `href="#${topic.name}"`), html);
}

/** Returns the web page with the specs of one topic. Its links to other topics go to their own web page. */
export async function renderTopic(topic: Page, topics: Page[], statuses: Statuses): Promise<string> {
  const pageOf = (code: string) => topics.find(other => specsIn(other.chapters).some(spec => spec.code === code));
  const specAddress = (code: string) => (pageOf(code) === topic ? `#${code}` : `${pageOf(code)?.name}.html#${code}`);
  const overview = overviewWithStatuses(topic.overview, statuses, specsIn(topic.chapters));
  const parts = [overview, ...topic.chapters].map(partOfChapter);
  const content = { label: 'Hexapod specification', title: topic.title, parts, specAddress };
  const html = await renderDocument(content, specsIn(topics.flatMap(other => other.chapters)));
  return html.replaceAll('href="README.html"', 'href="specification.html"');
}
