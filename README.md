<div align="center">

<img src="docs/assets/icon.png" alt="md2x-articles" width="96" height="96">

# md2x-articles

**Paste or open a Markdown file, get it into the X Articles editor. Title, formatting, images and cover, in the order you wrote them.**

[English](README.md) | [简体中文](README.zh-CN.md)

[![CI](https://github.com/ppgs8903/md2x-articles/actions/workflows/ci.yml/badge.svg)](https://github.com/ppgs8903/md2x-articles/actions/workflows/ci.yml)
[![Tag](https://img.shields.io/github/v/tag/ppgs8903/md2x-articles?label=tag&color=f97316)](https://github.com/ppgs8903/md2x-articles/tags)
[![Stars](https://img.shields.io/github/stars/ppgs8903/md2x-articles?style=social)](https://github.com/ppgs8903/md2x-articles/stargazers)
[![Forks](https://img.shields.io/github/forks/ppgs8903/md2x-articles?style=social)](https://github.com/ppgs8903/md2x-articles/network/members)
[![Chrome MV3](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)
[![React 18](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Website](https://img.shields.io/badge/website-md2x--articles-111111)](https://ppgs8903.github.io/md2x-articles/)

[Website](https://ppgs8903.github.io/md2x-articles/) · [Blog](https://ppgs8903.github.io/md2x-articles/blog/) · [Download](https://ppgs8903.github.io/md2x-articles/md2x-articles.zip)

</div>

> Not made by X. It fills in the editor and stops there. Crop and Publish are your clicks, not the extension's.

## Screenshots

Simulated demo with a sample article:

<div align="center">
<img src="docs/assets/demo-edit.png" alt="Edit and auto precheck" width="240">
</div>

<details>
<summary><b>More screenshots</b> — cover picker / import progress / settings</summary>

<br>

<div align="center">
<img src="docs/assets/demo-cover.png" alt="Cover picker" width="240">
<img src="docs/assets/demo-progress.png" alt="Import progress" width="240">
<img src="docs/assets/demo-settings.png" alt="Settings" width="240">
</div>

</details>

## What it does

- Paste Markdown, or open a `.md` file. Title from frontmatter `title`, else the first H1.
- Headings, bold/italic/strikethrough, links, nested and task lists, blockquotes: kept as written.
- Local images: connect the image folder once, relative paths are matched for you. Images go in one at a time, 1–6s apart (random, adjustable), at the spot they were in the text.
- Cover: first image by default. Pick another, pick a file from disk, or skip the cover.
- Tables become images. Code blocks, dividers and LaTeX are downgraded, and the report says so.
- Before importing it checks the editor. If X changed the editor and things don't match, it stops and tells you instead of uploading into a broken page.
- Progress bar with percentage and image count. Stop button works mid-import.
- Logs, four levels, ERROR by default. Copy diagnostics when something breaks.

## Before you import

Importing clears whatever is already in the editor, then writes. Working on an old draft? Start a new one first.

## Install

1. Download `md2x-articles.zip` from the [website](https://ppgs8903.github.io/md2x-articles/) and unzip it to a fixed folder.
2. Open `chrome://extensions` in Chrome and turn on **Developer mode**.
3. Click **Load unpacked** and select the unzipped folder.
4. Open x.com → Articles → Write, then click the extension icon to open the side panel.

Requires Chrome ≥ 116.

## Usage

1. Open an article editor page — the side panel runs a precheck automatically.
2. Paste your Markdown or import a `.md` file. For local images, connect the image folder.
3. Click **Import to X** and wait for the progress to reach 100%.
4. Review the result and publish it yourself.

Import clears the editor's existing content before writing. To keep an old draft, start a new one first.

## Permissions & privacy

| Permission | Why |
|---|---|
| `sidePanel` | The side panel UI |
| `storage` | Drafts, settings and history, stored locally |
| `scripting` | Inject this extension's content script if the X page was not refreshed |
| Host: `x.com` only | Find and write into the article editor |

Everything runs in your browser. No account, no telemetry, nothing sent to a server. It doesn't read cookies or tokens, and it doesn't call X's private APIs.

## Policies

- [Privacy Policy](https://ppgs8903.github.io/md2x-articles/privacy.html)
- [Terms of Service](https://ppgs8903.github.io/md2x-articles/terms.html)
- [Disclaimer](https://ppgs8903.github.io/md2x-articles/disclaimer.html)

## Development

```bash
npm install
npm run build
node test/markdown.test.js
node test/picker.test.js
node test/connection.test.js
```

Stack: React 18 + Zustand + TanStack Query/Virtual + React Hook Form + Zod for the panel, plain JS for the import engine.

<details>
<summary>Star History & Contributors</summary>

[![Star History Chart](https://api.star-history.com/svg?repos=ppgs8903/md2x-articles&type=Date)](https://star-history.com/#ppgs8903/md2x-articles&Date)

[![Contributors](https://contrib.rocks/image?repo=ppgs8903/md2x-articles)](https://github.com/ppgs8903/md2x-articles/graphs/contributors)

</details>
