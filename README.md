# body-muscles playground

Vite + React demo for [`body-muscles`](https://github.com/vulovix/body-muscles): front/back views, click selection, intensity, and **group** toggles using `MUSCLE_GROUPS`.

## Scripts

```bash
npm run dev      # http://localhost:5173
npm run build
npm run preview
```

## Use your fork instead of npm

1. Clone your fork to `../body-muscles` (see [root README](../README.md)).
2. In `package.json`:

   ```json
   "body-muscles": "file:../body-muscles"
   ```

3. `npm install` (recommended on Windows when using `file:../body-muscles`)

### Bun on Windows

`bun install` may fail with `EPERM: failed copying files from cache` for `file:../body-muscles`. Use **npm** in this app, or:

```bash
cd ../body-muscles && bun link
cd ../body-muscles-playground
# temporarily remove "body-muscles" from package.json dependencies, then:
bun link body-muscles
```

After linking, run `npm run dev` or `bun run dev` as usual.

## Project layout

- `src/components/BodyMapChart.tsx` — mounts `BodyChart`, syncs React state
- `src/lib/muscleGroups.ts` — UI group buttons → muscle IDs