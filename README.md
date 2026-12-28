# md2x-articles — Markdown 导入 X 文章

把 Markdown 一键写入 **X Articles 长文编辑器**的 Chrome 插件（Manifest V3，侧边栏 React + Vite，引擎原生 JS）。

当前版本 **1.0.0**，首个公开版本。

官网：https://ppgs8903.github.io/md2x-articles/

独立开发的第三方工具，与 X Corp. 无关。

## 截图

模拟演示（示例文章）：

<img src="docs/assets/demo-edit.webp" alt="编辑与预检" width="320">

<details>
<summary>展开更多截图（封面选择 / 导入进度 / 设置）</summary>

<br>

<img src="docs/assets/demo-cover.webp" alt="封面选择" width="320">
<img src="docs/assets/demo-progress.webp" alt="导入进度" width="320">
<img src="docs/assets/demo-settings.webp" alt="设置" width="320">

</details>

## 功能

- 粘贴或导入 `.md` 文件，标题（frontmatter `title` / 首个 H1）和正文写入编辑器
- 格式：两级标题、粗体/斜体/删除线、链接、嵌套列表、任务列表、引用
- 图片：本地相对路径图片连接文件夹后按原文位置逐张串行导入，间隔 1–6 秒随机可调；封面可从已匹配图片中选择、单独选本地文件，或不用封面
- 表格渲染成图片，代码块/分割线/LaTeX 降级处理，报告中如实标注
- 打开侧边栏自动预检编辑器结构，结构与已知不符时停止导入
- 导入全程进度条（百分比、图片第 x/y 张、文件名），可随时停止
- 日志四级（DEBUG/INFO/WARN/ERROR，默认 ERROR），可复制诊断、下载、清理
- 响应式侧边栏，四主题 + 明暗，中文/英文界面
- 永不自动发布，裁剪确认和最后发布都由你自己点

## 安装

1. 从官网下载 `md2x-articles.zip` 并解压到固定文件夹
2. Chrome 打开 `chrome://extensions`，打开「开发者模式」
3. 点「加载已解压的扩展程序」，选择解压后的文件夹
4. 打开 x.com → Articles → Write，点插件图标打开侧边栏

要求 Chrome ≥ 116。

## 使用

1. 进入文章编辑页，侧边栏自动预检
2. 粘贴 Markdown 或导入 `.md`，本地图片连接所在文件夹
3. 点「导入到 X」，等待进度到 100%
4. 检查结果，自己点发布

导入会先清空编辑器已有内容再写入，想保留旧内容请先新建草稿。

## 权限

- `sidePanel`：侧边栏界面
- `storage`：本机保存草稿、设置、记录
- `scripting`：未刷新 X 页面时注入本插件的 content script
- 站点权限只有 `x.com`

本地优先、无遥测、无账号、不向任何服务器发送数据，不读 cookie/token，不调用 X 私有 API。

## 协议

- 隐私政策：https://ppgs8903.github.io/md2x-articles/privacy.html
- 服务条款：https://ppgs8903.github.io/md2x-articles/terms.html
- 免责声明：https://ppgs8903.github.io/md2x-articles/disclaimer.html

## 开发

```bash
npm install
npm run build
node test/markdown.test.js
node test/picker.test.js
node test/connection.test.js
```

技术栈：React 18 + Zustand + TanStack Query/Virtual + React Hook Form + Zod，引擎原生 JS。
