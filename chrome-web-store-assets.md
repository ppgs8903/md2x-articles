# Chrome Web Store 素材清单 — md2x-articles v1.0.0

状态图例：✅ 已有 · ⚠️ 需调整 · ❌ 缺

## 必需素材

| 素材 | 规格 | 状态 | 位置/备注 |
|---|---|---|---|
| 扩展 zip | manifest 在根目录 | ✅ | `~/workspace/your_files/md2x-articles.zip` |
| 图标 | 128×128 PNG | ✅ | `icons/icon128.png`（原创） |
| 截图 | 1280×800 或 640×400，1–5 张 | ⚠️ | 现有演示图 840×1200 不合规，需按 1280×800 重做（编辑/封面/进度/设置） |
| 小宣传图 | 440×280 PNG/JPG | ❌ | 需做：图标 + 名称 + 一句话 |
| 大宣传图（可选） | 1400×560 | ❌ | 可选，建议做 |
| 名称 | ≤75 字符 | ✅ | md2x-articles — Markdown 导入 X 文章 |
| 简短描述 | ≤132 字符 | ✅ | manifest description |
| 详细描述 | 中英双语 | ⚠️ | 按下方草稿填 |
| 分类 | — | ✅ | Productivity（生产力） |
| 语言 | — | ✅ | 中文（简体）为主，可加 English |
| 隐私政策 URL | 公开可访问 | ✅ | https://ppgs8903.github.io/md2x-articles/privacy.html |
| 官网 URL | — | ✅ | https://ppgs8903.github.io/md2x-articles/ |
| 支持邮箱 | 商店必填 | ❌ | 需用户提供（不要用私人邮箱随手填） |

## 审核表单预填答案

- **单一用途**：把用户自己的 Markdown 内容写入其已打开的 X Articles 编辑器。
- **权限理由**
  - `sidePanel`：侧边栏界面。
  - `storage`：本地保存草稿、记录、设置。
  - `scripting`：安装/更新后未刷新 X 页时注入本扩展自己的内容脚本。
  - host `x.com`：定位编辑区并写入用户确认导入的内容。
- **数据收集披露**：不收集任何用户数据（全部本地处理，无遥测/分析/广告）。
- **远程代码**：无。全部代码打包在扩展内，不加载远程 JS。
- **审核测试说明**：需 X 账号登录 → Articles → Write 打开编辑页 → 点扩展图标打开侧边栏 → 导入任意 .md → 点「导入到 X」→ 内容写入编辑器，扩展不自动发布。无测试账号时在说明里写清步骤与模拟演示图链接。

## 详细描述草稿（中）

把 Markdown 一键导入 X Articles 长文编辑器：标题、标题层级、粗体、列表、引用、链接、图片、封面按原文顺序落入。本地图片从相对路径自动匹配文件夹，串行上传，间隔可在设置中调整；导入前自动预检编辑器结构；进度条显示到 100%，可随时停止。全部本地处理，不收集数据；永不自动发布，裁剪与发布由你自己点。第三方工具，与 X Corp. 无关。

## Detailed description draft (EN)

Import Markdown into the X Articles editor in one click: title, headings, bold, lists, quotes, links, images, and cover land in source order. Local images are matched from relative paths, uploaded serially with user-adjustable intervals; the editor structure is pre-checked before import; progress shows to 100% and can be stopped anytime. Everything runs locally with no data collection; it never publishes automatically — crop and publish stay in your hands. Third-party tool, not affiliated with X Corp.

## 上架前检查

- [ ] 截图按 1280×800 重做（不用任何真实账号/文章截图）
- [ ] 440×280 宣传图
- [ ] 支持邮箱确定
- [ ] 商店描述不出现其他产品商标名、不承诺规避平台检测
- [ ] zip 内无 test/、node_modules、参考图
