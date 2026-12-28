import { Download, FileCheck2, Gauge, Images, ListChecks, ScrollText, ShieldCheck } from "lucide-react";
import { _ as posts, c as Btn, d as Masonry, f as Section, g as features, h as BASE, l as Carousel, m as useLang, o as BlogCard, p as Wrap, u as Marquee } from "./router-CoVSTGcM.js";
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
function Home() {
	const { t, lang } = useLang();
	const steps = t("install.steps", { returnObjects: true });
	const faq = t("faq.items", { returnObjects: true });
	return /* @__PURE__ */ jsxs("main", { children: [
		/* @__PURE__ */ jsxs("section", {
			className: "grid-bg relative overflow-hidden",
			children: [/* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute left-1/2 top-[-320px] h-[560px] w-[860px] -translate-x-1/2 rounded-full bg-brand/20 blur-[140px]" }), /* @__PURE__ */ jsxs(Wrap, {
				className: "relative grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-[1.15fr_.85fr]",
				children: [/* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsxs("h1", {
						className: "text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl",
						children: [
							t("hero.t1"),
							/* @__PURE__ */ jsx("br", {}),
							t("hero.t2a"),
							/* @__PURE__ */ jsx("span", {
								className: "text-brand",
								children: t("hero.t2b")
							})
						]
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-4 max-w-xl leading-7 text-grey",
						children: t("hero.sub")
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "mt-6 flex flex-wrap gap-3",
						children: [/* @__PURE__ */ jsxs("a", {
							href: `${BASE}/md2x-articles.zip`,
							download: true,
							className: "inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-bold text-white hover:bg-brand-dark",
							children: [/* @__PURE__ */ jsx(Download, { size: 18 }), t("hero.dl")]
						}), /* @__PURE__ */ jsx("a", {
							href: "#install",
							className: "rounded-full border border-line px-6 py-3 font-bold hover:bg-mist",
							children: t("hero.steps")
						})]
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-4 text-sm text-grey",
						children: t("hero.meta")
					})
				] }), /* @__PURE__ */ jsx("div", {
					className: "mx-auto w-full max-w-sm",
					children: /* @__PURE__ */ jsx("img", {
						src: `${BASE}/assets/demo-edit.webp`,
						alt: "md2x-articles side panel",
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
			title: t("shots.title"),
			sub: t("shots.sub"),
			children: /* @__PURE__ */ jsx(Carousel, {})
		}),
		/* @__PURE__ */ jsx(Section, {
			id: "features",
			title: t("features.title"),
			sub: t("features.sub"),
			children: /* @__PURE__ */ jsx(Masonry, { children: features.map((f, i) => {
				const Icon = icons[i];
				return /* @__PURE__ */ jsxs("article", {
					className: "mb-4 break-inside-avoid rounded-3xl border border-line bg-panel p-5 hover:border-brand/50",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "grid h-11 w-11 place-items-center rounded-2xl bg-brand/15 text-brand",
							children: /* @__PURE__ */ jsx(Icon, { size: 21 })
						}),
						/* @__PURE__ */ jsx("h3", {
							className: "mt-3 text-lg font-bold",
							children: f[lang].t
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-1.5 text-[15px] leading-6 text-grey",
							children: f[lang].d
						})
					]
				}, f.en.t);
			}) })
		}),
		/* @__PURE__ */ jsxs(Section, {
			id: "install",
			title: t("install.title"),
			sub: t("install.sub"),
			children: [/* @__PURE__ */ jsx("ol", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: steps.map(([s, d], i) => /* @__PURE__ */ jsxs("li", {
					className: "rounded-3xl border border-line bg-panel p-5",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "grid h-10 w-10 place-items-center rounded-full bg-brand font-bold text-white",
							children: i + 1
						}),
						/* @__PURE__ */ jsx("h3", {
							className: "mt-3 text-base font-bold",
							children: s
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-1.5 text-[15px] leading-6 text-grey",
							children: d
						})
					]
				}, s))
			}), /* @__PURE__ */ jsxs("div", {
				className: "mt-3 rounded-3xl border border-line bg-panel p-5 text-[15px] leading-6 text-grey",
				children: [/* @__PURE__ */ jsx("b", {
					className: "text-ink",
					children: t("install.noteH")
				}), t("install.note")]
			})]
		}),
		/* @__PURE__ */ jsx(Section, {
			id: "blog",
			title: t("blog.title"),
			sub: t("blog.sub"),
			children: /* @__PURE__ */ jsx(Masonry, { children: posts.map((p, i) => /* @__PURE__ */ jsx(BlogCard, {
				p,
				index: i
			}, p.slug)) })
		}),
		/* @__PURE__ */ jsxs(Section, {
			id: "faq",
			title: t("faq.title"),
			children: [/* @__PURE__ */ jsx("div", {
				className: "mx-auto max-w-3xl space-y-2",
				children: faq.map(([q, a]) => /* @__PURE__ */ jsxs("details", {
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
					children: [/* @__PURE__ */ jsx(Download, { size: 17 }), t("dl2")]
				})
			})]
		})
	] });
}
export { Home as component };
