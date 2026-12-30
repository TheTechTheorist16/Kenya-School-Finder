import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpE9Czok.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { M as Heart } from "../_libs/lucide-react.mjs";
import { n as useSearchContext } from "./SearchContext-CvgFbY6v.mjs";
import { t as EmptyState } from "./States-C3Ig7Uzm.mjs";
import { t as SchoolCard } from "./SchoolCard-BpPd8FbB.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/favorites-BWfZNGpO.js
var import_jsx_runtime = require_jsx_runtime();
function FavoritesPage() {
	const { favorites } = useSearchContext();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-[0.2em] text-primary",
				children: "Shortlist"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-3 font-display text-3xl font-bold sm:text-4xl",
				children: "Favorite schools"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 max-w-2xl text-muted-foreground",
				children: favorites.length > 0 ? `${favorites.length} school${favorites.length === 1 ? "" : "s"} saved on this device.` : "Schools you save appear here, stored on this device."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8",
				children: favorites.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
					title: "No favorites yet",
					description: "Tap the heart on any school card to build your shortlist. It stays on this device.",
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
						className: "size-6",
						"aria-hidden": "true"
					}),
					action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						className: "h-11 rounded-xl",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/",
							children: "Find schools"
						})
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3",
					children: favorites.map((school) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchoolCard, { school }, school.school_id))
				})
			})
		]
	});
}
//#endregion
export { FavoritesPage as component };
