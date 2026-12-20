# VitraFiles

**Local-first glass file manager and preview organizer — your files stay on your device.**

![CI](https://img.shields.io/badge/CI-GitHub%20Actions-blue) ![License](https://img.shields.io/badge/license-MIT-green) ![Version](https://img.shields.io/badge/version-0.1.0-orange)

![VitraFiles demo](assets/demo.svg)

## Why
File explorers show folders. VitraFiles adds a calm glass layer for finding, previewing, tagging and favouriting files — without uploading anything, creating an account, or installing a heavy app.

## Features
- Open a real local folder (File System Access API, Chrome/Edge) or explore demo files anywhere
- Search by name, path and tag; filter by category and favourites; sort by name, size or date
- Preview text/code and images in place; honest metadata preview for other types
- Tags and favourites persisted locally (`localStorage`)
- English, हिन्दी and मराठी UI
- Original glass UI, zero dependencies, no network calls, no analytics

## Quickstart
```bash
npm test          # pure-logic tests, Node 20+
npm run demo      # http://localhost:8000
```
Then click **Open folder** in Chrome/Edge and pick any folder. Nothing is uploaded; the browser asks permission per folder.

## Honest status
v0.1.0 MVP. Read/preview/organize only — no rename, move, delete or edit yet (roadmap). Folder access needs a Chromium browser; other browsers get the demo. Large folders are capped at 500 entries in this release.

## Roadmap
- Rename / move / trash with undo
- PDF and audio/video preview
- Saved smart collections and duplicate finder
- Electron packaging for Windows

## Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) and [SECURITY.md](SECURITY.md).

## Licence
MIT — see [LICENSE](LICENSE). Original project by Harsh Mishra.
