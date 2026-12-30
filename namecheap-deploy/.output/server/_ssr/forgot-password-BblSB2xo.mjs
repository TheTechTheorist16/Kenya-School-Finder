import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpE9Czok.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as supabase } from "./client-BbaNSwUp.mjs";
import { n as Label, t as Input } from "./label-CwWTNQoo.mjs";
import { n as FieldError, t as AuthShell } from "./AuthShell-1c5F9GE3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/forgot-password-BblSB2xo.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ForgotPasswordPage() {
	const [email, setEmail] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)();
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [sent, setSent] = (0, import_react.useState)(false);
	const submit = async (e) => {
		e.preventDefault();
		if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
			setError("Enter a valid email address.");
			return;
		}
		setError(void 0);
		setBusy(true);
		await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
		setBusy(false);
		setSent(true);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthShell, {
		eyebrow: "Account",
		title: "Forgot your password?",
		description: "We'll email you a link to choose a new password.",
		footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
			"Remembered it?",
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/login",
				className: "font-semibold text-primary hover:underline",
				children: "Back to login"
			})
		] }),
		children: sent ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-sm text-muted-foreground",
			children: [
				"If an account exists for ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: email.trim() }),
				", a reset link is on its way. Check your inbox and spam folder."
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: submit,
			noValidate: true,
			className: "space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "email",
					children: "Email"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "email",
					type: "email",
					autoComplete: "email",
					value: email,
					onChange: (e) => setEmail(e.target.value),
					className: "mt-1.5 h-11"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, { message: error })
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				disabled: busy,
				className: "h-11 w-full rounded-xl",
				children: busy ? "Sending…" : "Send reset link"
			})]
		})
	});
}
//#endregion
export { ForgotPasswordPage as component };
