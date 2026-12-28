# md2x-articles v1.0.0

**Version:** v1.0.0 — first public release
**Release branch:** [`release/v1.0.0`](https://github.com/ppgs8903/md2x-articles/tree/release/v1.0.0)
**Website:** https://ppgs8903.github.io/md2x-articles/

Import Markdown into the X Articles editor — title, formatting, images and cover, in order.

> Independent third-party tool, not affiliated with X Corp. It never publishes for you — crop confirmation and the final Publish click are always yours.

## Features

- **Import**: Paste Markdown or open a `.md` file. Title comes from frontmatter `title` or the first H1; existing editor content is cleared, verified empty, then the article is written in order.
- **Formatting**: Headings, bold / italic / strikethrough, links, nested lists, task lists and blockquotes are preserved.
- **Images**: Local relative-path images are matched from a folder you connect, inserted strictly one by one at their original positions, with a configurable 1–6s random interval. Image captions go to the image caption field.
- **Cover**: Pick the cover from matched images in a dialog, choose a separate local file, or use no cover. Default is the first image.
- **Tables & code**: Tables render as images. Code blocks, dividers and LaTeX degrade gracefully and are flagged honestly in the import report.
- **Precheck**: Opening the side panel auto-checks the editor structure. If X has redesigned the editor and the structure does not match, import stops instead of uploading blindly.
- **Progress & stop**: Full progress bar with percentage, image x/y and file name; stop anytime.
- **Logs**: Four levels (DEBUG / INFO / WARN / ERROR, default ERROR), with copy-diagnostics, download and cleanup. Article text is not logged.
- **UI**: Responsive side panel (Flex + Grid), four themes plus light/dark, Chinese / English interface.
- **Local-first**: No telemetry, no private X APIs, no auto-publish. Content is processed locally in your browser.

## Install

1. Download `md2x-articles.zip` below and unzip it to a fixed folder (do not delete it; Chrome keeps referencing it).
2. Open `chrome://extensions` and enable **Developer mode** (top right).
3. Click **Load unpacked** and select the unzipped folder (the one containing `manifest.json`).
4. Open an X Articles editor page, click the extension icon to open the side panel, and wait for the auto precheck to pass.
5. Paste Markdown or open a `.md` file, connect the image folder if your article has local images, pick a cover, then import.
6. Confirm any crop dialogs yourself, review the article, and publish it yourself.

Requires Chrome 116 or later. Verify the download with `md2x-articles.zip.sha256` if you like.

## Permissions

| Permission | Why |
|---|---|
| `sidePanel` | Show the importer UI in Chrome's side panel. |
| `storage` | Save your settings, drafts, import history and logs locally. |
| `scripting` | Inject the importer into the X Articles editor page you opened. |
| Host: `*://x.com/*` | Only runs on x.com, only to write into the editor you opened. No other sites. |

No `tabs` permission, no broad host access, no remote code, no analytics.

## Known limitations

- If X redesigns the Articles editor, the precheck stops the import until the extension is updated — by design, it will not upload into an unknown structure.
- Native code blocks, native tables, LaTeX rendering and embedded posts are not supported; tables become images, code/LaTeX/dividers degrade and are flagged in the report.
- Remote (http/https) images may fail to load due to cross-origin restrictions and are left as placeholders.
- Markdown reference-style links and image paths containing spaces are not supported.
- The first local image folder must be authorized by you once (browser security); the extension cannot silently read local files.
- Crop / media confirmation dialogs are never automated — you click them, the queue waits.
- Importing is automation of your own editor session; use it at a pace you are comfortable with and review everything before publishing. No tool can guarantee how a platform treats automated input.

## Policies

- Privacy Policy: https://ppgs8903.github.io/md2x-articles/privacy/
- Terms of Service: https://ppgs8903.github.io/md2x-articles/terms/
- Disclaimer: https://ppgs8903.github.io/md2x-articles/disclaimer/
- Blog: https://ppgs8903.github.io/md2x-articles/blog/

## Release automation

Pushing a `release/**` branch runs GitHub Actions automatically: unit tests and a manifest/permissions scan, side-panel build, extension zip packaging with SHA-256, then publishing (or updating) the GitHub Release with the zip attached.
