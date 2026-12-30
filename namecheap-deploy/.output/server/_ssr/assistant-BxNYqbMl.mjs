import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as cn, t as Button } from "./button-BpE9Czok.mjs";
import { x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { Y as Bot, f as Send, g as RotateCcw, l as Sparkles } from "../_libs/lucide-react.mjs";
import { t as Route } from "./assistant-DScTgW3B.mjs";
import { t as Textarea } from "./textarea-Cp94w9lz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assistant-BxNYqbMl.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var INLINE_MARKDOWN = /\*\*([^*]+)\*\*|__([^_]+)__|`([^`]+)`|\*([^*]+)\*|_([^_]+)_|\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g;
function renderInline(text) {
	const content = [];
	let lastIndex = 0;
	for (const match of text.matchAll(INLINE_MARKDOWN)) {
		const index = match.index ?? 0;
		if (index > lastIndex) content.push(text.slice(lastIndex, index));
		if (match[1] || match[2]) content.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: match[1] ?? match[2] }, `strong-${index}`));
		else if (match[3]) content.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
			className: "rounded bg-muted px-1.5 py-0.5 font-mono text-[0.9em]",
			children: match[3]
		}, `inline-code-${index}`));
		else if (match[4] || match[5]) content.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: match[4] ?? match[5] }, `em-${index}`));
		else if (match[6] && match[7]) {
			const href = match[7];
			const safeHref = href.startsWith("https://") || href.startsWith("/") && !href.startsWith("//");
			content.push(safeHref ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href,
				className: "break-all text-primary underline underline-offset-2",
				...href.startsWith("https://") ? {
					target: "_blank",
					rel: "noreferrer noopener"
				} : {},
				children: match[6]
			}, `link-${index}`) : match[6]);
		}
		lastIndex = index + match[0].length;
	}
	if (lastIndex < text.length) content.push(text.slice(lastIndex));
	return content;
}
function splitTableRow(line) {
	return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
}
function lineAt(lines, index) {
	return lines[index] ?? "";
}
function isTableSeparator(line) {
	const cells = splitTableRow(line);
	return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}
function isBlockStart(lines, index) {
	const line = lines[index] ?? "";
	return /^\s*```/.test(line) || /^#{1,6}\s+/.test(line) || /^\s*[-*+]\s+/.test(line) || /^\s*\d+[.)]\s+/.test(line) || /^\s*>\s?/.test(line) || line.includes("|") && index + 1 < lines.length && isTableSeparator(lineAt(lines, index + 1));
}
function MarkdownMessage({ content }) {
	const lines = content.replace(/\r\n?/g, "\n").split("\n");
	const blocks = [];
	let index = 0;
	while (index < lines.length) {
		const line = lineAt(lines, index);
		if (!line.trim()) {
			index += 1;
			continue;
		}
		if (/^\s*```/.test(line)) {
			const language = line.trim().slice(3).trim();
			index += 1;
			const codeLines = [];
			while (index < lines.length && !/^\s*```/.test(lineAt(lines, index))) {
				codeLines.push(lineAt(lines, index));
				index += 1;
			}
			if (index < lines.length) index += 1;
			blocks.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
				className: "max-w-full overflow-x-auto rounded-xl bg-muted p-3 text-xs leading-6 sm:p-4 sm:text-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
					className: language ? `language-${language}` : void 0,
					children: codeLines.join("\n")
				})
			}, `code-${blocks.length}`));
			continue;
		}
		const heading = line.match(/^(#{1,6})\s+(.+)$/);
		if (heading) {
			const level = heading[1]?.length ?? 1;
			const text = (heading[2] ?? "").replace(/\s+#+\s*$/, "");
			const Heading = level <= 2 ? "h3" : "h4";
			blocks.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading, {
				className: "font-display text-base font-bold leading-snug text-foreground sm:text-lg",
				children: renderInline(text)
			}, `heading-${blocks.length}`));
			index += 1;
			continue;
		}
		if (line.includes("|") && index + 1 < lines.length && isTableSeparator(lineAt(lines, index + 1))) {
			const headers = splitTableRow(line);
			index += 2;
			const rows = [];
			while (index < lines.length && lineAt(lines, index).includes("|") && lineAt(lines, index).trim()) {
				rows.push(splitTableRow(lineAt(lines, index)));
				index += 1;
			}
			blocks.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "max-w-full overflow-x-auto rounded-xl border border-border",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-max border-collapse text-left text-xs sm:text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "bg-muted/70",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: headers.map((cell, cellIndex) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							className: "border-b border-border px-3 py-2.5 font-semibold sm:px-4",
							children: renderInline(cell)
						}, cellIndex)) })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((row, rowIndex) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
						className: "align-top even:bg-muted/30",
						children: headers.map((_, cellIndex) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "border-t border-border px-3 py-2.5 sm:px-4",
							children: renderInline(row[cellIndex] ?? "")
						}, cellIndex))
					}, rowIndex)) })]
				})
			}, `table-${blocks.length}`));
			continue;
		}
		const unordered = line.match(/^\s*[-*+]\s+(.+)$/);
		const ordered = line.match(/^\s*\d+[.)]\s+(.+)$/);
		if (unordered || ordered) {
			const isOrdered = Boolean(ordered);
			const items = [];
			while (index < lines.length) {
				const item = lineAt(lines, index).match(isOrdered ? /^\s*\d+[.)]\s+(.+)$/ : /^\s*[-*+]\s+(.+)$/);
				if (!item) break;
				items.push(item[1] ?? "");
				index += 1;
			}
			const List = isOrdered ? "ol" : "ul";
			blocks.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, {
				className: isOrdered ? "list-decimal space-y-1 pl-6 marker:text-muted-foreground" : "list-disc space-y-1 pl-6 marker:text-muted-foreground",
				children: items.map((item, itemIndex) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "pl-1",
					children: renderInline(item)
				}, itemIndex))
			}, `list-${blocks.length}`));
			continue;
		}
		if (/^\s*>\s?/.test(line)) {
			const quoteLines = [];
			while (index < lines.length && /^\s*>\s?/.test(lineAt(lines, index))) {
				quoteLines.push(lineAt(lines, index).replace(/^\s*>\s?/, ""));
				index += 1;
			}
			blocks.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("blockquote", {
				className: "border-l-2 border-primary/40 pl-3 text-muted-foreground",
				children: quoteLines.map((quoteLine) => renderInline(quoteLine))
			}, `quote-${blocks.length}`));
			continue;
		}
		const paragraphLines = [line.trim()];
		index += 1;
		while (index < lines.length && lineAt(lines, index).trim() && !isBlockStart(lines, index)) {
			paragraphLines.push(lineAt(lines, index).trim());
			index += 1;
		}
		blocks.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: renderInline(paragraphLines.join(" ")) }, `paragraph-${blocks.length}`));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-w-0 space-y-3 break-words text-sm leading-7 [overflow-wrap:anywhere]",
		children: blocks
	});
}
var SUGGESTIONS = [
	"How do I choose a senior school pathway?",
	"Find girls boarding schools in Nairobi",
	"What subject combinations are available in STEM?"
];
var AI_API_BASE = "/api/ai";
var AI_UNAVAILABLE_MESSAGE = "The AI Guide is temporarily unavailable. Please try again shortly.";
async function requestAssistantReply(message, session) {
	const headers = { "Content-Type": "application/json" };
	if (session) headers["X-Session-Token"] = session.token;
	const body = { message };
	if (session) body.session_id = session.id;
	let response;
	try {
		response = await fetch(`${AI_API_BASE}/chat`, {
			method: "POST",
			headers,
			body: JSON.stringify(body),
			signal: AbortSignal.timeout(18e4)
		});
	} catch (requestError) {
		console.error("[AI Guide] Chat request could not reach the same-origin API route.", { cause: requestError instanceof Error ? requestError.name : "unknown" });
		throw new Error(AI_UNAVAILABLE_MESSAGE);
	}
	const payload = await response.json().catch(() => null);
	if (!response.ok) {
		console.error("[AI Guide] Chat request returned an error response.", { status: response.status });
		throw new Error(AI_UNAVAILABLE_MESSAGE);
	}
	if (!payload?.session_id || typeof payload.response !== "string") {
		console.error("[AI Guide] Chat response did not match the expected response shape.");
		throw new Error(AI_UNAVAILABLE_MESSAGE);
	}
	const token = session?.token ?? payload.session_token;
	if (typeof token !== "string" || !token) {
		console.error("[AI Guide] Chat response did not include a session token.");
		throw new Error("The AI Guide couldn't start this chat. Please try again.");
	}
	return {
		text: payload.response,
		session: {
			id: payload.session_id,
			token
		}
	};
}
async function deleteAssistantSession(session) {
	if (!session) return;
	try {
		const response = await fetch(`${AI_API_BASE}/conversations/${encodeURIComponent(session.id)}`, {
			method: "DELETE",
			headers: { "X-Session-Token": session.token }
		});
		if (!response.ok) console.error("[AI Guide] Session delete request returned an error response.", { status: response.status });
	} catch (requestError) {
		console.error("[AI Guide] Could not clear the chat session through the same-origin API route.", { cause: requestError instanceof Error ? requestError.name : "unknown" });
	}
}
function AssistantPage() {
	const { q: initialPrompt } = Route.useSearch();
	const navigate = useNavigate({ from: Route.fullPath });
	const [messages, setMessages] = (0, import_react.useState)([]);
	const [draft, setDraft] = (0, import_react.useState)("");
	const [session, setSession] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const transcriptRef = (0, import_react.useRef)(null);
	const inputRef = (0, import_react.useRef)(null);
	const autoSentPromptRef = (0, import_react.useRef)(null);
	const sendMessageRef = (0, import_react.useRef)(async () => {});
	(0, import_react.useEffect)(() => {
		transcriptRef.current?.scrollTo({
			top: transcriptRef.current.scrollHeight,
			behavior: "smooth"
		});
	}, [messages, busy]);
	async function sendMessage(value = draft, appendUserMessage = true) {
		const message = value.trim();
		if (!message || busy) return;
		if (appendUserMessage) setMessages((current) => [...current, {
			role: "user",
			text: message
		}]);
		setDraft("");
		setError("");
		setBusy(true);
		try {
			const result = await requestAssistantReply(message, session);
			setSession(result.session);
			setMessages((current) => [...current, {
				role: "assistant",
				text: result.text
			}]);
		} catch (requestError) {
			console.error("[AI Guide] Chat could not be completed.", { cause: requestError instanceof Error ? requestError.name : "unknown" });
			setError(AI_UNAVAILABLE_MESSAGE);
		} finally {
			setBusy(false);
			inputRef.current?.focus();
		}
	}
	sendMessageRef.current = sendMessage;
	(0, import_react.useEffect)(() => {
		if (!initialPrompt || autoSentPromptRef.current === initialPrompt) return;
		autoSentPromptRef.current = initialPrompt;
		navigate({
			search: {},
			replace: true
		});
		sendMessageRef.current(initialPrompt);
	}, [initialPrompt, navigate]);
	function startNewChat() {
		deleteAssistantSession(session);
		setMessages([]);
		setDraft("");
		setSession(null);
		setError("");
		inputRef.current?.focus();
	}
	function handleKeyDown(event) {
		if (event.key === "Enter" && !event.shiftKey) {
			event.preventDefault();
			sendMessage();
		}
	}
	function handleSubmit(event) {
		event.preventDefault();
		sendMessage();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-primary",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
						className: "size-3.5",
						"aria-hidden": "true"
					}), "Kenya School Finder"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl",
					children: "Ask the school guide"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mx-auto mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base",
					children: "Explore senior school pathways, subject combinations and schools using the information in the school finder database."
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "surface-card mx-auto mt-8 flex min-h-[34rem] max-w-4xl flex-col overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex items-center justify-between gap-4 border-b border-border px-4 py-4 sm:px-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid size-10 place-items-center rounded-xl bg-primary-soft text-primary",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bot, {
								className: "size-5",
								"aria-hidden": "true"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-sm font-bold",
							children: "AI school guide"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Ask about schools, pathways or combinations"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: "outline",
						className: "h-9 rounded-xl px-3 text-xs sm:px-4 sm:text-sm",
						onClick: startNewChat,
						disabled: busy || messages.length === 0,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
							className: "size-3.5",
							"aria-hidden": "true"
						}), "New chat"]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					ref: transcriptRef,
					className: "min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8",
					children: messages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex min-h-[23rem] flex-col items-center justify-center text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bot, {
									className: "size-6",
									"aria-hidden": "true"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mt-4 font-display text-lg font-bold",
								children: "What would you like to find out?"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted-foreground",
								children: "Choose a question or write your own."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-6 grid w-full max-w-2xl gap-2 sm:grid-cols-2",
								children: SUGGESTIONS.map((suggestion) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: busy,
									onClick: () => void sendMessage(suggestion),
									className: "rounded-xl border border-border bg-card px-4 py-3 text-left text-sm text-foreground transition-colors hover:border-primary/40 hover:bg-primary-soft disabled:opacity-50",
									children: suggestion
								}, suggestion))
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-5",
						"aria-live": "polite",
						children: [messages.map((message, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: cn("rounded-2xl px-4 py-3 sm:px-5 sm:py-4", message.role === "user" ? "max-w-[90%] self-end rounded-br-md bg-primary-soft text-foreground sm:max-w-[80%]" : "w-full max-w-full self-start rounded-bl-md border border-border bg-card text-card-foreground"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-1 text-[11px] font-bold text-muted-foreground",
								children: message.role === "user" ? "You" : "School guide"
							}), message.role === "assistant" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownMessage, { content: message.text }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "whitespace-pre-wrap break-words text-sm leading-relaxed",
								children: message.text
							})]
						}, `${message.role}-${index}`)), busy && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "max-w-[80%] self-start rounded-2xl rounded-bl-md border border-border bg-card px-4 py-3",
							role: "status",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] font-bold text-muted-foreground",
								children: "School guide"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted-foreground",
								children: "Checking the available information..."
							})]
						})]
					})
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "alert",
					className: "mx-4 mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive sm:mx-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: error }), messages.some((message) => message.role === "user") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						className: "h-9 border-destructive/20 text-destructive hover:bg-destructive/10",
						disabled: busy,
						onClick: () => {
							const previousQuestion = [...messages].reverse().find((message) => message.role === "user");
							if (previousQuestion) sendMessage(previousQuestion.text, false);
						},
						children: "Try again"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSubmit,
					className: "border-t border-border p-3 sm:p-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-end gap-2 rounded-2xl border border-input bg-background p-2 focus-within:ring-2 focus-within:ring-ring/30",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "assistant-message",
								className: "sr-only",
								children: "Your question"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								id: "assistant-message",
								ref: inputRef,
								value: draft,
								onChange: (event) => setDraft(event.target.value),
								onKeyDown: handleKeyDown,
								placeholder: "Ask about schools, pathways or subject combinations...",
								maxLength: 4e3,
								rows: 2,
								disabled: busy,
								className: "max-h-36 min-h-11 resize-y border-0 bg-transparent shadow-none focus-visible:ring-0"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "submit",
								disabled: busy || !draft.trim(),
								className: "h-10 shrink-0 rounded-xl px-3 sm:px-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, {
									className: "size-4",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "sr-only sm:not-sr-only",
									children: busy ? "Sending" : "Send"
								})]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-center text-[11px] text-muted-foreground",
						children: "Enter to send. Shift + Enter for a new line. Your chat token stays in this page session."
					})]
				})
			]
		})]
	});
}
//#endregion
export { AssistantPage as component };
