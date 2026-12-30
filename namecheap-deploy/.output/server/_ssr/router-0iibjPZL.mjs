import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as cn, t as Button } from "./button-BpE9Czok.mjs";
import { Kt as redirect, S as useRouter, _ as lazyRouteComponent, b as Link, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, p as useRouterState, v as createFileRoute, x as useNavigate, y as createRootRouteWithContext } from "../_libs/@tanstack/react-router+[...].mjs";
import { C as LogOut, E as ListChecks, H as ChevronRight, J as Briefcase, M as Heart, P as GraduationCap, U as ChevronDown, W as Check, a as Trophy, b as Menu, h as Scale, i as UserRound, l as Sparkles, p as Search, t as X, z as Circle } from "../_libs/lucide-react.mjs";
import { t as supabase } from "./client-BbaNSwUp.mjs";
import { n as useAuth, t as AuthProvider } from "./AuthContext-PVm2nb9e.mjs";
import { t as Toaster } from "../_libs/sonner.mjs";
import { t as Route$18 } from "./assistant-DScTgW3B.mjs";
import { n as useSearchContext, t as SearchProvider } from "./SearchContext-CvgFbY6v.mjs";
import { n as titleCase } from "./format-RvOB5-fl.mjs";
import { t as Route$19 } from "./careers._careerId-Dn_W8tXL.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { r as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { a as Label2, c as Root2, d as SubTrigger2, f as Trigger, i as ItemIndicator2, l as Separator2, n as Content2, o as Portal2, r as Item2, s as RadioItem2, t as CheckboxItem2, u as SubContent2 } from "../_libs/@radix-ui/react-dropdown-menu+[...].mjs";
import { n as JourneyCelebrations } from "./Journey-YLnzviZH.mjs";
import { t as Route$20 } from "./schools._schoolId-DO0sp2oj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-0iibjPZL.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles-B-SUI4ER.css";
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
	const message = error instanceof Response ? `Response ${error.status}${error.url ? ` at ${error.url}` : ""}` : error instanceof Error ? error.message : String(error);
	const stack = error instanceof Error ? error.stack : void 0;
	window.__lovableReportRuntimeError?.({
		message,
		...stack !== void 0 && { stack },
		filename: window.location.pathname
	});
}
var DropdownMenu = Root2;
var DropdownMenuTrigger = Trigger;
var DropdownMenuSubTrigger = import_react.forwardRef(({ className, inset, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SubTrigger2, {
	ref,
	className: cn("flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none focus:bg-accent data-[state=open]:bg-accent [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0", inset && "pl-8", className),
	...props,
	children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "ml-auto" })]
}));
DropdownMenuSubTrigger.displayName = SubTrigger2.displayName;
var DropdownMenuSubContent = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubContent2, {
	ref,
	className: cn("z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-(--radix-dropdown-menu-content-transform-origin)", className),
	...props
}));
DropdownMenuSubContent.displayName = SubContent2.displayName;
var DropdownMenuContent = import_react.forwardRef(({ className, sideOffset = 4, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portal2, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Content2, {
	ref,
	sideOffset,
	className: cn("z-50 max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-[8rem] overflow-y-auto overflow-x-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md", "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-(--radix-dropdown-menu-content-transform-origin)", className),
	...props
}) }));
DropdownMenuContent.displayName = Content2.displayName;
var DropdownMenuItem = import_react.forwardRef(({ className, inset, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item2, {
	ref,
	className: cn("relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&>svg]:size-4 [&>svg]:shrink-0", inset && "pl-8", className),
	...props
}));
DropdownMenuItem.displayName = Item2.displayName;
var DropdownMenuCheckboxItem = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CheckboxItem2, {
	ref,
	className: cn("relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50", className),
	...props,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "absolute left-2 flex h-3.5 w-3.5 items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemIndicator2, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }) })
	}), children]
}));
DropdownMenuCheckboxItem.displayName = CheckboxItem2.displayName;
var DropdownMenuRadioItem = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(RadioItem2, {
	ref,
	className: cn("relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50", className),
	...props,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "absolute left-2 flex h-3.5 w-3.5 items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemIndicator2, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Circle, { className: "h-2 w-2 fill-current" }) })
	}), children]
}));
DropdownMenuRadioItem.displayName = RadioItem2.displayName;
var DropdownMenuLabel = import_react.forwardRef(({ className, inset, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label2, {
	ref,
	className: cn("px-2 py-1.5 text-sm font-semibold", inset && "pl-8", className),
	...props
}));
DropdownMenuLabel.displayName = Label2.displayName;
var DropdownMenuSeparator = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator2, {
	ref,
	className: cn("-mx-1 my-1 h-px bg-muted", className),
	...props
}));
DropdownMenuSeparator.displayName = Separator2.displayName;
var DropdownMenuShortcut = ({ className, ...props }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("ml-auto text-xs tracking-widest opacity-60", className),
		...props
	});
};
DropdownMenuShortcut.displayName = "DropdownMenuShortcut";
var PRIMARY_NAV = [
	{
		to: "/",
		label: "Find schools"
	},
	{
		to: "/search",
		label: "Search"
	},
	{
		to: "/careers",
		label: "Careers"
	},
	{
		to: "/my-schools",
		label: "My schools"
	},
	{
		to: "/journey",
		label: "Journey"
	}
];
var MORE_NAV = [
	{
		to: "/assistant",
		label: "AI school guide"
	},
	{
		to: "/favorites",
		label: "Favorites"
	},
	{
		to: "/compare",
		label: "Compare"
	},
	{
		to: "/about",
		label: "About"
	},
	{
		to: "/contact",
		label: "Contact"
	}
];
var MOBILE_NAV = [
	{
		to: "/",
		label: "Find schools"
	},
	{
		to: "/assistant",
		label: "AI school guide"
	},
	{
		to: "/search",
		label: "Search"
	},
	{
		to: "/careers",
		label: "Careers"
	},
	{
		to: "/my-schools",
		label: "My schools"
	},
	{
		to: "/journey",
		label: "Journey"
	},
	{
		to: "/favorites",
		label: "Favorites"
	},
	{
		to: "/compare",
		label: "Compare"
	},
	{
		to: "/about",
		label: "About"
	},
	{
		to: "/contact",
		label: "Contact"
	}
];
function Header() {
	const { favorites, compare, selectedSchools } = useSearchContext();
	const { user, signOut } = useAuth();
	const navigate = useNavigate();
	const [open, setOpen] = (0, import_react.useState)(false);
	const handleSignOut = async () => {
		await signOut();
		setOpen(false);
		navigate({
			to: "/",
			replace: true
		});
	};
	const counts = {
		"/favorites": favorites.length,
		"/compare": compare.length,
		"/my-schools": selectedSchools.length
	};
	const NavIcon = ({ to }) => {
		switch (to) {
			case "/search": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
				className: "size-4",
				"aria-hidden": "true"
			});
			case "/careers": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Briefcase, {
				className: "size-4",
				"aria-hidden": "true"
			});
			case "/my-schools": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListChecks, {
				className: "size-4",
				"aria-hidden": "true"
			});
			case "/journey": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, {
				className: "size-4",
				"aria-hidden": "true"
			});
			default: return null;
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/",
					className: "flex shrink-0 items-center gap-2.5 rounded-lg",
					"aria-label": "Kenya School Finder home",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-[var(--shadow-glow)]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GraduationCap, {
							className: "size-5",
							"aria-hidden": "true"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex flex-col leading-none",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-display text-[15px] font-bold tracking-tight",
							children: "Kenya School Finder"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] text-muted-foreground",
							children: "Senior school pathways"
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					"aria-label": "Main",
					className: "hidden items-center gap-1.5 lg:flex",
					children: [PRIMARY_NAV.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: item.to,
						activeOptions: { exact: item.to === "/" },
						className: "rounded-full border border-transparent px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
						activeProps: { className: "bg-primary text-primary-foreground border-primary hover:bg-primary" },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavIcon, { to: item.to }), item.label]
						})
					}, item.to)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuTrigger, {
						className: "inline-flex items-center gap-1 rounded-full border border-transparent px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground data-[state=open]:bg-accent",
						children: ["More", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
							className: "size-3.5",
							"aria-hidden": "true"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuContent, {
						align: "end",
						className: "w-44",
						children: MORE_NAV.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: item.to,
								className: "flex cursor-pointer items-center justify-between",
								children: [item.label, counts[item.to] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground",
									children: counts[item.to]
								}) : null]
							})
						}, item.to))
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "hidden items-center gap-1.5 lg:flex",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/favorites",
							className: "relative inline-flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
							"aria-label": "Favorites",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
								className: "size-[18px]",
								"aria-hidden": "true"
							}), (counts["/favorites"] ?? 0) > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground",
								children: counts["/favorites"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/compare",
							className: "relative inline-flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
							"aria-label": "Compare",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scale, {
								className: "size-[18px]",
								"aria-hidden": "true"
							}), (counts["/compare"] ?? 0) > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground",
								children: counts["/compare"]
							})]
						}),
						user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuTrigger, {
							className: "ml-1 inline-flex items-center gap-2 rounded-full border border-border px-3.5 py-2 text-sm font-medium transition-colors hover:bg-accent",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "grid size-7 place-items-center rounded-full bg-primary/10 text-primary",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, {
									className: "size-4",
									"aria-hidden": "true"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "max-w-[10rem] truncate",
								children: user.email
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuContent, {
							align: "end",
							className: "w-56",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuLabel, {
									className: "truncate font-normal text-muted-foreground",
									children: user.email
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator, {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/account",
										children: "My account"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
									onSelect: () => void handleSignOut(),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {
										className: "size-4",
										"aria-hidden": "true"
									}), "Log out"]
								})
							]
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/login",
							className: "ml-1 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90",
							children: "Log in"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					"aria-label": "Tablet",
					className: "hidden items-center gap-1 md:flex lg:hidden",
					children: [
						PRIMARY_NAV.slice(0, 4).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: item.to,
							activeOptions: { exact: item.to === "/" },
							className: "rounded-full border border-transparent px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
							activeProps: { className: "bg-primary text-primary-foreground border-primary hover:bg-primary" },
							children: item.label
						}, item.to)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuTrigger, {
							className: "inline-flex items-center gap-1 rounded-full border border-transparent px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground data-[state=open]:bg-accent",
							children: ["More", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
								className: "size-3.5",
								"aria-hidden": "true"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuContent, {
							align: "end",
							className: "w-44",
							children: MORE_NAV.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: item.to,
									className: "flex cursor-pointer items-center justify-between",
									children: [item.label, counts[item.to] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground",
										children: counts[item.to]
									}) : null]
								})
							}, item.to))
						})] }),
						user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuTrigger, {
							className: "ml-1 inline-flex size-9 items-center justify-center rounded-full border border-border transition-colors hover:bg-accent",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, {
								className: "size-4",
								"aria-hidden": "true"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuContent, {
							align: "end",
							className: "w-56",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuLabel, {
									className: "truncate font-normal text-muted-foreground",
									children: user.email
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator, {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/account",
										children: "My account"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
									onSelect: () => void handleSignOut(),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {
										className: "size-4",
										"aria-hidden": "true"
									}), "Log out"]
								})
							]
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/login",
							className: "ml-1 rounded-full bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90",
							children: "Log in"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setOpen((v) => !v),
					"aria-expanded": open,
					"aria-controls": "mobile-nav",
					className: "inline-flex size-11 items-center justify-center rounded-xl border border-border text-foreground md:hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, {
						className: "size-5",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sr-only",
						children: "Toggle navigation"
					})]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			id: "mobile-nav",
			className: cn("border-t border-border bg-background md:hidden", open ? "block" : "hidden"),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				"aria-label": "Mobile",
				className: "mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3",
				children: [MOBILE_NAV.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: item.to,
					activeOptions: { exact: item.to === "/" },
					onClick: () => setOpen(false),
					className: "rounded-xl px-4 py-3 text-base font-medium text-muted-foreground hover:bg-accent hover:text-foreground",
					activeProps: { className: "bg-primary-soft text-primary" },
					children: [item.label, counts[item.to] ? ` (${counts[item.to]})` : ""]
				}, item.to)), user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/account",
					onClick: () => setOpen(false),
					className: "rounded-xl px-4 py-3 text-base font-medium text-muted-foreground hover:bg-accent hover:text-foreground",
					children: [
						"My account (",
						user.email,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => void handleSignOut(),
					className: "rounded-xl px-4 py-3 text-left text-base font-medium text-muted-foreground hover:bg-accent hover:text-foreground",
					children: "Log out"
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/login",
					onClick: () => setOpen(false),
					className: "rounded-xl px-4 py-3 text-base font-medium text-muted-foreground hover:bg-accent hover:text-foreground",
					children: "Log in"
				})]
			})
		})]
	});
}
function Footer() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
		className: "mt-20 border-t border-border bg-card",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between lg:px-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-base font-bold",
					children: "Kenya School Finder"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Explore senior school pathways, tracks and subject combinations, then find the Kenyan schools that actually offer them."
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				"aria-label": "Footer",
				className: "grid grid-cols-2 gap-x-10 gap-y-2 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "text-muted-foreground hover:text-foreground",
						children: "Find schools"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/favorites",
						className: "text-muted-foreground hover:text-foreground",
						children: "Favorites"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/compare",
						className: "text-muted-foreground hover:text-foreground",
						children: "Compare"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/about",
						className: "text-muted-foreground hover:text-foreground",
						children: "About"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/contact",
						className: "text-muted-foreground hover:text-foreground",
						children: "Contact"
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "border-t border-border px-4 py-4 text-center text-xs text-muted-foreground",
			children: "Data is provided for guidance only. Always confirm details with the school or the Ministry of Education."
		})]
	});
}
function CompareBar() {
	const { compare, removeFromCompare, clearCompare } = useSearchContext();
	if (compare.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-4 py-3 shadow-[var(--shadow-lift)] backdrop-blur-xl",
		role: "region",
		"aria-label": "School comparison tray",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "hidden size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary sm:grid",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scale, {
						className: "size-5",
						"aria-hidden": "true"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "flex min-w-0 flex-wrap gap-2",
					children: compare.map((school) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex max-w-[15rem] items-center gap-1.5 rounded-full bg-secondary py-1 pl-3 pr-1.5 text-xs font-semibold text-secondary-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate",
							children: titleCase(school.name)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => removeFromCompare(school.school_id),
							"aria-label": `Remove ${titleCase(school.name)} from comparison`,
							className: "grid size-6 place-items-center rounded-full hover:bg-background",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
								className: "size-3.5",
								"aria-hidden": "true"
							})
						})]
					}, school.school_id))
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex shrink-0 items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "hidden text-xs text-muted-foreground sm:block",
						children: [
							compare.length,
							"/",
							4,
							" selected"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: clearCompare,
						className: "h-11",
						children: "Clear"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						className: "h-11 flex-1 rounded-xl sm:flex-none",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/compare",
							children: ["Compare ", compare.length]
						})
					})
				]
			})]
		})
	});
}
function AssistantShortcut() {
	const pathname = useRouterState({ select: (state) => state.location.pathname });
	const { compare } = useSearchContext();
	if (pathname === "/assistant") return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/assistant",
		"aria-label": "Open AI school guide",
		className: cn("fixed right-4 z-40 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-card/95 px-4 py-2.5 text-sm font-semibold text-foreground shadow-[var(--shadow-lift)] backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:bg-primary-soft hover:text-primary sm:right-6", compare.length > 0 ? "bottom-28 sm:bottom-20" : "bottom-5"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
			className: "size-4 text-primary",
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Ask AI" })]
	});
}
var Toaster$1 = ({ ...props }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
		className: "toaster group",
		toastOptions: { classNames: {
			toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
			description: "group-[.toast]:text-muted-foreground",
			actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
			cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground"
		} },
		...props
	});
};
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-[70vh] items-center justify-center px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-[5rem] font-bold leading-none text-primary",
					children: "404"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-3 font-display text-2xl font-bold",
					children: "This page isn't on the map"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-muted-foreground",
					children: "The page you're looking for doesn't exist or has moved. Let's get you back to finding schools."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-7 flex flex-wrap justify-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						className: "h-11 rounded-xl px-6",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/",
							children: "Back to homepage"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						className: "h-11 rounded-xl px-6",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/about",
							children: "Learn how it works"
						})
					})]
				})
			]
		})
	});
}
function ErrorComponent({ error, reset }) {
	const normalizedError = error instanceof Error ? error : new Error(String(error));
	console.error(normalizedError);
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		reportLovableError(normalizedError, { boundary: "tanstack_root_error_component" });
	}, [normalizedError]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-[70vh] items-center justify-center px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-2xl font-semibold tracking-tight",
					children: "This page didn't load"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Something went wrong on our end. You can try again or head back home."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "h-11 rounded-xl px-6",
						onClick: () => {
							router.invalidate();
							reset();
						},
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						className: "h-11 rounded-xl px-6",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/",
							children: "Go home"
						})
					})]
				})
			]
		})
	});
}
var Route$17 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "Kenya School Finder" },
			{
				name: "description",
				content: "Find Kenyan secondary schools by senior school pathway, track and subject combination."
			},
			{
				property: "og:title",
				content: "Kenya School Finder"
			},
			{
				property: "og:description",
				content: "Find schools based on pathways, tracks and subject combinations."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			}
		],
		links: [
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&family=Space+Grotesk:wght@500;600;700&display=swap"
			},
			{
				rel: "icon",
				href: "/favicon.ico",
				type: "image/x-icon"
			}
		]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$17.useRouteContext();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SearchProvider, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "#main",
				className: "sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground",
				children: "Skip to content"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-h-screen flex-col",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Header, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
						id: "main",
						className: "flex-1",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Footer, {})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompareBar, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssistantShortcut, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JourneyCelebrations, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster$1, {})
		] }) })
	});
}
var $$splitComponentImporter$14 = () => import("./routes-BacdGEgE.mjs");
var Route$16 = createFileRoute("/")({
	head: () => ({ meta: [
		{ title: "Kenya School Finder — Senior school pathways & subject combinations" },
		{
			name: "description",
			content: "Find Kenyan secondary schools by senior school pathway, track and subject combination. Filter by county, gender, cluster and accommodation."
		},
		{
			property: "og:title",
			content: "Kenya School Finder"
		},
		{
			property: "og:description",
			content: "Find schools based on pathways, tracks and subject combinations."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$14, "component")
});
var $$splitComponentImporter$13 = () => import("./route-Di7iQBCH.mjs");
var Route$15 = createFileRoute("/_authenticated")({
	ssr: false,
	beforeLoad: async () => {
		const { data, error } = await supabase.auth.getUser();
		if (error || !data.user) throw redirect({ to: "/login" });
		return { user: data.user };
	},
	component: lazyRouteComponent($$splitComponentImporter$13, "component")
});
var $$splitComponentImporter$12 = () => import("./about-D4AGcJKB.mjs");
var Route$14 = createFileRoute("/about")({
	head: () => ({ meta: [
		{ title: "About Kenya School Finder — How pathway matching works" },
		{
			name: "description",
			content: "Learn how Kenya School Finder maps senior school pathways, tracks and subject combinations to real schools, and how students can use it."
		},
		{
			property: "og:title",
			content: "About Kenya School Finder"
		},
		{
			property: "og:description",
			content: "How pathway, track and subject combination selection works for Kenyan senior schools."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$12, "component")
});
var $$splitComponentImporter$11 = () => import("./compare-BKsl66vb.mjs");
var Route$13 = createFileRoute("/compare")({
	head: () => ({ meta: [
		{ title: "Compare schools — Kenya School Finder" },
		{
			name: "description",
			content: "Compare Kenyan secondary schools side by side on location, gender, accommodation, pathways and subject combinations."
		},
		{
			property: "og:title",
			content: "Compare schools — Kenya School Finder"
		},
		{
			property: "og:description",
			content: "Side-by-side comparison of shortlisted Kenyan schools."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$11, "component")
});
var $$splitComponentImporter$10 = () => import("./contact-quk8LCSj.mjs");
var Route$12 = createFileRoute("/contact")({
	head: () => ({ meta: [
		{ title: "Contact Kenya School Finder" },
		{
			name: "description",
			content: "Get in touch with the Kenya School Finder team about school data corrections, feedback or partnership enquiries."
		},
		{
			property: "og:title",
			content: "Contact Kenya School Finder"
		},
		{
			property: "og:description",
			content: "Send feedback, corrections or questions to our team."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./favorites-BWfZNGpO.mjs");
var Route$11 = createFileRoute("/favorites")({
	head: () => ({ meta: [
		{ title: "Saved schools — Kenya School Finder" },
		{
			name: "description",
			content: "Your shortlisted Kenyan secondary schools, saved on this device for quick access."
		},
		{
			property: "og:title",
			content: "Saved schools — Kenya School Finder"
		},
		{
			property: "og:description",
			content: "Your shortlist of Kenyan secondary schools."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$9, "component")
});
var $$splitComponentImporter$8 = () => import("./forgot-password-BblSB2xo.mjs");
var Route$10 = createFileRoute("/forgot-password")({
	head: () => ({ meta: [
		{ title: "Reset your password — Kenya School Finder" },
		{
			name: "description",
			content: "Request a password reset link for your Kenya School Finder account."
		},
		{
			property: "og:title",
			content: "Reset your password — Kenya School Finder"
		},
		{
			property: "og:description",
			content: "Request a password reset link."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
var $$splitComponentImporter$7 = () => import("./journey-1HmUlllV.mjs");
var Route$9 = createFileRoute("/journey")({
	head: () => ({ meta: [
		{ title: "School Journey quests & progress — Kenya School Finder" },
		{
			name: "description",
			content: "Track your senior school selection progress with quests, XP and levels — from choosing a pathway to completing your final list of 8 schools."
		},
		{
			property: "og:title",
			content: "School Journey — Kenya School Finder"
		},
		{
			property: "og:description",
			content: "Quests, XP and levels that track your real school-selection progress."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
var $$splitComponentImporter$6 = () => import("./login-oflGGG2P.mjs");
var Route$8 = createFileRoute("/login")({
	head: () => ({ meta: [
		{ title: "Log in — Kenya School Finder" },
		{
			name: "description",
			content: "Log in to your Kenya School Finder account to access your saved school planning."
		},
		{
			property: "og:title",
			content: "Log in — Kenya School Finder"
		},
		{
			property: "og:description",
			content: "Access your Kenya School Finder account."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
var $$splitComponentImporter$5 = () => import("./my-schools-DLzzWX8y.mjs");
var Route$7 = createFileRoute("/my-schools")({
	head: () => ({ meta: [
		{ title: "My selected schools & PDF report — Kenya School Finder" },
		{
			name: "description",
			content: "Review the schools you've selected, reorder your list and download a PDF report of your Kenyan senior school choices."
		},
		{
			property: "og:title",
			content: "My selected schools — Kenya School Finder"
		},
		{
			property: "og:description",
			content: "Review your selected schools and download a PDF report of your choices."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
var $$splitComponentImporter$4 = () => import("./reset-password-DsrNjHX8.mjs");
var Route$6 = createFileRoute("/reset-password")({
	head: () => ({ meta: [
		{ title: "Choose a new password — Kenya School Finder" },
		{
			name: "description",
			content: "Set a new password for your Kenya School Finder account."
		},
		{
			property: "og:title",
			content: "Choose a new password — Kenya School Finder"
		},
		{
			property: "og:description",
			content: "Set a new password for your account."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
var $$splitComponentImporter$3 = () => import("./search-VT1qHc_o.mjs");
var Route$5 = createFileRoute("/search")({
	head: () => ({ meta: [
		{ title: "Search schools by name, county, gender & cluster — Kenya School Finder" },
		{
			name: "description",
			content: "Search Kenyan secondary schools directly by school name and filter by county, gender and cluster (C1–C4)."
		},
		{
			property: "og:title",
			content: "Search schools — Kenya School Finder"
		},
		{
			property: "og:description",
			content: "Find Kenyan secondary schools by name, county, gender and cluster."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./signup-CjWSJxK_.mjs");
var Route$4 = createFileRoute("/signup")({
	head: () => ({ meta: [
		{ title: "Create an account — Kenya School Finder" },
		{
			name: "description",
			content: "Create a free Kenya School Finder account to save your senior school planning."
		},
		{
			property: "og:title",
			content: "Create an account — Kenya School Finder"
		},
		{
			property: "og:description",
			content: "Create a free Kenya School Finder account."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./account-Ctoc8oFE.mjs");
var Route$3 = createFileRoute("/_authenticated/account")({
	head: () => ({ meta: [
		{ title: "Your account — Kenya School Finder" },
		{
			name: "description",
			content: "View your Kenya School Finder account details and plan status."
		},
		{
			property: "og:title",
			content: "Your account — Kenya School Finder"
		},
		{
			property: "og:description",
			content: "Your Kenya School Finder account details."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var $$splitComponentImporter = () => import("./careers.index-B6_EBepS.mjs");
var Route$2 = createFileRoute("/careers/")({
	head: () => ({ meta: [
		{ title: "Career Explorer — Kenya School Finder" },
		{
			name: "description",
			content: "Explore careers linked to Kenya's senior school pathways. Search by name, filter by category or pathway, and get guidance-only career suggestions from your chosen subject combination."
		},
		{
			property: "og:title",
			content: "Career Explorer — Kenya School Finder"
		},
		{
			property: "og:description",
			content: "Search Kenyan careers by name, category and senior school pathway, and see which ones fit your subject combination."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
var ALLOWED_METHODS = [
	"GET",
	"POST",
	"DELETE"
];
var FORWARDED_HEADERS = [
	"accept",
	"content-type",
	"x-session-token"
];
async function proxy$1({ request, params }) {
	const method = request.method.toUpperCase();
	if (!ALLOWED_METHODS.includes(method)) return new Response(JSON.stringify({ detail: "Method not allowed" }), {
		status: 405,
		headers: {
			Allow: ALLOWED_METHODS.join(", "),
			"Content-Type": "application/json"
		}
	});
	const base = process.env["AI_AGENT_BASE_URL"]?.trim();
	if (!base) return new Response(JSON.stringify({ detail: "AI service is not configured on the server." }), {
		status: 503,
		headers: {
			"Content-Type": "application/json",
			"Cache-Control": "no-store"
		}
	});
	const path = params._splat ?? "";
	if (path.startsWith("/") || path.includes("\\") || path.split("/").some((part) => part === "." || part === "..")) return new Response(JSON.stringify({ detail: "Invalid AI service path." }), {
		status: 400,
		headers: {
			"Content-Type": "application/json",
			"Cache-Control": "no-store"
		}
	});
	const incomingUrl = new URL(request.url);
	let baseUrl;
	let target;
	try {
		baseUrl = new URL(`${base.replace(/\/+$/, "")}/`);
		if (baseUrl.protocol !== "https:" && baseUrl.protocol !== "http:") throw new Error("Unsupported AI_AGENT_BASE_URL protocol.");
		target = new URL(path, baseUrl);
		if (target.origin !== baseUrl.origin) return new Response(JSON.stringify({ detail: "Invalid AI service path." }), {
			status: 400,
			headers: {
				"Content-Type": "application/json",
				"Cache-Control": "no-store"
			}
		});
		target.search = incomingUrl.search;
	} catch {
		return new Response(JSON.stringify({ detail: "AI service configuration is invalid." }), {
			status: 500,
			headers: {
				"Content-Type": "application/json",
				"Cache-Control": "no-store"
			}
		});
	}
	const headers = new Headers();
	for (const name of FORWARDED_HEADERS) {
		const value = request.headers.get(name);
		if (value) headers.set(name, value);
	}
	try {
		const init = {
			method,
			headers,
			signal: request.signal
		};
		if (method === "POST") init.body = await request.arrayBuffer();
		const upstream = await fetch(target, init);
		if (upstream.status >= 500) {
			const retryAfter = upstream.headers.get("retry-after");
			return new Response(JSON.stringify({ detail: "AI service is temporarily unavailable." }), {
				status: upstream.status,
				headers: {
					"Content-Type": "application/json",
					"Cache-Control": "no-store",
					...retryAfter ? { "Retry-After": retryAfter } : {}
				}
			});
		}
		const responseHeaders = new Headers({ "Cache-Control": "no-store" });
		for (const name of [
			"content-type",
			"retry-after",
			"x-request-id"
		]) {
			const value = upstream.headers.get(name);
			if (value) responseHeaders.set(name, value);
		}
		return new Response(upstream.body, {
			status: upstream.status,
			statusText: upstream.statusText,
			headers: responseHeaders
		});
	} catch (error) {
		console.error("[AI proxy] Request to the upstream AI service failed.", error);
		return new Response(JSON.stringify({ detail: "AI service is unavailable." }), {
			status: 502,
			headers: {
				"Content-Type": "application/json",
				"Cache-Control": "no-store"
			}
		});
	}
}
var Route$1 = createFileRoute("/api/ai/$")({ server: { handlers: {
	GET: proxy$1,
	POST: proxy$1,
	DELETE: proxy$1
} } });
/**
* Read-only proxy to the Kenya School Finder FastAPI backend.
* The upstream API does not send CORS headers, so browser requests are routed
* through here (same-origin) instead of calling it directly.
*/
var UPSTREAM = process.env["KSF_API_BASE_URL"] ?? "https://kenya-school-finder-api1.onrender.com";
async function proxy({ request, params }) {
	const target = `${UPSTREAM}/${params._splat ?? ""}${new URL(request.url).search}`;
	try {
		const upstream = await fetch(target, {
			method: "GET",
			headers: { Accept: "application/json" }
		});
		const body = await upstream.text();
		return new Response(body, {
			status: upstream.status,
			headers: {
				"content-type": upstream.headers.get("content-type") ?? "application/json",
				"cache-control": "public, max-age=60"
			}
		});
	} catch {
		return new Response(JSON.stringify({ detail: "Upstream schools service is unavailable" }), {
			status: 502,
			headers: { "content-type": "application/json" }
		});
	}
}
var Route = createFileRoute("/api/public/ksf/$")({ server: { handlers: { GET: proxy } } });
var IndexRoute = Route$16.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$17
});
var AuthenticatedRouteRoute = Route$15.update({
	id: "/_authenticated",
	getParentRoute: () => Route$17
});
var AboutRoute = Route$14.update({
	id: "/about",
	path: "/about",
	getParentRoute: () => Route$17
});
var AssistantRoute = Route$18.update({
	id: "/assistant",
	path: "/assistant",
	getParentRoute: () => Route$17
});
var CompareRoute = Route$13.update({
	id: "/compare",
	path: "/compare",
	getParentRoute: () => Route$17
});
var ContactRoute = Route$12.update({
	id: "/contact",
	path: "/contact",
	getParentRoute: () => Route$17
});
var FavoritesRoute = Route$11.update({
	id: "/favorites",
	path: "/favorites",
	getParentRoute: () => Route$17
});
var ForgotPasswordRoute = Route$10.update({
	id: "/forgot-password",
	path: "/forgot-password",
	getParentRoute: () => Route$17
});
var JourneyRoute = Route$9.update({
	id: "/journey",
	path: "/journey",
	getParentRoute: () => Route$17
});
var LoginRoute = Route$8.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$17
});
var MySchoolsRoute = Route$7.update({
	id: "/my-schools",
	path: "/my-schools",
	getParentRoute: () => Route$17
});
var ResetPasswordRoute = Route$6.update({
	id: "/reset-password",
	path: "/reset-password",
	getParentRoute: () => Route$17
});
var SearchRoute = Route$5.update({
	id: "/search",
	path: "/search",
	getParentRoute: () => Route$17
});
var SignupRoute = Route$4.update({
	id: "/signup",
	path: "/signup",
	getParentRoute: () => Route$17
});
var AuthenticatedAccountRoute = Route$3.update({
	id: "/account",
	path: "/account",
	getParentRoute: () => AuthenticatedRouteRoute
});
var CareersIndexRoute = Route$2.update({
	id: "/careers/",
	path: "/careers/",
	getParentRoute: () => Route$17
});
var CareersCareerIdRoute = Route$19.update({
	id: "/careers/$careerId",
	path: "/careers/$careerId",
	getParentRoute: () => Route$17
});
var SchoolsSchoolIdRoute = Route$20.update({
	id: "/schools/$schoolId",
	path: "/schools/$schoolId",
	getParentRoute: () => Route$17
});
var ApiAiSplatRoute = Route$1.update({
	id: "/api/ai/$",
	path: "/api/ai/$",
	getParentRoute: () => Route$17
});
var ApiPublicKsfSplatRoute = Route.update({
	id: "/api/public/ksf/$",
	path: "/api/public/ksf/$",
	getParentRoute: () => Route$17
});
var AuthenticatedRouteRouteChildren = { AuthenticatedAccountRoute };
var rootRouteChildren = {
	IndexRoute,
	AuthenticatedRouteRoute: AuthenticatedRouteRoute._addFileChildren(AuthenticatedRouteRouteChildren),
	AboutRoute,
	AssistantRoute,
	CompareRoute,
	ContactRoute,
	FavoritesRoute,
	ForgotPasswordRoute,
	JourneyRoute,
	LoginRoute,
	MySchoolsRoute,
	ResetPasswordRoute,
	SearchRoute,
	SignupRoute,
	CareersCareerIdRoute,
	SchoolsSchoolIdRoute,
	CareersIndexRoute,
	ApiAiSplatRoute,
	ApiPublicKsfSplatRoute
};
var routeTree = Route$17._addFileChildren(rootRouteChildren)._addFileTypes();
var getRouter = () => {
	return createRouter({
		routeTree,
		context: { queryClient: new QueryClient() },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
//#endregion
export { getRouter };
