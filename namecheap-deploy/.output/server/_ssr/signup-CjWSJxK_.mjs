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
//#region node_modules/.nitro/vite/services/ssr/assets/signup-CjWSJxK_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SignupPage() {
	const navigate = useNavigate();
	const { user, loading } = useAuth();
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [confirm, setConfirm] = (0, import_react.useState)("");
	const [errors, setErrors] = (0, import_react.useState)({});
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [sent, setSent] = (0, import_react.useState)(false);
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
		if (!password) next.password = "Choose a password.";
		else if (password.length < 8) next.password = "Use at least 8 characters.";
		if (!confirm) next.confirm = "Re-enter your password.";
		else if (confirm !== password) next.confirm = "The two passwords don't match.";
		setErrors(next);
		if (Object.keys(next).length > 0) return;
		setBusy(true);
		const { data, error } = await supabase.auth.signUp({
			email: email.trim(),
			password,
			options: { emailRedirectTo: window.location.origin }
		});
		setBusy(false);
		if (error) {
			setErrors({ form: error.message.toLowerCase().includes("already") ? "An account with that email already exists. Try logging in instead." : error.message });
			return;
		}
		if (data.session) {
			navigate({
				to: "/account",
				replace: true
			});
			return;
		}
		setSent(true);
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
		title: "Create your account",
		description: "An account is optional — the school finder stays free to use either way.",
		footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
			"Already have an account?",
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/login",
				className: "font-semibold text-primary hover:underline",
				children: "Log in"
			})
		] }),
		children: sent ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-lg font-semibold",
					children: "Check your email"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [
						"We sent a confirmation link to ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: email.trim() }),
						". Click it to finish creating your account, then come back and log in."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					className: "h-11 w-full rounded-xl",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/login",
						children: "Go to login"
					})
				})
			]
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
						children: "Confirm password"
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
					children: busy ? "Creating account…" : "Create account"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					disabled: busy,
					onClick: googleSignIn,
					className: "h-11 w-full rounded-xl",
					children: "Continue with Google"
				})
			]
		})
	});
}
//#endregion
export { SignupPage as component };
