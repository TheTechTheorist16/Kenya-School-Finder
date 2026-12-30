//#region node_modules/.nitro/vite/services/ssr/assets/format-RvOB5-fl.js
function titleCase(value) {
	if (!value) return "";
	return value.trim().toLowerCase().split(/\s+/).map((word) => word.split("/").map((part) => part ? part.charAt(0).toUpperCase() + part.slice(1) : part).join("/")).join(" ");
}
function splitSubjects(name) {
	if (!name) return [];
	return name.split(",").map((s) => s.trim()).filter(Boolean);
}
//#endregion
export { titleCase as n, splitSubjects as t };
