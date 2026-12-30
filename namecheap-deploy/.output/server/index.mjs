globalThis.__nitro_main__ = import.meta.url;
import { i as serve, r as NodeResponse } from "./_libs/h3-v2+rou3+srvx.mjs";
import { a as toEventHandler, i as defineLazyEventHandler, n as HTTPError, r as defineHandler, t as H3Core } from "./_libs/h3+rou3+srvx.mjs";
import { i as withoutTrailingSlash, n as joinURL, r as withLeadingSlash, t as decodePath } from "./_libs/ufo.mjs";
import { promises } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
//#region #nitro-vite-setup
function lazyService(loader) {
	let promise, mod;
	return { fetch(req) {
		if (mod) return mod.fetch(req);
		if (!promise) promise = loader().then((_mod) => mod = _mod.default || _mod);
		return promise.then((mod) => mod.fetch(req));
	} };
}
var services = { ["ssr"]: lazyService(() => import("./_ssr/ssr.mjs")) };
globalThis.__nitro_vite_envs__ = services;
//#endregion
//#region node_modules/nitro/dist/runtime/internal/route-rules.mjs
var headers = ((m) => function headersRouteRule(event) {
	for (const [key, value] of Object.entries(m.options || {})) event.res.headers.set(key, value);
});
//#endregion
//#region #nitro/virtual/public-assets-data
var public_assets_data_default = {
	"/robots.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"ae-hLVBrSrDdpIw3Xl0dJPRkupPepQ\"",
		"mtime": "2026-12-23T01:35:08.698Z",
		"size": 174,
		"path": "../public/robots.txt"
	},
	"/favicon.ico": {
		"type": "image/vnd.microsoft.icon",
		"etag": "\"4f95-3RXc3p2mhEAs1WBwaIvE0Y0uu0Y\"",
		"mtime": "2026-12-23T01:35:08.697Z",
		"size": 20373,
		"path": "../public/favicon.ico"
	},
	"/assets/about-Cuye5ZNJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1169-f4fmzmlOeRW03X+kciYHW4ybYOE\"",
		"mtime": "2026-12-30T15:03:21.030Z",
		"size": 4457,
		"path": "../public/assets/about-Cuye5ZNJ.js"
	},
	"/assets/account--KArpJTm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dfe-4ltFYVjjKpVnHkH8ofnDk9R+qos\"",
		"mtime": "2026-12-30T15:03:21.030Z",
		"size": 3582,
		"path": "../public/assets/account--KArpJTm.js"
	},
	"/assets/assistant-_eg60phI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3223-gmL5jcG9+Kb5p0zKRZ1cWL8gkxA\"",
		"mtime": "2026-12-30T15:03:21.031Z",
		"size": 12835,
		"path": "../public/assets/assistant-_eg60phI.js"
	},
	"/assets/AuthShell-CBhK5mQu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"306-2VrD8ZnjDblzi00jjIB3is4ATH8\"",
		"mtime": "2026-12-30T15:03:21.022Z",
		"size": 774,
		"path": "../public/assets/AuthShell-CBhK5mQu.js"
	},
	"/assets/book-open-Coukhold.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"187-pGjOD40UpEAhjg7eygpxkK5Gdp8\"",
		"mtime": "2026-12-30T15:03:21.032Z",
		"size": 391,
		"path": "../public/assets/book-open-Coukhold.js"
	},
	"/assets/button-BptTIgLs.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7d18-bkwnZtvVRJKcH+wiuJOx+dMOlaI\"",
		"mtime": "2026-12-30T15:03:21.032Z",
		"size": 32024,
		"path": "../public/assets/button-BptTIgLs.js"
	},
	"/assets/careers.index-D4gGk_2N.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2503-v37m57Nu+Hrw83O9yggfhr2OjIA\"",
		"mtime": "2026-12-30T15:03:21.035Z",
		"size": 9475,
		"path": "../public/assets/careers.index-D4gGk_2N.js"
	},
	"/assets/careers-DLXBQfEY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5d59-5riplAqmxTL63a5hw/6R4XTwumA\"",
		"mtime": "2026-12-30T15:03:21.033Z",
		"size": 23897,
		"path": "../public/assets/careers-DLXBQfEY.js"
	},
	"/assets/careers._careerId-Dq--NhAn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"172a-puQiElshYpNw0gWdya1QKJ73tTk\"",
		"mtime": "2026-12-30T15:03:21.034Z",
		"size": 5930,
		"path": "../public/assets/careers._careerId-Dq--NhAn.js"
	},
	"/assets/check-4oJCEu7l.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7c-zkp3r4qNoyEBh3sFB5HahH9ZWuA\"",
		"mtime": "2026-12-30T15:03:21.035Z",
		"size": 124,
		"path": "../public/assets/check-4oJCEu7l.js"
	},
	"/assets/client-BP1dvpgp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"33fbc-XGAn1VKXACs2nU+md154FB+nW3w\"",
		"mtime": "2026-12-30T15:03:21.036Z",
		"size": 212924,
		"path": "../public/assets/client-BP1dvpgp.js"
	},
	"/assets/compare-JHoY7j_X.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1f89-3RR9UfcbImYh+hXQhyTY/I+f8bM\"",
		"mtime": "2026-12-30T15:03:21.037Z",
		"size": 8073,
		"path": "../public/assets/compare-JHoY7j_X.js"
	},
	"/assets/compass-viF2J9-a.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fb-M8uAMLYkV/TNC42sZ+yLJkwBNog\"",
		"mtime": "2026-12-30T15:03:21.037Z",
		"size": 251,
		"path": "../public/assets/compass-viF2J9-a.js"
	},
	"/assets/contact-DQFjWfyT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cd9-Re4gANhAq+06bXKLLKaogXcd2YM\"",
		"mtime": "2026-12-30T15:03:21.038Z",
		"size": 3289,
		"path": "../public/assets/contact-DQFjWfyT.js"
	},
	"/assets/createLucideIcon-BJc-iHgg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4d7-U6pgyd+1Uu5gRnAOI17RmidGww0\"",
		"mtime": "2026-12-30T15:03:21.039Z",
		"size": 1239,
		"path": "../public/assets/createLucideIcon-BJc-iHgg.js"
	},
	"/assets/favorites-YiQjQTiw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"571-udA/nZ6hVaaJ706FDY4aT1yo7sA\"",
		"mtime": "2026-12-30T15:03:21.039Z",
		"size": 1393,
		"path": "../public/assets/favorites-YiQjQTiw.js"
	},
	"/assets/forgot-password-BtiL-dqm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"670-F66YdEXNlT57tmm0DowKaBQNpuA\"",
		"mtime": "2026-12-30T15:03:21.040Z",
		"size": 1648,
		"path": "../public/assets/forgot-password-BtiL-dqm.js"
	},
	"/assets/graduation-cap-Ctc89Bk0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"14c-MLr38x2sca6Fvm8QcMSYMHIdqVY\"",
		"mtime": "2026-12-30T15:03:21.041Z",
		"size": 332,
		"path": "../public/assets/graduation-cap-Ctc89Bk0.js"
	},
	"/assets/html2canvas-C2Hrz4WD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"30b8a-dzQ0R7aTrNSWxHK4kFSIZexM1AI\"",
		"mtime": "2026-12-30T15:03:21.042Z",
		"size": 199562,
		"path": "../public/assets/html2canvas-C2Hrz4WD.js"
	},
	"/assets/index.es-dhSBnwkt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24fb5-bOSpMyLRBSN8ilwjeahUS6SdDZU\"",
		"mtime": "2026-12-30T15:03:21.042Z",
		"size": 151477,
		"path": "../public/assets/index.es-dhSBnwkt.js"
	},
	"/assets/index-CjJ1E7hT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"761a9-agmJq4yX++b07NCD9xSThRg2iSI\"",
		"mtime": "2026-12-30T15:03:21.022Z",
		"size": 483753,
		"path": "../public/assets/index-CjJ1E7hT.js"
	},
	"/assets/journey-a2w1KmVd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9ed-jRsfgorw1InCPBc9QnZMv/2jz74\"",
		"mtime": "2026-12-30T15:03:21.043Z",
		"size": 2541,
		"path": "../public/assets/journey-a2w1KmVd.js"
	},
	"/assets/jsx-runtime-DRF4vMFQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1edb-lC00gjXxHcAWDdKhrb0gSnVSjVI\"",
		"mtime": "2026-12-30T15:03:21.043Z",
		"size": 7899,
		"path": "../public/assets/jsx-runtime-DRF4vMFQ.js"
	},
	"/assets/label-410YyRJg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4cb-qqkwNkC/OlJO5jLAKQ1o7XBwclk\"",
		"mtime": "2026-12-30T15:03:21.044Z",
		"size": 1227,
		"path": "../public/assets/label-410YyRJg.js"
	},
	"/assets/layers-BxY2eC7K.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a5-p1s26UglSEeXmpduGoHntYIeXNc\"",
		"mtime": "2026-12-30T15:03:21.045Z",
		"size": 421,
		"path": "../public/assets/layers-BxY2eC7K.js"
	},
	"/assets/lazyRouteComponent-CTh-FCrQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11de-DRO5CgZtF1euy/2jPmYGoiH0T/s\"",
		"mtime": "2026-12-30T15:03:21.046Z",
		"size": 4574,
		"path": "../public/assets/lazyRouteComponent-CTh-FCrQ.js"
	},
	"/assets/link-Cacs9mUd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"246b-k1FoBj8OCbU72PQR8dMp8XE342g\"",
		"mtime": "2026-12-30T15:03:21.046Z",
		"size": 9323,
		"path": "../public/assets/link-Cacs9mUd.js"
	},
	"/assets/login-DagrJRbG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b19-B/PHIWdvHiuvL+hx9XtKiV1oPIQ\"",
		"mtime": "2026-12-30T15:03:21.047Z",
		"size": 2841,
		"path": "../public/assets/login-DagrJRbG.js"
	},
	"/assets/lovable-BJY-a5lC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d16-ta3ogy5pI9JQwYOwZZs1AjXUXqU\"",
		"mtime": "2026-12-30T15:03:21.047Z",
		"size": 3350,
		"path": "../public/assets/lovable-BJY-a5lC.js"
	},
	"/assets/mail-CPwG0ZnS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d5-PtHghH4SJOuCpdh1d4yLe4e3P6Y\"",
		"mtime": "2026-12-30T15:03:21.048Z",
		"size": 213,
		"path": "../public/assets/mail-CPwG0ZnS.js"
	},
	"/assets/map-pin-G6bOPAqi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"103-nXBypdf7nXpfErALMEo4ttqYqG8\"",
		"mtime": "2026-12-30T15:03:21.049Z",
		"size": 259,
		"path": "../public/assets/map-pin-G6bOPAqi.js"
	},
	"/assets/Match-DuKm87KE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11cf-XcB3bwcpZVX25MIElrofSrbjU3k\"",
		"mtime": "2026-12-30T15:03:21.023Z",
		"size": 4559,
		"path": "../public/assets/Match-DuKm87KE.js"
	},
	"/assets/matchContext-DPqPWBvt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ce-XCS7pzYeSQOLQfN0bg2loivfejM\"",
		"mtime": "2026-12-30T15:03:21.049Z",
		"size": 206,
		"path": "../public/assets/matchContext-DPqPWBvt.js"
	},
	"/assets/pathways-IGzGJ56C.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9a2-pWDj+RMvVOi81l/1/s0uFkqkSLU\"",
		"mtime": "2026-12-30T15:03:21.051Z",
		"size": 2466,
		"path": "../public/assets/pathways-IGzGJ56C.js"
	},
	"/assets/preload-helper-Czpn1I53.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4ac-sE+5KsaRXTMfwOfrOATQajMSGV4\"",
		"mtime": "2026-12-30T15:03:21.052Z",
		"size": 1196,
		"path": "../public/assets/preload-helper-Czpn1I53.js"
	},
	"/assets/my-schools-BHlVowTv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"66614-2rNvL/KvMLosietto0gQKXtXF5A\"",
		"mtime": "2026-12-30T15:03:21.050Z",
		"size": 419348,
		"path": "../public/assets/my-schools-BHlVowTv.js"
	},
	"/assets/Premium-Dkf1hu_6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b53-rbkjlEUdyKb3eBxJfwbcHnYWAek\"",
		"mtime": "2026-12-30T15:03:21.024Z",
		"size": 2899,
		"path": "../public/assets/Premium-Dkf1hu_6.js"
	},
	"/assets/PremiumGate-DEwCUWJJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"794-OmShtTivjXz6zbYBTFrcd16nfzg\"",
		"mtime": "2026-12-30T15:03:21.025Z",
		"size": 1940,
		"path": "../public/assets/PremiumGate-DEwCUWJJ.js"
	},
	"/assets/purify.es-CnXNPQob.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"68c4-ircqSU6CkhZPRl8YEiVLNzwxL+k\"",
		"mtime": "2026-12-30T15:03:21.052Z",
		"size": 26820,
		"path": "../public/assets/purify.es-CnXNPQob.js"
	},
	"/assets/react-dom-CEVbmmCH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e06-8Q4GwIZrJfmPgjH3ntZH8MmjVd8\"",
		"mtime": "2026-12-30T15:03:21.053Z",
		"size": 3590,
		"path": "../public/assets/react-dom-CEVbmmCH.js"
	},
	"/assets/reset-password-CxkzyA1I.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8dd-sI38DZ5qRX2Pbmz5jp5ZYYxrx5c\"",
		"mtime": "2026-12-30T15:03:21.054Z",
		"size": 2269,
		"path": "../public/assets/reset-password-CxkzyA1I.js"
	},
	"/assets/rolldown-runtime-QTnfLwEv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2b6-wnqLLSlp3SaE+lbe74bKNe5Rpds\"",
		"mtime": "2026-12-30T15:03:21.055Z",
		"size": 694,
		"path": "../public/assets/rolldown-runtime-QTnfLwEv.js"
	},
	"/assets/route-DN_Whk0Q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8d-6HSoQTkfS/q89mt7x6dgIqmHE7E\"",
		"mtime": "2026-12-30T15:03:21.055Z",
		"size": 141,
		"path": "../public/assets/route-DN_Whk0Q.js"
	},
	"/assets/routes-DZk5pcIx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6c53-okjfnR+4Wk+Cn7DAgGUZc7Aood0\"",
		"mtime": "2026-12-30T15:03:21.056Z",
		"size": 27731,
		"path": "../public/assets/routes-DZk5pcIx.js"
	},
	"/assets/SchoolCard-CI_H6mZ3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c60-zc7NYq02zJL3PIccQj4rCUMm/2w\"",
		"mtime": "2026-12-30T15:03:21.026Z",
		"size": 3168,
		"path": "../public/assets/SchoolCard-CI_H6mZ3.js"
	},
	"/assets/SchoolCardSkeleton-D4kItuj4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"637-CaPwSqJKC2Cs/H90aQhxvUfDJWo\"",
		"mtime": "2026-12-30T15:03:21.027Z",
		"size": 1591,
		"path": "../public/assets/SchoolCardSkeleton-D4kItuj4.js"
	},
	"/assets/schools._schoolId-BXlEyVwp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"129-261DSl091CwLT+qwCWS7aIeQwSs\"",
		"mtime": "2026-12-30T15:03:21.056Z",
		"size": 297,
		"path": "../public/assets/schools._schoolId-BXlEyVwp.js"
	},
	"/assets/schools._schoolId-EJkcVfwt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"40dd-N4UuJ7sVKDIwV/xIIM93xPo/SOI\"",
		"mtime": "2026-12-30T15:03:21.057Z",
		"size": 16605,
		"path": "../public/assets/schools._schoolId-EJkcVfwt.js"
	},
	"/assets/schools._schoolId-Kwrl3zF8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"137-z0LMVw/Mj2mQg3Z7aPU3stRQ3Yo\"",
		"mtime": "2026-12-30T15:03:21.058Z",
		"size": 311,
		"path": "../public/assets/schools._schoolId-Kwrl3zF8.js"
	},
	"/assets/search-sodV0ha2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1881-YL8sbT1vHZU5HaC9YF6fZVz5aJs\"",
		"mtime": "2026-12-30T15:03:21.058Z",
		"size": 6273,
		"path": "../public/assets/search-sodV0ha2.js"
	},
	"/assets/SearchContext-4QPC8a91.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fd3-YwxeL7z6NgrAFWiBV94nDXasn3g\"",
		"mtime": "2026-12-30T15:03:21.028Z",
		"size": 4051,
		"path": "../public/assets/SearchContext-4QPC8a91.js"
	},
	"/assets/select-C0ebAWGO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"579b-JWSwvNsNwiqdWhfmhuaElt7YpQc\"",
		"mtime": "2026-12-30T15:03:21.059Z",
		"size": 22427,
		"path": "../public/assets/select-C0ebAWGO.js"
	},
	"/assets/SelectSchoolButton-C6LqyE5r.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"799-zj4e25hxBJ+vpDkFFJSyuuzB4fk\"",
		"mtime": "2026-12-30T15:03:21.028Z",
		"size": 1945,
		"path": "../public/assets/SelectSchoolButton-C6LqyE5r.js"
	},
	"/assets/signup-D01LTUU3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ea2-YBD0iNba8Bx/7E8DG5SOyaP1SrI\"",
		"mtime": "2026-12-30T15:03:21.060Z",
		"size": 3746,
		"path": "../public/assets/signup-D01LTUU3.js"
	},
	"/assets/skeleton-BmW4lBHp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e265-MjFE9WjTBbyzbDwRmp7fqOyIF3I\"",
		"mtime": "2026-12-30T15:03:21.061Z",
		"size": 57957,
		"path": "../public/assets/skeleton-BmW4lBHp.js"
	},
	"/assets/States-ClynbUrm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7de-okWwqdNqPs3oxhGJ0FXoqTp3QSA\"",
		"mtime": "2026-12-30T15:03:21.029Z",
		"size": 2014,
		"path": "../public/assets/States-ClynbUrm.js"
	},
	"/assets/styles-B-SUI4ER.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"1948c-DhlZPjCs0UFF1lRR9XOVXjY2yV8\"",
		"mtime": "2026-12-30T15:03:21.066Z",
		"size": 103564,
		"path": "../public/assets/styles-B-SUI4ER.css"
	},
	"/assets/textarea-BJ1gXBLe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"234-vlUsICSrM1B6J7UzN/+4C/UZY3U\"",
		"mtime": "2026-12-30T15:03:21.061Z",
		"size": 564,
		"path": "../public/assets/textarea-BJ1gXBLe.js"
	},
	"/assets/tslib.es6-Tae09705.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"42d-qJHuGuq51+EbLaebsBAkbj1JLbk\"",
		"mtime": "2026-12-30T15:03:21.062Z",
		"size": 1069,
		"path": "../public/assets/tslib.es6-Tae09705.js"
	},
	"/assets/typeof-B5XbjTb1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10f-yPXEOGyFHb1Ws7OoWyWNEEBz4mQ\"",
		"mtime": "2026-12-30T15:03:21.063Z",
		"size": 271,
		"path": "../public/assets/typeof-B5XbjTb1.js"
	},
	"/assets/use-premium-DDQq-Nz7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"204-nxyUvcflUJ4C7Nazw0lqm5thUSY\"",
		"mtime": "2026-12-30T15:03:21.063Z",
		"size": 516,
		"path": "../public/assets/use-premium-DDQq-Nz7.js"
	},
	"/assets/useNavigate-ER_pfsNy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"110-Djv6+gDFMesZRsQRjxi5ye4OyX8\"",
		"mtime": "2026-12-30T15:03:21.064Z",
		"size": 272,
		"path": "../public/assets/useNavigate-ER_pfsNy.js"
	},
	"/assets/useRouter-khAFy5ok.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c3-YQELCY82//GS+TsgMB0t4gRqflg\"",
		"mtime": "2026-12-30T15:03:21.064Z",
		"size": 195,
		"path": "../public/assets/useRouter-khAFy5ok.js"
	},
	"/assets/useSelector-1EllUCse.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"85b-TGfKlUKTlHsSYCahcWj7Tp6YQHY\"",
		"mtime": "2026-12-30T15:03:21.065Z",
		"size": 2139,
		"path": "../public/assets/useSelector-1EllUCse.js"
	}
};
//#endregion
//#region #nitro/virtual/public-assets-node
function readAsset(id) {
	const serverDir = dirname(fileURLToPath(globalThis.__nitro_main__));
	return promises.readFile(resolve(serverDir, public_assets_data_default[id].path));
}
//#endregion
//#region #nitro/virtual/public-assets
var publicAssetBases = {};
function isPublicAssetURL(id = "") {
	if (public_assets_data_default[id]) return true;
	for (const base in publicAssetBases) if (id.startsWith(base)) return true;
	return false;
}
function getAsset(id) {
	return public_assets_data_default[id];
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/static.mjs
var METHODS = /* @__PURE__ */ new Set(["HEAD", "GET"]);
var EncodingMap = {
	gzip: ".gz",
	br: ".br",
	zstd: ".zst"
};
var static_default = defineHandler((event) => {
	if (event.req.method && !METHODS.has(event.req.method)) return;
	let id = decodePath(withLeadingSlash(withoutTrailingSlash(event.url.pathname)));
	let asset;
	const encodings = [...(event.req.headers.get("accept-encoding") || "").split(",").map((e) => EncodingMap[e.trim()]).filter(Boolean).sort(), ""];
	for (const encoding of encodings) for (const _id of [id + encoding, joinURL(id, "index.html" + encoding)]) {
		const _asset = getAsset(_id);
		if (_asset) {
			asset = _asset;
			id = _id;
			break;
		}
	}
	if (!asset) {
		if (isPublicAssetURL(id)) {
			event.res.headers.delete("Cache-Control");
			throw new HTTPError({ status: 404 });
		}
		return;
	}
	if (encodings.length > 1) event.res.headers.append("Vary", "Accept-Encoding");
	if (event.req.headers.get("if-none-match") === asset.etag) {
		event.res.status = 304;
		event.res.statusText = "Not Modified";
		return "";
	}
	const ifModifiedSinceH = event.req.headers.get("if-modified-since");
	const mtimeDate = new Date(asset.mtime);
	if (ifModifiedSinceH && asset.mtime && new Date(ifModifiedSinceH) >= mtimeDate) {
		event.res.status = 304;
		event.res.statusText = "Not Modified";
		return "";
	}
	if (asset.type) event.res.headers.set("Content-Type", asset.type);
	if (asset.etag && !event.res.headers.has("ETag")) event.res.headers.set("ETag", asset.etag);
	if (asset.mtime && !event.res.headers.has("Last-Modified")) event.res.headers.set("Last-Modified", mtimeDate.toUTCString());
	if (asset.encoding && !event.res.headers.has("Content-Encoding")) event.res.headers.set("Content-Encoding", asset.encoding);
	if (asset.size > 0 && !event.res.headers.has("Content-Length")) event.res.headers.set("Content-Length", asset.size.toString());
	return readAsset(id);
});
//#endregion
//#region #nitro/virtual/routing
var findRouteRules = /* @__PURE__ */ (() => {
	const $0 = [{
		name: "headers",
		route: "/assets/**",
		handler: headers,
		options: { "cache-control": "public, max-age=31536000, immutable" }
	}];
	return (m, p) => {
		let r = [];
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1) || "/";
		let s = p.split("/");
		if (s.length > 1) {
			if (s[1] === "assets") r.unshift({
				data: $0,
				params: { "_": s.slice(2).join("/") }
			});
		}
		return r;
	};
})();
var _lazy_hNle4K = defineLazyEventHandler(() => import("./_chunks/ssr-renderer.mjs"));
var findRoute = /* @__PURE__ */ (() => {
	const data = {
		route: "/**",
		handler: _lazy_hNle4K
	};
	return ((_m, p) => {
		return {
			data,
			params: { "_": p.slice(1) }
		};
	});
})();
var globalMiddleware = [toEventHandler(static_default)].filter(Boolean);
//#endregion
//#region node_modules/nitro/dist/runtime/internal/error/prod.mjs
var errorHandler = (error, event) => {
	const res = defaultHandler(error, event);
	return new NodeResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
};
function defaultHandler(error, event) {
	const unhandled = error.unhandled ?? !HTTPError.isError(error);
	const { status = 500, statusText = "" } = unhandled ? {} : error;
	if (status === 404) {
		const url = event.url || new URL(event.req.url);
		const baseURL = "/";
		if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) return {
			status: 302,
			headers: new Headers({ location: `${baseURL}${url.pathname.slice(1)}${url.search}` })
		};
	}
	const headers = new Headers(unhandled ? {} : error.headers);
	headers.set("content-type", "application/json; charset=utf-8");
	return {
		status,
		statusText,
		headers,
		body: {
			error: true,
			...unhandled ? {
				status,
				unhandled: true
			} : typeof error.toJSON === "function" ? error.toJSON() : {
				status,
				statusText,
				message: error.message
			}
		}
	};
}
//#endregion
//#region #nitro/virtual/error-handler
var errorHandlers = [errorHandler];
async function error_handler_default(error, event) {
	for (const handler of errorHandlers) try {
		const response = await handler(error, event, { defaultHandler });
		if (response) return response;
	} catch (error) {
		console.error(error);
	}
}
//#endregion
//#region #nitro/virtual/app
function createNitroApp() {
	const captureError = (error, errorCtx) => {
		if (errorCtx?.event) {
			const errors = errorCtx.event.req.context?.nitro?.errors;
			if (errors) errors.push({
				error,
				context: errorCtx
			});
		}
	};
	const h3App = createH3App({ onError(error, event) {
		return error_handler_default(error, event);
	} });
	let appHandler = (req) => {
		req.context ||= {};
		req.context.nitro = req.context.nitro || { errors: [] };
		return h3App.fetch(req);
	};
	return {
		fetch: appHandler,
		h3: h3App,
		hooks: void 0,
		captureError
	};
}
function createH3App(config) {
	const h3App = new H3Core(config);
	h3App["~findRoute"] = (event) => findRoute(event.req.method, event.url.pathname);
	h3App["~middleware"].push(...globalMiddleware);
	h3App["~getMiddleware"] = (event, route) => {
		const pathname = event.url.pathname;
		const method = event.req.method;
		const middleware = [];
		const routeRules = getRouteRules(method, pathname);
		event.context.routeRules = routeRules?.routeRules;
		if (routeRules?.routeRuleMiddleware.length) middleware.push(...routeRules.routeRuleMiddleware);
		middleware.push(...h3App["~middleware"]);
		if (route?.data?.middleware?.length) middleware.push(...route.data.middleware);
		return middleware;
	};
	return h3App;
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/app.mjs
var APP_ID = "default";
function useNitroApp() {
	let instance = useNitroApp._instance;
	if (instance) return instance;
	instance = useNitroApp._instance = createNitroApp();
	globalThis.__nitro__ = globalThis.__nitro__ || {};
	globalThis.__nitro__[APP_ID] = instance;
	return instance;
}
function getRouteRules(method, pathname) {
	const m = findRouteRules(method, pathname);
	if (!m?.length) return { routeRuleMiddleware: [] };
	const routeRules = {};
	for (const layer of m) for (const rule of layer.data) {
		const currentRule = routeRules[rule.name];
		if (currentRule) {
			if (rule.options === false) {
				delete routeRules[rule.name];
				continue;
			}
			if (typeof currentRule.options === "object" && typeof rule.options === "object") currentRule.options = {
				...currentRule.options,
				...rule.options
			};
			else currentRule.options = rule.options;
			currentRule.route = rule.route;
			currentRule.params = {
				...currentRule.params,
				...layer.params
			};
		} else if (rule.options !== false) routeRules[rule.name] = {
			...rule,
			params: layer.params
		};
	}
	const middleware = [];
	const orderedRules = Object.values(routeRules).sort((a, b) => (a.handler?.order || 0) - (b.handler?.order || 0));
	for (const rule of orderedRules) {
		if (rule.options === false || !rule.handler) continue;
		middleware.push(rule.handler(rule));
	}
	return {
		routeRules,
		routeRuleMiddleware: middleware
	};
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/error/hooks.mjs
function _captureError(error, type) {
	console.error(`[${type}]`, error);
	useNitroApp().captureError?.(error, { tags: [type] });
}
function trapUnhandledErrors() {
	process.on("unhandledRejection", (error) => _captureError(error, "unhandledRejection"));
	process.on("uncaughtException", (error) => _captureError(error, "uncaughtException"));
}
//#endregion
//#region #nitro/virtual/tracing
var tracingSrvxPlugins = [];
//#endregion
//#region node_modules/nitro/dist/presets/node/runtime/node-server.mjs
var _parsedPort = Number.parseInt(process.env.NITRO_PORT ?? process.env.PORT ?? "");
var port = Number.isNaN(_parsedPort) ? 3e3 : _parsedPort;
var host = process.env.NITRO_HOST || process.env.HOST;
var cert = process.env.NITRO_SSL_CERT;
var key = process.env.NITRO_SSL_KEY;
var nitroApp = useNitroApp();
serve({
	port,
	hostname: host,
	tls: cert && key ? {
		cert,
		key
	} : void 0,
	fetch: nitroApp.fetch,
	plugins: [...tracingSrvxPlugins]
});
trapUnhandledErrors();
var node_server_default = {};
//#endregion
export { node_server_default as default };
