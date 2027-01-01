# PlayBook Upkeep Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close what the review of 1 January 2027 found and version 5.4.0 left open, without changing anything the player sees on Stage.

**Architecture:** Two open copies of the app in one browser share one IndexedDB, and each writes whole records from memory. A copy that hears over a `BroadcastChannel` that another copy has saved stops saving and says so; the copy that wrote last is never stopped. The other tasks remove code nothing uses, bring the build tools up to date and give `songs.ts` room to grow.

**Tech Stack:** React 19, zustand 5, idb 8 over IndexedDB, Vite 8, vitest 4 with fake-indexeddb, Playwright (the release check).

**Spec:** `docs/release-notes/5.4.0.md`, "Not done", and the findings quoted in each task.

## Global Constraints

- Work on `main` in small commits; every push to `main` deploys to the iPads. `deploy.yml` runs the tests first.
- Before every push, from `app/`: `npx vitest run`, `npx tsc --noEmit`, `npm run build && npm run check:release`. On 5.4.0: 1,473 tests in 105 files, and 488 pages with 0 problems and 34 warnings.
- Code files 800 lines or fewer (`src/tests/file-size.test.ts`). `use-store.ts` has 773 lines and `songs.ts` 794: a new job goes in a new file.
- The database keeps its name (`playbook`), version (2), stores and keys. The live address and the repository name do not change.
- Stage shows no new bar, message or button, and nothing on it reloads by itself.
- The repository is public: no recordings, no lyrics, no names of people.
- Not in the week before a gig: tasks 2 and 3.

## Review Focus

1. Turning songs in one copy must not lock the other: the place in the set is saved at every Next, and it is no news. (Task 1, `a song turned in another copy is no news`)
2. Text half typed when the other copy saves must not vanish in silence: the bar says that nothing is saved here. (Task 1, `says so while a chart is being edited`)
3. A browser without `BroadcastChannel` must work as it does today. (Task 1, `works where the browser has no such channel`)
4. An iPad that still holds 5.4.0's page and files must open the version built with the new tools, online and then offline. (Task 3, step 4)
5. `songs.ts` is also read by plain Node (`scripts/export-charts.mjs`, `scripts/add-song.mjs`), where an import without its file extension fails. (Task 4, step 3)

---

### Task 1: A second open copy does not write over the first

Found: with the app open in two tabs, a setlist and a note made in tab B were gone after tab A, opened earlier, switched its setlist and took a tempo. Likely only on a computer; the home-screen app is one copy.

**Files:**
- Create: `app/src/store/other-copy.ts`, `app/src/components/layout/StaleBar.tsx`
- Modify: `app/src/store/persistence.ts` (`saveSongEdits`, `deleteSongEdits`, `saveSetlistData`, `saveCustomSongs`, `saveSelectedVoicings`, `importAllData`), `app/src/store/own-shapes.ts` (the own shapes' write), `app/src/store/use-store.ts` (beside `isReadOnly`), `app/src/App.tsx` (beside `<UpdateBar />`)
- Test: `app/src/tests/store/other-copy.test.ts`

**Interfaces:**
- Produces:
```ts
// other-copy.ts
/** Tells the app's other open copies that this one has saved something they show. */
export function tellOthers(): void
/** Calls back when another open copy has saved something. Returns the way to stop. */
export function onOtherCopy(saved: () => void): () => void
// use-store.ts
/** Another copy has saved: this one shows old data, so it saves nothing more until it is loaded again. */
export function stopSaving(): void   // readOnly = true; useStore.setState({ stale: true })
// StoreState gains: stale: boolean (false at the start)
```
- The channel is `new BroadcastChannel('playbook-saved')`, one for the module; a channel never hears itself. `tellOthers()` is called after the write has succeeded. The place in the set (`places`), the theme and the view settings do not call it.

- [ ] **Step 1: Write the failing tests** in `other-copy.test.ts`. Two copies are two module instances over one database (`vi.resetModules()` between two `await import('../../store/use-store')`), each hydrated.

```ts
it('the copy that did not write last stops saving, and says so', async () => {
  b.useStore.getState().createSetlist('Gig B'); await b.whenSaved()
  await vi.waitFor(() => expect(a.useStore.getState().stale).toBe(true))
  a.useStore.getState().setActiveSetlist('default'); await a.whenSaved()
  expect(listNames(await getSetlistData())).toContain('Gig B')
  expect(b.useStore.getState().stale).toBe(false)
})
it('a song turned in another copy is no news', async () => {
  b.useStore.getState().nextSong(); await b.whenSaved()
  await new Promise(done => setTimeout(done, 50))
  expect(a.useStore.getState().stale).toBe(false)
})
it('says so while a chart is being edited', () => {
  useStore.setState({ stale: true, editMode: true, viewMode: 'normal' })
  render(<App />)   // the status beside Done reads 'Not saving', the bar is drawn
  expect(screen.getByText('PlayBook was changed in another window. Nothing is saved here until you reload.')).toBeInTheDocument()
})
it('shows nothing on Stage', () => { /* stale: true, viewMode: 'stage': no such text, the chart is drawn */ })
it('works where the browser has no such channel', async () => { /* vi.stubGlobal('BroadcastChannel', undefined): createSetlist is saved, nothing throws */ })
```

- [ ] **Step 2: Run them and see them fail**

Run: `cd app && npx vitest run src/tests/store/other-copy.test.ts`
Expected: FAIL, `Failed to resolve import "../../store/other-copy"`; after an empty module, the first test fails because `Gig B` is gone.

- [ ] **Step 3: Implement `other-copy.ts`, the six calls of `tellOthers()` and `stopSaving()`.** In `App.tsx`, `useEffect(() => onOtherCopy(stopSaving), [])`.

- [ ] **Step 4: Implement `StaleBar`** in the look of `UpdateBar` (class `update-bar`), on Practice only, with the text of the test and one button, `Reload`, that calls `window.location.reload()`.

- [ ] **Step 5: Run the tests, then the whole suite**

Run: `npx vitest run && npx tsc --noEmit`
Expected: PASS, no output from `tsc`.

- [ ] **Step 6: Try it for real**: `npm run preview`, two tabs, make a setlist in one; the other shows the bar on Practice, and nothing on Stage.

- [ ] **Step 7: Commit**: `fix: a second open copy of the app stops saving when another has saved, and says so, instead of writing its old data over the new`

### Task 2: The code nothing uses goes

**Needs the player's yes first** (about 3,500 lines; git keeps them).

**Files:**
- Delete: `app/src/components/import/` (669 lines: the import screen for the search server, which is down; the add-song command replaced it), `app/src/components/edit/SectionPicker.tsx` (129), `app/src/components/song/SectionRow.tsx` (137)
- Delete: `index.html`, `songs.js`, `sw.js`, `manifest.json` at the top of the repository (the app before March 2026; the site is built from `app/`). Not `app/index.html`, not `app/public/`.

- [ ] **Step 1: Prove again that nothing uses them**

Run: `git grep -nE "components/import|ImportModal|ResultsView|ProgressView|SectionPicker|SectionRow" -- app server .github ':!app/src/components/import'`
Expected: only the two files' own lines. Keep `addCustomSong` and the `imported` flag in the store: songs saved by the old screen still use them.

- [ ] **Step 2: Delete, then build and compare**

Run: `npx tsc --noEmit && npx vitest run && npm run build`
Expected: PASS; `dist/` still has `index.html`, `sw.js`, `manifest.json` and `version.json`, from `app/`.

- [ ] **Step 3: Drop stylesheet rules only those files used.** For each class name in the deleted files, `git grep` it in `app/src`; delete the rule when nothing else has it. `npm run check:release` must report 0 problems and 0 changed pictures.

- [ ] **Step 4: Commit**: `chore: the old import screen, two unused parts of the editor and the app of before March 2026 are gone`

### Task 3: The build tools up to date

`npm audit` reports 8 known faults (1 critical, 5 high, 2 moderate), all in tools that build and test. `npm audit --omit=dev` reports 0: nothing of it reaches the iPad.

**Files:**
- Modify: `app/package.json`, `app/package-lock.json`

- [ ] **Step 1: Keep the pictures of the present build**: `npm run build && npm run check:release` (fills `release-shots/hashes.json`).
- [ ] **Step 2: Update**: `npm audit fix` (never `--force`), then `npm update`. Leave the new major versions (TypeScript 7, vitest 5, jsdom 31, jest-dom 8) for another day.
- [ ] **Step 3: Check**: `npx vitest run && npx tsc --noEmit && npm run build && npm run check:release`
Expected: PASS, 0 problems. Look at every picture in `release-shots/changed.txt`: a changed browser (Playwright) may redraw all of them; then compare a build of `main` in the same browser before trusting the new one. `npm audit` reports 0.
- [ ] **Step 4: Prove the step from the old version.** Serve 5.4.0's `dist/` on one port with the preview, open it in WebKit, let the worker keep it; put the new `dist/` in its place on the same port, reload, then go offline and reload. Expected: the new version's number in More, a chart on the screen, online and offline.
- [ ] **Step 5: Commit** `chore: the tools that build and test the app are up to date (npm audit: 0)`, push on a branch named `ci-trial` first, and push to `main` when that run is green.

### Task 4: Room in songs.ts

`songs.ts` has 794 lines, and the size test fails at 801: the next longer note would stop a deploy.

**Files:**
- Create: `app/src/data/setlists.ts` with `GIG_SETLIST_2026`, `CRYER_SETLIST` and `REHEARSAL_SETLIST`, moved as they are
- Modify: `app/src/data/songs.ts` (everything from `GIG_SETLIST_2026` and its comment to the end goes; it re-exports them)
- Test: the existing suite, `app/scripts/export-charts.mjs`

- [ ] **Step 1: Keep what the charts are now**, from `app/`: `node scripts/export-charts.mjs > /tmp/charts-before.json`
- [ ] **Step 2: Move them.** In `songs.ts`: `export { GIG_SETLIST_2026, CRYER_SETLIST, REHEARSAL_SETLIST } from './setlists.ts'`, with the extension, because plain Node reads this file too. No importer changes.
- [ ] **Step 3: Check**: `npx vitest run && npx tsc --noEmit && node scripts/export-charts.mjs | cmp - /tmp/charts-before.json`
Expected: PASS, and no difference reported.
- [ ] **Step 4: Commit**: `chore: the running orders are in setlists.ts, so songs.ts has room again`

---

## Not in this plan, on purpose

- **Sending one chart to another device** and **the phone view**: both need the player's answers and a design first.
- **Splitting the code the app loads**: it opens in 0.3 to 0.5 s on a computer slowed down four times.
- **Own dialogs in place of the browser's** for naming and deleting a setlist: the browser's work in the home-screen app.
