import { Download, FileCheck2, Gauge, Images, ListChecks, ScrollText, ShieldCheck } from "lucide-react";
import { c as Carousel, d as Wrap, f as BASE, l as Marquee, m as posts, o as BlogCard, p as features, s as Btn, u as Section } from "./router-CALxqdZb.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/routes/index.tsx?tsr-split=component
var icons = [
	FileCheck2,
	Gauge,
	Images,
	ListChecks,
	ShieldCheck,
	ScrollText
];
var spans = [
	"sm:col-span-2 lg:col-span-2",
	"",
	"",
	"sm:col-span-2 lg:col-span-2",
	"",
	"sm:col-span-2 lg:col-span-2"
];
function Home() {
	return /* @__PURE__ */ jsxs("main", { children: [
		/* @__PURE__ */ jsxs("section", {
			className: "grid-bg relative overflow-hidden",
			children: [/* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute left-1/2 top-[-320px] h-[560px] w-[860px] -translate-x-1/2 rounded-full bg-brand/20 blur-[140px]" }), /* @__PURE__ */ jsxs(Wrap, {
				className: "relative grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-[1.15fr_.85fr]",
				children: [/* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsxs("h1", {
						className: "text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl",
						children: [
							"Markdown 写好了？",
							/* @__PURE__ */ jsx("br", {}),
							"导进 ",
							/* @__PURE__ */ jsx("span", {
								className: "text-brand",
								children: "X 长文"
							})
						]
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-4 max-w-xl leading-7 text-grey",
						children: "不用再一段一段复制粘贴。标题、格式、图片、封面按原文顺序进编辑器。Crop 和发布，你自己点。"
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "mt-6 flex flex-wrap gap-3",
						children: [/* @__PURE__ */ jsxs("a", {
							href: `${BASE}/md2x-articles.zip`,
							download: true,
							className: "inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-bold text-white hover:bg-brand-dark",
							children: [/* @__PURE__ */ jsx(Download, { size: 18 }), "下载插件 zip"]
						}), /* @__PURE__ */ jsx("a", {
							href: "#install",
							className: "rounded-full border border-line px-6 py-3 font-bold hover:bg-mist",
							children: "安装步骤"
						})]
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-4 text-sm text-grey",
						children: "Chrome 扩展 v1.0.0 · 免费 · 在本地跑 · 不收集数据 · 不替你发布"
					})
				] }), /* @__PURE__ */ jsx("div", {
					className: "mx-auto w-full max-w-sm",
					children: /* @__PURE__ */ jsx("img", {
						src: `${BASE}/assets/demo-edit.webp`,
						alt: "md2x-articles 侧边栏演示",
						width: 560,
						height: 800,
						fetchPriority: "high",
						className: "mx-auto max-h-[420px] w-auto rounded-3xl shadow-2xl ring-1 ring-line"
					})
				})]
			})]
		}),
		/* @__PURE__ */ jsx(Marquee, {}),
		/* @__PURE__ */ jsx(Section, {
			id: "shots",
			title: "长这样",
			sub: "侧边栏，拖多宽都行。下面是编辑、封面、进度、设置四页。",
			children: /* @__PURE__ */ jsx(Carousel, {})
		}),
		/* @__PURE__ */ jsx(Section, {
			id: "features",
			title: "它能做什么",
			sub: "2026 年 12 月 X 换了编辑器，旧工具都失效了。这个是按新版重写的，导之前先检查，结构对不上就不导。",
			children: /* @__PURE__ */ jsx("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
				children: features.map((f, i) => {
					const Icon = icons[i];
					return /* @__PURE__ */ jsxs("article", {
						className: `rounded-3xl border border-line bg-panel p-5 hover:border-brand/50 ${spans[i]}`,
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "grid h-11 w-11 place-items-center rounded-2xl bg-brand/15 text-brand",
								children: /* @__PURE__ */ jsx(Icon, { size: 21 })
							}),
							/* @__PURE__ */ jsx("h3", {
								className: "mt-3 text-lg font-bold",
								children: f.t
							}),
							/* @__PURE__ */ jsx("p", {
								className: "mt-1.5 max-w-lg text-[15px] leading-6 text-grey",
								children: f.d
							})
						]
					}, f.t);
				})
			})
		}),
		/* @__PURE__ */ jsxs(Section, {
			id: "install",
			title: "安装",
			sub: "还没上架商店，用开发者模式加载，四步。",
			children: [/* @__PURE__ */ jsx("ol", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					["下载解压", "下载 zip，解压到一个固定文件夹，别删。"],
					["打开扩展页", "地址栏输入 chrome://extensions，打开开发者模式。"],
					["加载", "点「加载已解压的扩展程序」，选刚解压的文件夹。"],
					["开始用", "打开 X 长文编辑页，点插件图标，选 .md，连上图片文件夹，点导入。"]
				].map(([t, d], i) => /* @__PURE__ */ jsxs("li", {
					className: "rounded-3xl border border-line bg-panel p-5",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "grid h-10 w-10 place-items-center rounded-full bg-brand font-bold text-white",
							children: i + 1
						}),
						/* @__PURE__ */ jsx("h3", {
							className: "mt-3 text-base font-bold",
							children: t
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-1.5 text-[15px] leading-6 text-grey",
							children: d
						})
					]
				}, t))
			}), /* @__PURE__ */ jsxs("div", {
				className: "mt-3 rounded-3xl border border-line bg-panel p-5 text-[15px] leading-6 text-grey",
				children: [/* @__PURE__ */ jsx("b", {
					className: "text-ink",
					children: "两件事先说清："
				}), "导入会清空编辑器里已有的内容，旧草稿先另存。图片一张一张传，默认间隔 1–6 秒随机，嫌慢可以在设置里改。"]
			})]
		}),
		/* @__PURE__ */ jsx(Section, {
			id: "blog",
			title: "博客",
			sub: "用法和一些说明。",
			children: /* @__PURE__ */ jsx("div", {
				className: "grid gap-3 md:grid-cols-3",
				children: posts.map((p) => /* @__PURE__ */ jsx(BlogCard, { p }, p.slug))
			})
		}),
		/* @__PURE__ */ jsxs(Section, {
			id: "faq",
			title: "常见问题",
			sub: "",
			children: [/* @__PURE__ */ jsx("div", {
				className: "mx-auto max-w-3xl space-y-2",
				children: [
					["图片为什么要连接文件夹？", "浏览器不让插件偷偷读你的文件夹。第一次授权一次，之后它记得，弹窗直接定位到 .md 所在目录。"],
					["会不会每张图传两次？", "只用一个上传入口，每张图只传一次。传完数一下，多了自动删掉。"],
					["X 再改版怎么办？", "先检查编辑器结构，对不上就停下告诉你，不会把草稿导坏。"],
					["数据去哪了？", "都在你电脑上，不收集、不上传。细节看隐私政策。"]
				].map(([q, a]) => /* @__PURE__ */ jsxs("details", {
					className: "rounded-2xl border border-line bg-panel px-5 py-3.5",
					children: [/* @__PURE__ */ jsx("summary", {
						className: "cursor-pointer font-bold",
						children: q
					}), /* @__PURE__ */ jsx("p", {
						className: "mt-2 text-[15px] leading-6 text-grey",
						children: a
					})]
				}, q))
			}), /* @__PURE__ */ jsx("div", {
				className: "mt-8 text-center",
				children: /* @__PURE__ */ jsxs(Btn, {
					href: `${BASE}/md2x-articles.zip`,
					children: [/* @__PURE__ */ jsx(Download, { size: 17 }), "下载 v1.0.0"]
				})
			})]
		})
	] });
}
export { Home as component };
