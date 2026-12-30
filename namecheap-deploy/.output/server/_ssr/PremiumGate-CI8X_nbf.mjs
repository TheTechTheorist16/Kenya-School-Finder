import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as cn, t as Button } from "./button-BpE9Czok.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { L as Crown, l as Sparkles, w as Lock } from "../_libs/lucide-react.mjs";
import { n as useAuth } from "./AuthContext-PVm2nb9e.mjs";
import { t as PremiumBadge } from "./Premium-DWPJEgWw.mjs";
import { t as usePremium } from "./use-premium-CeHcMLoH.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PremiumGate-CI8X_nbf.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Wraps premium-only UI. Premium users see the feature, everyone else sees an
* upgrade/locked state. Payments are not implemented yet.
*/
function PremiumGate({ feature, description, fallback, className, children }) {
	const { isPremium, loading } = usePremium();
	const { user } = useAuth();
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("surface-card h-32 animate-pulse bg-muted/40", className),
		"aria-hidden": "true"
	});
	if (isPremium) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
	if (fallback) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: fallback });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: cn("surface-card relative overflow-hidden border-warm/30 bg-warm-soft/40 p-6 text-center", className),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "inline-flex size-11 items-center justify-center rounded-full bg-warm text-warm-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
					className: "size-5",
					"aria-hidden": "true"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
				className: "mt-4 flex items-center justify-center gap-2 font-display text-lg font-bold",
				children: [feature, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PremiumBadge, {})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mx-auto mt-2 max-w-md text-sm text-muted-foreground",
				children: description ?? "This is part of the premium planning tools we're building. Everything you use today stays free."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-5 flex flex-wrap items-center justify-center gap-3",
				children: user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					className: "h-11 rounded-xl border-warm/40 text-warm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/account",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, {
							className: "size-4",
							"aria-hidden": "true"
						}), "View your plan"]
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					className: "h-11 rounded-xl border-warm/40 text-warm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/login",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
							className: "size-4",
							"aria-hidden": "true"
						}), "Sign in to check your plan"]
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-xs text-muted-foreground",
				children: "Not yet available for purchase. No payment or subscription is set up."
			})
		]
	});
}
//#endregion
export { PremiumGate as t };
