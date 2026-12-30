import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assistant-DScTgW3B.js
var $$splitComponentImporter = () => import("./assistant-BxNYqbMl.mjs");
var Route = createFileRoute("/assistant")({
	validateSearch: (search) => {
		const raw = search["q"];
		if (typeof raw !== "string") return {};
		const trimmed = raw.trim().slice(0, 4e3);
		return trimmed ? { q: trimmed } : {};
	},
	head: () => ({ meta: [
		{ title: "AI School Guide — Kenya School Finder" },
		{
			name: "description",
			content: "Ask the Kenya School Finder AI guide about senior schools, pathways, tracks and subject combinations."
		},
		{
			property: "og:title",
			content: "AI School Guide — Kenya School Finder"
		},
		{
			property: "og:description",
			content: "Ask the school guide about Kenyan schools, pathways and subject combinations."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
