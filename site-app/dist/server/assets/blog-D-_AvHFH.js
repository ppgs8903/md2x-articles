import { f as Wrap, g as posts, o as BlogCard, p as useLang, u as Masonry } from "./router-CGxDkNtW.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/routes/blog/index.tsx?tsr-split=component
function Blog() {
	const { t } = useLang();
	return /* @__PURE__ */ jsxs("main", { children: [/* @__PURE__ */ jsx("section", {
		className: "grid-bg relative",
		children: /* @__PURE__ */ jsxs(Wrap, {
			className: "py-12 sm:py-16",
			children: [/* @__PURE__ */ jsx("h1", {
				className: "text-4xl font-bold sm:text-5xl",
				children: t("blog.title")
			}), /* @__PURE__ */ jsx("p", {
				className: "mt-3 text-lg text-grey",
				children: t("blog.sub")
			})]
		})
	}), /* @__PURE__ */ jsx(Wrap, {
		className: "py-10",
		children: /* @__PURE__ */ jsx(Masonry, { children: posts.map((p, i) => /* @__PURE__ */ jsx(BlogCard, {
			p,
			index: i
		}, p.slug)) })
	})] });
}
export { Blog as component };
