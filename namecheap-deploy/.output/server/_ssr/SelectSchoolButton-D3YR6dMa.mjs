import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as cn, t as Button } from "./button-BpE9Czok.mjs";
import { T as ListPlus, W as Check } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as useSearchContext } from "./SearchContext-CvgFbY6v.mjs";
import { n as titleCase } from "./format-RvOB5-fl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SelectSchoolButton-D3YR6dMa.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Shared "Select school" control. Selection rules (limits, ordering, C1–C4
* quotas) are intentionally not enforced here yet — only a soft cap.
*/
function SelectSchoolButton({ school, className, variantWhenUnselected = "outline", fullWidth = false }) {
	const { isSelected, selectSchool, unselectSchool, pathway, track, combination } = useSearchContext();
	const selected = isSelected(school.school_id);
	const name = titleCase(school.name) || "This school";
	const handleClick = () => {
		if (selected) {
			unselectSchool(school.school_id);
			toast.success("Removed from your schools", { description: name });
			return;
		}
		const meta = {
			pathway,
			track,
			combination_code: combination?.code ?? null,
			combination_name: combination?.name ?? null,
			cluster: school.cluster ?? null
		};
		if (selectSchool(school, meta)) toast.success("Added to your schools", { description: name });
		else toast.error("Couldn't add this school", { description: `You can keep up to 8 schools. Remove one to add another.` });
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		type: "button",
		onClick: handleClick,
		"aria-pressed": selected,
		variant: selected ? "secondary" : variantWhenUnselected,
		className: cn("h-11 rounded-xl", fullWidth && "w-full", className),
		children: [selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
			className: "size-4",
			"aria-hidden": "true"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListPlus, {
			className: "size-4",
			"aria-hidden": "true"
		}), selected ? "Selected" : "Select school"]
	});
}
//#endregion
export { SelectSchoolButton as t };
