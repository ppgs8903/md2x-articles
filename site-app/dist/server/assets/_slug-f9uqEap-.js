import { Link } from "@tanstack/react-router";
import { d as Wrap, f as BASE, m as posts, n as Route, o as BlogCard } from "./router-CALxqdZb.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/routes/blog/$slug.tsx?tsr-split=component
function PostPage() {
	const { post: p } = Route.useLoaderData();
	const more = posts.filter((x) => x.slug !== p.slug);
	return /* @__PURE__ */ jsxs("main", { children: [/* @__PURE__ */ jsx("section", {
		className: "grid-bg relative",
		children: /* @__PURE__ */ jsxs(Wrap, {
			className: "max-w-4xl py-16",
			children: [
				/* @__PURE__ */ jsx(Link, {
					to: "/blog",
					className: "font-semibold text-grey hover:text-brand",
					children: "← 博客"
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "mt-6 text-4xl font-bold leading-tight sm:text-5xl",
					children: p.title
				}),
				/* @__PURE__ */ jsxs("p", {
					className: "mt-5 text-grey",
					children: ["md2x-articles 博客 · ", p.date]
				})
			]
		})
	}), /* @__PURE__ */ jsxs(Wrap, {
		className: "max-w-4xl py-14",
		children: [
			/* @__PURE__ */ jsx("img", {
				src: `${BASE}/assets/${p.img}.webp`,
				alt: `${p.title}演示图`,
				width: 560,
				height: 800,
				className: "mx-auto max-h-[480px] w-auto rounded-3xl ring-1 ring-line"
			}),
			/* @__PURE__ */ jsx("article", {
				className: "mt-12",
				children: p.body.map((b, i) => /* @__PURE__ */ jsxs("div", { children: [
					b.h && /* @__PURE__ */ jsx("h2", {
						className: "mb-4 mt-10 text-2xl font-bold",
						children: b.h
					}),
					b.p && /* @__PURE__ */ jsx("p", {
						className: "mb-5 text-[17px] leading-8 text-grey",
						children: b.p
					}),
					b.list && /* @__PURE__ */ jsx("ul", {
						className: "mb-5 list-disc space-y-2 pl-6 text-[17px] leading-8 text-grey",
						children: b.list.map((x) => /* @__PURE__ */ jsx("li", { children: x }, x))
					})
				] }, i))
			}),
			/* @__PURE__ */ jsx("h2", {
				className: "mb-6 mt-16 text-2xl font-bold",
				children: "继续阅读"
			}),
			/* @__PURE__ */ jsx("div", {
				className: "grid gap-6 sm:grid-cols-2",
				children: more.map((x) => /* @__PURE__ */ jsx(BlogCard, { p: x }, x.slug))
			})
		]
	})] });
}
export { PostPage as component };
