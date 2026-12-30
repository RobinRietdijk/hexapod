/** Makes the web pages from the text in the AsciiDoc pages. */
import { readdir, readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { type Chapter, type Page, type Spec, type Statuses } from './read.ts';

const BUILD_FOLDER = import.meta.dirname;

/** The types of image that the logo can have, by the end of its file name. */
const LOGO_TYPES: Record<string, string> = {
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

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

/** Returns a note for a topic that has no specs yet, and nothing for other topics. */
function noteAboutSpecs(topic: Page): string {
  return specsIn(topic.chapters).length > 0 ? '' : '<p>No specs yet.</p>';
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

/** The symbols that Asciidoctor writes as a code with a name. It writes all others as a number, such as &#8217;. */
const SYMBOLS: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"' };

/** Returns the text of a piece of HTML as a string for a stylesheet, which shows the codes of HTML as they are. */
function toCssString(html: string): string {
  const text = html
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, number) => String.fromCodePoint(Number(number)))
    .replace(/&\w+;/g, code => SYMBOLS[code] ?? code);
  // These symbols can end the string or the stylesheet.
  return `"${text.replace(/[\\"<]/g, symbol => `\\${symbol.charCodeAt(0).toString(16)} `)}"`;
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
  const logoFiles = (await readdir(BUILD_FOLDER)).filter(name => name.startsWith('logo.'));
  const [logoFile = ''] = logoFiles;
  const type = LOGO_TYPES[extname(logoFile)];
  if (logoFiles.length !== 1 || !type) {
    const names = Object.keys(LOGO_TYPES).map(extension => `logo${extension}`).join(', ');
    throw new Error(`${BUILD_FOLDER} must have one logo, with one of these names: ${names}. Found: ${logoFiles.join(', ') || 'none'}`);
  }
  const image = await readFile(join(BUILD_FOLDER, logoFile));
  if (image.toString('latin1', 0, 30).startsWith('version https://git-lfs')) {
    throw new Error(`${logoFile} is not downloaded yet. Run 'git lfs pull' first.`);
  }
  return `data:${type};base64,${image.toString('base64')}`;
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
<title>${content.label}: ${content.title}</title>
<link rel="icon" href="${logo}">
<style>${await stylesheet('fonts.css')}</style>
<style>${await stylesheet('colors.css')}</style>
<style media="screen">${await stylesheet('screen.css')}</style>
<style media="print">${await stylesheet('print.css')}
@page { @bottom-left { content: ${toCssString(`${content.label}: ${content.title}`)}; } }</style>
</head>
<body>
<header>
  <div>
    <p>${content.label}</p>
    <h1>${content.title}</h1>
    <p>${specs.length} specs${lastRevision ? `, last revised ${lastRevision}` : ''}</p>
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
      introduction: `<p class="intro">This chapter defines ${topic.goal}.</p>${noteAboutSpecs(topic)}`,
      chapters: topic.chapters,
    })),
    ...main.chapters.map(partOfChapter),
  ];
  const content = { label: 'Hexapod', title: main.title, parts, specAddress: (code: string) => `#${code}` };
  const html = await renderDocument(content, allSpecs);
  // A link to a page becomes a link to its chapter. The index page starts with the Document Overview.
  const chapterOfPage = [['README', main.overview.id], ...topics.map(topic => [topic.name, topic.name])];
  return chapterOfPage.reduce((text, [pageName, chapterId]) => text.replaceAll(`href="${pageName}.html"`, `href="#${chapterId}"`), html);
}

/** Returns the web page with the specs of one topic. Its links to other topics go to their own web page. */
export async function renderTopic(topic: Page, topics: Page[], statuses: Statuses): Promise<string> {
  const pageOf = (code: string) => topics.find(other => specsIn(other.chapters).some(spec => spec.code === code));
  const specAddress = (code: string) => (pageOf(code) === topic ? `#${code}` : `${pageOf(code)?.name}.html#${code}`);
  const overview = overviewWithStatuses(topic.overview, statuses, specsIn(topic.chapters));
  const parts = [overview, ...topic.chapters].map(partOfChapter);
  parts[parts.length - 1].introduction = noteAboutSpecs(topic);
  const content = { label: 'Hexapod specification', title: topic.title, parts, specAddress };
  const html = await renderDocument(content, specsIn(topics.flatMap(other => other.chapters)));
  return html
    .replaceAll('href="README.html"', 'href="specification.html"')
    // A link in the text of a spec can go to a spec of another topic.
    .replace(/href="#(HEX\.[^"]+)"/g, (_, code: string) => `href="${specAddress(code)}"`);
}
