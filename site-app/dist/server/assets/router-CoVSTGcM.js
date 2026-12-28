import { HeadContent, Link, Scripts, createFileRoute, createRootRoute, createRouter, lazyRouteComponent, notFound } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { initReactI18next, useTranslation } from "react-i18next";
import { ArrowRight, ChevronLeft, ChevronRight, Columns3, Download, LayoutGrid, List } from "lucide-react";
import i18n from "i18next";
import { jsx, jsxs } from "react/jsx-runtime";
// \0rolldown/runtime.js
var __defProp = Object.defineProperty;
var __exportAll = (all, flags) => {
	let target = Object.setPrototypeOf({}, null);
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!(flags & 1)) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return flags & 2 ? target : Object.preventExtensions(target);
};
// src/data/site.ts
var BASE = "/md2x-articles";
var features = [
	{
		en: {
			t: "Formatting, as written",
			d: "Headings, bold, lists, quotes, links. What you wrote is what goes in. Anything that cannot go in is named in the report."
		},
		zh: {
			t: "格式照原样",
			d: "标题、粗体、列表、引用、链接，写成什么样导进去什么样。导不进去的，报告里会写明。"
		}
	},
	{
		en: {
			t: "Images, one at a time",
			d: "Connect the image folder and relative paths match up. One image finishes before the next starts, 1–6 seconds apart."
		},
		zh: {
			t: "图片一张一张传",
			d: "连上图片文件夹，相对路径自动对上。一张传完再传下一张，间隔 1–6 秒随机。"
		}
	},
	{
		en: {
			t: "You pick the cover",
			d: "First image by default. Pick another one, or no cover at all."
		},
		zh: {
			t: "封面自己选",
			d: "默认用第一张图。也可以换一张，或者不要封面。"
		}
	},
	{
		en: {
			t: "Checks before it imports",
			d: "Open the panel and it looks at the editor first. If X redesigned it and things do not match, it stops."
		},
		zh: {
			t: "先检查再导",
			d: "打开侧边栏先看编辑器对不对。X 改版了、结构对不上，就停下，不硬传。"
		}
	},
	{
		en: {
			t: "You can see where it is",
			d: "Progress bar, percentage, which image it is on. Stop it whenever."
		},
		zh: {
			t: "导到哪看得见",
			d: "进度条显示百分比和第几张图。想停随时停。"
		}
	},
	{
		en: {
			t: "Logs when it breaks",
			d: "Errors only by default. Copy the log and the problem is usually obvious."
		},
		zh: {
			t: "出错有日志",
			d: "默认只显示错误。出问题复制一份日志，就能定位。"
		}
	}
];
var shots = [
	{
		src: "demo-edit",
		en: {
			t: "Edit, with auto-check",
			d: "Draft, image matching and connection status, all on this page."
		},
		zh: {
			t: "编辑与自动预检",
			d: "草稿、图片对上没、连上编辑器没，都在这页。"
		}
	},
	{
		src: "demo-cover",
		en: {
			t: "Pick a cover",
			d: "From the article images, or a separate file."
		},
		zh: {
			t: "封面选择",
			d: "从文章图片里挑，或另外选一张。"
		}
	},
	{
		src: "demo-progress",
		en: {
			t: "Import progress",
			d: "Percentage, image count, seconds left to wait."
		},
		zh: {
			t: "导入进度",
			d: "百分比、第几张图、还要等几秒。"
		}
	},
	{
		src: "demo-settings",
		en: {
			t: "Settings",
			d: "Image gap and writing speed, both adjustable."
		},
		zh: {
			t: "设置",
			d: "图片间隔、正文速度，都能改。"
		}
	}
];
var posts = [
	{
		slug: "markdown-to-x-articles-guide",
		title: "怎么把 Markdown 导进 X 长文",
		desc: "连图片文件夹、选封面、导入，就这几步。",
		date: "2026-12-28",
		img: "demo-edit",
		body: [
			{ p: "X 的长文（Articles）编辑器只接受在网页里逐段粘贴，Markdown 写好的稿子搬过去，标题层级、图片位置、链接经常全乱。md2x-articles 把 Markdown 按原文顺序导入：标题、粗体、列表、引用、链接、图片、封面一次落入。" },
			{
				h: "第一步：准备 Markdown 和图片文件夹",
				p: "一级标题作文章标题，## 是小节标题，图片用相对路径引用，图片说明会写进 X 的 caption 字段。把 .md 和图片文件夹放在一起，结构不用改。"
			},
			{
				h: "第二步：打开编辑页，导入 .md",
				p: "新建 Article 草稿，点插件图标打开侧边栏，打开时自动预检。点「导入 .md」选文件，再连接图片文件夹授权——首次必须你授权一次，之后记住，弹窗定位到 Markdown 所在目录。"
			},
			{
				h: "第三步：选封面",
				p: "默认首图作封面，也可从已匹配图片挑一张、单独选本地文件，或不用封面。封面图默认不在正文重复。"
			},
			{
				h: "第四步：导入，Crop 自己点",
				p: "正文慢速写入，图片严格串行、间隔 1–6 秒随机。Crop 确认框由你自己点 Save，插件暂停等待。有进度条，随时停止。"
			},
			{
				h: "导入后检查再发布",
				p: "通读标题层级、图片顺序、链接。报告逐项标明格式落入与降级。最后 Publish 你自己点，插件永不自动发布。"
			},
			{
				h: "常见问题",
				list: [
					"图片没匹配上：确认文件夹已连接、相对路径一致。",
					"编辑器已有内容：导入先全删再写入，重要草稿先备份。",
					"结构对不上：预检停下报告，不盲目上传。"
				]
			}
		]
	},
	{
		slug: "pacing-and-intervals",
		title: "图片为什么一张一张传",
		desc: "串行、间隔 1–6 秒随机，原因很简单：顺序不会乱。",
		date: "2026-12-28",
		img: "demo-settings",
		body: [
			{ p: "图片一张接一张串行落入编辑器，顺序和裁剪确认都更可控。默认串行、间隔随机且可在设置调整。" },
			{
				h: "图片：严格串行，1–6 秒均匀随机",
				p: "一张落入、CROP 确认完成才下一张，绝不并行。等待是 1–6 秒均匀随机，设置可调上下限。每图只给一个上传入口赋值一次，增量大于 1 自动删多余。"
			},
			{
				h: "正文：分段慢速，快慢随机",
				p: "按段落组写入，组间随机停顿，默认慢速。富文本粘贴保留格式，不逐字模拟打字。"
			},
			{
				h: "不做的事",
				list: [
					"只操作你已打开的编辑器页面。",
					"不批量、不自动发布，Crop 自己点。",
					"平台提示停队列；连续失败自动停止。",
					"距上次导入不到 10 分钟再次导入弹窗提醒。"
				]
			},
			{
				h: "间隔是用户设置",
				p: "串行与随机间隔让顺序稳定，上下限可改。导入前确认内容与账号使用符合平台规则。"
			}
		]
	},
	{
		slug: "x-articles-lexical-redesign",
		title: "X 改版后，旧导入工具为什么不能用了",
		desc: "编辑器换成 Lexical，旧工具找不到正文框了。",
		date: "2026-12-28",
		img: "demo-progress",
		body: [
			{ p: "2026 年 12 月，X 把 Articles 开放给所有账号，编辑器换成 Lexical。靠旧结构工作的导入工具失效：找不到正文框、图片传两次、格式全丢。" },
			{
				h: "旧与新的区别",
				p: "旧版基于 Draft.js，工具可拿实例直写。新版 Lexical 正文是带 data-article-part=\"body\" 的 contenteditable，标题是独立 textarea，老办法全部落空。"
			},
			{
				h: "三个典型故障",
				list: [
					"格式丢失：逐段纯文本被合并。连续正文合并一次富文本粘贴并逐项检测。",
					"图片两次：两个相同媒体入口，多通道叠加重复。只保留单通道、赋值一次、增量验证。",
					"封面找不到：入口在标题上方隐藏文件框，按结构精确定位。"
				]
			},
			{
				h: "改版保护",
				p: "打开先预检结构指纹，对不上停止导入并报告。导入前备份已有草稿到内存，页面错误立即停队列。"
			},
			{
				h: "建议",
				p: "改版后先短文试导入再导长文。日志默认 ERROR，出问题复制诊断定位。"
			}
		]
	}
];
var legal = {
	privacy: {
		title: "隐私政策 Privacy Policy",
		sections: [
			{
				h: "一句话版本",
				p: "md2x-articles 在浏览器本地运行，不收集、不上传、不出售任何数据。没有账号、遥测、广告、第三方分析。Runs locally; collects, uploads and sells no data."
			},
			{
				h: "本地处理 Local processing",
				p: "解析、转换、图片匹配都在扩展内完成，内容只写入你已打开登录的 X Articles 编辑页。Never sent to developer or third-party servers."
			},
			{
				h: "本地存储 Local data",
				p: "草稿与导入记录（最近 50 条）、设置、授权文件夹句柄（IndexedDB）、运行日志（不记文章全文）。卸载或清理即删除。"
			},
			{
				h: "权限 Permissions",
				p: "sidePanel 显示界面；storage 保存本地数据；scripting 注入自身内容脚本；x.com 站点权限定位编辑区写入。不读 cookie、密码、令牌。"
			},
			{
				h: "网络 Network",
				p: "不向开发者服务器发请求。仅 Markdown 引用远程图片时从原链接下载（不带凭据）。生效日期 2026-12-28。"
			}
		]
	},
	terms: {
		title: "服务条款 Terms of Service",
		sections: [
			{
				h: "服务内容",
				p: "把 Markdown 写入 X Articles 编辑器的扩展。永不自动发布，Crop 与发布由你操作。"
			},
			{
				h: "你的责任",
				p: "对内容权利与合法性负责，遵守 X 条款与法律，不发垃圾、不骚扰、不违规自动化。发布前自行检查导入结果。"
			},
			{
				h: "自动化风险自担",
				p: "自动写入可能触发平台限流、限制或账号处置。间隔是用户可调节奏选项，不承诺检测结果，后果自担。"
			},
			{
				h: "可用性与责任限制",
				p: "X 结构变更可能使扩展失效，不保证更新兼容。法律允许范围内不对直接间接损失负责。生效日期 2026-12-28。"
			}
		]
	},
	disclaimer: {
		title: "免责声明 Disclaimer",
		sections: [
			{
				h: "非官方产品",
				p: "独立第三方工具，与 X Corp. 无关，未经认可、赞助或背书。Not affiliated with X Corp."
			},
			{
				h: "商标",
				p: "X、Twitter 及相关标志是 X Corp. 商标，Markdown 是其权利人商标。提及仅说明兼容对象。名称与图标为原创。"
			},
			{
				h: "无担保",
				p: "按「现状」提供，不担保适销性、格式保真、持续可用。导入前备份，导入会删除编辑器已有内容。"
			},
			{
				h: "平台风险",
				p: "自动化写入可能违反平台规则导致账号限制，风险使用者自担。生效日期 2026-12-28。"
			}
		]
	}
};
var postsEn = {
	"markdown-to-x-articles-guide": {
		title: "How to get Markdown into X Articles",
		desc: "Connect the image folder, pick a cover, import. That is most of it.",
		body: [
			{ p: "The X Articles editor expects you to paste things in by hand. Move a finished Markdown draft over that way and the headings, image positions and links usually end up scrambled. md2x-articles puts it in in order: title, formatting, images, cover." },
			{
				h: "1. Keep the .md and the images together",
				p: "The first H1 becomes the title, ## are section headings, images use relative paths, and image alt text goes into X's caption field. No need to rearrange your folders."
			},
			{
				h: "2. Open the editor, load the file",
				p: "Start a new Article draft and open the side panel. It checks the editor right away. Load your .md, then connect the image folder. You approve it once; after that it remembers, and the picker opens at the .md file's folder."
			},
			{
				h: "3. Pick a cover",
				p: "First image by default. Pick a different matched image, choose a file from disk, or skip the cover. The cover image is not repeated in the body unless you ask for it."
			},
			{
				h: "4. Import. Crop is your click",
				p: "Text goes in slowly, in sections. Images go one at a time, 1–6 seconds apart. When X asks you to confirm a crop, you click Save and the import waits. There is a progress bar, and a stop button."
			},
			{
				h: "Read it before you publish",
				p: "Check the headings, image order and links. The report lists what went in and what was downgraded. Publish is your click. The extension never publishes for you."
			},
			{
				h: "Common problems",
				list: [
					"Image not matched: check the folder is connected and the relative path is right.",
					"Editor already has content: import clears it first. Save old drafts elsewhere.",
					"Structure does not match: the check stops the import instead of guessing."
				]
			}
		]
	},
	"pacing-and-intervals": {
		title: "Why images go in one at a time",
		desc: "One at a time, 1–6 seconds apart. Simple reason: the order stays right.",
		body: [
			{ p: "Images land in the editor one after another, so the order and the crop confirmations stay manageable. The gap is random, and you can change it in settings." },
			{
				h: "Images: strictly one at a time, 1–6s random",
				p: "One image goes in, you confirm the crop, then the next. Never in parallel. The wait is a uniform random 1–6 seconds, adjustable. Each image is sent through one upload path, once, and if an extra copy appears it gets removed."
			},
			{
				h: "Text: in sections, uneven pace",
				p: "Paragraphs go in as groups with random pauses between them, slow by default. Rich-text paste keeps the formatting. It does not fake typing character by character."
			},
			{
				h: "What it does not do",
				list: [
					"Only touches the editor page you already have open.",
					"No bulk posting, no auto-publish. Crop is your click.",
					"If X shows a warning, the queue stops. Repeated failures stop it too.",
					"Importing again within 10 minutes pops a reminder first."
				]
			},
			{
				h: "The gap is your setting",
				p: "Serial uploads with a random gap keep the order stable. The bounds are yours to change. Before importing, make sure your content and account use follow the platform rules."
			}
		]
	},
	"x-articles-lexical-redesign": {
		title: "X redesigned Articles. The old tools broke.",
		desc: "The editor moved to Lexical, and tools built for the old one cannot find the text box.",
		body: [
			{ p: "In December 2026 X opened Articles to every account and replaced the editor with Lexical. Import tools built for the old editor stopped working: no text box found, images inserted twice, formatting gone." },
			{
				h: "What changed",
				p: "The old editor was Draft.js, and tools could write into its instance directly. The new one is a Lexical contenteditable marked data-article-part=\"body\", with the title in a separate textarea. The old tricks find nothing."
			},
			{
				h: "Three ways it broke",
				list: [
					"Formatting lost: pasting paragraph by paragraph got merged. Fix: paste continuous text as one rich-text block, then check each element.",
					"Images twice: two identical media inputs, multiple paths stacking. Fix: one path, send once, verify the count.",
					"Cover not found: the input hides above the title. Fix: locate it by structure."
				]
			},
			{
				h: "If X redesigns again",
				p: "The panel checks the editor structure when it opens. If it does not match, import stops and says so. Your existing draft is backed up in memory before importing, and a page error stops the queue."
			},
			{
				h: "Practical advice",
				p: "After a redesign, try a short article before a long one. Logs show errors by default; copy the diagnostics if something looks off."
			}
		]
	}
};
// src/lib/i18n.ts
var en = {
	nav: {
		features: "Features",
		blog: "Blog",
		shots: "Screenshots",
		install: "Install",
		download: "Download",
		tag: "Markdown to X Articles"
	},
	hero: {
		t1: "Wrote it in Markdown?",
		t2a: "Put it in ",
		t2b: "X Articles",
		sub: "No more copy-pasting paragraph by paragraph. Title, formatting, images and cover go in, in the order you wrote them. Crop and Publish stay your clicks.",
		dl: "Download the zip",
		steps: "Install steps",
		meta: "Chrome extension v1.0.0 · Free · Runs locally · Collects nothing · Never publishes for you"
	},
	shots: {
		title: "What it looks like",
		sub: "A side panel, any width. Edit, cover, progress, settings."
	},
	features: {
		title: "What it does",
		sub: "X replaced the Articles editor in December 2026 and the old tools stopped working. This one is built for the new editor. It checks the page first, and if the structure does not match, it stops."
	},
	install: {
		title: "Install",
		sub: "Not in the Chrome Web Store yet. Load it in developer mode, four steps.",
		noteH: "Two things first: ",
		note: "importing clears whatever is already in the editor, so start a new draft if you want to keep the old one. Images go in one at a time, 1–6 seconds apart by default. Too slow? Change it in settings.",
		steps: [
			["Download and unzip", "Download the zip and unzip it somewhere permanent."],
			["Open the extensions page", "Go to chrome://extensions and turn on Developer mode."],
			["Load it", "Click \"Load unpacked\" and pick the unzipped folder."],
			["Use it", "Open an X Articles editor, click the extension icon, pick your .md, connect the image folder, hit Import."]
		]
	},
	blog: {
		title: "Blog",
		sub: "How to use it, and why it works the way it does.",
		read: "Read",
		more: "Keep reading",
		back: "← Blog",
		all: "All posts",
		layout: "Layout",
		grid: "Grid",
		list: "List",
		masonry: "Masonry"
	},
	faq: {
		title: "Questions",
		items: [
			["Why do I have to connect a folder?", "Browsers do not let extensions read your files quietly. You approve the folder once, it remembers, and the picker opens at your .md file's folder after that."],
			["Will images go in twice?", "There is one upload path and each image is sent once. After each insert it counts, and removes extras if any show up."],
			["What if X changes the editor again?", "It checks the editor structure first. If it does not match, it stops and tells you. Your draft stays intact."],
			["Where does my data go?", "Nowhere. It all stays in your browser. Details in the privacy policy."]
		]
	},
	dl2: "Download v1.0.0",
	marquee: [
		".md in, article out",
		"Images one at a time",
		"1–6s random gap",
		"You pick the cover",
		"You click Crop",
		"Never publishes for you",
		"Runs locally",
		"Stops if X redesigns"
	],
	footer: {
		desc: "Markdown in, X Article out. Runs locally, collects nothing. Crop and Publish are your clicks.",
		notx: "v1.0.0 · Not affiliated with X Corp.",
		product: "Product",
		resources: "Resources",
		dlzip: "Download zip",
		privacy: "Privacy Policy",
		terms: "Terms of Service",
		disclaimer: "Disclaimer",
		fine: "Independent tool, not an X product"
	},
	carousel: {
		prev: "Previous",
		next: "Next"
	}
};
var zh = {
	nav: {
		features: "功能",
		blog: "博客",
		shots: "截图",
		install: "安装",
		download: "下载",
		tag: "Markdown → X 文章"
	},
	hero: {
		t1: "Markdown 写好了？",
		t2a: "导进 ",
		t2b: "X 长文",
		sub: "不用再一段一段复制粘贴。标题、格式、图片、封面按原文顺序进编辑器。Crop 和发布，你自己点。",
		dl: "下载插件 zip",
		steps: "安装步骤",
		meta: "Chrome 扩展 v1.0.0 · 免费 · 在本地跑 · 不收集数据 · 不替你发布"
	},
	shots: {
		title: "长这样",
		sub: "侧边栏，拖多宽都行。下面是编辑、封面、进度、设置四页。"
	},
	features: {
		title: "它能做什么",
		sub: "2026 年 12 月 X 换了编辑器，旧工具都失效了。这个是按新版重写的，导之前先检查，结构对不上就不导。"
	},
	install: {
		title: "安装",
		sub: "还没上架商店，用开发者模式加载，四步。",
		noteH: "两件事先说清：",
		note: "导入会清空编辑器里已有的内容，旧草稿先另存。图片一张一张传，默认间隔 1–6 秒随机，嫌慢可以在设置里改。",
		steps: [
			["下载解压", "下载 zip，解压到一个固定文件夹，别删。"],
			["打开扩展页", "地址栏输入 chrome://extensions，打开开发者模式。"],
			["加载", "点「加载已解压的扩展程序」，选刚解压的文件夹。"],
			["开始用", "打开 X 长文编辑页，点插件图标，选 .md，连上图片文件夹，点导入。"]
		]
	},
	blog: {
		title: "博客",
		sub: "用法和一些说明。",
		read: "阅读全文",
		more: "继续阅读",
		back: "← 博客",
		all: "全部文章",
		layout: "布局",
		grid: "网格",
		list: "列表",
		masonry: "瀑布流"
	},
	faq: {
		title: "常见问题",
		items: [
			["图片为什么要连接文件夹？", "浏览器不让插件偷偷读你的文件夹。第一次授权一次，之后它记得，弹窗直接定位到 .md 所在目录。"],
			["会不会每张图传两次？", "只用一个上传入口，每张图只传一次。传完数一下，多了自动删掉。"],
			["X 再改版怎么办？", "先检查编辑器结构，对不上就停下告诉你，不会把草稿导坏。"],
			["数据去哪了？", "都在你电脑上，不收集、不上传。细节看隐私政策。"]
		]
	},
	dl2: "下载 v1.0.0",
	marquee: [
		".md 直接导入",
		"图片一张一张传",
		"间隔 1–6 秒随机",
		"封面自己选",
		"Crop 自己点",
		"不替你发布",
		"在本地跑",
		"X 改版就停下"
	],
	footer: {
		desc: "Markdown 写好，导进 X 长文。在本地跑，不收集数据，Crop 和发布你自己点。",
		notx: "v1.0.0 · 与 X Corp. 无关",
		product: "产品",
		resources: "资源与协议",
		dlzip: "下载插件 zip",
		privacy: "隐私政策",
		terms: "服务条款",
		disclaimer: "免责声明",
		fine: "独立第三方工具，非 X 官方产品"
	},
	carousel: {
		prev: "上一张",
		next: "下一张"
	}
};
if (!i18n.isInitialized) i18n.use(initReactI18next).init({
	lng: "en",
	fallbackLng: "en",
	resources: {
		en: { translation: en },
		zh: { translation: zh }
	},
	interpolation: { escapeValue: false }
});
function initLang() {
	try {
		const s = localStorage.getItem("md2x-lang");
		if (s === "zh" || s === "en") i18n.changeLanguage(s);
	} catch {}
}
var i18n_default = i18n;
// src/components/site.tsx
var useLang = () => {
	const { t, i18n: ii } = useTranslation();
	return {
		t,
		lang: ii.language === "zh" ? "zh" : "en"
	};
};
var Wrap = ({ children, className = "" }) => /* @__PURE__ */ jsx("div", {
	className: `mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`,
	children
});
var Btn = ({ href, children, ghost }) => /* @__PURE__ */ jsx("a", {
	href,
	...href.endsWith(".zip") ? { download: true } : {},
	className: ghost ? "inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 font-semibold text-ink hover:bg-mist" : "inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark",
	children
});
function LangToggle() {
	const { lang } = useLang();
	const set = (l) => {
		i18n_default.changeLanguage(l);
		try {
			localStorage.setItem("md2x-lang", l);
		} catch {}
		document.documentElement.lang = l === "zh" ? "zh-CN" : "en";
	};
	return /* @__PURE__ */ jsx("div", {
		className: "flex items-center rounded-full border border-line p-0.5 text-[13px] font-semibold",
		role: "group",
		"aria-label": "Language",
		children: ["en", "zh"].map((l) => /* @__PURE__ */ jsx("button", {
			onClick: () => set(l),
			"aria-pressed": lang === l,
			className: `rounded-full px-2.5 py-1 ${lang === l ? "bg-mist text-ink" : "text-grey hover:text-ink"}`,
			children: l === "en" ? "EN" : "中文"
		}, l))
	});
}
function Header() {
	const { t } = useLang();
	useEffect(() => {
		initLang();
	}, []);
	return /* @__PURE__ */ jsx("header", {
		className: "sticky top-0 z-50 border-b border-line bg-bg/90 backdrop-blur",
		children: /* @__PURE__ */ jsxs(Wrap, {
			className: "flex h-14 items-center gap-3",
			children: [/* @__PURE__ */ jsxs("a", {
				href: `${BASE}/`,
				className: "flex min-w-0 items-center gap-2.5",
				children: [
					/* @__PURE__ */ jsx("img", {
						src: `${BASE}/assets/icon.png`,
						alt: "",
						width: 36,
						height: 36,
						className: "rounded-lg"
					}),
					/* @__PURE__ */ jsx("span", {
						className: "hidden whitespace-nowrap text-base font-bold min-[480px]:inline sm:text-lg",
						children: "md2x-articles"
					}),
					/* @__PURE__ */ jsx("span", {
						className: "hidden text-sm text-grey lg:inline",
						children: t("nav.tag")
					})
				]
			}), /* @__PURE__ */ jsxs("nav", {
				className: "ml-auto flex shrink-0 items-center gap-3 whitespace-nowrap text-[15px] font-medium sm:gap-5",
				"aria-label": "Main",
				children: [
					/* @__PURE__ */ jsx("a", {
						className: "hidden hover:text-brand md:inline",
						href: `${BASE}/#features`,
						children: t("nav.features")
					}),
					/* @__PURE__ */ jsx(Link, {
						className: "hover:text-brand",
						to: "/blog",
						children: t("nav.blog")
					}),
					/* @__PURE__ */ jsx("a", {
						className: "hidden hover:text-brand md:inline",
						href: `${BASE}/#install`,
						children: t("nav.install")
					}),
					/* @__PURE__ */ jsx(LangToggle, {}),
					/* @__PURE__ */ jsxs("a", {
						href: `${BASE}/md2x-articles.zip`,
						download: true,
						className: "group inline-flex items-center gap-2 rounded-full bg-brand py-1.5 pl-4 pr-1.5 font-semibold text-white hover:bg-brand-dark",
						children: [
							/* @__PURE__ */ jsx(Download, { size: 16 }),
							t("nav.download"),
							/* @__PURE__ */ jsx("span", {
								className: "rounded-full bg-white/20 px-2 py-0.5 text-xs font-bold",
								children: "v1.0.0"
							})
						]
					})
				]
			})]
		})
	});
}
function Footer() {
	const { t } = useLang();
	return /* @__PURE__ */ jsxs("footer", {
		className: "border-t border-line bg-panel",
		children: [/* @__PURE__ */ jsxs(Wrap, {
			className: "grid gap-6 py-8 md:grid-cols-[1.4fr_1fr_1fr]",
			children: [
				/* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ jsx("img", {
							src: `${BASE}/assets/icon.png`,
							alt: "",
							width: 36,
							height: 36,
							className: "rounded-lg"
						}), /* @__PURE__ */ jsx("b", {
							className: "text-lg",
							children: "md2x-articles"
						})]
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-2 max-w-sm text-sm leading-6 text-grey",
						children: t("footer.desc")
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-2 text-sm text-grey/70",
						children: t("footer.notx")
					})
				] }),
				/* @__PURE__ */ jsxs("nav", {
					"aria-label": t("footer.product"),
					children: [/* @__PURE__ */ jsx("h3", {
						className: "font-bold",
						children: t("footer.product")
					}), /* @__PURE__ */ jsxs("ul", {
						className: "mt-2.5 space-y-1.5 text-sm text-grey",
						children: [
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("a", {
								className: "hover:text-ink",
								href: `${BASE}/#features`,
								children: t("nav.features")
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("a", {
								className: "hover:text-ink",
								href: `${BASE}/#shots`,
								children: t("nav.shots")
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("a", {
								className: "hover:text-ink",
								href: `${BASE}/#install`,
								children: t("nav.install")
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("a", {
								className: "hover:text-ink",
								href: `${BASE}/md2x-articles.zip`,
								download: true,
								children: t("footer.dlzip")
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("a", {
								className: "hover:text-ink",
								href: "https://github.com/ppgs8903/md2x-articles",
								children: "GitHub"
							}) })
						]
					})]
				}),
				/* @__PURE__ */ jsxs("nav", {
					"aria-label": t("footer.resources"),
					children: [/* @__PURE__ */ jsx("h3", {
						className: "font-bold",
						children: t("footer.resources")
					}), /* @__PURE__ */ jsxs("ul", {
						className: "mt-2.5 space-y-1.5 text-sm text-grey",
						children: [
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								className: "hover:text-ink",
								to: "/blog",
								children: t("nav.blog")
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								className: "hover:text-ink",
								to: "/privacy",
								children: t("footer.privacy")
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								className: "hover:text-ink",
								to: "/terms",
								children: t("footer.terms")
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								className: "hover:text-ink",
								to: "/disclaimer",
								children: t("footer.disclaimer")
							}) })
						]
					})]
				})
			]
		}), /* @__PURE__ */ jsx("div", {
			className: "border-t border-line",
			children: /* @__PURE__ */ jsxs(Wrap, {
				className: "flex flex-wrap gap-x-6 gap-y-1 py-3 text-xs text-grey/70",
				children: [
					/* @__PURE__ */ jsx("span", { children: "© 2026 md2x-articles" }),
					/* @__PURE__ */ jsx("span", { children: "Markdown → X Articles" }),
					/* @__PURE__ */ jsx("span", { children: t("footer.fine") })
				]
			})
		})]
	});
}
var Section = ({ id, title, sub, children }) => /* @__PURE__ */ jsx("section", {
	id,
	className: "py-10 sm:py-14",
	children: /* @__PURE__ */ jsxs(Wrap, { children: [
		/* @__PURE__ */ jsx("h2", {
			className: "text-2xl font-bold tracking-tight sm:text-3xl",
			children: title
		}),
		sub && /* @__PURE__ */ jsx("p", {
			className: "mt-2 max-w-2xl leading-6 text-grey",
			children: sub
		}),
		/* @__PURE__ */ jsx("div", {
			className: "mt-6",
			children
		})
	] })
});
function Marquee() {
	const { t } = useLang();
	const items = t("marquee", { returnObjects: true });
	const row = [...items, ...items];
	return /* @__PURE__ */ jsx("div", {
		className: "marquee-wrap marquee-mask overflow-hidden border-y border-line py-2.5",
		"aria-hidden": "true",
		children: /* @__PURE__ */ jsx("div", {
			className: "marquee-track flex w-max items-center",
			children: row.map((x, i) => /* @__PURE__ */ jsxs("span", {
				className: "flex items-center whitespace-nowrap text-sm text-grey",
				children: [/* @__PURE__ */ jsx("span", {
					className: "px-5",
					children: x
				}), /* @__PURE__ */ jsx("span", {
					className: "text-brand",
					children: "/"
				})]
			}, i))
		})
	});
}
function Carousel() {
	const { t, lang } = useLang();
	const [i, setI] = useState(0);
	const [paused, setPaused] = useState(false);
	const drag = useRef(null);
	useEffect(() => {
		if (paused) return;
		const id = setInterval(() => setI((v) => (v + 1) % shots.length), 4e3);
		return () => clearInterval(id);
	}, [paused]);
	const go = (n) => setI((n + shots.length) % shots.length);
	const off = (n) => {
		let d = n - i;
		if (d > shots.length / 2) d -= shots.length;
		if (d < -shots.length / 2) d += shots.length;
		return d;
	};
	return /* @__PURE__ */ jsxs("div", {
		onMouseEnter: () => setPaused(true),
		onMouseLeave: () => setPaused(false),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "relative h-[430px] touch-pan-y select-none overflow-hidden sm:h-[460px]",
			onPointerDown: (e) => {
				drag.current = e.clientX;
			},
			onPointerUp: (e) => {
				if (drag.current === null) return;
				const dx = e.clientX - drag.current;
				drag.current = null;
				if (dx < -40) go(i + 1);
				else if (dx > 40) go(i - 1);
			},
			children: [
				shots.map((s, n) => {
					const d = off(n);
					const abs = Math.abs(d);
					return /* @__PURE__ */ jsx("article", {
						"aria-hidden": d !== 0,
						onClick: () => d !== 0 && go(n),
						className: "absolute left-1/2 top-2 w-[min(620px,84vw)] cursor-pointer overflow-hidden rounded-3xl border border-line bg-panel shadow-2xl transition-transform duration-500 ease-out",
						style: {
							transform: `translateX(calc(-50% + ${d * 58}%)) scale(${d === 0 ? 1 : .88})`,
							opacity: abs > 1 ? 0 : d === 0 ? 1 : .35,
							zIndex: 10 - abs,
							pointerEvents: abs > 1 ? "none" : "auto"
						},
						children: /* @__PURE__ */ jsxs("div", {
							className: "grid sm:grid-cols-[1fr_auto]",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "order-2 p-5 sm:order-1 sm:p-7",
								children: [
									/* @__PURE__ */ jsxs("p", {
										className: "text-sm font-bold text-brand",
										children: [
											n + 1,
											" / ",
											shots.length
										]
									}),
									/* @__PURE__ */ jsx("h3", {
										className: "mt-2 text-2xl font-bold",
										children: s[lang].t
									}),
									/* @__PURE__ */ jsx("p", {
										className: "mt-2 leading-6 text-grey",
										children: s[lang].d
									})
								]
							}), /* @__PURE__ */ jsx("div", {
								className: "grid-bg order-1 bg-mist p-4 sm:order-2",
								children: /* @__PURE__ */ jsx("img", {
									src: `${BASE}/assets/${s.src}.webp`,
									alt: s[lang].t,
									width: 560,
									height: 800,
									draggable: false,
									className: "mx-auto h-[240px] w-auto rounded-2xl shadow-2xl ring-1 ring-line sm:h-[330px]"
								})
							})]
						})
					}, s.src);
				}),
				/* @__PURE__ */ jsx("button", {
					"aria-label": t("carousel.prev"),
					onClick: () => go(i - 1),
					className: "absolute left-1 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-panel text-ink shadow-lg hover:border-brand hover:text-brand sm:left-4",
					children: /* @__PURE__ */ jsx(ChevronLeft, { size: 22 })
				}),
				/* @__PURE__ */ jsx("button", {
					"aria-label": t("carousel.next"),
					onClick: () => go(i + 1),
					className: "absolute right-1 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-panel text-ink shadow-lg hover:border-brand hover:text-brand sm:right-4",
					children: /* @__PURE__ */ jsx(ChevronRight, { size: 22 })
				})
			]
		}), /* @__PURE__ */ jsx("div", {
			className: "mt-1 flex items-center justify-center gap-1.5",
			children: shots.map((x, n) => /* @__PURE__ */ jsx("button", {
				"aria-label": `${n + 1}`,
				onClick: () => go(n),
				className: "py-2",
				children: /* @__PURE__ */ jsx("span", { className: `block h-1.5 rounded-full transition-all duration-300 ${n === i ? "w-10 bg-brand" : "w-4 bg-line hover:bg-grey"}` })
			}, x.src))
		})]
	});
}
var imgH = [
	"h-44",
	"h-28",
	"h-56",
	"h-36"
];
var BlogCard = ({ p, index = 0, variant = "masonry" }) => {
	const { t, lang } = useLang();
	const c = lang === "en" ? postsEn[p.slug] : p;
	const img = (cls) => /* @__PURE__ */ jsx("img", {
		src: `${BASE}/assets/${p.img}.webp`,
		alt: "",
		width: 560,
		height: 800,
		loading: "lazy",
		className: cls
	});
	const body = (extra = "", readCls = "mt-3") => /* @__PURE__ */ jsxs("div", {
		className: `p-4 ${extra}`,
		children: [
			/* @__PURE__ */ jsx("time", {
				className: "text-sm font-medium text-brand",
				children: p.date
			}),
			/* @__PURE__ */ jsx("h3", {
				className: "mt-2 text-xl font-bold leading-snug",
				children: /* @__PURE__ */ jsx(Link, {
					className: "hover:text-brand",
					to: "/blog/$slug",
					params: { slug: p.slug },
					children: c.title
				})
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-2 text-sm leading-6 text-grey",
				children: c.desc
			}),
			/* @__PURE__ */ jsxs(Link, {
				className: `${readCls} inline-flex items-center gap-1.5 font-semibold text-brand`,
				to: "/blog/$slug",
				params: { slug: p.slug },
				children: [t("blog.read"), /* @__PURE__ */ jsx(ArrowRight, { size: 16 })]
			})
		]
	});
	if (variant === "list") return /* @__PURE__ */ jsxs("article", {
		className: "flex overflow-hidden rounded-3xl border border-line bg-panel hover:border-brand/60",
		children: [/* @__PURE__ */ jsx(Link, {
			to: "/blog/$slug",
			params: { slug: p.slug },
			className: "grid-bg grid w-24 shrink-0 place-items-center bg-mist p-2 sm:w-44 sm:p-3",
			children: img("h-28 w-auto rounded-xl ring-1 ring-line sm:h-36")
		}), body("min-w-0 self-center")]
	});
	if (variant === "grid") return /* @__PURE__ */ jsxs("article", {
		className: "flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-panel hover:border-brand/60",
		children: [/* @__PURE__ */ jsx(Link, {
			to: "/blog/$slug",
			params: { slug: p.slug },
			className: "grid-bg grid h-44 place-items-center bg-mist p-3",
			children: img("h-36 w-auto rounded-xl ring-1 ring-line")
		}), body("flex flex-1 flex-col", "mt-auto pt-3")]
	});
	return /* @__PURE__ */ jsxs("article", {
		className: "mb-4 break-inside-avoid overflow-hidden rounded-3xl border border-line bg-panel hover:border-brand/60",
		children: [/* @__PURE__ */ jsx(Link, {
			to: "/blog/$slug",
			params: { slug: p.slug },
			className: "grid-bg block bg-mist p-3",
			children: img(`mx-auto ${imgH[index % 4]} w-auto rounded-xl ring-1 ring-line`)
		}), body()]
	});
};
var Masonry = ({ children }) => /* @__PURE__ */ jsx("div", {
	className: "columns-1 gap-4 sm:columns-2 lg:columns-3",
	children
});
var layoutOpts = [
	{
		id: "grid",
		icon: LayoutGrid
	},
	{
		id: "list",
		icon: List
	},
	{
		id: "masonry",
		icon: Columns3
	}
];
function BlogPosts({ items }) {
	const { t } = useLang();
	const [layout, setLayout] = useState("grid");
	useEffect(() => {
		try {
			const s = localStorage.getItem("md2x-blog-layout");
			if (s === "grid" || s === "list" || s === "masonry") setLayout(s);
		} catch {}
	}, []);
	const pick = (l) => {
		setLayout(l);
		try {
			localStorage.setItem("md2x-blog-layout", l);
		} catch {}
	};
	return /* @__PURE__ */ jsxs("div", { children: [
		/* @__PURE__ */ jsxs("div", {
			className: "mb-5 flex items-center justify-end gap-2",
			children: [/* @__PURE__ */ jsx("span", {
				className: "text-sm text-grey",
				children: t("blog.layout")
			}), /* @__PURE__ */ jsx("div", {
				className: "flex items-center rounded-full border border-line p-0.5 text-[13px] font-semibold",
				role: "group",
				"aria-label": t("blog.layout"),
				children: layoutOpts.map(({ id, icon: Icon }) => /* @__PURE__ */ jsxs("button", {
					onClick: () => pick(id),
					"aria-pressed": layout === id,
					className: `inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 ${layout === id ? "bg-mist text-ink" : "text-grey hover:text-ink"}`,
					children: [/* @__PURE__ */ jsx(Icon, { size: 15 }), t(`blog.${id}`)]
				}, id))
			})]
		}),
		layout === "grid" && /* @__PURE__ */ jsx("div", {
			className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
			children: items.map((p, i) => /* @__PURE__ */ jsx(BlogCard, {
				p,
				index: i,
				variant: "grid"
			}, p.slug))
		}),
		layout === "list" && /* @__PURE__ */ jsx("div", {
			className: "mx-auto flex max-w-3xl flex-col gap-4",
			children: items.map((p, i) => /* @__PURE__ */ jsx(BlogCard, {
				p,
				index: i,
				variant: "list"
			}, p.slug))
		}),
		layout === "masonry" && /* @__PURE__ */ jsx(Masonry, { children: items.map((p, i) => /* @__PURE__ */ jsx(BlogCard, {
			p,
			index: i,
			variant: "masonry"
		}, p.slug)) })
	] });
}
// src/lib/seo.ts
var SITE = "https://ppgs8903.github.io/md2x-articles";
var OG_IMAGE = `${SITE}/assets/demo-edit.png`;
var head = (title, desc, path = "/") => ({
	meta: [
		{ title },
		{
			name: "description",
			content: desc
		},
		{
			property: "og:title",
			content: title
		},
		{
			property: "og:description",
			content: desc
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			property: "og:url",
			content: SITE + path
		},
		{
			property: "og:image",
			content: OG_IMAGE
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	],
	links: [{
		rel: "canonical",
		href: SITE + path
	}]
});
var jsonLd = (o) => [{
	type: "application/ld+json",
	children: JSON.stringify(o)
}];
// src/styles.css?url
var styles_default = "/md2x-articles/assets/styles-BlP7RxMq.css";
// src/routes/__root.tsx
var Route$6 = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "md2x-articles — Markdown to X Articles" },
			{
				name: "description",
				content: "Put a finished Markdown draft into the X Articles editor. Title, formatting, images and cover, in order. Runs locally, collects nothing."
			},
			{
				name: "theme-color",
				content: "#09090b"
			},
			{
				property: "og:site_name",
				content: "md2x-articles"
			},
			{
				property: "og:image",
				content: OG_IMAGE
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			}
		],
		links: [{
			rel: "stylesheet",
			href: styles_default
		}, {
			rel: "icon",
			href: "/md2x-articles/assets/icon.png"
		}],
		scripts: jsonLd({
			"@context": "https://schema.org",
			"@type": "SoftwareApplication",
			name: "md2x-articles",
			applicationCategory: "BrowserApplication",
			operatingSystem: "Chrome",
			url: SITE + "/",
			offers: {
				"@type": "Offer",
				price: "0",
				priceCurrency: "USD"
			}
		})
	}),
	shellComponent: RootDocument,
	notFoundComponent: () => /* @__PURE__ */ jsxs("main", {
		className: "mx-auto max-w-3xl px-6 py-24",
		children: [/* @__PURE__ */ jsx("h1", {
			className: "text-4xl font-bold",
			children: "Page not found"
		}), /* @__PURE__ */ jsx("p", {
			className: "mt-4 text-grey",
			children: /* @__PURE__ */ jsx("a", {
				className: "font-semibold text-brand",
				href: "/md2x-articles/",
				children: "Back home"
			})
		})]
	})
});
function RootDocument({ children }) {
	return /* @__PURE__ */ jsxs("html", {
		lang: "en",
		children: [/* @__PURE__ */ jsx("head", { children: /* @__PURE__ */ jsx(HeadContent, {}) }), /* @__PURE__ */ jsxs("body", { children: [
			/* @__PURE__ */ jsx(Header, {}),
			children,
			/* @__PURE__ */ jsx(Footer, {}),
			/* @__PURE__ */ jsx(Scripts, {})
		] })]
	});
}
// src/routes/index.tsx
var $$splitComponentImporter$5 = () => import("./routes-f6LzUOCT.js");
var Route$5 = createFileRoute("/")({
	head: () => head("md2x-articles — Markdown to X Articles", "Put a finished Markdown draft into the X Articles editor. Title, formatting, images and cover, in order.", "/"),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
// src/routes/disclaimer.tsx?tsr-shared=1
var doc$2 = legal["disclaimer"];
// src/routes/disclaimer.tsx
var $$splitComponentImporter$4 = () => import("./disclaimer-BIbnxiKP.js");
var Route$4 = createFileRoute("/disclaimer")({
	head: () => head(doc$2.title + " — md2x-articles", doc$2.sections[0].p, "/disclaimer/"),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
// src/routes/privacy.tsx?tsr-shared=1
var doc$1 = legal["privacy"];
// src/routes/privacy.tsx
var $$splitComponentImporter$3 = () => import("./privacy-Dn7LY8RR.js");
var Route$3 = createFileRoute("/privacy")({
	head: () => head(doc$1.title + " — md2x-articles", doc$1.sections[0].p, "/privacy/"),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
// src/routes/terms.tsx?tsr-shared=1
var doc = legal["terms"];
// src/routes/terms.tsx
var $$splitComponentImporter$2 = () => import("./terms-CexFwmnn.js");
var Route$2 = createFileRoute("/terms")({
	head: () => head(doc.title + " — md2x-articles", doc.sections[0].p, "/terms/"),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
// src/routes/blog/index.tsx
var $$splitComponentImporter$1 = () => import("./blog-C07jTNsk.js");
var Route$1 = createFileRoute("/blog/")({
	head: () => head("Blog — md2x-articles", "How to import Markdown into X Articles, why images go one at a time, and what the Lexical redesign broke.", "/blog/"),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
// src/routes/blog/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-75vT6syQ.js");
var Route = createFileRoute("/blog/$slug")({
	loader: ({ params }) => {
		const post = posts.find((p) => p.slug === params.slug);
		if (!post) throw notFound();
		return { post };
	},
	head: ({ loaderData }) => {
		const p = loaderData.post;
		return {
			...head(`${postsEn[p.slug].title} — md2x-articles blog`, postsEn[p.slug].desc, `/blog/${p.slug}/`),
			scripts: jsonLd({
				"@context": "https://schema.org",
				"@type": "BlogPosting",
				headline: postsEn[p.slug].title,
				description: postsEn[p.slug].desc,
				datePublished: p.date,
				url: `${SITE}/blog/${p.slug}/`,
				author: {
					"@type": "Organization",
					name: "md2x-articles"
				}
			})
		};
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
// src/routeTree.gen.ts
var IndexRoute = Route$5.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$6
});
var DisclaimerRoute = Route$4.update({
	id: "/disclaimer",
	path: "/disclaimer",
	getParentRoute: () => Route$6
});
var PrivacyRoute = Route$3.update({
	id: "/privacy",
	path: "/privacy",
	getParentRoute: () => Route$6
});
var TermsRoute = Route$2.update({
	id: "/terms",
	path: "/terms",
	getParentRoute: () => Route$6
});
var BlogIndexRoute = Route$1.update({
	id: "/blog/",
	path: "/blog/",
	getParentRoute: () => Route$6
});
var rootRouteChildren = {
	IndexRoute,
	DisclaimerRoute,
	PrivacyRoute,
	TermsRoute,
	BlogSlugRoute: Route.update({
		id: "/blog/$slug",
		path: "/blog/$slug",
		getParentRoute: () => Route$6
	}),
	BlogIndexRoute
};
var routeTree = Route$6._addFileChildren(rootRouteChildren)._addFileTypes();
// src/router.tsx
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function getRouter() {
	return createRouter({
		routeTree,
		basepath: "/md2x-articles",
		scrollRestoration: true
	});
}
export { posts as _, doc$2 as a, Btn as c, Masonry as d, Section as f, features as g, getRouter, BASE as h, doc$1 as i, Carousel as l, useLang as m, Route as n, BlogCard as o, Wrap as p, doc as r, BlogPosts as s, router_exports as t, Marquee as u, postsEn as v };
