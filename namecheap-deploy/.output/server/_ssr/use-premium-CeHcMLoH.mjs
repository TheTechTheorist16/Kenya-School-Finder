import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as useAuth } from "./AuthContext-PVm2nb9e.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/use-premium-CeHcMLoH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/** Pure helper so premium rules live in exactly one place. */
function resolvePremium(profile, now = /* @__PURE__ */ new Date()) {
	const expiresAt = profile?.premium_expires_at ? new Date(profile.premium_expires_at) : null;
	const validExpiry = expiresAt && !Number.isNaN(expiresAt.getTime()) ? expiresAt : null;
	const flagged = profile?.is_premium === true;
	const expired = flagged && validExpiry !== null && validExpiry.getTime() <= now.getTime();
	return {
		isPremium: flagged && validExpiry !== null && !expired,
		premiumExpiresAt: validExpiry,
		isExpired: expired
	};
}
/** Reusable premium status for any component in the app. */
function usePremium() {
	const { profile, loading } = useAuth();
	return (0, import_react.useMemo)(() => {
		return {
			...resolvePremium(profile),
			loading
		};
	}, [profile, loading]);
}
//#endregion
export { usePremium as t };
