import { HeadContent, Link, Scripts, createFileRoute, createRootRoute, createRouter, lazyRouteComponent, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Download } from "lucide-react";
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
		t: "格式照原样",
		d: "标题、粗体、列表、引用、链接，写成什么样导进去什么样。导不进去的，报告里会写明。"
	},
	{
		t: "图片一张一张传",
		d: "连上图片文件夹，相对路径自动对上。一张传完再传下一张，间隔 1–6 秒随机。"
	},
	{
		t: "封面自己选",
		d: "默认用第一张图。也可以换一张，或者不要封面。"
	},
	{
		t: "先检查再导",
		d: "打开侧边栏先看编辑器对不对。X 改版了、结构对不上，就停下，不硬传。"
	},
	{
		t: "导到哪看得见",
		d: "进度条显示百分比和第几张图。想停随时停。"
	},
	{
		t: "出错有日志",
		d: "默认只显示错误。出问题复制一份日志，就能定位。"
	}
];
var shots = [
	{
		src: "demo-edit",
		t: "编辑与自动预检",
		d: "草稿、图片对上没、连上编辑器没，都在这页。"
	},
	{
		src: "demo-cover",
		t: "封面选择",
		d: "从文章图片里挑，或另外选一张。"
	},
	{
		src: "demo-progress",
		t: "导入进度",
		d: "百分比、第几张图、还要等几秒。"
	},
	{
		src: "demo-settings",
		t: "设置",
		d: "图片间隔、正文速度，都能改。"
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
// src/components/site.tsx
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
function Header() {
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
						className: "whitespace-nowrap text-base font-bold sm:text-lg",
						children: "md2x-articles"
					}),
					/* @__PURE__ */ jsx("span", {
						className: "hidden text-sm text-grey md:inline",
						children: "Markdown → X 文章"
					})
				]
			}), /* @__PURE__ */ jsxs("nav", {
				className: "ml-auto flex shrink-0 items-center gap-4 whitespace-nowrap text-[15px] font-medium sm:gap-5",
				"aria-label": "主导航",
				children: [
					/* @__PURE__ */ jsx("a", {
						className: "hidden hover:text-brand sm:inline",
						href: `${BASE}/#features`,
						children: "功能"
					}),
					/* @__PURE__ */ jsx(Link, {
						className: "hover:text-brand",
						to: "/blog",
						children: "博客"
					}),
					/* @__PURE__ */ jsx("a", {
						className: "hidden hover:text-brand sm:inline",
						href: `${BASE}/#shots`,
						children: "截图"
					}),
					/* @__PURE__ */ jsx("a", {
						className: "hidden hover:text-brand md:inline",
						href: `${BASE}/#install`,
						children: "安装"
					}),
					/* @__PURE__ */ jsxs("a", {
						href: `${BASE}/md2x-articles.zip`,
						download: true,
						className: "inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 font-semibold text-white hover:bg-brand-dark",
						children: [
							/* @__PURE__ */ jsx(Download, { size: 16 }),
							"下载",
							/* @__PURE__ */ jsx("span", {
								className: "hidden sm:inline",
								children: "\xA0v1.0.0"
							})
						]
					})
				]
			})]
		})
	});
}
function Footer() {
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
						children: "Markdown 写好，一键导入 X 长文。本地运行，不收集数据，Crop 和最后发布由你自己点。"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-2 text-sm text-grey/70",
						children: "v1.0.0 · 与 X Corp. 无关"
					})
				] }),
				/* @__PURE__ */ jsxs("nav", {
					"aria-label": "产品",
					children: [/* @__PURE__ */ jsx("h3", {
						className: "font-bold",
						children: "产品"
					}), /* @__PURE__ */ jsxs("ul", {
						className: "mt-2.5 space-y-1.5 text-sm text-grey",
						children: [
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("a", {
								className: "hover:text-ink",
								href: `${BASE}/#features`,
								children: "功能"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("a", {
								className: "hover:text-ink",
								href: `${BASE}/#shots`,
								children: "截图"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("a", {
								className: "hover:text-ink",
								href: `${BASE}/#install`,
								children: "安装"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("a", {
								className: "hover:text-ink",
								href: `${BASE}/md2x-articles.zip`,
								download: true,
								children: "下载插件 zip"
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
					"aria-label": "资源与协议",
					children: [/* @__PURE__ */ jsx("h3", {
						className: "font-bold",
						children: "资源与协议"
					}), /* @__PURE__ */ jsxs("ul", {
						className: "mt-2.5 space-y-1.5 text-sm text-grey",
						children: [
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								className: "hover:text-ink",
								to: "/blog",
								children: "博客"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								className: "hover:text-ink",
								to: "/privacy",
								children: "隐私政策 Privacy"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								className: "hover:text-ink",
								to: "/terms",
								children: "服务条款 Terms"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								className: "hover:text-ink",
								to: "/disclaimer",
								children: "免责声明 Disclaimer"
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
					/* @__PURE__ */ jsx("span", { children: "独立第三方工具，非 X 官方产品" })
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
var marqueeItems = [
	".md 直接导入",
	"图片一张一张传",
	"间隔 1–6 秒随机",
	"封面自己选",
	"Crop 自己点",
	"不替你发布",
	"在本地跑",
	"X 改版就停下"
];
function Marquee() {
	const row = [...marqueeItems, ...marqueeItems];
	return /* @__PURE__ */ jsx("div", {
		className: "marquee-wrap marquee-mask overflow-hidden border-y border-line py-2.5",
		"aria-hidden": "true",
		children: /* @__PURE__ */ jsx("div", {
			className: "marquee-track flex w-max items-center",
			children: row.map((t, i) => /* @__PURE__ */ jsxs("span", {
				className: "flex items-center whitespace-nowrap text-sm text-grey",
				children: [/* @__PURE__ */ jsx("span", {
					className: "px-5",
					children: t
				}), /* @__PURE__ */ jsx("span", {
					className: "text-brand",
					children: "/"
				})]
			}, i))
		})
	});
}
function Carousel() {
	const [i, setI] = useState(0);
	const [paused, setPaused] = useState(false);
	useEffect(() => {
		if (paused) return;
		const t = setInterval(() => setI((v) => (v + 1) % shots.length), 3e3);
		return () => clearInterval(t);
	}, [paused]);
	const go = (n) => setI((n + shots.length) % shots.length);
	return /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("div", {
		className: "relative overflow-hidden rounded-3xl border border-line bg-panel",
		onMouseEnter: () => setPaused(true),
		onMouseLeave: () => setPaused(false),
		onFocus: () => setPaused(true),
		onBlur: () => setPaused(false),
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "flex transition-transform duration-700 ease-in-out",
				style: { transform: `translateX(-${i * 100}%)` },
				children: shots.map((s, n) => /* @__PURE__ */ jsxs("div", {
					className: "grid w-full shrink-0 items-center md:grid-cols-2",
					"aria-hidden": n !== i,
					children: [/* @__PURE__ */ jsxs("div", {
						className: "order-2 p-5 pb-14 sm:p-8 sm:pb-14 md:order-1 md:pb-8 md:pl-20",
						children: [
							/* @__PURE__ */ jsxs("p", {
								className: "font-bold text-brand",
								children: [
									n + 1,
									" / ",
									shots.length
								]
							}),
							/* @__PURE__ */ jsx("h3", {
								className: "mt-2 text-2xl font-bold sm:text-3xl",
								children: s.t
							}),
							/* @__PURE__ */ jsx("p", {
								className: "mt-2 leading-6 text-grey",
								children: s.d
							}),
							/* @__PURE__ */ jsx("p", {
								className: "mt-3 text-sm text-grey/70",
								children: "自动轮播中 · 点箭头或下方缩略图切换"
							})
						]
					}), /* @__PURE__ */ jsx("div", {
						className: "grid-bg order-1 bg-mist p-4 sm:p-6 md:order-2",
						children: /* @__PURE__ */ jsx("img", {
							src: `${BASE}/assets/${s.src}.webp`,
							alt: `${s.t}演示图`,
							width: 560,
							height: 800,
							className: "mx-auto max-h-[380px] w-auto rounded-2xl shadow-2xl ring-1 ring-line"
						})
					})]
				}, s.src))
			}),
			/* @__PURE__ */ jsx("button", {
				"aria-label": "上一张",
				onClick: () => go(i - 1),
				className: "absolute left-3 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-brand text-white shadow-lg ring-2 ring-white/40 hover:bg-brand-dark",
				children: /* @__PURE__ */ jsx(ChevronLeft, { size: 26 })
			}),
			/* @__PURE__ */ jsx("button", {
				"aria-label": "下一张",
				onClick: () => go(i + 1),
				className: "absolute right-3 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-brand text-white shadow-lg ring-2 ring-white/40 hover:bg-brand-dark",
				children: /* @__PURE__ */ jsx(ChevronRight, { size: 26 })
			}),
			/* @__PURE__ */ jsxs("span", {
				className: "absolute right-4 top-4 z-10 rounded-full bg-black/70 px-3 py-1 text-sm font-bold text-white",
				children: [
					i + 1,
					" / ",
					shots.length
				]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2 rounded-full bg-black/60 px-3 py-2",
				children: shots.map((x, n) => /* @__PURE__ */ jsx("button", {
					"aria-label": `第${n + 1}张`,
					onClick: () => go(n),
					className: `h-3 rounded-full transition-all ${n === i ? "w-9 bg-brand" : "w-3 bg-white/60 hover:bg-white"}`
				}, x.src))
			})
		]
	}), /* @__PURE__ */ jsx("div", {
		className: "mt-3 grid grid-cols-4 gap-3",
		children: shots.map((x, n) => /* @__PURE__ */ jsxs("button", {
			onClick: () => go(n),
			"aria-label": `查看${x.t}`,
			className: `overflow-hidden rounded-2xl border bg-panel p-2 text-left ${n === i ? "border-brand ring-2 ring-brand/60" : "border-line opacity-70 hover:opacity-100"}`,
			children: [/* @__PURE__ */ jsx("img", {
				src: `${BASE}/assets/${x.src}.webp`,
				alt: "",
				width: 560,
				height: 800,
				loading: "lazy",
				className: "mx-auto h-20 w-auto rounded-lg sm:h-24"
			}), /* @__PURE__ */ jsx("span", {
				className: "mt-1.5 block truncate text-center text-xs font-semibold sm:text-sm",
				children: x.t
			})]
		}, x.src))
	})] });
}
var BlogCard = ({ p }) => /* @__PURE__ */ jsxs("article", {
	className: "group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-panel hover:border-brand/60",
	children: [/* @__PURE__ */ jsx(Link, {
		to: "/blog/$slug",
		params: { slug: p.slug },
		className: "grid-bg block bg-mist p-3",
		children: /* @__PURE__ */ jsx("img", {
			src: `${BASE}/assets/${p.img}.webp`,
			alt: "",
			width: 560,
			height: 800,
			loading: "lazy",
			className: "mx-auto h-36 w-auto rounded-xl ring-1 ring-line"
		})
	}), /* @__PURE__ */ jsxs("div", {
		className: "flex flex-1 flex-col p-4",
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
					children: p.title
				})
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-2 flex-1 text-sm leading-6 text-grey",
				children: p.desc
			}),
			/* @__PURE__ */ jsxs(Link, {
				className: "mt-3 inline-flex items-center gap-1.5 font-semibold text-brand",
				to: "/blog/$slug",
				params: { slug: p.slug },
				children: ["阅读全文", /* @__PURE__ */ jsx(ArrowRight, { size: 16 })]
			})
		]
	})]
});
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
var styles_default = "/md2x-articles/assets/styles-Cfi4pA3V.css";
// src/routes/__root.tsx
var Route$6 = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "md2x-articles — Markdown 导入 X 长文" },
			{
				name: "description",
				content: "把 Markdown 按原文顺序导入 X Articles：格式、图片、封面一次落入，本地运行不收集数据。"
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
			children: "页面不存在"
		}), /* @__PURE__ */ jsx("p", {
			className: "mt-4 text-grey",
			children: /* @__PURE__ */ jsx("a", {
				className: "font-semibold text-brand",
				href: "/md2x-articles/",
				children: "返回首页"
			})
		})]
	})
});
function RootDocument({ children }) {
	return /* @__PURE__ */ jsxs("html", {
		lang: "zh-CN",
		children: [/* @__PURE__ */ jsx("head", { children: /* @__PURE__ */ jsx(HeadContent, {}) }), /* @__PURE__ */ jsxs("body", { children: [
			/* @__PURE__ */ jsx(Header, {}),
			children,
			/* @__PURE__ */ jsx(Footer, {}),
			/* @__PURE__ */ jsx(Scripts, {})
		] })]
	});
}
// src/routes/index.tsx
var $$splitComponentImporter$5 = () => import("./routes-CK3tTHpF.js");
var Route$5 = createFileRoute("/")({
	head: () => head("md2x-articles — Markdown 导入 X 长文", "把写好的 Markdown 导进 X Articles。格式、图片、封面按原文顺序进去。", "/"),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
// src/routes/disclaimer.tsx?tsr-shared=1
var doc$2 = legal["disclaimer"];
// src/routes/disclaimer.tsx
var $$splitComponentImporter$4 = () => import("./disclaimer-HIq9o5np.js");
var Route$4 = createFileRoute("/disclaimer")({
	head: () => head(doc$2.title + " — md2x-articles", doc$2.sections[0].p, "/disclaimer/"),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
// src/routes/privacy.tsx?tsr-shared=1
var doc$1 = legal["privacy"];
// src/routes/privacy.tsx
var $$splitComponentImporter$3 = () => import("./privacy-DTk9Jijz.js");
var Route$3 = createFileRoute("/privacy")({
	head: () => head(doc$1.title + " — md2x-articles", doc$1.sections[0].p, "/privacy/"),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
// src/routes/terms.tsx?tsr-shared=1
var doc = legal["terms"];
// src/routes/terms.tsx
var $$splitComponentImporter$2 = () => import("./terms-B0t9P1TF.js");
var Route$2 = createFileRoute("/terms")({
	head: () => head(doc.title + " — md2x-articles", doc.sections[0].p, "/terms/"),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
// src/routes/blog/index.tsx
var $$splitComponentImporter$1 = () => import("./blog-e3M2rsAp.js");
var Route$1 = createFileRoute("/blog/")({
	head: () => head("博客 — md2x-articles", "Markdown 导入 X 长文教程、导入节奏说明、X Articles 改版适配。", "/blog/"),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
// src/routes/blog/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-f9uqEap-.js");
var Route = createFileRoute("/blog/$slug")({
	loader: ({ params }) => {
		const post = posts.find((p) => p.slug === params.slug);
		if (!post) throw notFound();
		return { post };
	},
	head: ({ loaderData }) => {
		const p = loaderData.post;
		return {
			...head(`${p.title} — md2x-articles 博客`, p.desc, `/blog/${p.slug}/`),
			scripts: jsonLd({
				"@context": "https://schema.org",
				"@type": "BlogPosting",
				headline: p.title,
				description: p.desc,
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
export { doc$2 as a, Carousel as c, Wrap as d, BASE as f, getRouter, doc$1 as i, Marquee as l, posts as m, Route as n, BlogCard as o, features as p, doc as r, Btn as s, router_exports as t, Section as u };
