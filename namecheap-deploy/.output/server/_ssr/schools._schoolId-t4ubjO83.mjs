import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as ErrorState } from "./States-C3Ig7Uzm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/schools._schoolId-t4ubjO83.js
var import_jsx_runtime = require_jsx_runtime();
var SplitErrorComponent = ({ error }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: "mx-auto max-w-3xl px-4 py-16",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, { message: error instanceof Error ? error.message : "Something went wrong while loading this school." })
});
//#endregion
export { SplitErrorComponent as errorComponent };
