import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpE9Czok.mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as supabase } from "./client-BbaNSwUp.mjs";
import { n as Label, t as Input } from "./label-CwWTNQoo.mjs";
import { n as FieldError, t as AuthShell } from "./AuthShell-1c5F9GE3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reset-password-DsrNjHX8.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ResetPasswordPage() {
	const navigate = useNavigate();
	const [password, setPassword] = (0, import_react.useState)("");
	const [confirm, setConfirm] = (0, import_react.useState)("");
	const [errors, setErrors] = (0, import_react.useState)({});
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [done, setDone] = (0, import_react.useState)(false);
	const submit = async (e) => {
		e.preventDefault();
		const next = {};
		if (password.length < 8) next.password = "Use at least 8 characters.";
		if (confirm !== password) next.confirm = "The two passwords don't match.";
		setErrors(next);
		if (Object.keys(next).length > 0) return;
		setBusy(true);
		const { error } = await supabase.auth.updateUser({ password });
		setBusy(false);
		if (error) {
			setErrors({ form: "We couldn't update your password. The reset link may have expired — request a new one." });
			return;
		}
		setDone(true);
		setTimeout(() => void navigate({
			to: "/account",
			replace: true
		}), 1200);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthShell, {
		eyebrow: "Account",
		title: "Choose a new password",
		description: "Open this page from the reset link we emailed you.",
		footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
			"Need a new link?",
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/forgot-password",
				className: "font-semibold text-primary hover:underline",
				children: "Request one"
			})
		] }),
		children: done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Password updated. Taking you to your account…"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: submit,
			noValidate: true,
			className: "space-y-4",
			children: [
				errors.form ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive",
					children: errors.form
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "password",
						children: "New password"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "password",
						type: "password",
						autoComplete: "new-password",
						value: password,
						onChange: (e) => setPassword(e.target.value),
						className: "mt-1.5 h-11"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, { message: errors.password })
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "confirm",
						children: "Confirm new password"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "confirm",
						type: "password",
						autoComplete: "new-password",
						value: confirm,
						onChange: (e) => setConfirm(e.target.value),
						className: "mt-1.5 h-11"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, { message: errors.confirm })
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					disabled: busy,
					className: "h-11 w-full rounded-xl",
					children: busy ? "Updating…" : "Update password"
				})
			]
		})
	});
}
//#endregion
export { ResetPasswordPage as component };
