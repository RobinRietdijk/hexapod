/** Makes a PDF from a web page, with the browser that Playwright installs. */
import { writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { PDFArray, PDFDict, PDFDocument, PDFName } from 'pdf-lib';

const browser = await chromium.launch();

/** Returns the page number of every place in the PDF that a link goes to, by its name. */
function pageNumbers(pdf: PDFDocument): Record<string, number> {
  const pages = pdf.getPages().map(page => page.ref);
  const places = pdf.catalog.lookup(PDFName.of('Dests'), PDFDict);
  return Object.fromEntries(
    places.keys().map(name => {
      const page = places.lookup(name, PDFArray).get(0);
      return [name.decodeText(), pages.findIndex(ref => ref === page) + 1];
    }),
  );
}

/** Writes the web page as a PDF. */
export async function writePdf(html: string, path: string): Promise<void> {
  const tab = await browser.newPage();
  // A PDF is read on its own, so links to other web pages become normal text.
  await tab.setContent(html.replace(/<a href="[\w-]+\.html[^"]*">(.*?)<\/a>/gs, '$1'));
  await tab.evaluate(() => document.fonts.ready);
  const print = async () => PDFDocument.load(await tab.pdf({ preferCSSPageSize: true, printBackground: true }));

  // The page numbers in the contents are only known after printing, so the document is printed twice.
  const numbers = pageNumbers(await print());
  await tab.evaluate(pageOf => {
    for (const link of document.querySelectorAll<HTMLAnchorElement>('nav a')) {
      link.querySelector('.page')!.textContent = String(pageOf[decodeURIComponent(link.hash.slice(1))]);
    }
  }, numbers);
  const pdf = await print();
  await tab.close();

  // With the real time, every build would give a different file, even when nothing changed.
  pdf.setCreationDate(new Date(0));
  pdf.setModificationDate(new Date(0));
  await writeFile(path, await pdf.save());
}

/** Closes the browser, so that the build can end. */
export async function closeBrowser(): Promise<void> {
  await browser.close();
}
