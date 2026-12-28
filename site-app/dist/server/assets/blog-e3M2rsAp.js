import { d as Wrap, m as posts, o as BlogCard } from "./router-CALxqdZb.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/routes/blog/index.tsx?tsr-split=component
function Blog() {
	return /* @__PURE__ */ jsxs("main", { children: [/* @__PURE__ */ jsx("section", {
		className: "grid-bg relative",
		children: /* @__PURE__ */ jsxs(Wrap, {
			className: "py-16 sm:py-20",
			children: [/* @__PURE__ */ jsx("h1", {
				className: "text-5xl font-bold",
				children: "博客"
			}), /* @__PURE__ */ jsx("p", {
				className: "mt-4 text-lg text-grey",
				children: "教程与原理，不编用户数。"
			})]
		})
	}), /* @__PURE__ */ jsx(Wrap, {
		className: "grid gap-6 py-14 md:grid-cols-3",
		children: posts.map((p) => /* @__PURE__ */ jsx(BlogCard, { p }, p.slug))
	})] });
}
export { Blog as component };
