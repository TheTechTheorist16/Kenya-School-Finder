import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as cn, t as Button } from "./button-BpE9Czok.mjs";
import { L as Crown, l as Sparkles } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Premium-DWPJEgWw.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Premium foundation only — no payments, subscriptions or accounts exist yet.
* These components purely mark features that are planned to be premium later.
*/
function PremiumBadge({ className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: cn("inline-flex items-center gap-1 rounded-full bg-warm-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-warm", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, {
			className: "size-3",
			"aria-hidden": "true"
		}), "Premium"]
	});
}
function notifyPremiumComingSoon(feature) {
	toast("Premium feature coming soon", { description: `${feature} is planned for a future premium release. It isn't available yet.` });
}
/** A locked control that explains the future premium feature when pressed. */
function PremiumButton({ feature, children, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		type: "button",
		variant: "outline",
		onClick: () => notifyPremiumComingSoon(feature),
		className: cn("h-11 rounded-xl border-warm/40 text-warm hover:bg-warm-soft", className),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, {
				className: "size-4",
				"aria-hidden": "true"
			}),
			children,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PremiumBadge, { className: "ml-1" })
		]
	});
}
var PLANNED = [
	"Advanced school-selection tools",
	"Enhanced PDF reports",
	"More detailed school comparisons",
	"Personalised school recommendations",
	"Additional planning tools"
];
function PremiumPromo({ className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		"aria-labelledby": "premium-promo-heading",
		className: cn("surface-card border-warm/30 bg-warm-soft/40 p-6", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-2xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1.5 rounded-full bg-warm px-2.5 py-1 text-xs font-semibold text-warm-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
							className: "size-3.5",
							"aria-hidden": "true"
						}), "In development"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "premium-promo-heading",
						className: "mt-3 font-display text-xl font-bold",
						children: "Get more from your school search"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: "We're building optional premium planning tools on top of the free finder. Everything you use today stays free — these are additions, not replacements."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-4 grid gap-2 sm:grid-cols-2",
						children: PLANNED.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-start gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, {
								className: "mt-0.5 size-4 shrink-0 text-warm",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item })]
						}, item))
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "shrink-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PremiumButton, {
					feature: "Premium planning tools",
					className: "w-full lg:w-auto",
					children: "Learn more"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-[16rem] text-xs text-muted-foreground",
					children: "Not yet available for purchase. No payment or subscription is set up."
				})]
			})]
		})
	});
}
//#endregion
export { PremiumButton as n, PremiumPromo as r, PremiumBadge as t };
