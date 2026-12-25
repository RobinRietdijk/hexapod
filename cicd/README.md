# Checks for the pipeline

Scripts that GitHub runs to check pull requests. The workflows that start them are in [.github/workflows](../.github/workflows),
because GitHub only looks there.

- `documents/`: checks the links, the format of the specs and the tone of the documents. The files that end in `.test.ts` test
  the script itself.

The scripts are in TypeScript, and every command first checks the types. They need Node.js 26. Run them from the main folder:

```bash
npm ci --prefix cicd
npm test --prefix cicd
npm run check-documents --prefix cicd
```
