import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as supabase } from "./client-BbaNSwUp.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AuthContext-PVm2nb9e.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AuthContext = (0, import_react.createContext)(null);
/**
* Ensures a profile row exists for the signed-in user. Premium always starts
* as Free — payments and premium features are intentionally not implemented.
*/
async function ensureProfile(user) {
	const { data } = await supabase.from("profiles").select("id, email, is_premium, premium_expires_at, created_at").eq("id", user.id).maybeSingle();
	if (data) return data;
	const { data: created } = await supabase.from("profiles").insert({
		id: user.id,
		email: user.email ?? null
	}).select("id, email, is_premium, premium_expires_at, created_at").maybeSingle();
	return created ?? null;
}
function AuthProvider({ children }) {
	const [session, setSession] = (0, import_react.useState)(null);
	const [profile, setProfile] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		let active = true;
		const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
			if (!active) return;
			setSession(nextSession);
			setLoading(false);
			if (!nextSession?.user) {
				setProfile(null);
				return;
			}
			setTimeout(() => {
				ensureProfile(nextSession.user).then((p) => {
					if (active) setProfile(p);
				});
			}, 0);
		});
		supabase.auth.getSession().then(({ data }) => {
			if (!active) return;
			setSession(data.session);
			setLoading(false);
			if (data.session?.user) ensureProfile(data.session.user).then((p) => {
				if (active) setProfile(p);
			});
		});
		return () => {
			active = false;
			sub.subscription.unsubscribe();
		};
	}, []);
	const refreshProfile = (0, import_react.useCallback)(async () => {
		if (!session?.user) return;
		setProfile(await ensureProfile(session.user));
	}, [session]);
	const signOut = (0, import_react.useCallback)(async () => {
		await supabase.auth.signOut();
		setProfile(null);
	}, []);
	const value = (0, import_react.useMemo)(() => ({
		user: session?.user ?? null,
		session,
		profile,
		loading,
		signOut,
		refreshProfile
	}), [
		session,
		profile,
		loading,
		signOut,
		refreshProfile
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthContext.Provider, {
		value,
		children
	});
}
function useAuth() {
	const ctx = (0, import_react.useContext)(AuthContext);
	if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
	return ctx;
}
//#endregion
export { useAuth as n, AuthProvider as t };
