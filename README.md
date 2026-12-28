<div align="center">

<img src="docs/assets/icon.png" alt="md2x-articles" width="96" height="96">

# md2x-articles

**Import Markdown into the X Articles editor — title, formatting, images and cover, in order.**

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

> Independent third-party tool. Not affiliated with X Corp. It never publishes for you — crop confirmation and the final Publish click are always yours.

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

## Features

| Area | What it does |
|---|---|
| **Import** | Paste Markdown or open a `.md` file. Title comes from frontmatter `title` or the first H1, body is written into the editor in order. |
| **Formatting** | Headings, bold / italic / strikethrough, links, nested lists, task lists and blockquotes are preserved. |
| **Images** | Local relative-path images are matched from a connected folder and inserted one by one at their original positions, with a configurable 1–6s random interval. |
| **Cover** | Pick the cover from matched images, choose a separate local file, or use no cover. |
| **Tables & code** | Tables render as images. Code blocks, dividers and LaTeX degrade gracefully and are flagged honestly in the report. |
| **Precheck** | Opening the side panel auto-checks the editor structure. If X has redesigned it, import stops instead of uploading blindly. |
| **Progress** | Full import progress bar with percentage, image x/y and file name. Stop anytime. |
| **Logs** | Four levels (DEBUG / INFO / WARN / ERROR, default ERROR), with copy-diagnostics, download and cleanup. |
| **UI** | Responsive side panel, four themes plus light/dark, Chinese / English interface. |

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

Local-first, no telemetry, no account, nothing sent to any server. It does not read cookies or tokens and does not call X private APIs.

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
