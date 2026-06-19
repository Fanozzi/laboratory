# Glass 3D Portfolio

Personal glass/3D portfolio built with Vite, React, and Three.js.

## Run

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Add Projects

Edit `src/data/projects.ts`.

Each project uses:

- `id`
- `title`
- `description`
- `tags`
- `href`
- `preview`
- `status`
- `featured`

Featured projects appear in the main 3D card section. Non-featured projects appear in the experiments timeline.

## Verify

```bash
npm run test:run
npm run build
npm run test:e2e
```
