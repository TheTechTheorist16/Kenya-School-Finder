import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpE9Czok.mjs";
import { x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { C as LogOut, K as CalendarDays, L as Crown, S as Mail } from "../_libs/lucide-react.mjs";
import { n as useAuth } from "./AuthContext-PVm2nb9e.mjs";
import { t as PremiumBadge } from "./Premium-DWPJEgWw.mjs";
import { t as usePremium } from "./use-premium-CeHcMLoH.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/account-Ctoc8oFE.js
var import_jsx_runtime = require_jsx_runtime();
function formatDate(value) {
	if (!value) return "Not available";
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return "Not available";
	return date.toLocaleDateString("en-KE", {
		year: "numeric",
		month: "long",
		day: "numeric"
	});
}
function AccountPage() {
	const { user, profile, signOut } = useAuth();
	const navigate = useNavigate();
	const { isPremium, premiumExpiresAt, isExpired } = usePremium();
	const handleSignOut = async () => {
		await signOut();
		navigate({
			to: "/",
			replace: true
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 lg:px-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-[0.2em] text-primary",
				children: "Account"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-3 font-display text-3xl font-bold sm:text-4xl",
				children: "Your account"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-muted-foreground",
				children: "Your account details. School searching, favorites and comparisons keep working exactly as before, signed in or not."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "surface-card mt-8 divide-y divide-border",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-3 p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, {
							className: "mt-0.5 size-5 text-primary",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground",
							children: "Email"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 font-medium",
							children: user?.email ?? "Not available"
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-3 p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, {
							className: "mt-0.5 size-5 text-primary",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground",
							children: "Account created"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 font-medium",
							children: formatDate(user?.created_at ?? profile?.created_at ?? null)
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-3 p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, {
							className: "mt-0.5 size-5 text-warm",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground",
								children: "Plan"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 flex items-center gap-2 font-medium",
								children: [isPremium ? "Premium" : "Free", isPremium ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PremiumBadge, {}) : null]
							}),
							isPremium && premiumExpiresAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-sm text-muted-foreground",
								children: [
									"Premium active until ",
									formatDate(premiumExpiresAt.toISOString()),
									"."
								]
							}) : null,
							isExpired ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-sm text-muted-foreground",
								children: [
									"Your premium period ended on ",
									formatDate(premiumExpiresAt?.toISOString() ?? null),
									", so your account is back on the free plan."
								]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted-foreground",
								children: "Everything in the finder is free. Premium planning tools are still in development — nothing is available for purchase yet."
							})
						] })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				onClick: handleSignOut,
				variant: "outline",
				className: "mt-8 h-11 rounded-xl",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {
					className: "size-4",
					"aria-hidden": "true"
				}), "Log out"]
			})
		]
	});
}
//#endregion
export { AccountPage as component };
