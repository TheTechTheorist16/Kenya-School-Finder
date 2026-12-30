import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpE9Czok.mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as supabase } from "./client-BbaNSwUp.mjs";
import { n as useAuth } from "./AuthContext-PVm2nb9e.mjs";
import { n as Label, t as Input } from "./label-CwWTNQoo.mjs";
import { n as FieldError, t as AuthShell } from "./AuthShell-1c5F9GE3.mjs";
import { t as lovable } from "./lovable-DBIqfYW6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/login-oflGGG2P.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function LoginPage() {
	const navigate = useNavigate();
	const { user, loading } = useAuth();
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [errors, setErrors] = (0, import_react.useState)({});
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!loading && user) navigate({
			to: "/account",
			replace: true
		});
	}, [
		loading,
		user,
		navigate
	]);
	const submit = async (e) => {
		e.preventDefault();
		const next = {};
		if (!email.trim()) next.email = "Enter your email address.";
		else if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = "Enter a valid email address.";
		if (!password) next.password = "Enter your password.";
		setErrors(next);
		if (Object.keys(next).length > 0) return;
		setBusy(true);
		const { error } = await supabase.auth.signInWithPassword({
			email: email.trim(),
			password
		});
		setBusy(false);
		if (error) {
			setErrors({ form: error.message.toLowerCase().includes("invalid") ? "That email and password combination isn't correct." : error.message });
			return;
		}
		navigate({
			to: "/account",
			replace: true
		});
	};
	const googleSignIn = async () => {
		setBusy(true);
		const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
		if (result.error) {
			setBusy(false);
			setErrors({ form: "Google sign-in didn't complete. Please try again." });
			return;
		}
		if (result.redirected) return;
		navigate({
			to: "/account",
			replace: true
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthShell, {
		eyebrow: "Account",
		title: "Log in",
		description: "Log in to keep your school planning connected to your account.",
		footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
			"Don't have an account?",
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/signup",
				className: "font-semibold text-primary hover:underline",
				children: "Sign up"
			})
		] }),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, { message: errors.email })
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "password",
						children: "Password"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "password",
						type: "password",
						autoComplete: "current-password",
						value: password,
						onChange: (e) => setPassword(e.target.value),
						className: "mt-1.5 h-11"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, { message: errors.password })
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					disabled: busy,
					className: "h-11 w-full rounded-xl",
					children: busy ? "Logging in…" : "Log in"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					disabled: busy,
					onClick: googleSignIn,
					className: "h-11 w-full rounded-xl",
					children: "Continue with Google"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-center text-sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/forgot-password",
						className: "text-primary hover:underline",
						children: "Forgot your password?"
					})
				})
			]
		})
	});
}
//#endregion
export { LoginPage as component };
