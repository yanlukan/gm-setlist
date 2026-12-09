# PlayBook

Guitar chord charts, setlists and practice. It installs like an app and runs without a signal.

**Open it: https://yanlukan.github.io/gm-setlist/**

The app is called PlayBook. This repository and the address are called `gm-setlist`, so searching GitHub or your browser history for "playbook" only finds it by this page.

## Put it where you can find it

- **iPad or iPhone:** open the link in Safari, tap Share, then Add to Home Screen. The icon is called PlayBook.
- **Mac, Safari:** open the link, then File, Add to Dock. **Chrome:** Install PlayBook (the icon at the right end of the address bar, or the three-dot menu).
- Once it is installed, search for "PlayBook": Spotlight and the home screen search find it by name, and it opens with no signal.

## Do not change the address

The saved charts live in the browser on each device, and Safari and the home-screen icon each keep their own. If the address changes (renaming this repository, a custom domain), the old icon stops working and a new icon starts with no saved charts. Export a backup first (More, Export a backup) and import it afterwards.

## Development

The source is in `app/` (Vite, React, TypeScript).

```bash
cd app
npm install
npx vitest run     # tests
npm run build      # build into ../dist
```

Every push to `main` builds and deploys to GitHub Pages (`.github/workflows/deploy.yml`, about 40 seconds). Each release has a note in `docs/release-notes/`.
