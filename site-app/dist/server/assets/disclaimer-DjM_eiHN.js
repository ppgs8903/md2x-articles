import { a as doc, f as Wrap } from "./router-CGxDkNtW.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/routes/disclaimer.tsx?tsr-split=component
function Legal() {
	return /* @__PURE__ */ jsxs("main", { children: [/* @__PURE__ */ jsx("section", {
		className: "grid-bg relative",
		children: /* @__PURE__ */ jsx(Wrap, {
			className: "max-w-4xl py-16",
			children: /* @__PURE__ */ jsx("h1", {
				className: "text-4xl font-bold sm:text-5xl",
				children: doc.title
			})
		})
	}), /* @__PURE__ */ jsx(Wrap, {
		className: "max-w-4xl py-14",
		children: doc.sections.map((s) => /* @__PURE__ */ jsxs("section", {
			className: "mb-10",
			children: [/* @__PURE__ */ jsx("h2", {
				className: "mb-3 text-2xl font-bold",
				children: s.h
			}), /* @__PURE__ */ jsx("p", {
				className: "text-[17px] leading-8 text-grey",
				children: s.p
			})]
		}, s.h))
	})] });
}
export { Legal as component };
