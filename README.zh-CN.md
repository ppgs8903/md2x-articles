<div align="center">

<img src="docs/assets/icon.png" alt="md2x-articles" width="96" height="96">

# md2x-articles

**把 Markdown 导入 X Articles 长文编辑器 —— 标题、格式、图片、封面，按原文顺序落入。**

[English](README.md) | [简体中文](README.zh-CN.md)

[![CI](https://github.com/ppgs8903/md2x-articles/actions/workflows/ci.yml/badge.svg)](https://github.com/ppgs8903/md2x-articles/actions/workflows/ci.yml)
[![Tag](https://img.shields.io/github/v/tag/ppgs8903/md2x-articles?label=tag&color=f97316)](https://github.com/ppgs8903/md2x-articles/tags)
[![Stars](https://img.shields.io/github/stars/ppgs8903/md2x-articles?style=social)](https://github.com/ppgs8903/md2x-articles/stargazers)
[![Forks](https://img.shields.io/github/forks/ppgs8903/md2x-articles?style=social)](https://github.com/ppgs8903/md2x-articles/network/members)
[![Chrome MV3](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)
[![React 18](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![官网](https://img.shields.io/badge/website-md2x--articles-111111)](https://ppgs8903.github.io/md2x-articles/)

[官网](https://ppgs8903.github.io/md2x-articles/) · [博客](https://ppgs8903.github.io/md2x-articles/blog/) · [下载](https://ppgs8903.github.io/md2x-articles/md2x-articles.zip)

</div>

> 独立开发的第三方工具，与 X Corp. 无关。永不自动发布 —— 裁剪确认和最后的 Publish 都由你自己点。

## 截图

模拟演示（示例文章）：

<div align="center">
<img src="docs/assets/demo-edit.png" alt="编辑与自动预检" width="240">
</div>

<details>
<summary><b>更多截图</b> —— 封面选择 / 导入进度 / 设置</summary>

<br>

<div align="center">
<img src="docs/assets/demo-cover.png" alt="封面选择" width="240">
<img src="docs/assets/demo-progress.png" alt="导入进度" width="240">
<img src="docs/assets/demo-settings.png" alt="设置" width="240">
</div>

</details>

## 功能

| 方面 | 说明 |
|---|---|
| **导入** | 粘贴 Markdown 或打开 `.md` 文件，标题取 frontmatter `title` 或首个 H1，正文按顺序写入编辑器。 |
| **格式** | 标题、粗体 / 斜体 / 删除线、链接、嵌套列表、任务列表、引用全部保留。 |
| **图片** | 本地相对路径图片连接文件夹后匹配，按原文位置逐张串行插入，间隔 1–6 秒随机可调。 |
| **封面** | 可从已匹配图片中选择、单独选本地文件，或不用封面。 |
| **表格与代码** | 表格渲染成图片；代码块、分割线、LaTeX 降级处理，报告中如实标注。 |
| **预检** | 打开侧边栏自动检测编辑器结构，X 改版导致结构不符时停止导入，不盲目上传。 |
| **进度** | 全程进度条，含百分比、图片第 x/y 张和文件名，可随时停止。 |
| **日志** | 四级（DEBUG / INFO / WARN / ERROR，默认 ERROR），可复制诊断、下载、清理。 |
| **界面** | 响应式侧边栏，四主题 + 明暗，中文 / 英文界面。 |

## 安装

1. 从[官网](https://ppgs8903.github.io/md2x-articles/)下载 `md2x-articles.zip`，解压到固定文件夹。
2. Chrome 打开 `chrome://extensions`，打开**开发者模式**。
3. 点**加载已解压的扩展程序**，选择解压后的文件夹。
4. 打开 x.com → Articles → Write，点插件图标打开侧边栏。

要求 Chrome ≥ 116。

## 使用

1. 进入文章编辑页，侧边栏自动预检。
2. 粘贴 Markdown 或导入 `.md`，本地图片连接所在文件夹。
3. 点**导入到 X**，等待进度到 100%。
4. 检查结果，自己点发布。

导入会先清空编辑器已有内容再写入，想保留旧内容请先新建草稿。

## 权限与隐私

| 权限 | 用途 |
|---|---|
| `sidePanel` | 侧边栏界面 |
| `storage` | 本机保存草稿、设置、记录 |
| `scripting` | 未刷新 X 页面时注入本插件的 content script |
| 站点权限只有 `x.com` | 定位并写入文章编辑器 |

本地优先、无遥测、无账号、不向任何服务器发送数据，不读 cookie/token，不调用 X 私有 API。

## 协议

- [隐私政策](https://ppgs8903.github.io/md2x-articles/privacy.html)
- [服务条款](https://ppgs8903.github.io/md2x-articles/terms.html)
- [免责声明](https://ppgs8903.github.io/md2x-articles/disclaimer.html)

## 开发

```bash
npm install
npm run build
node test/markdown.test.js
node test/picker.test.js
node test/connection.test.js
```

技术栈：侧边栏 React 18 + Zustand + TanStack Query/Virtual + React Hook Form + Zod，导入引擎原生 JS。

<details>
<summary>Star 趋势与贡献者</summary>

[![Star History Chart](https://api.star-history.com/svg?repos=ppgs8903/md2x-articles&type=Date)](https://star-history.com/#ppgs8903/md2x-articles&Date)

[![Contributors](https://contrib.rocks/image?repo=ppgs8903/md2x-articles)](https://github.com/ppgs8903/md2x-articles/graphs/contributors)

</details>
