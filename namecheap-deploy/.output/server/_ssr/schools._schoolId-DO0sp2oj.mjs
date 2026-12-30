import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/schools._schoolId-DO0sp2oj.js
var $$splitNotFoundComponentImporter = () => import("./schools._schoolId-MpQ4T6YK.mjs");
var $$splitErrorComponentImporter = () => import("./schools._schoolId-t4ubjO83.mjs");
var $$splitComponentImporter = () => import("./schools._schoolId-BqU1rUnk.mjs");
var Route = createFileRoute("/schools/$schoolId")({
	head: () => ({ meta: [
		{ title: "School profile — Kenya School Finder" },
		{
			name: "description",
			content: "Full profile for a Kenyan secondary school: location, cluster, accommodation and every subject combination offered."
		},
		{
			property: "og:title",
			content: "School profile — Kenya School Finder"
		},
		{
			property: "og:description",
			content: "Location, cluster and all subject combinations offered by this Kenyan school."
		},
		{
			property: "og:type",
			content: "article"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component"),
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter, "errorComponent"),
	notFoundComponent: lazyRouteComponent($$splitNotFoundComponentImporter, "notFoundComponent")
});
//#endregion
export { Route as t };
