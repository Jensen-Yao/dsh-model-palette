window.__ModuleLoader__.load({
	id: "dsh-model-palette",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_dom = require("react-dom");
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/client/config-api.ts
		const CONFIG_API_BASE = "/model-palette/api/config";
		/** Reveal one stored credential through the plugin's direct-loopback-only route. */
		async function revealCredential(ref) {
			const response = await fetch(`${CONFIG_API_BASE}/credentials/reveal`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ ref })
			});
			let payload;
			try {
				payload = await response.json();
			} catch {
				throw new Error(`Configuration API returned HTTP ${response.status}`);
			}
			if (!response.ok || !payload.ok) throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`);
			return payload.value.value;
		}
		/** Test both OpenAI request protocols against one model through the plugin backend. */
		async function probeProviderProtocols(input) {
			const response = await fetch(`${CONFIG_API_BASE}/protocols/probe`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(input)
			});
			let payload;
			try {
				payload = await response.json();
			} catch {
				throw new Error(`Configuration API returned HTTP ${response.status}`);
			}
			if (!response.ok || !payload.ok) throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`);
			return payload.value.results;
		}
		/** Classify every configured model by real Responses and Chat Completions requests. */
		async function probeProviderModelProtocols(input) {
			const response = await fetch(`${CONFIG_API_BASE}/protocols/probe`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(input)
			});
			let payload;
			try {
				payload = await response.json();
			} catch {
				throw new Error(`Configuration API returned HTTP ${response.status}`);
			}
			if (!response.ok || !payload.ok) throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`);
			return payload.value.results;
		}
		/** Resolve configured model capacities and input modalities from the running DSH adapter. */
		async function resolveProviderModels(input, signal) {
			const response = await fetch(`${CONFIG_API_BASE}/models/resolve`, {
				signal,
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(input)
			});
			let payload;
			try {
				payload = await response.json();
			} catch {
				throw new Error(`Configuration API returned HTTP ${response.status}`);
			}
			if (!response.ok || !payload.ok) throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`);
			return payload.value.models;
		}
		/** Validate one provider credential without returning the credential to the browser. */
		async function validateProviderApiKey(input) {
			const response = await fetch(`${CONFIG_API_BASE}/credentials/validate`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(input)
			});
			let payload;
			try {
				payload = await response.json();
			} catch {
				throw new Error(`Configuration API returned HTTP ${response.status}`);
			}
			if (!response.ok || !payload.ok) throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`);
			return payload.value;
		}
		/** Validate all configured runtime credentials without returning any credential to the browser. */
		async function validateProviderApiKeys(input) {
			const response = await fetch(`${CONFIG_API_BASE}/credentials/validate-batch`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(input)
			});
			let payload;
			try {
				payload = await response.json();
			} catch {
				throw new Error(`Configuration API returned HTTP ${response.status}`);
			}
			if (!response.ok || !payload.ok) throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`);
			return payload.value.results;
		}
		/** Read the live public OpenRouter catalog and return its DSH-compatible :free variants. */
		async function fetchOpenRouterFreeModels() {
			const response = await fetch(`${CONFIG_API_BASE}/models/openrouter/free`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: "{}"
			});
			let payload;
			try {
				payload = await response.json();
			} catch {
				throw new Error(`Configuration API returned HTTP ${response.status}`);
			}
			if (!response.ok || !payload.ok) throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`);
			return payload.value;
		}
		/** Synchronize one provider's model list to the live OpenRouter :free catalog right now. */
		async function syncProviderFreeModels(provider, options = {}) {
			const response = await fetch("/model-palette/api/free-sync", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					provider,
					manual: options.manual === true
				})
			});
			let payload;
			try {
				payload = await response.json();
			} catch {
				throw new Error(`Configuration API returned HTTP ${response.status}`);
			}
			if (!response.ok || !payload.ok) throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`);
			return payload.value;
		}
		/** Read the live keyless free-lane runtime (models + availability verdicts). */
		async function fetchFreeModelSnapshot(signal) {
			const response = await fetch("/model-palette/api/free-models/snapshot", { signal });
			let payload;
			try {
				payload = await response.json();
			} catch {
				throw new Error(`Configuration API returned HTTP ${response.status}`);
			}
			if (!response.ok || !payload.ok) throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`);
			return payload.value;
		}
		/** Delete confirmed-absent or confirmed-unsupported keyless models after the user agrees. */
		async function pruneFreeModelCatalog(ids) {
			const response = await fetch("/model-palette/api/free-models/prune", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ ids: [...ids] })
			});
			let payload;
			try {
				payload = await response.json();
			} catch {
				throw new Error(`Configuration API returned HTTP ${response.status}`);
			}
			if (!response.ok || !payload.ok) throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`);
			return payload.value;
		}
		/** Re-read the keyless free-model catalogs (Kilo + OpenCode) behind the dsh-free-models provider. */
		async function refreshFreeModelCatalog(options = {}) {
			const response = await fetch("/model-palette/api/free-models/refresh", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					force: options.force === true,
					probe: options.probe === true
				})
			});
			let payload;
			try {
				payload = await response.json();
			} catch {
				throw new Error(`Configuration API returned HTTP ${response.status}`);
			}
			if (!response.ok || !payload.ok) throw new Error(payload.ok ? `Configuration API returned HTTP ${response.status}` : payload.error?.message ?? `Configuration API returned HTTP ${response.status}`);
			return payload.value;
		}
		//#endregion
		//#region src/client/ProviderIcon.tsx
		/** Inline monochrome brand glyphs; every path inherits currentColor. */
		const GLYPHS = {
			openai: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 3.2 15 5v3.2l2.8 1.6v3.6L15 15v3.2l-3 1.8-3-1.8V15l-2.8-1.6V9.8L9 8.2V5l3-1.8Zm0 2.2-1 .6v2.6l-2.8 1.6v2.4L11 14.2v2.6l1 .6 1-.6v-2.6l2.8-1.6v-2.4L13 8.6V6l-1-.6Z" }),
			anthropic: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
				d: "M13.8 5h2.9L21 19h-3l-1-3.4h-4.6L11.3 19H8.4L13.8 5Zm.4 4.6-1.4 4.6h3.4l-1.5-4.6h-.5ZM5 15.2 9.4 5h2.4L7.4 15.2H5Z",
				transform: "translate(-1.2 0)"
			}),
			google: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
				d: "M12 10.2v3.4h4.9c-.2 1.3-1.5 3.8-4.9 3.8-3 0-5.4-2.5-5.4-5.4S9 6.6 12 6.6c1.7 0 2.8.7 3.5 1.3l2.4-2.3C16.4 4.2 14.4 3.4 12 3.4 6.9 3.4 2.8 7.5 2.8 12.4S6.9 21.6 12 21.6c5.3 0 8.8-3.7 8.8-9 0-.6-.1-1-.1-1.5H12Z",
				transform: "scale(.92) translate(1 .4)"
			}),
			deepseek: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M20.2 6.6c-.5-.3-1.2-.2-1.6.1-.3-.9-1-1.7-2-2.1-.5-.2-1 .1-1.1.5l-.3 1.3c-2.7.5-4.9 2-6.3 4.3-.9 1.5-2.4 2.3-4 2.1-.5-.1-.9.2-1 .6-.1.3 0 .7.3 1 1.7 1.4 4 1.9 6.3 1.2 3-1 5.2-3.4 6-6.4.6.2 1.3.1 1.9-.3.8-.5 1.4-1.3 1.8-2.3ZM9.4 16.4c-1 .3-2 .4-3 .1.5.6 1.3 1 2.2 1.1 1.9.2 3.8-.5 5.4-1.9-.7.4-1.5.7-2.3.8-.8.1-1.6 0-2.3-.1Z" }),
			openrouter: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 4h2.4v6.2L18 4.6v6.3l2-.9V14l-2-.9v6.3L6.4 13.8V20H4V4Zm2.4 8.7 9.2 4.6V6.7L6.4 11.3Z" }),
			moonshot: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 7.4-5H14a4 4 0 0 1-6.9-4A4 4 0 0 1 14 9h5.4A8 8 0 0 0 12 4Zm4.9 7h2.8a8.2 8.2 0 0 0 0 0Z" }),
			kimi: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M5 4h2.6v7.1L14 4h3.3l-6 6.9 6.2 9.1h-3.3l-4.9-7.3-2.7 3.1V20H5V4Zm13.8.6a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8Z" }),
			minimax: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 10h2v4H4v-4Zm3.5-3h2v10h-2V7ZM11 4.5h2v15h-2v-15Zm3.5 2.5h2v10h-2V7ZM18 10h2v4h-2v-4Z" }),
			zai: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M5 5h14v2.4l-8.6 8.2H19V18H5v-2.4l8.6-8.2H5V5Zm7.6-1.6 1.5 2-1.5 2-1.5-2 1.5-2Z" }),
			qwen: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 4a8 8 0 0 1 8 8c0 2.5-1.2 4.8-3 6.2l1.6 2.4-1.9 1.2-1.8-2.7c-.9.3-1.9.5-2.9.5a8 8 0 0 1 0-16Zm0 2.6a5.4 5.4 0 1 0 0 10.8c.5 0 1-.1 1.4-.2l-1.2-1.8 1.9-1.2 1.3 1.9A5.4 5.4 0 0 0 12 6.6Z" }),
			xai: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 4h3.4l4.6 6.6L16.6 4H20l-6.3 8.8L20 20h-3.4L12 13.4 7.4 20H4l6.3-7.2L4 4Z" }),
			xiaomi: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 7h9.5c3.6 0 6.5 2.2 6.5 5s-2.9 5-6.5 5H4v-2.6h9.3c2.1 0 3.7-1 3.7-2.4s-1.6-2.4-3.7-2.4H6.6V17H4V7Zm2.6 2.6v4.8h2.3V9.6H6.6Z" }),
			together: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 4.5a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8ZM6.4 13a2.4 2.4 0 1 1 4.8 0 2.4 2.4 0 0 1-4.8 0Zm6.4 0a2.4 2.4 0 1 1 4.8 0 2.4 2.4 0 0 1-4.8 0ZM12 15.8a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8Z" }),
			fireworks: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 3l1.7 4.9L18.6 6l-3.4 3.8 4 2.9-4.9.5.9 4.9-3.2-3.8-3.2 3.8.9-4.9-4.9-.5 4-2.9L5.4 6l4.9 1.9L12 3Z" }),
			groq: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 7h13.5A2.5 2.5 0 0 1 20 9.5V13a4 4 0 0 1-4 4H9.5v-2.6H16a1.4 1.4 0 0 0 1.4-1.4v-.4H12v-2.4h5.4V9.6H4V7Zm5.5 2.6v2.4H4V9.6h5.5Z" }),
			mistral: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
				d: "M4 6h3v3H4V6Zm4.3 0h3v3h-3V6ZM12.7 6h3v3h-3V6ZM17 6h3v3h-3V6ZM4 9.7h3v3.6H4V9.7Zm12.9 0h3v3.6h-3V9.7ZM4 13.3h3v3.6H4v-3.6Zm4.3 0h3v3.6h-3v-3.6Zm4.4 0h3v3.6h-3v-3.6Zm4.3 0h3v3.6h-3v-3.6ZM8.3 17h3v1.6h-3V17Zm4.4 0h3v1.6h-3V17Z",
				transform: "scale(.9) translate(1.2 1.2)"
			}),
			nvidia: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 6.6c4.3 0 7.6 2.3 9 5.4-1.4 3.1-4.7 5.4-9 5.4-4.3 0-7.6-2.3-9-5.4 1.4-3.1 4.7-5.4 9-5.4Zm0 2.2c-2.6 0-4.9 1.2-6.2 3.2 1.3 2 3.6 3.2 6.2 3.2s4.9-1.2 6.2-3.2c-1.3-2-3.6-3.2-6.2-3.2Zm0 1.2a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z" }),
			azure: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M10.2 4 5 18.6h4.3l1-2.8 4 2.8h4.9L13.4 4h-3.2Zm.8 4.5 2.5 7.6-3.4-2.4.9-5.2Z" }),
			bedrock: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M5 5h6v6H5V5Zm8 0h6v6h-6V5ZM5 13h6v6H5v-6Zm8 3h6v3h-6v-3Z" }),
			cloudflare: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
				d: "M16.9 15.4c.2-2-1.2-3.7-3.4-4.1-.3-1.8-1.9-3.2-4-3.2-2.4 0-4.3 1.8-4.5 4.1-1.6.3-2.7 1.6-2.7 3.2 0 1.8 1.5 3.2 3.4 3.2h10.4c1.6 0 2.9-1.2 2.9-2.8 0-1.4-1-2.6-2.4-2.9l.3 2.5Z",
				transform: "scale(.94) translate(.6 1)"
			}),
			vercel: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 4.5 20.5 19h-17L12 4.5Z" }),
			baseten: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M5 5h3.4v4.6H5V5Zm0 6.2h3.4V19H5v-7.8ZM10.3 5h3.4v8.4h-3.4V5Zm0 10h3.4V19h-3.4v-4ZM15.6 5H19v11h-3.4V5Zm0 12.6H19V19h-3.4v-1.4Z" }),
			cerebras: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 4a8 8 0 0 1 6.9 4l-2.2 1.3A5.6 5.6 0 0 0 12 6.4 5.6 5.6 0 0 0 6.4 12 5.6 5.6 0 0 0 12 17.6a5.6 5.6 0 0 0 4.7-2.9l2.2 1.3A8 8 0 1 1 12 4Z" }),
			huggingface: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 3.6a8.4 8.4 0 1 0 0 16.8 8.4 8.4 0 0 0 0-16.8ZM9.3 8.6a1 1 0 0 1 1 1v1.2a1 1 0 1 1-2 0V9.6a1 1 0 0 1 1-1Zm5.4 0a1 1 0 0 1 1 1v1.2a1 1 0 1 1-2 0V9.6a1 1 0 0 1 1-1ZM8 13.4c1 1.4 2.4 2.1 4 2.1s3-.7 4-2.1c.3.9-.1 1.7-1 2.4a5 5 0 0 1-3 .9 5 5 0 0 1-3-.9c-.9-.7-1.3-1.5-1-2.4Z" }),
			copilot: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M9 4h6c.6 2.4.9 5 .9 8S15.6 17.6 15 20H9c-.6-2.4-.9-5-.9-8S8.4 6.4 9 4Zm-3.2 2c-.4 1.9-.6 4-.6 6s.2 4.1.6 6H4.4C3.5 16.2 3 14.2 3 12s.5-4.2 1.4-6h1.4Zm12.4 0h1.4c.9 1.8 1.4 3.8 1.4 6s-.5 4.2-1.4 6h-1.4c.4-1.9.6-4 .6-6s-.2-4.1-.6-6Z" }),
			opencode: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M5 5h6.4v2.6H7.6v8.8h3.8V19H5V5Zm7.6 0H19v14h-6.4v-2.6h3.8V7.6h-3.8V5Z" }),
			antling: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 3.4c.9 0 1.6.7 1.6 1.6 0 .6-.3 1.1-.8 1.4l.8 1.6h4.6l2 8.8c.2 1-.4 1.8-1.4 1.8H5.2c-1 0-1.6-.8-1.4-1.8l2-8.8h4.6l.8-1.6c-.5-.3-.8-.8-.8-1.4 0-.9.7-1.6 1.6-1.6ZM6.2 10.2l-1.4 6.2h14.4l-1.4-6.2H6.2Zm2.3 2.2a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Zm7 0a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z" }),
			sensenova: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 4a8 8 0 0 1 8 8h-2.6A5.4 5.4 0 0 0 12 6.6 5.4 5.4 0 0 0 6.6 12H4a8 8 0 0 1 8-8Zm0 5.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6ZM4 12h2.6A5.4 5.4 0 0 0 12 17.4 5.4 5.4 0 0 0 17.4 12H20a8 8 0 0 1-16 0Z" }),
			scnet: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
				d: "M4 6h7v2.4H6.4v2.2H11V13H6.4v2.6H11V18H4V6Zm9 0h7v2.4h-4.6v2.2H20V13h-4.6v5H13V6Z",
				transform: "scale(.98)"
			}),
			stepfun: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M5 5h9.4a4.6 4.6 0 0 1 0 9.2H8.4V19H5V5Zm3.4 2.6v4h5.8a2 2 0 0 0 0-4H8.4Z" }),
			tencent: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 4c4.4 0 8 2.9 8 6.5 0 3.1-2.6 5.7-6.1 6.4l-.3 2.7c0 .5-.6.8-1 .5l-3.4-2.6C6 16.4 4 13.9 4 10.5 4 6.9 7.6 4 12 4Z" }),
			responses: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 4a8 8 0 1 1-7.4 5H2.8L6 5l3.2 4H6.9A5.6 5.6 0 1 0 12 6.4c-1.7 0-3.2.7-4.2 1.9L6 6.5A8 8 0 0 1 12 4Z" }),
			completions: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M4 5h16v11H9.8L6 19.4V16H4V5Zm2.4 2.4v6.2h11.2V7.4H6.4Z" }),
			anthropiccompat: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
				d: "M6.4 4h11.2c1.3 0 2.4 1.1 2.4 2.4v7.2c0 1.3-1.1 2.4-2.4 2.4H10l-4.2 3.6V16H6.4A2.4 2.4 0 0 1 4 13.6V6.4C4 5.1 5.1 4 6.4 4Z",
				transform: "scale(.92) translate(1 1)"
			}),
			radius: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 3.6a8.4 8.4 0 1 0 0 16.8 8.4 8.4 0 0 0 0-16.8Zm0 2.4a6 6 0 1 1 0 12 6 6 0 0 1 0-12Zm0 3.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Z" }),
			free: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M12 4.2c1.2 0 2.2.8 2.5 1.9.6-.5 1.4-.8 2.2-.6 1.3.3 2.1 1.5 1.9 2.7-.2 1.1-1.1 1.9-2.2 2h1.4c1 0 1.8.8 1.8 1.8 0 .8-.5 1.4-1.2 1.7l-.9 4.1c-.2.8-.9 1.4-1.7 1.4H8.2c-.8 0-1.5-.6-1.7-1.4l-.9-4.1A1.8 1.8 0 0 1 4.4 12c0-1 .8-1.8 1.8-1.8h1.4c-1.1-.1-2-.9-2.2-2-.2-1.2.6-2.4 1.9-2.7.8-.2 1.6.1 2.2.6.3-1.1 1.3-1.9 2.5-1.9Zm-.6 6h-3l1 8h2v-8Zm4.2 0h-3v8h2l1-8Z" }),
			generic: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M10.6 4h2.8l.4 2.3c.6.2 1.2.5 1.7.9l2.2-.8 1.4 2.4-1.7 1.6a7 7 0 0 1 0 2l1.7 1.6-1.4 2.4-2.2-.8c-.5.4-1.1.7-1.7.9l-.4 2.3h-2.8l-.4-2.3a6.6 6.6 0 0 1-1.7-.9l-2.2.8-1.4-2.4 1.7-1.6a7 7 0 0 1 0-2L3.2 8.8l1.4-2.4 2.2.8c.5-.4 1.1-.7 1.7-.9L10.6 4ZM12 9.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Z" })
		};
		/** Mid-tone brand accents chosen to read on both light and dark themes. */
		const BRAND_COLORS = {
			openai: "#10a37f",
			anthropic: "#d97757",
			google: "#4285f4",
			deepseek: "#4d6bfe",
			openrouter: "#7c7ff2",
			free: "#2e9e5b",
			moonshot: "#5b7fd9",
			kimi: "#4d9fff",
			minimax: "#e0483e",
			zai: "#7c5cff",
			qwen: "#7b5cf0",
			xai: "#9ca3af",
			xiaomi: "#ff6900",
			mistral: "#ff7000",
			nvidia: "#76b900",
			together: "#4f7cf7",
			fireworks: "#a855f7",
			groq: "#f55036",
			azure: "#0078d4",
			bedrock: "#ff9900",
			cloudflare: "#f6821f",
			vercel: "#6b7280",
			baseten: "#4f46e5",
			cerebras: "#f05a28",
			huggingface: "#e3b341",
			copilot: "#57606a",
			opencode: "#0ea5a5",
			antling: "#ff6a00",
			sensenova: "#3b82f6",
			scnet: "#dc2626",
			stepfun: "#2563eb",
			tencent: "#0052d9"
		};
		/** Brand accent for one icon id; undefined keeps the theme's currentColor. */
		function providerBrandColor(id) {
			return BRAND_COLORS[id];
		}
		function ProviderIcon({ id, size = 20, colored = false, color: accent }) {
			const glyph = GLYPHS[id] ?? GLYPHS.generic;
			const color = accent ?? (colored === true ? BRAND_COLORS[id] : void 0);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				width: size,
				height: size,
				viewBox: "0 0 24 24",
				fill: color ?? "currentColor",
				style: color === void 0 ? void 0 : { color },
				"aria-hidden": "true",
				focusable: "false",
				className: "dmp-provider-icon",
				children: glyph
			});
		}
		//#endregion
		//#region src/client/provider-catalog.ts
		const CUSTOM_TEMPLATES = [
			{
				id: "openai-compatible",
				displayName: "OpenAI Compatible",
				category: "custom",
				icon: "completions",
				baseURL: "https://api.example.com/v1",
				api: "openai-completions",
				hint: "/v1/chat/completions · openai-completions"
			},
			{
				id: "anthropic-compatible",
				displayName: "Anthropic Compatible",
				category: "custom",
				icon: "anthropiccompat",
				baseURL: "https://api.example.com/v1",
				api: "anthropic-messages",
				hint: "/v1/messages · anthropic-messages"
			},
			{
				id: "openai-responses",
				displayName: "OpenAI Responses",
				category: "custom",
				icon: "responses",
				baseURL: "https://api.example.com/v1",
				api: "openai-responses",
				hint: "Responses API · openai-responses"
			},
			{
				id: "openrouter-free",
				displayName: "OpenRouter Free（仅免费）",
				category: "custom",
				icon: "openrouter",
				baseURL: "https://openrouter.ai/api/v1",
				api: "openai-completions",
				credentialRef: "OPENROUTER_API_KEY",
				hint: "启动时自动同步 :free 模型"
			}
		];
		const SUBSCRIPTION_TEMPLATES = [
			{
				id: "github-copilot",
				displayName: "GitHub Copilot",
				category: "subscription",
				icon: "copilot",
				oauthOnly: true
			},
			{
				id: "kimi-for-coding",
				displayName: "Kimi For Coding",
				category: "subscription",
				icon: "kimi",
				oauthOnly: true
			},
			{
				id: "chatgpt-plus-pro",
				displayName: "ChatGPT Plus/Pro",
				category: "subscription",
				icon: "openai",
				oauthOnly: true
			},
			{
				id: "openrouter-oauth",
				displayName: "OpenRouter",
				category: "subscription",
				icon: "openrouter",
				oauthOnly: true
			},
			{
				id: "radius-oauth",
				displayName: "Radius",
				category: "subscription",
				icon: "radius",
				oauthOnly: true
			},
			{
				id: "xai-oauth",
				displayName: "xAI",
				category: "subscription",
				icon: "xai",
				oauthOnly: true
			}
		];
		/** The full DSH built-in provider directory; each adds a catalog-backed route. */
		const CATALOG_TEMPLATES = [
			{
				id: "openai",
				displayName: "OpenAI",
				category: "api-key",
				icon: "openai",
				credentialRef: "OPENAI_API_KEY",
				models: 39,
				hint: "内置目录 · 39 个模型",
				catalog: true
			},
			{
				id: "anthropic",
				displayName: "Anthropic",
				category: "api-key",
				icon: "anthropic",
				credentialRef: "ANTHROPIC_API_KEY",
				models: 11,
				hint: "内置目录 · 11 个模型",
				catalog: true
			},
			{
				id: "deepseek",
				displayName: "DeepSeek",
				category: "api-key",
				icon: "deepseek",
				credentialRef: "DEEPSEEK_API_KEY",
				models: 6,
				hint: "内置目录 · 6 个模型",
				catalog: true
			},
			{
				id: "openrouter",
				displayName: "OpenRouter",
				category: "api-key",
				icon: "openrouter",
				credentialRef: "OPENROUTER_API_KEY",
				models: 362,
				hint: "内置目录 · 362 个模型",
				catalog: true
			},
			{
				id: "google",
				displayName: "Google",
				category: "api-key",
				icon: "google",
				credentialRef: "GEMINI_API_KEY",
				models: 22,
				hint: "内置目录 · 22 个模型",
				catalog: true
			},
			{
				id: "google-vertex",
				displayName: "Google Vertex AI",
				category: "api-key",
				icon: "google",
				models: 9,
				hint: "内置目录 · 需配置项目与凭据",
				catalog: true
			},
			{
				id: "amazon-bedrock",
				displayName: "Amazon Bedrock",
				category: "api-key",
				icon: "bedrock",
				models: 121,
				hint: "内置目录 · 需 AWS 凭据",
				catalog: true
			},
			{
				id: "azure-openai-responses",
				displayName: "Azure OpenAI",
				category: "api-key",
				icon: "azure",
				credentialRef: "AZURE_OPENAI_API_KEY",
				models: 38,
				hint: "内置目录 · 38 个模型",
				catalog: true
			},
			{
				id: "moonshotai",
				displayName: "Moonshot AI",
				category: "api-key",
				icon: "moonshot",
				credentialRef: "MOONSHOT_API_KEY",
				models: 10,
				hint: "内置目录 · 10 个模型",
				catalog: true
			},
			{
				id: "moonshotai-cn",
				displayName: "Moonshot AI CN",
				category: "api-key",
				icon: "moonshot",
				credentialRef: "MOONSHOT_CN_API_KEY",
				models: 10,
				hint: "内置目录 · 中国站",
				catalog: true
			},
			{
				id: "kimi-for-coding-api",
				displayName: "Kimi For Coding",
				category: "api-key",
				icon: "kimi",
				credentialRef: "KIMI_API_KEY",
				models: 4,
				hint: "内置目录 · anthropic-messages",
				catalog: true
			},
			{
				id: "minimax",
				displayName: "MiniMax",
				category: "api-key",
				icon: "minimax",
				credentialRef: "MINIMAX_API_KEY",
				models: 3,
				hint: "内置目录 · 国际站",
				catalog: true
			},
			{
				id: "minimax-cn",
				displayName: "MiniMax CN",
				category: "api-key",
				icon: "minimax",
				credentialRef: "MINIMAX_CN_API_KEY",
				models: 3,
				hint: "内置目录 · 中国站",
				catalog: true
			},
			{
				id: "zai",
				displayName: "Z.AI",
				category: "api-key",
				icon: "zai",
				credentialRef: "ZAI_API_KEY",
				models: 7,
				hint: "内置目录 · GLM 系列",
				catalog: true
			},
			{
				id: "zai-coding-cn",
				displayName: "Z.AI Coding CN",
				category: "api-key",
				icon: "zai",
				credentialRef: "ZAI_CODING_CN_API_KEY",
				models: 10,
				hint: "内置目录 · bigmodel.cn",
				catalog: true
			},
			{
				id: "qwen-token-plan",
				displayName: "Qwen Token Plan",
				category: "api-key",
				icon: "qwen",
				credentialRef: "QWEN_TOKEN_PLAN_API_KEY",
				models: 18,
				hint: "内置目录 · 国际站",
				catalog: true
			},
			{
				id: "qwen-token-plan-cn",
				displayName: "Qwen Token Plan CN",
				category: "api-key",
				icon: "qwen",
				credentialRef: "QWEN_TOKEN_PLAN_CN_API_KEY",
				models: 18,
				hint: "内置目录 · 中国站",
				catalog: true
			},
			{
				id: "qwen-token-plan-individual",
				displayName: "Qwen Token Plan Individual",
				category: "api-key",
				icon: "qwen",
				credentialRef: "QWEN_TOKEN_PLAN_API_KEY",
				models: 9,
				hint: "内置目录 · 个人版",
				catalog: true
			},
			{
				id: "xiaomi",
				displayName: "Xiaomi",
				category: "api-key",
				icon: "xiaomi",
				credentialRef: "XIAOMI_API_KEY",
				models: 3,
				hint: "内置目录 · MiMo 系列",
				catalog: true
			},
			{
				id: "xiaomi-token-plan-ams",
				displayName: "Xiaomi Token Plan AMS",
				category: "api-key",
				icon: "xiaomi",
				credentialRef: "XIAOMI_TOKEN_PLAN_AMS_API_KEY",
				models: 2,
				hint: "内置目录 · 阿姆斯特丹",
				catalog: true
			},
			{
				id: "xiaomi-token-plan-cn",
				displayName: "Xiaomi Token Plan CN",
				category: "api-key",
				icon: "xiaomi",
				credentialRef: "XIAOMI_TOKEN_PLAN_CN_API_KEY",
				models: 2,
				hint: "内置目录 · 中国站",
				catalog: true
			},
			{
				id: "xiaomi-token-plan-sgp",
				displayName: "Xiaomi Token Plan SGP",
				category: "api-key",
				icon: "xiaomi",
				credentialRef: "XIAOMI_TOKEN_PLAN_SGP_API_KEY",
				models: 2,
				hint: "内置目录 · 新加坡",
				catalog: true
			},
			{
				id: "xai",
				displayName: "xAI",
				category: "api-key",
				icon: "xai",
				credentialRef: "XAI_API_KEY",
				models: 3,
				hint: "内置目录 · Grok 系列",
				catalog: true
			},
			{
				id: "mistral",
				displayName: "Mistral",
				category: "api-key",
				icon: "mistral",
				credentialRef: "MISTRAL_API_KEY",
				models: 32,
				hint: "内置目录 · 32 个模型",
				catalog: true
			},
			{
				id: "nvidia",
				displayName: "NVIDIA",
				category: "api-key",
				icon: "nvidia",
				credentialRef: "NVIDIA_API_KEY",
				models: 20,
				hint: "内置目录 · NIM 目录",
				catalog: true
			},
			{
				id: "together",
				displayName: "Together",
				category: "api-key",
				icon: "together",
				credentialRef: "TOGETHER_API_KEY",
				models: 21,
				hint: "内置目录 · 21 个模型",
				catalog: true
			},
			{
				id: "fireworks",
				displayName: "Fireworks",
				category: "api-key",
				icon: "fireworks",
				credentialRef: "FIREWORKS_API_KEY",
				models: 19,
				hint: "内置目录 · 19 个模型",
				catalog: true
			},
			{
				id: "groq",
				displayName: "Groq",
				category: "api-key",
				icon: "groq",
				credentialRef: "GROQ_API_KEY",
				models: 9,
				hint: "内置目录 · 9 个模型",
				catalog: true
			},
			{
				id: "baseten",
				displayName: "Baseten",
				category: "api-key",
				icon: "baseten",
				credentialRef: "BASETEN_API_KEY",
				models: 20,
				hint: "内置目录 · 20 个模型",
				catalog: true
			},
			{
				id: "cerebras",
				displayName: "Cerebras",
				category: "api-key",
				icon: "cerebras",
				credentialRef: "CEREBRAS_API_KEY",
				models: 2,
				hint: "内置目录 · 2 个模型",
				catalog: true
			},
			{
				id: "huggingface",
				displayName: "Hugging Face",
				category: "api-key",
				icon: "huggingface",
				credentialRef: "HF_TOKEN",
				models: 71,
				hint: "内置目录 · Inference Providers",
				catalog: true
			},
			{
				id: "ant-ling",
				displayName: "Ant Ling",
				category: "api-key",
				icon: "antling",
				credentialRef: "ANT_LING_API_KEY",
				models: 3,
				hint: "内置目录 · 3 个模型",
				catalog: true
			},
			{
				id: "opencode",
				displayName: "OpenCode Zen",
				category: "api-key",
				icon: "opencode",
				credentialRef: "OPENCODE_API_KEY",
				models: 63,
				hint: "内置目录 · 63 个模型",
				catalog: true
			},
			{
				id: "opencode-go",
				displayName: "OpenCode Go",
				category: "api-key",
				icon: "opencode",
				credentialRef: "OPENCODE_API_KEY",
				models: 27,
				hint: "内置目录 · 27 个模型",
				catalog: true
			},
			{
				id: "vercel-ai-gateway",
				displayName: "Vercel AI Gateway",
				category: "api-key",
				icon: "vercel",
				credentialRef: "AI_GATEWAY_API_KEY",
				models: 233,
				hint: "内置目录 · 233 个模型",
				catalog: true
			},
			{
				id: "cloudflare-ai-gateway",
				displayName: "Cloudflare AI Gateway",
				category: "api-key",
				icon: "cloudflare",
				models: 50,
				hint: "内置目录 · 需账号与网关 ID",
				catalog: true
			},
			{
				id: "cloudflare-workers-ai",
				displayName: "Cloudflare Workers AI",
				category: "api-key",
				icon: "cloudflare",
				models: 18,
				hint: "内置目录 · 18 个模型",
				catalog: true
			},
			{
				id: "radius",
				displayName: "Radius",
				category: "api-key",
				icon: "radius",
				models: 0,
				hint: "内置目录 · 0 个模型",
				catalog: true
			},
			{
				id: "github-copilot-api",
				displayName: "GitHub Copilot",
				category: "api-key",
				icon: "copilot",
				credentialRef: "COPILOT_GITHUB_TOKEN",
				models: 60,
				hint: "内置目录 · 支持令牌接入",
				catalog: true
			}
		];
		[
			...CUSTOM_TEMPLATES,
			...SUBSCRIPTION_TEMPLATES,
			...CATALOG_TEMPLATES
		];
		/** Fuzzy filter across display name, id, hint, and endpoint. */
		function filterTemplates(templates, query) {
			const needle = query.trim().toLocaleLowerCase();
			if (needle === "") return [...templates];
			return templates.filter((template) => `${template.displayName} ${template.id} ${template.hint ?? ""} ${template.baseURL ?? ""}`.toLocaleLowerCase().includes(needle));
		}
		const BRAND_RULES = [
			{
				icon: "free",
				brandName: "",
				patterns: [/^dsh-free-models$/iu]
			},
			{
				icon: "openrouter",
				brandName: "OpenRouter",
				patterns: [/openrouter/iu]
			},
			{
				icon: "deepseek",
				brandName: "DeepSeek",
				patterns: [/deepseek/iu]
			},
			{
				icon: "anthropic",
				brandName: "Anthropic",
				patterns: [/anthropic|claude/iu]
			},
			{
				icon: "openai",
				brandName: "OpenAI",
				patterns: [/openai|chatgpt|gpt-|^o[134](-|$)/iu]
			},
			{
				icon: "google",
				brandName: "Google",
				patterns: [/google|gemini|generativelanguage|vertex/iu]
			},
			{
				icon: "moonshot",
				brandName: "Moonshot AI",
				patterns: [/moonshot|kimi/iu]
			},
			{
				icon: "minimax",
				brandName: "MiniMax",
				patterns: [/minimax/iu]
			},
			{
				icon: "zai",
				brandName: "Z.AI",
				patterns: [/z-?ai|bigmodel|glm|zhipu/iu]
			},
			{
				icon: "qwen",
				brandName: "Qwen",
				patterns: [/qwen|alibaba|aliyun|dashscope|token-plan/iu]
			},
			{
				icon: "xai",
				brandName: "xAI",
				patterns: [/^x-?ai$|grok|x\.ai/iu]
			},
			{
				icon: "xiaomi",
				brandName: "Xiaomi",
				patterns: [/xiaomi|mimo/iu]
			},
			{
				icon: "mistral",
				brandName: "Mistral",
				patterns: [/mistral/iu]
			},
			{
				icon: "nvidia",
				brandName: "NVIDIA",
				patterns: [/nvidia|nemotron/iu]
			},
			{
				icon: "together",
				brandName: "Together",
				patterns: [/together/iu]
			},
			{
				icon: "fireworks",
				brandName: "Fireworks",
				patterns: [/fireworks/iu]
			},
			{
				icon: "groq",
				brandName: "Groq",
				patterns: [/groq/iu]
			},
			{
				icon: "azure",
				brandName: "Azure OpenAI",
				patterns: [/azure/iu]
			},
			{
				icon: "bedrock",
				brandName: "Amazon Bedrock",
				patterns: [/bedrock|amazon/iu]
			},
			{
				icon: "cloudflare",
				brandName: "Cloudflare",
				patterns: [/cloudflare/iu]
			},
			{
				icon: "vercel",
				brandName: "Vercel",
				patterns: [/vercel/iu]
			},
			{
				icon: "baseten",
				brandName: "Baseten",
				patterns: [/baseten/iu]
			},
			{
				icon: "cerebras",
				brandName: "Cerebras",
				patterns: [/cerebras/iu]
			},
			{
				icon: "huggingface",
				brandName: "Hugging Face",
				patterns: [/huggingface|hf[-_]/iu]
			},
			{
				icon: "copilot",
				brandName: "GitHub Copilot",
				patterns: [/copilot/iu]
			},
			{
				icon: "opencode",
				brandName: "OpenCode",
				patterns: [/opencode/iu]
			},
			{
				icon: "antling",
				brandName: "Ant Ling",
				patterns: [/ant-?ling/iu]
			},
			{
				icon: "kimi",
				brandName: "Kimi",
				patterns: [/kimi/iu]
			},
			{
				icon: "stepfun",
				brandName: "StepFun",
				patterns: [/stepfun|step-/iu]
			},
			{
				icon: "tencent",
				brandName: "Tencent",
				patterns: [/tencent|hy[34]/iu]
			},
			{
				icon: "sensenova",
				brandName: "SenseNova",
				patterns: [/sensenova|sensecore/iu]
			},
			{
				icon: "scnet",
				brandName: "国家超算",
				patterns: [/scnet|超算/iu]
			},
			{
				icon: "generic",
				brandName: "",
				patterns: []
			}
		];
		/** Resolve the icon (and optional brand name) for a configured provider. */
		function providerMeta(providerId, profile) {
			const id = providerId.toLocaleLowerCase();
			const host = hostOf(profile?.baseURL);
			for (const rule of BRAND_RULES) {
				if (rule.patterns.length === 0) continue;
				if (rule.patterns.some((pattern) => pattern.test(id) || host !== "" && pattern.test(host))) return {
					icon: rule.icon,
					brandName: rule.brandName === "" ? void 0 : rule.brandName
				};
			}
			return { icon: "generic" };
		}
		/**
		* Group configured routes by endpoint hostname so Responses/Chat protocol branches remain one visual family.
		* Routes without a shared endpoint stay singleton groups and never collapse unrelated catalog providers.
		* @param routes Configured provider rows in their displayed order.
		* @returns Ordered endpoint families with aggregate model counts and distinct protocols.
		*/
		function providerRouteGroups(routes) {
			const groups = /* @__PURE__ */ new Map();
			for (const route of routes) {
				const host = hostOf(route.baseURL);
				const key = host === "" ? "route:" + route.id : "endpoint:" + host;
				const group = groups.get(key) ?? {
					key,
					title: host === "" ? route.displayName : host,
					routes: [],
					modelCount: 0,
					protocols: []
				};
				group.routes.push(route);
				group.modelCount += route.modelCount;
				if (typeof route.protocol === "string" && route.protocol !== "" && !group.protocols.includes(route.protocol)) group.protocols.push(route.protocol);
				groups.set(key, group);
			}
			return [...groups.values()];
		}
		/** Return the short protocol label shown in provider headings. */
		function providerProtocolLabel(protocol) {
			if (protocol === "openai-responses") return "Responses";
			if (protocol === "openai-completions") return "Chat";
			if (protocol === "anthropic-messages") return "Messages";
			return protocol;
		}
		/** Return the wire path appended to a versioned API base URL. */
		function providerProtocolEndpoint(protocol) {
			if (protocol === "openai-completions") return "/chat/completions";
			if (protocol === "openai-responses") return "/responses";
			if (protocol === "anthropic-messages") return "/messages";
			return protocol;
		}
		function hostOf(value) {
			if (typeof value !== "string" || value.trim() === "") return "";
			try {
				return new URL(value).hostname;
			} catch {
				return value.toLocaleLowerCase();
			}
		}
		//#endregion
		//#region assets/model-presets.json
		var model_presets_default = {
			version: 6,
			updatedAt: "2026-11-13",
			presets: [
				{
					"id": "agnes-2-5-flash",
					"name": "Agnes 2.5 Flash",
					"aliases": ["agnes-2-5-flash", "agnes-2.5-flash"],
					"contextWindow": 524288,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "Agnes model docs",
					"sourceUrl": "https://wiki.agnes-ai.com/en/docs/agnes-25-flash"
				},
				{
					"id": "agnes-2-5-pro",
					"name": "Agnes 2.5 Pro",
					"aliases": ["agnes-2-5-pro", "agnes-2.5-pro"],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "Agnes model docs",
					"sourceUrl": "https://wiki.agnes-ai.com/en/docs/agnes-25-pro"
				},
				{
					"id": "agnes-2-5-pro-beta",
					"name": "Agnes 2.5 Pro Beta",
					"aliases": ["agnes-2-5-pro-beta", "agnes-2.5-pro-beta"],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "Agnes model docs",
					"sourceUrl": "https://wiki.agnes-ai.com/en/docs/agnes-25-pro-beta"
				},
				{
					"id": "agnes-3-0-flash",
					"name": "Agnes 3.0 Flash",
					"aliases": ["agnes-3-0-flash", "agnes-3.0-flash"],
					"contextWindow": 524288,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "Agnes model docs",
					"sourceUrl": "https://wiki.agnes-ai.com/en/docs/agnes-30-flash"
				},
				{
					"id": "amazon-bedrock-amazon-nova-2-lite-v1:0",
					"name": "Amazon Bedrock: Nova 2 Lite",
					"aliases": ["amazon-nova-2-lite-v1:0"],
					"contextWindow": 128e3,
					"maxTokens": 4096,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-amazon-nova-lite-v1:0",
					"name": "Amazon Bedrock: Nova Lite",
					"aliases": ["amazon-nova-lite-v1:0"],
					"contextWindow": 3e5,
					"maxTokens": 8192,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-amazon-nova-micro-v1:0",
					"name": "Amazon Bedrock: Nova Micro",
					"aliases": ["amazon-nova-micro-v1:0"],
					"contextWindow": 128e3,
					"maxTokens": 8192,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-amazon-nova-pro-v1:0",
					"name": "Amazon Bedrock: Nova Pro",
					"aliases": ["amazon-nova-pro-v1:0"],
					"contextWindow": 3e5,
					"maxTokens": 8192,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-anthropic-claude-fable-5",
					"name": "Amazon Bedrock: Claude Fable 5",
					"aliases": ["anthropic-claude-fable-5"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-anthropic-claude-fable-5-1",
					"name": "Amazon Bedrock: Claude Fable 5.1",
					"aliases": ["anthropic-claude-fable-5-1"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-anthropic-claude-haiku-4-5-20251001-v1:0",
					"name": "Amazon Bedrock: Claude Haiku 4.5",
					"aliases": ["anthropic-claude-haiku-4-5-20251001-v1:0"],
					"contextWindow": 2e5,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-anthropic-claude-opus-4-1-20250805-v1:0",
					"name": "Amazon Bedrock: Claude Opus 4.1",
					"aliases": ["anthropic-claude-opus-4-1-20250805-v1:0"],
					"contextWindow": 2e5,
					"maxTokens": 32e3,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-anthropic-claude-opus-4-5-20251101-v1:0",
					"name": "Amazon Bedrock: Claude Opus 4.5",
					"aliases": ["anthropic-claude-opus-4-5-20251101-v1:0"],
					"contextWindow": 2e5,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-anthropic-claude-opus-4-6-v1",
					"name": "Amazon Bedrock: Claude Opus 4.6",
					"aliases": ["anthropic-claude-opus-4-6-v1"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": { "max": "max" },
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-anthropic-claude-opus-4-7",
					"name": "Amazon Bedrock: Claude Opus 4.7",
					"aliases": ["anthropic-claude-opus-4-7"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-anthropic-claude-opus-4-8",
					"name": "Amazon Bedrock: Claude Opus 4.8",
					"aliases": ["anthropic-claude-opus-4-8"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-anthropic-claude-sonnet-4-5-20250929-v1:0",
					"name": "Amazon Bedrock: Claude Sonnet 4.5",
					"aliases": ["anthropic-claude-sonnet-4-5-20250929-v1:0"],
					"contextWindow": 2e5,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-anthropic-claude-sonnet-4-6",
					"name": "Amazon Bedrock: Claude Sonnet 4.6",
					"aliases": ["anthropic-claude-sonnet-4-6"],
					"contextWindow": 1e6,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"reasoningEfforts": { "max": "max" },
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-anthropic-claude-sonnet-5",
					"name": "Amazon Bedrock: Claude Sonnet 5",
					"aliases": ["anthropic-claude-sonnet-5"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-au-anthropic-claude-haiku-4-5-20251001-v1:0",
					"name": "Amazon Bedrock: Claude Haiku 4.5 (AU)",
					"aliases": ["au-anthropic-claude-haiku-4-5-20251001-v1:0"],
					"contextWindow": 2e5,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-au-anthropic-claude-opus-4-6-v1",
					"name": "Amazon Bedrock: AU Anthropic Claude Opus 4.6",
					"aliases": ["au-anthropic-claude-opus-4-6-v1"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": { "max": "max" },
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-au-anthropic-claude-opus-4-8",
					"name": "Amazon Bedrock: Claude Opus 4.8 (AU)",
					"aliases": ["au-anthropic-claude-opus-4-8"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-au-anthropic-claude-opus-5",
					"name": "Amazon Bedrock: Claude Opus 5 (AU)",
					"aliases": ["au-anthropic-claude-opus-5"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-au-anthropic-claude-sonnet-4-5-20250929-v1:0",
					"name": "Amazon Bedrock: Claude Sonnet 4.5 (AU)",
					"aliases": ["au-anthropic-claude-sonnet-4-5-20250929-v1:0"],
					"contextWindow": 2e5,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-au-anthropic-claude-sonnet-4-6",
					"name": "Amazon Bedrock: AU Anthropic Claude Sonnet 4.6",
					"aliases": ["au-anthropic-claude-sonnet-4-6"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": { "max": "max" },
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-au-anthropic-claude-sonnet-5",
					"name": "Amazon Bedrock: Claude Sonnet 5 (AU)",
					"aliases": ["au-anthropic-claude-sonnet-5"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-deepseek-r1-v1:0",
					"name": "Amazon Bedrock: DeepSeek-R1",
					"aliases": ["deepseek-r1-v1:0"],
					"contextWindow": 128e3,
					"maxTokens": 32768,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-deepseek-v3-v1:0",
					"name": "Amazon Bedrock: DeepSeek-V3.1",
					"aliases": ["deepseek-v3-v1:0"],
					"contextWindow": 163840,
					"maxTokens": 81920,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-eu-anthropic-claude-fable-5",
					"name": "Amazon Bedrock: Claude Fable 5 (EU)",
					"aliases": ["eu-anthropic-claude-fable-5"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-eu-anthropic-claude-haiku-4-5-20251001-v1:0",
					"name": "Amazon Bedrock: Claude Haiku 4.5 (EU)",
					"aliases": ["eu-anthropic-claude-haiku-4-5-20251001-v1:0"],
					"contextWindow": 2e5,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-eu-anthropic-claude-opus-4-5-20251101-v1:0",
					"name": "Amazon Bedrock: Claude Opus 4.5 (EU)",
					"aliases": ["eu-anthropic-claude-opus-4-5-20251101-v1:0"],
					"contextWindow": 2e5,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-eu-anthropic-claude-opus-4-6-v1",
					"name": "Amazon Bedrock: Claude Opus 4.6 (EU)",
					"aliases": ["eu-anthropic-claude-opus-4-6-v1"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": { "max": "max" },
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-eu-anthropic-claude-opus-4-7",
					"name": "Amazon Bedrock: Claude Opus 4.7 (EU)",
					"aliases": ["eu-anthropic-claude-opus-4-7"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-eu-anthropic-claude-opus-4-8",
					"name": "Amazon Bedrock: Claude Opus 4.8 (EU)",
					"aliases": ["eu-anthropic-claude-opus-4-8"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-eu-anthropic-claude-opus-5",
					"name": "Amazon Bedrock: Claude Opus 5 (EU)",
					"aliases": ["eu-anthropic-claude-opus-5"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-eu-anthropic-claude-sonnet-4-5-20250929-v1:0",
					"name": "Amazon Bedrock: Claude Sonnet 4.5 (EU)",
					"aliases": ["eu-anthropic-claude-sonnet-4-5-20250929-v1:0"],
					"contextWindow": 2e5,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-eu-anthropic-claude-sonnet-4-6",
					"name": "Amazon Bedrock: Claude Sonnet 4.6 (EU)",
					"aliases": ["eu-anthropic-claude-sonnet-4-6"],
					"contextWindow": 1e6,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"reasoningEfforts": { "max": "max" },
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-eu-anthropic-claude-sonnet-5",
					"name": "Amazon Bedrock: Claude Sonnet 5 (EU)",
					"aliases": ["eu-anthropic-claude-sonnet-5"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-global-anthropic-claude-fable-5",
					"name": "Amazon Bedrock: Claude Fable 5 (Global)",
					"aliases": ["global-anthropic-claude-fable-5"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-global-anthropic-claude-fable-5-1",
					"name": "Amazon Bedrock: Claude Fable 5.1 (Global)",
					"aliases": ["global-anthropic-claude-fable-5-1"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-global-anthropic-claude-haiku-4-5-20251001-v1:0",
					"name": "Amazon Bedrock: Claude Haiku 4.5 (Global)",
					"aliases": ["global-anthropic-claude-haiku-4-5-20251001-v1:0"],
					"contextWindow": 2e5,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-global-anthropic-claude-opus-4-5-20251101-v1:0",
					"name": "Amazon Bedrock: Claude Opus 4.5 (Global)",
					"aliases": ["global-anthropic-claude-opus-4-5-20251101-v1:0"],
					"contextWindow": 2e5,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-global-anthropic-claude-opus-4-6-v1",
					"name": "Amazon Bedrock: Claude Opus 4.6 (Global)",
					"aliases": ["global-anthropic-claude-opus-4-6-v1"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": { "max": "max" },
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-global-anthropic-claude-opus-4-7",
					"name": "Amazon Bedrock: Claude Opus 4.7 (Global)",
					"aliases": ["global-anthropic-claude-opus-4-7"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-global-anthropic-claude-opus-4-8",
					"name": "Amazon Bedrock: Claude Opus 4.8 (Global)",
					"aliases": ["global-anthropic-claude-opus-4-8"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-global-anthropic-claude-opus-5",
					"name": "Amazon Bedrock: Claude Opus 5 (Global)",
					"aliases": ["global-anthropic-claude-opus-5"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-global-anthropic-claude-sonnet-4-5-20250929-v1:0",
					"name": "Amazon Bedrock: Claude Sonnet 4.5 (Global)",
					"aliases": ["global-anthropic-claude-sonnet-4-5-20250929-v1:0"],
					"contextWindow": 2e5,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-global-anthropic-claude-sonnet-4-6",
					"name": "Amazon Bedrock: Claude Sonnet 4.6 (Global)",
					"aliases": ["global-anthropic-claude-sonnet-4-6"],
					"contextWindow": 1e6,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"reasoningEfforts": { "max": "max" },
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-global-anthropic-claude-sonnet-5",
					"name": "Amazon Bedrock: Claude Sonnet 5 (Global)",
					"aliases": ["global-anthropic-claude-sonnet-5"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-global-openai-gpt-5-6-luna",
					"name": "Amazon Bedrock: GPT-5.6 Luna (Global)",
					"aliases": ["global-openai-gpt-5-6-luna"],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": { "xhigh": "xhigh" },
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-global-openai-gpt-5-6-sol",
					"name": "Amazon Bedrock: GPT-5.6 Sol (Global)",
					"aliases": ["global-openai-gpt-5-6-sol"],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": { "xhigh": "xhigh" },
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-global-openai-gpt-5-6-terra",
					"name": "Amazon Bedrock: GPT-5.6 Terra (Global)",
					"aliases": ["global-openai-gpt-5-6-terra"],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": { "xhigh": "xhigh" },
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-google-gemma-3-27b-it",
					"name": "Amazon Bedrock: Google Gemma 3 27B Instruct",
					"aliases": ["google-gemma-3-27b-it"],
					"contextWindow": 202752,
					"maxTokens": 8192,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-google-gemma-3-4b-it",
					"name": "Amazon Bedrock: Gemma 3 4B IT",
					"aliases": ["google-gemma-3-4b-it"],
					"contextWindow": 128e3,
					"maxTokens": 4096,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-jp-anthropic-claude-haiku-4-5-20251001-v1:0",
					"name": "Amazon Bedrock: Claude Haiku 4.5 (JP)",
					"aliases": ["jp-anthropic-claude-haiku-4-5-20251001-v1:0"],
					"contextWindow": 2e5,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-jp-anthropic-claude-opus-4-7",
					"name": "Amazon Bedrock: Claude Opus 4.7 (JP)",
					"aliases": ["jp-anthropic-claude-opus-4-7"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-jp-anthropic-claude-opus-4-8",
					"name": "Amazon Bedrock: Claude Opus 4.8 (JP)",
					"aliases": ["jp-anthropic-claude-opus-4-8"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-jp-anthropic-claude-opus-5",
					"name": "Amazon Bedrock: Claude Opus 5 (JP)",
					"aliases": ["jp-anthropic-claude-opus-5"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-jp-anthropic-claude-sonnet-4-5-20250929-v1:0",
					"name": "Amazon Bedrock: Claude Sonnet 4.5 (JP)",
					"aliases": ["jp-anthropic-claude-sonnet-4-5-20250929-v1:0"],
					"contextWindow": 2e5,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-jp-anthropic-claude-sonnet-4-6",
					"name": "Amazon Bedrock: Claude Sonnet 4.6 (JP)",
					"aliases": ["jp-anthropic-claude-sonnet-4-6"],
					"contextWindow": 1e6,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"reasoningEfforts": { "max": "max" },
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-jp-anthropic-claude-sonnet-5",
					"name": "Amazon Bedrock: Claude Sonnet 5 (JP)",
					"aliases": ["jp-anthropic-claude-sonnet-5"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-meta-llama3-1-70b-instruct-v1:0",
					"name": "Amazon Bedrock: Llama 3.1 70B Instruct",
					"aliases": ["meta-llama3-1-70b-instruct-v1:0"],
					"contextWindow": 128e3,
					"maxTokens": 4096,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-meta-llama3-1-8b-instruct-v1:0",
					"name": "Amazon Bedrock: Llama 3.1 8B Instruct",
					"aliases": ["meta-llama3-1-8b-instruct-v1:0"],
					"contextWindow": 128e3,
					"maxTokens": 4096,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-meta-llama3-3-70b-instruct-v1:0",
					"name": "Amazon Bedrock: Llama 3.3 70B Instruct",
					"aliases": ["meta-llama3-3-70b-instruct-v1:0"],
					"contextWindow": 128e3,
					"maxTokens": 4096,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-meta-llama4-maverick-17b-instruct-v1:0",
					"name": "Amazon Bedrock: Llama 4 Maverick 17B Instruct",
					"aliases": ["meta-llama4-maverick-17b-instruct-v1:0"],
					"contextWindow": 1e6,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-meta-llama4-scout-17b-instruct-v1:0",
					"name": "Amazon Bedrock: Llama 4 Scout 17B Instruct",
					"aliases": ["meta-llama4-scout-17b-instruct-v1:0"],
					"contextWindow": 35e5,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-minimax-minimax-m2",
					"name": "Amazon Bedrock: MiniMax M2",
					"aliases": ["minimax-minimax-m2"],
					"contextWindow": 204608,
					"maxTokens": 128e3,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-minimax-minimax-m2-1",
					"name": "Amazon Bedrock: MiniMax M2.1",
					"aliases": ["minimax-minimax-m2-1"],
					"contextWindow": 204800,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-minimax-minimax-m2-5",
					"name": "Amazon Bedrock: MiniMax M2.5",
					"aliases": ["minimax-minimax-m2-5"],
					"contextWindow": 196608,
					"maxTokens": 98304,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-mistral-devstral-2-123b",
					"name": "Amazon Bedrock: Devstral 2 123B",
					"aliases": ["mistral-devstral-2-123b"],
					"contextWindow": 256e3,
					"maxTokens": 8192,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-mistral-magistral-small-2509",
					"name": "Amazon Bedrock: Magistral Small 1.2",
					"aliases": ["mistral-magistral-small-2509"],
					"contextWindow": 128e3,
					"maxTokens": 4e4,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-mistral-ministral-3-14b-instruct",
					"name": "Amazon Bedrock: Ministral 14B 3.0",
					"aliases": ["mistral-ministral-3-14b-instruct"],
					"contextWindow": 128e3,
					"maxTokens": 4096,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-mistral-ministral-3-3b-instruct",
					"name": "Amazon Bedrock: Ministral 3 3B",
					"aliases": ["mistral-ministral-3-3b-instruct"],
					"contextWindow": 256e3,
					"maxTokens": 8192,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-mistral-ministral-3-8b-instruct",
					"name": "Amazon Bedrock: Ministral 3 8B",
					"aliases": ["mistral-ministral-3-8b-instruct"],
					"contextWindow": 128e3,
					"maxTokens": 4096,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-mistral-mistral-large-3-675b-instruct",
					"name": "Amazon Bedrock: Mistral Large 3",
					"aliases": ["mistral-mistral-large-3-675b-instruct"],
					"contextWindow": 256e3,
					"maxTokens": 8192,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-mistral-pixtral-large-2502-v1:0",
					"name": "Amazon Bedrock: Pixtral Large (25.02)",
					"aliases": ["mistral-pixtral-large-2502-v1:0"],
					"contextWindow": 128e3,
					"maxTokens": 8192,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-mistral-voxtral-mini-3b-2507",
					"name": "Amazon Bedrock: Voxtral Mini 3B 2507",
					"aliases": ["mistral-voxtral-mini-3b-2507"],
					"contextWindow": 128e3,
					"maxTokens": 4096,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-mistral-voxtral-small-24b-2507",
					"name": "Amazon Bedrock: Voxtral Small 24B 2507",
					"aliases": ["mistral-voxtral-small-24b-2507"],
					"contextWindow": 32e3,
					"maxTokens": 8192,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-moonshot-kimi-k2-thinking",
					"name": "Amazon Bedrock: Kimi K2 Thinking",
					"aliases": ["moonshot-kimi-k2-thinking"],
					"contextWindow": 262143,
					"maxTokens": 16e3,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-moonshotai-kimi-k2-5",
					"name": "Amazon Bedrock: Kimi K2.5",
					"aliases": ["moonshotai-kimi-k2-5"],
					"contextWindow": 262143,
					"maxTokens": 16e3,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-nvidia-nemotron-nano-12b-v2",
					"name": "Amazon Bedrock: NVIDIA Nemotron Nano 12B v2 VL BF16",
					"aliases": ["nvidia-nemotron-nano-12b-v2"],
					"contextWindow": 128e3,
					"maxTokens": 4096,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-nvidia-nemotron-nano-3-30b",
					"name": "Amazon Bedrock: NVIDIA Nemotron Nano 3 30B",
					"aliases": ["nvidia-nemotron-nano-3-30b"],
					"contextWindow": 128e3,
					"maxTokens": 4096,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-nvidia-nemotron-nano-9b-v2",
					"name": "Amazon Bedrock: NVIDIA Nemotron Nano 9B v2",
					"aliases": ["nvidia-nemotron-nano-9b-v2"],
					"contextWindow": 128e3,
					"maxTokens": 4096,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-nvidia-nemotron-super-3-120b",
					"name": "Amazon Bedrock: NVIDIA Nemotron 3 Super 120B A12B",
					"aliases": ["nvidia-nemotron-super-3-120b"],
					"contextWindow": 262144,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-openai-gpt-5-4",
					"name": "Amazon Bedrock: GPT-5.4",
					"aliases": ["openai-gpt-5-4"],
					"contextWindow": 272e3,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": { "xhigh": "xhigh" },
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-openai-gpt-5-5",
					"name": "Amazon Bedrock: GPT-5.5",
					"aliases": ["openai-gpt-5-5"],
					"contextWindow": 272e3,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": { "xhigh": "xhigh" },
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-openai-gpt-5-6-luna",
					"name": "Amazon Bedrock: GPT-5.6 Luna",
					"aliases": ["openai-gpt-5-6-luna"],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": { "xhigh": "xhigh" },
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-openai-gpt-5-6-sol",
					"name": "Amazon Bedrock: GPT-5.6 Sol",
					"aliases": ["openai-gpt-5-6-sol"],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": { "xhigh": "xhigh" },
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-openai-gpt-5-6-terra",
					"name": "Amazon Bedrock: GPT-5.6 Terra",
					"aliases": ["openai-gpt-5-6-terra"],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": { "xhigh": "xhigh" },
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-openai-gpt-oss-120b",
					"name": "Amazon Bedrock: gpt-oss-120b",
					"aliases": ["openai-gpt-oss-120b"],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-openai-gpt-oss-120b-1:0",
					"name": "Amazon Bedrock: gpt-oss-120b",
					"aliases": ["openai-gpt-oss-120b-1:0"],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-openai-gpt-oss-20b",
					"name": "Amazon Bedrock: gpt-oss-20b",
					"aliases": ["openai-gpt-oss-20b"],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-openai-gpt-oss-20b-1:0",
					"name": "Amazon Bedrock: gpt-oss-20b",
					"aliases": ["openai-gpt-oss-20b-1:0"],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-openai-gpt-oss-safeguard-120b",
					"name": "Amazon Bedrock: GPT OSS Safeguard 120B",
					"aliases": ["openai-gpt-oss-safeguard-120b"],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-openai-gpt-oss-safeguard-20b",
					"name": "Amazon Bedrock: GPT OSS Safeguard 20B",
					"aliases": ["openai-gpt-oss-safeguard-20b"],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-qwen-qwen3-235b-a22b-2507-v1:0",
					"name": "Amazon Bedrock: Qwen3 235B A22B 2507",
					"aliases": ["qwen-qwen3-235b-a22b-2507-v1:0"],
					"contextWindow": 262144,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-qwen-qwen3-32b-v1:0",
					"name": "Amazon Bedrock: Qwen3 32B (dense)",
					"aliases": ["qwen-qwen3-32b-v1:0"],
					"contextWindow": 16384,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-qwen-qwen3-coder-30b-a3b-v1:0",
					"name": "Amazon Bedrock: Qwen3 Coder 30B A3B Instruct",
					"aliases": ["qwen-qwen3-coder-30b-a3b-v1:0"],
					"contextWindow": 262144,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-qwen-qwen3-coder-480b-a35b-v1:0",
					"name": "Amazon Bedrock: Qwen3 Coder 480B A35B Instruct",
					"aliases": ["qwen-qwen3-coder-480b-a35b-v1:0"],
					"contextWindow": 131072,
					"maxTokens": 65536,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-qwen-qwen3-coder-next",
					"name": "Amazon Bedrock: Qwen3 Coder Next",
					"aliases": ["qwen-qwen3-coder-next"],
					"contextWindow": 131072,
					"maxTokens": 65536,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-qwen-qwen3-next-80b-a3b",
					"name": "Amazon Bedrock: Qwen/Qwen3-Next-80B-A3B-Instruct",
					"aliases": ["qwen-qwen3-next-80b-a3b"],
					"contextWindow": 262e3,
					"maxTokens": 262e3,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-qwen-qwen3-vl-235b-a22b",
					"name": "Amazon Bedrock: Qwen/Qwen3-VL-235B-A22B-Instruct",
					"aliases": ["qwen-qwen3-vl-235b-a22b"],
					"contextWindow": 262e3,
					"maxTokens": 262e3,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-us-anthropic-claude-fable-5",
					"name": "Amazon Bedrock: Claude Fable 5 (US)",
					"aliases": ["us-anthropic-claude-fable-5"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-us-anthropic-claude-fable-5-1",
					"name": "Amazon Bedrock: Claude Fable 5.1 (US)",
					"aliases": ["us-anthropic-claude-fable-5-1"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-us-anthropic-claude-haiku-4-5-20251001-v1:0",
					"name": "Amazon Bedrock: Claude Haiku 4.5 (US)",
					"aliases": ["us-anthropic-claude-haiku-4-5-20251001-v1:0"],
					"contextWindow": 2e5,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-us-anthropic-claude-opus-4-1-20250805-v1:0",
					"name": "Amazon Bedrock: Claude Opus 4.1 (US)",
					"aliases": ["us-anthropic-claude-opus-4-1-20250805-v1:0"],
					"contextWindow": 2e5,
					"maxTokens": 32e3,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-us-anthropic-claude-opus-4-5-20251101-v1:0",
					"name": "Amazon Bedrock: Claude Opus 4.5 (US)",
					"aliases": ["us-anthropic-claude-opus-4-5-20251101-v1:0"],
					"contextWindow": 2e5,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-us-anthropic-claude-opus-4-6-v1",
					"name": "Amazon Bedrock: Claude Opus 4.6 (US)",
					"aliases": ["us-anthropic-claude-opus-4-6-v1"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": { "max": "max" },
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-us-anthropic-claude-opus-4-7",
					"name": "Amazon Bedrock: Claude Opus 4.7 (US)",
					"aliases": ["us-anthropic-claude-opus-4-7"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-us-anthropic-claude-opus-4-8",
					"name": "Amazon Bedrock: Claude Opus 4.8 (US)",
					"aliases": ["us-anthropic-claude-opus-4-8"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-us-anthropic-claude-opus-5",
					"name": "Amazon Bedrock: Claude Opus 5 (US)",
					"aliases": ["us-anthropic-claude-opus-5"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-us-anthropic-claude-sonnet-4-5-20250929-v1:0",
					"name": "Amazon Bedrock: Claude Sonnet 4.5 (US)",
					"aliases": ["us-anthropic-claude-sonnet-4-5-20250929-v1:0"],
					"contextWindow": 2e5,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-us-anthropic-claude-sonnet-4-6",
					"name": "Amazon Bedrock: Claude Sonnet 4.6 (US)",
					"aliases": ["us-anthropic-claude-sonnet-4-6"],
					"contextWindow": 1e6,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"reasoningEfforts": { "max": "max" },
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-us-anthropic-claude-sonnet-5",
					"name": "Amazon Bedrock: Claude Sonnet 5 (US)",
					"aliases": ["us-anthropic-claude-sonnet-5"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-us-deepseek-r1-v1:0",
					"name": "Amazon Bedrock: DeepSeek-R1 (US)",
					"aliases": ["us-deepseek-r1-v1:0"],
					"contextWindow": 128e3,
					"maxTokens": 32768,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-us-meta-llama4-maverick-17b-instruct-v1:0",
					"name": "Amazon Bedrock: Llama 4 Maverick 17B Instruct (US)",
					"aliases": ["us-meta-llama4-maverick-17b-instruct-v1:0"],
					"contextWindow": 1e6,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-us-meta-llama4-scout-17b-instruct-v1:0",
					"name": "Amazon Bedrock: Llama 4 Scout 17B Instruct (US)",
					"aliases": ["us-meta-llama4-scout-17b-instruct-v1:0"],
					"contextWindow": 35e5,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-writer-palmyra-x4-v1:0",
					"name": "Amazon Bedrock: Palmyra X4",
					"aliases": ["writer-palmyra-x4-v1:0"],
					"contextWindow": 122880,
					"maxTokens": 8192,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-writer-palmyra-x5-v1:0",
					"name": "Amazon Bedrock: Palmyra X5",
					"aliases": ["writer-palmyra-x5-v1:0"],
					"contextWindow": 104e4,
					"maxTokens": 8192,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-xai-grok-4-3",
					"name": "Amazon Bedrock: Grok 4.3",
					"aliases": ["xai-grok-4-3"],
					"contextWindow": 1e6,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-xai-grok-4-6",
					"name": "Amazon Bedrock: Grok 4.6",
					"aliases": ["xai-grok-4-6"],
					"contextWindow": 5e5,
					"maxTokens": 5e5,
					"input": ["text", "image"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-zai-glm-4-7",
					"name": "Amazon Bedrock: GLM-4.7",
					"aliases": ["zai-glm-4-7"],
					"contextWindow": 204800,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-zai-glm-4-7-flash",
					"name": "Amazon Bedrock: GLM-4.7-Flash",
					"aliases": ["zai-glm-4-7-flash"],
					"contextWindow": 2e5,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "amazon-bedrock-zai-glm-5",
					"name": "Amazon Bedrock: GLM-5",
					"aliases": ["zai-glm-5"],
					"contextWindow": 202752,
					"maxTokens": 101376,
					"input": ["text"],
					"sourceLabel": "AWS Bedrock docs",
					"sourceUrl": "https://docs.aws.amazon.com/bedrock/"
				},
				{
					"id": "ant-ling-ling-2-6-1t",
					"name": "Ant Ling: Ling 2.6 1T",
					"aliases": ["ling-2-6-1t"],
					"contextWindow": 262144,
					"maxTokens": 65536,
					"input": ["text"],
					"sourceLabel": "Ant Ling docs",
					"sourceUrl": "https://ling.antgroup.com/"
				},
				{
					"id": "ant-ling-ling-2-6-flash",
					"name": "Ant Ling: Ling 2.6 Flash",
					"aliases": ["ling-2-6-flash"],
					"contextWindow": 262144,
					"maxTokens": 65536,
					"input": ["text"],
					"sourceLabel": "Ant Ling docs",
					"sourceUrl": "https://ling.antgroup.com/"
				},
				{
					"id": "ant-ling-ring-2-6-1t",
					"name": "Ant Ling: Ring 2.6 1T",
					"aliases": ["ring-2-6-1t"],
					"contextWindow": 262144,
					"maxTokens": 65536,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"high": "high",
						"xhigh": "xhigh"
					},
					"sourceLabel": "Ant Ling docs",
					"sourceUrl": "https://ling.antgroup.com/"
				},
				{
					"id": "anthropic-claude-fable-5",
					"name": "Anthropic Claude Fable 5",
					"aliases": ["claude-fable-5", "anthropic/claude-fable-5"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "Anthropic model overview",
					"sourceUrl": "https://docs.anthropic.com/en/docs/about-claude/models/overview"
				},
				{
					"id": "anthropic-claude-fable-5-1",
					"name": "Anthropic: Claude Fable 5.1",
					"aliases": ["claude-fable-5-1", "anthropic/claude-fable-5.1"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "Anthropic model overview",
					"sourceUrl": "https://docs.anthropic.com/en/docs/about-claude/models/overview"
				},
				{
					"id": "anthropic-claude-haiku-4-5-20251001",
					"name": "Anthropic: Claude Haiku 4.5",
					"aliases": ["claude-haiku-4-5-20251001"],
					"contextWindow": 2e5,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "Anthropic model overview",
					"sourceUrl": "https://docs.anthropic.com/en/docs/about-claude/models/overview"
				},
				{
					"id": "anthropic-claude-haiku-4.5",
					"name": "Anthropic Claude Haiku 4.5",
					"aliases": [
						"claude-haiku-4-5",
						"anthropic/claude-haiku-4.5",
						"anthropic-claude-haiku-4-5"
					],
					"contextWindow": 2e5,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "DSH bundled pi-ai catalog",
					"sourceUrl": "https://github.com/deepseek-ai/deepseek-harness/tree/main/packages/llm/llm-pi-ai"
				},
				{
					"id": "anthropic-claude-opus-4-5",
					"name": "Anthropic: Claude Opus 4.5 (latest)",
					"aliases": [
						"claude-opus-4-5",
						"anthropic/claude-opus-4.5",
						"anthropic-claude-opus-4-5"
					],
					"contextWindow": 2e5,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "Anthropic model overview",
					"sourceUrl": "https://docs.anthropic.com/en/docs/about-claude/models/overview"
				},
				{
					"id": "anthropic-claude-opus-4-5-20251101",
					"name": "Anthropic: Claude Opus 4.5",
					"aliases": ["claude-opus-4-5-20251101"],
					"contextWindow": 2e5,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "Anthropic model overview",
					"sourceUrl": "https://docs.anthropic.com/en/docs/about-claude/models/overview"
				},
				{
					"id": "anthropic-claude-opus-4-7",
					"name": "Anthropic: Claude Opus 4.7",
					"aliases": ["claude-opus-4-7", "anthropic/claude-opus-4.7"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "Anthropic model overview",
					"sourceUrl": "https://docs.anthropic.com/en/docs/about-claude/models/overview"
				},
				{
					"id": "anthropic-claude-opus-4.6",
					"name": "Anthropic Claude Opus 4.6",
					"aliases": [
						"claude-opus-4-6",
						"anthropic/claude-opus-4.6",
						"anthropic-claude-opus-4-6"
					],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": { "max": "max" },
					"sourceLabel": "DSH bundled pi-ai catalog",
					"sourceUrl": "https://github.com/deepseek-ai/deepseek-harness/tree/main/packages/llm/llm-pi-ai"
				},
				{
					"id": "anthropic-claude-opus-4.8",
					"name": "Anthropic Claude Opus 4.8",
					"aliases": ["claude-opus-4-8", "anthropic/claude-opus-4.8"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "Anthropic model overview",
					"sourceUrl": "https://docs.anthropic.com/en/docs/about-claude/models/overview"
				},
				{
					"id": "anthropic-claude-opus-5",
					"name": "Anthropic Claude Opus 5",
					"aliases": [
						"claude-opus-5",
						"anthropic/claude-opus-5",
						"anthropic-claude-opus-5"
					],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "Anthropic model overview",
					"sourceUrl": "https://docs.anthropic.com/en/docs/about-claude/models/overview"
				},
				{
					"id": "anthropic-claude-sonnet-4-5",
					"name": "Anthropic: Claude Sonnet 4.5 (latest)",
					"aliases": [
						"claude-sonnet-4-5",
						"anthropic/claude-sonnet-4.5",
						"anthropic-claude-sonnet-4-5"
					],
					"contextWindow": 1e6,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "Anthropic model overview",
					"sourceUrl": "https://docs.anthropic.com/en/docs/about-claude/models/overview"
				},
				{
					"id": "anthropic-claude-sonnet-4-5-20250929",
					"name": "Anthropic: Claude Sonnet 4.5",
					"aliases": ["claude-sonnet-4-5-20250929"],
					"contextWindow": 1e6,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "Anthropic model overview",
					"sourceUrl": "https://docs.anthropic.com/en/docs/about-claude/models/overview"
				},
				{
					"id": "anthropic-claude-sonnet-4.6",
					"name": "Anthropic Claude Sonnet 4.6",
					"aliases": ["claude-sonnet-4-6", "anthropic/claude-sonnet-4.6"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": { "max": "max" },
					"sourceLabel": "DSH bundled pi-ai catalog",
					"sourceUrl": "https://github.com/deepseek-ai/deepseek-harness/tree/main/packages/llm/llm-pi-ai"
				},
				{
					"id": "anthropic-claude-sonnet-5",
					"name": "Anthropic Claude Sonnet 5",
					"aliases": ["claude-sonnet-5", "anthropic/claude-sonnet-5"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "Anthropic model overview",
					"sourceUrl": "https://docs.anthropic.com/en/docs/about-claude/models/overview"
				},
				{
					"id": "baseten-glm-5-2-fast",
					"name": "Baseten: GLM 5.2 Fast",
					"aliases": ["glm-5-2-fast", "zai-org/glm-5-2-fast"],
					"contextWindow": 1048576,
					"maxTokens": 262144,
					"input": ["text"],
					"reasoningEfforts": {
						"off": "none",
						"high": "high",
						"max": "max"
					},
					"sourceLabel": "Baseten model docs",
					"sourceUrl": "https://docs.baseten.co/"
				},
				{
					"id": "baseten-glm-5-3-fast",
					"name": "Baseten: GLM 5.3 Fast",
					"aliases": ["glm-5-3-fast", "zai-org/glm-5-3-fast"],
					"contextWindow": 1048576,
					"maxTokens": 262144,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": "none",
						"low": "low",
						"high": "high",
						"max": "max"
					},
					"sourceLabel": "Baseten model docs",
					"sourceUrl": "https://docs.baseten.co/"
				},
				{
					"id": "baseten-nemotron-120b-a12b",
					"name": "Baseten: Nemotron Super",
					"aliases": ["nemotron-120b-a12b", "nvidia/nemotron-120b-a12b"],
					"contextWindow": 202800,
					"maxTokens": 202800,
					"input": ["text"],
					"reasoningEfforts": {
						"off": "off",
						"high": "high"
					},
					"sourceLabel": "Baseten model docs",
					"sourceUrl": "https://docs.baseten.co/"
				},
				{
					"id": "baseten-nvidia-nemotron-3-ultra-550b-a55b",
					"name": "Baseten: Nemotron Ultra",
					"aliases": ["nvidia-nemotron-3-ultra-550b-a55b", "nvidia/nvidia-nemotron-3-ultra-550b-a55b"],
					"contextWindow": 202800,
					"maxTokens": 202800,
					"input": ["text"],
					"reasoningEfforts": {
						"off": "off",
						"high": "high"
					},
					"sourceLabel": "Baseten model docs",
					"sourceUrl": "https://docs.baseten.co/"
				},
				{
					"id": "cerebras-gemma-4-31b",
					"name": "Cerebras: Gemma 4 31B IT",
					"aliases": ["gemma-4-31b"],
					"contextWindow": 131072,
					"maxTokens": 40960,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": "none",
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "Cerebras model docs",
					"sourceUrl": "https://inference-docs.cerebras.ai/models/overview"
				},
				{
					"id": "cloudflare-workers-ai-granite-4-0-h-micro",
					"name": "Cloudflare Workers AI: Granite 4.0 H Micro",
					"aliases": ["granite-4-0-h-micro", "@cf/ibm-granite/granite-4-0-h-micro"],
					"contextWindow": 131e3,
					"maxTokens": 131e3,
					"input": ["text"],
					"sourceLabel": "Cloudflare Workers AI docs",
					"sourceUrl": "https://developers.cloudflare.com/workers-ai/"
				},
				{
					"id": "cloudflare-workers-ai-llama-3-3-70b-instruct-fp8-fast",
					"name": "Cloudflare Workers AI: Llama 3.3 70B Instruct fp8 Fast",
					"aliases": ["llama-3-3-70b-instruct-fp8-fast", "@cf/meta/llama-3-3-70b-instruct-fp8-fast"],
					"contextWindow": 24e3,
					"maxTokens": 24e3,
					"input": ["text"],
					"sourceLabel": "Cloudflare Workers AI docs",
					"sourceUrl": "https://developers.cloudflare.com/workers-ai/"
				},
				{
					"id": "cloudflare-workers-ai-llama-4-scout-17b-16e-instruct",
					"name": "Cloudflare Workers AI: Llama 4 Scout 17B 16E Instruct",
					"aliases": ["llama-4-scout-17b-16e-instruct", "@cf/meta/llama-4-scout-17b-16e-instruct"],
					"contextWindow": 131e3,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "Cloudflare Workers AI docs",
					"sourceUrl": "https://developers.cloudflare.com/workers-ai/"
				},
				{
					"id": "cloudflare-workers-ai-mistral-small-3-1-24b-instruct",
					"name": "Cloudflare Workers AI: Mistral Small 3.1 24B Instruct",
					"aliases": ["mistral-small-3-1-24b-instruct", "@cf/mistralai/mistral-small-3-1-24b-instruct"],
					"contextWindow": 128e3,
					"maxTokens": 128e3,
					"input": ["text"],
					"sourceLabel": "Cloudflare Workers AI docs",
					"sourceUrl": "https://developers.cloudflare.com/workers-ai/"
				},
				{
					"id": "cloudflare-workers-ai-nemotron-3-120b-a12b",
					"name": "Cloudflare Workers AI: Nemotron 3 Super 120B",
					"aliases": ["nemotron-3-120b-a12b", "@cf/nvidia/nemotron-3-120b-a12b"],
					"contextWindow": 256e3,
					"maxTokens": 256e3,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "Cloudflare Workers AI docs",
					"sourceUrl": "https://developers.cloudflare.com/workers-ai/"
				},
				{
					"id": "cloudflare-workers-ai-qwen3-30b-a3b-fp8",
					"name": "Cloudflare Workers AI: Qwen3 30B A3b fp8",
					"aliases": ["qwen3-30b-a3b-fp8", "@cf/qwen/qwen3-30b-a3b-fp8"],
					"contextWindow": 32768,
					"maxTokens": 32768,
					"input": ["text"],
					"sourceLabel": "Cloudflare Workers AI docs",
					"sourceUrl": "https://developers.cloudflare.com/workers-ai/"
				},
				{
					"id": "cohere-command-a",
					"name": "Cohere Command A",
					"aliases": [
						"command-a",
						"cohere-command-a",
						"command-a-03-2025",
						"cohere/command-a"
					],
					"contextWindow": 262144,
					"input": ["text"],
					"sourceLabel": "Cohere Command A docs",
					"sourceUrl": "https://docs.cohere.com/docs/command-a",
					"maxTokens": 8192
				},
				{
					"id": "deepseek-v4-flash",
					"name": "DeepSeek V4 Flash",
					"aliases": ["deepseek-v4-flash"],
					"contextWindow": 1e6,
					"maxTokens": 384e3,
					"input": ["text"],
					"reasoningEfforts": {
						"low": "low",
						"high": "high",
						"max": "max"
					},
					"sourceLabel": "DeepSeek API docs",
					"sourceUrl": "https://api-docs.deepseek.com/quick_start/pricing"
				},
				{
					"id": "deepseek-v4-flash-vision-exp",
					"name": "DeepSeek V4 Flash Vision Exp",
					"aliases": ["deepseek-v4-flash-vision-exp"],
					"contextWindow": 1e6,
					"maxTokens": 384e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"low": "low",
						"high": "high",
						"max": "max"
					},
					"sourceLabel": "DeepSeek API docs",
					"sourceUrl": "https://api-docs.deepseek.com/quick_start/pricing"
				},
				{
					"id": "deepseek-v4-pro",
					"name": "DeepSeek V4 Pro",
					"aliases": ["deepseek-v4-pro"],
					"contextWindow": 1e6,
					"maxTokens": 384e3,
					"input": ["text"],
					"reasoningEfforts": {
						"high": "high",
						"max": "max"
					},
					"sourceLabel": "DeepSeek API docs",
					"sourceUrl": "https://api-docs.deepseek.com/quick_start/pricing"
				},
				{
					"id": "doubao-1-5-pro-32k",
					"name": "Doubao 1.5 Pro 32K",
					"aliases": [
						"doubao-1-5-pro-32k",
						"doubao-1.5-pro-32k",
						"doubao-1-5-pro-32k-250115"
					],
					"contextWindow": 131072,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "火山方舟模型列表",
					"sourceUrl": "https://www.volcengine.com/docs/82379/1799865"
				},
				{
					"id": "doubao-seed-1-6",
					"name": "Doubao Seed 1.6",
					"aliases": [
						"doubao-seed-1-6",
						"doubao-seed-1.6",
						"doubao-seed-1-6-250615"
					],
					"contextWindow": 262144,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"sourceLabel": "火山方舟模型列表",
					"sourceUrl": "https://www.volcengine.com/docs/82379/1799865"
				},
				{
					"id": "doubao-seed-1-6-vision",
					"name": "Doubao Seed 1.6 Vision",
					"aliases": ["doubao-seed-1-6-vision", "doubao-seed-1.6-vision"],
					"contextWindow": 262144,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"sourceLabel": "火山方舟模型列表",
					"sourceUrl": "https://www.volcengine.com/docs/82379/1799865"
				},
				{
					"id": "doubao-seed-1-8",
					"name": "Doubao Seed 1.8",
					"aliases": [
						"doubao-seed-1-8",
						"doubao-seed-1.8",
						"doubao-seed-1-8-251228"
					],
					"contextWindow": 262144,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"sourceLabel": "火山方舟模型列表",
					"sourceUrl": "https://www.volcengine.com/docs/82379/1799865"
				},
				{
					"id": "doubao-seed-2-0-code-preview",
					"name": "Doubao Seed 2.0 Code Preview",
					"aliases": ["doubao-seed-2-0-code-preview", "doubao-seed-2.0-code-preview"],
					"contextWindow": 262144,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"sourceLabel": "火山方舟模型列表",
					"sourceUrl": "https://www.volcengine.com/docs/82379/1799865"
				},
				{
					"id": "doubao-seed-character",
					"name": "Doubao Seed Character",
					"aliases": [
						"doubao-seed-character",
						"doubao-seed-character-260628",
						"doubao-seed-character-251128"
					],
					"contextWindow": 131072,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"sourceLabel": "火山方舟模型列表",
					"sourceUrl": "https://www.volcengine.com/docs/82379/1799865"
				},
				{
					"id": "fireworks-glm-5p2",
					"name": "Fireworks: GLM 5.2",
					"aliases": ["glm-5p2", "accounts/fireworks/models/glm-5p2"],
					"contextWindow": 1048575,
					"maxTokens": 131072,
					"input": ["text"],
					"reasoningEfforts": {
						"off": "none",
						"low": "high",
						"medium": "high",
						"high": "high",
						"max": "max"
					},
					"sourceLabel": "Fireworks model docs",
					"sourceUrl": "https://docs.fireworks.ai/guides/querying-models"
				},
				{
					"id": "fireworks-glm-5p2-fast",
					"name": "Fireworks: GLM 5.2 Fast",
					"aliases": ["glm-5p2-fast", "accounts/fireworks/routers/glm-5p2-fast"],
					"contextWindow": 1048575,
					"maxTokens": 131072,
					"input": ["text"],
					"reasoningEfforts": {
						"off": "none",
						"low": "high",
						"medium": "high",
						"high": "high",
						"max": "max"
					},
					"sourceLabel": "Fireworks model docs",
					"sourceUrl": "https://docs.fireworks.ai/guides/querying-models"
				},
				{
					"id": "fireworks-glm-5p3",
					"name": "Fireworks: GLM 5.3",
					"aliases": ["glm-5p3", "accounts/fireworks/models/glm-5p3"],
					"contextWindow": 1e6,
					"maxTokens": 131072,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"high": "high",
						"max": "max"
					},
					"sourceLabel": "Fireworks model docs",
					"sourceUrl": "https://docs.fireworks.ai/guides/querying-models"
				},
				{
					"id": "fireworks-glm-5p3-flash",
					"name": "Fireworks: GLM 5.3 Flash",
					"aliases": ["glm-5p3-flash", "accounts/fireworks/models/glm-5p3-flash"],
					"contextWindow": 1e6,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"high": "high",
						"max": "max"
					},
					"sourceLabel": "Fireworks model docs",
					"sourceUrl": "https://docs.fireworks.ai/guides/querying-models"
				},
				{
					"id": "fireworks-kimi-k2p6",
					"name": "Fireworks: Kimi K2.6",
					"aliases": ["kimi-k2p6", "accounts/fireworks/models/kimi-k2p6"],
					"contextWindow": 262e3,
					"maxTokens": 262e3,
					"input": ["text", "image"],
					"sourceLabel": "Fireworks model docs",
					"sourceUrl": "https://docs.fireworks.ai/guides/querying-models"
				},
				{
					"id": "fireworks-kimi-k2p7-code",
					"name": "Fireworks: Kimi K2.7 Code",
					"aliases": ["kimi-k2p7-code", "accounts/fireworks/models/kimi-k2p7-code"],
					"contextWindow": 262e3,
					"maxTokens": 262e3,
					"input": ["text", "image"],
					"sourceLabel": "Fireworks model docs",
					"sourceUrl": "https://docs.fireworks.ai/guides/querying-models"
				},
				{
					"id": "fireworks-kimi-k3-fast",
					"name": "Fireworks: Kimi K3 Fast",
					"aliases": ["kimi-k3-fast", "accounts/fireworks/routers/kimi-k3-fast"],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high",
						"max": "max"
					},
					"sourceLabel": "Fireworks model docs",
					"sourceUrl": "https://docs.fireworks.ai/guides/querying-models"
				},
				{
					"id": "fireworks-muse-glimmer-30b",
					"name": "Fireworks: Muse Glimmer 30B",
					"aliases": ["muse-glimmer-30b", "accounts/fireworks/models/muse-glimmer-30b"],
					"contextWindow": 131072,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"sourceLabel": "Fireworks model docs",
					"sourceUrl": "https://docs.fireworks.ai/guides/querying-models"
				},
				{
					"id": "fireworks-nemotron-3-ultra-nvfp4",
					"name": "Fireworks: Nemotron 3 Ultra 550B A55B",
					"aliases": ["nemotron-3-ultra-nvfp4", "accounts/fireworks/models/nemotron-3-ultra-nvfp4"],
					"contextWindow": 262144,
					"maxTokens": 128e3,
					"input": ["text"],
					"sourceLabel": "Fireworks model docs",
					"sourceUrl": "https://docs.fireworks.ai/guides/querying-models"
				},
				{
					"id": "fireworks-nemotron-lightning-3p5-30b-a3b",
					"name": "Fireworks: Nemotron 3.5 Lightning 30B A3B",
					"aliases": ["nemotron-lightning-3p5-30b-a3b", "accounts/fireworks/models/nemotron-lightning-3p5-30b-a3b"],
					"contextWindow": 262144,
					"maxTokens": 262144,
					"input": ["text"],
					"sourceLabel": "Fireworks model docs",
					"sourceUrl": "https://docs.fireworks.ai/guides/querying-models"
				},
				{
					"id": "fireworks-qwen3p7-plus",
					"name": "Fireworks: Qwen 3.7 Plus",
					"aliases": ["qwen3p7-plus", "accounts/fireworks/models/qwen3p7-plus"],
					"contextWindow": 262144,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "Fireworks model docs",
					"sourceUrl": "https://docs.fireworks.ai/guides/querying-models"
				},
				{
					"id": "fireworks-qwen3p8-2p4t-a95b",
					"name": "Fireworks: Qwen3.8 2.4T A95B",
					"aliases": ["qwen3p8-2p4t-a95b", "accounts/fireworks/models/qwen3p8-2p4t-a95b"],
					"contextWindow": 262144,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "Fireworks model docs",
					"sourceUrl": "https://docs.fireworks.ai/guides/querying-models"
				},
				{
					"id": "fireworks-qwen3p8-max",
					"name": "Fireworks: Qwen3.8 Max",
					"aliases": ["qwen3p8-max", "accounts/fireworks/models/qwen3p8-max"],
					"contextWindow": 262144,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "Fireworks model docs",
					"sourceUrl": "https://docs.fireworks.ai/guides/querying-models"
				},
				{
					"id": "github-copilot-mai-code-1-1-flash",
					"name": "GitHub Copilot: MAI-Code-1.1-Flash",
					"aliases": ["mai-code-1-1-flash"],
					"contextWindow": 256e3,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "GitHub Copilot docs",
					"sourceUrl": "https://docs.github.com/en/copilot"
				},
				{
					"id": "github-copilot-mai-code-1-flash-picker",
					"name": "GitHub Copilot: MAI-Code-1-Flash",
					"aliases": ["mai-code-1-flash-picker"],
					"contextWindow": 256e3,
					"maxTokens": 128e3,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "GitHub Copilot docs",
					"sourceUrl": "https://docs.github.com/en/copilot"
				},
				{
					"id": "google-deep-research-max-preview-04-2026",
					"name": "Google: Deep Research Max Preview (Apr-21-2026)",
					"aliases": ["deep-research-max-preview-04-2026"],
					"contextWindow": 131072,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "Google Gemini model docs",
					"sourceUrl": "https://ai.google.dev/gemini-api/docs/models"
				},
				{
					"id": "google-deep-research-preview-04-2026",
					"name": "Google: Deep Research Preview (Apr-21-2026)",
					"aliases": ["deep-research-preview-04-2026"],
					"contextWindow": 131072,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "Google Gemini model docs",
					"sourceUrl": "https://ai.google.dev/gemini-api/docs/models"
				},
				{
					"id": "google-gemini-2-5-computer-use-preview-10-2025",
					"name": "Google: Gemini 2.5 Computer Use Preview 10-2025",
					"aliases": ["gemini-2-5-computer-use-preview-10-2025"],
					"contextWindow": 131072,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "Google Gemini model docs",
					"sourceUrl": "https://ai.google.dev/gemini-api/docs/models"
				},
				{
					"id": "google-gemini-2-5-flash-lite",
					"name": "Google: Gemini 2.5 Flash-Lite",
					"aliases": [
						"gemini-2-5-flash-lite",
						"google/gemini-2.5-flash-lite",
						"google-gemini-2-5-flash-lite"
					],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "Google Gemini model docs",
					"sourceUrl": "https://ai.google.dev/gemini-api/docs/models"
				},
				{
					"id": "google-gemini-2.5-flash",
					"name": "Google Gemini 2.5 Flash",
					"aliases": [
						"gemini-2-5-flash",
						"google/gemini-2.5-flash",
						"google-gemini-2-5-flash"
					],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "DSH bundled pi-ai catalog",
					"sourceUrl": "https://github.com/deepseek-ai/deepseek-harness/tree/main/packages/llm/llm-pi-ai"
				},
				{
					"id": "google-gemini-2.5-pro",
					"name": "Google Gemini 2.5 Pro",
					"aliases": [
						"gemini-2-5-pro",
						"google/gemini-2.5-pro",
						"google-gemini-2-5-pro"
					],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "DSH bundled pi-ai catalog",
					"sourceUrl": "https://github.com/deepseek-ai/deepseek-harness/tree/main/packages/llm/llm-pi-ai"
				},
				{
					"id": "google-gemini-3-1-flash-lite",
					"name": "Google: Gemini 3.1 Flash Lite",
					"aliases": [
						"gemini-3-1-flash-lite",
						"google/gemini-3.1-flash-lite",
						"google-gemini-3-1-flash-lite"
					],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "Google Gemini model docs",
					"sourceUrl": "https://ai.google.dev/gemini-api/docs/models"
				},
				{
					"id": "google-gemini-3-1-flash-lite-image",
					"name": "Google: Nano Banana 2 Lite",
					"aliases": [
						"gemini-3-1-flash-lite-image",
						"google/gemini-3.1-flash-lite-image",
						"google-gemini-3-1-flash-lite-image"
					],
					"contextWindow": 65536,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "Google Gemini model docs",
					"sourceUrl": "https://ai.google.dev/gemini-api/docs/models"
				},
				{
					"id": "google-gemini-3-1-flash-lite-preview",
					"name": "Google: Gemini 3.1 Flash Lite Preview",
					"aliases": [
						"gemini-3-1-flash-lite-preview",
						"google/gemini-3.1-flash-lite-preview",
						"google-gemini-3-1-flash-lite-preview"
					],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "Google Gemini model docs",
					"sourceUrl": "https://ai.google.dev/gemini-api/docs/models"
				},
				{
					"id": "google-gemini-3-1-flash-live-preview",
					"name": "Google: Gemini 3.1 Flash Live Preview",
					"aliases": ["gemini-3-1-flash-live-preview"],
					"contextWindow": 131072,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "Google Gemini model docs",
					"sourceUrl": "https://ai.google.dev/gemini-api/docs/models"
				},
				{
					"id": "google-gemini-3-1-pro-preview",
					"name": "Google: Gemini 3.1 Pro Preview",
					"aliases": [
						"gemini-3-1-pro-preview",
						"google/gemini-3.1-pro-preview",
						"google-gemini-3-1-pro-preview"
					],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "LOW",
						"high": "HIGH"
					},
					"sourceLabel": "Google Gemini model docs",
					"sourceUrl": "https://ai.google.dev/gemini-api/docs/models"
				},
				{
					"id": "google-gemini-3-1-pro-preview-customtools",
					"name": "Google: Gemini 3.1 Pro Preview Custom Tools",
					"aliases": [
						"gemini-3-1-pro-preview-customtools",
						"google/gemini-3.1-pro-preview-customtools",
						"google-gemini-3-1-pro-preview-customtools"
					],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "LOW",
						"high": "HIGH"
					},
					"sourceLabel": "Google Gemini model docs",
					"sourceUrl": "https://ai.google.dev/gemini-api/docs/models"
				},
				{
					"id": "google-gemini-3-5-flash",
					"name": "Google: Gemini 3.5 Flash",
					"aliases": [
						"gemini-3-5-flash",
						"google/gemini-3.5-flash",
						"google-gemini-3-5-flash"
					],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "Google Gemini model docs",
					"sourceUrl": "https://ai.google.dev/gemini-api/docs/models"
				},
				{
					"id": "google-gemini-3-5-flash-lite",
					"name": "Google: Gemini 3.5 Flash Lite",
					"aliases": [
						"gemini-3-5-flash-lite",
						"google/gemini-3.5-flash-lite",
						"google-gemini-3-5-flash-lite"
					],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "Google Gemini model docs",
					"sourceUrl": "https://ai.google.dev/gemini-api/docs/models"
				},
				{
					"id": "google-gemini-3-7-flash",
					"name": "Google: Gemini 3.7 Flash",
					"aliases": [
						"gemini-3-7-flash",
						"google/gemini-3.7-flash",
						"google-gemini-3-7-flash"
					],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "Google Gemini model docs",
					"sourceUrl": "https://ai.google.dev/gemini-api/docs/models"
				},
				{
					"id": "google-gemini-3-8-flash",
					"name": "Google: Gemini 3.8 Flash",
					"aliases": [
						"gemini-3-8-flash",
						"google/gemini-3.8-flash",
						"google-gemini-3-8-flash"
					],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "Google Gemini model docs",
					"sourceUrl": "https://ai.google.dev/gemini-api/docs/models"
				},
				{
					"id": "google-gemini-3-flash-preview",
					"name": "Google: Gemini 3 Flash Preview",
					"aliases": [
						"gemini-3-flash-preview",
						"google/gemini-3-flash-preview",
						"google-gemini-3-flash-preview"
					],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "Google Gemini model docs",
					"sourceUrl": "https://ai.google.dev/gemini-api/docs/models"
				},
				{
					"id": "google-gemini-3.6-flash",
					"name": "Google Gemini 3.6 Flash",
					"aliases": [
						"gemini-3-6-flash",
						"google/gemini-3.6-flash",
						"google-gemini-3-6-flash"
					],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "Google Gemini model docs",
					"sourceUrl": "https://ai.google.dev/gemini-api/docs/models/gemini"
				},
				{
					"id": "google-gemini-flash-latest",
					"name": "Google: Gemini Flash Latest",
					"aliases": ["gemini-flash-latest"],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "Google Gemini model docs",
					"sourceUrl": "https://ai.google.dev/gemini-api/docs/models"
				},
				{
					"id": "google-gemini-flash-lite-latest",
					"name": "Google: Gemini Flash-Lite Latest",
					"aliases": ["gemini-flash-lite-latest"],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "Google Gemini model docs",
					"sourceUrl": "https://ai.google.dev/gemini-api/docs/models"
				},
				{
					"id": "google-gemma-4-26b-a4b-it",
					"name": "Google: Gemma 4 26B A4B IT",
					"aliases": [
						"gemma-4-26b-a4b-it",
						"google/gemma-4-26b-a4b-it",
						"google-gemma-4-26b-a4b-it",
						"google/gemma-4-26b-a4b-it:free"
					],
					"contextWindow": 262144,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"minimal": "MINIMAL",
						"high": "HIGH"
					},
					"sourceLabel": "Google Gemini model docs",
					"sourceUrl": "https://ai.google.dev/gemini-api/docs/models"
				},
				{
					"id": "google-gemma-4-31b-it",
					"name": "Google: Gemma 4 31B IT",
					"aliases": [
						"gemma-4-31b-it",
						"google/gemma-4-31b-it",
						"google-gemma-4-31b-it",
						"google/gemma-4-31b-it:free"
					],
					"contextWindow": 262144,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"minimal": "MINIMAL",
						"high": "HIGH"
					},
					"sourceLabel": "Google Gemini model docs",
					"sourceUrl": "https://ai.google.dev/gemini-api/docs/models"
				},
				{
					"id": "groq-llama-3-1-8b-instant",
					"name": "Groq: Llama 3.1 8B",
					"aliases": ["llama-3-1-8b-instant"],
					"contextWindow": 131072,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "Groq model docs",
					"sourceUrl": "https://console.groq.com/docs/models"
				},
				{
					"id": "groq-llama-3-3-70b-versatile",
					"name": "Groq: Llama 3.3 70B",
					"aliases": ["llama-3-3-70b-versatile"],
					"contextWindow": 131072,
					"maxTokens": 32768,
					"input": ["text"],
					"sourceLabel": "Groq model docs",
					"sourceUrl": "https://console.groq.com/docs/models"
				},
				{
					"id": "huggingface-deepseek-v3",
					"name": "Hugging Face: DeepSeek-V3",
					"aliases": ["deepseek-v3", "deepseek-ai/deepseek-v3"],
					"contextWindow": 64e3,
					"maxTokens": 8192,
					"input": ["text"],
					"sourceLabel": "Hugging Face router docs",
					"sourceUrl": "https://huggingface.co/docs/inference-providers/"
				},
				{
					"id": "huggingface-deepseek-v3-0324",
					"name": "Hugging Face: DeepSeek V3 0324",
					"aliases": ["deepseek-v3-0324", "deepseek-ai/deepseek-v3-0324"],
					"contextWindow": 163840,
					"maxTokens": 163840,
					"input": ["text"],
					"sourceLabel": "Hugging Face router docs",
					"sourceUrl": "https://huggingface.co/docs/inference-providers/"
				},
				{
					"id": "huggingface-deepseek-v3-1",
					"name": "Hugging Face: DeepSeek-V3.1",
					"aliases": ["deepseek-v3-1", "deepseek-ai/deepseek-v3-1"],
					"contextWindow": 131072,
					"maxTokens": 8192,
					"input": ["text"],
					"sourceLabel": "Hugging Face router docs",
					"sourceUrl": "https://huggingface.co/docs/inference-providers/"
				},
				{
					"id": "huggingface-glm-4-6v-flash",
					"name": "Hugging Face: GLM-4.6V-Flash",
					"aliases": ["glm-4-6v-flash", "zai-org/glm-4-6v-flash"],
					"contextWindow": 131072,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"sourceLabel": "Hugging Face router docs",
					"sourceUrl": "https://huggingface.co/docs/inference-providers/"
				},
				{
					"id": "huggingface-kimi-k2-instruct",
					"name": "Hugging Face: Kimi-K2-Instruct",
					"aliases": ["kimi-k2-instruct", "moonshotai/kimi-k2-instruct"],
					"contextWindow": 131072,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "Hugging Face router docs",
					"sourceUrl": "https://huggingface.co/docs/inference-providers/"
				},
				{
					"id": "huggingface-kimi-k2-instruct-0905",
					"name": "Hugging Face: Kimi-K2-Instruct-0905",
					"aliases": ["kimi-k2-instruct-0905", "moonshotai/kimi-k2-instruct-0905"],
					"contextWindow": 262144,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "Hugging Face router docs",
					"sourceUrl": "https://huggingface.co/docs/inference-providers/"
				},
				{
					"id": "huggingface-llama-3-1-8b-instruct",
					"name": "Hugging Face: Llama-3.1-8B-Instruct",
					"aliases": ["llama-3-1-8b-instruct", "meta-llama/llama-3-1-8b-instruct"],
					"contextWindow": 131072,
					"maxTokens": 4096,
					"input": ["text"],
					"sourceLabel": "Hugging Face router docs",
					"sourceUrl": "https://huggingface.co/docs/inference-providers/"
				},
				{
					"id": "huggingface-llama-3-3-70b-instruct",
					"name": "Hugging Face: Llama-3.3-70B-Instruct",
					"aliases": ["llama-3-3-70b-instruct", "meta-llama/llama-3-3-70b-instruct"],
					"contextWindow": 131072,
					"maxTokens": 4096,
					"input": ["text"],
					"sourceLabel": "Hugging Face router docs",
					"sourceUrl": "https://huggingface.co/docs/inference-providers/"
				},
				{
					"id": "huggingface-mimo-v2-flash",
					"name": "Hugging Face: MiMo-V2-Flash",
					"aliases": ["mimo-v2-flash", "xiaomimimo/mimo-v2-flash"],
					"contextWindow": 262144,
					"maxTokens": 4096,
					"input": ["text"],
					"sourceLabel": "Hugging Face router docs",
					"sourceUrl": "https://huggingface.co/docs/inference-providers/"
				},
				{
					"id": "huggingface-qwen2-5-coder-32b-instruct",
					"name": "Hugging Face: Qwen2.5-Coder-32B-Instruct",
					"aliases": ["qwen2-5-coder-32b-instruct", "qwen/qwen2-5-coder-32b-instruct"],
					"contextWindow": 131072,
					"maxTokens": 8192,
					"input": ["text"],
					"sourceLabel": "Hugging Face router docs",
					"sourceUrl": "https://huggingface.co/docs/inference-providers/"
				},
				{
					"id": "huggingface-qwen3-235b-a22b-instruct-2507",
					"name": "Hugging Face: Qwen3 235B-A22B Instruct 2507",
					"aliases": ["qwen3-235b-a22b-instruct-2507", "qwen/qwen3-235b-a22b-instruct-2507"],
					"contextWindow": 262144,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "Hugging Face router docs",
					"sourceUrl": "https://huggingface.co/docs/inference-providers/"
				},
				{
					"id": "huggingface-qwen3-coder-480b-a35b-instruct",
					"name": "Hugging Face: Qwen3-Coder-480B-A35B-Instruct",
					"aliases": ["qwen3-coder-480b-a35b-instruct", "qwen/qwen3-coder-480b-a35b-instruct"],
					"contextWindow": 262144,
					"maxTokens": 66536,
					"input": ["text"],
					"sourceLabel": "Hugging Face router docs",
					"sourceUrl": "https://huggingface.co/docs/inference-providers/"
				},
				{
					"id": "hunyuan-a13b",
					"name": "Hunyuan A13B",
					"aliases": ["hunyuan-a13b", "hunyuan-a13b-260112"],
					"contextWindow": 262144,
					"maxTokens": 32768,
					"input": ["text"],
					"sourceLabel": "腾讯混元产品概述",
					"sourceUrl": "https://cloud.tencent.com/document/product/1729/104753"
				},
				{
					"id": "hunyuan-t1-vision",
					"name": "Hunyuan T1 Vision",
					"aliases": ["hunyuan-t1-vision", "hunyuan-t1-vision-20250916"],
					"maxTokens": 20480,
					"input": ["text", "image"],
					"sourceLabel": "腾讯混元产品概述",
					"sourceUrl": "https://cloud.tencent.com/document/product/1729/104753"
				},
				{
					"id": "hunyuan-vision-1-5-instruct",
					"name": "Hunyuan Vision 1.5 Instruct",
					"aliases": ["hunyuan-vision-1-5-instruct", "hunyuan-vision-1.5-instruct"],
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "腾讯混元产品概述",
					"sourceUrl": "https://cloud.tencent.com/document/product/1729/104753"
				},
				{
					"id": "kimi-coding-k3",
					"name": "Kimi For Coding: Kimi K3",
					"aliases": ["k3"],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"high": "high",
						"max": "max"
					},
					"sourceLabel": "Kimi For Coding docs",
					"sourceUrl": "https://www.kimi.com/coding"
				},
				{
					"id": "kimi-coding-k3-256k",
					"name": "Kimi For Coding: Kimi K3-256K",
					"aliases": ["k3-256k"],
					"contextWindow": 262144,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"high": "high",
						"max": "max"
					},
					"sourceLabel": "Kimi For Coding docs",
					"sourceUrl": "https://www.kimi.com/coding"
				},
				{
					"id": "kimi-coding-kimi-for-coding",
					"name": "Kimi For Coding: Kimi K2.7 Code",
					"aliases": ["kimi-for-coding"],
					"contextWindow": 262144,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"sourceLabel": "Kimi For Coding docs",
					"sourceUrl": "https://www.kimi.com/coding"
				},
				{
					"id": "kimi-coding-kimi-for-coding-highspeed",
					"name": "Kimi For Coding: Kimi For Coding HighSpeed",
					"aliases": ["kimi-for-coding-highspeed"],
					"contextWindow": 262144,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"sourceLabel": "Kimi For Coding docs",
					"sourceUrl": "https://www.kimi.com/coding"
				},
				{
					"id": "minimax-m2.5",
					"name": "MiniMax M2.5",
					"aliases": ["minimax-m2-5"],
					"contextWindow": 196608,
					"maxTokens": 32768,
					"input": ["text"],
					"sourceLabel": "MiniMax model docs",
					"sourceUrl": "https://platform.minimax.io/docs/guides/models-text"
				},
				{
					"id": "minimax-m2.7",
					"name": "MiniMax M2.7",
					"aliases": ["minimax-m2-7"],
					"contextWindow": 204800,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "MiniMax model docs",
					"sourceUrl": "https://platform.minimax.io/docs/guides/models-text"
				},
				{
					"id": "minimax-m3",
					"name": "MiniMax M3",
					"aliases": ["minimax-m3"],
					"contextWindow": 1048576,
					"maxTokens": 512e3,
					"input": ["text", "image"],
					"sourceLabel": "MiniMax model docs",
					"sourceUrl": "https://platform.minimax.io/docs/guides/models-text"
				},
				{
					"id": "minimax-minimax-m2-7-highspeed",
					"name": "MiniMax: MiniMax-M2.7-highspeed",
					"aliases": ["minimax-m2-7-highspeed"],
					"contextWindow": 204800,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "MiniMax model docs",
					"sourceUrl": "https://platform.minimax.io/docs/guides/models-text"
				},
				{
					"id": "mistral-codestral-latest",
					"name": "Mistral: Codestral (latest)",
					"aliases": ["codestral-latest"],
					"contextWindow": 256e3,
					"maxTokens": 4096,
					"input": ["text"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-devstral-2512",
					"name": "Mistral: Devstral 2",
					"aliases": ["devstral-2512"],
					"contextWindow": 262144,
					"maxTokens": 262144,
					"input": ["text"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-devstral-latest",
					"name": "Mistral: Devstral 2",
					"aliases": ["devstral-latest"],
					"contextWindow": 262144,
					"maxTokens": 262144,
					"input": ["text"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-devstral-medium-2507",
					"name": "Mistral: Devstral Medium",
					"aliases": ["devstral-medium-2507"],
					"contextWindow": 128e3,
					"maxTokens": 128e3,
					"input": ["text"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-devstral-medium-latest",
					"name": "Mistral: Devstral 2 (latest)",
					"aliases": ["devstral-medium-latest"],
					"contextWindow": 262144,
					"maxTokens": 262144,
					"input": ["text"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-devstral-small-2505",
					"name": "Mistral: Devstral Small 2505",
					"aliases": ["devstral-small-2505"],
					"contextWindow": 128e3,
					"maxTokens": 128e3,
					"input": ["text"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-devstral-small-2507",
					"name": "Mistral: Devstral Small",
					"aliases": ["devstral-small-2507"],
					"contextWindow": 128e3,
					"maxTokens": 128e3,
					"input": ["text"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-labs-devstral-small-2512",
					"name": "Mistral: Devstral Small 2",
					"aliases": ["labs-devstral-small-2512"],
					"contextWindow": 256e3,
					"maxTokens": 256e3,
					"input": ["text", "image"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-magistral-medium-latest",
					"name": "Mistral: Magistral Medium (latest)",
					"aliases": ["magistral-medium-latest"],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-magistral-small",
					"name": "Mistral: Magistral Small",
					"aliases": ["magistral-small"],
					"contextWindow": 128e3,
					"maxTokens": 128e3,
					"input": ["text"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-ministral-3b-latest",
					"name": "Mistral: Ministral 3B (latest)",
					"aliases": ["ministral-3b-latest"],
					"contextWindow": 128e3,
					"maxTokens": 128e3,
					"input": ["text"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-ministral-8b-latest",
					"name": "Mistral: Ministral 8B (latest)",
					"aliases": ["ministral-8b-latest"],
					"contextWindow": 128e3,
					"maxTokens": 128e3,
					"input": ["text"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-mistral-large-2411",
					"name": "Mistral: Mistral Large 2.1",
					"aliases": ["mistral-large-2411"],
					"contextWindow": 131072,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-mistral-large-2512",
					"name": "Mistral: Mistral Large 3",
					"aliases": ["mistral-large-2512"],
					"contextWindow": 262144,
					"maxTokens": 262144,
					"input": ["text", "image"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-mistral-large-latest",
					"name": "Mistral: Mistral Large (latest)",
					"aliases": ["mistral-large-latest"],
					"contextWindow": 262144,
					"maxTokens": 262144,
					"input": ["text", "image"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-mistral-medium-2505",
					"name": "Mistral: Mistral Medium 3",
					"aliases": ["mistral-medium-2505"],
					"contextWindow": 131072,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-mistral-medium-2508",
					"name": "Mistral: Mistral Medium 3.1",
					"aliases": ["mistral-medium-2508"],
					"contextWindow": 262144,
					"maxTokens": 262144,
					"input": ["text", "image"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-mistral-medium-2604",
					"name": "Mistral: Mistral Medium 3.5",
					"aliases": ["mistral-medium-2604"],
					"contextWindow": 262144,
					"maxTokens": 262144,
					"input": ["text", "image"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-mistral-medium-3-5",
					"name": "Mistral: Mistral Medium 3.5",
					"aliases": ["mistral-medium-3-5"],
					"contextWindow": 262144,
					"maxTokens": 262144,
					"input": ["text", "image"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-mistral-medium-latest",
					"name": "Mistral: Mistral Medium (latest)",
					"aliases": ["mistral-medium-latest"],
					"contextWindow": 262144,
					"maxTokens": 262144,
					"input": ["text", "image"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-mistral-nemo",
					"name": "Mistral: Mistral Nemo",
					"aliases": ["mistral-nemo"],
					"contextWindow": 128e3,
					"maxTokens": 128e3,
					"input": ["text"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-mistral-small-2506",
					"name": "Mistral: Mistral Small 3.2",
					"aliases": ["mistral-small-2506"],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-mistral-small-2603",
					"name": "Mistral: Mistral Small 4",
					"aliases": ["mistral-small-2603"],
					"contextWindow": 256e3,
					"maxTokens": 256e3,
					"input": ["text", "image"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-mistral-small-latest",
					"name": "Mistral: Mistral Small (latest)",
					"aliases": ["mistral-small-latest"],
					"contextWindow": 256e3,
					"maxTokens": 256e3,
					"input": ["text", "image"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-open-mistral-7b",
					"name": "Mistral: Mistral 7B",
					"aliases": ["open-mistral-7b"],
					"contextWindow": 8e3,
					"maxTokens": 8e3,
					"input": ["text"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-open-mistral-nemo",
					"name": "Mistral: Open Mistral Nemo",
					"aliases": ["open-mistral-nemo"],
					"contextWindow": 128e3,
					"maxTokens": 128e3,
					"input": ["text"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-open-mixtral-8x22b",
					"name": "Mistral: Mixtral 8x22B",
					"aliases": ["open-mixtral-8x22b"],
					"contextWindow": 64e3,
					"maxTokens": 64e3,
					"input": ["text"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-open-mixtral-8x7b",
					"name": "Mistral: Mixtral 8x7B",
					"aliases": ["open-mixtral-8x7b"],
					"contextWindow": 32e3,
					"maxTokens": 32e3,
					"input": ["text"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-pixtral-12b",
					"name": "Mistral: Pixtral 12B",
					"aliases": ["pixtral-12b"],
					"contextWindow": 128e3,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-pixtral-large-latest",
					"name": "Mistral: Pixtral Large (latest)",
					"aliases": ["pixtral-large-latest"],
					"contextWindow": 128e3,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-voxtral-small-latest",
					"name": "Mistral: Voxtral Small (latest)",
					"aliases": ["voxtral-small-latest"],
					"contextWindow": 32e3,
					"maxTokens": 32e3,
					"input": ["text"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "mistral-zai-glm-5-2",
					"name": "Mistral: GLM-5.2",
					"aliases": ["zai-glm-5-2"],
					"contextWindow": 1e6,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "Mistral model docs",
					"sourceUrl": "https://docs.mistral.ai/getting-started/models/"
				},
				{
					"id": "moonshot-kimi-k2.5",
					"name": "Moonshot Kimi K2.5",
					"aliases": ["kimi-k2-5"],
					"contextWindow": 262144,
					"maxTokens": 262144,
					"input": ["text", "image"],
					"sourceLabel": "Moonshot model docs",
					"sourceUrl": "https://platform.moonshot.ai/docs/models"
				},
				{
					"id": "moonshot-kimi-k2.6",
					"name": "Moonshot Kimi K2.6",
					"aliases": ["kimi-k2-6"],
					"contextWindow": 262144,
					"maxTokens": 262144,
					"input": ["text", "image"],
					"sourceLabel": "Moonshot model docs",
					"sourceUrl": "https://platform.moonshot.ai/docs/models"
				},
				{
					"id": "moonshot-kimi-k2.7-code",
					"name": "Moonshot Kimi K2.7 Code",
					"aliases": ["kimi-k2-7-code"],
					"contextWindow": 262144,
					"maxTokens": 262144,
					"input": ["text", "image"],
					"sourceLabel": "Moonshot model docs",
					"sourceUrl": "https://platform.moonshot.ai/docs/models"
				},
				{
					"id": "moonshot-kimi-k3",
					"name": "Moonshot Kimi K3",
					"aliases": ["kimi-k3"],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"high": "high",
						"max": "max"
					},
					"sourceLabel": "Moonshot model docs",
					"sourceUrl": "https://platform.moonshot.ai/docs/models/kimi-k3"
				},
				{
					"id": "moonshotai-kimi-k2-0711-preview",
					"name": "Moonshot AI: Kimi K2 0711",
					"aliases": ["kimi-k2-0711-preview"],
					"contextWindow": 131072,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "Moonshot model docs",
					"sourceUrl": "https://platform.moonshot.ai/docs/models"
				},
				{
					"id": "moonshotai-kimi-k2-0905-preview",
					"name": "Moonshot AI: Kimi K2 0905",
					"aliases": ["kimi-k2-0905-preview"],
					"contextWindow": 262144,
					"maxTokens": 262144,
					"input": ["text"],
					"sourceLabel": "Moonshot model docs",
					"sourceUrl": "https://platform.moonshot.ai/docs/models"
				},
				{
					"id": "moonshotai-kimi-k2-7-code-highspeed",
					"name": "Moonshot AI: Kimi K2.7 Code HighSpeed",
					"aliases": ["kimi-k2-7-code-highspeed"],
					"contextWindow": 262144,
					"maxTokens": 262144,
					"input": ["text", "image"],
					"sourceLabel": "Moonshot model docs",
					"sourceUrl": "https://platform.moonshot.ai/docs/models"
				},
				{
					"id": "moonshotai-kimi-k2-thinking",
					"name": "Moonshot AI: Kimi K2 Thinking",
					"aliases": [
						"kimi-k2-thinking",
						"moonshotai/kimi-k2-thinking",
						"moonshotai-kimi-k2-thinking"
					],
					"contextWindow": 262144,
					"maxTokens": 262144,
					"input": ["text"],
					"sourceLabel": "Moonshot model docs",
					"sourceUrl": "https://platform.moonshot.ai/docs/models"
				},
				{
					"id": "moonshotai-kimi-k2-thinking-turbo",
					"name": "Moonshot AI: Kimi K2 Thinking Turbo",
					"aliases": ["kimi-k2-thinking-turbo"],
					"contextWindow": 262144,
					"maxTokens": 262144,
					"input": ["text"],
					"sourceLabel": "Moonshot model docs",
					"sourceUrl": "https://platform.moonshot.ai/docs/models"
				},
				{
					"id": "moonshotai-kimi-k2-turbo-preview",
					"name": "Moonshot AI: Kimi K2 Turbo",
					"aliases": ["kimi-k2-turbo-preview"],
					"contextWindow": 262144,
					"maxTokens": 262144,
					"input": ["text"],
					"sourceLabel": "Moonshot model docs",
					"sourceUrl": "https://platform.moonshot.ai/docs/models"
				},
				{
					"id": "nvidia-cosmos-reason2-8b",
					"name": "NVIDIA: Cosmos Reason2 8B",
					"aliases": ["cosmos-reason2-8b", "nvidia/cosmos-reason2-8b"],
					"contextWindow": 131072,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "NVIDIA NIM model docs",
					"sourceUrl": "https://docs.api.nvidia.com/"
				},
				{
					"id": "nvidia-gemma-3-4b-it",
					"name": "NVIDIA: Gemma 3 4B IT",
					"aliases": ["gemma-3-4b-it", "google/gemma-3-4b-it"],
					"contextWindow": 131072,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "NVIDIA NIM model docs",
					"sourceUrl": "https://docs.api.nvidia.com/"
				},
				{
					"id": "nvidia-llama-3-1-nemotron-70b-instruct",
					"name": "NVIDIA: Llama 3.1 Nemotron 70B Instruct",
					"aliases": ["llama-3-1-nemotron-70b-instruct", "nvidia/llama-3-1-nemotron-70b-instruct"],
					"contextWindow": 128e3,
					"maxTokens": 8192,
					"input": ["text"],
					"sourceLabel": "NVIDIA NIM model docs",
					"sourceUrl": "https://docs.api.nvidia.com/"
				},
				{
					"id": "nvidia-llama-3-1-nemotron-ultra-253b-v1",
					"name": "NVIDIA: Llama 3.1 Nemotron Ultra 253B",
					"aliases": ["llama-3-1-nemotron-ultra-253b-v1", "nvidia/llama-3-1-nemotron-ultra-253b-v1"],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "NVIDIA NIM model docs",
					"sourceUrl": "https://docs.api.nvidia.com/"
				},
				{
					"id": "nvidia-llama-3-2-11b-vision-instruct",
					"name": "NVIDIA: Llama 3.2 11b Vision Instruct",
					"aliases": ["llama-3-2-11b-vision-instruct", "meta/llama-3-2-11b-vision-instruct"],
					"contextWindow": 128e3,
					"maxTokens": 4096,
					"input": ["text", "image"],
					"sourceLabel": "NVIDIA NIM model docs",
					"sourceUrl": "https://docs.api.nvidia.com/"
				},
				{
					"id": "nvidia-llama-3-2-90b-vision-instruct",
					"name": "NVIDIA: Llama-3.2-90B-Vision-Instruct",
					"aliases": ["llama-3-2-90b-vision-instruct", "meta/llama-3-2-90b-vision-instruct"],
					"contextWindow": 128e3,
					"maxTokens": 8192,
					"input": ["text", "image"],
					"sourceLabel": "NVIDIA NIM model docs",
					"sourceUrl": "https://docs.api.nvidia.com/"
				},
				{
					"id": "nvidia-mistral-7b-instruct-v0-3",
					"name": "NVIDIA: Mistral-7B-Instruct-v0.3",
					"aliases": ["mistral-7b-instruct-v0-3", "mistralai/mistral-7b-instruct-v0-3"],
					"contextWindow": 65536,
					"maxTokens": 65536,
					"input": ["text"],
					"sourceLabel": "NVIDIA NIM model docs",
					"sourceUrl": "https://docs.api.nvidia.com/"
				},
				{
					"id": "nvidia-nemotron-3-5-lightning-30b-a3b",
					"name": "NVIDIA: Nemotron 3.5 Lightning 30B A3B",
					"aliases": ["nemotron-3-5-lightning-30b-a3b", "nvidia/nemotron-3-5-lightning-30b-a3b"],
					"contextWindow": 262144,
					"maxTokens": 262144,
					"input": ["text"],
					"sourceLabel": "NVIDIA NIM model docs",
					"sourceUrl": "https://docs.api.nvidia.com/"
				},
				{
					"id": "nvidia-nemotron-3-nano-omni-30b-a3b-reasoning",
					"name": "NVIDIA: Nemotron 3 Nano Omni",
					"aliases": [
						"nemotron-3-nano-omni-30b-a3b-reasoning",
						"nvidia/nemotron-3-nano-omni-30b-a3b-reasoning",
						"nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
						"nvidia-nemotron-3-nano-omni-30b-a3b-reasoning"
					],
					"contextWindow": 256e3,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "NVIDIA NIM model docs",
					"sourceUrl": "https://docs.api.nvidia.com/"
				},
				{
					"id": "openai-gpt-4",
					"name": "OpenAI: GPT-4",
					"aliases": [
						"gpt-4",
						"openai/gpt-4",
						"openai-gpt-4"
					],
					"contextWindow": 8192,
					"maxTokens": 8192,
					"input": ["text"],
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-4-1",
					"name": "OpenAI: GPT-4.1",
					"aliases": [
						"gpt-4-1",
						"openai/gpt-4.1",
						"openai-gpt-4-1"
					],
					"contextWindow": 1047576,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-4-1-mini",
					"name": "OpenAI: GPT-4.1 mini",
					"aliases": [
						"gpt-4-1-mini",
						"openai/gpt-4.1-mini",
						"openai-gpt-4-1-mini"
					],
					"contextWindow": 1047576,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-4-1-nano",
					"name": "OpenAI: GPT-4.1 nano",
					"aliases": [
						"gpt-4-1-nano",
						"openai/gpt-4.1-nano",
						"openai-gpt-4-1-nano"
					],
					"contextWindow": 1047576,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-4-turbo",
					"name": "OpenAI: GPT-4 Turbo",
					"aliases": ["gpt-4-turbo"],
					"contextWindow": 128e3,
					"maxTokens": 4096,
					"input": ["text", "image"],
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-4o",
					"name": "OpenAI: GPT-4o",
					"aliases": [
						"gpt-4o",
						"openai/gpt-4o",
						"openai-gpt-4o"
					],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-4o-2024-05-13",
					"name": "OpenAI: GPT-4o (2024-05-13)",
					"aliases": [
						"gpt-4o-2024-05-13",
						"openai/gpt-4o-2024-05-13",
						"openai-gpt-4o-2024-05-13"
					],
					"contextWindow": 128e3,
					"maxTokens": 4096,
					"input": ["text", "image"],
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-4o-2024-08-06",
					"name": "OpenAI: GPT-4o (2024-08-06)",
					"aliases": [
						"gpt-4o-2024-08-06",
						"openai/gpt-4o-2024-08-06",
						"openai-gpt-4o-2024-08-06"
					],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-4o-2024-11-20",
					"name": "OpenAI: GPT-4o (2024-11-20)",
					"aliases": [
						"gpt-4o-2024-11-20",
						"openai/gpt-4o-2024-11-20",
						"openai-gpt-4o-2024-11-20"
					],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-4o-mini",
					"name": "OpenAI: GPT-4o mini",
					"aliases": [
						"gpt-4o-mini",
						"openai/gpt-4o-mini",
						"openai-gpt-4o-mini"
					],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-5",
					"name": "OpenAI GPT-5",
					"aliases": [
						"gpt-5",
						"openai/gpt-5",
						"openai-gpt-5"
					],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"minimal": "minimal",
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "DSH bundled pi-ai catalog",
					"sourceUrl": "https://github.com/deepseek-ai/deepseek-harness/tree/main/packages/llm/llm-pi-ai"
				},
				{
					"id": "openai-gpt-5-1",
					"name": "OpenAI: GPT-5.1",
					"aliases": [
						"gpt-5-1",
						"openai/gpt-5.1",
						"openai-gpt-5-1"
					],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": "none",
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-5-2-chat-latest",
					"name": "OpenAI: GPT-5.2 Chat",
					"aliases": ["gpt-5-2-chat-latest"],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"medium": "medium",
						"xhigh": "xhigh"
					},
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-5-2-pro",
					"name": "OpenAI: GPT-5.2 Pro",
					"aliases": [
						"gpt-5-2-pro",
						"openai/gpt-5.2-pro",
						"openai-gpt-5-2-pro"
					],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh"
					},
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-5-3-chat-latest",
					"name": "OpenAI: GPT-5.3 Chat (latest)",
					"aliases": ["gpt-5-3-chat-latest"],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"xhigh": "xhigh"
					},
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-5-3-codex-spark",
					"name": "OpenAI: GPT-5.3 Codex Spark",
					"aliases": ["gpt-5-3-codex-spark"],
					"contextWindow": 128e3,
					"maxTokens": 32e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh"
					},
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-5-4-mini",
					"name": "OpenAI: GPT-5.4 mini",
					"aliases": [
						"gpt-5-4-mini",
						"openai/gpt-5.4-mini",
						"openai-gpt-5-4-mini"
					],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": "none",
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh"
					},
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-5-4-nano",
					"name": "OpenAI: GPT-5.4 nano",
					"aliases": [
						"gpt-5-4-nano",
						"openai/gpt-5.4-nano",
						"openai-gpt-5-4-nano"
					],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": "none",
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh"
					},
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-5-5-pro",
					"name": "OpenAI: GPT-5.5 Pro",
					"aliases": [
						"gpt-5-5-pro",
						"openai/gpt-5.5-pro",
						"openai-gpt-5-5-pro"
					],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh"
					},
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-5-chat-latest",
					"name": "OpenAI: GPT-5 Chat Latest",
					"aliases": ["gpt-5-chat-latest"],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-5-mini",
					"name": "OpenAI: GPT-5 Mini",
					"aliases": [
						"gpt-5-mini",
						"openai/gpt-5-mini",
						"openai-gpt-5-mini"
					],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"minimal": "minimal",
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-5-nano",
					"name": "OpenAI: GPT-5 Nano",
					"aliases": [
						"gpt-5-nano",
						"openai/gpt-5-nano",
						"openai-gpt-5-nano"
					],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"minimal": "minimal",
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-5-pro",
					"name": "OpenAI: GPT-5 Pro",
					"aliases": [
						"gpt-5-pro",
						"openai/gpt-5-pro",
						"openai-gpt-5-pro"
					],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"high": "high"
					},
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-5.2",
					"name": "OpenAI GPT-5.2",
					"aliases": [
						"gpt-5-2",
						"openai/gpt-5.2",
						"openai-gpt-5-2"
					],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": "none",
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh"
					},
					"sourceLabel": "DSH bundled pi-ai catalog",
					"sourceUrl": "https://github.com/deepseek-ai/deepseek-harness/tree/main/packages/llm/llm-pi-ai"
				},
				{
					"id": "openai-gpt-5.3-codex",
					"name": "OpenAI GPT-5.3 Codex",
					"aliases": [
						"gpt-5-3-codex",
						"openai/gpt-5.3-codex",
						"openai-gpt-5-3-codex"
					],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": "none",
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh"
					},
					"sourceLabel": "DSH bundled pi-ai catalog",
					"sourceUrl": "https://github.com/deepseek-ai/deepseek-harness/tree/main/packages/llm/llm-pi-ai"
				},
				{
					"id": "openai-gpt-5.4",
					"name": "OpenAI GPT-5.4",
					"aliases": ["gpt-5-4", "openai/gpt-5.4"],
					"contextWindow": 272e3,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": "none",
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh"
					},
					"sourceLabel": "DSH bundled pi-ai catalog",
					"sourceUrl": "https://github.com/deepseek-ai/deepseek-harness/tree/main/packages/llm/llm-pi-ai"
				},
				{
					"id": "openai-gpt-5.4-pro",
					"name": "OpenAI GPT-5.4 Pro",
					"aliases": [
						"gpt-5-4-pro",
						"openai/gpt-5.4-pro",
						"openai-gpt-5-4-pro"
					],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh"
					},
					"sourceLabel": "DSH bundled pi-ai catalog",
					"sourceUrl": "https://github.com/deepseek-ai/deepseek-harness/tree/main/packages/llm/llm-pi-ai"
				},
				{
					"id": "openai-gpt-5.5",
					"name": "OpenAI GPT-5.5",
					"aliases": ["gpt-5-5", "openai/gpt-5.5"],
					"contextWindow": 272e3,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": "none",
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh"
					},
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://developers.openai.com/api/docs/models/gpt-5.5"
				},
				{
					"id": "openai-gpt-5.6-luna",
					"name": "OpenAI GPT-5.6 Luna",
					"aliases": ["gpt-5-6-luna", "openai/gpt-5.6-luna"],
					"contextWindow": 272e3,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": "none",
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://developers.openai.com/api/docs/models/gpt-5.6-luna"
				},
				{
					"id": "openai-gpt-5.6-sol",
					"name": "OpenAI GPT-5.6 Sol",
					"aliases": ["gpt-5-6-sol", "openai/gpt-5.6-sol"],
					"contextWindow": 272e3,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": "none",
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://developers.openai.com/api/docs/models/gpt-5.6-sol"
				},
				{
					"id": "openai-gpt-5.6-terra",
					"name": "OpenAI GPT-5.6 Terra",
					"aliases": ["gpt-5-6-terra", "openai/gpt-5.6-terra"],
					"contextWindow": 272e3,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": "none",
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://developers.openai.com/api/docs/models/gpt-5.6-terra"
				},
				{
					"id": "openai-gpt-6-astra",
					"name": "OpenAI: GPT-6 Astra",
					"aliases": [
						"gpt-6-astra",
						"openai/gpt-6-astra",
						"openai-gpt-6-astra"
					],
					"contextWindow": 272e3,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-gpt-realtime-2-1",
					"name": "OpenAI: GPT-Realtime-2.1",
					"aliases": ["gpt-realtime-2-1"],
					"contextWindow": 128e3,
					"maxTokens": 32e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"minimal": "minimal",
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh"
					},
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-o1",
					"name": "OpenAI: o1",
					"aliases": ["o1"],
					"contextWindow": 2e5,
					"maxTokens": 1e5,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-o1-pro",
					"name": "OpenAI: o1-pro",
					"aliases": ["o1-pro"],
					"contextWindow": 2e5,
					"maxTokens": 1e5,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-o3",
					"name": "OpenAI o3",
					"aliases": [
						"o3",
						"openai/o3",
						"openai-o3"
					],
					"contextWindow": 2e5,
					"maxTokens": 1e5,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "DSH bundled pi-ai catalog",
					"sourceUrl": "https://github.com/deepseek-ai/deepseek-harness/tree/main/packages/llm/llm-pi-ai"
				},
				{
					"id": "openai-o3-mini",
					"name": "OpenAI o3-mini",
					"aliases": ["o3-mini"],
					"contextWindow": 2e5,
					"maxTokens": 1e5,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "DSH bundled pi-ai catalog",
					"sourceUrl": "https://github.com/deepseek-ai/deepseek-harness/tree/main/packages/llm/llm-pi-ai"
				},
				{
					"id": "openai-o3-pro",
					"name": "OpenAI: o3-pro",
					"aliases": [
						"o3-pro",
						"openai/o3-pro",
						"openai-o3-pro"
					],
					"contextWindow": 2e5,
					"maxTokens": 1e5,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenAI model docs",
					"sourceUrl": "https://platform.openai.com/docs/models"
				},
				{
					"id": "openai-o4-mini",
					"name": "OpenAI o4-mini",
					"aliases": ["o4-mini"],
					"contextWindow": 2e5,
					"maxTokens": 1e5,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "DSH bundled pi-ai catalog",
					"sourceUrl": "https://github.com/deepseek-ai/deepseek-harness/tree/main/packages/llm/llm-pi-ai"
				},
				{
					"id": "opencode-big-pickle",
					"name": "OpenCode Zen: Big Pickle",
					"aliases": ["big-pickle"],
					"contextWindow": 2e5,
					"maxTokens": 32e3,
					"input": ["text"],
					"sourceLabel": "OpenCode Zen docs",
					"sourceUrl": "https://opencode.ai/docs/"
				},
				{
					"id": "opencode-gemini-3-1-pro",
					"name": "OpenCode Zen: Gemini 3.1 Pro Preview",
					"aliases": ["gemini-3-1-pro"],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "LOW",
						"high": "HIGH"
					},
					"sourceLabel": "OpenCode Zen docs",
					"sourceUrl": "https://opencode.ai/docs/"
				},
				{
					"id": "opencode-gemini-3-flash",
					"name": "OpenCode Zen: Gemini 3 Flash",
					"aliases": ["gemini-3-flash"],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "OpenCode Zen docs",
					"sourceUrl": "https://opencode.ai/docs/"
				},
				{
					"id": "opencode-go-longcat-2-0",
					"name": "OpenCode Go: LongCat-2.0",
					"aliases": ["longcat-2-0"],
					"contextWindow": 1e6,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "OpenCode Go docs",
					"sourceUrl": "https://opencode.ai/docs/"
				},
				{
					"id": "opencode-go-muse-spark-1-2-contributor",
					"name": "OpenCode Go: Muse Spark 1.2 Contributor",
					"aliases": ["muse-spark-1-2-contributor"],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"minimal": "minimal",
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh"
					},
					"sourceLabel": "OpenCode Go docs",
					"sourceUrl": "https://opencode.ai/docs/"
				},
				{
					"id": "opencode-go-muse-spark-1-3-contributor",
					"name": "OpenCode Go: Muse Spark 1.3 Contributor",
					"aliases": ["muse-spark-1-3-contributor"],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"minimal": "minimal",
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh"
					},
					"sourceLabel": "OpenCode Go docs",
					"sourceUrl": "https://opencode.ai/docs/"
				},
				{
					"id": "opencode-go-omen-alpha",
					"name": "OpenCode Go: Omen Alpha",
					"aliases": ["omen-alpha"],
					"contextWindow": 5e5,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"high": "high"
					},
					"sourceLabel": "OpenCode Go docs",
					"sourceUrl": "https://opencode.ai/docs/"
				},
				{
					"id": "opencode-gpt-5-codex",
					"name": "OpenCode Zen: GPT-5 Codex",
					"aliases": ["gpt-5-codex"],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenCode Zen docs",
					"sourceUrl": "https://opencode.ai/docs/"
				},
				{
					"id": "opencode-ling-3-0-flash-fin-free",
					"name": "OpenCode Zen: Ling 3.0 Flash Fin Free",
					"aliases": ["ling-3-0-flash-fin-free"],
					"contextWindow": 262144,
					"maxTokens": 32768,
					"input": ["text"],
					"sourceLabel": "OpenCode Zen docs",
					"sourceUrl": "https://opencode.ai/docs/"
				},
				{
					"id": "opencode-mimo-v2-5-free",
					"name": "OpenCode Zen: MiMo V2.5 Free",
					"aliases": ["mimo-v2-5-free"],
					"contextWindow": 2e5,
					"maxTokens": 32e3,
					"input": ["text", "image"],
					"sourceLabel": "OpenCode Zen docs",
					"sourceUrl": "https://opencode.ai/docs/"
				},
				{
					"id": "opencode-muse-spark-1-2",
					"name": "OpenCode Zen: Muse Spark 1.2",
					"aliases": ["muse-spark-1-2"],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"minimal": "minimal",
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh"
					},
					"sourceLabel": "OpenCode Zen docs",
					"sourceUrl": "https://opencode.ai/docs/"
				},
				{
					"id": "opencode-muse-spark-1-2-contributor-free",
					"name": "OpenCode Zen: Muse Spark 1.2 Free",
					"aliases": ["muse-spark-1-2-contributor-free"],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"minimal": "minimal",
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh"
					},
					"sourceLabel": "OpenCode Zen docs",
					"sourceUrl": "https://opencode.ai/docs/"
				},
				{
					"id": "opencode-muse-spark-1-3",
					"name": "OpenCode Zen: Muse Spark 1.3",
					"aliases": ["muse-spark-1-3"],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"minimal": "minimal",
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "OpenCode Zen docs",
					"sourceUrl": "https://opencode.ai/docs/"
				},
				{
					"id": "opencode-muse-spark-1-3-contributor-free",
					"name": "OpenCode Zen: Muse Spark 1.3 Free",
					"aliases": ["muse-spark-1-3-contributor-free"],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"minimal": "minimal",
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh"
					},
					"sourceLabel": "OpenCode Zen docs",
					"sourceUrl": "https://opencode.ai/docs/"
				},
				{
					"id": "opencode-nemotron-3-5-lightning-free",
					"name": "OpenCode Zen: Nemotron 3.5 Lightning Free",
					"aliases": ["nemotron-3-5-lightning-free"],
					"contextWindow": 262144,
					"maxTokens": 262144,
					"input": ["text"],
					"sourceLabel": "OpenCode Zen docs",
					"sourceUrl": "https://opencode.ai/docs/"
				},
				{
					"id": "opencode-nemotron-3-ultra-free",
					"name": "OpenCode Zen: Nemotron 3 Ultra Free",
					"aliases": ["nemotron-3-ultra-free"],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text"],
					"sourceLabel": "OpenCode Zen docs",
					"sourceUrl": "https://opencode.ai/docs/"
				},
				{
					"id": "opencode-qwen3-5-plus",
					"name": "OpenCode Zen: Qwen3.5 Plus",
					"aliases": ["qwen3-5-plus"],
					"contextWindow": 262144,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "OpenCode Zen docs",
					"sourceUrl": "https://opencode.ai/docs/"
				},
				{
					"id": "openrouter-claude-3-haiku",
					"name": "OpenRouter: Anthropic: Claude 3 Haiku",
					"aliases": ["claude-3-haiku", "anthropic/claude-3-haiku"],
					"contextWindow": 2e5,
					"maxTokens": 4096,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-claude-opus-4",
					"name": "OpenRouter: Anthropic: Claude Opus 4",
					"aliases": ["claude-opus-4", "anthropic/claude-opus-4"],
					"contextWindow": 2e5,
					"maxTokens": 32e3,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-claude-opus-4-1",
					"name": "OpenRouter: Anthropic: Claude Opus 4.1",
					"aliases": ["claude-opus-4-1", "anthropic/claude-opus-4-1"],
					"contextWindow": 2e5,
					"maxTokens": 32e3,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-claude-sonnet-4",
					"name": "OpenRouter: Anthropic: Claude Sonnet 4",
					"aliases": ["claude-sonnet-4"],
					"contextWindow": 2e5,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-codestral-2508",
					"name": "OpenRouter: Mistral: Codestral 2508",
					"aliases": ["codestral-2508", "mistralai/codestral-2508"],
					"contextWindow": 256e3,
					"maxTokens": 204800,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-deepseek-chat",
					"name": "OpenRouter: DeepSeek: DeepSeek V3",
					"aliases": ["deepseek-chat", "deepseek/deepseek-chat"],
					"contextWindow": 163840,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-deepseek-chat-v3-0324",
					"name": "OpenRouter: DeepSeek: DeepSeek V3 0324",
					"aliases": ["deepseek-chat-v3-0324", "deepseek/deepseek-chat-v3-0324"],
					"contextWindow": 163840,
					"maxTokens": 147456,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-deepseek-chat-v3-1",
					"name": "OpenRouter: DeepSeek: DeepSeek V3.1",
					"aliases": ["deepseek-chat-v3-1", "deepseek/deepseek-chat-v3-1"],
					"contextWindow": 161e3,
					"maxTokens": 144900,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-deepseek-r1",
					"name": "OpenRouter: DeepSeek: R1",
					"aliases": ["deepseek-r1", "deepseek-ai/deepseek-r1"],
					"contextWindow": 64e3,
					"maxTokens": 32768,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-deepseek-r1-0528",
					"name": "OpenRouter: DeepSeek: R1 0528",
					"aliases": ["deepseek-r1-0528", "deepseek-ai/deepseek-r1-0528"],
					"contextWindow": 163840,
					"maxTokens": 163840,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-deepseek-v3-1-terminus",
					"name": "OpenRouter: DeepSeek: DeepSeek V3.1 Terminus",
					"aliases": ["deepseek-v3-1-terminus", "deepseek/deepseek-v3-1-terminus"],
					"contextWindow": 131072,
					"maxTokens": 32768,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-deepseek-v3-2-exp",
					"name": "OpenRouter: DeepSeek: DeepSeek V3.2 Exp",
					"aliases": ["deepseek-v3-2-exp", "deepseek/deepseek-v3-2-exp"],
					"contextWindow": 163840,
					"maxTokens": 65536,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gemini-2-5-pro-preview",
					"name": "OpenRouter: Google: Gemini 2.5 Pro Preview 06-05",
					"aliases": ["gemini-2-5-pro-preview", "google/gemini-2-5-pro-preview"],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gemini-2-5-pro-preview-05-06",
					"name": "OpenRouter: Google: Gemini 2.5 Pro Preview 05-06",
					"aliases": ["gemini-2-5-pro-preview-05-06", "google/gemini-2-5-pro-preview-05-06"],
					"contextWindow": 1048576,
					"maxTokens": 65535,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gemini-3-pro-image",
					"name": "OpenRouter: Google: Nano Banana Pro (Gemini 3 Pro Image)",
					"aliases": ["gemini-3-pro-image", "google/gemini-3-pro-image"],
					"contextWindow": 65536,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gemma-3-12b-it",
					"name": "OpenRouter: Google: Gemma 3 12B",
					"aliases": ["gemma-3-12b-it", "google/gemma-3-12b-it"],
					"contextWindow": 131072,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gemma-3-27b-it",
					"name": "OpenRouter: Google: Gemma 3 27B",
					"aliases": ["gemma-3-27b-it", "google/gemma-3-27b-it"],
					"contextWindow": 131072,
					"maxTokens": 117964,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-glm-4-5",
					"name": "OpenRouter: Z.ai: GLM 4.5",
					"aliases": ["glm-4-5", "zai-org/glm-4-5"],
					"contextWindow": 131072,
					"maxTokens": 98304,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-glm-4-5-air",
					"name": "OpenRouter: Z.ai: GLM 4.5 Air",
					"aliases": ["glm-4-5-air", "zai-org/glm-4-5-air"],
					"contextWindow": 131072,
					"maxTokens": 98304,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-glm-4-5v",
					"name": "OpenRouter: Z.ai: GLM 4.5V",
					"aliases": ["glm-4-5v", "zai-org/glm-4-5v"],
					"contextWindow": 65536,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-glm-4-6",
					"name": "OpenRouter: Z.ai: GLM 4.6",
					"aliases": ["glm-4-6", "zai-org/glm-4-6"],
					"contextWindow": 204800,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-glm-4-6v",
					"name": "OpenRouter: Z.ai: GLM 4.6V",
					"aliases": ["glm-4-6v"],
					"contextWindow": 128e3,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-glm-4-7-flash",
					"name": "OpenRouter: Z.ai: GLM 4.7 Flash",
					"aliases": ["glm-4-7-flash", "@cf/zai-org/glm-4-7-flash"],
					"contextWindow": 131072,
					"maxTokens": 131072,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-glm-5v-turbo",
					"name": "OpenRouter: Z.ai: GLM 5V Turbo",
					"aliases": ["glm-5v-turbo"],
					"contextWindow": 2e5,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gpt-3-5-turbo",
					"name": "OpenRouter: OpenAI: GPT-3.5 Turbo",
					"aliases": ["gpt-3-5-turbo", "openai/gpt-3-5-turbo"],
					"contextWindow": 16385,
					"maxTokens": 4096,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gpt-3-5-turbo-0613",
					"name": "OpenRouter: OpenAI: GPT-3.5 Turbo (older v0613)",
					"aliases": ["gpt-3-5-turbo-0613", "openai/gpt-3-5-turbo-0613"],
					"contextWindow": 4095,
					"maxTokens": 3685,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gpt-3-5-turbo-16k",
					"name": "OpenRouter: OpenAI: GPT-3.5 Turbo 16k",
					"aliases": ["gpt-3-5-turbo-16k", "openai/gpt-3-5-turbo-16k"],
					"contextWindow": 16385,
					"maxTokens": 4096,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gpt-4-turbo-preview",
					"name": "OpenRouter: OpenAI: GPT-4 Turbo Preview",
					"aliases": ["gpt-4-turbo-preview", "openai/gpt-4-turbo-preview"],
					"contextWindow": 128e3,
					"maxTokens": 4096,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gpt-4o-mini-2024-07-18",
					"name": "OpenRouter: OpenAI: GPT-4o-mini (2024-07-18)",
					"aliases": ["gpt-4o-mini-2024-07-18", "openai/gpt-4o-mini-2024-07-18"],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gpt-5-1-codex",
					"name": "OpenRouter: OpenAI: GPT-5.1-Codex",
					"aliases": ["gpt-5-1-codex"],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gpt-5-1-codex-max",
					"name": "OpenRouter: OpenAI: GPT-5.1-Codex-Max",
					"aliases": ["gpt-5-1-codex-max"],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gpt-5-1-codex-mini",
					"name": "OpenRouter: OpenAI: GPT-5.1-Codex-Mini",
					"aliases": ["gpt-5-1-codex-mini"],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gpt-5-2-chat",
					"name": "OpenRouter: OpenAI: GPT-5.2 Chat",
					"aliases": ["gpt-5-2-chat", "openai/gpt-5-2-chat"],
					"contextWindow": 128e3,
					"maxTokens": 32e3,
					"input": ["text", "image"],
					"reasoningEfforts": { "xhigh": "xhigh" },
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gpt-5-2-codex",
					"name": "OpenRouter: OpenAI: GPT-5.2-Codex",
					"aliases": ["gpt-5-2-codex"],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gpt-5-6-luna-pro",
					"name": "OpenRouter: OpenAI: GPT-5.6 Luna Pro",
					"aliases": ["gpt-5-6-luna-pro", "openai/gpt-5-6-luna-pro"],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": "none",
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gpt-5-6-sol-pro",
					"name": "OpenRouter: OpenAI: GPT-5.6 Sol Pro",
					"aliases": ["gpt-5-6-sol-pro", "openai/gpt-5-6-sol-pro"],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": "none",
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gpt-5-6-terra-pro",
					"name": "OpenRouter: OpenAI: GPT-5.6 Terra Pro",
					"aliases": ["gpt-5-6-terra-pro", "openai/gpt-5-6-terra-pro"],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": "none",
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gpt-6-astra-pro",
					"name": "OpenRouter: OpenAI: GPT-6 Astra Pro",
					"aliases": ["gpt-6-astra-pro", "openai/gpt-6-astra-pro"],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gpt-audio",
					"name": "OpenRouter: OpenAI: GPT Audio",
					"aliases": ["gpt-audio", "openai/gpt-audio"],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gpt-audio-mini",
					"name": "OpenRouter: OpenAI: GPT Audio Mini",
					"aliases": ["gpt-audio-mini", "openai/gpt-audio-mini"],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gpt-chat-latest",
					"name": "OpenRouter: OpenAI: GPT Chat Latest",
					"aliases": ["gpt-chat-latest", "openai/gpt-chat-latest"],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gpt-oss-120b",
					"name": "OpenRouter: OpenAI: gpt-oss-120b",
					"aliases": ["gpt-oss-120b", "@cf/openai/gpt-oss-120b"],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gpt-oss-20b",
					"name": "OpenRouter: OpenAI: gpt-oss-20b",
					"aliases": ["gpt-oss-20b", "@cf/openai/gpt-oss-20b"],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-gpt-oss-safeguard-20b",
					"name": "OpenRouter: OpenAI: gpt-oss-safeguard-20b",
					"aliases": ["gpt-oss-safeguard-20b", "openai/gpt-oss-safeguard-20b"],
					"contextWindow": 131072,
					"maxTokens": 65536,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-grok-4-20",
					"name": "OpenRouter: SpaceXAI: Grok 4.20",
					"aliases": ["grok-4-20", "x-ai/grok-4-20"],
					"contextWindow": 2e6,
					"maxTokens": 18e5,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-grok-build-0-1",
					"name": "OpenRouter: SpaceXAI: Grok Build 0.1",
					"aliases": ["grok-build-0-1"],
					"contextWindow": 256e3,
					"maxTokens": 256e3,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-hy3",
					"name": "OpenRouter: Tencent: Hy3",
					"aliases": ["hy3", "tencent/hy3"],
					"contextWindow": 262144,
					"maxTokens": 128e3,
					"input": ["text"],
					"reasoningEfforts": {
						"off": "none",
						"low": "low",
						"high": "high"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-hy3-preview",
					"name": "OpenRouter: Tencent: Hy3 preview",
					"aliases": ["hy3-preview", "tencent/hy3-preview"],
					"contextWindow": 262144,
					"maxTokens": 235929,
					"input": ["text"],
					"reasoningEfforts": {
						"off": "none",
						"low": "low",
						"high": "high"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-hy4-preview",
					"name": "OpenRouter: Tencent: Hy4 preview",
					"aliases": ["hy4-preview"],
					"contextWindow": 1024e3,
					"maxTokens": 64e3,
					"input": ["text"],
					"reasoningEfforts": {
						"off": "none",
						"high": "high"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-inkling",
					"name": "OpenRouter: Thinking Machines: Inkling",
					"aliases": ["inkling", "thinkingmachines/inkling"],
					"contextWindow": 524288,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-inkling-small",
					"name": "OpenRouter: Thinking Machines: Inkling Small",
					"aliases": ["inkling-small", "thinkingmachines/inkling-small"],
					"contextWindow": 524288,
					"maxTokens": 1048576,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-kimi-k2",
					"name": "OpenRouter: MoonshotAI: Kimi K2 0711",
					"aliases": ["kimi-k2", "moonshotai/kimi-k2"],
					"contextWindow": 131072,
					"maxTokens": 100352,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-kimi-k2-0905",
					"name": "OpenRouter: MoonshotAI: Kimi K2 0905",
					"aliases": ["kimi-k2-0905", "moonshotai/kimi-k2-0905"],
					"contextWindow": 262144,
					"maxTokens": 100352,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-laguna-s-2-1",
					"name": "OpenRouter: Poolside: Laguna S 2.1",
					"aliases": ["laguna-s-2-1", "poolside/laguna-s-2-1"],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-laguna-xs-2-1",
					"name": "OpenRouter: Poolside: Laguna XS 2.1",
					"aliases": ["laguna-xs-2-1", "poolside/laguna-xs-2-1"],
					"contextWindow": 262144,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-ling-3-0-flash",
					"name": "OpenRouter: inclusionAI: Ling 3.0 Flash",
					"aliases": ["ling-3-0-flash", "inclusionai/ling-3-0-flash"],
					"contextWindow": 262144,
					"maxTokens": 32768,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-ling-3-0-flash-fin",
					"name": "OpenRouter: inclusionAI: Ling 3.0 Flash Fin",
					"aliases": ["ling-3-0-flash-fin", "inclusionai/ling-3-0-flash-fin"],
					"contextWindow": 262144,
					"maxTokens": 235929,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-minimax-m1",
					"name": "OpenRouter: MiniMax: MiniMax M1",
					"aliases": ["minimax-m1", "minimax/minimax-m1"],
					"contextWindow": 1e6,
					"maxTokens": 4e4,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-minimax-m2",
					"name": "OpenRouter: MiniMax: MiniMax M2",
					"aliases": ["minimax-m2", "minimaxai/minimax-m2"],
					"contextWindow": 204800,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-minimax-m2-1",
					"name": "OpenRouter: MiniMax: MiniMax M2.1",
					"aliases": ["minimax-m2-1", "minimaxai/minimax-m2-1"],
					"contextWindow": 204800,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-ministral-14b-2512",
					"name": "OpenRouter: Mistral: Ministral 3 14B 2512",
					"aliases": ["ministral-14b-2512", "mistralai/ministral-14b-2512"],
					"contextWindow": 262144,
					"maxTokens": 209715,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-ministral-3b-2512",
					"name": "OpenRouter: Mistral: Ministral 3 3B 2512",
					"aliases": ["ministral-3b-2512", "mistralai/ministral-3b-2512"],
					"contextWindow": 131072,
					"maxTokens": 104857,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-ministral-8b-2512",
					"name": "OpenRouter: Mistral: Ministral 3 8B 2512",
					"aliases": ["ministral-8b-2512", "mistralai/ministral-8b-2512"],
					"contextWindow": 262144,
					"maxTokens": 209715,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-mistral-large",
					"name": "OpenRouter: Mistral Large",
					"aliases": ["mistral-large", "mistralai/mistral-large"],
					"contextWindow": 128e3,
					"maxTokens": 102400,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-mistral-large-2407",
					"name": "OpenRouter: Mistral Large 2407",
					"aliases": ["mistral-large-2407", "mistralai/mistral-large-2407"],
					"contextWindow": 131072,
					"maxTokens": 104857,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-mistral-medium-3",
					"name": "OpenRouter: Mistral: Mistral Medium 3",
					"aliases": ["mistral-medium-3", "mistralai/mistral-medium-3"],
					"contextWindow": 131072,
					"maxTokens": 104857,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-mistral-medium-3-1",
					"name": "OpenRouter: Mistral: Mistral Medium 3.1",
					"aliases": ["mistral-medium-3-1", "mistralai/mistral-medium-3-1"],
					"contextWindow": 131072,
					"maxTokens": 104857,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-mistral-saba",
					"name": "OpenRouter: Mistral: Saba",
					"aliases": ["mistral-saba", "mistralai/mistral-saba"],
					"contextWindow": 32768,
					"maxTokens": 26214,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-mistral-small-3-2-24b-instruct",
					"name": "OpenRouter: Mistral: Mistral Small 3.2 24B",
					"aliases": ["mistral-small-3-2-24b-instruct", "mistralai/mistral-small-3-2-24b-instruct"],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-mixtral-8x22b-instruct",
					"name": "OpenRouter: Mistral: Mixtral 8x22B Instruct",
					"aliases": ["mixtral-8x22b-instruct", "mistralai/mixtral-8x22b-instruct"],
					"contextWindow": 65536,
					"maxTokens": 52428,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-nemotron-3-5-lightning",
					"name": "OpenRouter: NVIDIA: Nemotron 3.5 Lightning",
					"aliases": ["nemotron-3-5-lightning", "nvidia/nemotron-3-5-lightning"],
					"contextWindow": 262144,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-nemotron-3-nano-30b-a3b",
					"name": "OpenRouter: NVIDIA: Nemotron 3 Nano 30B A3B",
					"aliases": ["nemotron-3-nano-30b-a3b", "nvidia/nemotron-3-nano-30b-a3b"],
					"contextWindow": 262144,
					"maxTokens": 235929,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-nemotron-3-super-120b-a12b",
					"name": "OpenRouter: NVIDIA: Nemotron 3 Super",
					"aliases": ["nemotron-3-super-120b-a12b", "nvidia/nemotron-3-super-120b-a12b"],
					"contextWindow": 262144,
					"maxTokens": 262144,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-nemotron-3-ultra-550b-a55b",
					"name": "OpenRouter: NVIDIA: Nemotron 3 Ultra",
					"aliases": ["nemotron-3-ultra-550b-a55b", "nvidia/nemotron-3-ultra-550b-a55b"],
					"contextWindow": 512300,
					"maxTokens": 512300,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-o3-mini-high",
					"name": "OpenRouter: OpenAI: o3 Mini High",
					"aliases": ["o3-mini-high", "openai/o3-mini-high"],
					"contextWindow": 2e5,
					"maxTokens": 1e5,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"high": "high"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-o4-mini-high",
					"name": "OpenRouter: OpenAI: o4 Mini High",
					"aliases": ["o4-mini-high", "openai/o4-mini-high"],
					"contextWindow": 2e5,
					"maxTokens": 1e5,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"high": "high"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen-2-5-72b-instruct",
					"name": "OpenRouter: Qwen2.5 72B Instruct",
					"aliases": ["qwen-2-5-72b-instruct", "qwen/qwen-2-5-72b-instruct"],
					"contextWindow": 32768,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen-2-5-7b-instruct",
					"name": "OpenRouter: Qwen: Qwen2.5 7B Instruct",
					"aliases": ["qwen-2-5-7b-instruct", "qwen/qwen-2-5-7b-instruct"],
					"contextWindow": 32768,
					"maxTokens": 29491,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen-plus",
					"name": "OpenRouter: Qwen: Qwen-Plus",
					"aliases": ["qwen-plus", "qwen/qwen-plus"],
					"contextWindow": 1e6,
					"maxTokens": 32768,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen-plus-2025-07-28",
					"name": "OpenRouter: Qwen: Qwen Plus 0728",
					"aliases": ["qwen-plus-2025-07-28", "qwen/qwen-plus-2025-07-28"],
					"contextWindow": 1e6,
					"maxTokens": 32768,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-14b",
					"name": "OpenRouter: Qwen: Qwen3 14B",
					"aliases": ["qwen3-14b", "qwen/qwen3-14b"],
					"contextWindow": 40960,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-235b-a22b",
					"name": "OpenRouter: Qwen: Qwen3 235B A22B",
					"aliases": ["qwen3-235b-a22b", "qwen/qwen3-235b-a22b"],
					"contextWindow": 40960,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-235b-a22b-2507",
					"name": "OpenRouter: Qwen: Qwen3 235B A22B Instruct 2507",
					"aliases": ["qwen3-235b-a22b-2507", "qwen/qwen3-235b-a22b-2507"],
					"contextWindow": 262144,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-235b-a22b-thinking-2507",
					"name": "OpenRouter: Qwen: Qwen3 235B A22B Thinking 2507",
					"aliases": ["qwen3-235b-a22b-thinking-2507", "qwen/qwen3-235b-a22b-thinking-2507"],
					"contextWindow": 262144,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-30b-a3b",
					"name": "OpenRouter: Qwen: Qwen3 30B A3B",
					"aliases": ["qwen3-30b-a3b", "qwen/qwen3-30b-a3b"],
					"contextWindow": 40960,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-30b-a3b-instruct-2507",
					"name": "OpenRouter: Qwen: Qwen3 30B A3B Instruct 2507",
					"aliases": ["qwen3-30b-a3b-instruct-2507", "qwen/qwen3-30b-a3b-instruct-2507"],
					"contextWindow": 128e3,
					"maxTokens": 32e3,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-30b-a3b-thinking-2507",
					"name": "OpenRouter: Qwen: Qwen3 30B A3B Thinking 2507",
					"aliases": ["qwen3-30b-a3b-thinking-2507", "qwen/qwen3-30b-a3b-thinking-2507"],
					"contextWindow": 81920,
					"maxTokens": 32768,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-32b",
					"name": "OpenRouter: Qwen: Qwen3 32B",
					"aliases": ["qwen3-32b", "qwen/qwen3-32b"],
					"contextWindow": 131072,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-5-122b-a10b",
					"name": "OpenRouter: Qwen: Qwen3.5-122B-A10B",
					"aliases": ["qwen3-5-122b-a10b", "qwen/qwen3-5-122b-a10b"],
					"contextWindow": 262144,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-5-27b",
					"name": "OpenRouter: Qwen: Qwen3.5-27B",
					"aliases": ["qwen3-5-27b", "qwen/qwen3-5-27b"],
					"contextWindow": 262144,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-5-35b-a3b",
					"name": "OpenRouter: Qwen: Qwen3.5-35B-A3B",
					"aliases": ["qwen3-5-35b-a3b", "qwen/qwen3-5-35b-a3b"],
					"contextWindow": 262144,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-5-397b-a17b",
					"name": "OpenRouter: Qwen: Qwen3.5 397B A17B",
					"aliases": ["qwen3-5-397b-a17b", "qwen/qwen3-5-397b-a17b"],
					"contextWindow": 262144,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": "none",
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-5-9b",
					"name": "OpenRouter: Qwen: Qwen3.5-9B",
					"aliases": ["qwen3-5-9b", "qwen/qwen3-5-9b"],
					"contextWindow": 262144,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-5-flash-02-23",
					"name": "OpenRouter: Qwen: Qwen3.5-Flash",
					"aliases": ["qwen3-5-flash-02-23", "qwen/qwen3-5-flash-02-23"],
					"contextWindow": 1e6,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-5-plus-02-15",
					"name": "OpenRouter: Qwen: Qwen3.5 Plus 2026-02-15",
					"aliases": ["qwen3-5-plus-02-15", "qwen/qwen3-5-plus-02-15"],
					"contextWindow": 1e6,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-5-plus-20260420",
					"name": "OpenRouter: Qwen: Qwen3.5 Plus 2026-04-20",
					"aliases": ["qwen3-5-plus-20260420", "qwen/qwen3-5-plus-20260420"],
					"contextWindow": 1e6,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-6-27b",
					"name": "OpenRouter: Qwen: Qwen3.6 27B",
					"aliases": ["qwen3-6-27b", "qwen/qwen3-6-27b"],
					"contextWindow": 131072,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": "none",
						"high": "default"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-6-35b-a3b",
					"name": "OpenRouter: Qwen: Qwen3.6 35B A3B",
					"aliases": ["qwen3-6-35b-a3b", "qwen/qwen3-6-35b-a3b"],
					"contextWindow": 262144,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-6-max-preview",
					"name": "OpenRouter: Qwen: Qwen3.6 Max Preview",
					"aliases": ["qwen3-6-max-preview", "qwen/qwen3-6-max-preview"],
					"contextWindow": 262144,
					"maxTokens": 65536,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-7-flash",
					"name": "OpenRouter: Qwen: Qwen3.7 Flash",
					"aliases": ["qwen3-7-flash", "qwen/qwen3-7-flash"],
					"contextWindow": 1e6,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-8-2-4t-a95b",
					"name": "OpenRouter: Qwen: Qwen3.8 2.4T A95B",
					"aliases": ["qwen3-8-2-4t-a95b", "qwen/qwen3-8-2-4t-a95b"],
					"contextWindow": 262144,
					"maxTokens": 131072,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"xhigh": "xhigh"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-8-27b",
					"name": "OpenRouter: Qwen: Qwen3.8 27B",
					"aliases": ["qwen3-8-27b", "@cf/qwen/qwen3-8-27b"],
					"contextWindow": 262144,
					"maxTokens": 262144,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"xhigh": "xhigh"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-8-max-0902",
					"name": "OpenRouter: Qwen: Qwen3.8 Max (0902)",
					"aliases": ["qwen3-8-max-0902", "qwen/qwen3-8-max-0902"],
					"contextWindow": 1e6,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"minimal": "minimal",
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-8b",
					"name": "OpenRouter: Qwen: Qwen3 8B",
					"aliases": ["qwen3-8b", "qwen/qwen3-8b"],
					"contextWindow": 131072,
					"maxTokens": 8192,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-coder",
					"name": "OpenRouter: Qwen: Qwen3 Coder 480B A35B",
					"aliases": ["qwen3-coder", "qwen/qwen3-coder"],
					"contextWindow": 262144,
					"maxTokens": 65536,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-coder-30b-a3b-instruct",
					"name": "OpenRouter: Qwen: Qwen3 Coder 30B A3B Instruct",
					"aliases": ["qwen3-coder-30b-a3b-instruct", "qwen/qwen3-coder-30b-a3b-instruct"],
					"contextWindow": 262144,
					"maxTokens": 65536,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-coder-flash",
					"name": "OpenRouter: Qwen: Qwen3 Coder Flash",
					"aliases": ["qwen3-coder-flash", "qwen/qwen3-coder-flash"],
					"contextWindow": 1e6,
					"maxTokens": 65536,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-coder-next",
					"name": "OpenRouter: Qwen: Qwen3 Coder Next",
					"aliases": ["qwen3-coder-next", "qwen/qwen3-coder-next"],
					"contextWindow": 262144,
					"maxTokens": 65536,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-coder-plus",
					"name": "OpenRouter: Qwen: Qwen3 Coder Plus",
					"aliases": ["qwen3-coder-plus", "qwen/qwen3-coder-plus"],
					"contextWindow": 1e6,
					"maxTokens": 65536,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-max",
					"name": "OpenRouter: Qwen: Qwen3 Max",
					"aliases": ["qwen3-max", "qwen/qwen3-max"],
					"contextWindow": 262144,
					"maxTokens": 65536,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-max-thinking",
					"name": "OpenRouter: Qwen: Qwen3 Max Thinking",
					"aliases": ["qwen3-max-thinking", "qwen/qwen3-max-thinking"],
					"contextWindow": 262144,
					"maxTokens": 65536,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-next-80b-a3b-instruct",
					"name": "OpenRouter: Qwen: Qwen3 Next 80B A3B Instruct",
					"aliases": ["qwen3-next-80b-a3b-instruct", "qwen/qwen3-next-80b-a3b-instruct"],
					"contextWindow": 262144,
					"maxTokens": 66536,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-next-80b-a3b-thinking",
					"name": "OpenRouter: Qwen: Qwen3 Next 80B A3B Thinking",
					"aliases": ["qwen3-next-80b-a3b-thinking", "qwen/qwen3-next-80b-a3b-thinking"],
					"contextWindow": 262144,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-vl-235b-a22b-instruct",
					"name": "OpenRouter: Qwen: Qwen3 VL 235B A22B Instruct",
					"aliases": ["qwen3-vl-235b-a22b-instruct", "qwen/qwen3-vl-235b-a22b-instruct"],
					"contextWindow": 131072,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-vl-235b-a22b-thinking",
					"name": "OpenRouter: Qwen: Qwen3 VL 235B A22B Thinking",
					"aliases": ["qwen3-vl-235b-a22b-thinking", "qwen/qwen3-vl-235b-a22b-thinking"],
					"contextWindow": 131072,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-vl-30b-a3b-instruct",
					"name": "OpenRouter: Qwen: Qwen3 VL 30B A3B Instruct",
					"aliases": ["qwen3-vl-30b-a3b-instruct", "qwen/qwen3-vl-30b-a3b-instruct"],
					"contextWindow": 262144,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-vl-30b-a3b-thinking",
					"name": "OpenRouter: Qwen: Qwen3 VL 30B A3B Thinking",
					"aliases": ["qwen3-vl-30b-a3b-thinking", "qwen/qwen3-vl-30b-a3b-thinking"],
					"contextWindow": 131072,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-vl-32b-instruct",
					"name": "OpenRouter: Qwen: Qwen3 VL 32B Instruct",
					"aliases": ["qwen3-vl-32b-instruct", "qwen/qwen3-vl-32b-instruct"],
					"contextWindow": 131072,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-vl-8b-instruct",
					"name": "OpenRouter: Qwen: Qwen3 VL 8B Instruct",
					"aliases": ["qwen3-vl-8b-instruct", "qwen/qwen3-vl-8b-instruct"],
					"contextWindow": 131072,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-qwen3-vl-8b-thinking",
					"name": "OpenRouter: Qwen: Qwen3 VL 8B Thinking",
					"aliases": ["qwen3-vl-8b-thinking", "qwen/qwen3-vl-8b-thinking"],
					"contextWindow": 131072,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-solar-pro-3",
					"name": "OpenRouter: Upstage: Solar Pro 3",
					"aliases": ["solar-pro-3", "upstage/solar-pro-3"],
					"contextWindow": 131072,
					"maxTokens": 117964,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-solar-pro4",
					"name": "OpenRouter: Upstage: Solar Pro 4",
					"aliases": ["solar-pro4", "upstage/solar-pro4"],
					"contextWindow": 524288,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-step-3-5-flash",
					"name": "OpenRouter: StepFun: Step 3.5 Flash",
					"aliases": ["step-3-5-flash", "stepfun-ai/step-3-5-flash"],
					"contextWindow": 262144,
					"maxTokens": 256e3,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-step-3-7-flash",
					"name": "OpenRouter: StepFun: Step 3.7 Flash",
					"aliases": ["step-3-7-flash", "stepfun-ai/step-3-7-flash"],
					"contextWindow": 262144,
					"maxTokens": 256e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "openrouter-voxtral-small-24b-2507",
					"name": "OpenRouter: Mistral: Voxtral Small 24B 2507",
					"aliases": ["voxtral-small-24b-2507", "mistralai/voxtral-small-24b-2507"],
					"contextWindow": 32768,
					"maxTokens": 26214,
					"input": ["text"],
					"sourceLabel": "OpenRouter models",
					"sourceUrl": "https://openrouter.ai/models"
				},
				{
					"id": "perplexity-sonar",
					"name": "Perplexity Sonar",
					"aliases": [
						"sonar",
						"perplexity-sonar",
						"perplexity/sonar"
					],
					"contextWindow": 131072,
					"input": ["text"],
					"sourceLabel": "Perplexity model cards",
					"sourceUrl": "https://docs.perplexity.ai/models/model-cards",
					"maxTokens": 114364
				},
				{
					"id": "perplexity-sonar-pro",
					"name": "Perplexity Sonar Pro",
					"aliases": [
						"sonar-pro",
						"perplexity-sonar-pro",
						"perplexity/sonar-pro"
					],
					"contextWindow": 204800,
					"input": ["text"],
					"sourceLabel": "Perplexity model cards",
					"sourceUrl": "https://docs.perplexity.ai/models/model-cards",
					"maxTokens": 8e3
				},
				{
					"id": "perplexity-sonar-pro-search",
					"name": "Perplexity Sonar Pro Search",
					"aliases": [
						"sonar-pro-search",
						"perplexity-sonar-pro-search",
						"perplexity/sonar-pro-search"
					],
					"contextWindow": 204800,
					"input": ["text"],
					"sourceLabel": "Perplexity model cards",
					"sourceUrl": "https://docs.perplexity.ai/models/model-cards",
					"maxTokens": 8e3
				},
				{
					"id": "perplexity-sonar-reasoning-pro",
					"name": "Perplexity Sonar Reasoning Pro",
					"aliases": [
						"sonar-reasoning-pro",
						"perplexity-sonar-reasoning-pro",
						"perplexity/sonar-reasoning-pro"
					],
					"contextWindow": 131072,
					"input": ["text"],
					"sourceLabel": "Perplexity model cards",
					"sourceUrl": "https://docs.perplexity.ai/models/model-cards",
					"maxTokens": 115200
				},
				{
					"id": "qwen-qwen3.6-flash",
					"name": "Qwen 3.6 Flash",
					"aliases": [
						"qwen3-6-flash",
						"qwen/qwen3.6-flash",
						"qwen-qwen3-6-flash"
					],
					"contextWindow": 1e6,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "DSH bundled pi-ai catalog",
					"sourceUrl": "https://github.com/deepseek-ai/deepseek-harness/tree/main/packages/llm/llm-pi-ai"
				},
				{
					"id": "qwen-qwen3.6-plus",
					"name": "Qwen 3.6 Plus",
					"aliases": [
						"qwen3-6-plus",
						"qwen/qwen3.6-plus",
						"qwen-qwen3-6-plus"
					],
					"contextWindow": 1e6,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "DSH bundled pi-ai catalog",
					"sourceUrl": "https://github.com/deepseek-ai/deepseek-harness/tree/main/packages/llm/llm-pi-ai"
				},
				{
					"id": "qwen-qwen3.7-max",
					"name": "Qwen 3.7 Max",
					"aliases": [
						"qwen3-7-max",
						"qwen/qwen3.7-max",
						"qwen-qwen3-7-max"
					],
					"contextWindow": 1e6,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "DSH bundled pi-ai catalog",
					"sourceUrl": "https://github.com/deepseek-ai/deepseek-harness/tree/main/packages/llm/llm-pi-ai"
				},
				{
					"id": "qwen-qwen3.7-plus",
					"name": "Qwen 3.7 Plus",
					"aliases": [
						"qwen3-7-plus",
						"qwen/qwen3.7-plus",
						"qwen-qwen3-7-plus"
					],
					"contextWindow": 1e6,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "DSH bundled pi-ai catalog",
					"sourceUrl": "https://github.com/deepseek-ai/deepseek-harness/tree/main/packages/llm/llm-pi-ai"
				},
				{
					"id": "qwen-qwen3.8-max-preview",
					"name": "Qwen 3.8 Max Preview",
					"aliases": ["qwen3.8-max-preview", "qwen/qwen3.8-max-preview"],
					"contextWindow": 1e6,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"minimal": "minimal",
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh",
						"max": "max"
					},
					"sourceLabel": "DSH bundled pi-ai catalog",
					"sourceUrl": "https://github.com/deepseek-ai/deepseek-harness/tree/main/packages/llm/llm-pi-ai"
				},
				{
					"id": "qwen-token-plan-deepseek-v3-2",
					"name": "Qwen Token Plan: DeepSeek V3.2",
					"aliases": ["deepseek-v3-2"],
					"contextWindow": 131072,
					"maxTokens": 65536,
					"input": ["text"],
					"sourceLabel": "Qwen Token Plan docs",
					"sourceUrl": "https://www.alibabacloud.com/help/en/model-studio"
				},
				{
					"id": "qwen-token-plan-deepseek-v4-flash-0731",
					"name": "Qwen Token Plan: DeepSeek V4 Flash 0731",
					"aliases": ["deepseek-v4-flash-0731"],
					"contextWindow": 1e6,
					"maxTokens": 384e3,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"high": "high",
						"max": "max"
					},
					"sourceLabel": "Qwen Token Plan docs",
					"sourceUrl": "https://www.alibabacloud.com/help/en/model-studio"
				},
				{
					"id": "qwen-token-plan-deepseek-v4-pro-0813",
					"name": "Qwen Token Plan: DeepSeek V4 Pro 0813",
					"aliases": ["deepseek-v4-pro-0813"],
					"contextWindow": 1e6,
					"maxTokens": 384e3,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"high": "high",
						"max": "max"
					},
					"sourceLabel": "Qwen Token Plan docs",
					"sourceUrl": "https://www.alibabacloud.com/help/en/model-studio"
				},
				{
					"id": "qwen-token-plan-qwen3-8-flash",
					"name": "Qwen Token Plan: Qwen3.8 Flash",
					"aliases": ["qwen3-8-flash"],
					"contextWindow": 1e6,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"xhigh": "xhigh"
					},
					"sourceLabel": "Qwen Token Plan docs",
					"sourceUrl": "https://www.alibabacloud.com/help/en/model-studio"
				},
				{
					"id": "qwen-token-plan-qwen3-8-max",
					"name": "Qwen Token Plan: Qwen3.8 Max",
					"aliases": ["qwen3-8-max"],
					"contextWindow": 1e6,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"xhigh": "xhigh"
					},
					"sourceLabel": "Qwen Token Plan docs",
					"sourceUrl": "https://www.alibabacloud.com/help/en/model-studio"
				},
				{
					"id": "together-llama-3-3-70b-instruct-turbo",
					"name": "Together: Llama 3.3 70B",
					"aliases": ["llama-3-3-70b-instruct-turbo", "meta-llama/llama-3-3-70b-instruct-turbo"],
					"contextWindow": 131072,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "Together model docs",
					"sourceUrl": "https://docs.together.ai/docs/inference-models"
				},
				{
					"id": "together-qwen2-5-7b-instruct-turbo",
					"name": "Together: Qwen 2.5 7B Instruct Turbo",
					"aliases": ["qwen2-5-7b-instruct-turbo", "qwen/qwen2-5-7b-instruct-turbo"],
					"contextWindow": 32768,
					"maxTokens": 32768,
					"input": ["text"],
					"sourceLabel": "Together model docs",
					"sourceUrl": "https://docs.together.ai/docs/inference-models"
				},
				{
					"id": "xai-grok-4-3",
					"name": "xAI: Grok 4.3",
					"aliases": ["grok-4-3"],
					"contextWindow": 1e6,
					"maxTokens": 3e4,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": "none",
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "xAI model docs",
					"sourceUrl": "https://docs.x.ai/docs/models"
				},
				{
					"id": "xai-grok-4-6",
					"name": "xAI: Grok 4.6",
					"aliases": ["grok-4-6"],
					"contextWindow": 5e5,
					"maxTokens": 5e5,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high",
						"xhigh": "xhigh"
					},
					"sourceLabel": "xAI model docs",
					"sourceUrl": "https://docs.x.ai/docs/models"
				},
				{
					"id": "xai-grok-4.5",
					"name": "xAI Grok 4.5",
					"aliases": ["grok-4-5"],
					"contextWindow": 5e5,
					"maxTokens": 5e5,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "DSH bundled pi-ai catalog",
					"sourceUrl": "https://github.com/deepseek-ai/deepseek-harness/tree/main/packages/llm/llm-pi-ai"
				},
				{
					"id": "xiaomi-mimo-v2-5-pro-ultraspeed",
					"name": "Xiaomi: MiMo-V2.5-Pro-UltraSpeed",
					"aliases": ["mimo-v2-5-pro-ultraspeed"],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "Xiaomi MiMo repository",
					"sourceUrl": "https://github.com/XiaomiMiMo/MiMo"
				},
				{
					"id": "xiaomi-mimo-v2.5",
					"name": "Xiaomi MiMo V2.5",
					"aliases": [
						"mimo-v2-5",
						"xiaomi/mimo-v2.5",
						"xiaomi-mimo-v2-5"
					],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"sourceLabel": "Xiaomi MiMo repository",
					"sourceUrl": "https://github.com/XiaomiMiMo/MiMo-V2.5"
				},
				{
					"id": "xiaomi-mimo-v2.5-pro",
					"name": "Xiaomi MiMo V2.5 Pro",
					"aliases": [
						"mimo-v2-5-pro",
						"xiaomi/mimo-v2.5-pro",
						"xiaomi-mimo-v2-5-pro"
					],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "Xiaomi MiMo repository",
					"sourceUrl": "https://github.com/XiaomiMiMo/MiMo-V2.5"
				},
				{
					"id": "zai-glm-4-7",
					"name": "Z.AI: GLM-4.7",
					"aliases": ["glm-4-7"],
					"contextWindow": 204800,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "Z.ai model docs",
					"sourceUrl": "https://docs.z.ai/guides/llm/glm-5.3"
				},
				{
					"id": "zai-glm-5",
					"name": "Z.ai GLM-5",
					"aliases": ["glm-5"],
					"contextWindow": 202752,
					"maxTokens": 16384,
					"input": ["text"],
					"reasoningEfforts": {
						"high": "high",
						"max": "max"
					},
					"sourceLabel": "Z.ai model docs",
					"sourceUrl": "https://docs.z.ai/guides/llm/glm-5"
				},
				{
					"id": "zai-glm-5-2-highspeed",
					"name": "Z.AI: GLM-5.2 Highspeed",
					"aliases": ["glm-5-2-highspeed"],
					"contextWindow": 1e6,
					"maxTokens": 131072,
					"input": ["text"],
					"reasoningEfforts": {
						"off": "none",
						"high": "high",
						"max": "max"
					},
					"sourceLabel": "Z.ai model docs",
					"sourceUrl": "https://docs.z.ai/guides/llm/glm-5.3"
				},
				{
					"id": "zai-glm-5-3-flash",
					"name": "Z.AI: GLM-5.3-Flash",
					"aliases": ["glm-5-3-flash"],
					"contextWindow": 1e6,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"high": "high",
						"max": "max"
					},
					"sourceLabel": "Z.ai model docs",
					"sourceUrl": "https://docs.z.ai/guides/llm/glm-5.3"
				},
				{
					"id": "zai-glm-5-3-highspeed",
					"name": "Z.AI: GLM-5.3 Highspeed",
					"aliases": ["glm-5-3-highspeed"],
					"contextWindow": 1e6,
					"maxTokens": 131072,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"high": "high",
						"max": "max"
					},
					"sourceLabel": "Z.ai model docs",
					"sourceUrl": "https://docs.z.ai/guides/llm/glm-5.3"
				},
				{
					"id": "zai-glm-5-turbo",
					"name": "Z.AI: GLM-5-Turbo",
					"aliases": ["glm-5-turbo"],
					"contextWindow": 2e5,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "Z.ai model docs",
					"sourceUrl": "https://docs.z.ai/guides/llm/glm-5.3"
				},
				{
					"id": "zai-glm-5.1",
					"name": "Z.ai GLM-5.1",
					"aliases": ["glm-5-1"],
					"contextWindow": 202752,
					"maxTokens": 128e3,
					"input": ["text"],
					"reasoningEfforts": {
						"high": "high",
						"max": "max"
					},
					"sourceLabel": "Z.ai model docs",
					"sourceUrl": "https://docs.z.ai/guides/llm/glm-5.1"
				},
				{
					"id": "zai-glm-5.2",
					"name": "Z.ai GLM-5.2",
					"aliases": ["glm-5-2"],
					"contextWindow": 1e6,
					"maxTokens": 131072,
					"input": ["text"],
					"reasoningEfforts": {
						"off": "none",
						"high": "high",
						"max": "max"
					},
					"sourceLabel": "Z.ai model docs",
					"sourceUrl": "https://docs.z.ai/guides/llm/glm-5.2"
				},
				{
					"id": "zai-glm-5.3",
					"name": "Z.ai GLM-5.3",
					"aliases": ["glm-5-3"],
					"contextWindow": 1e6,
					"maxTokens": 131072,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"high": "high",
						"max": "max"
					},
					"sourceLabel": "Z.ai model docs",
					"sourceUrl": "https://docs.z.ai/guides/llm/glm-5.3"
				},
				{
					"id": "google/gemini-4-hydrogen",
					"name": "Gemini 4 Hydrogen",
					"aliases": [
						"google/gemini-4-hydrogen",
						"google-gemini-4-hydrogen",
						"gemini-4-hydrogen"
					],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "baidu/ernie-5.5-flash-preview:free",
					"name": "ERNIE-5.5-Flash-Preview",
					"aliases": [
						"baidu/ernie-5.5-flash-preview:free",
						"baidu-ernie-5-5-flash-preview",
						"ernie-5-5-flash-preview"
					],
					"contextWindow": 1024e3,
					"maxTokens": 921600,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "baidu/ernie-light-dt-1.0-intl",
					"name": "ERNIE-Light-DT-1.0",
					"aliases": [
						"baidu/ernie-light-dt-1.0-intl",
						"baidu-ernie-light-dt-1-0-intl",
						"ernie-light-dt-1-0-intl"
					],
					"contextWindow": 1024e3,
					"maxTokens": 131072,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "google/gemini-4-carbon",
					"name": "Gemini 4 Carbon",
					"aliases": [
						"google/gemini-4-carbon",
						"google-gemini-4-carbon",
						"gemini-4-carbon"
					],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "nex-agi/nex-n2.6",
					"name": "Nex-N2.6",
					"aliases": [
						"nex-agi/nex-n2.6",
						"nex-agi-nex-n2-6",
						"nex-n2-6"
					],
					"contextWindow": 262144,
					"maxTokens": 235929,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "thinkingmachines/inkling-2-small:free",
					"name": "Inkling 2 Small",
					"aliases": [
						"thinkingmachines/inkling-2-small:free",
						"thinkingmachines-inkling-2-small",
						"inkling-2-small"
					],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "anthropic/claude-fable-5.2",
					"name": "Claude Fable 5.2",
					"aliases": [
						"anthropic/claude-fable-5.2",
						"anthropic-claude-fable-5-2",
						"claude-fable-5-2"
					],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "meta/muse-ember",
					"name": "Muse Ember",
					"aliases": [
						"meta/muse-ember",
						"meta-muse-ember",
						"muse-ember"
					],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "liquid/lfm-3-1.7b",
					"name": "LFM3-1.7B",
					"aliases": [
						"liquid/lfm-3-1.7b",
						"liquid-lfm-3-1-7b",
						"lfm-3-1-7b",
						"liquid/lfm-3-1.7b:free"
					],
					"contextWindow": 262144,
					"maxTokens": 8192,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "google/gemini-omni-1.2-flash",
					"name": "Gemini Omni 1.2 Flash",
					"aliases": [
						"google/gemini-omni-1.2-flash",
						"google-gemini-omni-1-2-flash",
						"gemini-omni-1-2-flash"
					],
					"contextWindow": 131072,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "kt/midm-k-3.0-pro",
					"name": "Mi:dm K 3.0 Pro",
					"aliases": [
						"kt/midm-k-3.0-pro",
						"kt-midm-k-3-0-pro",
						"midm-k-3-0-pro"
					],
					"contextWindow": 261795,
					"maxTokens": 235615,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "google/gemini-omni-1.1-flash",
					"name": "Gemini Omni 1.1 Flash",
					"aliases": [
						"google/gemini-omni-1.1-flash",
						"google-gemini-omni-1-1-flash",
						"gemini-omni-1-1-flash"
					],
					"contextWindow": 131072,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "ricursiveai/ripple-65b-preview",
					"name": "Ripple 65B Preview",
					"aliases": [
						"ricursiveai/ripple-65b-preview",
						"ricursiveai-ripple-65b-preview",
						"ripple-65b-preview"
					],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "tencent/hy4",
					"name": "Hy4",
					"aliases": [
						"tencent/hy4",
						"tencent-hy4",
						"hy4"
					],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "motif-technologies/motif-3",
					"name": "Motif 3",
					"aliases": [
						"motif-technologies/motif-3",
						"motif-technologies-motif-3",
						"motif-3"
					],
					"contextWindow": 262144,
					"maxTokens": 235929,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "z-ai/glm-5.3-flashx-legal",
					"name": "GLM 5.3 FlashX Legal",
					"aliases": [
						"z-ai/glm-5.3-flashx-legal",
						"z-ai-glm-5-3-flashx-legal",
						"glm-5-3-flashx-legal"
					],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "particle-ai/particle-1",
					"name": "Particle-1",
					"aliases": [
						"particle-ai/particle-1",
						"particle-ai-particle-1",
						"particle-1"
					],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-6.1-terra-pro",
					"name": "GPT-6.1 Terra Pro",
					"aliases": [
						"openai/gpt-6.1-terra-pro",
						"openai-gpt-6-1-terra-pro",
						"gpt-6-1-terra-pro"
					],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-6.1-terra",
					"name": "GPT-6.1 Terra",
					"aliases": [
						"openai/gpt-6.1-terra",
						"openai-gpt-6-1-terra",
						"gpt-6-1-terra"
					],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "moonshotai/kimi-k3.1-pro",
					"name": "Kimi K3.1 Pro",
					"aliases": [
						"moonshotai/kimi-k3.1-pro",
						"moonshotai-kimi-k3-1-pro",
						"kimi-k3-1-pro"
					],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "recursive/flint-v1.0:free",
					"name": "Flint",
					"aliases": [
						"recursive/flint-v1.0:free",
						"recursive-flint-v1-0",
						"flint-v1-0"
					],
					"contextWindow": 262144,
					"maxTokens": 235929,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "minimax/minimax-m3.1-flash",
					"name": "MiniMax M3.1 Flash",
					"aliases": [
						"minimax/minimax-m3.1-flash",
						"minimax-minimax-m3-1-flash",
						"minimax-m3-1-flash"
					],
					"contextWindow": 1048576,
					"maxTokens": 524288,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "deepseek/deepseek-v4.1-flash-1017",
					"name": "DeepSeek V4.1 Flash 1017",
					"aliases": [
						"deepseek/deepseek-v4.1-flash-1017",
						"deepseek-deepseek-v4-1-flash-1017",
						"deepseek-v4-1-flash-1017"
					],
					"contextWindow": 1048576,
					"maxTokens": 393216,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "elorian/glimpse",
					"name": "Glimpse",
					"aliases": [
						"elorian/glimpse",
						"elorian-glimpse",
						"glimpse"
					],
					"contextWindow": 262144,
					"maxTokens": 256e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "reflection/beam-1.0-501b-a23b",
					"name": "Beam 1.0 501B A23B",
					"aliases": [
						"reflection/beam-1.0-501b-a23b",
						"reflection-beam-1-0-501b-a23b",
						"beam-1-0-501b-a23b"
					],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "prism-ml/ternary-bonsai-2-9b",
					"name": "Ternary Bonsai 2 9B",
					"aliases": [
						"prism-ml/ternary-bonsai-2-9b",
						"prism-ml-ternary-bonsai-2-9b",
						"ternary-bonsai-2-9b"
					],
					"contextWindow": 262144,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "moondream/moondream3-preview",
					"name": "Moondream 3 Preview",
					"aliases": [
						"moondream/moondream3-preview",
						"moondream-moondream3-preview",
						"moondream3-preview"
					],
					"contextWindow": 32e3,
					"maxTokens": 4096,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "moondream/moondream3.1-9b-a2b",
					"name": "Moondream 3.1",
					"aliases": [
						"moondream/moondream3.1-9b-a2b",
						"moondream-moondream3-1-9b-a2b",
						"moondream3-1-9b-a2b"
					],
					"contextWindow": 32e3,
					"maxTokens": 4096,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "meta/muse-spark-open",
					"name": "Muse Spark Open",
					"aliases": [
						"meta/muse-spark-open",
						"meta-muse-spark-open",
						"muse-spark-open"
					],
					"contextWindow": 1048576,
					"maxTokens": 262144,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "nvidia/nemotron-3.5-super-vl",
					"name": "Nemotron 3.5 Super VL",
					"aliases": [
						"nvidia/nemotron-3.5-super-vl",
						"nvidia-nemotron-3-5-super-vl",
						"nemotron-3-5-super-vl",
						"nvidia/nemotron-3.5-super-vl:free"
					],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "unbiased/pareto-26.10",
					"name": "Pareto 26.10",
					"aliases": [
						"unbiased/pareto-26.10",
						"unbiased-pareto-26-10",
						"pareto-26-10"
					],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "~unbiased/pareto-latest",
					"name": "Pareto Latest",
					"aliases": [
						"~unbiased/pareto-latest",
						"~unbiased-pareto-latest",
						"pareto-latest"
					],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "unbiased/pareto-26.9",
					"name": "Pareto 26.9",
					"aliases": [
						"unbiased/pareto-26.9",
						"unbiased-pareto-26-9",
						"pareto-26-9"
					],
					"contextWindow": 262144,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "liquid/lfm-2.5-24b-a2b",
					"name": "LFM2.5-24B-A2B",
					"aliases": [
						"liquid/lfm-2.5-24b-a2b",
						"liquid-lfm-2-5-24b-a2b",
						"lfm-2-5-24b-a2b"
					],
					"contextWindow": 128e3,
					"maxTokens": 8192,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "google/gemini-4-argon",
					"name": "Gemini 4 Argon",
					"aliases": [
						"google/gemini-4-argon",
						"google-gemini-4-argon",
						"gemini-4-argon"
					],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "scaledown/summarize",
					"name": "Summarize",
					"aliases": [
						"scaledown/summarize",
						"scaledown-summarize",
						"summarize"
					],
					"contextWindow": 1e6,
					"maxTokens": 4e3,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "scaledown/extract",
					"name": "Extract",
					"aliases": [
						"scaledown/extract",
						"scaledown-extract",
						"extract"
					],
					"contextWindow": 1e6,
					"maxTokens": 9e5,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "meta/muse-wonder",
					"name": "Muse Wonder",
					"aliases": [
						"meta/muse-wonder",
						"meta-muse-wonder",
						"muse-wonder"
					],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "stepfun/step-5-preview",
					"name": "Step 5 Preview",
					"aliases": [
						"stepfun/step-5-preview",
						"stepfun-step-5-preview",
						"step-5-preview"
					],
					"contextWindow": 1e6,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "anthropic/claude-haiku-5.5",
					"name": "Claude Haiku 5.5",
					"aliases": [
						"anthropic/claude-haiku-5.5",
						"anthropic-claude-haiku-5-5",
						"claude-haiku-5-5"
					],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "google/gemini-nano-banana-2.1",
					"name": "Nano Banana 2.1",
					"aliases": [
						"google/gemini-nano-banana-2.1",
						"google-gemini-nano-banana-2-1",
						"gemini-nano-banana-2-1"
					],
					"contextWindow": 65536,
					"maxTokens": 58982,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "mistralai/mistral-large-4-0",
					"name": "Mistral Large 4",
					"aliases": [
						"mistralai/mistral-large-4-0",
						"mistralai-mistral-large-4-0",
						"mistral-large-4-0"
					],
					"contextWindow": 1048576,
					"maxTokens": 262144,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "inclusionai/ling-3.1-flash",
					"name": "Ling 3.1 Flash",
					"aliases": [
						"inclusionai/ling-3.1-flash",
						"inclusionai-ling-3-1-flash",
						"ling-3-1-flash"
					],
					"contextWindow": 1e6,
					"maxTokens": 262144,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "unbiased/pareto-26.10-preview",
					"name": "Pareto 26.10 Preview",
					"aliases": [
						"unbiased/pareto-26.10-preview",
						"unbiased-pareto-26-10-preview",
						"pareto-26-10-preview"
					],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-6.1-sol-pro",
					"name": "GPT-6.1 Sol Pro",
					"aliases": [
						"openai/gpt-6.1-sol-pro",
						"openai-gpt-6-1-sol-pro",
						"gpt-6-1-sol-pro"
					],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-6.1-sol",
					"name": "GPT-6.1 Sol",
					"aliases": [
						"openai/gpt-6.1-sol",
						"openai-gpt-6-1-sol",
						"gpt-6-1-sol"
					],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "anthropic/claude-sonnet-5.5",
					"name": "Claude Sonnet 5.5",
					"aliases": [
						"anthropic/claude-sonnet-5.5",
						"anthropic-claude-sonnet-5-5",
						"claude-sonnet-5-5"
					],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "perceptron/perceptron-mk1.5",
					"name": "Perceptron Mk1.5",
					"aliases": [
						"perceptron/perceptron-mk1.5",
						"perceptron-perceptron-mk1-5",
						"perceptron-mk1-5"
					],
					"contextWindow": 36864,
					"maxTokens": 8192,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "fireworks/ember-1",
					"name": "Ember-1",
					"aliases": [
						"fireworks/ember-1",
						"fireworks-ember-1",
						"ember-1"
					],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "z-ai/glm-5.3-prime",
					"name": "GLM 5.3 Prime",
					"aliases": [
						"z-ai/glm-5.3-prime",
						"z-ai-glm-5-3-prime",
						"glm-5-3-prime"
					],
					"contextWindow": 1e6,
					"maxTokens": 131072,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3.8-max-prime",
					"name": "Qwen3.8 Max Prime",
					"aliases": [
						"qwen/qwen3.8-max-prime",
						"qwen-qwen3-8-max-prime",
						"qwen3-8-max-prime"
					],
					"contextWindow": 1e6,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "aion-labs/aion-3.5-mini",
					"name": "Aion 3.5 Mini",
					"aliases": [
						"aion-labs/aion-3.5-mini",
						"aion-labs-aion-3-5-mini",
						"aion-3-5-mini"
					],
					"contextWindow": 262144,
					"maxTokens": 32768,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "aion-labs/aion-3.5",
					"name": "Aion 3.5",
					"aliases": [
						"aion-labs/aion-3.5",
						"aion-labs-aion-3-5",
						"aion-3-5"
					],
					"contextWindow": 262144,
					"maxTokens": 32768,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "upstage/solar-mini4",
					"name": "Solar Mini 4",
					"aliases": [
						"upstage/solar-mini4",
						"upstage-solar-mini4",
						"solar-mini4"
					],
					"contextWindow": 524288,
					"maxTokens": 131072,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "cohere/command-a-plus",
					"name": "Command A+",
					"aliases": [
						"cohere/command-a-plus",
						"cohere-command-a-plus",
						"command-a-plus"
					],
					"contextWindow": 192e3,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-6-luna-pro",
					"name": "GPT-6 Luna Pro",
					"aliases": [
						"openai/gpt-6-luna-pro",
						"openai-gpt-6-luna-pro",
						"gpt-6-luna-pro"
					],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-6-luna",
					"name": "GPT-6 Luna",
					"aliases": [
						"openai/gpt-6-luna",
						"openai-gpt-6-luna",
						"gpt-6-luna"
					],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-6-sol-pro",
					"name": "GPT-6 Sol Pro",
					"aliases": [
						"openai/gpt-6-sol-pro",
						"openai-gpt-6-sol-pro",
						"gpt-6-sol-pro"
					],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-6-sol",
					"name": "GPT-6 Sol",
					"aliases": [
						"openai/gpt-6-sol",
						"openai-gpt-6-sol",
						"gpt-6-sol"
					],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "anthropic/claude-opus-5.5",
					"name": "Claude Opus 5.5",
					"aliases": [
						"anthropic/claude-opus-5.5",
						"anthropic-claude-opus-5-5",
						"claude-opus-5-5"
					],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "xiaomi/mimo-v2.6-pro-ultraspeed",
					"name": "MiMo-V2.6-Pro-UltraSpeed",
					"aliases": [
						"xiaomi/mimo-v2.6-pro-ultraspeed",
						"xiaomi-mimo-v2-6-pro-ultraspeed",
						"mimo-v2-6-pro-ultraspeed"
					],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "xiaomi/mimo-v2.6-flash",
					"name": "MiMo-V2.6-Flash",
					"aliases": [
						"xiaomi/mimo-v2.6-flash",
						"xiaomi-mimo-v2-6-flash",
						"mimo-v2-6-flash"
					],
					"contextWindow": 105e4,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "xiaomi/mimo-v2.6-pro",
					"name": "MiMo-V2.6-Pro",
					"aliases": [
						"xiaomi/mimo-v2.6-pro",
						"xiaomi-mimo-v2-6-pro",
						"mimo-v2-6-pro"
					],
					"contextWindow": 105e4,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "x-ai/grok-4.7",
					"name": "Grok 4.7",
					"aliases": [
						"x-ai/grok-4.7",
						"x-ai-grok-4-7",
						"grok-4-7"
					],
					"contextWindow": 5e5,
					"maxTokens": 45e4,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3.8-omni-flash",
					"name": "Qwen3.8 Omni Flash",
					"aliases": [
						"qwen/qwen3.8-omni-flash",
						"qwen-qwen3-8-omni-flash",
						"qwen3-8-omni-flash"
					],
					"contextWindow": 1e6,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "prism-ml/ternary-bonsai-2-27b",
					"name": "Ternary Bonsai 2 27B",
					"aliases": [
						"prism-ml/ternary-bonsai-2-27b",
						"prism-ml-ternary-bonsai-2-27b",
						"ternary-bonsai-2-27b"
					],
					"contextWindow": 262144,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "z-ai/glm-5.3-flashx",
					"name": "GLM 5.3 FlashX",
					"aliases": [
						"z-ai/glm-5.3-flashx",
						"z-ai-glm-5-3-flashx",
						"glm-5-3-flashx"
					],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "~deepseek/deepseek-pro-latest",
					"name": "DeepSeek Pro Latest",
					"aliases": [
						"~deepseek/deepseek-pro-latest",
						"~deepseek-deepseek-pro-latest",
						"deepseek-pro-latest"
					],
					"contextWindow": 1048576,
					"maxTokens": 393216,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "~deepseek/deepseek-flash-latest",
					"name": "DeepSeek Flash Latest",
					"aliases": [
						"~deepseek/deepseek-flash-latest",
						"~deepseek-deepseek-flash-latest",
						"deepseek-flash-latest"
					],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "inference-net/schematron-v2-turbo",
					"name": "Schematron V2 Turbo",
					"aliases": [
						"inference-net/schematron-v2-turbo",
						"inference-net-schematron-v2-turbo",
						"schematron-v2-turbo"
					],
					"contextWindow": 128e3,
					"maxTokens": 8192,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "inference-net/schematron-v2-small",
					"name": "Schematron V2 Small",
					"aliases": [
						"inference-net/schematron-v2-small",
						"inference-net-schematron-v2-small",
						"schematron-v2-small"
					],
					"contextWindow": 128e3,
					"maxTokens": 8192,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "~openai/gpt-astra-latest",
					"name": "GPT Astra Latest",
					"aliases": [
						"~openai/gpt-astra-latest",
						"~openai-gpt-astra-latest",
						"gpt-astra-latest"
					],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "~openai/gpt-sol-latest",
					"name": "GPT Sol Latest",
					"aliases": [
						"~openai/gpt-sol-latest",
						"~openai-gpt-sol-latest",
						"gpt-sol-latest"
					],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "~openai/gpt-terra-latest",
					"name": "GPT Terra Latest",
					"aliases": [
						"~openai/gpt-terra-latest",
						"~openai-gpt-terra-latest",
						"gpt-terra-latest"
					],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "~openai/gpt-luna-latest",
					"name": "GPT Luna Latest",
					"aliases": [
						"~openai/gpt-luna-latest",
						"~openai-gpt-luna-latest",
						"gpt-luna-latest"
					],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "sakana/fugu-ultra-v2",
					"name": "Fugu Ultra v2",
					"aliases": [
						"sakana/fugu-ultra-v2",
						"sakana-fugu-ultra-v2",
						"fugu-ultra-v2"
					],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "sakana/fugu-max",
					"name": "Fugu Max",
					"aliases": [
						"sakana/fugu-max",
						"sakana-fugu-max",
						"fugu-max"
					],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "inclusionai/ling-3.0-flash-vl",
					"name": "Ling 3.0 Flash VL",
					"aliases": [
						"inclusionai/ling-3.0-flash-vl",
						"inclusionai-ling-3-0-flash-vl",
						"ling-3-0-flash-vl"
					],
					"contextWindow": 131072,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "deepseek/deepseek-v4.1-flash",
					"name": "DeepSeek V4.1 Flash",
					"aliases": [
						"deepseek/deepseek-v4.1-flash",
						"deepseek-deepseek-v4-1-flash",
						"deepseek-v4-1-flash"
					],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "nex-agi/nex-n2.5-mini",
					"name": "Nex-N2.5-Mini",
					"aliases": [
						"nex-agi/nex-n2.5-mini",
						"nex-agi-nex-n2-5-mini",
						"nex-n2-5-mini"
					],
					"contextWindow": 262144,
					"maxTokens": 235929,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "nex-agi/nex-n2.5-pro",
					"name": "Nex-N2.5-Pro",
					"aliases": [
						"nex-agi/nex-n2.5-pro",
						"nex-agi-nex-n2-5-pro",
						"nex-n2-5-pro"
					],
					"contextWindow": 262144,
					"maxTokens": 235929,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-6-astra-pro",
					"name": "GPT-6 Astra Pro",
					"aliases": ["openai-gpt-6-astra-pro"],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3.8-max-0902",
					"name": "Qwen3.8 Max (0902)",
					"aliases": ["qwen/qwen3.8-max-0902", "qwen-qwen3-8-max-0902"],
					"contextWindow": 1e6,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "meta/muse-spark-1.3-contributor",
					"name": "Muse Spark 1.3 Contributor",
					"aliases": ["meta/muse-spark-1.3-contributor", "meta-muse-spark-1-3-contributor"],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "meta/muse-spark-1.3",
					"name": "Muse Spark 1.3",
					"aliases": ["meta/muse-spark-1.3", "meta-muse-spark-1-3"],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "ibm-granite/granite-4.2-8b",
					"name": "Granite 4.2 8B",
					"aliases": [
						"ibm-granite/granite-4.2-8b",
						"ibm-granite-granite-4-2-8b",
						"granite-4-2-8b"
					],
					"contextWindow": 131072,
					"maxTokens": 117964,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "tencent/hy4-preview",
					"name": "Hy4 preview",
					"aliases": ["tencent/hy4-preview", "tencent-hy4-preview"],
					"contextWindow": 1048576,
					"maxTokens": 64e3,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "~z-ai/glm-flash-latest",
					"name": "GLM Flash Latest",
					"aliases": [
						"~z-ai/glm-flash-latest",
						"~z-ai-glm-flash-latest",
						"glm-flash-latest"
					],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3.8-flash",
					"name": "Qwen3.8 Flash",
					"aliases": ["qwen/qwen3.8-flash", "qwen-qwen3-8-flash"],
					"contextWindow": 1e6,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "z-ai/glm-5.3-flash",
					"name": "GLM 5.3 Flash",
					"aliases": ["z-ai/glm-5.3-flash", "z-ai-glm-5-3-flash"],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "meta/muse-spark-1.2-contributor",
					"name": "Muse Spark 1.2 Contributor",
					"aliases": ["meta/muse-spark-1.2-contributor", "meta-muse-spark-1-2-contributor"],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "deepseek/deepseek-v4-flash-vision-exp",
					"name": "DeepSeek V4 Flash Vision Exp",
					"aliases": ["deepseek/deepseek-v4-flash-vision-exp", "deepseek-deepseek-v4-flash-vision-exp"],
					"contextWindow": 1048576,
					"maxTokens": 943717,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "tencent/hy-mt2-1.8b",
					"name": "Hy-MT2-1.8B",
					"aliases": [
						"tencent/hy-mt2-1.8b",
						"tencent-hy-mt2-1-8b",
						"hy-mt2-1-8b"
					],
					"contextWindow": 8192,
					"maxTokens": 4096,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "tencent/hy-mt2-30b-a3b",
					"name": "Hy-MT2-30B-A3B",
					"aliases": [
						"tencent/hy-mt2-30b-a3b",
						"tencent-hy-mt2-30b-a3b",
						"hy-mt2-30b-a3b"
					],
					"contextWindow": 8192,
					"maxTokens": 4096,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "~z-ai/glm-latest",
					"name": "GLM Latest",
					"aliases": [
						"~z-ai/glm-latest",
						"~z-ai-glm-latest",
						"glm-latest"
					],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "tencent/hy-mt2-7b",
					"name": "Hy-MT2-7B",
					"aliases": [
						"tencent/hy-mt2-7b",
						"tencent-hy-mt2-7b",
						"hy-mt2-7b"
					],
					"contextWindow": 8192,
					"maxTokens": 4096,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "z-ai/glm-5.3",
					"name": "GLM 5.3",
					"aliases": ["z-ai/glm-5.3", "z-ai-glm-5-3"],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3.8-27b",
					"name": "Qwen3.8 27B",
					"aliases": ["qwen/qwen3.8-27b", "qwen-qwen3-8-27b"],
					"contextWindow": 1048575,
					"maxTokens": 235929,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "dots-studio/dots-3-note-preview:free",
					"name": "Dots3-Note Preview",
					"aliases": [
						"dots-studio/dots-3-note-preview:free",
						"dots-studio-dots-3-note-preview",
						"dots-3-note-preview"
					],
					"contextWindow": 512e3,
					"maxTokens": 460800,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "bytedance-seed/seed-2-1-turbo",
					"name": "Seed 2.1 Turbo",
					"aliases": [
						"bytedance-seed/seed-2-1-turbo",
						"bytedance-seed-seed-2-1-turbo",
						"seed-2-1-turbo"
					],
					"contextWindow": 262144,
					"maxTokens": 235929,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3.8-2.4t-a95b",
					"name": "Qwen3.8 2.4T A95B",
					"aliases": ["qwen/qwen3.8-2.4t-a95b", "qwen-qwen3-8-2-4t-a95b"],
					"contextWindow": 1048576,
					"maxTokens": 131072,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "deepseek/deepseek-v4-pro-0813",
					"name": "DeepSeek V4 Pro 0813",
					"aliases": ["deepseek/deepseek-v4-pro-0813", "deepseek-deepseek-v4-pro-0813"],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "x-ai/grok-4.6",
					"name": "Grok 4.6",
					"aliases": ["x-ai/grok-4.6", "x-ai-grok-4-6"],
					"contextWindow": 5e5,
					"maxTokens": 45e4,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "liquid/lfm-2.5-2.6b",
					"name": "LFM2.5-2.6B",
					"aliases": [
						"liquid/lfm-2.5-2.6b",
						"liquid-lfm-2-5-2-6b",
						"lfm-2-5-2-6b",
						"liquid/lfm-2.5-2.6b:free"
					],
					"contextWindow": 128e3,
					"maxTokens": 8192,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "nvidia/nemotron-3.5-lightning",
					"name": "Nemotron 3.5 Lightning",
					"aliases": [
						"nvidia/nemotron-3.5-lightning",
						"nvidia-nemotron-3-5-lightning",
						"nvidia/nemotron-3.5-lightning:free"
					],
					"contextWindow": 262144,
					"maxTokens": 235929,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "sakana/sakana-namazu",
					"name": "Sakana Namazu",
					"aliases": [
						"sakana/sakana-namazu",
						"sakana-sakana-namazu",
						"sakana-namazu"
					],
					"contextWindow": 262144,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "upstage/solar-pro4",
					"name": "Solar Pro 4",
					"aliases": ["upstage-solar-pro4"],
					"contextWindow": 524288,
					"maxTokens": 131072,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "meta/muse-glimmer-30b",
					"name": "Muse Glimmer 30B",
					"aliases": ["meta/muse-glimmer-30b", "meta-muse-glimmer-30b"],
					"contextWindow": 131072,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "inclusionai/ling-3.0-tiny",
					"name": "Ling 3.0 Tiny",
					"aliases": [
						"inclusionai/ling-3.0-tiny",
						"inclusionai-ling-3-0-tiny",
						"ling-3-0-tiny"
					],
					"contextWindow": 262144,
					"maxTokens": 25e4,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "meta/muse-spark-1.2",
					"name": "Muse Spark 1.2",
					"aliases": ["meta/muse-spark-1.2", "meta-muse-spark-1-2"],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "~deepseek/deepseek-v4-flash-latest",
					"name": "DeepSeek V4 Flash Latest",
					"aliases": [
						"~deepseek/deepseek-v4-flash-latest",
						"~deepseek-deepseek-v4-flash-latest",
						"deepseek-v4-flash-latest"
					],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "deepseek/deepseek-v4-flash-0731",
					"name": "DeepSeek V4 Flash 0731",
					"aliases": ["deepseek/deepseek-v4-flash-0731", "deepseek-deepseek-v4-flash-0731"],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "thinkingmachines/inkling-small",
					"name": "Inkling Small",
					"aliases": ["thinkingmachines-inkling-small"],
					"contextWindow": 524288,
					"maxTokens": 262144,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3.7-flash",
					"name": "Qwen3.7 Flash",
					"aliases": ["qwen/qwen3.7-flash", "qwen-qwen3-7-flash"],
					"contextWindow": 1e6,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "inclusionai/ling-3.0-flash",
					"name": "Ling 3.0 Flash",
					"aliases": ["inclusionai/ling-3.0-flash", "inclusionai-ling-3-0-flash"],
					"contextWindow": 262144,
					"maxTokens": 32768,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "meituan/longcat-2.0",
					"name": "LongCat 2.0",
					"aliases": ["meituan/longcat-2.0", "meituan-longcat-2-0"],
					"contextWindow": 1048756,
					"maxTokens": 262144,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "thinkingmachines/inkling",
					"name": "Inkling",
					"aliases": ["thinkingmachines-inkling"],
					"contextWindow": 524288,
					"maxTokens": 471859,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "moonshotai/kimi-k3",
					"name": "Kimi K3",
					"aliases": ["moonshotai/kimi-k3", "moonshotai-kimi-k3"],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "meta/muse-spark-1.1",
					"name": "Muse Spark 1.1",
					"aliases": [
						"meta/muse-spark-1.1",
						"meta-muse-spark-1-1",
						"muse-spark-1-1"
					],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-5.6-luna-pro",
					"name": "GPT-5.6 Luna Pro",
					"aliases": ["openai/gpt-5.6-luna-pro", "openai-gpt-5-6-luna-pro"],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-5.6-terra-pro",
					"name": "GPT-5.6 Terra Pro",
					"aliases": ["openai/gpt-5.6-terra-pro", "openai-gpt-5-6-terra-pro"],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-5.6-sol-pro",
					"name": "GPT-5.6 Sol Pro",
					"aliases": ["openai/gpt-5.6-sol-pro", "openai-gpt-5-6-sol-pro"],
					"contextWindow": 105e4,
					"maxTokens": 128e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "x-ai/grok-4.5",
					"name": "Grok 4.5",
					"aliases": ["x-ai/grok-4.5", "x-ai-grok-4-5"],
					"contextWindow": 5e5,
					"maxTokens": 45e4,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "~x-ai/grok-latest",
					"name": "Grok Latest",
					"aliases": [
						"~x-ai/grok-latest",
						"~x-ai-grok-latest",
						"grok-latest"
					],
					"contextWindow": 5e5,
					"maxTokens": 45e4,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "aion-labs/aion-3.0-mini",
					"name": "Aion-3.0-Mini",
					"aliases": [
						"aion-labs/aion-3.0-mini",
						"aion-labs-aion-3-0-mini",
						"aion-3-0-mini"
					],
					"contextWindow": 131072,
					"maxTokens": 32768,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "aion-labs/aion-3.0",
					"name": "Aion-3.0",
					"aliases": [
						"aion-labs/aion-3.0",
						"aion-labs-aion-3-0",
						"aion-3-0"
					],
					"contextWindow": 131072,
					"maxTokens": 32768,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "tencent/hy3",
					"name": "Hy3",
					"aliases": ["tencent-hy3"],
					"contextWindow": 262144,
					"maxTokens": 128e3,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "sakana/fugu-ultra",
					"name": "Fugu Ultra",
					"aliases": [
						"sakana/fugu-ultra",
						"sakana-fugu-ultra",
						"fugu-ultra"
					],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "google/gemini-3.1-flash-image",
					"name": "Nano Banana 2 (Gemini 3.1 Flash Image)",
					"aliases": [
						"google/gemini-3.1-flash-image",
						"google-gemini-3-1-flash-image",
						"gemini-3-1-flash-image"
					],
					"contextWindow": 131072,
					"maxTokens": 32768,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "google/gemini-3-pro-image",
					"name": "Nano Banana Pro (Gemini 3 Pro Image)",
					"aliases": ["google-gemini-3-pro-image"],
					"contextWindow": 131072,
					"maxTokens": 32768,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "cohere/north-mini-code:free",
					"name": "North Mini Code",
					"aliases": [
						"cohere/north-mini-code:free",
						"cohere-north-mini-code",
						"north-mini-code"
					],
					"contextWindow": 256e3,
					"maxTokens": 64e3,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "z-ai/glm-5.2",
					"name": "GLM 5.2",
					"aliases": ["z-ai/glm-5.2", "z-ai-glm-5-2"],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "moonshotai/kimi-k2.7-code",
					"name": "Kimi K2.7 Code",
					"aliases": ["moonshotai/kimi-k2.7-code", "moonshotai-kimi-k2-7-code"],
					"contextWindow": 262144,
					"maxTokens": 235929,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "~anthropic/claude-fable-latest",
					"name": "Claude Fable Latest",
					"aliases": [
						"~anthropic/claude-fable-latest",
						"~anthropic-claude-fable-latest",
						"claude-fable-latest"
					],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "nvidia/nemotron-3.5-content-safety",
					"name": "Nemotron 3.5 Content Safety",
					"aliases": [
						"nvidia/nemotron-3.5-content-safety",
						"nvidia-nemotron-3-5-content-safety",
						"nemotron-3-5-content-safety"
					],
					"contextWindow": 131072,
					"maxTokens": 117964,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "nvidia/nemotron-3-ultra-550b-a55b",
					"name": "Nemotron 3 Ultra",
					"aliases": ["nvidia/nemotron-3-ultra-550b-a55b:free"],
					"contextWindow": 262144,
					"maxTokens": 182520,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "minimax/minimax-m3",
					"name": "MiniMax M3",
					"aliases": ["minimax/minimax-m3", "minimax-minimax-m3"],
					"contextWindow": 1048576,
					"maxTokens": 512e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "stepfun/step-3.7-flash",
					"name": "Step 3.7 Flash",
					"aliases": ["stepfun/step-3.7-flash", "stepfun-step-3-7-flash"],
					"contextWindow": 262144,
					"maxTokens": 230400,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "x-ai/grok-build-0.1",
					"name": "Grok Build 0.1",
					"aliases": ["x-ai/grok-build-0.1", "x-ai-grok-build-0-1"],
					"contextWindow": 256e3,
					"maxTokens": 230400,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "perceptron/perceptron-mk1",
					"name": "Perceptron Mk1",
					"aliases": [
						"perceptron/perceptron-mk1",
						"perceptron-perceptron-mk1",
						"perceptron-mk1"
					],
					"contextWindow": 32768,
					"maxTokens": 8192,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-chat-latest",
					"name": "GPT Chat Latest",
					"aliases": ["openai-gpt-chat-latest"],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "x-ai/grok-4.3",
					"name": "Grok 4.3",
					"aliases": ["x-ai/grok-4.3", "x-ai-grok-4-3"],
					"contextWindow": 1e6,
					"maxTokens": 9e5,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "mistralai/mistral-medium-3-5",
					"name": "Mistral Medium 3.5",
					"aliases": ["mistralai/mistral-medium-3-5", "mistralai-mistral-medium-3-5"],
					"contextWindow": 262144,
					"maxTokens": 209715,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "~anthropic/claude-haiku-latest",
					"name": "Claude Haiku Latest",
					"aliases": [
						"~anthropic/claude-haiku-latest",
						"~anthropic-claude-haiku-latest",
						"claude-haiku-latest"
					],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "~openai/gpt-mini-latest",
					"name": "GPT Mini Latest",
					"aliases": [
						"~openai/gpt-mini-latest",
						"~openai-gpt-mini-latest",
						"gpt-mini-latest"
					],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "~google/gemini-pro-latest",
					"name": "Gemini Pro Latest",
					"aliases": [
						"~google/gemini-pro-latest",
						"~google-gemini-pro-latest",
						"gemini-pro-latest"
					],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "~moonshotai/kimi-latest",
					"name": "Kimi Latest",
					"aliases": [
						"~moonshotai/kimi-latest",
						"~moonshotai-kimi-latest",
						"kimi-latest"
					],
					"contextWindow": 1048576,
					"maxTokens": 943718,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "~google/gemini-flash-latest",
					"name": "Gemini Flash Latest",
					"aliases": ["~google/gemini-flash-latest", "~google-gemini-flash-latest"],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "~anthropic/claude-sonnet-latest",
					"name": "Claude Sonnet Latest",
					"aliases": [
						"~anthropic/claude-sonnet-latest",
						"~anthropic-claude-sonnet-latest",
						"claude-sonnet-latest"
					],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3.5-plus-20260420",
					"name": "Qwen3.5 Plus 2026-04-20",
					"aliases": ["qwen/qwen3.5-plus-20260420", "qwen-qwen3-5-plus-20260420"],
					"contextWindow": 1e6,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3.6-35b-a3b",
					"name": "Qwen3.6 35B A3B",
					"aliases": ["qwen/qwen3.6-35b-a3b", "qwen-qwen3-6-35b-a3b"],
					"contextWindow": 262144,
					"maxTokens": 235929,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3.6-27b",
					"name": "Qwen3.6 27B",
					"aliases": ["qwen/qwen3.6-27b", "qwen-qwen3-6-27b"],
					"contextWindow": 262144,
					"maxTokens": 81920,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "deepseek/deepseek-v4-pro",
					"name": "DeepSeek V4 Pro 0423",
					"aliases": ["deepseek/deepseek-v4-pro", "deepseek-deepseek-v4-pro"],
					"contextWindow": 1048576,
					"maxTokens": 384e3,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "deepseek/deepseek-v4-flash",
					"name": "DeepSeek V4 Flash 0423",
					"aliases": ["deepseek/deepseek-v4-flash", "deepseek-deepseek-v4-flash"],
					"contextWindow": 1048576,
					"maxTokens": 393216,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "tencent/hy3-preview",
					"name": "Hy3 preview",
					"aliases": ["tencent-hy3-preview"],
					"contextWindow": 262144,
					"maxTokens": 235929,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-5.4-image-2",
					"name": "GPT-5.4 Image 2",
					"aliases": [
						"openai/gpt-5.4-image-2",
						"openai-gpt-5-4-image-2",
						"gpt-5-4-image-2"
					],
					"contextWindow": 272e3,
					"maxTokens": 128e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "~anthropic/claude-opus-latest",
					"name": "Claude Opus Latest",
					"aliases": [
						"~anthropic/claude-opus-latest",
						"~anthropic-claude-opus-latest",
						"claude-opus-latest"
					],
					"contextWindow": 1e6,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "moonshotai/kimi-k2.6",
					"name": "Kimi K2.6",
					"aliases": ["moonshotai/kimi-k2.6", "moonshotai-kimi-k2-6"],
					"contextWindow": 262144,
					"maxTokens": 235929,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "z-ai/glm-5.1",
					"name": "GLM 5.1",
					"aliases": ["z-ai/glm-5.1", "z-ai-glm-5-1"],
					"contextWindow": 204800,
					"maxTokens": 131072,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "z-ai/glm-5v-turbo",
					"name": "GLM 5V Turbo",
					"aliases": ["z-ai/glm-5v-turbo", "z-ai-glm-5v-turbo"],
					"contextWindow": 202752,
					"maxTokens": 131072,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "x-ai/grok-4.20-multi-agent",
					"name": "Grok 4.20 Multi-Agent",
					"aliases": [
						"x-ai/grok-4.20-multi-agent",
						"x-ai-grok-4-20-multi-agent",
						"grok-4-20-multi-agent"
					],
					"contextWindow": 2e6,
					"maxTokens": 18e5,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "x-ai/grok-4.20",
					"name": "Grok 4.20",
					"aliases": ["x-ai/grok-4.20", "x-ai-grok-4-20"],
					"contextWindow": 2e6,
					"maxTokens": 18e5,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "google/lyria-3-pro-preview",
					"name": "Lyria 3 Pro Preview",
					"aliases": [
						"google/lyria-3-pro-preview",
						"google-lyria-3-pro-preview",
						"lyria-3-pro-preview"
					],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "google/lyria-3-clip-preview",
					"name": "Lyria 3 Clip Preview",
					"aliases": [
						"google/lyria-3-clip-preview",
						"google-lyria-3-clip-preview",
						"lyria-3-clip-preview"
					],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "rekaai/reka-edge",
					"name": "Reka Edge",
					"aliases": [
						"rekaai/reka-edge",
						"rekaai-reka-edge",
						"reka-edge"
					],
					"contextWindow": 16384,
					"maxTokens": 14745,
					"input": ["image", "text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "minimax/minimax-m2.7",
					"name": "MiniMax M2.7",
					"aliases": ["minimax/minimax-m2.7", "minimax-minimax-m2-7"],
					"contextWindow": 196608,
					"maxTokens": 176947,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "mistralai/mistral-small-2603",
					"name": "Mistral Small 4",
					"aliases": ["mistralai/mistral-small-2603", "mistralai-mistral-small-2603"],
					"contextWindow": 262144,
					"maxTokens": 209715,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "z-ai/glm-5-turbo",
					"name": "GLM 5 Turbo",
					"aliases": ["z-ai/glm-5-turbo", "z-ai-glm-5-turbo"],
					"contextWindow": 202752,
					"maxTokens": 131072,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "nvidia/nemotron-3-super-120b-a12b",
					"name": "Nemotron 3 Super",
					"aliases": ["nvidia-nemotron-3-super-120b-a12b"],
					"contextWindow": 262144,
					"maxTokens": 16384,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "bytedance-seed/seed-2.0-lite",
					"name": "Seed-2.0-Lite",
					"aliases": [
						"bytedance-seed/seed-2.0-lite",
						"bytedance-seed-seed-2-0-lite",
						"seed-2-0-lite"
					],
					"contextWindow": 262144,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3.5-9b",
					"name": "Qwen3.5-9B",
					"aliases": ["qwen/qwen3.5-9b", "qwen-qwen3-5-9b"],
					"contextWindow": 262144,
					"maxTokens": 40960,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "bytedance-seed/seed-2.0-mini",
					"name": "Seed-2.0-Mini",
					"aliases": [
						"bytedance-seed/seed-2.0-mini",
						"bytedance-seed-seed-2-0-mini",
						"seed-2-0-mini"
					],
					"contextWindow": 262144,
					"maxTokens": 131072,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "google/gemini-3.1-flash-image-preview",
					"name": "Nano Banana 2 (Gemini 3.1 Flash Image Preview)",
					"aliases": [
						"google/gemini-3.1-flash-image-preview",
						"google-gemini-3-1-flash-image-preview",
						"gemini-3-1-flash-image-preview"
					],
					"contextWindow": 65536,
					"maxTokens": 58982,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3.5-35b-a3b",
					"name": "Qwen3.5-35B-A3B",
					"aliases": ["qwen/qwen3.5-35b-a3b", "qwen-qwen3-5-35b-a3b"],
					"contextWindow": 262144,
					"maxTokens": 81920,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3.5-27b",
					"name": "Qwen3.5-27B",
					"aliases": ["qwen/qwen3.5-27b", "qwen-qwen3-5-27b"],
					"contextWindow": 262144,
					"maxTokens": 81920,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3.5-122b-a10b",
					"name": "Qwen3.5-122B-A10B",
					"aliases": ["qwen/qwen3.5-122b-a10b", "qwen-qwen3-5-122b-a10b"],
					"contextWindow": 262144,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3.5-flash-02-23",
					"name": "Qwen3.5-Flash",
					"aliases": ["qwen/qwen3.5-flash-02-23", "qwen-qwen3-5-flash-02-23"],
					"contextWindow": 1e6,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "aion-labs/aion-2.0",
					"name": "Aion-2.0",
					"aliases": [
						"aion-labs/aion-2.0",
						"aion-labs-aion-2-0",
						"aion-2-0"
					],
					"contextWindow": 131072,
					"maxTokens": 32768,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3.5-plus-02-15",
					"name": "Qwen3.5 Plus 2026-02-15",
					"aliases": ["qwen/qwen3.5-plus-02-15", "qwen-qwen3-5-plus-02-15"],
					"contextWindow": 1e6,
					"maxTokens": 65536,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3.5-397b-a17b",
					"name": "Qwen3.5 397B A17B",
					"aliases": ["qwen/qwen3.5-397b-a17b", "qwen-qwen3-5-397b-a17b"],
					"contextWindow": 262144,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "minimax/minimax-m2.5",
					"name": "MiniMax M2.5",
					"aliases": ["minimax/minimax-m2.5"],
					"contextWindow": 2e5,
					"maxTokens": 128e3,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "z-ai/glm-5",
					"name": "GLM 5",
					"aliases": ["z-ai/glm-5", "z-ai-glm-5"],
					"contextWindow": 204800,
					"maxTokens": 131072,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "stepfun/step-3.5-flash",
					"name": "Step 3.5 Flash",
					"aliases": ["stepfun/step-3.5-flash", "stepfun-step-3-5-flash"],
					"contextWindow": 262144,
					"maxTokens": 65536,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "moonshotai/kimi-k2.5",
					"name": "Kimi K2.5",
					"aliases": ["moonshotai/kimi-k2.5"],
					"contextWindow": 262144,
					"maxTokens": 235929,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "writer/palmyra-x5",
					"name": "Palmyra X5",
					"aliases": [
						"writer/palmyra-x5",
						"writer-palmyra-x5",
						"palmyra-x5"
					],
					"contextWindow": 104e4,
					"maxTokens": 8192,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-audio",
					"name": "GPT Audio",
					"aliases": ["openai-gpt-audio"],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-audio-mini",
					"name": "GPT Audio Mini",
					"aliases": ["openai-gpt-audio-mini"],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "z-ai/glm-4.7-flash",
					"name": "GLM 4.7 Flash",
					"aliases": ["z-ai/glm-4.7-flash", "z-ai-glm-4-7-flash"],
					"contextWindow": 2e5,
					"maxTokens": 117964,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-5.2-codex",
					"name": "GPT-5.2-Codex",
					"aliases": ["openai/gpt-5.2-codex", "openai-gpt-5-2-codex"],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "z-ai/glm-4.7",
					"name": "GLM 4.7",
					"aliases": ["z-ai/glm-4.7", "z-ai-glm-4-7"],
					"contextWindow": 204800,
					"maxTokens": 131072,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "nvidia/nemotron-3-nano-30b-a3b",
					"name": "Nemotron 3 Nano 30B A3B",
					"aliases": ["nvidia-nemotron-3-nano-30b-a3b"],
					"contextWindow": 262144,
					"maxTokens": 235929,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-5.2-chat",
					"name": "GPT-5.2 Chat",
					"aliases": ["openai/gpt-5.2-chat", "openai-gpt-5-2-chat"],
					"contextWindow": 128e3,
					"maxTokens": 32e3,
					"input": ["image", "text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "mistralai/devstral-2512",
					"name": "Devstral 2 2512",
					"aliases": ["mistralai/devstral-2512", "mistralai-devstral-2512"],
					"contextWindow": 262144,
					"maxTokens": 209715,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "relace/relace-search",
					"name": "Relace Search",
					"aliases": [
						"relace/relace-search",
						"relace-relace-search",
						"relace-search"
					],
					"contextWindow": 256e3,
					"maxTokens": 128e3,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "z-ai/glm-4.6v",
					"name": "GLM 4.6V",
					"aliases": ["z-ai/glm-4.6v", "z-ai-glm-4-6v"],
					"contextWindow": 131072,
					"maxTokens": 32768,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-5.1-codex-max",
					"name": "GPT-5.1-Codex-Max",
					"aliases": ["openai/gpt-5.1-codex-max", "openai-gpt-5-1-codex-max"],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "amazon/nova-2-lite-v1",
					"name": "Nova 2 Lite",
					"aliases": [
						"amazon/nova-2-lite-v1",
						"amazon-nova-2-lite-v1",
						"nova-2-lite-v1"
					],
					"contextWindow": 1e6,
					"maxTokens": 65535,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "mistralai/ministral-14b-2512",
					"name": "Ministral 3 14B 2512",
					"aliases": ["mistralai-ministral-14b-2512"],
					"contextWindow": 262144,
					"maxTokens": 209715,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "mistralai/ministral-8b-2512",
					"name": "Ministral 3 8B 2512",
					"aliases": ["mistralai-ministral-8b-2512"],
					"contextWindow": 262144,
					"maxTokens": 209715,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "mistralai/ministral-3b-2512",
					"name": "Ministral 3 3B 2512",
					"aliases": ["mistralai-ministral-3b-2512"],
					"contextWindow": 131072,
					"maxTokens": 104857,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "mistralai/mistral-large-2512",
					"name": "Mistral Large 3 2512",
					"aliases": ["mistralai/mistral-large-2512", "mistralai-mistral-large-2512"],
					"contextWindow": 262144,
					"maxTokens": 209715,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "deepseek/deepseek-v3.2",
					"name": "DeepSeek V3.2",
					"aliases": ["deepseek/deepseek-v3.2", "deepseek-deepseek-v3-2"],
					"contextWindow": 163840,
					"maxTokens": 147456,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "google/gemini-3-pro-image-preview",
					"name": "Nano Banana Pro (Gemini 3 Pro Image Preview)",
					"aliases": [
						"google/gemini-3-pro-image-preview",
						"google-gemini-3-pro-image-preview",
						"gemini-3-pro-image-preview"
					],
					"contextWindow": 65536,
					"maxTokens": 32768,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-5.1-codex",
					"name": "GPT-5.1-Codex",
					"aliases": ["openai/gpt-5.1-codex", "openai-gpt-5-1-codex"],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-5.1-codex-mini",
					"name": "GPT-5.1-Codex-Mini",
					"aliases": ["openai/gpt-5.1-codex-mini", "openai-gpt-5-1-codex-mini"],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "amazon/nova-premier-v1",
					"name": "Nova Premier 1.0",
					"aliases": [
						"amazon/nova-premier-v1",
						"amazon-nova-premier-v1",
						"nova-premier-v1"
					],
					"contextWindow": 1e6,
					"maxTokens": 32e3,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "mistralai/voxtral-small-24b-2507",
					"name": "Voxtral Small 24B 2507",
					"aliases": ["mistralai-voxtral-small-24b-2507"],
					"contextWindow": 32768,
					"maxTokens": 26214,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-5-image-mini",
					"name": "GPT-5 Image Mini",
					"aliases": [
						"openai/gpt-5-image-mini",
						"openai-gpt-5-image-mini",
						"gpt-5-image-mini"
					],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3-vl-8b-instruct",
					"name": "Qwen3 VL 8B Instruct",
					"aliases": ["qwen-qwen3-vl-8b-instruct"],
					"contextWindow": 262144,
					"maxTokens": 235929,
					"input": ["image", "text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-5-image",
					"name": "GPT-5 Image",
					"aliases": [
						"openai/gpt-5-image",
						"openai-gpt-5-image",
						"gpt-5-image"
					],
					"contextWindow": 4e5,
					"maxTokens": 128e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "google/gemini-2.5-flash-image",
					"name": "Nano Banana (Gemini 2.5 Flash Image)",
					"aliases": [
						"google/gemini-2.5-flash-image",
						"google-gemini-2-5-flash-image",
						"gemini-2-5-flash-image"
					],
					"contextWindow": 32768,
					"maxTokens": 8192,
					"input": ["image", "text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3-vl-30b-a3b-thinking",
					"name": "Qwen3 VL 30B A3B Thinking",
					"aliases": ["qwen-qwen3-vl-30b-a3b-thinking"],
					"contextWindow": 262144,
					"maxTokens": 235929,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3-vl-30b-a3b-instruct",
					"name": "Qwen3 VL 30B A3B Instruct",
					"aliases": ["qwen-qwen3-vl-30b-a3b-instruct"],
					"contextWindow": 262144,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "z-ai/glm-4.6",
					"name": "GLM 4.6",
					"aliases": ["z-ai/glm-4.6", "z-ai-glm-4-6"],
					"contextWindow": 204800,
					"maxTokens": 131072,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "deepseek/deepseek-v3.2-exp",
					"name": "DeepSeek V3.2 Exp",
					"aliases": ["deepseek/deepseek-v3.2-exp", "deepseek-deepseek-v3-2-exp"],
					"contextWindow": 163840,
					"maxTokens": 147456,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "thedrummer/cydonia-24b-v4.1",
					"name": "Cydonia 24B V4.1",
					"aliases": [
						"thedrummer/cydonia-24b-v4.1",
						"thedrummer-cydonia-24b-v4-1",
						"cydonia-24b-v4-1"
					],
					"contextWindow": 131072,
					"maxTokens": 117964,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "relace/relace-apply-3",
					"name": "Relace Apply 3",
					"aliases": [
						"relace/relace-apply-3",
						"relace-relace-apply-3",
						"relace-apply-3"
					],
					"contextWindow": 256e3,
					"maxTokens": 128e3,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3-vl-235b-a22b-instruct",
					"name": "Qwen3 VL 235B A22B Instruct",
					"aliases": ["qwen-qwen3-vl-235b-a22b-instruct"],
					"contextWindow": 262144,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "deepseek/deepseek-v3.1-terminus",
					"name": "DeepSeek V3.1 Terminus",
					"aliases": ["deepseek/deepseek-v3.1-terminus", "deepseek-deepseek-v3-1-terminus"],
					"contextWindow": 163840,
					"maxTokens": 147456,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3-coder-flash",
					"name": "Qwen3 Coder Flash",
					"aliases": ["qwen-qwen3-coder-flash"],
					"contextWindow": 1e6,
					"maxTokens": 65536,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3-next-80b-a3b-instruct",
					"name": "Qwen3 Next 80B A3B Instruct",
					"aliases": ["qwen-qwen3-next-80b-a3b-instruct"],
					"contextWindow": 262144,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "moonshotai/kimi-k2-0905",
					"name": "Kimi K2 0905",
					"aliases": ["moonshotai-kimi-k2-0905"],
					"contextWindow": 262144,
					"maxTokens": 98304,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "nousresearch/hermes-4-405b",
					"name": "Hermes 4 405B",
					"aliases": [
						"nousresearch/hermes-4-405b",
						"nousresearch-hermes-4-405b",
						"hermes-4-405b"
					],
					"contextWindow": 131072,
					"maxTokens": 117964,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "deepseek/deepseek-chat-v3.1",
					"name": "DeepSeek V3.1",
					"aliases": ["deepseek/deepseek-chat-v3.1", "deepseek-deepseek-chat-v3-1"],
					"contextWindow": 163840,
					"maxTokens": 147456,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "mistralai/mistral-medium-3.1",
					"name": "Mistral Medium 3.1",
					"aliases": ["mistralai/mistral-medium-3.1", "mistralai-mistral-medium-3-1"],
					"contextWindow": 131072,
					"maxTokens": 104857,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "z-ai/glm-4.5v",
					"name": "GLM 4.5V",
					"aliases": ["z-ai/glm-4.5v", "z-ai-glm-4-5v"],
					"contextWindow": 65536,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-oss-120b",
					"name": "gpt-oss-120b",
					"aliases": ["openai/gpt-oss-120b"],
					"contextWindow": 131072,
					"maxTokens": 65536,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-oss-20b",
					"name": "gpt-oss-20b",
					"aliases": ["openai/gpt-oss-20b"],
					"contextWindow": 131072,
					"maxTokens": 117964,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "anthropic/claude-opus-4.1",
					"name": "Claude Opus 4.1",
					"aliases": ["anthropic/claude-opus-4.1", "anthropic-claude-opus-4-1"],
					"contextWindow": 2e5,
					"maxTokens": 32e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "mistralai/codestral-2508",
					"name": "Codestral 2508",
					"aliases": ["mistralai-codestral-2508"],
					"contextWindow": 256e3,
					"maxTokens": 204800,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3-coder-30b-a3b-instruct",
					"name": "Qwen3 Coder 30B A3B Instruct",
					"aliases": ["qwen-qwen3-coder-30b-a3b-instruct"],
					"contextWindow": 262144,
					"maxTokens": 235929,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3-30b-a3b-instruct-2507",
					"name": "Qwen3 30B A3B Instruct 2507",
					"aliases": ["qwen-qwen3-30b-a3b-instruct-2507"],
					"contextWindow": 262144,
					"maxTokens": 235929,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "z-ai/glm-4.5",
					"name": "GLM 4.5",
					"aliases": ["z-ai/glm-4.5", "z-ai-glm-4-5"],
					"contextWindow": 131072,
					"maxTokens": 98304,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "z-ai/glm-4.5-air",
					"name": "GLM 4.5 Air",
					"aliases": ["z-ai/glm-4.5-air", "z-ai-glm-4-5-air"],
					"contextWindow": 131072,
					"maxTokens": 98304,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3-235b-a22b-thinking-2507",
					"name": "Qwen3 235B A22B Thinking 2507",
					"aliases": ["qwen-qwen3-235b-a22b-thinking-2507"],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3-coder",
					"name": "Qwen3 Coder 480B A35B",
					"aliases": ["qwen-qwen3-coder"],
					"contextWindow": 262144,
					"maxTokens": 65536,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "bytedance/ui-tars-1.5-7b",
					"name": "UI-TARS 7B",
					"aliases": [
						"bytedance/ui-tars-1.5-7b",
						"bytedance-ui-tars-1-5-7b",
						"ui-tars-1-5-7b"
					],
					"contextWindow": 128e3,
					"maxTokens": 2048,
					"input": ["image", "text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3-235b-a22b-2507",
					"name": "Qwen3 235B A22B Instruct 2507",
					"aliases": ["qwen-qwen3-235b-a22b-2507"],
					"contextWindow": 262144,
					"maxTokens": 117964,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "moonshotai/kimi-k2",
					"name": "Kimi K2 0711",
					"aliases": ["moonshotai-kimi-k2"],
					"contextWindow": 131072,
					"maxTokens": 98304,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "cognitivecomputations/dolphin-mistral-24b-venice-edition",
					"name": "Uncensored",
					"aliases": [
						"cognitivecomputations/dolphin-mistral-24b-venice-edition",
						"cognitivecomputations-dolphin-mistral-24b-venice-edition",
						"dolphin-mistral-24b-venice-edition"
					],
					"contextWindow": 128e3,
					"maxTokens": 8192,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "tencent/hunyuan-a13b-instruct",
					"name": "Hunyuan A13B Instruct",
					"aliases": [
						"tencent/hunyuan-a13b-instruct",
						"tencent-hunyuan-a13b-instruct",
						"hunyuan-a13b-instruct"
					],
					"contextWindow": 131072,
					"maxTokens": 117964,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "morph/morph-v3-large",
					"name": "Morph V3 Large",
					"aliases": [
						"morph/morph-v3-large",
						"morph-morph-v3-large",
						"morph-v3-large"
					],
					"contextWindow": 262144,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "morph/morph-v3-fast",
					"name": "Morph V3 Fast",
					"aliases": [
						"morph/morph-v3-fast",
						"morph-morph-v3-fast",
						"morph-v3-fast"
					],
					"contextWindow": 262144,
					"maxTokens": 131072,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "mistralai/mistral-small-3.2-24b-instruct",
					"name": "Mistral Small 3.2 24B",
					"aliases": ["mistralai/mistral-small-3.2-24b-instruct", "mistralai-mistral-small-3-2-24b-instruct"],
					"contextWindow": 256e3,
					"maxTokens": 26214,
					"input": ["image", "text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "google/gemini-2.5-pro-preview",
					"name": "Gemini 2.5 Pro Preview 06-05",
					"aliases": ["google/gemini-2.5-pro-preview", "google-gemini-2-5-pro-preview"],
					"contextWindow": 1048576,
					"maxTokens": 65536,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "deepseek/deepseek-r1-0528",
					"name": "R1 0528",
					"aliases": ["deepseek/deepseek-r1-0528", "deepseek-deepseek-r1-0528"],
					"contextWindow": 163840,
					"maxTokens": 32768,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "mistralai/mistral-medium-3",
					"name": "Mistral Medium 3",
					"aliases": ["mistralai-mistral-medium-3"],
					"contextWindow": 131072,
					"maxTokens": 104857,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "meta-llama/llama-guard-4-12b",
					"name": "Llama Guard 4 12B",
					"aliases": [
						"meta-llama/llama-guard-4-12b",
						"meta-llama-llama-guard-4-12b",
						"llama-guard-4-12b"
					],
					"contextWindow": 163840,
					"maxTokens": 16384,
					"input": ["image", "text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3-30b-a3b",
					"name": "Qwen3 30B A3B",
					"aliases": ["qwen-qwen3-30b-a3b"],
					"contextWindow": 40960,
					"maxTokens": 16384,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3-14b",
					"name": "Qwen3 14B",
					"aliases": ["qwen-qwen3-14b"],
					"contextWindow": 40960,
					"maxTokens": 16384,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen3-32b",
					"name": "Qwen3 32B",
					"aliases": ["qwen-qwen3-32b"],
					"contextWindow": 131072,
					"maxTokens": 16384,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "meta-llama/llama-4-maverick",
					"name": "Llama 4 Maverick",
					"aliases": [
						"meta-llama/llama-4-maverick",
						"meta-llama-llama-4-maverick",
						"llama-4-maverick"
					],
					"contextWindow": 524288,
					"maxTokens": 32768,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "meta-llama/llama-4-scout",
					"name": "Llama 4 Scout",
					"aliases": [
						"meta-llama/llama-4-scout",
						"meta-llama-llama-4-scout",
						"llama-4-scout"
					],
					"contextWindow": 1310720,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "deepseek/deepseek-chat-v3-0324",
					"name": "DeepSeek V3 0324",
					"aliases": ["deepseek-deepseek-chat-v3-0324"],
					"contextWindow": 163840,
					"maxTokens": 115200,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "mistralai/mistral-small-3.1-24b-instruct",
					"name": "Mistral Small 3.1 24B",
					"aliases": ["mistralai/mistral-small-3.1-24b-instruct", "mistralai-mistral-small-3-1-24b-instruct"],
					"contextWindow": 128e3,
					"maxTokens": 102400,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "google/gemma-3-12b-it",
					"name": "Gemma 3 12B",
					"aliases": ["google-gemma-3-12b-it"],
					"contextWindow": 131072,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "rekaai/reka-flash-3",
					"name": "Reka Flash 3",
					"aliases": [
						"rekaai/reka-flash-3",
						"rekaai-reka-flash-3",
						"reka-flash-3"
					],
					"contextWindow": 65536,
					"maxTokens": 58982,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "thedrummer/skyfall-36b-v2",
					"name": "Skyfall 36B V2",
					"aliases": [
						"thedrummer/skyfall-36b-v2",
						"thedrummer-skyfall-36b-v2",
						"skyfall-36b-v2"
					],
					"contextWindow": 32768,
					"maxTokens": 29491,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "perplexity/sonar-deep-research",
					"name": "Sonar Deep Research",
					"aliases": [
						"perplexity/sonar-deep-research",
						"perplexity-sonar-deep-research",
						"sonar-deep-research"
					],
					"contextWindow": 128e3,
					"maxTokens": 115200,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "mistralai/mistral-saba",
					"name": "Saba",
					"aliases": ["mistralai-mistral-saba"],
					"contextWindow": 32768,
					"maxTokens": 26214,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "aion-labs/aion-rp-llama-3.1-8b",
					"name": "Aion-RP 1.0 (8B)",
					"aliases": [
						"aion-labs/aion-rp-llama-3.1-8b",
						"aion-labs-aion-rp-llama-3-1-8b",
						"aion-rp-llama-3-1-8b"
					],
					"contextWindow": 32768,
					"maxTokens": 29491,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen2.5-vl-72b-instruct",
					"name": "Qwen2.5 VL 72B Instruct",
					"aliases": [
						"qwen/qwen2.5-vl-72b-instruct",
						"qwen-qwen2-5-vl-72b-instruct",
						"qwen2-5-vl-72b-instruct"
					],
					"contextWindow": 128e3,
					"maxTokens": 115200,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen-plus",
					"name": "Qwen-Plus",
					"aliases": ["qwen-qwen-plus"],
					"contextWindow": 1e6,
					"maxTokens": 32768,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "mistralai/mistral-small-24b-instruct-2501",
					"name": "Mistral Small 3",
					"aliases": [
						"mistralai/mistral-small-24b-instruct-2501",
						"mistralai-mistral-small-24b-instruct-2501",
						"mistral-small-24b-instruct-2501"
					],
					"contextWindow": 32768,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "microsoft/phi-4",
					"name": "Phi 4",
					"aliases": [
						"microsoft/phi-4",
						"microsoft-phi-4",
						"phi-4"
					],
					"contextWindow": 16384,
					"maxTokens": 14745,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "deepseek/deepseek-chat",
					"name": "DeepSeek V3",
					"aliases": ["deepseek-deepseek-chat"],
					"contextWindow": 163840,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "cohere/command-r7b-12-2024",
					"name": "Command R7B (12-2024)",
					"aliases": [
						"cohere/command-r7b-12-2024",
						"cohere-command-r7b-12-2024",
						"command-r7b-12-2024"
					],
					"contextWindow": 128e3,
					"maxTokens": 4e3,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "meta-llama/llama-3.3-70b-instruct",
					"name": "Llama 3.3 70B Instruct",
					"aliases": ["meta-llama/llama-3.3-70b-instruct", "meta-llama-llama-3-3-70b-instruct"],
					"contextWindow": 131072,
					"maxTokens": 115200,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "amazon/nova-lite-v1",
					"name": "Nova Lite 1.0",
					"aliases": [
						"amazon/nova-lite-v1",
						"amazon-nova-lite-v1",
						"nova-lite-v1"
					],
					"contextWindow": 3e5,
					"maxTokens": 5120,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "amazon/nova-micro-v1",
					"name": "Nova Micro 1.0",
					"aliases": [
						"amazon/nova-micro-v1",
						"amazon-nova-micro-v1",
						"nova-micro-v1"
					],
					"contextWindow": 128e3,
					"maxTokens": 5120,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "amazon/nova-pro-v1",
					"name": "Nova Pro 1.0",
					"aliases": [
						"amazon/nova-pro-v1",
						"amazon-nova-pro-v1",
						"nova-pro-v1"
					],
					"contextWindow": 3e5,
					"maxTokens": 5120,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "mistralai/mistral-large-2407",
					"name": "Mistral Large 2407",
					"aliases": ["mistralai-mistral-large-2407"],
					"contextWindow": 131072,
					"maxTokens": 104857,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen-2.5-coder-32b-instruct",
					"name": "Qwen2.5 Coder 32B Instruct",
					"aliases": [
						"qwen/qwen-2.5-coder-32b-instruct",
						"qwen-qwen-2-5-coder-32b-instruct",
						"qwen-2-5-coder-32b-instruct"
					],
					"contextWindow": 32768,
					"maxTokens": 29491,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "thedrummer/unslopnemo-12b",
					"name": "UnslopNemo 12B",
					"aliases": [
						"thedrummer/unslopnemo-12b",
						"thedrummer-unslopnemo-12b",
						"unslopnemo-12b"
					],
					"contextWindow": 1024e3,
					"maxTokens": 819200,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "anthracite-org/magnum-v4-72b",
					"name": "Magnum v4 72B",
					"aliases": [
						"anthracite-org/magnum-v4-72b",
						"anthracite-org-magnum-v4-72b",
						"magnum-v4-72b"
					],
					"contextWindow": 32768,
					"maxTokens": 4096,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "meta-llama/llama-3.2-1b-instruct",
					"name": "Llama 3.2 1B Instruct",
					"aliases": [
						"meta-llama/llama-3.2-1b-instruct",
						"meta-llama-llama-3-2-1b-instruct",
						"llama-3-2-1b-instruct"
					],
					"contextWindow": 6e4,
					"maxTokens": 54e3,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "meta-llama/llama-3.2-3b-instruct",
					"name": "Llama 3.2 3B Instruct",
					"aliases": [
						"meta-llama/llama-3.2-3b-instruct",
						"meta-llama-llama-3-2-3b-instruct",
						"llama-3-2-3b-instruct"
					],
					"contextWindow": 131072,
					"maxTokens": 117964,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "qwen/qwen-2.5-72b-instruct",
					"name": "Qwen2.5 72B Instruct",
					"aliases": ["qwen/qwen-2.5-72b-instruct", "qwen-qwen-2-5-72b-instruct"],
					"contextWindow": 32768,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "cohere/command-r-08-2024",
					"name": "Command R (08-2024)",
					"aliases": [
						"cohere/command-r-08-2024",
						"cohere-command-r-08-2024",
						"command-r-08-2024"
					],
					"contextWindow": 128e3,
					"maxTokens": 4e3,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "cohere/command-r-plus-08-2024",
					"name": "Command R+ (08-2024)",
					"aliases": [
						"cohere/command-r-plus-08-2024",
						"cohere-command-r-plus-08-2024",
						"command-r-plus-08-2024"
					],
					"contextWindow": 128e3,
					"maxTokens": 4e3,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "sao10k/l3.1-euryale-70b",
					"name": "Llama 3.1 Euryale 70B v2.2",
					"aliases": [
						"sao10k/l3.1-euryale-70b",
						"sao10k-l3-1-euryale-70b",
						"l3-1-euryale-70b"
					],
					"contextWindow": 131072,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "sao10k/l3-lunaris-8b",
					"name": "Llama 3 8B Lunaris",
					"aliases": [
						"sao10k/l3-lunaris-8b",
						"sao10k-l3-lunaris-8b",
						"l3-lunaris-8b"
					],
					"contextWindow": 8192,
					"maxTokens": 7372,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "meta-llama/llama-3.1-70b-instruct",
					"name": "Llama 3.1 70B Instruct",
					"aliases": [
						"meta-llama/llama-3.1-70b-instruct",
						"meta-llama-llama-3-1-70b-instruct",
						"llama-3-1-70b-instruct"
					],
					"contextWindow": 131072,
					"maxTokens": 8192,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "meta-llama/llama-3.1-8b-instruct",
					"name": "Llama 3.1 8B Instruct",
					"aliases": ["meta-llama/llama-3.1-8b-instruct", "meta-llama-llama-3-1-8b-instruct"],
					"contextWindow": 131072,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "mistralai/mistral-nemo",
					"name": "Mistral Nemo",
					"aliases": ["mistralai/mistral-nemo", "mistralai-mistral-nemo"],
					"contextWindow": 131072,
					"maxTokens": 16384,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-4o-mini-2024-07-18",
					"name": "GPT-4o-mini (2024-07-18)",
					"aliases": ["openai-gpt-4o-mini-2024-07-18"],
					"contextWindow": 128e3,
					"maxTokens": 16384,
					"input": ["text", "image"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "google/gemma-2-27b-it",
					"name": "Gemma 2 27B",
					"aliases": [
						"google/gemma-2-27b-it",
						"google-gemma-2-27b-it",
						"gemma-2-27b-it"
					],
					"contextWindow": 8192,
					"maxTokens": 2048,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "mistralai/mixtral-8x22b-instruct",
					"name": "Mixtral 8x22B Instruct",
					"aliases": ["mistralai-mixtral-8x22b-instruct"],
					"contextWindow": 65536,
					"maxTokens": 52428,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "mistralai/mistral-large",
					"name": "Mistral Large",
					"aliases": ["mistralai-mistral-large"],
					"contextWindow": 128e3,
					"maxTokens": 102400,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-3.5-turbo-0613",
					"name": "GPT-3.5 Turbo (older v0613)",
					"aliases": ["openai/gpt-3.5-turbo-0613", "openai-gpt-3-5-turbo-0613"],
					"contextWindow": 4095,
					"maxTokens": 3685,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openai/gpt-3.5-turbo-16k",
					"name": "GPT-3.5 Turbo 16k",
					"aliases": ["openai/gpt-3.5-turbo-16k", "openai-gpt-3-5-turbo-16k"],
					"contextWindow": 16385,
					"maxTokens": 4096,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "mancer/weaver",
					"name": "Weaver (alpha)",
					"aliases": [
						"mancer/weaver",
						"mancer-weaver",
						"weaver"
					],
					"contextWindow": 8e3,
					"maxTokens": 6e3,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "undi95/remm-slerp-l2-13b",
					"name": "ReMM SLERP 13B",
					"aliases": [
						"undi95/remm-slerp-l2-13b",
						"undi95-remm-slerp-l2-13b",
						"remm-slerp-l2-13b"
					],
					"contextWindow": 6144,
					"maxTokens": 5529,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "gryphe/mythomax-l2-13b",
					"name": "MythoMax 13B",
					"aliases": [
						"gryphe/mythomax-l2-13b",
						"gryphe-mythomax-l2-13b",
						"mythomax-l2-13b"
					],
					"contextWindow": 8192,
					"maxTokens": 3686,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openrouter/auto",
					"name": "Auto Router",
					"aliases": [
						"openrouter/auto",
						"openrouter-auto",
						"auto"
					],
					"contextWindow": 2e6,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openrouter/auto-code",
					"name": "Auto Code",
					"aliases": [
						"openrouter/auto-code",
						"openrouter-auto-code",
						"auto-code"
					],
					"contextWindow": 2e6,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "typesafe/jev-router",
					"name": "Jev Router",
					"aliases": [
						"typesafe/jev-router",
						"typesafe-jev-router",
						"jev-router"
					],
					"contextWindow": 1e6,
					"maxTokens": 64e3,
					"input": ["image", "text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "nvidia/switchyard",
					"name": "Switchyard",
					"aliases": [
						"nvidia/switchyard",
						"nvidia-switchyard",
						"switchyard"
					],
					"contextWindow": 1e6,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openrouter/auto-beta",
					"name": "Auto Router (Beta)",
					"aliases": [
						"openrouter/auto-beta",
						"openrouter-auto-beta",
						"auto-beta"
					],
					"contextWindow": 2e6,
					"maxTokens": 64e3,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openrouter/fusion",
					"name": "Fusion",
					"aliases": [
						"openrouter/fusion",
						"openrouter-fusion",
						"fusion"
					],
					"contextWindow": 1e6,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openrouter/pareto-code",
					"name": "Pareto Code Router",
					"aliases": [
						"openrouter/pareto-code",
						"openrouter-pareto-code",
						"pareto-code"
					],
					"contextWindow": 2e6,
					"input": ["text"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openrouter/free",
					"name": "Free Models Router",
					"aliases": [
						"openrouter/free",
						"openrouter-free",
						"free"
					],
					"contextWindow": 2e5,
					"input": ["text", "image"],
					"reasoningEfforts": {
						"off": null,
						"low": "low",
						"medium": "medium",
						"high": "high"
					},
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				},
				{
					"id": "openrouter/bodybuilder",
					"name": "Body Builder (beta)",
					"aliases": [
						"openrouter/bodybuilder",
						"openrouter-bodybuilder",
						"bodybuilder"
					],
					"contextWindow": 128e3,
					"input": ["text"],
					"sourceLabel": "OpenRouter catalog 2026-11-13",
					"sourceUrl": "https://openrouter.ai/api/v1/models"
				}
			]
		};
		//#endregion
		//#region src/client/model-presets.ts
		const ONLINE_PRESET_URL = "https://raw.githubusercontent.com/Jensen-Yao/dsh-model-palette/main/assets/model-presets.json";
		const BUNDLED_PRESET_REGISTRY = validateRegistry(model_presets_default);
		/** Normalize model aliases without guessing across different model families. */
		function normalizeModelAlias(value) {
			return value.trim().toLocaleLowerCase().replace(/:free$/u, "").replace(/[._\s]+/gu, "-").replace(/-+/gu, "-");
		}
		/** Find a trustworthy exact alias match, including the final segment of provider/model ids. */
		function matchModelPreset(modelId, presets) {
			const normalized = normalizeModelAlias(modelId);
			const tail = normalizeModelAlias(modelId.split("/").at(-1) ?? modelId);
			return presets.find((preset) => preset.aliases.some((alias) => {
				const candidate = normalizeModelAlias(alias);
				return candidate === normalized || candidate === tail;
			}));
		}
		/** Apply a preset to one model while retaining every unrelated compatibility field. */
		function applyModelPreset(model, preset, overwrite) {
			const next = structuredClone(model);
			if (preset.contextWindow !== void 0 && (overwrite || positiveInteger(next.contextWindow) === void 0)) next.contextWindow = preset.contextWindow;
			if (preset.maxTokens !== void 0 && (overwrite || positiveInteger(next.maxTokens) === void 0)) next.maxTokens = preset.maxTokens;
			if (preset.input !== void 0 && (overwrite || !Array.isArray(next.input) || next.input.length === 0)) next.input = [...preset.input];
			if (preset.reasoningEfforts !== void 0 && (overwrite || next.reasoningEfforts === void 0)) next.reasoningEfforts = structuredClone(preset.reasoningEfforts);
			return next;
		}
		/** Load the current GitHub registry, retaining the bundled registry as an offline fallback. */
		async function loadOnlinePresetRegistry(fetcher = fetch) {
			const response = await fetcher(ONLINE_PRESET_URL, {
				cache: "no-store",
				signal: AbortSignal.timeout(8e3)
			});
			if (!response.ok) throw new Error(`preset registry returned HTTP ${response.status}`);
			return validateRegistry(await response.json());
		}
		function validateRegistry(value) {
			if (!isRecord$1(value) || typeof value.version !== "number" || !Number.isInteger(value.version) || typeof value.updatedAt !== "string" || !Array.isArray(value.presets)) throw new TypeError("invalid model preset registry");
			const presets = value.presets.map((entry) => {
				if (!isRecord$1(entry) || typeof entry.id !== "string" || typeof entry.name !== "string" || !Array.isArray(entry.aliases) || entry.aliases.some((alias) => typeof alias !== "string") || typeof entry.sourceLabel !== "string" || typeof entry.sourceUrl !== "string") throw new TypeError("invalid model preset entry");
				const contextWindow = optionalPositiveInteger(entry.contextWindow, "contextWindow");
				const maxTokens = optionalPositiveInteger(entry.maxTokens, "maxTokens");
				const input = entry.input === void 0 ? void 0 : validateInput(entry.input);
				const reasoningEfforts = entry.reasoningEfforts === void 0 ? void 0 : validateReasoningEfforts(entry.reasoningEfforts);
				return {
					id: entry.id,
					name: entry.name,
					aliases: [...entry.aliases],
					...contextWindow === void 0 ? {} : { contextWindow },
					...maxTokens === void 0 ? {} : { maxTokens },
					...input === void 0 ? {} : { input },
					...reasoningEfforts === void 0 ? {} : { reasoningEfforts },
					sourceLabel: entry.sourceLabel,
					sourceUrl: entry.sourceUrl
				};
			});
			return {
				version: value.version,
				updatedAt: value.updatedAt,
				presets
			};
		}
		function optionalPositiveInteger(value, label) {
			if (value === void 0) return void 0;
			const parsed = positiveInteger(value);
			if (parsed === void 0) throw new TypeError(`${label} must be a positive integer`);
			return parsed;
		}
		function positiveInteger(value) {
			return typeof value === "number" && Number.isInteger(value) && value > 0 ? value : void 0;
		}
		function validateInput(value) {
			if (!Array.isArray(value) || value.some((item) => item !== "text" && item !== "image")) throw new TypeError("input must contain only text or image");
			return [...new Set(value)];
		}
		function validateReasoningEfforts(value) {
			if (!isRecord$1(value)) throw new TypeError("reasoningEfforts must be an object");
			const levels = /* @__PURE__ */ new Set([
				"off",
				"minimal",
				"low",
				"medium",
				"high",
				"xhigh",
				"max"
			]);
			const result = {};
			for (const [level, wire] of Object.entries(value)) {
				if (!levels.has(level) || wire !== null && (typeof wire !== "string" || wire === "")) throw new TypeError("reasoningEfforts contains an invalid level or wire value");
				if (wire === null && level !== "off") throw new TypeError("only reasoningEfforts.off may be null");
				result[level] = wire;
			}
			if (Object.keys(result).length === 0 || !Object.keys(result).some((level) => level !== "off")) throw new TypeError("reasoningEfforts must offer at least one enabled level");
			return result;
		}
		function isRecord$1(value) {
			return typeof value === "object" && value !== null && !Array.isArray(value);
		}
		//#endregion
		//#region src/client/model-config.ts
		const PROVIDER_ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/;
		const CREDENTIAL_REF_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;
		const REASONING_LEVELS = [
			"off",
			"minimal",
			"low",
			"medium",
			"high",
			"xhigh",
			"max"
		];
		/** Compact token-count badge: 1050000 → "1.05M", 272000 → "272k", 4096 → "4096". */
		function formatTokenCount(value) {
			if (!Number.isFinite(value) || value <= 0) return "?";
			if (value >= 1e6) {
				const millions = value / 1e6;
				return `${millions >= 10 ? String(Math.round(millions)) : millions.toFixed(millions % 1 === 0 ? 0 : 2).replace(/0+$/u, "").replace(/\.$/u, "")}M`;
			}
			if (value >= 1e3) return `${Math.round(value / 1e3)}k`;
			return String(value);
		}
		/** Render cap for long model lists: above the threshold only the first N rows render until expanded. */
		function applyModelRenderLimit(items, showAll) {
			if (showAll || items.length < 60) return {
				rendered: items,
				hidden: 0
			};
			return {
				rendered: items.slice(0, 50),
				hidden: items.length - 50
			};
		}
		const UNIVERSAL_REASONING_EFFORTS = {
			off: null,
			minimal: "minimal",
			low: "low",
			medium: "medium",
			high: "high",
			xhigh: "xhigh",
			max: "max"
		};
		/** Reasoning levels OpenRouter documents for its unified reasoning parameter; used to prefill free-model forms. */
		const FREE_REASONING_EFFORTS = {
			off: null,
			minimal: "minimal",
			low: "low",
			medium: "medium",
			high: "high"
		};
		/** Prefill reasoning efforts for free models whose upstream catalog reports reasoning support. */
		function prefillFreeReasoningEfforts(models, reasoningIds) {
			let prefilled = 0;
			return {
				models: models.map((model) => {
					const id = typeof model.id === "string" ? model.id : "";
					if (!reasoningIds.has(id) || model.reasoningEfforts !== void 0) return model;
					prefilled += 1;
					return {
						...structuredClone(model),
						reasoningEfforts: structuredClone(FREE_REASONING_EFFORTS)
					};
				}),
				prefilled
			};
		}
		function isRecord(value) {
			return typeof value === "object" && value !== null && !Array.isArray(value);
		}
		function recordAt(value, path) {
			let current = value;
			for (const part of path) {
				if (!isRecord(current)) return void 0;
				current = current[part];
			}
			return isRecord(current) ? current : void 0;
		}
		function providerProfiles(value) {
			const providers = recordAt(value, ["providers"]);
			if (providers === void 0) return {};
			return Object.fromEntries(Object.entries(providers).filter((entry) => isRecord(entry[1])));
		}
		function deriveCredentialRef(provider) {
			return `${provider.toUpperCase().replace(/[^A-Z0-9]+/gu, "_")}_API_KEY`;
		}
		function nextProviderCopyId(sourceId, existingIds) {
			const base = `${sourceId || "provider"}-copy`;
			const existing = new Set(existingIds);
			if (!existing.has(base)) return base;
			let suffix = 2;
			while (existing.has(`${base}-${suffix}`)) suffix += 1;
			return `${base}-${suffix}`;
		}
		/** Allocate a Completions branch id without replacing an existing provider. */
		function nextProtocolBranchId(sourceId, existingIds) {
			const base = `${sourceId || "provider"}-completions`;
			const existing = new Set(existingIds);
			if (!existing.has(base)) return base;
			let suffix = 2;
			while (existing.has(`${base}-${suffix}`)) suffix += 1;
			return `${base}-${suffix}`;
		}
		function stringField(value, key) {
			return typeof value[key] === "string" ? value[key] : "";
		}
		function modelRecords(profile) {
			if (!Array.isArray(profile.models)) return [];
			return profile.models.filter(isRecord).map((model) => structuredClone(model));
		}
		/** Materialize a provider's effective model list and remove catalog-only overrides. */
		function materializeProviderModels(profile, models) {
			const next = structuredClone(profile);
			next.models = models.map((model) => structuredClone(model));
			delete next.modelOverrides;
			return next;
		}
		function duplicateModelTemplate(model) {
			const next = structuredClone(model);
			delete next.id;
			delete next.name;
			return next;
		}
		function duplicateModelIds(models) {
			const counts = /* @__PURE__ */ new Map();
			for (const model of models) {
				const id = typeof model.id === "string" ? model.id.trim() : "";
				if (id !== "") counts.set(id, (counts.get(id) ?? 0) + 1);
			}
			return [...counts.entries()].filter(([, count]) => count > 1).map(([id]) => id);
		}
		function setOptionalString(source, key, value) {
			const next = structuredClone(source);
			const normalized = value.trim();
			if (normalized === "") delete next[key];
			else next[key] = normalized;
			return next;
		}
		function setOptionalPositiveInteger(source, key, value) {
			const next = structuredClone(source);
			if (value.trim() === "") {
				delete next[key];
				return next;
			}
			const parsed = Number(value);
			if (!Number.isInteger(parsed) || parsed <= 0) throw new Error(`${key} must be a positive integer`);
			next[key] = parsed;
			return next;
		}
		function inputMode(source, key = "input") {
			const input = Array.isArray(source[key]) ? source[key] : [];
			const text = input.includes("text");
			const image = input.includes("image");
			if (text && image) return "text-image";
			if (text) return "text";
			if (image) return "image";
			return "inherit";
		}
		function setInputMode(source, mode, key = "input") {
			const next = structuredClone(source);
			if (mode === "inherit") delete next[key];
			else if (mode === "text") next[key] = ["text"];
			else if (mode === "image") next[key] = ["image"];
			else next[key] = ["text", "image"];
			return next;
		}
		function setCompatField(source, key, value) {
			const next = structuredClone(source);
			const compat = isRecord(next.compat) ? structuredClone(next.compat) : {};
			if (value === void 0 || value === "") delete compat[key];
			else compat[key] = value;
			if (Object.keys(compat).length === 0) delete next.compat;
			else next.compat = compat;
			return next;
		}
		function compatValue(source, key) {
			return isRecord(source.compat) ? source.compat[key] : void 0;
		}
		function reasoningEffortsValue(source) {
			if (source.reasoningEfforts === false) return false;
			if (!isRecord(source.reasoningEfforts)) return void 0;
			const efforts = {};
			for (const level of REASONING_LEVELS) {
				const value = source.reasoningEfforts[level];
				if (value === null || typeof value === "string") efforts[level] = value;
			}
			return efforts;
		}
		function setReasoningMode(source, mode) {
			const next = structuredClone(source);
			if (mode === "inherit") delete next.reasoningEfforts;
			else if (mode === "disabled") next.reasoningEfforts = false;
			else next.reasoningEfforts = structuredClone(UNIVERSAL_REASONING_EFFORTS);
			return next;
		}
		function setReasoningEffort(source, level, enabled, wireValue) {
			const next = structuredClone(source);
			const current = reasoningEffortsValue(next);
			const efforts = current === void 0 || current === false ? {} : structuredClone(current);
			if (!enabled) delete efforts[level];
			else if (level === "off") efforts.off = wireValue?.trim() || null;
			else efforts[level] = wireValue?.trim() || level;
			if (!REASONING_LEVELS.some((candidate) => candidate !== "off" && Object.hasOwn(efforts, candidate))) delete next.reasoningEfforts;
			else next.reasoningEfforts = efforts;
			return next;
		}
		/** Add selectable reasoning levels and provider-aware dispatch defaults without replacing manual compatibility values. */
		function applyUniversalReasoningDefaults(providerId, profile, model) {
			return applyReasoningDispatchDefaults(providerId, profile, setReasoningMode(model, "all"));
		}
		/** Add provider-aware reasoning dispatch compatibility without changing the model's offered levels. */
		function applyReasoningDispatchDefaults(providerId, profile, model) {
			let next = structuredClone(model);
			const protocol = stringField(profile, "api");
			if (protocol !== "openai-completions") return next;
			const explicitFormat = compatValue(next, "thinkingFormat");
			const format = typeof explicitFormat === "string" ? explicitFormat : inferThinkingFormat(providerId, profile, next);
			if (format !== void 0) next = setCompatDefault(next, "thinkingFormat", format);
			if (format === "qwen" || format === "qwen-chat-template" || format === "chat-template") next = setCompatDefault(next, "supportsReasoningEffort", false);
			else if (format !== "openrouter" && format !== "ant-ling" && format !== "string-thinking") next = setCompatDefault(next, "supportsReasoningEffort", true);
			return applyReasoningCompatibilityDefaults(protocol, next).model;
		}
		/** Add universal reasoning controls to every explicitly declared model or override on one route. */
		function applyUniversalReasoningToProvider(providerId, profile) {
			const next = structuredClone(profile);
			let changed = 0;
			const models = modelRecords(next).map((model) => {
				const updated = applyUniversalReasoningDefaults(providerId, next, model);
				if (JSON.stringify(updated) !== JSON.stringify(model)) changed += 1;
				return updated;
			});
			if (models.length > 0) next.models = models;
			if (isRecord(next.modelOverrides)) next.modelOverrides = Object.fromEntries(Object.entries(next.modelOverrides).map(([modelId, value]) => {
				if (!isRecord(value)) return [modelId, value];
				const updated = applyUniversalReasoningDefaults(providerId, next, {
					id: modelId,
					...value
				});
				delete updated.id;
				if (JSON.stringify(updated) !== JSON.stringify(value)) changed += 1;
				return [modelId, updated];
			}));
			return {
				profile: next,
				changed
			};
		}
		/** Ensure one selectable model has all reasoning levels, using modelOverrides for inherited catalogs. */
		function ensureModelReasoning(providerId, profile, modelId) {
			const next = structuredClone(profile);
			const models = modelRecords(next);
			const position = models.findIndex((model) => model.id === modelId);
			if (position >= 0) {
				const current = models[position] ?? {};
				const updated = applyUniversalReasoningDefaults(providerId, next, current);
				if (JSON.stringify(updated) === JSON.stringify(current)) return {
					profile: next,
					changed: false
				};
				models[position] = updated;
				next.models = models;
				return {
					profile: next,
					changed: true
				};
			}
			const overrides = isRecord(next.modelOverrides) ? structuredClone(next.modelOverrides) : {};
			const current = isRecord(overrides[modelId]) ? structuredClone(overrides[modelId]) : {};
			const updated = applyUniversalReasoningDefaults(providerId, next, {
				id: modelId,
				...current
			});
			delete updated.id;
			if (JSON.stringify(updated) === JSON.stringify(current)) return {
				profile: next,
				changed: false
			};
			overrides[modelId] = updated;
			next.modelOverrides = overrides;
			return {
				profile: next,
				changed: true
			};
		}
		function inferThinkingFormat(providerId, profile, model) {
			const identity = `${providerId} ${stringField(profile, "baseURL")} ${stringField(model, "id")} ${stringField(model, "name")}`.toLocaleLowerCase();
			if (identity.includes("openrouter")) return "openrouter";
			if (identity.includes("deepseek")) return "deepseek";
			if (identity.includes("qwen")) return "qwen";
			if (identity.includes("zhipu") || identity.includes("bigmodel") || /\bglm[-_\s]/u.test(identity)) return "zai";
			if (identity.includes("together")) return "together";
		}
		function setCompatDefault(source, key, value) {
			return compatValue(source, key) === void 0 ? setCompatField(source, key, value) : structuredClone(source);
		}
		/**
		* Add the replay fields required by DeepSeek reasoning models behind custom
		* OpenAI-compatible gateways. Explicit compatibility values always win.
		*/
		function applyReasoningCompatibilityDefaults(protocol, model) {
			const next = structuredClone(model);
			if (protocol !== "openai-completions") return {
				model: next,
				changed: false
			};
			const compat = isRecord(next.compat) ? structuredClone(next.compat) : {};
			const explicitThinkingFormat = typeof compat.thinkingFormat === "string" ? compat.thinkingFormat : void 0;
			if (explicitThinkingFormat !== void 0 && explicitThinkingFormat !== "deepseek") return {
				model: next,
				changed: false
			};
			const identity = [next.id, next.name].filter((value) => typeof value === "string").join(" ").toLocaleLowerCase();
			const isDeepSeekDialect = explicitThinkingFormat === "deepseek" || compat.requiresReasoningContentOnAssistantMessages === true || identity.includes("deepseek");
			if (!isDeepSeekDialect) return {
				model: next,
				changed: false
			};
			let changed = false;
			if (isDeepSeekDialect && compat.thinkingFormat === void 0) {
				compat.thinkingFormat = "deepseek";
				changed = true;
			}
			if (compat.requiresReasoningContentOnAssistantMessages === void 0) {
				compat.requiresReasoningContentOnAssistantMessages = true;
				changed = true;
			}
			if (compat.supportsDeveloperRole === void 0) {
				compat.supportsDeveloperRole = false;
				changed = true;
			}
			if (changed) next.compat = compat;
			return {
				model: next,
				changed
			};
		}
		/** Repair all eligible models in a provider profile without changing manual values. */
		function repairProviderCompatibility(profile, modelId) {
			const next = structuredClone(profile);
			const protocol = stringField(next, "api");
			const sourceModels = modelRecords(next);
			const repairedModels = [];
			const models = sourceModels.map((model) => {
				if (modelId !== void 0 && model.id !== modelId) return structuredClone(model);
				const result = applyReasoningCompatibilityDefaults(protocol, model);
				if (result.changed) repairedModels.push(typeof model.id === "string" && model.id.trim() !== "" ? model.id.trim() : "unknown model");
				return result.model;
			});
			if (repairedModels.length > 0) next.models = models;
			if (isRecord(next.modelOverrides)) {
				const overrides = Object.fromEntries(Object.entries(next.modelOverrides).map(([id, value]) => {
					if (!isRecord(value) || modelId !== void 0 && id !== modelId) return [id, value];
					const result = applyReasoningCompatibilityDefaults(protocol, {
						id,
						...value
					});
					const updated = structuredClone(result.model);
					delete updated.id;
					if (result.changed) repairedModels.push(id.trim() || "unknown model");
					return [id, updated];
				}));
				if (repairedModels.length > 0) next.modelOverrides = overrides;
			}
			return {
				profile: next,
				changed: repairedModels.length > 0,
				repairedModels
			};
		}
		const COMPLETIONS_COMPAT_FIELDS = /* @__PURE__ */ new Set([
			"supportsStore",
			"supportsDeveloperRole",
			"supportsReasoningEffort",
			"supportsUsageInStreaming",
			"maxTokensField",
			"requiresToolResultName",
			"requiresAssistantAfterToolResult",
			"requiresThinkingAsText",
			"requiresReasoningContentOnAssistantMessages",
			"thinkingFormat",
			"chatTemplateKwargs",
			"supportsStrictMode",
			"cacheControlFormat",
			"supportsLongCacheRetention"
		]);
		const RESPONSES_COMPAT_FIELDS = /* @__PURE__ */ new Set([
			"supportsDeveloperRole",
			"supportsStrictMode",
			"supportsLongCacheRetention"
		]);
		function retainProtocolCompat(source, allowed) {
			const next = structuredClone(source);
			if (!isRecord(next.compat)) return next;
			const compat = Object.fromEntries(Object.entries(next.compat).filter(([key]) => allowed.has(key)));
			if (Object.keys(compat).length === 0) delete next.compat;
			else next.compat = compat;
			return next;
		}
		function protocolProfile(providerId, profile, api, models) {
			const allowed = api === "openai-responses" ? RESPONSES_COMPAT_FIELDS : COMPLETIONS_COMPAT_FIELDS;
			let next = retainProtocolCompat(profile, allowed);
			next.api = api;
			next.models = models.map((model) => retainProtocolCompat(model, allowed));
			delete next.modelOverrides;
			if (api === "openai-completions") {
				next.models = modelRecords(next).map((model) => applyReasoningDispatchDefaults(providerId, next, model));
				next = repairProviderCompatibility(next).profile;
			}
			return next;
		}
		/** Split one explicit model route into Responses-first and Completions-only providers. */
		function splitProviderByProtocol(input) {
			const models = modelRecords(input.profile);
			if (models.length === 0) throw new Error("protocol splitting requires explicitly configured models");
			const completionsOnly = new Set(input.completionsOnlyIds.map((id) => id.trim()).filter((id) => id !== ""));
			const responsesModels = models.filter((model) => !completionsOnly.has(stringField(model, "id").trim()));
			const completionsModels = models.filter((model) => completionsOnly.has(stringField(model, "id").trim()));
			if (completionsModels.length === 0) throw new Error("protocol splitting found no Completions-only models");
			if (responsesModels.length === 0) throw new Error("protocol splitting requires at least one Responses-capable model");
			const completionsProviderId = nextProtocolBranchId(input.providerId, input.existingProviderIds);
			const responsesProfile = protocolProfile(input.providerId, input.profile, "openai-responses", responsesModels);
			const completionsProfile = protocolProfile(completionsProviderId, input.profile, "openai-completions", completionsModels);
			completionsProfile.displayName = `${stringField(input.profile, "displayName") || input.providerId} Completions`;
			const retryEntries = Object.entries(input.retry.models);
			const responsesRetry = {
				...structuredClone(input.retry),
				models: Object.fromEntries(retryEntries.filter(([modelId]) => !completionsOnly.has(modelId)))
			};
			const completionsRetry = {
				...structuredClone(input.retry),
				models: Object.fromEntries(retryEntries.filter(([modelId]) => completionsOnly.has(modelId)))
			};
			return {
				responsesProviderId: input.providerId,
				responsesProfile,
				completionsProviderId,
				completionsProfile,
				responsesRetry,
				completionsRetry
			};
		}
		function applyMissingPresets(models, presets) {
			let applied = 0;
			return {
				models: models.map((model) => {
					const preset = matchModelPreset(typeof model.id === "string" ? model.id : "", presets);
					if (preset === void 0) return structuredClone(model);
					const updated = applyModelPreset(model, preset, false);
					if (JSON.stringify(updated) !== JSON.stringify(model)) applied += 1;
					return updated;
				}),
				applied
			};
		}
		function mergeDiscoveredModels(models, discovered) {
			const next = models.map((model) => structuredClone(model));
			const index = new Map(next.map((model, position) => [typeof model.id === "string" ? model.id : "", position]));
			let added = 0;
			let enriched = 0;
			for (const candidate of discovered) {
				const position = index.get(candidate.id);
				if (position === void 0) {
					next.push({
						id: candidate.id,
						...candidate.name === void 0 ? {} : { name: candidate.name },
						...candidate.contextWindow === void 0 ? {} : { contextWindow: candidate.contextWindow },
						...candidate.maxTokens === void 0 ? {} : { maxTokens: candidate.maxTokens },
						...candidate.input === void 0 ? {} : { input: [...candidate.input] }
					});
					index.set(candidate.id, next.length - 1);
					added += 1;
					continue;
				}
				const current = next[position];
				let changed = false;
				if (candidate.name !== void 0 && typeof current.name !== "string") {
					current.name = candidate.name;
					changed = true;
				}
				if (candidate.contextWindow !== void 0 && typeof current.contextWindow !== "number") {
					current.contextWindow = candidate.contextWindow;
					changed = true;
				}
				if (candidate.maxTokens !== void 0 && typeof current.maxTokens !== "number") {
					current.maxTokens = candidate.maxTokens;
					changed = true;
				}
				if (candidate.input !== void 0 && (!Array.isArray(current.input) || current.input.length === 0)) {
					current.input = [...candidate.input];
					changed = true;
				}
				if (changed) enriched += 1;
			}
			return {
				models: next,
				added,
				enriched
			};
		}
		/** Merge discovered endpoint metadata and immediately fill remaining known capabilities from presets. */
		function mergeDiscoveredModelsWithPresets(models, discovered, presets) {
			const merged = mergeDiscoveredModels(models, discovered);
			const presetResult = applyMissingPresets(merged.models, presets);
			return {
				...merged,
				models: presetResult.models,
				presetsApplied: presetResult.applied
			};
		}
		/** Import only the selected live OpenRouter :free variants without removing any existing model. */
		function importSelectedOpenRouterFreeModels(models, liveModels, selectedIds) {
			const selected = new Set(selectedIds);
			return mergeDiscoveredModels(models, liveModels.filter((model) => selected.has(model.id)));
		}
		//#endregion
		//#region src/settings-namespace.ts
		function record$1(value) {
			return value !== null && typeof value === "object" && !Array.isArray(value);
		}
		function schemaRoot(value) {
			if (!record$1(value)) return void 0;
			if (record$1(value.refs) && (typeof value.uid === "number" || typeof value.uid === "string")) {
				const root = value.refs[String(value.uid)];
				return record$1(root) ? root : void 0;
			}
			return value;
		}
		/**
		* Resolve canonical namespaces or one renamed profile entry by its editable fields.
		* Ambiguous instances require the canonical entry id; substring matches are never used.
		* @param entries Active settings descriptors.
		* @param ns Canonical namespace or explicit profile entry id.
		* @returns The matching entry, or undefined when it is not active.
		*/
		function settingsEntry(entries, ns) {
			const exact = entries.find((entry) => entry.ns === ns);
			if (exact !== void 0) return exact;
			const fields = ns === "dsh-model-palette" ? ["requestRetries", "freeSync"] : ns === "llm-pi-ai" ? ["providers"] : void 0;
			if (fields === void 0) return void 0;
			const matches = entries.filter((entry) => {
				const root = schemaRoot(entry.schema);
				const dict = record$1(root?.dict) ? root.dict : void 0;
				return dict !== void 0 && fields.every((field) => Object.hasOwn(dict, field));
			});
			if (matches.length > 1) throw new Error(`Multiple settings entries match "${ns}": ${matches.map((entry) => entry.ns).join(", ")}`);
			return matches[0];
		}
		const PROFILE_FIELDS = /* @__PURE__ */ new Set([
			"displayName",
			"api",
			"baseURL",
			"apiKeyEnv",
			"models",
			"modelOverrides",
			"compat",
			"defaultContextWindow",
			"defaultMaxTokens",
			"defaultInput",
			"reasoning",
			"thinkingBudgets",
			"cacheRetention",
			"transport",
			"timeoutMs",
			"websocketConnectTimeoutMs",
			"streamIdleTimeoutMs",
			"maxRequestImageBytes",
			"requestImagePixelBudget",
			"requestImageMaxBytes",
			"retryPolicy"
		]);
		const SECRET_FIELDS = /^(?:headers|api[-_]?key|access[-_]?token|refresh[-_]?token|token|password|secret|authorization|credentials?)$/iu;
		const UNSAFE_FIELDS = /* @__PURE__ */ new Set([
			"__proto__",
			"constructor",
			"prototype"
		]);
		function capacities(value, fields, location) {
			for (const field of fields) {
				const amount = value[field];
				if (amount !== void 0 && (typeof amount !== "number" || !Number.isSafeInteger(amount) || amount <= 0)) throw new Error(`${location}.${field} must be a positive integer`);
			}
		}
		function cleanValue(value, location, removed) {
			if (value === null || typeof value === "string" || typeof value === "boolean") return value;
			if (typeof value === "number" && Number.isFinite(value)) return value;
			if (Array.isArray(value)) return value.map((item, index) => cleanValue(item, `${location}[${index}]`, removed));
			if (!isRecord(value)) throw new Error(`${location} must contain JSON values`);
			return Object.fromEntries(Object.entries(value).flatMap(([key, item]) => {
				if (UNSAFE_FIELDS.has(key)) throw new Error(`${location}.${key} is not allowed`);
				if (SECRET_FIELDS.test(key)) {
					removed.push(`${location}.${key}`);
					return [];
				}
				if (item === void 0) return [];
				return [[key, cleanValue(item, `${location}.${key}`, removed)]];
			}));
		}
		function cleanProfile(value, id, removed) {
			if (!isRecord(value)) throw new Error(`Provider ${id} must be an object`);
			const profile = cleanValue(Object.fromEntries(Object.entries(value).filter(([key]) => {
				if (UNSAFE_FIELDS.has(key)) throw new Error(`Provider ${id}.${key} is not allowed`);
				if (PROFILE_FIELDS.has(key)) return true;
				removed.push(`${id}.${key}`);
				return false;
			})), id, removed);
			capacities(profile, ["defaultContextWindow", "defaultMaxTokens"], id);
			if (profile.apiKeyEnv !== void 0 && (typeof profile.apiKeyEnv !== "string" || !CREDENTIAL_REF_PATTERN.test(profile.apiKeyEnv))) throw new Error(`Provider ${id} has an invalid credential reference`);
			if (profile.baseURL !== void 0) {
				if (typeof profile.baseURL !== "string") throw new Error(`Provider ${id} baseURL must be a URL`);
				const url = new URL(profile.baseURL);
				if (!["https:", "http:"].includes(url.protocol)) throw new Error(`Provider ${id} requires an HTTP(S) URL`);
				if (url.username || url.password || url.search || url.hash) {
					delete profile.baseURL;
					removed.push(`${id}.baseURL`);
				}
			}
			if (profile.models !== void 0) {
				if (!Array.isArray(profile.models) || profile.models.some((model) => !isRecord(model) || typeof model.id !== "string" || model.id.trim() === "")) throw new Error(`Provider ${id} models require nonempty ids`);
				const models = profile.models.map((model) => ({
					...model,
					id: String(model.id).trim()
				}));
				for (const model of models) capacities(model, ["contextWindow", "maxTokens"], `${id}.${model.id}`);
				if (duplicateModelIds(models).length > 0) throw new Error(`Provider ${id} has duplicate model ids`);
				profile.models = models;
			}
			if (profile.modelOverrides !== void 0) {
				if (!isRecord(profile.modelOverrides)) throw new Error(`Provider ${id} modelOverrides must be an object`);
				for (const [modelId, model] of Object.entries(profile.modelOverrides)) {
					if (modelId.trim() === "" || !isRecord(model)) throw new Error(`Provider ${id} has an invalid model override`);
					capacities(model, ["contextWindow", "maxTokens"], `${id}.${modelId}`);
				}
			}
			return profile;
		}
		function retryRule(value, id) {
			if (!isRecord(value) || typeof value.enabled !== "boolean" || !validRetries(value.maxRetries) || !isRecord(value.models) || Object.values(value.models).some((count) => !validRetries(count))) throw new Error(`Provider ${id} has an invalid retry rule`);
			return {
				enabled: value.enabled,
				maxRetries: value.maxRetries,
				models: { ...value.models }
			};
		}
		function validRetries(value) {
			return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 1e3;
		}
		function syncRule(value, id) {
			if (!isRecord(value) || typeof value.enabled !== "boolean" || typeof value.intervalHours !== "number" || !Number.isInteger(value.intervalHours) || value.intervalHours < 0 || value.intervalHours > 168) throw new Error(`Provider ${id} has an invalid free-sync rule`);
			return {
				enabled: value.enabled,
				intervalHours: value.intervalHours
			};
		}
		/**
		* Select saved provider overrides and their schedules for a portable JSON backup.
		* @param value Saved provider settings, rather than an unsaved editor draft.
		* @param pluginValue Saved palette retry and free-sync settings.
		* @param selected Provider ids chosen for export.
		* @returns Sanitized backup and the removed field paths for review.
		*/
		function createConfigBackup(value, pluginValue, selected) {
			const profiles = providerProfiles(value);
			const retries = isRecord(pluginValue) && isRecord(pluginValue.requestRetries) ? pluginValue.requestRetries.providers : void 0;
			const sync = isRecord(pluginValue) && isRecord(pluginValue.freeSync) ? pluginValue.freeSync.providers : void 0;
			const removed = [];
			const backup = {
				format: "dsh-model-palette",
				version: 1,
				providers: {},
				requestRetries: {},
				freeSync: {}
			};
			for (const id of new Set(selected)) {
				if (!PROVIDER_ID_PATTERN.test(id) || UNSAFE_FIELDS.has(id) || !Object.hasOwn(profiles, id)) throw new Error(`Unknown provider ${id}`);
				backup.providers[id] = cleanProfile(profiles[id], id, removed);
				if (isRecord(retries) && Object.hasOwn(retries, id)) backup.requestRetries[id] = retryRule(retries[id], id);
				if (isRecord(sync) && Object.hasOwn(sync, id)) backup.freeSync[id] = syncRule(sync[id], id);
			}
			if (Object.keys(backup.providers).length === 0) throw new Error("Select at least one provider");
			return {
				backup,
				removed
			};
		}
		/**
		* Validate an imported file before planning any settings writes.
		* @param text UTF-8 JSON file contents, limited to 2 MiB.
		* @returns Sanitized version-one backup and removed field paths.
		*/
		function parseConfigBackup(text) {
			if (new TextEncoder().encode(text).byteLength > 2097152) throw new Error("Backup exceeds 2 MiB");
			const value = JSON.parse(text);
			if (!isRecord(value) || value.format !== "dsh-model-palette" || value.version !== 1 || !isRecord(value.providers) || !isRecord(value.requestRetries) || !isRecord(value.freeSync)) throw new Error("Unsupported model palette backup format or version");
			cleanValue(value, "backup", []);
			const ids = Object.keys(value.providers);
			for (const id of [...Object.keys(value.requestRetries), ...Object.keys(value.freeSync)]) if (!Object.hasOwn(value.providers, id)) throw new Error(`Rule references missing provider ${id}`);
			return createConfigBackup({ providers: value.providers }, {
				requestRetries: { providers: value.requestRetries },
				freeSync: { providers: value.freeSync }
			}, ids);
		}
		/**
		* Preview import destinations and produce edits only for selected incoming fields.
		* Existing credential/header fields and unrelated providers are preserved.
		* @param backup Validated backup.
		* @param existing Current saved provider profiles.
		* @param selected Incoming provider ids to import.
		* @param strategy Existing-id handling: skip, merge fields, or allocate a copy id.
		* @returns Preview rows and one batch for each settings namespace.
		*/
		function planConfigImport(backup, existing, selected, strategy) {
			const rows = [];
			const providerOps = [];
			const pluginOps = [];
			const occupied = /* @__PURE__ */ new Set([...Object.keys(existing), ...Object.keys(backup.providers)]);
			for (const source of new Set(selected)) {
				if (!Object.hasOwn(backup.providers, source)) throw new Error(`Unknown backup provider ${source}`);
				const exists = Object.hasOwn(existing, source);
				const target = exists && strategy === "copy" ? nextProviderCopyId(source, [...occupied]) : source;
				occupied.add(target);
				const action = exists && strategy === "skip" ? "skip" : exists && strategy === "merge" ? "merge" : "add";
				rows.push({
					source,
					target,
					action
				});
				if (action === "skip") continue;
				if (action === "add" && Object.keys(backup.providers[source]).length === 0) providerOps.push({
					op: "set",
					path: ["providers", target],
					value: {}
				});
				for (const [field, value] of Object.entries(backup.providers[source])) providerOps.push({
					op: "set",
					path: [
						"providers",
						target,
						field
					],
					value: structuredClone(value)
				});
				for (const [section, rules] of [["requestRetries", backup.requestRetries], ["freeSync", backup.freeSync]]) if (Object.hasOwn(rules, source)) pluginOps.push({
					op: "set",
					path: [
						section,
						"providers",
						target
					],
					value: structuredClone(rules[source])
				});
			}
			return {
				rows,
				providerOps,
				pluginOps
			};
		}
		//#endregion
		//#region src/client/ConfigTransferPanel.tsx
		/** Saved-provider backup and selective batch import controls. */
		/**
		* Export only saved overrides; imports remain a preview until explicitly applied.
		* @param props Live descriptors, revision-aware API, and parent editor callbacks.
		* @returns Native disclosure with labeled batch-selection and file controls.
		*/
		function ConfigTransferPanel({ api, namespace, pluginNamespace, disabled, beforeImport, onBusy, onApplied, t }) {
			const profiles = (0, react.useMemo)(() => providerProfiles(namespace.user ?? namespace.value), [namespace]);
			const ids = Object.keys(profiles).sort();
			const [exportSelection, setExportSelection] = (0, react.useState)([]);
			const [incoming, setIncoming] = (0, react.useState)(null);
			const [removed, setRemoved] = (0, react.useState)([]);
			const [selection, setSelection] = (0, react.useState)([]);
			const [strategy, setStrategy] = (0, react.useState)("skip");
			const [message, setMessage] = (0, react.useState)(null);
			const [error, setError] = (0, react.useState)(null);
			const [reading, setReading] = (0, react.useState)(false);
			const plan = (0, react.useMemo)(() => incoming === null ? null : planConfigImport(incoming, profiles, selection, strategy), [
				incoming,
				profiles,
				selection,
				strategy
			]);
			const selectedExports = exportSelection.filter((id) => Object.hasOwn(profiles, id));
			const locked = disabled || reading;
			const toggle = (values, id) => values.includes(id) ? values.filter((value) => value !== id) : [...values, id];
			const download = () => {
				setError(null);
				try {
					const result = createConfigBackup(namespace.user ?? namespace.value, pluginNamespace.value, selectedExports);
					const url = URL.createObjectURL(new Blob([`${JSON.stringify(result.backup, null, 2)}\n`], { type: "application/json" }));
					const link = document.createElement("a");
					link.href = url;
					link.download = "dsh-model-palette-backup.json";
					link.click();
					setTimeout(() => URL.revokeObjectURL(url), 0);
					setRemoved(result.removed);
					setMessage(t("transfer.exported", { count: selectedExports.length }));
				} catch (cause) {
					setError(cause instanceof Error ? cause.message : String(cause));
				}
			};
			const readFile = async (file) => {
				setReading(true);
				setIncoming(null);
				setMessage(null);
				setError(null);
				setRemoved([]);
				try {
					if (file.size > 2097152) throw new Error(t("transfer.tooLarge"));
					const result = parseConfigBackup(await file.text());
					setIncoming(result.backup);
					setSelection(Object.keys(result.backup.providers));
					setRemoved(result.removed);
				} catch (cause) {
					setError(cause instanceof Error ? cause.message : String(cause));
				} finally {
					setReading(false);
				}
			};
			const apply = async () => {
				if (locked || plan === null || plan.providerOps.length === 0 || !beforeImport()) return;
				onBusy(true);
				setError(null);
				setMessage(null);
				let nextNamespace = namespace;
				try {
					const response = await api.settings.mutate({
						ns: namespace.ns,
						ops: plan.providerOps,
						expectedRevision: namespace.revision
					});
					if (!response.result.ok) throw new Error(response.result.error.message);
					nextNamespace = response.result.value;
					onApplied(nextNamespace, pluginNamespace);
					let nextPlugin = pluginNamespace;
					if (plan.pluginOps.length > 0) {
						const rules = await api.settings.mutate({
							ns: pluginNamespace.ns,
							ops: plan.pluginOps,
							expectedRevision: pluginNamespace.revision
						});
						if (!rules.result.ok) throw new Error(rules.result.error.message);
						nextPlugin = rules.result.value;
					}
					onApplied(nextNamespace, nextPlugin);
					setIncoming(null);
					setMessage(t("transfer.imported", { count: plan.rows.filter((row) => row.action !== "skip").length }));
				} catch (cause) {
					const detail = cause instanceof Error ? cause.message : String(cause);
					setError(nextNamespace === namespace ? detail : t("transfer.partial", { error: detail }));
				} finally {
					onBusy(false);
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
				className: "dmp-transfer",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("summary", { children: t("transfer.title") }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("transfer.hint") }),
					error !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						role: "alert",
						children: error
					}),
					message !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						role: "status",
						children: message
					}),
					removed.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("transfer.removed", { fields: removed.join(", ") }) }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("fieldset", {
						disabled: locked,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("legend", { children: t("transfer.export") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dmp-transfer-actions",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setExportSelection(ids),
										children: t("transfer.selectAll")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setExportSelection([]),
										children: t("transfer.selectNone")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: selectedExports.length === 0,
										onClick: download,
										children: t("transfer.download", { count: selectedExports.length })
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dmp-transfer-options",
								children: [ids.map((id) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: selectedExports.includes(id),
									onChange: () => setExportSelection(toggle(selectedExports, id))
								}), id] }, id)), ids.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("transfer.noProviders") })]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: "dmp-transfer-file",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("transfer.file") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							type: "file",
							accept: ".json,application/json",
							disabled: locked,
							onChange: (event) => {
								const file = event.currentTarget.files?.[0];
								event.currentTarget.value = "";
								if (file !== void 0) readFile(file);
							}
						})]
					}),
					plan !== null && incoming !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("fieldset", {
						disabled: locked,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("legend", { children: t("transfer.preview") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [t("transfer.conflict"), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
								value: strategy,
								onChange: (event) => setStrategy(event.currentTarget.value),
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: "skip",
										children: t("transfer.skip")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: "merge",
										children: t("transfer.merge")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: "copy",
										children: t("transfer.copy")
									})
								]
							})] }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dmp-transfer-actions",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setSelection(Object.keys(incoming.providers)),
									children: t("transfer.selectAll")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setSelection([]),
									children: t("transfer.selectNone")
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dmp-transfer-options",
								children: Object.keys(incoming.providers).map((id) => {
									const row = plan.rows.find((candidate) => candidate.source === id);
									return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: selection.includes(id),
										onChange: () => setSelection(toggle(selection, id))
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [id, row === void 0 ? "" : ` → ${row.target} · ${t(`transfer.action.${row.action}`)}`] })] }, id);
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("transfer.previewHint") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dmp-transfer-actions",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: plan.providerOps.length === 0,
									onClick: () => void apply(),
									children: t("transfer.apply", { count: plan.rows.filter((row) => row.action !== "skip").length })
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										setIncoming(null);
										setRemoved([]);
									},
									children: t("transfer.cancel")
								})]
							})
						]
					})
				]
			});
		}
		//#endregion
		//#region src/client/ConfigPanel.tsx
		const SETTINGS_NAMESPACE$2 = "llm-pi-ai";
		const RETRY_SETTINGS_NAMESPACE = "dsh-model-palette";
		const MAX_REQUEST_RETRIES = 1e3;
		const PROTOCOL_SCAN_BATCH_SIZE = 100;
		const PROTOCOLS = [
			"openai-completions",
			"openai-responses",
			"anthropic-messages"
		];
		const THINKING_FORMATS = [
			"openai",
			"deepseek",
			"openrouter",
			"together",
			"zai",
			"qwen",
			"chat-template",
			"qwen-chat-template",
			"string-thinking",
			"ant-ling"
		];
		const LEGAL_API_KEY = /^[\x21-\x7E]+$/;
		function messageOf$1(error) {
			return error instanceof Error ? error.message : String(error);
		}
		function cloneProfile(value) {
			return isRecord(value) ? structuredClone(value) : {
				api: "openai-responses",
				models: []
			};
		}
		function requestRetryProfiles(value) {
			if (!isRecord(value) || !isRecord(value.requestRetries) || !isRecord(value.requestRetries.providers)) return {};
			return Object.fromEntries(Object.entries(value.requestRetries.providers).filter((entry) => isRecord(entry[1])));
		}
		function cloneRequestRetryDraft(value) {
			if (!isRecord(value)) return {
				enabled: false,
				maxRetries: 0,
				models: {}
			};
			const models = isRecord(value.models) ? Object.fromEntries(Object.entries(value.models).filter((entry) => typeof entry[1] === "number" && Number.isInteger(entry[1]) && entry[1] >= 0 && entry[1] <= MAX_REQUEST_RETRIES)) : {};
			return {
				enabled: value.enabled !== false,
				maxRetries: typeof value.maxRetries === "number" && Number.isInteger(value.maxRetries) && value.maxRetries >= 0 && value.maxRetries <= MAX_REQUEST_RETRIES ? value.maxRetries : 0,
				models
			};
		}
		function requestRetrySignature(value) {
			return JSON.stringify(value);
		}
		function parseRequestRetryCount(value) {
			const parsed = Number(value);
			if (!Number.isInteger(parsed) || parsed < 0 || parsed > MAX_REQUEST_RETRIES) throw new Error(`request retries must be an integer from 0 to ${MAX_REQUEST_RETRIES}`);
			return parsed;
		}
		function modelRetryMode(value, modelId) {
			if (!Object.hasOwn(value.models, modelId)) return "inherit";
			return value.models[modelId] === 0 ? "disabled" : "custom";
		}
		function positiveIntegerText(value) {
			return typeof value === "number" && Number.isInteger(value) && value > 0 ? String(value) : "";
		}
		function booleanChoice(value) {
			return value === true ? "true" : value === false ? "false" : "";
		}
		/** Tinted icon tile background derived from the brand accent. */
		function tileStyle(icon) {
			const color = providerBrandColor(icon);
			if (color === void 0) return void 0;
			return { background: `color-mix(in srgb, ${color} 13%, transparent)` };
		}
		function sourcePreset(model, presets) {
			return typeof model.id === "string" ? matchModelPreset(model.id, presets) : void 0;
		}
		/** Resolve free-typed preset text by exact id, exact name, or unique name substring. */
		function resolvePresetInput(text, presets) {
			const needle = text.trim();
			if (needle === "") return void 0;
			const lower = needle.toLocaleLowerCase();
			const byId = presets.find((preset) => preset.id === needle);
			if (byId !== void 0) return byId;
			const byName = presets.find((preset) => preset.name.toLocaleLowerCase() === lower);
			if (byName !== void 0) return byName;
			const contains = presets.filter((preset) => preset.name.toLocaleLowerCase().includes(lower) || preset.id.toLocaleLowerCase().includes(lower));
			return contains.length === 1 ? contains[0] : void 0;
		}
		function draftSignature(providerId, draft) {
			return JSON.stringify({
				providerId,
				draft
			});
		}
		function apiKeyValidationLabel(status) {
			switch (status) {
				case "valid": return "config.apiKeyValidationValid";
				case "invalid": return "config.apiKeyValidationInvalid";
				case "blocked": return "config.apiKeyValidationBlocked";
				case "unavailable": return "config.apiKeyValidationUnavailable";
				case "unknown": return "config.apiKeyValidationUnknown";
				case "missing": return "config.apiKeyValidationMissing";
			}
		}
		function protocolClassificationLabel(classification) {
			switch (classification) {
				case "responses-preferred": return "config.protocolScanResponses";
				case "completions-only": return "config.protocolScanCompletionsOnly";
				case "both": return "config.protocolScanBoth";
				case "unsupported": return "config.protocolScanUnsupported";
			}
		}
		function protocolProbeFailureFeedback(results) {
			if (results.some((result) => result.failure === "authentication")) return "config.protocolProbeAuthentication";
			if (results.some((result) => result.failure === "blocked")) return "config.protocolProbeBlocked";
			if (results.some((result) => result.failure === "unavailable" || result.failure === "transport")) return "config.protocolProbeTransient";
			return "config.protocolProbeNone";
		}
		function firstConfiguredModelId(profile) {
			const declared = modelRecords(profile).find((model) => typeof model.id === "string" && model.id.trim() !== "");
			if (typeof declared?.id === "string") return declared.id.trim();
			return (isRecord(profile.modelOverrides) ? Object.keys(profile.modelOverrides) : []).find((id) => id.trim() !== "")?.trim() ?? "";
		}
		function liveCatalogCandidates(value) {
			if (!isRecord(value) || !Array.isArray(value.groups)) return {};
			return Object.fromEntries(value.groups.filter(isRecord).flatMap((group) => {
				const provider = stringField(group, "id");
				if (provider === "" || !Array.isArray(group.models)) return [];
				return [[provider, group.models.filter(isRecord).flatMap((model) => {
					const id = stringField(model, "id").trim();
					if (id === "") return [];
					return [{
						id,
						...stringField(model, "name") === "" ? {} : { name: stringField(model, "name") }
					}];
				})]];
			}));
		}
		function mergeCatalogOverrides(models, profile) {
			const overrides = isRecord(profile.modelOverrides) ? profile.modelOverrides : {};
			const merged = new Map(models.map((model) => {
				const id = stringField(model, "id");
				const configured = overrides[id];
				return [id, {
					...structuredClone(model),
					...isRecord(configured) ? structuredClone(configured) : {},
					id
				}];
			}));
			for (const [id, value] of Object.entries(overrides)) if (!merged.has(id) && isRecord(value)) merged.set(id, {
				id,
				...structuredClone(value)
			});
			return [...merged.values()];
		}
		const MODEL_OVERRIDE_FIELDS = [
			"name",
			"contextWindow",
			"maxTokens",
			"input",
			"reasoningEfforts",
			"compat"
		];
		function cloneFreeSyncDraft(value) {
			if (!isRecord(value)) return {
				enabled: false,
				intervalHours: 6
			};
			const interval = typeof value.intervalHours === "number" && Number.isInteger(value.intervalHours) && value.intervalHours >= 0 && value.intervalHours <= 168 ? value.intervalHours : 6;
			return {
				enabled: value.enabled === true,
				intervalHours: interval
			};
		}
		function freeSyncProviders(value) {
			if (!isRecord(value) || !isRecord(value.freeSync) || !isRecord(value.freeSync.providers)) return {};
			return Object.fromEntries(Object.entries(value.freeSync.providers).filter((entry) => isRecord(entry[1])));
		}
		function freeSyncStates(value) {
			if (!isRecord(value) || !isRecord(value.freeSync) || !isRecord(value.freeSync.state)) return {};
			return Object.fromEntries(Object.entries(value.freeSync.state).filter((entry) => isRecord(entry[1])));
		}
		function catalogOverrides(catalog, models) {
			const catalogIds = new Set(catalog.map((model) => stringField(model, "id")));
			const modelIds = new Set(models.flatMap((model) => typeof model.id === "string" && model.id.trim() !== "" ? [model.id.trim()] : []));
			if (catalogIds.size !== modelIds.size || [...catalogIds].some((id) => !modelIds.has(id))) return void 0;
			const defaults = new Map(catalog.map((model) => [stringField(model, "id"), model]));
			const overrides = {};
			for (const model of models) {
				const id = typeof model.id === "string" ? model.id.trim() : "";
				const base = defaults.get(id);
				if (base === void 0) return void 0;
				const override = {};
				for (const field of MODEL_OVERRIDE_FIELDS) if (model[field] !== void 0 && JSON.stringify(model[field]) !== JSON.stringify(base[field])) override[field] = structuredClone(model[field]);
				if (Object.keys(override).length > 0) overrides[id] = override;
			}
			return overrides;
		}
		function mergeModelCandidates(...groups) {
			const merged = /* @__PURE__ */ new Map();
			for (const group of groups) for (const candidate of group) {
				const id = stringField(candidate, "id");
				if (id !== "") merged.set(id, {
					...merged.get(id) ?? { id },
					...structuredClone(candidate),
					id
				});
			}
			return [...merged.values()];
		}
		function isOpenRouterProfile(providerId, profile) {
			if (providerId.toLocaleLowerCase().includes("openrouter")) return true;
			try {
				const hostname = new URL(stringField(profile, "baseURL")).hostname.toLocaleLowerCase();
				return hostname === "openrouter.ai" || hostname.endsWith(".openrouter.ai");
			} catch {
				return false;
			}
		}
		function ConfigPanel({ api, isLoopback, mode = "config", onSwitchMode, onLeaveGuardChange, t }) {
			const [namespace, setNamespace] = (0, react.useState)(null);
			const [retryNamespace, setRetryNamespace] = (0, react.useState)(null);
			const [providerId, setProviderId] = (0, react.useState)("");
			const [creating, setCreating] = (0, react.useState)(false);
			const [draft, setDraft] = (0, react.useState)({
				api: "openai-responses",
				models: []
			});
			const [baselineSignature, setBaselineSignature] = (0, react.useState)("");
			const [retryDraft, setRetryDraft] = (0, react.useState)({
				enabled: false,
				maxRetries: 0,
				models: {}
			});
			const [retryBaselineSignature, setRetryBaselineSignature] = (0, react.useState)("");
			const [previousProviderId, setPreviousProviderId] = (0, react.useState)("");
			const [modelQuery, setModelQuery] = (0, react.useState)("");
			const [credential, setCredential] = (0, react.useState)(null);
			const [keyDraft, setKeyDraft] = (0, react.useState)("");
			const [keyVisible, setKeyVisible] = (0, react.useState)(false);
			const [registry, setRegistry] = (0, react.useState)(BUNDLED_PRESET_REGISTRY);
			const [presetState, setPresetState] = (0, react.useState)("bundled");
			const [manualPresets, setManualPresets] = (0, react.useState)({});
			const [protocolResults, setProtocolResults] = (0, react.useState)(null);
			const [modelProtocolResults, setModelProtocolResults] = (0, react.useState)(null);
			const [protocolTestModelId, setProtocolTestModelId] = (0, react.useState)("");
			const [apiKeyValidation, setApiKeyValidation] = (0, react.useState)(null);
			const [batchApiKeyValidation, setBatchApiKeyValidation] = (0, react.useState)(null);
			const [openRouterFreeCatalog, setOpenRouterFreeCatalog] = (0, react.useState)(null);
			const [openRouterFreeSelection, setOpenRouterFreeSelection] = (0, react.useState)([]);
			const [openRouterFreeQuery, setOpenRouterFreeQuery] = (0, react.useState)("");
			const [liveCatalogModels, setLiveCatalogModels] = (0, react.useState)({});
			const [busy, setBusy] = (0, react.useState)("load");
			const [providerQuery, setProviderQuery] = (0, react.useState)("");
			const [providerFilter, setProviderFilter] = (0, react.useState)("all");
			const [templateQuery, setTemplateQuery] = (0, react.useState)("");
			const [freeSyncDraft, setFreeSyncDraft] = (0, react.useState)(null);
			const [freeSyncInfo, setFreeSyncInfo] = (0, react.useState)(void 0);
			const [modelImport, setModelImport] = (0, react.useState)(null);
			const [credentialStatus, setCredentialStatus] = (0, react.useState)({});
			const [showAllModels, setShowAllModels] = (0, react.useState)(false);
			const [error, setError] = (0, react.useState)(null);
			const [feedback, setFeedback] = (0, react.useState)(null);
			const profiles = (0, react.useMemo)(() => namespace === null ? {} : providerProfiles(namespace.user ?? namespace.value), [namespace]);
			const providerIds = (0, react.useMemo)(() => Object.keys(profiles).sort((left, right) => left.localeCompare(right)), [profiles]);
			const explicitModels = (0, react.useMemo)(() => modelRecords(draft), [draft]);
			const models = (0, react.useMemo)(() => explicitModels.length > 0 ? explicitModels : mergeCatalogOverrides(liveCatalogModels[providerId] ?? [], draft), [
				draft,
				explicitModels,
				liveCatalogModels,
				providerId
			]);
			const catalogBacked = !creating && explicitModels.length === 0;
			const compatibilityRepair = (0, react.useMemo)(() => repairProviderCompatibility(draft), [draft]);
			const visibleModels = (0, react.useMemo)(() => {
				const query = modelQuery.trim().toLocaleLowerCase();
				return models.map((model, index) => ({
					model,
					index
				})).filter(({ model }) => query === "" || [model.id, model.name].some((value) => typeof value === "string" && value.toLocaleLowerCase().includes(query)));
			}, [modelQuery, models]);
			const { rendered: renderedModels, hidden: hiddenModels } = (0, react.useMemo)(() => applyModelRenderLimit(visibleModels, showAllModels), [showAllModels, visibleModels]);
			const protocol = stringField(draft, "api");
			const openAIProtocolProbeSupported = protocol === "openai-completions" || protocol === "openai-responses";
			const protocolTestModel = models.find((model) => model.id === protocolTestModelId) ?? models.find((model) => typeof model.id === "string" && model.id.trim() !== "");
			const protocolTestModelValue = typeof protocolTestModel?.id === "string" ? protocolTestModel.id : "";
			const hasApiKey = keyDraft.trim() !== "" || credential?.configured === true;
			const recommendedProtocol = protocolResults?.filter((result) => result.available).length === 1 ? protocolResults.find((result) => result.available)?.protocol : void 0;
			const credentialRef = stringField(draft, "apiKeyEnv") || deriveCredentialRef(providerId || "provider");
			const retryDirty = retryBaselineSignature !== "" && requestRetrySignature(retryDraft) !== retryBaselineSignature;
			const dirty = baselineSignature !== "" && (draftSignature(providerId, draft) !== baselineSignature || keyDraft !== "" || retryDirty);
			const batchProblemCount = batchApiKeyValidation?.filter((result) => result.status !== "valid").length ?? 0;
			const openRouterProfile = isOpenRouterProfile(providerId, draft);
			const configuredProviderCards = (0, react.useMemo)(() => providerIds.map((id) => {
				const profile = profiles[id] ?? {};
				const meta = providerMeta(id, profile);
				const declared = modelRecords(profile);
				const count = declared.length > 0 ? declared.length : liveCatalogModels[id]?.length ?? (isRecord(profile.modelOverrides) ? Object.keys(profile.modelOverrides).length : 0);
				const ref = stringField(profile, "apiKeyEnv");
				return {
					id,
					displayName: stringField(profile, "displayName") || meta.brandName || id,
					icon: meta.icon,
					modelCount: count,
					protocol: stringField(profile, "api"),
					baseURL: stringField(profile, "baseURL"),
					freeSync: cloneFreeSyncDraft(freeSyncProviders(retryNamespace?.value)[id] ?? void 0) && freeSyncProviders(retryNamespace?.value)[id]?.enabled === true,
					active: id === providerId,
					keyDot: ref === "" ? "none" : credentialStatus[ref] ?? "unknown"
				};
			}), [
				credentialStatus,
				liveCatalogModels,
				profiles,
				providerIds,
				providerId,
				retryNamespace
			]);
			const filteredProviderCards = (0, react.useMemo)(() => {
				const needle = providerQuery.trim().toLocaleLowerCase();
				return configuredProviderCards.filter((card) => {
					const matchesFilter = providerFilter === "all" || providerFilter === "needs-key" && card.keyDot === "missing" || providerFilter === "free-sync" && card.freeSync;
					const searchText = `${card.displayName} ${card.id} ${card.protocol} ${providerProtocolLabel(card.protocol)} ${card.baseURL}`.toLocaleLowerCase();
					return matchesFilter && (needle === "" || searchText.includes(needle));
				});
			}, [
				configuredProviderCards,
				providerFilter,
				providerQuery
			]);
			const groupedProviderCards = (0, react.useMemo)(() => providerRouteGroups(filteredProviderCards), [filteredProviderCards]);
			const configuredModelIds = (0, react.useMemo)(() => /* @__PURE__ */ new Set([...models.flatMap((model) => typeof model.id === "string" ? [model.id] : []), ...isRecord(draft.modelOverrides) ? Object.keys(draft.modelOverrides) : []]), [draft, models]);
			const visibleOpenRouterFreeModels = (0, react.useMemo)(() => {
				const query = openRouterFreeQuery.trim().toLocaleLowerCase();
				return (openRouterFreeCatalog?.models ?? []).filter((model) => query === "" || [model.id, model.name].some((value) => typeof value === "string" && value.toLocaleLowerCase().includes(query)));
			}, [openRouterFreeCatalog, openRouterFreeQuery]);
			const visibleModelImport = (0, react.useMemo)(() => {
				if (modelImport === null) return [];
				const query = modelImport.query.trim().toLocaleLowerCase();
				return modelImport.models.filter((model) => query === "" || [model.id, model.name].some((value) => typeof value === "string" && value.toLocaleLowerCase().includes(query)));
			}, [modelImport]);
			const modelProtocolSummary = (0, react.useMemo)(() => ({
				responses: modelProtocolResults?.filter((result) => result.classification === "responses-preferred" || result.classification === "both").length ?? 0,
				completionsOnly: modelProtocolResults?.filter((result) => result.classification === "completions-only").length ?? 0,
				unsupported: modelProtocolResults?.filter((result) => result.classification === "unsupported").length ?? 0
			}), [modelProtocolResults]);
			const protocolSplitPreview = (0, react.useMemo)(() => {
				if (modelProtocolResults === null || modelProtocolSummary.responses === 0 || modelProtocolSummary.completionsOnly === 0) return null;
				try {
					return splitProviderByProtocol({
						providerId: providerId.trim(),
						profile: materializeProviderModels(draft, models),
						retry: retryDraft,
						completionsOnlyIds: modelProtocolResults.filter((result) => result.classification === "completions-only").map((result) => result.model),
						existingProviderIds: providerIds
					});
				} catch {
					return null;
				}
			}, [
				draft,
				modelProtocolResults,
				modelProtocolSummary.completionsOnly,
				modelProtocolSummary.responses,
				models,
				providerId,
				providerIds,
				retryDraft
			]);
			const describeCredential = (0, react.useCallback)(async (ref) => {
				if (!CREDENTIAL_REF_PATTERN.test(ref)) {
					setCredential(null);
					return;
				}
				const response = await api.credentials.describe({ refs: [ref] });
				if (!response.result.ok) throw new Error(response.result.error.message);
				setCredential(response.result.value.credentials[ref] ?? null);
			}, [api.credentials]);
			const enrichCatalogModels = (0, react.useCallback)(async (id, current) => {
				const discoveredResponse = await api.llm.discoverModels({
					settingsNs: namespace?.ns ?? SETTINGS_NAMESPACE$2,
					provider: id
				});
				if (!discoveredResponse.result.ok) throw new Error(discoveredResponse.result.error.message);
				const discovered = discoveredResponse.result.value.models.map((model) => ({ ...model }));
				const ids = discovered.flatMap((model) => model.id.trim() === "" ? [] : [model.id.trim()]);
				const resolved = [];
				for (let offset = 0; offset < ids.length; offset += PROTOCOL_SCAN_BATCH_SIZE) resolved.push(...await resolveProviderModels({
					provider: id,
					models: ids.slice(offset, offset + PROTOCOL_SCAN_BATCH_SIZE)
				}));
				return mergeModelCandidates(current, discovered, resolved);
			}, [api.llm, namespace?.ns]);
			const confirmDiscard = (0, react.useCallback)(() => !dirty || window.confirm(t("config.discardConfirm")), [dirty, t]);
			(0, react.useEffect)(() => {
				const writing = busy === "save" || busy === "delete" || busy === "protocol-split" || busy === "free-sync" || busy === "transfer";
				onLeaveGuardChange?.(() => !writing && confirmDiscard());
				return () => onLeaveGuardChange?.(null);
			}, [
				busy,
				confirmDiscard,
				onLeaveGuardChange
			]);
			const openProvider = (0, react.useCallback)((id, view = namespace, nextRetryNamespace = retryNamespace) => {
				if (view === null || nextRetryNamespace === null) return;
				const profile = cloneProfile(providerProfiles(view.user ?? view.value)[id]);
				const nextRetryDraft = cloneRequestRetryDraft(requestRetryProfiles(nextRetryNamespace.value)[id]);
				const ref = stringField(profile, "apiKeyEnv") || deriveCredentialRef(id);
				setProviderId(id);
				setCreating(false);
				setDraft(profile);
				setBaselineSignature(draftSignature(id, profile));
				setRetryDraft(nextRetryDraft);
				setRetryBaselineSignature(requestRetrySignature(nextRetryDraft));
				setPreviousProviderId(id);
				setModelQuery("");
				setKeyDraft("");
				setKeyVisible(false);
				setManualPresets({});
				setProtocolResults(null);
				setModelProtocolResults(null);
				setProtocolTestModelId("");
				setApiKeyValidation(null);
				setOpenRouterFreeCatalog(null);
				setOpenRouterFreeSelection([]);
				setOpenRouterFreeQuery("");
				setModelImport(null);
				setShowAllModels(false);
				setError(null);
				setFeedback(null);
				describeCredential(ref).catch((cause) => setError(messageOf$1(cause)));
			}, [
				describeCredential,
				namespace,
				retryNamespace
			]);
			const selectProvider = (id) => {
				if (confirmDiscard()) openProvider(id);
			};
			(0, react.useEffect)(() => {
				if (creating || providerId === "") {
					setFreeSyncDraft(null);
					setFreeSyncInfo(void 0);
					return;
				}
				setFreeSyncDraft(cloneFreeSyncDraft(freeSyncProviders(retryNamespace?.value)[providerId] ?? void 0));
				setFreeSyncInfo(freeSyncStates(retryNamespace?.value)[providerId]);
			}, [
				creating,
				providerId,
				retryNamespace
			]);
			(0, react.useEffect)(() => {
				if (namespace === null) return;
				const currentProfiles = providerProfiles(namespace.user ?? namespace.value);
				const refs = [...new Set(Object.values(currentProfiles).flatMap((profile) => {
					const ref = stringField(profile, "apiKeyEnv");
					return ref === "" ? [] : [ref];
				}))];
				if (refs.length === 0) {
					setCredentialStatus({});
					return;
				}
				let cancelled = false;
				api.credentials.describe({ refs }).then((response) => {
					if (cancelled || !response.result.ok) return;
					const next = {};
					for (const [ref, info] of Object.entries(response.result.value.credentials)) next[ref] = info?.configured === true ? "configured" : "missing";
					setCredentialStatus(next);
				}).catch(() => {});
				return () => {
					cancelled = true;
				};
			}, [api.credentials, namespace]);
			const writeFreeSyncRule = async (next) => {
				if (retryNamespace === null || providerId.trim() === "") return;
				const id = providerId.trim();
				if (!PROVIDER_ID_PATTERN.test(id)) throw new Error(t("config.providerIdInvalid"));
				const response = await api.settings.mutate({
					ns: retryNamespace.ns,
					ops: [{
						op: "set",
						path: [
							"freeSync",
							"providers",
							id
						],
						value: next
					}],
					expectedRevision: retryNamespace.revision
				});
				if (!response.result.ok) throw new Error(response.result.error.message);
				setRetryNamespace(response.result.value);
				setFreeSyncDraft(next);
			};
			const toggleFreeSync = (enabled) => {
				setBusy("free-sync");
				setError(null);
				setFeedback(null);
				const next = {
					enabled,
					intervalHours: freeSyncDraft?.intervalHours ?? 6
				};
				writeFreeSyncRule(next).then(() => setFeedback(t(enabled ? "config.freeSyncEnabled" : "config.freeSyncDisabled"))).catch((cause) => setError(messageOf$1(cause))).finally(() => setBusy(null));
			};
			const updateFreeSyncInterval = (hours) => {
				const next = {
					enabled: freeSyncDraft?.enabled ?? false,
					intervalHours: hours
				};
				setFreeSyncDraft(next);
				if (freeSyncDraft?.enabled !== true) return;
				setBusy("free-sync");
				writeFreeSyncRule(next).then(() => setFeedback(t("config.freeSyncIntervalSaved", { hours }))).catch((cause) => setError(messageOf$1(cause))).finally(() => setBusy(null));
			};
			const runFreeSyncNow = async () => {
				if (busy !== null || providerId.trim() === "") return;
				setBusy("free-sync");
				setError(null);
				setFeedback(null);
				try {
					const summary = await syncProviderFreeModels(providerId.trim());
					setFreeSyncInfo({
						lastSyncAt: summary.lastSyncAt,
						total: summary.total,
						added: summary.added,
						removed: summary.removed
					});
					setFeedback(t("config.freeSyncDone", {
						total: summary.total,
						added: summary.added,
						removed: summary.removed
					}));
					load(true);
				} catch (cause) {
					setError(messageOf$1(cause));
				} finally {
					setBusy(null);
				}
			};
			const startCreateFromTemplate = (template) => {
				if (template.oauthOnly === true) {
					setFeedback(t("config.templateOauthOnly", { name: template.displayName }));
					return;
				}
				if (!confirmDiscard()) return;
				let targetId = template.id;
				if (PROVIDER_ID_PATTERN.test(targetId) && profiles[targetId] !== void 0) targetId = nextProviderCopyId(targetId, providerIds);
				const draftFromTemplate = template.catalog === true ? { models: [] } : {
					api: template.api ?? "openai-responses",
					models: []
				};
				if (template.baseURL !== void 0) draftFromTemplate.baseURL = template.baseURL;
				if (template.displayName !== void 0) draftFromTemplate.displayName = template.displayName;
				if (template.credentialRef !== void 0) draftFromTemplate.apiKeyEnv = template.credentialRef;
				const emptyRetry = {
					enabled: false,
					maxRetries: 0,
					models: {}
				};
				setPreviousProviderId(creating ? previousProviderId : providerId);
				setCreating(true);
				setProviderId(targetId);
				setDraft(draftFromTemplate);
				setBaselineSignature(draftSignature(targetId, draftFromTemplate));
				setRetryDraft(emptyRetry);
				setRetryBaselineSignature(requestRetrySignature(emptyRetry));
				setModelQuery("");
				setCredential(null);
				setKeyDraft("");
				setKeyVisible(false);
				setManualPresets({});
				setProtocolResults(null);
				setModelProtocolResults(null);
				setProtocolTestModelId("");
				setApiKeyValidation(null);
				setOpenRouterFreeCatalog(null);
				setOpenRouterFreeSelection([]);
				setOpenRouterFreeQuery("");
				setModelImport(null);
				onSwitchMode?.("config");
				setTemplateQuery("");
				setError(null);
				setFeedback(t(template.catalog === true ? "config.templateReadyCatalog" : "config.templateReady", { name: template.displayName }));
				if (draftFromTemplate.apiKeyEnv !== void 0) describeCredential(String(draftFromTemplate.apiKeyEnv)).catch((cause) => setError(messageOf$1(cause)));
			};
			const load = (0, react.useCallback)(async (force = false) => {
				if (!force && !confirmDiscard()) return;
				setBusy("load");
				setError(null);
				setBatchApiKeyValidation(null);
				try {
					const response = await api.settings.describe({});
					if (!response.result.ok) throw new Error(response.result.error.message);
					const view = settingsEntry(response.result.value.namespaces, SETTINGS_NAMESPACE$2);
					if (view === void 0) throw new Error(t("config.namespaceMissing"));
					const nextRetryNamespace = settingsEntry(response.result.value.namespaces, RETRY_SETTINGS_NAMESPACE);
					if (nextRetryNamespace === void 0) throw new Error(t("config.retryNamespaceMissing"));
					const catalogResponse = await api.llm.models({});
					if (!catalogResponse.result.ok) throw new Error(catalogResponse.result.error.message);
					setNamespace(view);
					setRetryNamespace(nextRetryNamespace);
					setLiveCatalogModels(liveCatalogCandidates(catalogResponse.result.value));
					const ids = Object.keys(providerProfiles(view.user ?? view.value)).sort((left, right) => left.localeCompare(right));
					const selected = ids.includes(providerId) ? providerId : ids[0];
					if (selected !== void 0) openProvider(selected, view, nextRetryNamespace);
					else {
						const empty = {
							api: "openai-responses",
							models: []
						};
						const emptyRetry = {
							enabled: false,
							maxRetries: 0,
							models: {}
						};
						setProviderId("");
						setCreating(true);
						setDraft(empty);
						setBaselineSignature(draftSignature("", empty));
						setRetryDraft(emptyRetry);
						setRetryBaselineSignature(requestRetrySignature(emptyRetry));
						setPreviousProviderId("");
						setModelQuery("");
						setProtocolResults(null);
						setModelProtocolResults(null);
						setProtocolTestModelId("");
						setApiKeyValidation(null);
					}
				} catch (cause) {
					setError(messageOf$1(cause));
				} finally {
					setBusy(null);
				}
			}, [
				api.llm,
				api.settings,
				confirmDiscard,
				openProvider,
				providerId,
				t
			]);
			const refreshPresets = (0, react.useCallback)(async () => {
				setPresetState("loading");
				setBusy((current) => current ?? "presets");
				try {
					setRegistry(await loadOnlinePresetRegistry());
					setPresetState("online");
				} catch {
					setRegistry(BUNDLED_PRESET_REGISTRY);
					setPresetState("error");
				} finally {
					setBusy((current) => current === "presets" ? null : current);
				}
			}, []);
			(0, react.useEffect)(() => {
				load(true);
			}, []);
			(0, react.useEffect)(() => {
				refreshPresets();
			}, [refreshPresets]);
			(0, react.useEffect)(() => {
				if (creating || explicitModels.length > 0 || providerId === "") return;
				const current = liveCatalogModels[providerId] ?? [];
				enrichCatalogModels(providerId, current).then((resolved) => {
					setLiveCatalogModels((catalog) => ({
						...catalog,
						[providerId]: resolved
					}));
				}).catch((cause) => {
					console.error("[dsh-model-palette] catalog metadata resolution failed", cause);
				});
			}, [
				creating,
				enrichCatalogModels,
				explicitModels.length,
				providerId
			]);
			(0, react.useEffect)(() => {
				if (!dirty) return;
				const onBeforeUnload = (event) => {
					event.preventDefault();
					event.returnValue = "";
				};
				window.addEventListener("beforeunload", onBeforeUnload);
				return () => window.removeEventListener("beforeunload", onBeforeUnload);
			}, [dirty]);
			const startCreate = () => {
				if (!confirmDiscard()) return;
				const empty = {
					api: "openai-responses",
					models: []
				};
				const emptyRetry = {
					enabled: false,
					maxRetries: 0,
					models: {}
				};
				setPreviousProviderId(creating ? previousProviderId : providerId);
				setCreating(true);
				setProviderId("");
				setDraft(empty);
				setBaselineSignature(draftSignature("", empty));
				setRetryDraft(emptyRetry);
				setRetryBaselineSignature(requestRetrySignature(emptyRetry));
				setModelQuery("");
				setCredential(null);
				setKeyDraft("");
				setKeyVisible(false);
				setManualPresets({});
				setProtocolResults(null);
				setModelProtocolResults(null);
				setProtocolTestModelId("");
				setApiKeyValidation(null);
				setOpenRouterFreeCatalog(null);
				setOpenRouterFreeSelection([]);
				setOpenRouterFreeQuery("");
				setError(null);
				setFeedback(null);
			};
			const cancelCreate = () => {
				if (!confirmDiscard()) return;
				const target = providerIds.includes(previousProviderId) ? previousProviderId : providerIds[0];
				if (target !== void 0) openProvider(target);
			};
			const duplicateProvider = () => {
				const id = nextProviderCopyId(providerId, providerIds);
				const profile = structuredClone(draft);
				profile.apiKeyEnv = deriveCredentialRef(id);
				profile.displayName = t("config.copyName", { name: stringField(profile, "displayName") || providerId });
				setPreviousProviderId(providerId);
				setCreating(true);
				setProviderId(id);
				setDraft(profile);
				setRetryDraft(structuredClone(retryDraft));
				setRetryBaselineSignature(requestRetrySignature({
					enabled: false,
					maxRetries: 0,
					models: {}
				}));
				setModelQuery("");
				setCredential(null);
				setKeyDraft("");
				setKeyVisible(false);
				setManualPresets({});
				setProtocolResults(null);
				setModelProtocolResults(null);
				setApiKeyValidation(null);
				setOpenRouterFreeCatalog(null);
				setOpenRouterFreeSelection([]);
				setOpenRouterFreeQuery("");
				setError(null);
				setFeedback(t("config.copyReady"));
			};
			const updateProfileString = (key, value) => {
				setDraft((current) => setOptionalString(current, key, value));
				setProtocolResults(null);
				setModelProtocolResults(null);
				setApiKeyValidation(null);
				if (key === "apiKeyEnv") {
					setKeyDraft("");
					setKeyVisible(false);
					describeCredential(value.trim()).catch((cause) => setError(messageOf$1(cause)));
				}
			};
			const setModels = (next) => {
				setDraft((current) => materializeProviderModels(current, next));
				setProtocolResults(null);
				setModelProtocolResults(null);
				setApiKeyValidation(null);
			};
			const updateModel = (index, next) => {
				setModels(models.map((model, position) => position === index ? next : model));
			};
			const updateProviderRetryCount = (value) => {
				try {
					setRetryDraft((current) => ({
						...current,
						maxRetries: parseRequestRetryCount(value)
					}));
					setError(null);
				} catch {
					setError(t("config.retryCountInvalid", { max: MAX_REQUEST_RETRIES }));
				}
			};
			const updateModelRetryMode = (modelId, mode) => {
				setRetryDraft((current) => {
					const models = { ...current.models };
					if (mode === "inherit") delete models[modelId];
					else if (mode === "disabled") models[modelId] = 0;
					else models[modelId] = models[modelId] !== void 0 && models[modelId] > 0 ? models[modelId] : current.enabled && current.maxRetries > 0 ? current.maxRetries : 3;
					return {
						...current,
						models
					};
				});
			};
			const updateModelRetryCount = (modelId, value) => {
				try {
					const maxRetries = parseRequestRetryCount(value);
					setRetryDraft((current) => ({
						...current,
						models: {
							...current.models,
							[modelId]: maxRetries
						}
					}));
					setError(null);
				} catch {
					setError(t("config.retryCountInvalid", { max: MAX_REQUEST_RETRIES }));
				}
			};
			const addModel = () => {
				setModels([...models, { id: "" }]);
				setModelQuery("");
				setManualPresets((current) => ({
					...current,
					[models.length]: ""
				}));
			};
			const duplicateModel = (index) => {
				const template = duplicateModelTemplate(models[index] ?? {});
				setModels([
					...models.slice(0, index + 1),
					template,
					...models.slice(index + 1)
				]);
				setModelQuery("");
				setManualPresets({});
				setFeedback(t("config.modelCopyReady"));
			};
			const removeModel = (index) => {
				const modelId = typeof models[index]?.id === "string" ? models[index].id.trim() : "";
				setModels(models.filter((_model, position) => position !== index));
				if (modelId !== "") setRetryDraft((current) => {
					const nextModels = { ...current.models };
					delete nextModels[modelId];
					return {
						...current,
						models: nextModels
					};
				});
				setManualPresets({});
			};
			const autoApplyPresets = () => {
				const result = applyMissingPresets(models, registry.presets);
				setModels(result.models.map((model) => model.reasoningEfforts === void 0 ? model : applyReasoningDispatchDefaults(providerId || "provider", draft, model)));
				setFeedback(t("config.presetsApplied", { count: result.applied }));
			};
			const applyPreset = (index, presetId) => {
				const preset = registry.presets.find((candidate) => candidate.id === presetId);
				if (preset === void 0) return;
				const updated = applyModelPreset(models[index] ?? {}, preset, true);
				updateModel(index, updated.reasoningEfforts === void 0 ? updated : applyReasoningDispatchDefaults(providerId || "provider", draft, updated));
				setManualPresets((current) => ({
					...current,
					[index]: preset.id
				}));
			};
			const applyCandidateMetadata = (nextModels) => {
				const presetResult = applyMissingPresets(nextModels, registry.presets);
				const prepared = presetResult.models.map((model) => model.reasoningEfforts === void 0 ? model : applyReasoningDispatchDefaults(providerId || "provider", draft, model));
				setModels(prepared);
				return {
					models: prepared,
					presets: presetResult.applied
				};
			};
			const probe = async () => {
				if (busy !== null) return;
				setBusy("probe");
				setError(null);
				setFeedback(null);
				try {
					const id = providerId.trim();
					const baseURL = stringField(draft, "baseURL").trim();
					const apiProtocol = stringField(draft, "api").trim();
					if (!PROVIDER_ID_PATTERN.test(id)) throw new Error(t("config.providerIdInvalid"));
					if (baseURL === "") throw new Error(t("config.baseUrlRequired"));
					if (apiProtocol === "") throw new Error(t("config.protocolRequired"));
					const key = keyDraft.trim();
					const response = await api.llm.discoverModels({
						settingsNs: namespace?.ns ?? SETTINGS_NAMESPACE$2,
						provider: id,
						baseURL,
						api: apiProtocol,
						...key === "" ? {} : { apiKey: key }
					});
					if (!response.result.ok) throw new Error(response.result.error.message);
					const result = mergeDiscoveredModelsWithPresets(models, response.result.value.models, registry.presets);
					const prepared = result.models.map((model) => model.reasoningEfforts === void 0 ? model : applyReasoningDispatchDefaults(providerId || "provider", draft, model));
					setModels(prepared);
					setFeedback(t("config.probeSuccessApplied", {
						count: response.result.value.models.length,
						added: result.added,
						enriched: result.enriched,
						presets: result.presetsApplied
					}));
				} catch (cause) {
					setError(messageOf$1(cause));
				} finally {
					setBusy(null);
				}
			};
			const scanOpenRouterFreeModels = async () => {
				if (busy !== null) return;
				setBusy("openrouter-free");
				setError(null);
				setFeedback(null);
				try {
					const catalog = await fetchOpenRouterFreeModels();
					setOpenRouterFreeCatalog(catalog);
					setOpenRouterFreeSelection([]);
					setOpenRouterFreeQuery("");
					setFeedback(t("config.openRouterFreeScanned", {
						count: catalog.models.length,
						unconfigured: catalog.models.filter((model) => !configuredModelIds.has(model.id)).length
					}));
				} catch (cause) {
					setError(messageOf$1(cause));
				} finally {
					setBusy(null);
				}
			};
			/** Fetch the provider's live model list and open a selective import picker. */
			const readModelList = async () => {
				if (busy !== null) return;
				setBusy("probe");
				setError(null);
				setFeedback(null);
				try {
					const id = providerId.trim();
					if (!PROVIDER_ID_PATTERN.test(id)) throw new Error(t("config.providerIdInvalid"));
					const baseURL = stringField(draft, "baseURL").trim();
					const key = keyDraft.trim();
					const response = await api.llm.discoverModels({
						settingsNs: namespace?.ns ?? SETTINGS_NAMESPACE$2,
						provider: id,
						...baseURL === "" ? {} : { baseURL },
						...key === "" ? {} : { apiKey: key }
					});
					if (!response.result.ok) throw new Error(response.result.error.message);
					const discovered = response.result.value.models.map((model) => ({ ...model }));
					let resolved = discovered;
					if (baseURL !== "") {
						const ids = discovered.flatMap((model) => typeof model.id === "string" && model.id.trim() !== "" ? [model.id.trim()] : []);
						resolved = [];
						for (let offset = 0; offset < ids.length; offset += PROTOCOL_SCAN_BATCH_SIZE) resolved.push(...await resolveProviderModels({
							provider: id,
							models: ids.slice(offset, offset + PROTOCOL_SCAN_BATCH_SIZE)
						}));
					}
					setModelImport({
						models: resolved,
						query: "",
						selection: []
					});
					setFeedback(t("config.modelListReadDone", { count: resolved.length }));
				} catch (cause) {
					setError(messageOf$1(cause));
				} finally {
					setBusy(null);
				}
			};
			const importSelectedModels = () => {
				if (modelImport === null) return;
				const selected = modelImport.models.filter((model) => typeof model.id === "string" && modelImport.selection.includes(model.id));
				if (selected.length === 0) return;
				const candidates = selected.map((model) => {
					const candidate = { id: String(model.id) };
					if (typeof model.name === "string" && model.name !== "") candidate.name = model.name;
					if (typeof model.contextWindow === "number" && Number.isInteger(model.contextWindow)) candidate.contextWindow = model.contextWindow;
					if (typeof model.maxTokens === "number" && Number.isInteger(model.maxTokens)) candidate.maxTokens = model.maxTokens;
					if (Array.isArray(model.input)) candidate.input = model.input.filter((item) => item === "text" || item === "image");
					return candidate;
				});
				const result = mergeDiscoveredModelsWithPresets(models, candidates, registry.presets);
				const prepared = result.models.map((model) => model.reasoningEfforts === void 0 ? model : applyReasoningDispatchDefaults(providerId || "provider", draft, model));
				setDraft(materializeProviderModels(draft, prepared));
				setModelImport(null);
				setFeedback(t("config.modelImportDone", {
					count: selected.length,
					added: result.added,
					enriched: result.enriched,
					presets: result.presetsApplied
				}));
			};
			const toggleOpenRouterFreeModel = (modelId) => {
				setOpenRouterFreeSelection((current) => current.includes(modelId) ? current.filter((id) => id !== modelId) : [...current, modelId]);
			};
			const selectVisibleOpenRouterFreeModels = () => {
				const visibleIds = new Set(visibleOpenRouterFreeModels.map((model) => model.id));
				setOpenRouterFreeSelection((current) => [.../* @__PURE__ */ new Set([...current, ...visibleIds])]);
			};
			const selectUnconfiguredOpenRouterFreeModels = () => {
				setOpenRouterFreeSelection((openRouterFreeCatalog?.models ?? []).filter((model) => !configuredModelIds.has(model.id)).map((model) => model.id));
			};
			const importOpenRouterFreeModels = () => {
				if (openRouterFreeCatalog === null || openRouterFreeSelection.length === 0) return;
				const result = importSelectedOpenRouterFreeModels(models, openRouterFreeCatalog.models, openRouterFreeSelection);
				const candidate = applyCandidateMetadata(result.models);
				const reasoningIds = new Set(openRouterFreeCatalog.models.filter((model) => model.reasoning === true).map((model) => model.id));
				const prefill = prefillFreeReasoningEfforts(candidate.models, reasoningIds);
				setModels(prefill.models);
				setFeedback(t("config.openRouterFreeImported", {
					selected: openRouterFreeSelection.length,
					added: result.added,
					enriched: result.enriched,
					presets: candidate.presets,
					prefilled: prefill.prefilled
				}));
				setOpenRouterFreeSelection([]);
			};
			const enableReasoningForProvider = () => {
				const result = applyUniversalReasoningToProvider(providerId || "provider", draft);
				setDraft(result.profile);
				setProtocolResults(null);
				setModelProtocolResults(null);
				setApiKeyValidation(null);
				setFeedback(t("config.reasoningProviderApplied", { count: result.changed }));
			};
			const enableReasoningForModel = (index) => {
				updateModel(index, applyUniversalReasoningDefaults(providerId || "provider", draft, models[index] ?? {}));
				setFeedback(t("config.reasoningModelApplied"));
			};
			const probeProtocols = async () => {
				if (busy !== null) return;
				const model = protocolTestModel?.id;
				if (typeof model !== "string" || model.trim() === "") {
					setError(t("config.protocolProbeModelRequired"));
					return;
				}
				if (!window.confirm(t("config.protocolProbeConfirm", { model: model.trim() }))) return;
				setBusy("protocol-probe");
				setError(null);
				setFeedback(null);
				try {
					const results = await probeProviderProtocols({
						baseURL: stringField(draft, "baseURL").trim(),
						credentialRef,
						model: model.trim(),
						...keyDraft.trim() === "" ? {} : { apiKey: keyDraft.trim() }
					});
					setProtocolResults(results);
					const available = results.filter((result) => result.available);
					setFeedback(t(available.length === 0 ? protocolProbeFailureFeedback(results) : available.length === 1 ? "config.protocolProbeOne" : "config.protocolProbeBoth", { protocol: available[0]?.protocol ?? "" }));
				} catch (cause) {
					setError(messageOf$1(cause));
				} finally {
					setBusy(null);
				}
			};
			const probeAllModelProtocols = async () => {
				if (busy !== null) return;
				const baseURL = stringField(draft, "baseURL").trim();
				const modelIds = models.flatMap((model) => typeof model.id === "string" && model.id.trim() !== "" ? [model.id.trim()] : []);
				if (baseURL === "") {
					setError(t("config.baseUrlRequired"));
					return;
				}
				if (!hasApiKey) {
					setError(t("config.apiKeyValidationKeyRequired"));
					return;
				}
				if (modelIds.length === 0) {
					setError(t("config.protocolProbeModelRequired"));
					return;
				}
				if (!window.confirm(t("config.protocolScanConfirm", {
					count: modelIds.length,
					requests: modelIds.length * 2
				}))) return;
				setBusy("protocol-scan");
				setError(null);
				setFeedback(null);
				try {
					const results = [];
					for (let offset = 0; offset < modelIds.length; offset += PROTOCOL_SCAN_BATCH_SIZE) results.push(...await probeProviderModelProtocols({
						baseURL,
						credentialRef,
						models: modelIds.slice(offset, offset + PROTOCOL_SCAN_BATCH_SIZE),
						...keyDraft.trim() === "" ? {} : { apiKey: keyDraft.trim() }
					}));
					setModelProtocolResults(results);
					const completionsOnly = results.filter((result) => result.classification === "completions-only").length;
					const unsupported = results.filter((result) => result.classification === "unsupported").length;
					const authenticationFailure = results.some((result) => result.responses.failure === "authentication" || result.completions.failure === "authentication");
					setFeedback(t(authenticationFailure ? "config.protocolScanAuthentication" : "config.protocolScanDone", {
						count: results.length,
						completionsOnly,
						unsupported
					}));
				} catch (cause) {
					setError(messageOf$1(cause));
				} finally {
					setBusy(null);
				}
			};
			const applyWholeRouteCompletions = () => {
				const profile = {
					...materializeProviderModels(draft, models),
					api: "openai-completions"
				};
				profile.models = models.map((model) => applyReasoningDispatchDefaults(providerId || "provider", profile, model));
				setDraft(repairProviderCompatibility(profile).profile);
				setProtocolResults(null);
				setApiKeyValidation(null);
				setFeedback(t("config.protocolWholeCompletionsApplied"));
			};
			const splitProtocols = async () => {
				if (namespace === null || retryNamespace === null || busy !== null || protocolSplitPreview === null) return;
				const id = providerId.trim();
				const ref = credentialRef.trim();
				let splitModels = models;
				if (catalogBacked) try {
					splitModels = await enrichCatalogModels(id, models);
				} catch (cause) {
					setError(t("config.protocolCatalogMetadataFailed", { error: messageOf$1(cause) }));
					return;
				}
				const normalizedModels = applyMissingPresets(splitModels, registry.presets).models.map((model) => ({
					...model,
					id: String(model.id).trim()
				}));
				if (!PROVIDER_ID_PATTERN.test(id)) {
					setError(t("config.providerIdInvalid"));
					return;
				}
				if (creating && profiles[id] !== void 0) {
					setError(t("config.providerExists"));
					return;
				}
				if (!CREDENTIAL_REF_PATTERN.test(ref)) {
					setError(t("config.credentialRefInvalid"));
					return;
				}
				if (stringField(draft, "baseURL").trim() === "") {
					setError(t("config.baseUrlRequired"));
					return;
				}
				if (normalizedModels.some((model) => typeof model.id !== "string" || model.id === "")) {
					setError(t("config.modelIdRequired"));
					return;
				}
				const duplicateIds = duplicateModelIds(normalizedModels);
				if (duplicateIds.length > 0) {
					setError(t("config.modelIdDuplicate", { ids: duplicateIds.join(", ") }));
					return;
				}
				const key = keyDraft.trim();
				if (key !== "" && !LEGAL_API_KEY.test(key)) {
					setError(t("config.keyInvalid"));
					return;
				}
				const split = splitProviderByProtocol({
					providerId: id,
					profile: {
						...materializeProviderModels(draft, normalizedModels),
						apiKeyEnv: ref
					},
					retry: retryDraft,
					completionsOnlyIds: modelProtocolResults?.filter((result) => result.classification === "completions-only").map((result) => result.model) ?? [],
					existingProviderIds: providerIds
				});
				if (!window.confirm(t("config.protocolSplitConfirm", {
					provider: split.completionsProviderId,
					count: modelProtocolSummary.completionsOnly
				}))) return;
				setBusy("protocol-split");
				setError(null);
				setFeedback(null);
				try {
					if (key !== "") {
						const stored = await api.credentials.set({
							ref,
							value: key
						});
						if (!stored.result.ok) throw new Error(stored.result.error.message);
					}
					const response = await api.settings.mutate({
						ns: namespace.ns,
						ops: [{
							op: "set",
							path: ["providers", split.responsesProviderId],
							value: split.responsesProfile
						}, {
							op: "set",
							path: ["providers", split.completionsProviderId],
							value: split.completionsProfile
						}],
						expectedRevision: namespace.revision
					});
					if (!response.result.ok) throw new Error(response.result.error.message);
					let nextRetryNamespace = retryNamespace;
					let retryWarning = "";
					const retryResponse = await api.settings.mutate({
						ns: retryNamespace.ns,
						ops: [{
							op: "set",
							path: [
								"requestRetries",
								"providers",
								split.responsesProviderId
							],
							value: split.responsesRetry
						}, {
							op: "set",
							path: [
								"requestRetries",
								"providers",
								split.completionsProviderId
							],
							value: split.completionsRetry
						}],
						expectedRevision: retryNamespace.revision
					});
					if (retryResponse.result.ok) nextRetryNamespace = retryResponse.result.value;
					else retryWarning = t("config.protocolSplitRetryWarning", { error: retryResponse.result.error.message });
					setNamespace(response.result.value);
					setRetryNamespace(nextRetryNamespace);
					openProvider(split.responsesProviderId, response.result.value, nextRetryNamespace);
					const splitFeedback = t("config.protocolSplitDone", {
						responses: split.responsesProviderId,
						completions: split.completionsProviderId,
						count: modelProtocolSummary.completionsOnly
					});
					setFeedback(retryWarning === "" ? splitFeedback : `${splitFeedback} ${retryWarning}`);
				} catch (cause) {
					setError(messageOf$1(cause));
				} finally {
					setBusy(null);
				}
			};
			const applyRecommendedProtocol = () => {
				if (recommendedProtocol === void 0) return;
				updateProfileString("api", recommendedProtocol);
				setFeedback(t("config.protocolApplied", { protocol: recommendedProtocol }));
			};
			const chooseProtocolTestModel = (modelId) => {
				setProtocolTestModelId(modelId);
				setProtocolResults(null);
				setApiKeyValidation(null);
			};
			const validateApiKey = async () => {
				if (busy !== null) return;
				const baseURL = stringField(draft, "baseURL").trim();
				const apiProtocol = stringField(draft, "api").trim();
				if (baseURL === "") {
					setError(t("config.baseUrlRequired"));
					return;
				}
				if (!PROTOCOLS.includes(apiProtocol)) {
					setError(t("config.protocolRequired"));
					return;
				}
				if (!hasApiKey) {
					setError(t("config.apiKeyValidationKeyRequired"));
					return;
				}
				if (protocolTestModelValue === "") {
					setError(t("config.protocolProbeModelRequired"));
					return;
				}
				if (!window.confirm(t("config.apiKeyValidationConfirm", { model: protocolTestModelValue }))) return;
				setBusy("api-key-validation");
				setError(null);
				setFeedback(null);
				try {
					const result = await validateProviderApiKey({
						baseURL,
						credentialRef,
						protocol: apiProtocol,
						...protocolTestModelValue === "" ? {} : { model: protocolTestModelValue },
						...keyDraft.trim() === "" ? {} : { apiKey: keyDraft.trim() }
					});
					setApiKeyValidation(result);
					setFeedback(t("config.apiKeyValidationDone"));
				} catch (cause) {
					setError(messageOf$1(cause));
				} finally {
					setBusy(null);
				}
			};
			const validateAllApiKeys = async () => {
				if (busy !== null || providerIds.length === 0) return;
				if (!window.confirm(t("config.apiKeyBatchConfirm", { count: providerIds.length }))) return;
				setBusy("api-key-batch");
				setError(null);
				setFeedback(null);
				try {
					const localResults = [];
					const requests = [];
					for (const id of providerIds) {
						const profile = profiles[id] ?? {};
						const displayName = stringField(profile, "displayName") || id;
						const baseURL = stringField(profile, "baseURL").trim();
						const apiProtocol = stringField(profile, "api");
						const ref = stringField(profile, "apiKeyEnv") || deriveCredentialRef(id);
						const model = firstConfiguredModelId(profile);
						let localMessage = "";
						if (baseURL === "") localMessage = t("config.apiKeyBatchNoBaseUrl");
						else try {
							new URL(baseURL);
						} catch {
							localMessage = t("config.apiKeyBatchInvalidBaseUrl");
						}
						if (!PROTOCOLS.includes(apiProtocol)) localMessage = t("config.apiKeyBatchInvalidProtocol");
						if (localMessage !== "") {
							localResults.push({
								provider: id,
								displayName,
								baseURL,
								credentialRef: ref,
								protocol: PROTOCOLS.includes(apiProtocol) ? apiProtocol : "openai-responses",
								model,
								status: "unknown",
								checkedBy: "request",
								message: localMessage
							});
							continue;
						}
						requests.push({
							provider: id,
							displayName,
							baseURL,
							credentialRef: ref,
							protocol: apiProtocol,
							model
						});
					}
					const remoteResults = requests.length === 0 ? [] : await validateProviderApiKeys({ providers: requests });
					const resultByProvider = new Map([...localResults, ...remoteResults].map((result) => [result.provider, result]));
					const ordered = providerIds.flatMap((id) => resultByProvider.get(id) ?? []);
					setBatchApiKeyValidation(ordered);
					const problems = ordered.filter((result) => result.status !== "valid").length;
					setFeedback(t(problems === 0 ? "config.apiKeyBatchAllValid" : "config.apiKeyBatchProblems", { count: problems }));
				} catch (cause) {
					setError(messageOf$1(cause));
				} finally {
					setBusy(null);
				}
			};
			const reveal = async () => {
				if (busy !== null) return;
				if (!isLoopback) {
					setError(t("config.revealLoopbackOnly"));
					return;
				}
				setBusy("reveal");
				setError(null);
				try {
					setKeyDraft(await revealCredential(credentialRef));
					setKeyVisible(true);
					setApiKeyValidation(null);
					setModelProtocolResults(null);
					setFeedback(t("config.revealSuccess"));
				} catch (cause) {
					setError(messageOf$1(cause));
				} finally {
					setBusy(null);
				}
			};
			const deleteProvider = async () => {
				if (namespace === null || retryNamespace === null || creating || busy !== null || !confirmDiscard()) return;
				if (!window.confirm(t("config.deleteConfirm", { provider: providerId }))) return;
				setBusy("delete");
				setError(null);
				setFeedback(null);
				try {
					const response = await api.settings.mutate({
						ns: namespace.ns,
						ops: [{
							op: "unset",
							path: ["providers", providerId]
						}],
						expectedRevision: namespace.revision
					});
					if (!response.result.ok) throw new Error(response.result.error.message);
					const retryResponse = await api.settings.mutate({
						ns: retryNamespace.ns,
						ops: [{
							op: "unset",
							path: [
								"requestRetries",
								"providers",
								providerId
							]
						}],
						expectedRevision: retryNamespace.revision
					});
					if (!retryResponse.result.ok) throw new Error(retryResponse.result.error.message);
					setNamespace(response.result.value);
					setRetryNamespace(retryResponse.result.value);
					const next = Object.keys(providerProfiles(response.result.value.user ?? response.result.value.value)).filter((id) => id !== providerId).sort((left, right) => left.localeCompare(right))[0];
					if (next === void 0) {
						const empty = {
							api: "openai-responses",
							models: []
						};
						const emptyRetry = {
							enabled: false,
							maxRetries: 0,
							models: {}
						};
						setCreating(true);
						setProviderId("");
						setDraft(empty);
						setBaselineSignature(draftSignature("", empty));
						setRetryDraft(emptyRetry);
						setRetryBaselineSignature(requestRetrySignature(emptyRetry));
						setPreviousProviderId("");
						setModelQuery("");
						setCredential(null);
						setKeyDraft("");
						setKeyVisible(false);
						setProtocolResults(null);
						setModelProtocolResults(null);
						setProtocolTestModelId("");
						setApiKeyValidation(null);
					} else openProvider(next, response.result.value, retryResponse.result.value);
					setFeedback(t("config.deleted"));
				} catch (cause) {
					setError(messageOf$1(cause));
				} finally {
					setBusy(null);
				}
			};
			const save = async () => {
				if (namespace === null || retryNamespace === null || busy !== null) return;
				setBusy("save");
				setError(null);
				setFeedback(null);
				try {
					const id = providerId.trim();
					const ref = credentialRef.trim();
					if (!PROVIDER_ID_PATTERN.test(id)) throw new Error(t("config.providerIdInvalid"));
					if (creating && profiles[id] !== void 0) throw new Error(t("config.providerExists"));
					if (!CREDENTIAL_REF_PATTERN.test(ref)) throw new Error(t("config.credentialRefInvalid"));
					if (stringField(draft, "baseURL").trim() === "") throw new Error(t("config.baseUrlRequired"));
					if (!PROTOCOLS.includes(stringField(draft, "api"))) throw new Error(t("config.protocolRequired"));
					if (models.length === 0 || models.some((model) => typeof model.id !== "string" || model.id.trim() === "")) throw new Error(t("config.modelIdRequired"));
					const duplicateIds = duplicateModelIds(models);
					if (duplicateIds.length > 0) throw new Error(t("config.modelIdDuplicate", { ids: duplicateIds.join(", ") }));
					const key = keyDraft.trim();
					if (key !== "" && !LEGAL_API_KEY.test(key)) throw new Error(t("config.keyInvalid"));
					const profile = structuredClone(draft);
					profile.apiKeyEnv = ref;
					const normalizedModels = models.map((model) => ({
						...model,
						id: String(model.id).trim()
					}));
					const overrides = catalogBacked ? catalogOverrides(liveCatalogModels[id] ?? [], normalizedModels) : void 0;
					if (catalogBacked && overrides !== void 0) {
						delete profile.models;
						if (Object.keys(overrides).length === 0) delete profile.modelOverrides;
						else profile.modelOverrides = overrides;
					} else {
						profile.models = normalizedModels;
						delete profile.modelOverrides;
					}
					const savedModelIds = new Set(normalizedModels.map((model) => String(model.id)));
					const savedRetryDraft = {
						...retryDraft,
						models: Object.fromEntries(Object.entries(retryDraft.models).filter(([modelId]) => savedModelIds.has(modelId.trim())).map(([modelId, maxRetries]) => [modelId.trim(), maxRetries]))
					};
					const repaired = repairProviderCompatibility(profile);
					const savedProfile = repaired.profile;
					const response = await api.settings.mutate({
						ns: namespace.ns,
						ops: [{
							op: "set",
							path: ["providers", id],
							value: savedProfile
						}],
						expectedRevision: namespace.revision
					});
					if (!response.result.ok) throw new Error(response.result.error.message);
					let nextRetryNamespace = retryNamespace;
					if (retryDirty) {
						const retryResponse = await api.settings.mutate({
							ns: retryNamespace.ns,
							ops: [{
								op: "set",
								path: [
									"requestRetries",
									"providers",
									id
								],
								value: savedRetryDraft
							}],
							expectedRevision: retryNamespace.revision
						});
						if (!retryResponse.result.ok) throw new Error(retryResponse.result.error.message);
						nextRetryNamespace = retryResponse.result.value;
						setRetryNamespace(nextRetryNamespace);
					}
					setNamespace(response.result.value);
					setDraft(savedProfile);
					setBaselineSignature(draftSignature(id, savedProfile));
					const appliedRetryDraft = cloneRequestRetryDraft(requestRetryProfiles(nextRetryNamespace.value)[id]);
					setRetryDraft(appliedRetryDraft);
					setRetryBaselineSignature(requestRetrySignature(appliedRetryDraft));
					setApiKeyValidation(null);
					setModelProtocolResults(null);
					if (key !== "") {
						const stored = await api.credentials.set({
							ref,
							value: key
						});
						if (!stored.result.ok) throw new Error(`${t("config.settingsSavedKeyFailed")}: ${stored.result.error.message}`);
					}
					setCreating(false);
					setPreviousProviderId(id);
					setKeyDraft("");
					setKeyVisible(false);
					await describeCredential(ref);
					setFeedback(repaired.changed ? t("config.savedWithCompatibilityRepair", { count: repaired.repairedModels.length }) : t("config.saved"));
				} catch (cause) {
					setError(messageOf$1(cause));
				} finally {
					setBusy(null);
				}
			};
			const readOnly = namespace === null || retryNamespace === null || busy !== null;
			const presetStatusText = presetState === "online" ? t("config.presetsOnline", {
				date: registry.updatedAt,
				count: registry.presets.length
			}) : presetState === "loading" ? t("config.presetsLoading") : presetState === "error" ? t("config.presetsFallback", {
				date: registry.updatedAt,
				count: registry.presets.length
			}) : t("config.presetsBundled", {
				date: registry.updatedAt,
				count: registry.presets.length
			});
			if (mode === "catalog") return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("main", {
				className: "dmp-config dmp-config-catalog",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dmp-config-toolbar",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("config.templateTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.templateHint") })] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dmp-config-toolbar-actions",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onSwitchMode?.("config"),
								children: t("config.backToConfig")
							})
						})]
					}),
					error !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dmp-media-error",
						role: "alert",
						children: error
					}),
					feedback !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dmp-media-feedback",
						"aria-live": "polite",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("config.done") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: feedback })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dmp-config-template-toolbar",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							autoFocus: true,
							value: templateQuery,
							onChange: (event) => setTemplateQuery(event.currentTarget.value),
							placeholder: t("config.templateSearch"),
							"aria-label": t("config.templateSearch")
						})
					}),
					[
						{
							key: "custom",
							label: t("config.templateCustom"),
							templates: filterTemplates(CUSTOM_TEMPLATES, templateQuery),
							blank: true
						},
						{
							key: "subscription",
							label: t("config.templateSubscription"),
							templates: filterTemplates(SUBSCRIPTION_TEMPLATES, templateQuery),
							blank: false
						},
						{
							key: "catalog",
							label: t("config.templateCatalog"),
							templates: filterTemplates(CATALOG_TEMPLATES, templateQuery),
							blank: false
						}
					].map((group) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dmp-config-template-group",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", { children: group.label }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dmp-config-template-grid",
							children: [
								group.templates.map((template) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "dmp-config-provider-card",
									disabled: busy !== null,
									onClick: () => startCreateFromTemplate(template),
									title: `${template.displayName}${template.hint === void 0 ? "" : ` · ${template.hint}`}`,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dmp-config-provider-card-icon",
										style: tileStyle(template.icon),
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ProviderIcon, {
											id: template.icon,
											size: 22,
											colored: true
										})
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dmp-config-provider-card-main",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: template.displayName }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: (() => {
											const liveCount = template.catalog === true ? liveCatalogModels[template.id]?.length : void 0;
											if (liveCount !== void 0) return t("config.templateModelCount", { count: liveCount });
											return template.hint ?? (template.models === void 0 ? t("config.templateOauth") : t("config.templateModelCount", { count: template.models }));
										})() })]
									})]
								}, template.id)),
								group.blank && templateQuery.trim() === "" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "dmp-config-provider-card is-blank",
									disabled: busy !== null,
									onClick: startCreate,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dmp-config-provider-card-icon",
										children: "＋"
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dmp-config-provider-card-main",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("config.templateBlank") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: t("config.templateBlankHint") })]
									})]
								}),
								group.templates.length === 0 && !group.blank && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dmp-config-empty",
									children: t("config.providerSearchEmpty")
								})
							]
						})]
					}, group.key))
				]
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("main", {
				className: "dmp-config",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dmp-config-toolbar",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("config.title") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.intro") })] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dmp-config-toolbar-actions",
							children: [
								dirty && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dmp-config-dirty",
									children: t("config.unsaved")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: busy !== null || providerIds.length === 0,
									onClick: () => void validateAllApiKeys(),
									children: busy === "api-key-batch" ? t("config.apiKeyBatchRunning") : t("config.apiKeyBatch")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: busy !== null,
									onClick: () => void load(),
									children: t("config.reload")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: busy !== null,
									onClick: () => onSwitchMode?.("catalog"),
									children: t("config.addProvider")
								})
							]
						})]
					}),
					error !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dmp-media-error",
						role: "alert",
						children: error
					}),
					feedback !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dmp-media-feedback",
						"aria-live": "polite",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("config.done") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: feedback })]
					}),
					namespace !== null && retryNamespace !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfigTransferPanel, {
						api,
						namespace,
						pluginNamespace: retryNamespace,
						disabled: busy !== null,
						beforeImport: confirmDiscard,
						onBusy: (value) => setBusy(value ? "transfer" : null),
						onApplied: (next, nextPlugin) => {
							setNamespace(next);
							setRetryNamespace(nextPlugin);
							const selected = Object.keys(providerProfiles(next.user ?? next.value)).sort();
							const id = selected.includes(providerId) ? providerId : selected[0];
							if (id !== void 0) openProvider(id, next, nextPlugin);
						},
						t
					}),
					batchApiKeyValidation !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dmp-config-batch-results",
						"aria-label": t("config.apiKeyBatchResults"),
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dmp-config-batch-heading",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("config.apiKeyBatchResults") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: batchProblemCount === 0 ? t("config.apiKeyBatchAllValid") : t("config.apiKeyBatchProblems", { count: batchProblemCount }) })] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: busy !== null,
								onClick: () => setBatchApiKeyValidation(null),
								children: t("config.apiKeyBatchClose")
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dmp-config-batch-list",
							children: batchApiKeyValidation.map((result) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("article", {
								className: `is-${result.status}`,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: result.displayName }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
										result.provider,
										" · ",
										result.credentialRef,
										" · ",
										result.protocol,
										" · ",
										result.model
									] }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: result.message })
								] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t(apiKeyValidationLabel(result.status)) }),
									result.credentialSource !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: result.credentialSource }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: busy !== null,
										onClick: () => selectProvider(result.provider),
										children: t("config.apiKeyBatchEdit")
									})
								] })]
							}, result.provider))
						})]
					}),
					compatibilityRepair.changed && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dmp-config-compat-warning",
						role: "status",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("config.reasoningRepairTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.reasoningRepairDescription", {
							count: compatibilityRepair.repairedModels.length,
							models: compatibilityRepair.repairedModels.join(", ")
						}) })] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: busy !== null,
							onClick: () => void save(),
							children: busy === "save" ? t("config.saving") : t("config.reasoningRepairApply")
						})]
					}),
					providerIds.length === 0 && !creating && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dmp-config-welcome",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("config.emptyTitle") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.emptyHint") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dmp-media-primary",
								disabled: busy !== null,
								onClick: () => onSwitchMode?.("catalog"),
								children: t("config.addProvider")
							})
						]
					}),
					!(providerIds.length === 0 && !creating) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dmp-config-card",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dmp-config-card-heading",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("config.providerTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("config.providerDescription") })] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dmp-config-provider-actions",
									children: [!creating && providerIds.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: busy !== null,
										onClick: duplicateProvider,
										children: t("config.duplicateProvider")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dmp-danger",
										disabled: busy !== null,
										onClick: () => void deleteProvider(),
										children: busy === "delete" ? t("config.deleting") : t("config.deleteProvider")
									})] }), creating && providerIds.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: busy !== null,
										onClick: cancelCreate,
										children: t("config.cancelCreate")
									})]
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dmp-config-provider-browser",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dmp-config-provider-browser-bar",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											value: providerQuery,
											onChange: (event) => setProviderQuery(event.currentTarget.value),
											placeholder: t("config.providerSearch"),
											"aria-label": t("config.providerSearch")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.providerCount", { count: providerIds.length }) })]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dmp-config-provider-filters",
										role: "group",
										"aria-label": t("config.providerFilterLabel"),
										children: [
											[
												"all",
												t("config.providerFilterAll"),
												providerIds.length
											],
											[
												"needs-key",
												t("config.providerFilterNeedsKey"),
												configuredProviderCards.filter((card) => card.keyDot === "missing").length
											],
											[
												"free-sync",
												t("config.providerFilterFreeSync"),
												configuredProviderCards.filter((card) => card.freeSync).length
											]
										].map(([filter, label, count]) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
											type: "button",
											className: providerFilter === filter ? "is-active" : "",
											onClick: () => setProviderFilter(filter),
											children: [label, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: count })]
										}, filter))
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dmp-config-provider-groups",
										children: [
											groupedProviderCards.map((group) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
												className: "dmp-config-provider-route-group",
												children: [group.routes.length > 1 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: group.title }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: t("config.providerGroupMeta", {
													routes: group.routes.length,
													count: group.modelCount
												}) })] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: "dmp-config-provider-protocols",
													"aria-label": t("config.protocol"),
													children: group.protocols.map((protocol) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", { children: providerProtocolLabel(protocol) }, protocol))
												})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
													className: "dmp-config-provider-cards",
													children: group.routes.map((card) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
														type: "button",
														className: `dmp-config-provider-card${card.active ? " is-active" : ""}`,
														disabled: busy !== null,
														onClick: () => selectProvider(card.id),
														title: `${card.displayName} · ${card.id}`,
														children: [
															/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																className: "dmp-config-provider-card-icon",
																style: tileStyle(card.icon),
																children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ProviderIcon, {
																	id: card.icon,
																	size: 22,
																	colored: true
																})
															}),
															/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
																className: "dmp-config-provider-card-main",
																children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: group.routes.length > 1 ? card.id : card.displayName }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: group.routes.length > 1 ? t("config.providerRouteMeta", {
																	count: card.modelCount,
																	protocol: providerProtocolLabel(card.protocol || "")
																}) : t("config.providerCardMeta", {
																	count: card.modelCount,
																	protocol: providerProtocolLabel(card.protocol || "—")
																}) })]
															}),
															card.freeSync && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", {
																className: "dmp-config-provider-card-free",
																children: t("config.freeBadge")
															}),
															/* @__PURE__ */ (0, react_jsx_runtime.jsx)("i", {
																className: `dmp-key-dot is-${card.keyDot}`,
																title: t(card.keyDot === "configured" ? "config.keyDotConfigured" : card.keyDot === "missing" ? "config.keyDotMissing" : "config.keyDotNone"),
																"aria-hidden": "true"
															})
														]
													}, card.id))
												})]
											}, group.key)),
											filteredProviderCards.length === 0 && providerIds.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
												className: "dmp-config-empty",
												children: t("config.providerSearchEmpty")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
												type: "button",
												className: "dmp-config-provider-card is-add",
												disabled: busy !== null,
												onClick: () => {
													onSwitchMode?.("catalog");
													setTemplateQuery("");
												},
												title: t("config.templateHint"),
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: "dmp-config-provider-card-icon",
													children: "＋"
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
													className: "dmp-config-provider-card-main",
													children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("config.addProvider") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: t("config.templateSubtitle") })]
												})]
											})
										]
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dmp-config-provider-grid",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dmp-media-field",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.providerId") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											value: providerId,
											disabled: !creating || busy !== null,
											onChange: (event) => {
												setProviderId(event.currentTarget.value.toLocaleLowerCase());
												setProtocolResults(null);
												setModelProtocolResults(null);
												setApiKeyValidation(null);
											},
											placeholder: "my-provider"
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dmp-media-field",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.displayName") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											value: stringField(draft, "displayName"),
											disabled: readOnly,
											onChange: (event) => updateProfileString("displayName", event.currentTarget.value),
											placeholder: providerId || "My Provider"
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dmp-media-field dmp-config-span-2",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.baseUrl") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											value: stringField(draft, "baseURL"),
											disabled: readOnly,
											onChange: (event) => updateProfileString("baseURL", event.currentTarget.value),
											placeholder: "https://api.example.com/v1"
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dmp-media-field",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.protocol") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
											value: protocol,
											disabled: readOnly,
											onChange: (event) => updateProfileString("api", event.currentTarget.value),
											children: PROTOCOLS.map((value) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("option", {
												value,
												children: [
													providerProtocolLabel(value),
													" · ",
													providerProtocolEndpoint(value)
												]
											}, value))
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dmp-config-protocol-note",
										children: t("config.protocolNote")
									}),
									protocol === "anthropic-messages" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dmp-config-protocol-note",
										children: t("config.anthropicProtocolNote")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dmp-media-field",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.providerDefaultInput") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
											value: inputMode(draft, "defaultInput"),
											disabled: readOnly,
											onChange: (event) => setDraft((current) => setInputMode(current, event.currentTarget.value, "defaultInput")),
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: "inherit",
													children: t("config.inputDshDefault")
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: "text",
													children: t("config.inputText")
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: "text-image",
													children: t("config.inputTextImage")
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: "image",
													children: t("config.inputImageOnly")
												})
											]
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dmp-media-field",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.credentialRef") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											value: credentialRef,
											disabled: readOnly,
											onChange: (event) => updateProfileString("apiKeyEnv", event.currentTarget.value),
											placeholder: deriveCredentialRef(providerId || "provider")
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dmp-media-field dmp-config-key-field",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.apiKey") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: "dmp-config-key-input",
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
													type: keyVisible ? "text" : "password",
													value: keyDraft,
													disabled: readOnly || credential?.writable === false,
													onChange: (event) => {
														setKeyDraft(event.currentTarget.value);
														setProtocolResults(null);
														setModelProtocolResults(null);
														setApiKeyValidation(null);
													},
													autoComplete: "off",
													placeholder: credential?.configured ? t("config.keyConfigured") : t("config.keyNotConfigured")
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: busy !== null || keyDraft === "",
													onClick: () => setKeyVisible((value) => !value),
													children: keyVisible ? t("config.hide") : t("config.show")
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: busy !== null || !isLoopback || credential?.configured !== true,
													onClick: () => void reveal(),
													children: t("config.loadStoredKey")
												})
											]
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dmp-config-status-row",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: credential?.configured ? "is-ok" : "",
										children: credential?.configured ? t("config.credentialStatusConfigured", { source: credential.source ?? "?" }) : t("config.credentialStatusMissing")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: isLoopback ? t("config.revealLocalReady") : t("config.revealLoopbackOnly") }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dmp-config-protocol-model",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.protocolProbeModel") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
											value: protocolTestModelValue,
											disabled: busy !== null || protocolTestModel === void 0,
											onChange: (event) => chooseProtocolTestModel(event.currentTarget.value),
											children: models.filter((model) => typeof model.id === "string" && model.id.trim() !== "").map((model) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: model.id,
												children: model.id
											}, model.id))
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: busy !== null,
											onClick: () => void probe(),
											children: busy === "probe" ? t("config.probing") : t("config.probe")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: busy !== null,
											onClick: () => void readModelList(),
											children: t("config.modelListRead")
										}),
										openRouterProfile && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: busy !== null,
											onClick: () => void scanOpenRouterFreeModels(),
											children: busy === "openrouter-free" ? t("config.openRouterFreeScanning") : t("config.openRouterFreeScan")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: busy !== null || !hasApiKey,
											onClick: () => void validateApiKey(),
											children: busy === "api-key-validation" ? t("config.apiKeyValidating") : t("config.validateApiKey")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: busy !== null || protocolTestModel === void 0 || !openAIProtocolProbeSupported,
											title: openAIProtocolProbeSupported ? void 0 : t("config.protocolComparisonUnsupported"),
											onClick: () => void probeProtocols(),
											children: busy === "protocol-probe" ? t("config.protocolProbing") : t("config.protocolProbe")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: busy !== null || models.length === 0 || !hasApiKey || !openAIProtocolProbeSupported,
											title: openAIProtocolProbeSupported ? void 0 : t("config.protocolComparisonUnsupported"),
											onClick: () => void probeAllModelProtocols(),
											children: busy === "protocol-scan" ? t("config.protocolScanning") : t("config.protocolScan")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											className: "dmp-media-primary",
											type: "button",
											disabled: busy !== null || !dirty && !compatibilityRepair.changed,
											onClick: () => void save(),
											children: busy === "save" ? t("config.saving") : t("config.save")
										})
									] })
								]
							}),
							openRouterFreeCatalog !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
								className: "dmp-config-free-picker",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dmp-config-free-picker-heading",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("config.openRouterFreePickerTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.openRouterFreePickerSummary", {
											count: openRouterFreeCatalog.models.length,
											selected: openRouterFreeSelection.length,
											checkedAt: new Date(openRouterFreeCatalog.checkedAt).toLocaleString()
										}) })] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setOpenRouterFreeCatalog(null);
												setOpenRouterFreeSelection([]);
												setOpenRouterFreeQuery("");
											},
											children: t("config.openRouterFreeClose")
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dmp-config-free-picker-toolbar",
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												value: openRouterFreeQuery,
												onChange: (event) => setOpenRouterFreeQuery(event.currentTarget.value),
												placeholder: t("config.openRouterFreeSearch")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: selectVisibleOpenRouterFreeModels,
												children: t("config.openRouterFreeSelectVisible")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: selectUnconfiguredOpenRouterFreeModels,
												children: t("config.openRouterFreeSelectNew")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: openRouterFreeSelection.length === 0,
												onClick: () => setOpenRouterFreeSelection([]),
												children: t("config.openRouterFreeClear")
											})
										]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dmp-config-free-picker-list",
										children: [visibleOpenRouterFreeModels.map((model) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: openRouterFreeSelection.includes(model.id),
												onChange: () => toggleOpenRouterFreeModel(model.id)
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: "dmp-config-free-picker-model",
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("strong", { children: [model.name ?? model.id, model.reasoning === true && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("i", {
													className: "dmp-config-free-reasoning",
													title: t("config.openRouterFreeReasoning"),
													children: "R"
												})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: model.id })]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: "dmp-config-free-picker-meta",
												children: [
													configuredModelIds.has(model.id) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", { children: t("config.openRouterFreeConfigured") }),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: t("config.openRouterFreeContext", { value: model.contextWindow?.toLocaleString() ?? "?" }) }),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: t("config.openRouterFreeOutput", { value: model.maxTokens?.toLocaleString() ?? "?" }) }),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: model.input.join(" + ") })
												]
											})
										] }, model.id)), visibleOpenRouterFreeModels.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: "dmp-config-empty",
											children: t("config.openRouterFreeEmpty")
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dmp-config-free-picker-footer",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.openRouterFreeImportHint") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											className: "dmp-media-primary",
											type: "button",
											disabled: openRouterFreeSelection.length === 0,
											onClick: importOpenRouterFreeModels,
											children: t("config.openRouterFreeImportSelected", { count: openRouterFreeSelection.length })
										})]
									})
								]
							}),
							modelImport !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
								className: "dmp-config-free-picker dmp-config-import-picker",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dmp-config-free-picker-heading",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("config.modelImportTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.modelImportSummary", {
											count: modelImport.models.length,
											selected: modelImport.selection.length
										}) })] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setModelImport(null),
											children: t("config.openRouterFreeClose")
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dmp-config-free-picker-toolbar",
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												value: modelImport.query,
												onChange: (event) => setModelImport((current) => current === null ? null : {
													...current,
													query: event.currentTarget.value
												}),
												placeholder: t("config.modelImportSearch")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setModelImport((current) => current === null ? null : {
													...current,
													selection: [.../* @__PURE__ */ new Set([...current.selection, ...visibleModelImport.map((model) => String(model.id))])]
												}),
												children: t("config.openRouterFreeSelectVisible")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setModelImport((current) => current === null ? null : {
													...current,
													selection: visibleModelImport.map((model) => String(model.id)).filter((id) => !configuredModelIds.has(id))
												}),
												children: t("config.openRouterFreeSelectNew")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: modelImport.selection.length === 0,
												onClick: () => setModelImport((current) => current === null ? null : {
													...current,
													selection: []
												}),
												children: t("config.openRouterFreeClear")
											})
										]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dmp-config-free-picker-list",
										children: [visibleModelImport.map((model) => {
											const id = String(model.id);
											return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
													type: "checkbox",
													checked: modelImport.selection.includes(id),
													onChange: () => setModelImport((current) => current === null ? null : {
														...current,
														selection: current.selection.includes(id) ? current.selection.filter((item) => item !== id) : [...current.selection, id]
													})
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
													className: "dmp-config-free-picker-model",
													children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: typeof model.name === "string" && model.name !== "" ? model.name : id }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: id })]
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
													className: "dmp-config-free-picker-meta",
													children: [
														configuredModelIds.has(id) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", { children: t("config.openRouterFreeConfigured") }),
														/* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: t("config.openRouterFreeContext", { value: typeof model.contextWindow === "number" ? model.contextWindow.toLocaleString() : "?" }) }),
														/* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: t("config.openRouterFreeOutput", { value: typeof model.maxTokens === "number" ? model.maxTokens.toLocaleString() : "?" }) }),
														Array.isArray(model.input) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: model.input.join(" + ") })
													]
												})
											] }, id);
										}), visibleModelImport.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: "dmp-config-empty",
											children: t("config.openRouterFreeEmpty")
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dmp-config-free-picker-footer",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.modelImportHint") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											className: "dmp-media-primary",
											type: "button",
											disabled: modelImport.selection.length === 0,
											onClick: importSelectedModels,
											children: t("config.modelImportSelected", { count: modelImport.selection.length })
										})]
									})
								]
							}),
							protocolResults !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dmp-config-protocol-results",
								children: [protocolResults.map((result) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: result.available ? "is-ok" : "is-error",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: result.protocol }), result.available ? t("config.protocolAvailable") : t("config.protocolUnavailable", { error: result.error ?? "?" })]
								}, result.protocol)), recommendedProtocol !== void 0 && recommendedProtocol !== protocol && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: busy !== null,
									onClick: applyRecommendedProtocol,
									children: t("config.protocolApplyRecommended", { protocol: recommendedProtocol })
								})]
							}),
							modelProtocolResults !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
								className: "dmp-config-protocol-scan",
								"aria-label": t("config.protocolScanResults"),
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dmp-config-protocol-scan-heading",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("config.protocolScanResults") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.protocolScanSummary", {
											responses: modelProtocolSummary.responses,
											completionsOnly: modelProtocolSummary.completionsOnly,
											unsupported: modelProtocolSummary.unsupported
										}) })] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [protocolSplitPreview !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											className: "dmp-media-primary",
											type: "button",
											disabled: busy !== null,
											onClick: () => void splitProtocols(),
											children: busy === "protocol-split" ? t("config.protocolSplitting") : t("config.protocolSplit")
										}), modelProtocolSummary.completionsOnly === modelProtocolResults.length && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: busy !== null,
											onClick: applyWholeRouteCompletions,
											children: t("config.protocolWholeCompletions")
										})] })]
									}),
									protocolSplitPreview !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("config.protocolSplitPreview", {
										responses: protocolSplitPreview.responsesProviderId,
										completions: protocolSplitPreview.completionsProviderId,
										count: modelProtocolSummary.completionsOnly
									}) }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dmp-config-protocol-scan-list",
										children: modelProtocolResults.map((result) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("article", {
											className: `is-${result.classification}`,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: result.model }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t(protocolClassificationLabel(result.classification)) })] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("small", { children: [
												"Responses: ",
												result.responses.available ? t("config.protocolAvailable") : result.responses.error ?? "?",
												" · Completions: ",
												result.completions.available ? t("config.protocolAvailable") : result.completions.error ?? "?"
											] })]
										}, result.model))
									})
								]
							}),
							apiKeyValidation !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: `dmp-config-key-validation is-${apiKeyValidation.status}`,
								role: "status",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: apiKeyValidation.credentialTarget === "runtime" ? t("config.apiKeyValidationRuntimeTarget", { source: apiKeyValidation.credentialSource ?? "?" }) : t("config.apiKeyValidationDraftTarget") }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t(apiKeyValidationLabel(apiKeyValidation.status)) }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: apiKeyValidation.message }),
									apiKeyValidation.runtimeConfigured === false && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.apiKeyValidationDraftOnly") }),
									apiKeyValidation.runtimeMatchesDraft === false && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.apiKeyValidationMismatch") }),
									apiKeyValidation.draft !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("strong", { children: [
										t("config.apiKeyValidationDraftResult"),
										": ",
										t(apiKeyValidationLabel(apiKeyValidation.draft.status))
									] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: apiKeyValidation.draft.message })] }),
									apiKeyValidation.status === "valid" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.apiKeyValidationScope") })
								]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("section", {
						className: "dmp-config-card dmp-config-retry-card",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
							className: "dmp-config-fold",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("summary", { children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dmp-config-fold-title",
										children: t("config.retryTitle")
									}),
									retryDraft.enabled && retryDraft.maxRetries === 50 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dmp-config-retry-preset",
										children: t("config.retryPreset50")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dmp-config-fold-state",
										children: retryDraft.enabled ? t("config.retryFoldOn", { retries: retryDraft.maxRetries }) : t("config.retryFoldOff")
									})
								] }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dmp-config-fold-hint",
									children: t("config.retryDescription")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dmp-config-provider-grid",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
											className: "dmp-media-field",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.retryProviderMode") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
												value: retryDraft.enabled ? "custom" : "inherit",
												disabled: readOnly,
												onChange: (event) => setRetryDraft((current) => ({
													...current,
													enabled: event.currentTarget.value === "custom",
													maxRetries: event.currentTarget.value === "custom" && current.maxRetries === 0 ? 3 : current.maxRetries
												})),
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: "inherit",
													children: t("config.retryProviderInherit")
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: "custom",
													children: t("config.retryProviderCustom")
												})]
											})]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
											className: "dmp-media-field",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.retryProviderCount") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												type: "number",
												min: "0",
												max: MAX_REQUEST_RETRIES,
												step: "1",
												value: retryDraft.maxRetries,
												disabled: readOnly || !retryDraft.enabled,
												onChange: (event) => updateProviderRetryCount(event.currentTarget.value)
											})]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "dmp-config-retry-note dmp-config-span-2",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("config.retrySafetyTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.retrySafetyDescription", {
												retries: retryDraft.maxRetries,
												attempts: retryDraft.maxRetries + 1
											}) })]
										})
									]
								})
							]
						})
					}),
					openRouterProfile && !creating && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("section", {
						className: "dmp-config-card dmp-config-freesync-card",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
							className: "dmp-config-fold",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("summary", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dmp-config-fold-title",
									children: t("config.freeSyncTitle")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dmp-config-fold-state",
									children: freeSyncDraft?.enabled === true ? t("config.freeSyncOnShort") : t("config.freeSyncOffShort")
								})] }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dmp-config-fold-hint",
									children: t("config.freeSyncDescription")
								}),
								freeSyncInfo?.lastSyncAt !== void 0 && typeof freeSyncInfo.lastSyncAt === "string" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dmp-config-freesync-state",
									children: typeof freeSyncInfo.total === "number" ? t("config.freeSyncStateOk", {
										time: new Date(String(freeSyncInfo.lastSyncAt)).toLocaleString(),
										total: freeSyncInfo.total,
										added: typeof freeSyncInfo.added === "number" ? freeSyncInfo.added : 0,
										removed: typeof freeSyncInfo.removed === "number" ? freeSyncInfo.removed : 0
									}) : t("config.freeSyncStateAt", { time: new Date(String(freeSyncInfo.lastSyncAt)).toLocaleString() })
								}),
								typeof freeSyncInfo?.error === "string" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dmp-media-error",
									role: "alert",
									children: freeSyncInfo.error
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dmp-config-provider-grid",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
											className: "dmp-media-field",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.freeSyncToggle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
												value: freeSyncDraft?.enabled ? "on" : "off",
												disabled: readOnly,
												onChange: (event) => toggleFreeSync(event.currentTarget.value === "on"),
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: "off",
													children: t("config.freeSyncOff")
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: "on",
													children: t("config.freeSyncOn")
												})]
											})]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
											className: "dmp-media-field",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.freeSyncInterval") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												type: "number",
												min: "0",
												max: "168",
												step: "1",
												value: freeSyncDraft?.intervalHours ?? 6,
												disabled: readOnly || freeSyncDraft?.enabled !== true,
												onChange: (event) => updateFreeSyncInterval(Number(event.currentTarget.value))
											})]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "dmp-config-retry-note dmp-config-span-2",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("config.freeSyncBehaviorTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.freeSyncBehaviorDescription") })]
										})
									]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dmp-config-status-row",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: freeSyncDraft?.enabled ? "is-ok" : "",
										children: freeSyncDraft?.enabled === true ? t(freeSyncDraft.intervalHours === 0 ? "config.freeSyncStartupOnly" : "config.freeSyncActive") : t("config.freeSyncIdle")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: busy !== null,
										onClick: () => void runFreeSyncNow(),
										children: busy === "free-sync" ? t("config.freeSyncRunning") : t("config.freeSyncRun")
									}) })]
								})
							]
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dmp-config-card dmp-config-model-card",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dmp-config-card-heading",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("config.modelsTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("config.modelsDescription") })] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dmp-config-heading-actions",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: presetStatusText }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											className: "dmp-config-model-search",
											value: modelQuery,
											onChange: (event) => setModelQuery(event.currentTarget.value),
											placeholder: t("config.searchModels"),
											"aria-label": t("config.searchModels")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: busy !== null,
											onClick: () => void refreshPresets(),
											children: t("config.refreshPresets")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: busy !== null || models.length === 0,
											onClick: autoApplyPresets,
											children: t("config.autoPreset")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: busy !== null || models.length === 0,
											onClick: enableReasoningForProvider,
											children: t("config.reasoningProviderEnable")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: busy !== null,
											onClick: addModel,
											children: t("config.addModel")
										})
									]
								})]
							}),
							catalogBacked && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dmp-config-catalog-note",
								children: t("config.catalogModelsManaged")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("datalist", {
								id: "dmp-preset-options",
								children: registry.presets.map((preset) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
									value: preset.name,
									children: preset.name
								}, preset.id))
							}),
							models.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dmp-config-empty",
								children: t("config.noModels")
							}),
							models.length > 0 && visibleModels.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dmp-config-empty",
								children: t("config.noMatchingModels")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dmp-config-models",
								children: renderedModels.map(({ model, index }) => {
									const automatic = sourcePreset(model, registry.presets);
									const selectedPresetId = manualPresets[index] ?? automatic?.id ?? "";
									const selectedPreset = registry.presets.find((preset) => preset.id === selectedPresetId);
									const modelInputMode = inputMode(model);
									const modelId = typeof model.id === "string" ? model.id.trim() : "";
									const retryMode = modelRetryMode(retryDraft, modelId);
									const reasoningEfforts = reasoningEffortsValue(model);
									const reasoningMode = reasoningEfforts === void 0 ? "inherit" : reasoningEfforts === false ? "disabled" : "custom";
									return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("article", {
										className: "dmp-config-model",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "dmp-config-model-top",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: "dmp-config-model-title",
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: typeof model.name === "string" && model.name !== "" ? model.name : typeof model.id === "string" && model.id !== "" ? model.id : `${t("config.model")} ${index + 1}` }),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: modelId }),
													/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
														className: "dmp-config-model-badges",
														children: [
															typeof model.contextWindow === "number" && Number.isFinite(model.contextWindow) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", {
																title: t("config.contextWindow"),
																children: formatTokenCount(model.contextWindow)
															}),
															typeof model.maxTokens === "number" && Number.isFinite(model.maxTokens) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("em", {
																title: t("config.maxTokens"),
																children: ["↩", formatTokenCount(model.maxTokens)]
															}),
															modelInputMode === "text-image" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", {
																title: t("config.inputTextImage"),
																children: "👁"
															}),
															openRouterProfile && modelId.toLocaleLowerCase().endsWith(":free") && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", {
																className: "is-free",
																children: t("config.freeModelBadge")
															}),
															selectedPreset !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", {
																className: "is-preset",
																title: selectedPreset.name,
																children: "◈"
															})
														]
													})
												]
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: busy !== null,
												onClick: () => duplicateModel(index),
												children: t("config.duplicateModel")
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: "dmp-danger",
												disabled: busy !== null,
												onClick: () => removeModel(index),
												children: t("config.remove")
											})] })]
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
											className: "dmp-config-model-body",
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("summary", { children: t("config.editModel") }),
												/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
													className: "dmp-config-model-grid",
													children: [
														/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
															className: "dmp-media-field dmp-config-span-2",
															children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.modelId") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
																value: typeof model.id === "string" ? model.id : "",
																disabled: readOnly,
																onChange: (event) => updateModel(index, setOptionalString(model, "id", event.currentTarget.value))
															})]
														}),
														/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
															className: "dmp-media-field dmp-config-span-2",
															children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.modelName") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
																value: typeof model.name === "string" ? model.name : "",
																disabled: readOnly,
																onChange: (event) => updateModel(index, setOptionalString(model, "name", event.currentTarget.value)),
																placeholder: t("config.optional")
															})]
														}),
														/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
															className: "dmp-media-field",
															children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.contextWindow") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
																inputMode: "numeric",
																value: positiveIntegerText(model.contextWindow),
																disabled: readOnly,
																onChange: (event) => {
																	try {
																		updateModel(index, setOptionalPositiveInteger(model, "contextWindow", event.currentTarget.value));
																		setError(null);
																	} catch (cause) {
																		setError(messageOf$1(cause));
																	}
																},
																placeholder: "262144"
															})]
														}),
														/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
															className: "dmp-media-field",
															children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.maxTokens") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
																inputMode: "numeric",
																value: positiveIntegerText(model.maxTokens),
																disabled: readOnly,
																onChange: (event) => {
																	try {
																		updateModel(index, setOptionalPositiveInteger(model, "maxTokens", event.currentTarget.value));
																		setError(null);
																	} catch (cause) {
																		setError(messageOf$1(cause));
																	}
																},
																placeholder: "32768"
															})]
														}),
														/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
															className: "dmp-media-field",
															children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.inputTypes") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
																value: modelInputMode,
																disabled: readOnly,
																onChange: (event) => updateModel(index, setInputMode(model, event.currentTarget.value)),
																children: [
																	/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																		value: "inherit",
																		children: t("config.inputInherit")
																	}),
																	/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																		value: "text",
																		children: t("config.inputText")
																	}),
																	/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																		value: "text-image",
																		children: t("config.inputTextImage")
																	}),
																	/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																		value: "image",
																		children: t("config.inputImageOnly")
																	})
																]
															})]
														}),
														/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
															className: "dmp-config-model-retry",
															children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
																className: "dmp-media-field",
																children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.retryModelMode") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
																	value: retryMode,
																	disabled: readOnly || modelId === "",
																	onChange: (event) => updateModelRetryMode(modelId, event.currentTarget.value),
																	children: [
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																			value: "inherit",
																			children: t("config.retryModelInherit")
																		}),
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																			value: "disabled",
																			children: t("config.retryModelDisabled")
																		}),
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																			value: "custom",
																			children: t("config.retryModelCustom")
																		})
																	]
																})]
															}), retryMode === "custom" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
																type: "number",
																min: "1",
																max: MAX_REQUEST_RETRIES,
																step: "1",
																value: retryDraft.models[modelId],
																disabled: readOnly || modelId === "",
																onChange: (event) => updateModelRetryCount(modelId, event.currentTarget.value),
																"aria-label": t("config.retryModelCount")
															})]
														}),
														/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
															className: "dmp-config-preset",
															children: [
																/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
																	className: "dmp-media-field",
																	children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.preset") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
																		list: "dmp-preset-options",
																		value: selectedPreset !== void 0 ? selectedPreset.name : selectedPresetId,
																		disabled: readOnly,
																		onChange: (event) => {
																			const preset = resolvePresetInput(event.currentTarget.value, registry.presets);
																			setManualPresets((current) => ({
																				...current,
																				[index]: preset?.id ?? ""
																			}));
																		},
																		placeholder: t("config.noPreset")
																	})]
																}),
																/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
																	type: "button",
																	disabled: readOnly || selectedPreset === void 0,
																	onClick: () => applyPreset(index, selectedPresetId),
																	children: t("config.applyPreset")
																}),
																selectedPreset !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
																	href: selectedPreset.sourceUrl,
																	target: "_blank",
																	rel: "noreferrer",
																	children: selectedPreset.sourceLabel
																}),
																selectedPreset !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: [
																	selectedPreset.input?.join(" + "),
																	selectedPreset.contextWindow === void 0 ? void 0 : t("config.presetContext", { value: selectedPreset.contextWindow.toLocaleString() }),
																	selectedPreset.maxTokens === void 0 ? void 0 : t("config.presetMaxTokens", { value: selectedPreset.maxTokens.toLocaleString() }),
																	selectedPreset.reasoningEfforts === void 0 ? void 0 : t("config.presetReasoningLevels", { count: Object.keys(selectedPreset.reasoningEfforts).length })
																].filter(Boolean).join(" · ") })
															]
														})
													]
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
													className: "dmp-config-reasoning",
													open: reasoningMode === "custom",
													children: [
														/* @__PURE__ */ (0, react_jsx_runtime.jsx)("summary", { children: t("config.reasoningTitle") }),
														/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
															className: "dmp-config-reasoning-toolbar",
															children: [
																/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
																	className: "dmp-media-field",
																	children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.reasoningMode") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
																		value: reasoningMode,
																		disabled: readOnly,
																		onChange: (event) => {
																			const mode = event.currentTarget.value;
																			if (mode === "inherit" || mode === "disabled") updateModel(index, setReasoningMode(model, mode));
																			else enableReasoningForModel(index);
																		},
																		children: [
																			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																				value: "inherit",
																				children: t("config.reasoningInherit")
																			}),
																			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																				value: "disabled",
																				children: t("config.reasoningDisabled")
																			}),
																			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																				value: "custom",
																				children: t("config.reasoningAll")
																			})
																		]
																	})]
																}),
																/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
																	type: "button",
																	disabled: readOnly,
																	onClick: () => enableReasoningForModel(index),
																	children: t("config.reasoningEnableAll")
																}),
																/* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: t("config.reasoningDescription") })
															]
														}),
														reasoningEfforts !== void 0 && reasoningEfforts !== false && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
															className: "dmp-config-reasoning-grid",
															children: REASONING_LEVELS.map((level) => {
																const enabled = Object.hasOwn(reasoningEfforts, level);
																const wireValue = reasoningEfforts[level];
																return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
																	/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
																		type: "checkbox",
																		checked: enabled,
																		disabled: readOnly,
																		onChange: (event) => updateModel(index, setReasoningEffort(model, level, event.currentTarget.checked))
																	}),
																	" ",
																	level
																] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
																	value: wireValue ?? "",
																	disabled: readOnly || !enabled,
																	onChange: (event) => updateModel(index, setReasoningEffort(model, level, true, event.currentTarget.value)),
																	placeholder: level === "off" ? t("config.reasoningOffWire") : level,
																	"aria-label": t("config.reasoningWireValue", { level })
																})] }, level);
															})
														})
													]
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("details", {
													className: "dmp-config-compat",
													children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("summary", { children: t("config.compatibility") }), protocol === "openai-completions" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
														className: "dmp-config-compat-grid",
														children: [
															/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
																className: "dmp-media-field",
																children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "supportsDeveloperRole" }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
																	value: booleanChoice(compatValue(model, "supportsDeveloperRole")),
																	disabled: readOnly,
																	onChange: (event) => updateModel(index, setCompatField(model, "supportsDeveloperRole", event.currentTarget.value === "" ? void 0 : event.currentTarget.value === "true")),
																	children: [
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																			value: "",
																			children: t("config.inherit")
																		}),
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																			value: "true",
																			children: "true"
																		}),
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																			value: "false",
																			children: "false"
																		})
																	]
																})]
															}),
															/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
																className: "dmp-media-field",
																children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "supportsReasoningEffort" }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
																	value: booleanChoice(compatValue(model, "supportsReasoningEffort")),
																	disabled: readOnly,
																	onChange: (event) => updateModel(index, setCompatField(model, "supportsReasoningEffort", event.currentTarget.value === "" ? void 0 : event.currentTarget.value === "true")),
																	children: [
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																			value: "",
																			children: t("config.inherit")
																		}),
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																			value: "true",
																			children: "true"
																		}),
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																			value: "false",
																			children: "false"
																		})
																	]
																})]
															}),
															/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
																className: "dmp-media-field",
																children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "maxTokensField" }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
																	value: typeof compatValue(model, "maxTokensField") === "string" ? String(compatValue(model, "maxTokensField")) : "",
																	disabled: readOnly,
																	onChange: (event) => updateModel(index, setCompatField(model, "maxTokensField", event.currentTarget.value || void 0)),
																	children: [
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																			value: "",
																			children: t("config.inherit")
																		}),
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																			value: "max_tokens",
																			children: "max_tokens"
																		}),
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																			value: "max_completion_tokens",
																			children: "max_completion_tokens"
																		})
																	]
																})]
															}),
															/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
																className: "dmp-media-field",
																children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "thinkingFormat" }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
																	value: typeof compatValue(model, "thinkingFormat") === "string" ? String(compatValue(model, "thinkingFormat")) : "",
																	disabled: readOnly,
																	onChange: (event) => updateModel(index, setCompatField(model, "thinkingFormat", event.currentTarget.value || void 0)),
																	children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																		value: "",
																		children: t("config.inherit")
																	}), THINKING_FORMATS.map((value) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																		value,
																		children: value
																	}, value))]
																})]
															}),
															/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
																className: "dmp-media-field",
																children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "requiresReasoningContentOnAssistantMessages" }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
																	value: booleanChoice(compatValue(model, "requiresReasoningContentOnAssistantMessages")),
																	disabled: readOnly,
																	onChange: (event) => updateModel(index, setCompatField(model, "requiresReasoningContentOnAssistantMessages", event.currentTarget.value === "" ? void 0 : event.currentTarget.value === "true")),
																	children: [
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																			value: "",
																			children: t("config.inherit")
																		}),
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																			value: "true",
																			children: "true"
																		}),
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																			value: "false",
																			children: "false"
																		})
																	]
																})]
															})
														]
													}) : protocol === "openai-responses" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
														className: "dmp-config-compat-grid",
														children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
															className: "dmp-media-field",
															children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "supportsDeveloperRole" }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
																value: booleanChoice(compatValue(model, "supportsDeveloperRole")),
																disabled: readOnly,
																onChange: (event) => updateModel(index, setCompatField(model, "supportsDeveloperRole", event.currentTarget.value === "" ? void 0 : event.currentTarget.value === "true")),
																children: [
																	/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																		value: "",
																		children: t("config.inherit")
																	}),
																	/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																		value: "true",
																		children: "true"
																	}),
																	/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
																		value: "false",
																		children: "false"
																	})
																]
															})]
														})
													}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("config.compatNone") })]
												})
											]
										})]
									}, `${String(model.id)}-${index}`);
								})
							}),
							hiddenModels > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dmp-config-show-all",
								disabled: busy !== null,
								onClick: () => setShowAllModels(true),
								children: t("config.showAllModels", { count: hiddenModels + renderedModels.length })
							})
						]
					}),
					dirty && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dmp-config-savebar",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("config.unsaved") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: busy !== null,
							onClick: () => void load(true),
							children: t("config.discardChanges")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							className: "dmp-media-primary",
							type: "button",
							disabled: busy !== null || !dirty && !compatibilityRepair.changed,
							onClick: () => void save(),
							children: busy === "save" ? t("config.saving") : t("config.save")
						})] })]
					})
				]
			});
		}
		function record(value) {
			return typeof value === "object" && value !== null && !Array.isArray(value);
		}
		/**
		* Read valid, distinct shortcuts from browser storage without trusting its JSON.
		* @param value Decoded storage value.
		* @returns At most twelve detached shortcuts, preserving their order.
		*/
		function parseQuickProfiles(value) {
			if (!Array.isArray(value)) return [];
			const result = [];
			const ids = /* @__PURE__ */ new Set();
			const names = /* @__PURE__ */ new Set();
			for (const item of value) {
				if (!record(item) || typeof item.id !== "string" || item.id.length === 0 || item.id.length > 100 || ids.has(item.id) || typeof item.name !== "string" || item.name.trim().length === 0 || item.name.trim().length > 40 || names.has(item.name.trim().toLocaleLowerCase()) || !record(item.selection)) continue;
				const { provider, model, reasoningEffort } = item.selection;
				if (typeof provider !== "string" || !provider.trim() || provider.length > 512 || typeof model !== "string" || !model.trim() || model.length > 512 || reasoningEffort !== void 0 && (typeof reasoningEffort !== "string" || !reasoningEffort.trim() || reasoningEffort.length > 100)) continue;
				result.push({
					id: item.id,
					name: item.name.trim(),
					selection: {
						provider,
						model,
						...reasoningEffort === void 0 ? {} : { reasoningEffort }
					}
				});
				ids.add(item.id);
				names.add(item.name.trim().toLocaleLowerCase());
				if (result.length === 12) break;
			}
			return result;
		}
		/**
		* Create or replace a named shortcut without changing the caller's list.
		* A new shortcut with an existing name updates that name's selection in place.
		* @param profiles Current ordered shortcuts.
		* @param profile Shortcut to save or rename.
		* @returns Detached list with the saved shortcut.
		*/
		function saveQuickProfile(profiles, profile) {
			const name = profile.name.trim();
			if (!name || name.length > 40) throw new Error("quick.nameInvalid");
			const sameId = profiles.findIndex((item) => item.id === profile.id);
			const sameName = profiles.findIndex((item) => item.name.toLocaleLowerCase() === name.toLocaleLowerCase());
			if (sameId >= 0 && sameName >= 0 && sameId !== sameName) throw new Error("quick.nameTaken");
			const index = sameId >= 0 ? sameId : sameName;
			if (index < 0 && profiles.length >= 12) throw new Error("quick.limit");
			const next = profiles.map((item) => structuredClone(item));
			const saved = {
				...structuredClone(profile),
				id: index >= 0 ? profiles[index].id : profile.id,
				name
			};
			if (index >= 0) next[index] = saved;
			else next.push(saved);
			return next;
		}
		/**
		* Move a shortcut by one position, retaining order at the list edges.
		* @param profiles Current shortcuts.
		* @param id Shortcut to move.
		* @param direction Previous or next position.
		* @returns Reordered list.
		*/
		function moveQuickProfile(profiles, id, direction) {
			const next = [...profiles];
			const index = next.findIndex((item) => item.id === id);
			const destination = index + direction;
			if (index < 0 || destination < 0 || destination >= next.length) return next;
			const item = next[index];
			next[index] = next[destination];
			next[destination] = item;
			return next;
		}
		/**
		* Compare exact selections, including the distinction between default and explicit effort.
		* @param left First selection.
		* @param right Second selection.
		* @returns Whether provider, model and effort are equal.
		*/
		function sameSelection(left, right) {
			return left !== null && right !== null && left.provider === right.provider && left.model === right.model && left.reasoningEffort === right.reasoningEffort;
		}
		//#endregion
		//#region src/client/QuickProfilesPanel.tsx
		/** Named model selections, with explicit update, reorder and undo controls. */
		/**
		* Manage local named selections without writing provider configuration.
		* @param props Current selection, available directory and shortcut actions.
		* @returns Labeled save form and ordered shortcut cards.
		*/
		function QuickProfilesPanel({ profiles, current, choices, busy, onChange, onActivate, onReload, t }) {
			const [name, setName] = (0, react.useState)("");
			const [editingId, setEditingId] = (0, react.useState)(null);
			const [deleted, setDeleted] = (0, react.useState)(null);
			const [error, setError] = (0, react.useState)(null);
			const [feedback, setFeedback] = (0, react.useState)(null);
			const errorId = (0, react.useId)();
			const nameInput = (0, react.useRef)(null);
			const editing = profiles.find((profile) => profile.id === editingId);
			const selection = editing?.selection ?? current;
			const selectedChoice = choices.find((choice) => choice.provider.id === selection?.provider && choice.model.id === selection?.model);
			const change = (next) => {
				try {
					onChange(next);
					setError(null);
					return true;
				} catch (cause) {
					setError(cause instanceof Error ? cause.message : "quick.storageFailed");
					return false;
				}
			};
			const save = () => {
				if (selection === null || busy) return;
				try {
					const profile = {
						id: editing?.id ?? crypto.randomUUID(),
						name,
						selection
					};
					if (!change(saveQuickProfile(profiles, profile))) return;
					setFeedback(t("quick.saved", { name: name.trim() }));
					setName("");
					setEditingId(null);
				} catch (cause) {
					setError(cause instanceof Error ? cause.message : "quick.storageFailed");
				}
			};
			const undo = () => {
				if (deleted === null) return;
				try {
					if (profiles.some((profile) => profile.id === deleted.profile.id || profile.name.toLocaleLowerCase() === deleted.profile.name.toLocaleLowerCase())) throw new Error("quick.nameTaken");
					const restored = saveQuickProfile(profiles, deleted.profile);
					const index = restored.findIndex((profile) => profile.id === deleted.profile.id);
					const profile = restored.splice(index, 1)[0];
					restored.splice(Math.min(deleted.index, restored.length), 0, profile);
					if (change(restored)) {
						setDeleted(null);
						setFeedback(t("quick.restored"));
					}
				} catch (cause) {
					setError(cause instanceof Error ? cause.message : "quick.storageFailed");
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("main", {
				className: "dmp-quick-panel",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("quick.title") }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("quick.description") }),
					error !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						id: errorId,
						role: "alert",
						children: t(error)
					}),
					feedback !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						role: "status",
						children: feedback
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
						onSubmit: (event) => {
							event.preventDefault();
							save();
						},
						className: "dmp-quick-form",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [t("quick.name"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								ref: nameInput,
								autoFocus: true,
								required: true,
								value: name,
								maxLength: 40,
								placeholder: t("quick.namePlaceholder"),
								disabled: busy,
								onChange: (event) => setName(event.currentTarget.value),
								"aria-invalid": error === "quick.nameInvalid" || error === "quick.nameTaken",
								"aria-describedby": error === null ? void 0 : errorId
							})] }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dmp-quick-selection",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: selectedChoice?.model.name ?? selection?.model ?? t("quick.noCurrent") }), selection !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
									selectedChoice?.provider.name ?? selection.provider,
									" · ",
									selection.reasoningEffort ?? t("palette.providerDefault")
								] })]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dmp-quick-actions",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "submit",
										disabled: busy || selection === null || name.trim() === "",
										children: t(editing === void 0 ? "quick.saveCurrent" : "quick.saveName")
									}),
									editingId !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: busy,
										onClick: () => {
											setEditingId(null);
											setName("");
											setError(null);
										},
										children: t("quick.cancelEdit")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: busy,
										onClick: onReload,
										children: t("quick.refresh")
									})
								]
							})
						]
					}),
					deleted !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dmp-quick-undo",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("quick.deleted", { name: deleted.profile.name }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: busy,
							onClick: undo,
							children: t("quick.undo")
						})]
					}),
					profiles.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dmp-empty",
						children: t("quick.empty")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ol", {
						className: "dmp-quick-list",
						children: profiles.map((profile, index) => {
							const choice = choices.find((item) => item.provider.id === profile.selection.provider && item.model.id === profile.selection.model);
							const active = sameSelection(current, profile.selection);
							return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
								className: active ? "is-current" : "",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dmp-quick-card-head",
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
												type: "button",
												className: "dmp-quick-activate",
												disabled: busy || choice === void 0,
												onClick: () => onActivate(profile.selection),
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: profile.name }),
													active && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", { children: t("palette.current") }),
													index < 3 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("kbd", { children: ["Alt Shift ", index + 1] })
												]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: busy || index === 0,
												"aria-label": t("quick.moveUp", { name: profile.name }),
												onClick: () => change(moveQuickProfile(profiles, profile.id, -1)),
												children: "↑"
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: busy || index === profiles.length - 1,
												"aria-label": t("quick.moveDown", { name: profile.name }),
												onClick: () => change(moveQuickProfile(profiles, profile.id, 1)),
												children: "↓"
											})
										]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dmp-quick-selection",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: choice?.model.name ?? profile.selection.model }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
											choice?.provider.name ?? profile.selection.provider,
											" · ",
											profile.selection.reasoningEffort ?? t("palette.providerDefault")
										] })]
									}),
									choice === void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "dmp-quick-unavailable",
										children: t("quick.unavailable")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dmp-quick-actions",
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: busy,
												onClick: () => {
													setEditingId(profile.id);
													setName(profile.name);
													setError(null);
													nameInput.current?.focus();
													nameInput.current?.scrollIntoView({ block: "nearest" });
												},
												children: t("quick.rename")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: busy || current === null,
												onClick: () => {
													if (current !== null && change(saveQuickProfile(profiles, {
														...profile,
														selection: current
													}))) setFeedback(t("quick.updated", { name: profile.name }));
												},
												children: t("quick.updateCurrent")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: busy,
												onClick: () => {
													if (change(profiles.filter((item) => item.id !== profile.id))) {
														setDeleted({
															profile,
															index
														});
														setFeedback(null);
														if (editingId === profile.id) {
															setEditingId(null);
															setName("");
														}
													}
												},
												children: t("quick.remove")
											})
										]
									})
								]
							}, profile.id);
						})
					})
				]
			});
		}
		//#endregion
		//#region src/client/quick-profiles-store.ts
		/** Synchronize named shortcuts between composer seats and browser tabs. */
		const STORAGE_KEY = "dsh-model-palette:quick-profiles:v1";
		const UPDATED_EVENT = "dsh-model-palette:quick-profiles-updated";
		function read() {
			try {
				return parseQuickProfiles(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]"));
			} catch {
				return [];
			}
		}
		/**
		* Subscribe to named selections stored on this browser origin.
		* @returns Shortcuts and a write function that throws when browser storage refuses the write.
		*/
		function useQuickProfiles() {
			const [profiles, setProfiles] = (0, react.useState)(read);
			(0, react.useEffect)(() => {
				const reload = () => setProfiles(read());
				const onStorage = (event) => {
					if (event.key === STORAGE_KEY || event.key === null) reload();
				};
				window.addEventListener(UPDATED_EVENT, reload);
				window.addEventListener("storage", onStorage);
				return () => {
					window.removeEventListener(UPDATED_EVENT, reload);
					window.removeEventListener("storage", onStorage);
				};
			}, []);
			return [profiles, (0, react.useCallback)((next) => {
				try {
					localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
				} catch {
					throw new Error("quick.storageFailed");
				}
				setProfiles(next);
				window.dispatchEvent(new Event(UPDATED_EVENT));
			}, [])];
		}
		//#endregion
		//#region src/media-protocol.ts
		const MANUAL_PAID_ACKNOWLEDGEMENT = "accept-possible-openrouter-charge";
		//#endregion
		//#region src/client/media-api.ts
		const API_BASE = "/model-palette/api/media";
		function mediaModelNeedsConfirmation(model, allowPaid) {
			return !model.free && !allowPaid;
		}
		function pickDefaultMediaModel(models, allowPaid) {
			const available = models.filter((model) => !mediaModelNeedsConfirmation(model, allowPaid));
			return available.find((model) => model.free && model.preferred)?.id ?? available.find((model) => model.free)?.id ?? available.find((model) => model.preferred)?.id ?? available[0]?.id ?? "";
		}
		async function listMediaModels() {
			return mediaApiRequest("/models", {
				kind: "all",
				preferred_only: false,
				free_only: false
			});
		}
		async function generateImage(input) {
			return mediaApiRequest("/images/generate", {
				model: input.model,
				prompt: input.prompt,
				...input.outputName === void 0 ? {} : { output_name: input.outputName },
				...input.acknowledgePossibleCharge === true ? { manual_paid_acknowledgement: MANUAL_PAID_ACKNOWLEDGEMENT } : {}
			});
		}
		async function generateVideo(input) {
			return mediaApiRequest("/videos/generate", {
				model: input.model,
				prompt: input.prompt,
				...input.duration === void 0 ? {} : { duration: input.duration },
				...input.acknowledgePossibleCharge === true ? { manual_paid_acknowledgement: MANUAL_PAID_ACKNOWLEDGEMENT } : {}
			});
		}
		async function getVideoStatus(jobId) {
			return mediaApiRequest("/videos/status", { job_id: jobId });
		}
		async function downloadVideo(jobId, outputName) {
			return mediaApiRequest("/videos/download", {
				job_id: jobId,
				...outputName === void 0 ? {} : { output_name: outputName }
			});
		}
		/** List keyless Pollinations image models (no credential involved). */
		async function listPollinationsModels() {
			return (await mediaApiRequest("/pollinations/models", {})).models;
		}
		/** Generate an image through keyless Pollinations and save it locally. */
		async function generatePollinationsImage(input) {
			return mediaApiRequest("/pollinations/images/generate", {
				prompt: input.prompt,
				...input.model === void 0 || input.model === "" ? {} : { model: input.model },
				...input.width === void 0 ? {} : { width: input.width },
				...input.height === void 0 ? {} : { height: input.height },
				...input.seed === void 0 ? {} : { seed: input.seed },
				...input.outputName === void 0 || input.outputName.trim() === "" ? {} : { output_name: input.outputName.trim() }
			});
		}
		/** List the free Agnes flash media models (local key required). */
		async function listAgnesMediaModels() {
			return mediaApiRequest("/agnes/models", {});
		}
		/** Generate a free Agnes flash image and save it locally. */
		async function generateAgnesImage(input) {
			return mediaApiRequest("/agnes/images/generate", {
				prompt: input.prompt,
				...input.model === void 0 || input.model === "" ? {} : { model: input.model },
				...input.size === void 0 || input.size === "" ? {} : { size: input.size },
				...input.ratio === void 0 || input.ratio === "" ? {} : { ratio: input.ratio },
				...input.outputName === void 0 || input.outputName.trim() === "" ? {} : { output_name: input.outputName.trim() }
			});
		}
		/** Submit a free Agnes flash 720P video task (async). */
		async function generateAgnesVideo(input) {
			return mediaApiRequest("/agnes/videos/generate", {
				prompt: input.prompt,
				...input.seconds === void 0 ? {} : { seconds: input.seconds },
				...input.aspect_ratio === void 0 || input.aspect_ratio === "" ? {} : { aspect_ratio: input.aspect_ratio }
			});
		}
		/** Poll an Agnes video task. */
		async function getAgnesVideoStatus(videoId) {
			return mediaApiRequest("/agnes/videos/status", { video_id: videoId });
		}
		/** Download a completed Agnes video. */
		async function downloadAgnesVideo(videoId, outputName) {
			return mediaApiRequest("/agnes/videos/download", {
				video_id: videoId,
				...outputName === void 0 || outputName.trim() === "" ? {} : { output_name: outputName.trim() }
			});
		}
		async function mediaApiRequest(path, body) {
			const response = await fetch(`${API_BASE}${path}`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(body)
			});
			let payload;
			try {
				payload = await response.json();
			} catch {
				throw new Error(`Media API returned HTTP ${response.status}`);
			}
			if (!response.ok || !payload.ok) throw new Error(payload.ok ? `Media API returned HTTP ${response.status}` : payload.error?.message ?? `Media API returned HTTP ${response.status}`);
			return payload.value;
		}
		//#endregion
		//#region src/client/MediaPanel.tsx
		function errorMessage(error) {
			return error instanceof Error ? error.message : String(error);
		}
		function selectedModel(current, models, allowPaid) {
			return models.some((model) => model.id === current) ? current : pickDefaultMediaModel(models, allowPaid);
		}
		function modelLabel(model, allowPaid, t) {
			const name = model.name?.trim();
			const identity = name === void 0 || name === "" || name === model.id ? model.id : `${name} · ${model.id}`;
			const price = model.free ? t("media.free") : allowPaid ? t("media.paidAllowed") : t("media.unverifiedFree");
			return `${model.preferred ? "★ " : ""}${identity} · ${price}`;
		}
		function MediaPanel({ t }) {
			const [catalog, setCatalog] = (0, react.useState)(null);
			const [imagePrompt, setImagePrompt] = (0, react.useState)("");
			const [imageModel, setImageModel] = (0, react.useState)("");
			const [imageOutputName, setImageOutputName] = (0, react.useState)("");
			const [imageChargeConfirmed, setImageChargeConfirmed] = (0, react.useState)(false);
			const [imageProvider, setImageProvider] = (0, react.useState)("openrouter");
			const [videoProvider, setVideoProvider] = (0, react.useState)("openrouter");
			const [agnesModels, setAgnesModels] = (0, react.useState)(null);
			const [agnesImageModel, setAgnesImageModel] = (0, react.useState)("");
			const [agnesImageSize, setAgnesImageSize] = (0, react.useState)("1K");
			const [agnesImageRatio, setAgnesImageRatio] = (0, react.useState)("1:1");
			const [agnesVideoSeconds, setAgnesVideoSeconds] = (0, react.useState)("5");
			const [agnesVideoRatio, setAgnesVideoRatio] = (0, react.useState)("16:9");
			const [agnesJobId, setAgnesJobId] = (0, react.useState)("");
			const [pollinationsModels, setPollinationsModels] = (0, react.useState)(null);
			const [pollinationsModel, setPollinationsModel] = (0, react.useState)("");
			const [pollinationsWidth, setPollinationsWidth] = (0, react.useState)("1024");
			const [pollinationsHeight, setPollinationsHeight] = (0, react.useState)("1024");
			const [pollinationsUnavailable, setPollinationsUnavailable] = (0, react.useState)(null);
			const [videoPrompt, setVideoPrompt] = (0, react.useState)("");
			const [videoModel, setVideoModel] = (0, react.useState)("");
			const [videoDuration, setVideoDuration] = (0, react.useState)("");
			const [videoChargeConfirmed, setVideoChargeConfirmed] = (0, react.useState)(false);
			const [jobId, setJobId] = (0, react.useState)("");
			const [videoOutputName, setVideoOutputName] = (0, react.useState)("");
			const [pending, setPending] = (0, react.useState)(null);
			const [error, setError] = (0, react.useState)(null);
			const [feedback, setFeedback] = (0, react.useState)(null);
			const loadCatalog = (0, react.useCallback)(async () => {
				setPending("catalog");
				setError(null);
				try {
					const next = await listMediaModels();
					setCatalog(next);
					setImageModel((current) => selectedModel(current, next.images, next.paid_images_enabled));
					setVideoModel((current) => selectedModel(current, next.videos, next.paid_videos_enabled));
					setImageChargeConfirmed(false);
					setVideoChargeConfirmed(false);
				} catch (cause) {
					setError(errorMessage(cause));
				} finally {
					setPending(null);
				}
			}, []);
			(0, react.useEffect)(() => {
				loadCatalog();
			}, [loadCatalog]);
			const loadPollinationsModels = (0, react.useCallback)(async () => {
				setPending("pollinations-models");
				setPollinationsUnavailable(null);
				try {
					const models = await listPollinationsModels();
					setPollinationsModels(models);
					setPollinationsModel((current) => models.some((model) => model.id === current) ? current : models[0]?.id ?? "");
				} catch (cause) {
					setPollinationsModels([]);
					setPollinationsModel("flux");
					setPollinationsUnavailable(errorMessage(cause));
				} finally {
					setPending(null);
				}
			}, []);
			(0, react.useEffect)(() => {
				if (imageProvider === "pollinations" && pollinationsModels === null) loadPollinationsModels();
			}, [
				imageProvider,
				pollinationsModels,
				loadPollinationsModels
			]);
			const loadAgnesModels = (0, react.useCallback)(async () => {
				setPending("agnes-models");
				try {
					const value = await listAgnesMediaModels();
					setAgnesModels(value);
					setAgnesImageModel((current) => value.images.some((row) => row.id === current) ? current : value.images[0]?.id ?? "");
				} catch (cause) {
					setError(errorMessage(cause));
				} finally {
					setPending(null);
				}
			}, []);
			(0, react.useEffect)(() => {
				if ((imageProvider === "agnes" || videoProvider === "agnes") && agnesModels === null) loadAgnesModels();
			}, [
				imageProvider,
				videoProvider,
				agnesModels,
				loadAgnesModels
			]);
			const run = async (action, operation) => {
				if (pending !== null) return;
				setPending(action);
				setError(null);
				setFeedback(null);
				try {
					setFeedback(await operation());
				} catch (cause) {
					setError(errorMessage(cause));
				} finally {
					setPending(null);
				}
			};
			const submitPollinationsImage = () => run("pollinations-image", async () => {
				if (imagePrompt.trim() === "") throw new Error(t("media.promptRequired"));
				const width = Number(pollinationsWidth);
				const height = Number(pollinationsHeight);
				if (!Number.isInteger(width) || width < 64 || width > 2048) throw new Error(t("media.dimensionInvalid"));
				if (!Number.isInteger(height) || height < 64 || height > 2048) throw new Error(t("media.dimensionInvalid"));
				const result = await generatePollinationsImage({
					prompt: imagePrompt.trim(),
					...pollinationsModel === "" ? {} : { model: pollinationsModel },
					width,
					height,
					...imageOutputName.trim() === "" ? {} : { outputName: imageOutputName.trim() }
				});
				return {
					title: t("media.imageDone"),
					detail: result.files.map((file) => file.path).join("\n")
				};
			});
			const submitAgnesImage = () => run("agnes-image", async () => {
				if (imagePrompt.trim() === "") throw new Error(t("media.promptRequired"));
				const result = await generateAgnesImage({
					prompt: imagePrompt.trim(),
					...agnesImageModel === "" ? {} : { model: agnesImageModel },
					size: agnesImageSize,
					ratio: agnesImageRatio,
					...imageOutputName.trim() === "" ? {} : { outputName: imageOutputName.trim() }
				});
				return {
					title: t("media.imageDone"),
					detail: result.files.map((file) => file.path).join("\n")
				};
			});
			const submitAgnesVideo = () => run("agnes-video", async () => {
				if (videoPrompt.trim() === "") throw new Error(t("media.promptRequired"));
				const seconds = Number(agnesVideoSeconds);
				if (!Number.isInteger(seconds) || seconds < 4 || seconds > 12) throw new Error(t("media.agnesSecondsInvalid"));
				const result = await generateAgnesVideo({
					prompt: videoPrompt.trim(),
					seconds,
					aspect_ratio: agnesVideoRatio
				});
				setJobId(result.id);
				setAgnesJobId(result.id);
				return {
					title: t("media.videoSubmitted"),
					detail: `${result.id}${result.status === void 0 ? "" : ` · ${result.status}`}`
				};
			});
			const checkAgnesStatus = () => run("agnes-status", async () => {
				if (agnesJobId.trim() === "" && jobId.trim() === "") throw new Error(t("media.jobRequired"));
				const result = await getAgnesVideoStatus((agnesJobId.trim() !== "" ? agnesJobId : jobId).trim());
				return {
					title: t("media.statusDone"),
					detail: JSON.stringify(result, null, 2)
				};
			});
			const downloadAgnes = () => run("agnes-download", async () => {
				if (agnesJobId.trim() === "" && jobId.trim() === "") throw new Error(t("media.jobRequired"));
				const result = await downloadAgnesVideo((agnesJobId.trim() !== "" ? agnesJobId : jobId).trim(), videoOutputName.trim() === "" ? void 0 : videoOutputName.trim());
				return {
					title: t("media.downloadDone"),
					detail: result.path
				};
			});
			const submitImage = () => run("image", async () => {
				if (imageModel === "") throw new Error(t("media.modelRequired"));
				if (imageNeedsConfirmation && !imageChargeConfirmed) throw new Error(t("media.manualPaidRequired"));
				if (imagePrompt.trim() === "") throw new Error(t("media.promptRequired"));
				const acknowledgePossibleCharge = imageNeedsConfirmation && imageChargeConfirmed;
				if (acknowledgePossibleCharge) setImageChargeConfirmed(false);
				const result = await generateImage({
					model: imageModel,
					prompt: imagePrompt.trim(),
					...imageOutputName.trim() === "" ? {} : { outputName: imageOutputName.trim() },
					...acknowledgePossibleCharge ? { acknowledgePossibleCharge: true } : {}
				});
				return {
					title: t("media.imageDone"),
					detail: `${result.manual_paid_override ? `${t("media.manualPaidUsed")}\n` : ""}${result.files.map((file) => file.path).join("\n")}`
				};
			});
			const submitVideo = () => run("video", async () => {
				if (videoModel === "") throw new Error(t("media.modelRequired"));
				if (videoNeedsConfirmation && !videoChargeConfirmed) throw new Error(t("media.manualPaidRequired"));
				if (videoPrompt.trim() === "") throw new Error(t("media.promptRequired"));
				const duration = videoDuration.trim() === "" ? void 0 : Number(videoDuration);
				if (duration !== void 0 && (!Number.isInteger(duration) || duration < 1 || duration > 60)) throw new Error(t("media.durationInvalid"));
				const acknowledgePossibleCharge = videoNeedsConfirmation && videoChargeConfirmed;
				if (acknowledgePossibleCharge) setVideoChargeConfirmed(false);
				const result = await generateVideo({
					model: videoModel,
					prompt: videoPrompt.trim(),
					...duration === void 0 ? {} : { duration },
					...acknowledgePossibleCharge ? { acknowledgePossibleCharge: true } : {}
				});
				setJobId(result.id);
				return {
					title: t("media.videoSubmitted"),
					detail: `${result.manual_paid_override ? `${t("media.manualPaidUsed")}\n` : ""}${result.id}${result.status === void 0 ? "" : ` · ${result.status}`}`
				};
			});
			const checkStatus = () => run("status", async () => {
				if (jobId.trim() === "") throw new Error(t("media.jobRequired"));
				const result = await getVideoStatus(jobId.trim());
				return {
					title: t("media.statusDone"),
					detail: JSON.stringify(result, null, 2)
				};
			});
			const download = () => run("download", async () => {
				if (jobId.trim() === "") throw new Error(t("media.jobRequired"));
				const result = await downloadVideo(jobId.trim(), videoOutputName.trim() === "" ? void 0 : videoOutputName.trim());
				return {
					title: t("media.downloadDone"),
					detail: result.path
				};
			});
			const busy = pending !== null;
			const images = catalog?.images ?? [];
			const videos = catalog?.videos ?? [];
			const freeImages = images.filter((model) => model.free).length;
			const freeVideos = videos.filter((model) => model.free).length;
			const imageSelectionAvailable = imageModel !== "";
			const videoSelectionAvailable = videoModel !== "";
			const paidImagesEnabled = catalog?.paid_images_enabled === true;
			const paidVideosEnabled = catalog?.paid_videos_enabled === true;
			const selectedImage = images.find((model) => model.id === imageModel);
			const selectedVideo = videos.find((model) => model.id === videoModel);
			const imageNeedsConfirmation = selectedImage !== void 0 && mediaModelNeedsConfirmation(selectedImage, paidImagesEnabled);
			const videoNeedsConfirmation = selectedVideo !== void 0 && mediaModelNeedsConfirmation(selectedVideo, paidVideosEnabled);
			const imageCanSubmit = imageSelectionAvailable && (!imageNeedsConfirmation || imageChargeConfirmed);
			const videoCanSubmit = videoSelectionAvailable && (!videoNeedsConfirmation || videoChargeConfirmed);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("main", {
				className: "dmp-media",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dmp-media-intro",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("media.title") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("media.intro") })] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dmp-media-safety",
							children: t("media.priceProtection")
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dmp-media-catalog",
						"aria-live": "polite",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("media.catalog") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: pending === "catalog" ? t("media.catalogLoading") : `${images.length} ${t("media.imageCount")}（${freeImages} ${t("media.free")}） · ${videos.length} ${t("media.videoCount")}（${freeVideos} ${t("media.free")}）` })] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: busy,
							onClick: () => void loadCatalog(),
							children: t("media.refresh")
						})]
					}),
					error !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dmp-media-error",
						role: "alert",
						children: error
					}),
					feedback !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dmp-media-feedback",
						"aria-live": "polite",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: feedback.title }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", { children: feedback.detail })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dmp-media-grid",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
							className: "dmp-media-card",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dmp-media-card-heading",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dmp-media-icon",
										"aria-hidden": "true",
										children: "▧"
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("media.imageTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("media.imageDescription") })] })]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dmp-media-provider-row",
									role: "radiogroup",
									"aria-label": t("media.imageProvider"),
									children: [
										"openrouter",
										"pollinations",
										"agnes"
									].map((provider) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										role: "radio",
										"aria-checked": imageProvider === provider,
										className: imageProvider === provider ? "is-active" : "",
										disabled: busy,
										onClick: () => setImageProvider(provider),
										children: t(provider === "openrouter" ? "media.providerOpenRouter" : provider === "pollinations" ? "media.providerPollinations" : "media.providerAgnes")
									}, provider))
								}),
								imageProvider === "agnes" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
									agnesModels !== null && !agnesModels.credential_ready && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "dmp-media-hint",
										role: "alert",
										children: t("media.agnesKeyMissing")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dmp-media-field",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("media.model") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
											value: agnesImageModel,
											onChange: (event) => setAgnesImageModel(event.currentTarget.value),
											disabled: busy,
											children: (agnesModels?.images ?? []).map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: row.id,
												children: row.id
											}, row.id))
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dmp-media-dimensions",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
											className: "dmp-media-field",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("media.size") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
												value: agnesImageSize,
												onChange: (event) => setAgnesImageSize(event.currentTarget.value),
												disabled: busy,
												children: (agnesModels?.images[0]?.supported_sizes ?? [
													"1K",
													"2K",
													"3K",
													"4K"
												]).map((size) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: size,
													children: size
												}, size))
											})]
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
											className: "dmp-media-field",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("media.ratio") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
												value: agnesImageRatio,
												onChange: (event) => setAgnesImageRatio(event.currentTarget.value),
												disabled: busy,
												children: (agnesModels?.images[0]?.supported_ratios ?? ["1:1"]).map((ratio) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: ratio,
													children: ratio
												}, ratio))
											})]
										})]
									})
								] }) : imageProvider === "pollinations" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dmp-media-field",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("media.model") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
											value: pollinationsModel,
											onChange: (event) => setPollinationsModel(event.currentTarget.value),
											disabled: busy,
											children: (pollinationsModels ?? [{
												id: "flux",
												free: true
											}]).map((model) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: model.id,
												children: model.id
											}, model.id))
										})]
									}),
									pollinationsUnavailable !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "dmp-media-hint",
										role: "status",
										children: t("media.pollinationsFallback", { message: pollinationsUnavailable })
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dmp-media-dimensions",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
											className: "dmp-media-field",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("media.width") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												type: "number",
												min: "64",
												max: "2048",
												step: "1",
												value: pollinationsWidth,
												onChange: (event) => setPollinationsWidth(event.currentTarget.value),
												disabled: busy
											})]
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
											className: "dmp-media-field",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("media.height") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												type: "number",
												min: "64",
												max: "2048",
												step: "1",
												value: pollinationsHeight,
												onChange: (event) => setPollinationsHeight(event.currentTarget.value),
												disabled: busy
											})]
										})]
									})
								] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: "dmp-media-field",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("media.model") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
										value: imageModel,
										onChange: (event) => {
											setImageModel(event.currentTarget.value);
											setImageChargeConfirmed(false);
										},
										disabled: busy || images.length === 0,
										children: [
											images.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: "",
												children: t("media.noModels")
											}),
											images.length > 0 && !imageSelectionAvailable && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: "",
												children: t("media.chooseModel")
											}),
											images.map((model) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: model.id,
												children: modelLabel(model, paidImagesEnabled, t)
											}, model.id))
										]
									})]
								}),
								imageProvider === "openrouter" && imageNeedsConfirmation && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: "dmp-media-paid-confirm",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: imageChargeConfirmed,
										onChange: (event) => setImageChargeConfirmed(event.currentTarget.checked),
										disabled: busy
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("media.manualPaidTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: t("media.manualPaidDescription") })] })]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: "dmp-media-field dmp-media-field-wide",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("media.prompt") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
										value: imagePrompt,
										onChange: (event) => setImagePrompt(event.currentTarget.value),
										placeholder: t("media.imagePromptPlaceholder")
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: "dmp-media-field",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("media.outputOptional") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										value: imageOutputName,
										onChange: (event) => setImageOutputName(event.currentTarget.value),
										placeholder: "my-image"
									})]
								}),
								imageProvider === "agnes" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									className: "dmp-media-primary",
									type: "button",
									disabled: busy,
									onClick: () => void submitAgnesImage(),
									children: pending === "agnes-image" ? t("media.running") : t("media.generateImage")
								}) : imageProvider === "pollinations" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									className: "dmp-media-primary",
									type: "button",
									disabled: busy,
									onClick: () => void submitPollinationsImage(),
									children: pending === "pollinations-image" ? t("media.running") : t("media.generateImage")
								}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									className: "dmp-media-primary",
									type: "button",
									disabled: busy || !imageCanSubmit,
									onClick: () => void submitImage(),
									children: pending === "image" ? t("media.running") : t("media.generateImage")
								})
							]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
							className: "dmp-media-card",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dmp-media-card-heading",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dmp-media-icon",
										"aria-hidden": "true",
										children: "▷"
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("media.videoTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("media.videoDescription") })] })]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dmp-media-provider-row",
									role: "radiogroup",
									"aria-label": t("media.videoProvider"),
									children: ["openrouter", "agnes"].map((provider) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										role: "radio",
										"aria-checked": videoProvider === provider,
										className: videoProvider === provider ? "is-active" : "",
										disabled: busy,
										onClick: () => setVideoProvider(provider),
										children: t(provider === "openrouter" ? "media.providerOpenRouter" : "media.providerAgnes")
									}, provider))
								}),
								videoProvider === "agnes" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
									agnesModels !== null && !agnesModels.credential_ready && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "dmp-media-hint",
										role: "alert",
										children: t("media.agnesKeyMissing")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dmp-media-field",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("media.model") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
											value: agnesModels?.videos[0]?.id ?? "agnes-video-2.5-flash",
											disabled: true,
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("option", {
												value: agnesModels?.videos[0]?.id ?? "agnes-video-2.5-flash",
												children: [agnesModels?.videos[0]?.id ?? "agnes-video-2.5-flash", " · 720P"]
											})
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dmp-media-dimensions",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
											className: "dmp-media-field",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("media.seconds") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												type: "number",
												min: "4",
												max: "12",
												step: "1",
												value: agnesVideoSeconds,
												onChange: (event) => setAgnesVideoSeconds(event.currentTarget.value),
												disabled: busy
											})]
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
											className: "dmp-media-field",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("media.ratio") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
												value: agnesVideoRatio,
												onChange: (event) => setAgnesVideoRatio(event.currentTarget.value),
												disabled: busy,
												children: (agnesModels?.videos[0]?.supported_aspect_ratios ?? ["16:9"]).map((ratio) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: ratio,
													children: ratio
												}, ratio))
											})]
										})]
									})
								] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dmp-media-field",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("media.model") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
											value: videoModel,
											onChange: (event) => {
												setVideoModel(event.currentTarget.value);
												setVideoChargeConfirmed(false);
											},
											disabled: busy || videos.length === 0,
											children: [
												videos.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: "",
													children: t("media.noModels")
												}),
												videos.length > 0 && !videoSelectionAvailable && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: "",
													children: t("media.chooseModel")
												}),
												videos.map((model) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: model.id,
													children: modelLabel(model, paidVideosEnabled, t)
												}, model.id))
											]
										})]
									}),
									videoNeedsConfirmation && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dmp-media-paid-confirm",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: videoChargeConfirmed,
											onChange: (event) => setVideoChargeConfirmed(event.currentTarget.checked),
											disabled: busy
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("media.manualPaidTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: t("media.manualPaidDescription") })] })]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dmp-media-field dmp-media-field-wide",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("media.prompt") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
											value: videoPrompt,
											onChange: (event) => setVideoPrompt(event.currentTarget.value),
											placeholder: t("media.videoPromptPlaceholder")
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										className: "dmp-media-field dmp-media-duration",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("media.durationOptional") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "number",
											min: "1",
											max: "60",
											step: "1",
											value: videoDuration,
											onChange: (event) => setVideoDuration(event.currentTarget.value),
											placeholder: "5"
										})]
									})
								] }),
								videoProvider === "agnes" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									className: "dmp-media-primary",
									type: "button",
									disabled: busy,
									onClick: () => void submitAgnesVideo(),
									children: pending === "agnes-video" ? t("media.running") : t("media.generateVideo")
								}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									className: "dmp-media-primary",
									type: "button",
									disabled: busy || !videoCanSubmit,
									onClick: () => void submitVideo(),
									children: pending === "video" ? t("media.running") : t("media.generateVideo")
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dmp-media-card dmp-media-jobs",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dmp-media-card-heading",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dmp-media-icon",
								"aria-hidden": "true",
								children: "↓"
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("media.jobsTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("media.jobsDescription") })] })]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dmp-media-job-row",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: "dmp-media-field",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("media.jobId") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										value: jobId,
										onChange: (event) => setJobId(event.currentTarget.value),
										placeholder: "generation-id"
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: "dmp-media-field",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("media.outputOptional") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										value: videoOutputName,
										onChange: (event) => setVideoOutputName(event.currentTarget.value),
										placeholder: "my-video"
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dmp-media-actions dmp-media-job-actions",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: busy,
											onClick: () => void checkStatus(),
											children: pending === "status" ? t("media.running") : t("media.checkStatus")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											className: "dmp-media-primary",
											type: "button",
											disabled: busy,
											onClick: () => void download(),
											children: pending === "download" ? t("media.running") : t("media.downloadVideo")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: busy,
											onClick: () => void checkAgnesStatus(),
											children: pending === "agnes-status" ? t("media.running") : t("media.agnesCheckStatus")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: busy,
											onClick: () => void downloadAgnes(),
											children: pending === "agnes-download" ? t("media.running") : t("media.agnesDownloadVideo")
										})
									]
								})
							]
						})]
					})
				]
			});
		}
		//#endregion
		//#region src/client/RelayPanel.tsx
		const BAI_RELAY_BASE_PATH = "/model-palette/api/bai-relay/v1";
		const BAI_RELAY_PLUGIN_CONFIG = `- id: dsh-model-palette
  config:
    baiRelay:
      enabled: true
      timeoutMs: 180000
      upstreamRetries: 2
      retryDelaysMs: [250, 1000]
      retryBodyLimitBytes: 16777216
      strategies:
        - id: aws-global-accelerator
          upstreamHost: a18ccd091ab831ac3.awsglobalaccelerator.com
          hostHeader: api.b.ai
          tlsServerName: a18ccd091ab831ac3.awsglobalaccelerator.com
          certificateHost: api.b.ai
          addressIndex: 0
        - id: aws-global-accelerator-next-address
          upstreamHost: a18ccd091ab831ac3.awsglobalaccelerator.com
          hostHeader: api.b.ai
          tlsServerName: a18ccd091ab831ac3.awsglobalaccelerator.com
          certificateHost: api.b.ai
          addressIndex: 1
        - id: direct-api
          upstreamHost: api.b.ai
          hostHeader: api.b.ai
          tlsServerName: api.b.ai
          certificateHost: api.b.ai
          addressIndex: 0`;
		const GENERIC_RELAY_CONFIG = `- id: dsh-model-palette
  config:
    providerRelays:
      example-provider:
        upstreamHost: reachable-entry.example.net
        hostHeader: api.provider.example
        tlsServerName: reachable-entry.example.net
        certificateHost: api.provider.example
        allowedPathPrefix: /v1/
        timeoutMs: 180000
        upstreamRetries: 2
        retryDelaysMs: [250, 1000]
        retryBodyLimitBytes: 16777216`;
		/** Render the built-in fixed-destination relay instructions and copyable templates. */
		function RelayPanel({ onOpenConfig, t }) {
			const [copied, setCopied] = (0, react.useState)(null);
			const origin = loopbackOrigin();
			const baiBaseURL = `${origin}${BAI_RELAY_BASE_PATH}`;
			const genericBaseURL = `${origin}/model-palette/api/relay/example-provider/v1`;
			const baiProviderConfig = `llm-pi-ai:
  providers:
    your-bai-provider:
      api: openai-responses
      apiKeyEnv: BAI_API_KEY
      baseURL: ${baiBaseURL}
      models:
        - id: deepseek-v4-flash`;
			const copy = async (label, value) => {
				try {
					await navigator.clipboard.writeText(value);
					setCopied(label);
					window.setTimeout(() => setCopied((current) => current === label ? null : current), 1800);
				} catch {
					setCopied(null);
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("main", {
				className: "dmp-relay",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dmp-relay-intro",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("relay.title") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("relay.intro") })] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dmp-relay-status",
							children: t("relay.builtIn")
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dmp-relay-card dmp-relay-flow",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dmp-relay-card-heading",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dmp-relay-icon",
									"aria-hidden": "true",
									children: "↗"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("relay.howTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("relay.howDescription") })] })]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dmp-relay-route",
								"aria-label": t("relay.routeAria"),
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("relay.routeDsh") }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("b", {
										"aria-hidden": "true",
										children: "→"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("relay.routeLocal") }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("b", {
										"aria-hidden": "true",
										children: "→"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("relay.routeProvider") })
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dmp-relay-note",
								children: t("relay.security")
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dmp-relay-card",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dmp-relay-card-heading",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dmp-relay-icon",
									"aria-hidden": "true",
									children: "B"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("relay.baiTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("relay.baiDescription") })] })]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("dl", {
								className: "dmp-relay-details",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("relay.localBaseUrl") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("dd", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: baiBaseURL }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void copy("url", baiBaseURL),
										children: copied === "url" ? t("relay.copied") : t("relay.copy")
									})] })] }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("relay.upstream") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: "a18ccd091ab831ac3.awsglobalaccelerator.com → api.b.ai" }) })] }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("relay.hostHeader") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: "api.b.ai" }) })] }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: t("relay.allowedPath") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: "/v1/*" }) })] })
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dmp-relay-strategies",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("relay.strategyTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("ol", { children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: "aws-global-accelerator" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("relay.strategyAccelerator") })] }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: "aws-global-accelerator-next-address" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("relay.strategyNextAddress") })] }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: "direct-api" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("relay.strategyDirect") })] })
								] })]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dmp-relay-note",
								children: t("relay.retryPolicy")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dmp-relay-note",
								children: t("relay.statusHint")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dmp-relay-actions",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void copy("provider", baiProviderConfig),
									children: copied === "provider" ? t("relay.copied") : t("relay.copyProvider")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									className: "dmp-relay-primary",
									type: "button",
									onClick: onOpenConfig,
									children: t("relay.openModelConfig")
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dmp-relay-card",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dmp-relay-card-heading",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dmp-relay-icon",
									"aria-hidden": "true",
									children: "⚙"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("relay.pluginConfigTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("relay.pluginConfigDescription") })] })]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
								className: "dmp-relay-code",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: BAI_RELAY_PLUGIN_CONFIG })
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dmp-relay-copy-code",
								onClick: () => void copy("plugin", BAI_RELAY_PLUGIN_CONFIG),
								children: copied === "plugin" ? t("relay.copied") : t("relay.copyPluginConfig")
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dmp-relay-card dmp-relay-expand",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dmp-relay-card-heading",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dmp-relay-icon",
									"aria-hidden": "true",
									children: "+"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: t("relay.extendTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("relay.extendDescription") })] })]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("ol", { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: t("relay.extendStepOne") }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: t("relay.extendStepTwo") }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: t("relay.extendStepThree") })
							] }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
								className: "dmp-relay-code",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: GENERIC_RELAY_CONFIG })
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
								className: "dmp-relay-base-example",
								children: [
									t("relay.genericBaseUrl"),
									" ",
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: genericBaseURL })
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dmp-relay-actions",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void copy("generic-url", genericBaseURL),
									children: copied === "generic-url" ? t("relay.copied") : t("relay.copyGenericBaseUrl")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void copy("generic", GENERIC_RELAY_CONFIG),
									children: copied === "generic" ? t("relay.copied") : t("relay.copyGenericConfig")
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dmp-relay-warning",
								children: t("relay.extendWarning")
							})
						]
					})
				]
			});
		}
		function loopbackOrigin() {
			if (typeof window === "undefined") return "http://127.0.0.1:3080";
			const location = new URL(window.location.href);
			location.hostname = "127.0.0.1";
			return location.origin;
		}
		//#endregion
		//#region src/client/model.ts
		/** Provider id of the keyless Kilo/OpenCode free lane registered by the plugin's host side. */
		const FREE_LANE_PROVIDER_ID = "dsh-free-models";
		/** Whether a choice is free of charge: the keyless lane, or an OpenRouter-style `:free` route. */
		function isFreeChoice(providerId, modelId) {
			return providerId === "dsh-free-models" || modelId.toLocaleLowerCase().endsWith(":free");
		}
		function choiceKey(providerId, modelId) {
			return `${providerId}\u0000${modelId}`;
		}
		function selectionFor(provider, model) {
			return {
				provider: provider.id,
				model: model.id,
				...model.reasoning?.defaultEffort === void 0 ? {} : { reasoningEffort: model.reasoning.defaultEffort }
			};
		}
		function flattenChoices(groups) {
			let catalogIndex = 0;
			return groups.flatMap((provider) => provider.models.map((model) => ({
				key: choiceKey(provider.id, model.id),
				provider,
				model,
				selection: selectionFor(provider, model),
				catalogIndex: catalogIndex++
			})));
		}
		function currentChoice(choices, current) {
			if (current === null) return void 0;
			return choices.find((choice) => choice.provider.id === current.provider && choice.model.id === current.model);
		}
		function normalize(value) {
			return value?.normalize("NFKC").trim().toLocaleLowerCase() ?? "";
		}
		function compact(value) {
			return value.replace(/[^\p{L}\p{N}]/gu, "");
		}
		function scoreField(field, token, weight) {
			if (field === token) return 1e3 + weight;
			if (field.startsWith(token)) return 700 + weight;
			if (field.split(/[^a-z0-9]+/u).some((part) => part.startsWith(token))) return 500 + weight;
			if (field.includes(token)) return 250 + weight;
			const compactToken = compact(token);
			const compactField = compact(field);
			if (compactToken.length > 1 && compactField.includes(compactToken)) return 150 + weight;
			return -1;
		}
		function searchScore(choice, query) {
			const tokens = normalize(query).split(/\s+/u).filter(Boolean);
			if (tokens.length === 0) return 0;
			const fields = [
				[normalize(choice.model.name), 80],
				[normalize(choice.model.id), 70],
				[normalize(choice.provider.name), 55],
				[normalize(choice.provider.id), 45],
				[normalize(choice.model.description), 10]
			];
			let score = 0;
			for (const token of tokens) {
				if (token === "免费" || token === "免费模型" || token === "is:free") {
					if (!isFreeChoice(choice.provider.id, choice.model.id)) return null;
					continue;
				}
				if (token === "推理" || token === "推理模型" || token === "is:reasoning") {
					if ((choice.model.reasoning?.efforts.length ?? 0) === 0) return null;
					continue;
				}
				if (token.startsWith("@")) {
					const provider = compact(token.slice(1));
					if (!provider || ![choice.provider.id, choice.provider.name].some((field) => compact(normalize(field)).includes(provider))) return null;
					continue;
				}
				let tokenScore = -1;
				for (const [field, weight] of fields) tokenScore = Math.max(tokenScore, scoreField(field, token, weight));
				if (tokenScore < 0) return null;
				score += tokenScore;
			}
			return score;
		}
		function rankChoices(choices, options) {
			const favoriteRank = new Map(options.favorites.map((key, index) => [key, index]));
			const recentRank = new Map(options.recents.map((key, index) => [key, index]));
			const quickFilter = options.quickFilter ?? "all";
			const currentKey = options.current === null ? null : choiceKey(options.current.provider, options.current.model);
			return choices.filter((choice) => options.capability === void 0 || options.capability === "all" || options.capability === "reasoning" && (choice.model.reasoning?.efforts.length ?? 0) > 0 || options.capability === "free" && isFreeChoice(choice.provider.id, choice.model.id)).filter((choice) => options.providerId === null || choice.provider.id === options.providerId).filter((choice) => quickFilter === "all" || quickFilter === "favorites" && favoriteRank.has(choice.key) || quickFilter === "recents" && recentRank.has(choice.key)).map((choice) => ({
				choice,
				score: searchScore(choice, options.query)
			})).filter((entry) => entry.score !== null).sort((left, right) => {
				if (options.sort === "name") return left.choice.model.name.localeCompare(right.choice.model.name) || left.choice.provider.name.localeCompare(right.choice.provider.name) || left.choice.catalogIndex - right.choice.catalogIndex;
				if (options.sort === "provider") return left.choice.provider.name.localeCompare(right.choice.provider.name) || left.choice.model.name.localeCompare(right.choice.model.name) || left.choice.catalogIndex - right.choice.catalogIndex;
				if (options.query.trim() !== "" && left.score !== right.score) return right.score - left.score;
				if (left.choice.key === currentKey) return -1;
				if (right.choice.key === currentKey) return 1;
				const leftFavorite = favoriteRank.get(left.choice.key);
				const rightFavorite = favoriteRank.get(right.choice.key);
				if (leftFavorite !== void 0 || rightFavorite !== void 0) {
					if (leftFavorite === void 0) return 1;
					if (rightFavorite === void 0) return -1;
					if (leftFavorite !== rightFavorite) return leftFavorite - rightFavorite;
				}
				const leftRecent = recentRank.get(left.choice.key);
				const rightRecent = recentRank.get(right.choice.key);
				if (leftRecent !== void 0 || rightRecent !== void 0) {
					if (leftRecent === void 0) return 1;
					if (rightRecent === void 0) return -1;
					if (leftRecent !== rightRecent) return leftRecent - rightRecent;
				}
				if (left.score !== right.score) return right.score - left.score;
				return left.choice.catalogIndex - right.choice.catalogIndex;
			}).map((entry) => entry.choice);
		}
		function pushRecent(recents, key, limit = 12) {
			return [key, ...recents.filter((entry) => entry !== key)].slice(0, limit);
		}
		/**
		* Group ranked choices by provider for scan-friendly browsing of large
		* catalogs. Order mirrors the provider rail: current provider first, then the
		* keyless free lane, then alphabetical; choices keep their ranked order
		* inside each group.
		*/
		function groupChoicesByProvider(choices, currentProvider) {
			const groups = /* @__PURE__ */ new Map();
			for (const choice of choices) {
				const existing = groups.get(choice.provider.id);
				if (existing === void 0) groups.set(choice.provider.id, {
					provider: choice.provider,
					choices: [choice]
				});
				else existing.choices.push(choice);
			}
			return [...groups.values()].sort((left, right) => {
				const rank = (id) => id === currentProvider ? 0 : id === "dsh-free-models" ? 1 : 2;
				const leftRank = rank(left.provider.id);
				const rightRank = rank(right.provider.id);
				if (leftRank !== rightRank) return leftRank - rightRank;
				return left.provider.name.localeCompare(right.provider.name);
			});
		}
		/** Whether a provider panel offers free models that a catalog update can refresh. */
		function providerHasFreeModels(providerId, modelIds) {
			if (providerId === "dsh-free-models") return true;
			return modelIds.some((id) => id.toLocaleLowerCase().endsWith(":free"));
		}
		/**
		* Merge the plugin's keyless free lane into the DSH directory groups. Some DSH
		* builds do not surface adapter-registered providers through
		* session.modelCatalog; merging the runtime snapshot keeps the lane visible
		* (and selectable) regardless, and never duplicates an existing group.
		*/
		function mergeFreeLaneGroup(groups, lane) {
			if (lane === null || lane.models.length === 0) return [...groups];
			if (groups.some((group) => group.id === "dsh-free-models")) return [...groups];
			const effortName = (id) => id.charAt(0).toLocaleUpperCase() + id.slice(1);
			const models = lane.models.map((entry) => ({
				id: entry.id,
				name: entry.name === "" ? entry.id : entry.name,
				...entry.efforts.length === 0 ? {} : { reasoning: {
					efforts: entry.efforts.map((id) => ({
						id,
						name: effortName(id)
					})),
					defaultEffort: entry.efforts.includes("high") ? "high" : entry.efforts.at(-1)
				} }
			}));
			return [...groups, {
				id: FREE_LANE_PROVIDER_ID,
				name: "Free Models",
				models
			}];
		}
		function toggleFavorite(favorites, key) {
			return favorites.includes(key) ? favorites.filter((entry) => entry !== key) : [key, ...favorites];
		}
		//#endregion
		//#region src/client/model-family.ts
		/** `provider\u0000model`, matching the palette's choice keys. */
		function choiceKeyOf(providerId, modelId) {
			return `${providerId}\u0000${modelId}`;
		}
		/**
		* Remove the decorations providers add around the same upstream model:
		* trailing parentheticals such as `(Go)` or `(free)`, `:free`/`:batch` suffixes,
		* a `vendor/` id prefix, and punctuation/case differences.
		*/
		function decoratedText(choice) {
			let text = (choice.model.name.trim() === "" ? choice.model.id : choice.model.name).normalize("NFKC").trim();
			for (let pass = 0; pass < 3; pass += 1) {
				const next = text.replace(/\s*[（(][^（()）]*[）)]\s*$/u, "").replace(/\s*:(?:free|batch)\s*$/iu, "").trim();
				if (next === text) break;
				text = next;
			}
			const slash = text.lastIndexOf("/");
			if (slash >= 0 && slash < text.length - 1) {
				const tail = text.slice(slash + 1);
				if (/[a-z]/iu.test(tail)) text = tail;
			}
			return text;
		}
		function compactText(value) {
			return value.normalize("NFKC").toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
		}
		/** Stable identity of the upstream model behind one route. */
		function familyKey(choice) {
			const key = compactText(decoratedText(choice));
			return key === "" ? compactText(choice.model.id) : key;
		}
		/** Family label: the decorated name without provider qualifiers. */
		function familyName(choice) {
			const name = decoratedText(choice);
			return name === "" ? choice.model.id : name;
		}
		/**
		* Group ranked choices into model families.
		*
		* Groups keep the order in which their first member appears, so a search stays
		* relevance-ordered; members inside a family are ranked by preferred route,
		* then the current model, then their existing order.
		*/
		function groupChoicesByFamily(choices, preferred = {}, current) {
			const families = /* @__PURE__ */ new Map();
			for (const choice of choices) {
				const key = familyKey(choice);
				const family = families.get(key);
				if (family === void 0) families.set(key, {
					key,
					name: familyName(choice),
					choices: [choice],
					providerCount: 1
				});
				else family.choices.push(choice);
			}
			const currentKey = current === null || current === void 0 ? null : choiceKeyOf(current.provider, current.model);
			for (const family of families.values()) {
				const wanted = preferred[family.key];
				const rank = (choice) => choice.key === wanted ? 0 : choice.key === currentKey ? 1 : 2;
				family.choices = family.choices.map((choice, index) => ({
					choice,
					index,
					rank: rank(choice)
				})).sort((left, right) => left.rank - right.rank || left.index - right.index).map((entry) => entry.choice);
				family.providerCount = new Set(family.choices.map((choice) => choice.provider.id)).size;
				if (wanted !== void 0 && family.choices.some((choice) => choice.key === wanted)) family.preferredKey = wanted;
			}
			return [...families.values()];
		}
		/** Toggle one family's preferred route; the same route again clears it. */
		function togglePreferred(preferred, family, key) {
			const next = { ...preferred };
			if (next[family] === key) delete next[family];
			else next[family] = key;
			return next;
		}
		//#endregion
		//#region src/client/provider-status.ts
		/** The DSH settings namespace that owns provider profiles. */
		const SETTINGS_NAMESPACE$1 = "llm-pi-ai";
		/**
		* Resolve the per-provider state the palette rail shows.
		*
		* Credential state comes from one settings read plus one credentials read, the
		* same pair the configuration panel uses for its card badges. Both calls are
		* read-only and carry no key material; any failure leaves the state unknown
		* rather than reporting a provider as broken.
		*/
		async function resolveProviderStatus(api) {
			const response = await api.settings.describe({});
			if (!response.result.ok) return {};
			const view = response.result.value.namespaces.find((entry) => entry.ns === SETTINGS_NAMESPACE$1);
			if (view === void 0) return {};
			const profiles = providerProfiles(view.user ?? view.value);
			const status = {};
			const refsByProvider = /* @__PURE__ */ new Map();
			for (const [providerId, profile] of Object.entries(profiles)) {
				const ref = stringField(profile, "apiKeyEnv");
				if (ref === "") continue;
				refsByProvider.set(providerId, ref);
				status[providerId] = {};
			}
			const refs = [...new Set(refsByProvider.values())];
			if (refs.length === 0) return status;
			const described = await api.credentials.describe({ refs });
			if (!described.result.ok) return status;
			const credentials = described.result.value.credentials;
			for (const [providerId, ref] of refsByProvider) status[providerId] = {
				...status[providerId],
				credential: credentials[ref]?.configured === true ? "configured" : "missing"
			};
			return status;
		}
		/** Merge directory failures into the credential status map. */
		function withCatalogFailures(status, failures) {
			if (failures.length === 0) return status;
			const next = { ...status };
			for (const failure of failures) next[failure.id] = {
				...next[failure.id],
				error: failure.message
			};
			return next;
		}
		//#endregion
		//#region src/client/provider-accent.ts
		/** Preferred distance between two provider hues, and the floor for large catalogs. */
		const HUE_GAP = 26;
		const HUE_GAP_FLOOR = 13;
		/** Saturation and lightness for hues derived from the provider id. */
		const DERIVED_SATURATION = 62;
		const DERIVED_LIGHTNESS = 52;
		function hexToHsl(hex) {
			const match = /^#([0-9a-f]{6})$/iu.exec(hex.trim());
			if (match === null) return null;
			const value = Number.parseInt(match[1], 16);
			const r = (value >> 16 & 255) / 255;
			const g = (value >> 8 & 255) / 255;
			const b = (value & 255) / 255;
			const max = Math.max(r, g, b);
			const min = Math.min(r, g, b);
			const lightness = (max + min) / 2;
			const delta = max - min;
			if (delta === 0) return {
				h: 0,
				s: 0,
				l: lightness * 100
			};
			const saturation = delta / (1 - Math.abs(2 * lightness - 1));
			let hue = max === r ? (g - b) / delta % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
			hue *= 60;
			if (hue < 0) hue += 360;
			return {
				h: hue,
				s: saturation * 100,
				l: lightness * 100
			};
		}
		function normalizeHue(hue) {
			return Math.round((hue % 360 + 360) % 360 * 10) / 10;
		}
		function toColor({ h, s, l }) {
			return `hsl(${Math.round(normalizeHue(h))} ${Math.round(s)}% ${Math.round(l)}%)`;
		}
		/** FNV-1a over code points; stable across engines and small enough for a hue. */
		function hashHue(seed) {
			let hash = 2166136261;
			for (const char of seed) {
				hash ^= char.codePointAt(0) ?? 0;
				hash = Math.imul(hash, 16777619);
			}
			return (hash >>> 0) % 360;
		}
		/** Shortest circular distance between two hues, in degrees. */
		function hueDistance(left, right) {
			const distance = Math.abs(((left - right) % 360 + 360) % 360);
			return distance > 180 ? 360 - distance : distance;
		}
		function seedAccent(providerId) {
			const brand = providerBrandColor(providerMeta(providerId).icon);
			const parsed = brand === void 0 ? null : hexToHsl(brand);
			if (brand !== void 0 && parsed !== null) return {
				...parsed,
				h: normalizeHue(parsed.h),
				brand
			};
			return {
				h: normalizeHue(hashHue(providerId)),
				s: DERIVED_SATURATION,
				l: DERIVED_LIGHTNESS
			};
		}
		/** The accent a provider gets on its own, without resolving neighbours. */
		function providerAccent(providerId) {
			const seed = seedAccent(providerId);
			return {
				color: seed.brand ?? toColor(seed),
				hue: seed.h
			};
		}
		/**
		* Assign an accent to every provider in the catalog.
		*
		* Brand colours are placed first so a recognised provider keeps its own colour,
		* then id-derived hues fill the remaining space. A hue that is already taken is
		* moved by the smallest distance that clears the gap, so two providers hosting
		* the same model name never share a colour and nothing drifts far from its seed.
		*/
		function buildProviderAccents(providerIds) {
			const ids = [...new Set(providerIds)].sort((left, right) => left.localeCompare(right));
			const gap = ids.length > 1 ? Math.max(HUE_GAP_FLOOR, Math.min(HUE_GAP, Math.floor(360 / ids.length))) : HUE_GAP;
			const seeds = new Map(ids.map((id) => [id, seedAccent(id)]));
			const ordered = [...ids.filter((id) => seeds.get(id).brand !== void 0), ...ids.filter((id) => seeds.get(id).brand === void 0)];
			const accents = /* @__PURE__ */ new Map();
			const taken = [];
			for (const id of ordered) {
				const seed = seeds.get(id);
				const hue = separateHue(seed.h, taken, gap);
				taken.push(hue);
				const keepsBrand = seed.brand !== void 0 && hue === normalizeHue(seed.h);
				accents.set(id, {
					color: keepsBrand ? seed.brand : toColor(nudged(seed, hue)),
					hue
				});
			}
			return accents;
		}
		/** Keep a moved brand colour readable instead of turning it into a dark, fully saturated hue. */
		function nudged(seed, hue) {
			return {
				h: hue,
				s: Math.min(seed.s, 82),
				l: Math.min(88, Math.max(seed.l, 46))
			};
		}
		function separateHue(hue, taken, gap) {
			const start = normalizeHue(hue);
			const free = (candidate) => taken.every((other) => hueDistance(candidate, other) >= gap);
			if (free(start)) return start;
			for (let delta = 1; delta <= 180; delta += 1) for (const candidate of [normalizeHue(start - delta), normalizeHue(start + delta)]) if (free(candidate)) return candidate;
			return start;
		}
		//#endregion
		//#region src/client/selection-compatibility.ts
		const SETTINGS_NAMESPACE = "llm-pi-ai";
		/** Whether a catalog choice may need DeepSeek replay compatibility on a custom route. */
		function mayNeedReasoningCompatibility(providerId, modelId, modelName) {
			if (providerId === "deepseek") return false;
			return `${modelId} ${modelName}`.toLocaleLowerCase().includes("deepseek");
		}
		/**
		* Repair the selected user-configured model before DSH switches to it.
		* Static or inherited routes remain untouched.
		*/
		async function ensureSelectionCompatibility(api, providerId, modelId) {
			const described = await api.settings.describe({});
			if (!described.result.ok) throw new Error(described.result.error.message);
			const namespace = settingsEntry(described.result.value.namespaces, SETTINGS_NAMESPACE);
			if (namespace === void 0) return [];
			const profile = providerProfiles(namespace.user ?? namespace.value)[providerId];
			if (profile === void 0) return [];
			const repaired = repairProviderCompatibility(profile, modelId);
			if (!repaired.changed) return [];
			const mutation = await api.settings.mutate({
				ns: namespace.ns,
				ops: [{
					op: "set",
					path: ["providers", providerId],
					value: repaired.profile
				}],
				expectedRevision: namespace.revision
			});
			if (!mutation.result.ok) throw new Error(mutation.result.error.message);
			return repaired.repairedModels;
		}
		/** Ensure a selected model exposes every DSH reasoning level before submitting that level. */
		async function ensureSelectionReasoning(api, providerId, modelId) {
			const described = await api.settings.describe({});
			if (!described.result.ok) throw new Error(described.result.error.message);
			const namespace = settingsEntry(described.result.value.namespaces, SETTINGS_NAMESPACE);
			if (namespace === void 0) throw new Error("The llm-pi-ai settings namespace is not loaded");
			const userProfiles = providerProfiles(namespace.user);
			const effectiveProfiles = providerProfiles(namespace.value);
			const profile = userProfiles[providerId] ?? effectiveProfiles[providerId];
			if (profile === void 0) throw new Error(`Provider ${providerId} is not configurable through llm-pi-ai`);
			const updated = ensureModelReasoning(providerId, profile, modelId);
			if (!updated.changed) return false;
			const mutation = await api.settings.mutate({
				ns: namespace.ns,
				ops: [{
					op: "set",
					path: ["providers", providerId],
					value: updated.profile
				}],
				expectedRevision: namespace.revision
			});
			if (!mutation.result.ok) throw new Error(mutation.result.error.message);
			return true;
		}
		//#endregion
		//#region src/client/ModelPalette.tsx
		const FAVORITES_KEY = "dsh-model-palette:favorites:v1";
		const RECENTS_KEY = "dsh-model-palette:recents:v1";
		const PREFERENCES_KEY = "dsh-model-palette:preferred-routes:v1";
		const FAMILY_MODE_KEY = "dsh-model-palette:family-mode:v1";
		const RAIL_WIDTH_KEY = "dsh-model-palette:rail-width:v1";
		const RAIL_WIDTH_DEFAULT = 236;
		const RAIL_WIDTH_MIN = 180;
		const RAIL_WIDTH_MAX = 440;
		function readRailWidth() {
			try {
				const parsed = Number(localStorage.getItem(RAIL_WIDTH_KEY));
				if (Number.isFinite(parsed) && parsed >= RAIL_WIDTH_MIN && parsed <= RAIL_WIDTH_MAX) return parsed;
			} catch {}
			return RAIL_WIDTH_DEFAULT;
		}
		/** Resolve lane model ids to display names for the prune confirmation card. */
		function laneModelNames(ids, snapshot) {
			const lane = snapshot.groups.find((group) => group.id === FREE_LANE_PROVIDER_ID);
			if (lane === void 0) return "";
			const names = ids.map((id) => lane.models.find((model) => model.id === id)?.name ?? id);
			return names.length > 4 ? `${names.slice(0, 4).join("、")} …` : names.join("、");
		}
		const RESULT_PAGE_SIZE = 80;
		function readStoredList(key) {
			try {
				const parsed = JSON.parse(localStorage.getItem(key) ?? "[]");
				return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
			} catch (error) {
				console.warn(`[dsh-model-palette] ignored invalid ${key}`, error);
				return [];
			}
		}
		function writeStoredList(key, values) {
			try {
				localStorage.setItem(key, JSON.stringify(values));
			} catch (error) {
				console.warn(`[dsh-model-palette] failed to persist ${key}`, error);
			}
		}
		function useStoredList(key) {
			const [values, setValues] = (0, react.useState)(() => readStoredList(key));
			const update = (next) => {
				setValues(next);
				writeStoredList(key, next);
			};
			return [values, update];
		}
		function readStoredRecord(key) {
			try {
				const parsed = JSON.parse(localStorage.getItem(key) ?? "{}");
				if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return {};
				const entries = Object.entries(parsed).filter((entry) => typeof entry[1] === "string");
				return Object.fromEntries(entries);
			} catch (error) {
				console.warn(`[dsh-model-palette] ignored invalid ${key}`, error);
				return {};
			}
		}
		function useStoredRecord(key) {
			const [values, setValues] = (0, react.useState)(() => readStoredRecord(key));
			const update = (next) => {
				setValues(next);
				try {
					localStorage.setItem(key, JSON.stringify(next));
				} catch (error) {
					console.warn(`[dsh-model-palette] failed to persist ${key}`, error);
				}
			};
			return [values, update];
		}
		function readFamilyMode() {
			try {
				return localStorage.getItem(FAMILY_MODE_KEY) !== "off";
			} catch {
				return true;
			}
		}
		function messageOf(error) {
			return error instanceof Error ? error.message : String(error);
		}
		/**
		* Codex-style ascending-bar glyph: every stop renders the full ladder of bars
		* (signal-strength metaphor) with bars below its level filled. The provider
		* default shows a hollow circle; "off" shows an empty ladder.
		*/
		function EffortGlyph({ id, ladder }) {
			if (id === "") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				className: "dmp-effort-glyph",
				viewBox: "0 0 12 12",
				width: "12",
				height: "12",
				"aria-hidden": "true",
				focusable: "false",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "6",
					cy: "6",
					r: "4.3",
					fill: "none",
					stroke: "currentColor",
					strokeWidth: "1.7"
				})
			});
			const rank = [
				"off",
				"minimal",
				"low",
				"medium",
				"high",
				"xhigh",
				"max"
			].indexOf(id);
			const filled = rank <= 0 ? 0 : rank;
			const bars = Math.max(ladder, 3);
			const unit = 3.4;
			const gap = 2;
			const height = 14;
			const width = bars * unit + (bars - 1) * gap;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				className: "dmp-effort-glyph",
				viewBox: `0 0 ${width} ${height}`,
				width,
				height,
				"aria-hidden": "true",
				focusable: "false",
				children: Array.from({ length: bars }, (_, bar) => {
					const barHeight = Math.max(unit, (bar + 1) / bars * height);
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
						x: bar * 5.4,
						y: height - barHeight,
						width: unit,
						height: barHeight,
						rx: 1,
						fill: "currentColor",
						opacity: bar < filled ? 1 : .22
					}, bar);
				})
			});
		}
		/**
		* Composer-seat effort picker: a single small glyph button that expands a
		* vertical stop list in a popover below, so the seat row stays compact until
		* the effort actually needs changing.
		*/
		function SeatEffortPopover({ value, options, defaultLabel, label, disabled, onChange }) {
			const [open, setOpen] = (0, react.useState)(false);
			const anchorRef = (0, react.useRef)(null);
			const popoverRef = (0, react.useRef)(null);
			const [position, setPosition] = (0, react.useState)(null);
			const activeName = value === "" ? defaultLabel : options.find((option) => option.id === value)?.name ?? value;
			(0, react.useEffect)(() => {
				if (!open) return;
				const POPOVER_WIDTH = 316;
				const update = () => {
					const rect = anchorRef.current?.getBoundingClientRect();
					if (rect === void 0) return;
					const centered = rect.left + rect.width / 2 - POPOVER_WIDTH / 2;
					const left = Math.min(Math.max(8, centered), Math.max(8, window.innerWidth - POPOVER_WIDTH - 8));
					const height = popoverRef.current?.offsetHeight ?? 104;
					const below = rect.bottom + 8;
					const above = rect.top - height - 8;
					const top = below + height > window.innerHeight - 8 && above >= 8 ? above : below;
					setPosition({
						top,
						left
					});
				};
				const onPointerDown = (event) => {
					const target = event.target;
					if (popoverRef.current?.contains(target) || anchorRef.current?.contains(target)) return;
					setOpen(false);
				};
				const onKeyDown = (event) => {
					if (event.key === "Escape") {
						event.stopPropagation();
						setOpen(false);
					}
				};
				update();
				window.addEventListener("resize", update);
				document.addEventListener("mousedown", onPointerDown);
				document.addEventListener("keydown", onKeyDown, true);
				return () => {
					window.removeEventListener("resize", update);
					document.removeEventListener("mousedown", onPointerDown);
					document.removeEventListener("keydown", onKeyDown, true);
				};
			}, [open]);
			(0, react.useEffect)(() => {
				if (!open || position === null) return;
				const popover = popoverRef.current;
				const rect = anchorRef.current?.getBoundingClientRect();
				if (popover === null || rect === void 0) return;
				const height = popover.offsetHeight;
				const above = rect.top - height - 8;
				if (position.top === rect.bottom + 8 && position.top + height > window.innerHeight - 8 && above >= 8) setPosition({
					...position,
					top: above
				});
			}, [open, position]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dmp-seat-effort",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					ref: anchorRef,
					type: "button",
					className: `dmp-seat-effort-btn${open ? " is-open" : ""}`,
					disabled,
					title: `${label}: ${activeName}`,
					"aria-label": `${label}: ${activeName}`,
					"aria-haspopup": "menu",
					"aria-expanded": open,
					onClick: () => setOpen((current) => !current),
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dmp-seat-effort-name",
						children: activeName
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dmp-seat-effort-caret",
						"aria-hidden": "true",
						children: "▾"
					})]
				}), open && position !== null && (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					ref: popoverRef,
					className: "dmp-seat-effort-pop",
					style: position,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EffortControl, {
						value,
						options,
						defaultLabel,
						label,
						disabled,
						onChange
					})
				}), document.body)]
			});
		}
		/**
		* Diagram-style discrete reasoning-effort control. Stops come from the current
		* model's declared efforts only, prefixed by the provider default; a sliding
		* thumb animates between stops instead of a raw range slider.
		*/
		function EffortControl({ value, options, defaultLabel, label, disabled, compact = false, onChange }) {
			const stops = [{
				id: "",
				name: defaultLabel
			}, ...options.map((option) => ({
				id: option.id,
				name: option.name
			}))];
			const index = value === "" ? 0 : Math.max(0, stops.findIndex((stop) => stop.id === value));
			const activeName = value === "" ? defaultLabel : options.find((option) => option.id === value)?.name ?? value;
			const select = (next) => {
				if (!disabled && stops[next] !== void 0 && stops[next].id !== value) onChange(stops[next].id);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: `dmp-effort-seg${compact ? " is-compact" : ""}${disabled ? " is-busy" : ""}`,
				title: `${label}: ${activeName}`,
				children: [compact ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dmp-effort-seg-value",
					children: activeName
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dmp-effort-seg-head",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: label }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: activeName })]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dmp-effort-seg-track",
					role: "radiogroup",
					"aria-label": label,
					onKeyDown: (event) => {
						if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
						event.preventDefault();
						const next = Math.min(stops.length - 1, Math.max(0, index + (event.key === "ArrowRight" ? 1 : -1)));
						select(next);
						event.currentTarget.querySelectorAll("button")[next]?.focus();
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dmp-effort-seg-thumb",
						style: {
							width: `${100 / stops.length}%`,
							transform: `translateX(${index * 100}%)`
						}
					}), stops.map((stop, stopIndex) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": stop.name,
						role: "radio",
						"aria-checked": stopIndex === index,
						className: stopIndex === index ? "is-active" : "",
						disabled,
						title: `${label}: ${stop.name}`,
						onClick: () => select(stopIndex),
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EffortGlyph, {
							id: stop.id,
							ladder: stops.length - 1
						})
					}, stop.id === "" ? "default" : stop.id))]
				})]
			});
		}
		function ModelPalette({ locked, available, directory, load, select, api, isLoopback, t }) {
			const rawSnapshot = (0, react.useSyncExternalStore)(directory.subscribe, directory.getSnapshot, directory.getSnapshot);
			const [freeLane, setFreeLane] = (0, react.useState)(null);
			(0, react.useEffect)(() => {
				if (locked || !available) return;
				const controller = new AbortController();
				fetchFreeModelSnapshot(controller.signal).then(setFreeLane, () => {});
				return () => controller.abort();
			}, [locked, available]);
			const snapshot = (0, react.useMemo)(() => rawSnapshot.groups.some((group) => group.id === "dsh-free-models") ? rawSnapshot : {
				...rawSnapshot,
				groups: mergeFreeLaneGroup(rawSnapshot.groups, freeLane)
			}, [rawSnapshot, freeLane]);
			const choices = (0, react.useMemo)(() => flattenChoices(snapshot.groups), [snapshot.groups]);
			const accents = (0, react.useMemo)(() => buildProviderAccents(choices.map((choice) => choice.provider.id)), [choices]);
			const accentOf = (0, react.useCallback)((id) => accents.get(id)?.color ?? providerAccent(id).color, [accents]);
			const current = currentChoice(choices, snapshot.current);
			const freeLaneGroup = snapshot.groups.find((group) => group.id === FREE_LANE_PROVIDER_ID);
			const [open, setOpen] = (0, react.useState)(false);
			const [view, setView] = (0, react.useState)("models");
			const [query, setQuery] = (0, react.useState)("");
			const [providerId, setProviderId] = (0, react.useState)(null);
			const [quickFilter, setQuickFilter] = (0, react.useState)("all");
			const [cursor, setCursor] = (0, react.useState)(0);
			const [capability, setCapability] = (0, react.useState)("all");
			const [sort, setSort] = (0, react.useState)("recommended");
			const [resultLimit, setResultLimit] = (0, react.useState)(RESULT_PAGE_SIZE);
			const [favorites, setFavorites] = useStoredList(FAVORITES_KEY);
			const [recents, setRecents] = useStoredList(RECENTS_KEY);
			const [preferred, setPreferred] = useStoredRecord(PREFERENCES_KEY);
			const [familyMode, setFamilyMode] = (0, react.useState)(readFamilyMode);
			const [expandedFamilies, setExpandedFamilies] = (0, react.useState)(() => /* @__PURE__ */ new Set());
			const [credentialStatus, setCredentialStatus] = (0, react.useState)({});
			const [error, setError] = (0, react.useState)(null);
			const [selectionBusy, setSelectionBusy] = (0, react.useState)(false);
			const selectingRef = (0, react.useRef)(false);
			const [quickProfiles, setQuickProfiles] = useQuickProfiles();
			const [previousSelection, setPreviousSelection] = (0, react.useState)(null);
			const lastSelectionRef = (0, react.useRef)(null);
			const leaveGuardRef = (0, react.useRef)(null);
			const registerLeaveGuard = (0, react.useCallback)((guard) => {
				leaveGuardRef.current = guard;
			}, []);
			const selectionDisabled = locked || !available || selectionBusy || snapshot.status === "selecting";
			const searchRef = (0, react.useRef)(null);
			const dialogRef = (0, react.useRef)(null);
			const returnFocusRef = (0, react.useRef)(null);
			const rowRefs = (0, react.useRef)([]);
			const [railWidth, setRailWidth] = (0, react.useState)(readRailWidth);
			const railDragRef = (0, react.useRef)(null);
			(0, react.useEffect)(() => {
				try {
					localStorage.setItem(RAIL_WIDTH_KEY, String(railWidth));
				} catch {}
			}, [railWidth]);
			const onRailResizeStart = (event) => {
				if (event.button !== 0) return;
				railDragRef.current = {
					startX: event.clientX,
					startWidth: railWidth
				};
				event.currentTarget.setPointerCapture(event.pointerId);
			};
			const onRailResizeMove = (event) => {
				const drag = railDragRef.current;
				if (drag === null) return;
				const next = Math.round(Math.min(RAIL_WIDTH_MAX, Math.max(RAIL_WIDTH_MIN, drag.startWidth + event.clientX - drag.startX)));
				setRailWidth((current) => current === next ? current : next);
			};
			const onRailResizeEnd = (event) => {
				if (railDragRef.current === null) return;
				railDragRef.current = null;
				if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
			};
			const [providerRefresh, setProviderRefresh] = (0, react.useState)(null);
			const [prunePrompt, setPrunePrompt] = (0, react.useState)(null);
			const [laneQueryOptions, setLaneQueryOptions] = (0, react.useState)(null);
			(0, react.useEffect)(() => {
				if (providerRefresh === null || providerRefresh.phase !== "ok") return;
				const timer = setTimeout(() => setProviderRefresh(null), 6e3);
				return () => clearTimeout(timer);
			}, [providerRefresh]);
			const runLaneRefresh = async (options) => {
				setLaneQueryOptions(null);
				setProviderRefresh({
					id: FREE_LANE_PROVIDER_ID,
					phase: "busy"
				});
				try {
					const summary = await refreshFreeModelCatalog({
						force: true,
						probe: true,
						...options
					});
					const nextLane = await fetchFreeModelSnapshot().catch(() => null);
					if (nextLane !== null) setFreeLane(nextLane);
					const noteParts = [t("palette.freeRefreshed", {
						provider: t("palette.freeLaneName"),
						total: summary.available,
						added: summary.added,
						removed: summary.removed
					})];
					if ((summary.filteredStale ?? 0) > 0) noteParts.push(t("palette.queryFilteredStale", { count: summary.filteredStale ?? 0 }));
					if ((summary.filteredNonReasoning ?? 0) > 0) noteParts.push(t("palette.queryFilteredNonReasoning", { count: summary.filteredNonReasoning ?? 0 }));
					setProviderRefresh({
						id: FREE_LANE_PROVIDER_ID,
						phase: "ok",
						note: noteParts.join(" · ")
					});
					const missing = summary.missing ?? [];
					const unsupported = summary.unsupported ?? [];
					if (missing.length > 0 || unsupported.length > 0) setPrunePrompt({
						missing,
						unsupported
					});
					load();
				} catch (cause) {
					setProviderRefresh(null);
					setError(t("palette.freeRefreshFailed", {
						provider: t("palette.freeLaneName"),
						message: messageOf(cause)
					}));
				}
			};
			const refreshProviderFreeModels = async (provider) => {
				if (locked || !available || providerRefresh?.phase === "busy") return;
				if (provider.id === "dsh-free-models") {
					setLaneQueryOptions({
						stale: false,
						nonReasoning: false
					});
					return;
				}
				setProviderRefresh({
					id: provider.id,
					phase: "busy"
				});
				try {
					const summary = await syncProviderFreeModels(provider.id, { manual: true });
					setProviderRefresh({
						id: provider.id,
						phase: "ok",
						note: t("palette.freeRefreshed", {
							provider: provider.name,
							total: summary.total,
							added: summary.added,
							removed: summary.removed
						})
					});
					load();
				} catch (cause) {
					setProviderRefresh(null);
					setError(t("palette.freeRefreshFailed", {
						provider: provider.name,
						message: messageOf(cause)
					}));
				}
			};
			const pruneBusyRef = (0, react.useRef)(false);
			const confirmPrune = async (ids) => {
				if (pruneBusyRef.current || ids.length === 0) return;
				pruneBusyRef.current = true;
				try {
					const outcome = await pruneFreeModelCatalog(ids);
					const nextLane = await fetchFreeModelSnapshot().catch(() => null);
					if (nextLane !== null) setFreeLane(nextLane);
					setPrunePrompt((current) => current === null ? null : {
						missing: current.missing.filter((id) => !outcome.pruned.includes(id)),
						unsupported: current.unsupported.filter((id) => !outcome.pruned.includes(id))
					});
					load();
				} catch (cause) {
					setError(t("palette.freeRefreshFailed", {
						provider: t("palette.freeLaneName"),
						message: messageOf(cause)
					}));
				} finally {
					pruneBusyRef.current = false;
				}
			};
			const [collapsedGroups, setCollapsedGroups] = (0, react.useState)(/* @__PURE__ */ new Set());
			const toggleGroupCollapsed = (providerId) => {
				setCollapsedGroups((current) => {
					const next = new Set(current);
					if (next.has(providerId)) next.delete(providerId);
					else next.add(providerId);
					return next;
				});
			};
			const toggleFamily = (key) => {
				setExpandedFamilies((current) => {
					const next = new Set(current);
					if (next.has(key)) next.delete(key);
					else next.add(key);
					return next;
				});
			};
			const providers = (0, react.useMemo)(() => {
				const currentProvider = snapshot.current?.provider;
				return [...snapshot.groups].sort((left, right) => {
					const rank = (id) => id === currentProvider ? 0 : id === "dsh-free-models" ? 1 : 2;
					const leftRank = rank(left.id);
					const rightRank = rank(right.id);
					if (leftRank !== rightRank) return leftRank - rightRank;
					return left.name.localeCompare(right.name);
				});
			}, [snapshot.groups, snapshot.current?.provider]);
			const results = (0, react.useMemo)(() => rankChoices(choices, {
				query,
				providerId,
				favorites,
				recents,
				current: snapshot.current,
				quickFilter,
				capability,
				sort
			}), [
				choices,
				query,
				providerId,
				favorites,
				recents,
				snapshot.current,
				quickFilter,
				capability,
				sort
			]);
			const familyView = familyMode && providerId === null && results.length > 1;
			const families = (0, react.useMemo)(() => familyView ? groupChoicesByFamily(results, preferred, snapshot.current) : null, [
				familyView,
				results,
				preferred,
				snapshot.current
			]);
			const grouped = (0, react.useMemo)(() => families !== null ? null : query === "" && providerId === null && quickFilter === "all" && sort !== "name" && results.length > 1 ? groupChoicesByProvider(results, snapshot.current?.provider) : null, [
				families,
				query,
				providerId,
				quickFilter,
				sort,
				results,
				snapshot.current?.provider
			]);
			/** Folded families show only their preferred/first route until expanded. */
			const collapsedFamilyChoices = (family) => family.providerCount > 1 && !expandedFamilies.has(family.key) ? family.choices.slice(0, 1) : family.choices;
			const rows = (0, react.useMemo)(() => {
				if (families !== null) return families.flatMap(collapsedFamilyChoices);
				if (grouped === null) return results;
				return grouped.filter((group) => !collapsedGroups.has(group.provider.id)).flatMap((group) => group.choices);
			}, [
				families,
				grouped,
				results,
				collapsedGroups,
				expandedFamilies
			]);
			const renderItems = (0, react.useMemo)(() => {
				if (families !== null) {
					const items = [];
					for (const family of families) {
						if (family.providerCount < 2) {
							for (const choice of family.choices) items.push({
								kind: "choice",
								choice
							});
							continue;
						}
						if (expandedFamilies.has(family.key)) items.push({
							kind: "family",
							family
						});
						for (const choice of collapsedFamilyChoices(family)) items.push({
							kind: "choice",
							choice,
							family
						});
					}
					return items;
				}
				if (grouped === null) return results.map((choice) => ({
					kind: "choice",
					choice
				}));
				const items = [];
				for (const group of grouped) {
					items.push({
						kind: "header",
						group
					});
					if (!collapsedGroups.has(group.provider.id)) for (const choice of group.choices) items.push({
						kind: "choice",
						choice
					});
				}
				return items;
			}, [
				families,
				grouped,
				results,
				collapsedGroups,
				expandedFamilies
			]);
			const choiceBudget = Math.max(resultLimit, cursor + 1);
			const displayedItems = (0, react.useMemo)(() => {
				const items = [];
				let shown = 0;
				for (const item of renderItems) {
					if (item.kind === "choice") {
						if (shown >= choiceBudget) break;
						shown += 1;
					}
					items.push(item);
				}
				return items;
			}, [renderItems, choiceBudget]);
			const displayedChoiceCount = displayedItems.reduce((count, item) => count + (item.kind === "choice" ? 1 : 0), 0);
			const favoriteCount = (0, react.useMemo)(() => choices.filter((choice) => favorites.includes(choice.key)).length, [choices, favorites]);
			const recentCount = (0, react.useMemo)(() => choices.filter((choice) => recents.includes(choice.key)).length, [choices, recents]);
			const previousChoice = choices.find((choice) => choice.provider.id === previousSelection?.provider && choice.model.id === previousSelection?.model);
			const hasFilters = query !== "" || providerId !== null || quickFilter !== "all" || capability !== "all" || sort !== "recommended";
			const show = (0, react.useCallback)((nextView = "models") => {
				if (!available || locked) return false;
				returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
				setOpen(true);
				setView(nextView);
				setQuery("");
				setProviderId(null);
				setQuickFilter("all");
				setCursor(0);
				setError(null);
				load();
				return true;
			}, [
				available,
				load,
				locked
			]);
			const close = (0, react.useCallback)((force = false) => {
				if (!force && leaveGuardRef.current !== null && !leaveGuardRef.current()) return false;
				setOpen(false);
				setError(null);
				return true;
			}, []);
			const changeView = (next) => {
				if (next === view) return true;
				if (!((view === "config" || view === "catalog") && (next === "config" || next === "catalog")) && leaveGuardRef.current !== null && !leaveGuardRef.current()) return false;
				setView(next);
				setError(null);
				return true;
			};
			const resetFilters = () => {
				setQuery("");
				setProviderId(null);
				setQuickFilter("all");
				setCapability("all");
				setSort("recommended");
				setCollapsedGroups(/* @__PURE__ */ new Set());
			};
			(0, react.useEffect)(() => {
				const next = snapshot.current;
				if (next === null) return;
				const last = lastSelectionRef.current;
				if (last !== null && (last.provider !== next.provider || last.model !== next.model)) setPreviousSelection({ ...last });
				lastSelectionRef.current = { ...next };
			}, [snapshot.current]);
			(0, react.useEffect)(() => {
				if (!open || view !== "models") return;
				const frame = requestAnimationFrame(() => searchRef.current?.focus());
				return () => cancelAnimationFrame(frame);
			}, [open, view]);
			const activate = (0, react.useCallback)(async (selection, closeAfter = true) => {
				if (locked || !available || selectingRef.current || snapshot.status === "selecting") return false;
				if (leaveGuardRef.current !== null && !leaveGuardRef.current()) return false;
				const choice = choices.find((item) => item.provider.id === selection.provider && item.model.id === selection.model);
				if (choice === void 0) {
					setError(t("quick.unavailable"));
					return false;
				}
				selectingRef.current = true;
				setSelectionBusy(true);
				setError(null);
				try {
					if (mayNeedReasoningCompatibility(choice.provider.id, choice.model.id, choice.model.name)) {
						if ((await ensureSelectionCompatibility(api, choice.provider.id, choice.model.id)).length > 0) load();
					}
					if (selection.reasoningEffort !== void 0 && !choice.model.reasoning?.efforts.some((effort) => effort.id === selection.reasoningEffort)) {
						if (await ensureSelectionReasoning(api, selection.provider, selection.model)) load();
					}
					const outcome = await select({ ...selection });
					if (outcome?.ok !== true) {
						const reason = outcome?.error?.message ?? "";
						setError(reason === "" ? t("palette.selectFailed") : t("palette.selectFailedReason", { message: reason }));
						return false;
					}
					setRecents(pushRecent(recents, choice.key));
					if (closeAfter) close(true);
					return true;
				} catch (cause) {
					setError(t("palette.selectFailedReason", { message: messageOf(cause) }));
					return false;
				} finally {
					selectingRef.current = false;
					setSelectionBusy(false);
				}
			}, [
				locked,
				available,
				snapshot.status,
				choices,
				api,
				load,
				select,
				recents,
				setRecents,
				close,
				t
			]);
			const choose = (choice) => activate(choice.selection);
			const chooseEffort = (value) => snapshot.current === null ? void 0 : activate({
				provider: snapshot.current.provider,
				model: snapshot.current.model,
				...value === "" ? {} : { reasoningEffort: value }
			}, false);
			(0, react.useEffect)(() => {
				const onKeyDown = (event) => {
					if (event.isComposing) return;
					if (event.altKey && event.shiftKey && !event.ctrlKey && !event.metaKey) {
						if (event.key.toLocaleLowerCase() === "m") {
							event.preventDefault();
							if (!event.repeat && previousSelection !== null) activate(previousSelection);
							return;
						}
						const slot = /^Digit([1-3])$/u.exec(event.code);
						if (slot !== null && quickProfiles[Number(slot[1]) - 1] !== void 0) {
							event.preventDefault();
							if (!event.repeat) activate(quickProfiles[Number(slot[1]) - 1].selection);
							return;
						}
					}
					if (event.altKey && !event.ctrlKey && !event.metaKey && event.key.toLocaleLowerCase() === "m") {
						event.preventDefault();
						if (event.repeat) return;
						if (open) close();
						else show();
						return;
					}
					if (!open) return;
					if (event.key === "Escape") {
						event.preventDefault();
						close();
						return;
					}
					if (event.key === "Tab" && dialogRef.current !== null) {
						const controls = [...dialogRef.current.querySelectorAll("button, input, select, textarea, a[href], summary, [tabindex]")].filter((element) => element.tabIndex >= 0 && !element.matches(":disabled") && element.getClientRects().length > 0);
						const first = controls[0];
						const last = controls[controls.length - 1];
						if (event.shiftKey && document.activeElement === first) {
							event.preventDefault();
							last?.focus();
						} else if (!event.shiftKey && document.activeElement === last) {
							event.preventDefault();
							first?.focus();
						}
						return;
					}
					if (view !== "models" || event.target !== searchRef.current) return;
					if (event.key === "ArrowDown") {
						event.preventDefault();
						setCursor((value) => Math.min(value + 1, Math.max(0, rows.length - 1)));
						return;
					}
					if (event.key === "ArrowUp") {
						event.preventDefault();
						setCursor((value) => Math.max(0, value - 1));
						return;
					}
					if (event.key === "Enter" && rows[cursor] !== void 0) {
						event.preventDefault();
						choose(rows[cursor]);
					}
				};
				window.addEventListener("keydown", onKeyDown);
				return () => window.removeEventListener("keydown", onKeyDown);
			}, [
				open,
				locked,
				available,
				rows,
				cursor,
				view,
				activate,
				previousSelection,
				quickProfiles,
				close,
				show
			]);
			(0, react.useEffect)(() => {
				setCursor(0);
				setResultLimit(RESULT_PAGE_SIZE);
			}, [
				query,
				providerId,
				quickFilter,
				capability,
				sort
			]);
			(0, react.useEffect)(() => {
				setCursor((value) => Math.min(value, Math.max(0, rows.length - 1)));
			}, [rows.length]);
			(0, react.useEffect)(() => {
				rowRefs.current[cursor]?.scrollIntoView({ block: "nearest" });
			}, [cursor]);
			const currentLabel = current?.model.name ?? snapshot.current?.model ?? t("trigger.fallback");
			const providerLabel = current === void 0 ? snapshot.current?.provider : current.provider.id === "dsh-free-models" ? t("palette.freeLaneName") : current.provider.name;
			const currentReasoning = current?.model.reasoning;
			const currentEffort = snapshot.current?.reasoningEffort ?? currentReasoning?.defaultEffort ?? "";
			const reasoningOptions = (currentReasoning?.efforts ?? []).filter((effort) => effort.id !== "").slice().sort((left, right) => {
				const leftIndex = REASONING_LEVELS.indexOf(left.id);
				const rightIndex = REASONING_LEVELS.indexOf(right.id);
				return (leftIndex < 0 ? REASONING_LEVELS.length : leftIndex) - (rightIndex < 0 ? REASONING_LEVELS.length : rightIndex);
			});
			const hasEffortControl = snapshot.current !== null && reasoningOptions.length > 0;
			const [badges, setBadges] = (0, react.useState)(/* @__PURE__ */ new Map());
			const badgeTargetsKey = JSON.stringify(displayedItems.reduce((targets, item) => {
				if (item.kind === "choice") targets.push([item.choice.provider.id, item.choice.model.id]);
				return targets;
			}, []).sort());
			(0, react.useEffect)(() => {
				if (!open || view !== "models") return;
				const controller = new AbortController();
				const targets = /* @__PURE__ */ new Map();
				for (const [provider, model] of JSON.parse(badgeTargetsKey)) targets.set(provider, [...targets.get(provider) ?? [], model]);
				(async () => {
					const next = /* @__PURE__ */ new Map();
					for (const [provider, models] of targets) {
						if (controller.signal.aborted) return;
						try {
							for (let offset = 0; offset < models.length; offset += 100) {
								const resolved = await resolveProviderModels({
									provider,
									models: models.slice(offset, offset + 100)
								}, controller.signal);
								for (const model of resolved) next.set(choiceKey(provider, model.id), {
									context: model.contextWindow,
									output: model.maxTokens,
									image: model.input?.includes("image") === true,
									free: model.id.toLocaleLowerCase().endsWith(":free")
								});
							}
						} catch (cause) {
							if (!controller.signal.aborted) console.warn("[dsh-model-palette] model metadata unavailable", cause);
						}
					}
					if (!controller.signal.aborted) setBadges(next);
				})();
				return () => controller.abort();
			}, [
				open,
				view,
				badgeTargetsKey,
				snapshot.groups
			]);
			(0, react.useEffect)(() => {
				if (!open) return;
				const origin = returnFocusRef.current;
				return () => origin?.focus();
			}, [open]);
			(0, react.useEffect)(() => {
				if (!open) return;
				let cancelled = false;
				resolveProviderStatus(api).then((status) => {
					if (!cancelled) setCredentialStatus(status);
				}).catch((cause) => {
					console.warn("[dsh-model-palette] provider status unavailable", cause);
				});
				return () => {
					cancelled = true;
				};
			}, [open, api]);
			(0, react.useEffect)(() => {
				try {
					localStorage.setItem(FAMILY_MODE_KEY, familyMode ? "on" : "off");
				} catch {}
			}, [familyMode]);
			const providerStatus = (0, react.useMemo)(() => withCatalogFailures(credentialStatus, snapshot.failures), [credentialStatus, snapshot.failures]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dmp-launcher",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "dmp-trigger",
						disabled: selectionDisabled,
						onClick: () => show(),
						title: `${currentLabel}${providerLabel === void 0 ? "" : ` · ${providerLabel}`} · Alt+M`,
						"aria-label": t("trigger.aria"),
						"aria-keyshortcuts": "Alt+M",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dmp-trigger-icon",
								"aria-hidden": "true",
								children: "⌘"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dmp-trigger-model",
								children: currentLabel
							}),
							providerLabel !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "dmp-trigger-provider",
								children: ["· ", providerLabel]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("kbd", { children: "Alt M" })
						]
					}),
					previousSelection !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dmp-back-switch",
						disabled: selectionDisabled || previousChoice === void 0,
						title: t("quick.switchBackHint", { model: previousChoice?.model.name ?? previousSelection.model }),
						"aria-label": t("quick.switchBack", { model: previousChoice?.model.name ?? previousSelection.model }),
						"aria-keyshortcuts": "Alt+Shift+M",
						onClick: () => void activate(previousSelection),
						children: "↶"
					}),
					quickProfiles.slice(0, 3).map((profile, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dmp-quick-chip",
						"aria-keyshortcuts": `Alt+Shift+${index + 1}`,
						disabled: selectionDisabled || !choices.some((choice) => choice.provider.id === profile.selection.provider && choice.model.id === profile.selection.model),
						title: `${profile.selection.provider} / ${profile.selection.model} · ${profile.selection.reasoningEffort ?? t("palette.providerDefault")} · Alt Shift ${index + 1}`,
						onClick: () => void activate(profile.selection),
						children: profile.name
					}, profile.id)),
					!open && error !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: "dmp-launcher-error",
						role: "alert",
						children: [error, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": t("quick.dismissError"),
							onClick: () => setError(null),
							children: "×"
						})]
					}),
					!locked && available && hasEffortControl && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SeatEffortPopover, {
						value: currentEffort,
						options: reasoningOptions,
						defaultLabel: t("palette.providerDefault"),
						label: t("palette.effort"),
						disabled: selectionDisabled,
						onChange: (value) => void chooseEffort(value)
					}),
					open && (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dmp-overlay",
						role: "presentation",
						onMouseDown: (event) => {
							if (event.target === event.currentTarget) close();
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
							ref: dialogRef,
							className: "dmp-dialog",
							role: "dialog",
							"aria-modal": "true",
							"aria-label": t(view === "models" ? "palette.title" : view === "media" ? "media.title" : view === "catalog" ? "config.templateTitle" : view === "config" ? "config.title" : view === "quick" ? "quick.title" : "relay.title"),
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
									className: "dmp-header",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", { children: t(view === "models" ? "palette.title" : view === "media" ? "media.title" : view === "catalog" ? "config.templateTitle" : view === "config" ? "config.title" : view === "quick" ? "quick.title" : "relay.title") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: view === "models" ? `${choices.length} ${t("palette.models")} · ${t("palette.shortcut")}` : view === "catalog" ? t("config.templateHint") : t(view === "media" ? "media.subtitle" : view === "config" ? "config.subtitle" : view === "quick" ? "quick.subtitle" : "relay.subtitle") })] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: "dmp-close",
										onClick: () => close(),
										"aria-label": t("palette.close"),
										children: "×"
									})]
								}),
								view === "models" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dmp-search-wrap",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
											className: "dmp-search-icon",
											viewBox: "0 0 15 15",
											width: "15",
											height: "15",
											"aria-hidden": "true",
											focusable: "false",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
												cx: "6.5",
												cy: "6.5",
												r: "4.6",
												fill: "none",
												stroke: "currentColor",
												strokeWidth: "1.6"
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("line", {
												x1: "10.2",
												y1: "10.2",
												x2: "13.6",
												y2: "13.6",
												stroke: "currentColor",
												strokeWidth: "1.9",
												strokeLinecap: "round"
											})]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											ref: searchRef,
											value: query,
											onChange: (event) => setQuery(event.currentTarget.value),
											placeholder: t("palette.search"),
											"aria-label": t("palette.search"),
											title: t("palette.searchHint")
										}),
										query !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setQuery(""),
											"aria-label": t("palette.clear"),
											children: "×"
										})
									]
								}),
								view === "models" && query === "" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dmp-search-help",
									children: t("palette.searchHint")
								}),
								view === "models" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dmp-model-filters",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [t("palette.capability"), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
											value: capability,
											onChange: (event) => setCapability(event.currentTarget.value),
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: "all",
													children: t("palette.capabilityAll")
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: "reasoning",
													children: t("palette.capabilityReasoning")
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: "free",
													children: t("palette.capabilityFree")
												})
											]
										})] }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", { children: [t("palette.sort"), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
											value: sort,
											onChange: (event) => setSort(event.currentTarget.value),
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: "recommended",
													children: t("palette.sortRecommended")
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: "name",
													children: t("palette.sortName")
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
													value: "provider",
													children: t("palette.sortProvider")
												})
											]
										})] }),
										hasFilters && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: "dmp-reset-filters",
											onClick: resetFilters,
											children: t("palette.resetFilters")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: `dmp-family-mode${familyMode ? " is-on" : ""}`,
											"aria-pressed": familyMode,
											title: t("palette.familyModeHint"),
											onClick: () => setFamilyMode((current) => !current),
											children: t("palette.familyMode")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											role: "status",
											children: t("palette.resultCount", { count: rows.length })
										})
									]
								}),
								(error !== null || view === "models" && snapshot.error !== null) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dmp-error",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: error ?? snapshot.error }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: load,
										children: t("palette.retry")
									})]
								}),
								providerRefresh?.phase === "ok" && providerRefresh.note !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dmp-status",
									role: "status",
									children: providerRefresh.note
								}),
								laneQueryOptions !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dmp-prune-card",
									role: "dialog",
									"aria-label": t("palette.queryPrefTitle"),
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "dmp-prune-head",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("palette.queryPrefTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setLaneQueryOptions(null),
												"aria-label": t("palette.close"),
												children: "×"
											})]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("palette.queryPrefHint") }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "dmp-prune-row as-toggle",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
												type: "button",
												className: laneQueryOptions.stale ? "is-on" : "",
												onClick: () => setLaneQueryOptions((current) => current === null ? current : {
													...current,
													stale: !current.stale
												}),
												children: [t("palette.queryPrefStale"), laneQueryOptions.stale ? " ✓" : ""]
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
												type: "button",
												className: laneQueryOptions.nonReasoning ? "is-on" : "",
												onClick: () => setLaneQueryOptions((current) => current === null ? current : {
													...current,
													nonReasoning: !current.nonReasoning
												}),
												children: [t("palette.queryPrefNonReasoning"), laneQueryOptions.nonReasoning ? " ✓" : ""]
											})]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "dmp-prune-foot",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setLaneQueryOptions(null),
												children: t("palette.cancel")
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: "dmp-media-primary",
												onClick: () => {
													if (laneQueryOptions !== null) runLaneRefresh({
														excludeStale: laneQueryOptions.stale,
														excludeNonReasoning: laneQueryOptions.nonReasoning
													});
												},
												children: t("palette.queryRun")
											})]
										})
									]
								}),
								prunePrompt !== null && (prunePrompt.missing.length > 0 || prunePrompt.unsupported.length > 0) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dmp-prune-card",
									role: "dialog",
									"aria-label": t("palette.pruneTitle"),
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "dmp-prune-head",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t("palette.pruneTitle") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setPrunePrompt(null),
												"aria-label": t("palette.close"),
												children: "×"
											})]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", { children: t("palette.pruneHint") }),
										prunePrompt.missing.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "dmp-prune-row",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", { children: t("palette.pruneMissing", { count: prunePrompt.missing.length }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: laneModelNames(prunePrompt.missing, snapshot) })] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => void confirmPrune(prunePrompt.missing),
												children: t("palette.pruneDelete")
											})]
										}),
										prunePrompt.unsupported.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "dmp-prune-row",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", { children: t("palette.pruneUnsupported", { count: prunePrompt.unsupported.length }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: laneModelNames(prunePrompt.unsupported, snapshot) })] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => void confirmPrune(prunePrompt.unsupported),
												children: t("palette.pruneDelete")
											})]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: "dmp-prune-foot",
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: "dmp-media-primary",
												onClick: () => setPrunePrompt(null),
												children: t("palette.pruneKeepAll")
											})
										})
									]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dmp-body",
									style: { gridTemplateColumns: `${railWidth}px 5px minmax(0, 1fr)` },
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("nav", {
											className: "dmp-providers",
											"aria-label": t("palette.providers"),
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "dmp-rail-scroll",
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
														className: "dmp-provider-group-label",
														children: t("palette.sectionModels")
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
														type: "button",
														className: view === "models" && providerId === null && quickFilter === "all" ? "is-active" : "",
														onClick: () => {
															if (changeView("models")) resetFilters();
														},
														children: [
															/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																className: "dmp-rail-icon",
																"aria-hidden": "true",
																children: "☰"
															}),
															/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("palette.allModels") }),
															/* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: choices.length })
														]
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
														className: `dmp-provider-item is-free-lane${view === "models" && providerId === "dsh-free-models" ? " is-selected" : ""}`,
														children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
															type: "button",
															className: `dmp-rail-free-lane${view === "models" && providerId === "dsh-free-models" ? " is-active" : ""}`,
															onClick: () => {
																if (changeView("models")) {
																	setProviderId("dsh-free-models");
																	setQuickFilter("all");
																}
															},
															title: t("palette.freeLaneHint"),
															children: [
																/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																	className: "dmp-rail-icon",
																	children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ProviderIcon, {
																		id: "free",
																		size: 14,
																		color: accentOf("dsh-free-models")
																	})
																}),
																/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("palette.freeLaneName") }),
																/* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: freeLaneGroup?.models.length ?? 0 }),
																/* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", {
																	className: "dmp-rail-free",
																	children: "FREE"
																})
															]
														}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
															type: "button",
															className: `dmp-provider-refresh${providerRefresh?.id === "dsh-free-models" && providerRefresh.phase === "busy" ? " is-busy" : providerRefresh?.id === "dsh-free-models" && providerRefresh.phase === "ok" ? " is-done" : ""}`,
															disabled: selectionDisabled || providerRefresh?.id === "dsh-free-models" && providerRefresh.phase === "busy",
															title: t("palette.freeRefresh", { provider: t("palette.freeLaneName") }),
															"aria-label": t("palette.freeRefresh", { provider: t("palette.freeLaneName") }),
															onClick: () => {
																if (freeLaneGroup !== void 0) refreshProviderFreeModels(freeLaneGroup);
															},
															children: "⟳"
														})]
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
														type: "button",
														className: view === "models" && providerId === null && quickFilter === "favorites" ? "is-active" : "",
														onClick: () => {
															if (changeView("models")) {
																setProviderId(null);
																setQuickFilter("favorites");
															}
														},
														children: [
															/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																className: "dmp-rail-icon",
																"aria-hidden": "true",
																children: "★"
															}),
															/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("palette.favorites") }),
															/* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: favoriteCount })
														]
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
														type: "button",
														className: view === "models" && providerId === null && quickFilter === "recents" ? "is-active" : "",
														onClick: () => {
															if (changeView("models")) {
																setProviderId(null);
																setQuickFilter("recents");
															}
														},
														children: [
															/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																className: "dmp-rail-icon",
																"aria-hidden": "true",
																children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
																	viewBox: "0 0 12 12",
																	width: "12",
																	height: "12",
																	focusable: "false",
																	children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
																		cx: "6",
																		cy: "6",
																		r: "4.6",
																		fill: "none",
																		stroke: "currentColor",
																		strokeWidth: "1.4"
																	}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
																		d: "M6 3.6V6l1.8 1.4",
																		fill: "none",
																		stroke: "currentColor",
																		strokeWidth: "1.4",
																		strokeLinecap: "round"
																	})]
																})
															}),
															/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("palette.recents") }),
															/* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: recentCount })
														]
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { className: "dmp-provider-divider" }),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
														className: "dmp-provider-group-label",
														children: t("palette.configuredProviders")
													}),
													providers.filter((provider) => provider.id !== "dsh-free-models").map((provider) => {
														const refreshable = providerHasFreeModels(provider.id, provider.models.map((model) => model.id));
														const refreshState = providerRefresh?.id === provider.id ? providerRefresh : null;
														const status = providerStatus[provider.id];
														const inUse = snapshot.current?.provider === provider.id;
														return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
															className: "dmp-provider-item",
															children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
																type: "button",
																className: view === "models" && providerId === provider.id ? "is-active" : "",
																onClick: () => {
																	if (changeView("models")) {
																		setProviderId(provider.id);
																		setQuickFilter("all");
																	}
																},
																title: [
																	`${provider.name} · ${provider.id}`,
																	inUse ? t("palette.statusCurrent") : "",
																	status?.credential === "missing" ? t("palette.statusMissingKey") : "",
																	status?.error === void 0 ? "" : `${t("palette.statusError")}: ${status.error}`
																].filter(Boolean).join(" · "),
																children: [
																	/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																		className: "dmp-rail-icon",
																		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ProviderIcon, {
																			id: providerMeta(provider.id).icon,
																			size: 14,
																			color: accentOf(provider.id)
																		})
																	}),
																	/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: provider.name }),
																	status?.error !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																		className: "dmp-rail-status is-error",
																		"aria-hidden": "true",
																		children: "!"
																	}),
																	status?.error === void 0 && status?.credential === "missing" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																		className: "dmp-rail-status is-warn",
																		"aria-hidden": "true",
																		children: "!"
																	}),
																	inUse && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																		className: "dmp-rail-inuse",
																		"aria-hidden": "true"
																	}),
																	/* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: provider.models.length })
																]
															}), refreshable && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
																type: "button",
																className: `dmp-provider-refresh${refreshState?.phase === "busy" ? " is-busy" : refreshState?.phase === "ok" ? " is-done" : ""}`,
																disabled: selectionDisabled || refreshState?.phase === "busy",
																title: t("palette.freeRefresh", { provider: provider.name }),
																"aria-label": t("palette.freeRefresh", { provider: provider.name }),
																onClick: () => void refreshProviderFreeModels(provider),
																children: "⟳"
															})]
														}, provider.id);
													})
												]
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "dmp-rail-tools",
												role: "group",
												"aria-label": t("palette.sectionTools"),
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
														type: "button",
														className: view === "config" ? " is-active" : "",
														onClick: () => changeView("config"),
														title: t("config.nav"),
														children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
															"aria-hidden": "true",
															children: "⚙"
														}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: t("config.navShort") })]
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
														type: "button",
														className: view === "catalog" ? " is-active" : "",
														onClick: () => changeView("catalog"),
														title: t("palette.navCatalog"),
														children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
															"aria-hidden": "true",
															children: "＋"
														}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: t("palette.navCatalogShort") })]
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
														type: "button",
														className: view === "relay" ? " is-active" : "",
														onClick: () => changeView("relay"),
														title: t("relay.nav"),
														children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
															"aria-hidden": "true",
															children: "↗"
														}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: t("relay.navShort") })]
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
														type: "button",
														className: view === "media" ? " is-active" : "",
														onClick: () => changeView("media"),
														title: t("media.nav"),
														children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
															"aria-hidden": "true",
															children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
																viewBox: "0 0 12 12",
																width: "13",
																height: "13",
																focusable: "false",
																children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
																	d: "M2 2h3.4v3.4H2V2Zm4.6 0H10v3.4H6.6V2ZM2 6.6h3.4V10H2V6.6Zm4.6 0H10V10H6.6V6.6Z",
																	fill: "currentColor"
																})
															})
														}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: t("media.navShort") })]
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
														type: "button",
														className: view === "quick" ? " is-active" : "",
														onClick: () => changeView("quick"),
														title: t("quick.nav"),
														children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
															"aria-hidden": "true",
															children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
																viewBox: "0 0 12 12",
																width: "13",
																height: "13",
																focusable: "false",
																children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
																	d: "M7 1.5 2.8 6.8h2.6L4.9 10.5l4.3-5.3H6.6L7 1.5Z",
																	fill: "currentColor"
																})
															})
														}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: t("quick.navShort") })]
													})
												]
											})]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: "dmp-rail-resizer",
											role: "separator",
											"aria-orientation": "vertical",
											"aria-label": t("palette.railResize"),
											title: t("palette.railResizeHint"),
											onPointerDown: onRailResizeStart,
											onPointerMove: onRailResizeMove,
											onPointerUp: onRailResizeEnd,
											onPointerCancel: onRailResizeEnd,
											onDoubleClick: () => setRailWidth(RAIL_WIDTH_DEFAULT)
										}),
										view === "quick" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(QuickProfilesPanel, {
											profiles: quickProfiles,
											current: snapshot.current,
											choices,
											busy: selectionDisabled,
											onChange: setQuickProfiles,
											onActivate: (selection) => void activate(selection),
											onReload: load,
											t
										}) : view === "media" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MediaPanel, { t }) : view === "config" || view === "catalog" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfigPanel, {
											api,
											isLoopback,
											mode: view,
											onSwitchMode: (next) => changeView(next),
											onLeaveGuardChange: registerLeaveGuard,
											t
										}) : view === "relay" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(RelayPanel, {
											onOpenConfig: () => changeView("config"),
											t
										}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("main", {
											className: "dmp-results",
											children: [
												(() => {
													const selectedProvider = providerId === null ? void 0 : snapshot.groups.find((group) => group.id === providerId);
													if (selectedProvider === void 0) return null;
													const displayName = selectedProvider.id === "dsh-free-models" ? t("palette.freeLaneName") : selectedProvider.name;
													const refreshable = providerHasFreeModels(selectedProvider.id, selectedProvider.models.map((model) => model.id));
													const refreshState = providerRefresh?.id === selectedProvider.id ? providerRefresh : null;
													if (!refreshable) return null;
													return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
														className: "dmp-provider-header",
														style: { "--dmp-provider": accentOf(selectedProvider.id) },
														children: [
															/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																className: "dmp-rail-icon",
																children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ProviderIcon, {
																	id: providerMeta(selectedProvider.id).icon,
																	size: 14,
																	color: accentOf(selectedProvider.id)
																})
															}),
															/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: displayName }),
															/* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: selectedProvider.models.length }),
															/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
																type: "button",
																className: `dmp-provider-header-refresh${refreshState?.phase === "busy" ? " is-busy" : refreshState?.phase === "ok" ? " is-done" : ""}`,
																disabled: selectionDisabled || refreshState?.phase === "busy",
																title: t("palette.freeRefresh", { provider: displayName }),
																onClick: () => void refreshProviderFreeModels(selectedProvider),
																children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																	"aria-hidden": "true",
																	children: "⟳"
																}), refreshState?.phase === "busy" ? t("palette.freeRefreshRunning") : t("palette.freeRefreshShort")]
															})
														]
													});
												})(),
												snapshot.status === "loading" && results.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
													className: "dmp-empty",
													children: t("palette.loading")
												}),
												snapshot.status !== "loading" && results.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
													className: "dmp-empty",
													children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("palette.empty") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: resetFilters,
														children: t("palette.resetFilters")
													})]
												}),
												(() => {
													let choiceIndex = 0;
													return displayedItems.map((item) => {
														if (item.kind === "header") {
															const collapsed = collapsedGroups.has(item.group.provider.id);
															const isFreeLane = item.group.provider.id === "dsh-free-models";
															const accent = accentOf(item.group.provider.id);
															return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
																className: `dmp-group-header${collapsed ? " is-collapsed" : ""}`,
																style: { "--dmp-provider": accent },
																children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
																	type: "button",
																	onClick: () => toggleGroupCollapsed(item.group.provider.id),
																	"aria-expanded": !collapsed,
																	children: [
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																			className: "dmp-rail-icon",
																			children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ProviderIcon, {
																				id: providerMeta(item.group.provider.id).icon,
																				size: 13,
																				color: accent
																			})
																		}),
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: isFreeLane ? t("palette.freeLaneName") : item.group.provider.name }),
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: item.group.choices.length }),
																		isFreeLane && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", {
																			className: "dmp-rail-free",
																			children: "FREE"
																		}),
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
																			className: "dmp-group-chevron",
																			viewBox: "0 0 10 6",
																			width: "10",
																			height: "6",
																			"aria-hidden": "true",
																			focusable: "false",
																			children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
																				d: "M1 1.2 5 5.2 9 1.2",
																				fill: "none",
																				stroke: "currentColor",
																				strokeWidth: "1.6",
																				strokeLinecap: "round",
																				strokeLinejoin: "round"
																			})
																		})
																	]
																})
															}, `header:${item.group.provider.id}`);
														}
														if (item.kind === "family") {
															const accent = accentOf(item.family.choices[0].provider.id);
															return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
																className: "dmp-family-header",
																style: { "--dmp-provider": accent },
																children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
																	type: "button",
																	onClick: () => toggleFamily(item.family.key),
																	"aria-expanded": true,
																	children: [
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																			className: "dmp-family-dot",
																			"aria-hidden": "true"
																		}),
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: item.family.name }),
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: t("palette.familyRoutes", { count: item.family.providerCount }) }),
																		/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																			className: "dmp-family-collapse",
																			children: t("palette.familyCollapse")
																		})
																	]
																})
															}, `family:${item.family.key}`);
														}
														const choice = item.choice;
														const family = item.family;
														const index = choiceIndex++;
														const isCurrent = snapshot.current?.provider === choice.provider.id && snapshot.current.model === choice.model.id;
														const isFavorite = favorites.includes(choice.key);
														const isRecent = recents.includes(choice.key);
														const isFree = isFreeChoice(choice.provider.id, choice.model.id);
														const collapsible = family !== void 0 && family.providerCount > 1;
														const expanded = collapsible && expandedFamilies.has(family.key);
														const isPreferred = collapsible && family.preferredKey === choice.key;
														return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
															className: `dmp-result${index === cursor ? " is-cursor" : ""}${isCurrent ? " is-current" : ""}${collapsible && !expanded ? " is-family" : ""}`,
															style: { "--dmp-provider": accentOf(choice.provider.id) },
															onMouseEnter: () => setCursor(index),
															children: [
																/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
																	ref: (node) => {
																		rowRefs.current[index] = node;
																	},
																	type: "button",
																	className: "dmp-result-select",
																	disabled: selectionDisabled,
																	onClick: () => void choose(choice),
																	children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
																		className: "dmp-result-main",
																		children: [
																			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
																				className: "dmp-result-title",
																				children: [
																					choice.model.name,
																					(() => {
																						const badge = badges.get(choice.key);
																						return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
																							className: "dmp-result-badges",
																							children: [
																								isFree && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", {
																									className: "is-free",
																									children: "free"
																								}),
																								badge?.image && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", {
																									title: "vision",
																									children: "👁"
																								}),
																								badge?.context !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", { children: formatTokenCount(badge.context) }),
																								badge?.output !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("em", { children: ["↩", formatTokenCount(badge.output)] }),
																								collapsible && !expanded && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", {
																									className: "is-family",
																									title: t("palette.familyHint"),
																									children: t("palette.familyRoutes", { count: family.providerCount })
																								})
																							]
																						});
																					})(),
																					isPreferred && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", {
																						className: "is-preferred",
																						children: t("palette.preferred")
																					}),
																					isCurrent && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", { children: t("palette.current") }),
																					isRecent && !isCurrent && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", { children: t("palette.recent") })
																				]
																			}),
																			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
																				className: "dmp-result-meta",
																				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: choice.provider.id === "dsh-free-models" ? t("palette.freeLaneName") : choice.provider.name }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: choice.model.id })]
																			}),
																			choice.model.description !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																				className: "dmp-result-description",
																				children: choice.model.description
																			})
																		]
																	}), choice.model.reasoning !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																		className: "dmp-reasoning",
																		title: t("palette.capabilityReasoning"),
																		children: "R"
																	})]
																}),
																collapsible && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
																	type: "button",
																	className: `dmp-pin${isPreferred ? " is-active" : ""}`,
																	title: t(isPreferred ? "palette.clearPreferred" : "palette.preferRoute"),
																	"aria-label": t(isPreferred ? "palette.clearPreferred" : "palette.preferRoute"),
																	"aria-pressed": isPreferred,
																	onClick: () => setPreferred(togglePreferred(preferred, family.key, choice.key)),
																	children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
																		viewBox: "0 0 12 12",
																		width: "11",
																		height: "11",
																		"aria-hidden": "true",
																		focusable: "false",
																		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
																			d: "M3.1 1.4h1.1v9.2H3.1V1.4Zm2 0.6h5.3L9.3 4.3l1.1 2.3H5.1V2Z",
																			fill: "currentColor"
																		})
																	})
																}),
																collapsible && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
																	type: "button",
																	className: `dmp-family-toggle${expanded ? " is-open" : ""}`,
																	title: t(expanded ? "palette.familyCollapse" : "palette.familyExpand"),
																	"aria-label": t(expanded ? "palette.familyCollapse" : "palette.familyExpand"),
																	"aria-expanded": expanded,
																	onClick: () => toggleFamily(family.key),
																	children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
																		viewBox: "0 0 10 6",
																		width: "10",
																		height: "6",
																		"aria-hidden": "true",
																		focusable: "false",
																		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
																			d: "M1 1.2 5 5.2 9 1.2",
																			fill: "none",
																			stroke: "currentColor",
																			strokeWidth: "1.6",
																			strokeLinecap: "round",
																			strokeLinejoin: "round"
																		})
																	})
																}),
																/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
																	type: "button",
																	className: `dmp-star${isFavorite ? " is-favorite" : ""}`,
																	title: t(isFavorite ? "favorite.remove" : "favorite.add"),
																	"aria-label": t(isFavorite ? "favorite.remove" : "favorite.add"),
																	onClick: () => setFavorites(toggleFavorite(favorites, choice.key)),
																	children: "★"
																})
															]
														}, choice.key);
													});
												})(),
												displayedChoiceCount < rows.length && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: "dmp-load-more",
													onClick: () => setResultLimit(Math.max(resultLimit, cursor + 1) + RESULT_PAGE_SIZE),
													children: t("palette.showMore", { count: rows.length - displayedChoiceCount })
												})
											]
										})
									]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("footer", {
									className: "dmp-footer",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "dmp-current",
											style: snapshot.current?.provider === void 0 ? void 0 : { "--dmp-provider": accentOf(snapshot.current.provider) },
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("palette.current") }),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: currentLabel }),
												snapshot.current?.provider !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ProviderIcon, {
													id: providerMeta(snapshot.current.provider).icon,
													size: 14,
													color: accentOf(snapshot.current.provider)
												}),
												providerLabel !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: providerLabel })
											]
										}),
										hasEffortControl && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EffortControl, {
											value: currentEffort,
											options: reasoningOptions,
											defaultLabel: t("palette.providerDefault"),
											label: t("palette.effort"),
											disabled: selectionDisabled,
											onChange: (value) => void chooseEffort(value)
										}),
										snapshot.failures.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: "dmp-failures",
											title: snapshot.failures.map((item) => `${item.name}: ${item.message}`).join("\n"),
											children: [
												t("palette.failures"),
												" (",
												snapshot.failures.length,
												")"
											]
										})
									]
								})
							]
						})
					}), document.body)
				]
			});
		}
		//#endregion
		//#region src/client/locales.ts
		const NS = "dsh-model-palette";
		const zh = {
			"quick.nav": "快捷方案",
			"quick.title": "我的快捷方案",
			"quick.subtitle": "把常用模型与推理档位存成一键切换按钮",
			"quick.description": "先切换到想要的模型与推理档位，再给它起个名字。前三个方案会显示在输入区旁，可用 Alt+Shift+1/2/3 快速调用。方案仅保存在当前浏览器，不包含密钥。",
			"quick.name": "方案名称",
			"quick.namePlaceholder": "例如：写代码、快问、深度思考",
			"quick.saveCurrent": "保存当前搭配",
			"quick.saveName": "保存名称",
			"quick.cancelEdit": "取消改名",
			"quick.refresh": "刷新模型目录",
			"quick.noCurrent": "尚未选择模型",
			"quick.empty": "还没有快捷方案。先给当前搭配起个名字吧。",
			"quick.rename": "改名",
			"quick.updateCurrent": "用当前搭配更新",
			"quick.remove": "删除方案",
			"quick.moveUp": "将“{name}”上移",
			"quick.moveDown": "将“{name}”下移",
			"quick.saved": "已保存“{name}”。同名方案会更新原有搭配。",
			"quick.updated": "已更新“{name}”的模型与推理档位。",
			"quick.deleted": "已删除“{name}”",
			"quick.undo": "撤销删除",
			"quick.restored": "已恢复方案。",
			"quick.nameInvalid": "方案名称需要 1–40 个字符。",
			"quick.nameTaken": "已有同名方案，请换一个名称。",
			"quick.limit": "最多保存 12 个方案，请先删除不再使用的方案。",
			"quick.unavailable": "当前模型目录中找不到这个模型。请刷新目录，或检查供应商配置；已保存的方案会保留。",
			"quick.storageFailed": "浏览器未允许保存方案，请检查此站点的存储权限。",
			"quick.switchBack": "切回上一个模型：{model}",
			"quick.switchBackHint": "切回 {model}，保留当时的推理档位 · Alt+Shift+M",
			"quick.dismissError": "关闭切换错误提示",
			"palette.resetFilters": "重置筛选",
			"palette.searchHint": "搜索小技巧：gpt5 可匹配 GPT-5；免费 推理 可找免费推理模型；@供应商 可限定线路。",
			"transfer.title": "配置备份与批量导入",
			"transfer.hint": "导出已保存的供应商、模型参数、重试规则与同步计划。备份不含密钥、请求头和同步日志；带认证信息或查询参数的 URL 会被移除。",
			"transfer.export": "选择要导出的供应商",
			"transfer.selectAll": "全选",
			"transfer.selectNone": "清空选择",
			"transfer.download": "导出所选（{count}）",
			"transfer.noProviders": "尚无已保存的供应商，可先导入备份。",
			"transfer.file": "导入 JSON 备份（最大 2 MiB）",
			"transfer.preview": "导入预览",
			"transfer.conflict": "同名供应商处理",
			"transfer.skip": "跳过同名",
			"transfer.merge": "合并导入字段",
			"transfer.copy": "创建副本",
			"transfer.action.add": "新增",
			"transfer.action.merge": "合并",
			"transfer.action.skip": "跳过",
			"transfer.previewHint": "仅应用勾选项。合并保留未导入的供应商字段，模型列表以导入内容为准；副本继续引用原凭据名。凭据需要在目标环境单独配置。",
			"transfer.apply": "应用导入（{count}）",
			"transfer.cancel": "取消预览",
			"transfer.imported": "已导入 {count} 个供应商。",
			"transfer.exported": "已导出 {count} 个供应商的已保存配置。",
			"transfer.removed": "已移除以下不可导出的字段，请在目标环境检查：{fields}",
			"transfer.partial": "供应商配置已保存，但附加规则未完成：{error}。请重新加载后检查重试与同步规则。",
			"transfer.tooLarge": "备份文件超过 2 MiB。",
			"palette.capability": "模型类型",
			"palette.capabilityAll": "全部类型",
			"palette.capabilityReasoning": "支持推理",
			"palette.capabilityFree": "免费路由",
			"palette.sort": "排序",
			"palette.sortRecommended": "常用优先",
			"palette.sortName": "模型名称",
			"palette.sortProvider": "供应商名称",
			"palette.resultCount": "{count} 个结果",
			"palette.showMore": "显示更多（剩余 {count}）",
			"trigger.fallback": "选择模型",
			"trigger.aria": "打开模型命令面板",
			"palette.close": "关闭模型命令面板",
			"palette.clear": "清空搜索",
			"palette.providers": "供应商",
			"palette.title": "模型命令面板",
			"palette.search": "搜索模型、模型 ID、供应商或供应商 ID…",
			"palette.allModels": "全部模型",
			"palette.configuredProviders": "已配置供应商",
			"palette.navCatalog": "添加供应商",
			"palette.favorites": "仅看收藏",
			"palette.recents": "最近使用",
			"palette.current": "当前",
			"palette.favorite": "收藏",
			"palette.recent": "最近",
			"palette.models": "个模型",
			"palette.empty": "没有匹配的模型",
			"palette.loading": "正在读取模型目录…",
			"palette.retry": "重试",
			"palette.failures": "部分供应商加载失败",
			"palette.shortcut": "Alt+M 随时打开",
			"palette.providerDefault": "供应商默认",
			"palette.effort": "推理档位",
			"palette.selectFailed": "切换模型失败",
			"palette.selectFailedReason": "切换模型失败：{message}",
			"palette.compatRepairFailed": "无法在切换前修复推理兼容配置：{message}",
			"palette.reasoningEnableFailed": "无法为该模型启用所选推理档位：{message}",
			"palette.freeRefresh": "更新 {provider} 的免费模型目录",
			"palette.freeRefreshShort": "更新免费模型",
			"palette.queryPrefTitle": "查询上游前，选择要过滤的模型",
			"palette.queryPrefHint": "勾选的类别在本次查询结果中不会加入：",
			"palette.queryPrefStale": "过滤陈旧模型（发布超过一年）",
			"palette.queryPrefNonReasoning": "过滤不支持推理的模型",
			"palette.queryRun": "开始查询",
			"palette.cancel": "取消",
			"palette.queryFilteredStale": "已过滤 {count} 个陈旧模型",
			"palette.queryFilteredNonReasoning": "已过滤 {count} 个无推理模型",
			"palette.pruneTitle": "查询完成：以下模型上游已不存在",
			"palette.pruneHint": "这些是以前配置里已有、本次上游查询不到的模型，是否删除？",
			"palette.pruneMissing": "以前配置中有、上游现已下架 · {count} 个",
			"palette.pruneUnsupported": "上游明确拒绝路由 · {count} 个",
			"palette.pruneDelete": "删除",
			"palette.pruneKeepAll": "全部保留",
			"palette.freeRefreshRunning": "正在更新…",
			"palette.freeRefreshed": "{provider} 已更新：共 {total} 个免费模型（新增 {added}，移除 {removed}）",
			"palette.freeRefreshFailed": "更新 {provider} 免费模型失败：{message}",
			"palette.freeLaneName": "免费模型",
			"palette.freeLaneHint": "免登录免费线路：Kilo + OpenCode 免密聚合，无需 API Key",
			"palette.familyMode": "合并同名模型",
			"palette.familyModeHint": "把同一模型的多个供应商线路折叠成一行，展开后逐条选择",
			"palette.familyRoutes": "{count} 条线路",
			"palette.familyHint": "同一模型在不同供应商上的线路，展开后可选",
			"palette.familyExpand": "展开线路",
			"palette.familyCollapse": "折叠线路",
			"palette.preferred": "首选",
			"palette.preferRoute": "设为该模型的首选线路",
			"palette.clearPreferred": "取消首选线路",
			"palette.statusMissingKey": "尚未配置 API Key",
			"palette.statusError": "供应商目录加载失败",
			"palette.statusCurrent": "当前使用中",
			"palette.railResize": "调整侧栏宽度",
			"palette.railResizeHint": "拖动调整宽度，双击恢复默认",
			"palette.sectionModels": "模型",
			"palette.sectionTools": "工具",
			"palette.navCatalogShort": "添加",
			"config.navShort": "配置",
			"relay.navShort": "中继",
			"media.navShort": "媒体",
			"quick.navShort": "快捷",
			"favorite.add": "加入收藏",
			"favorite.remove": "取消收藏",
			"config.nav": "模型配置",
			"config.title": "供应商与模型配置",
			"config.subtitle": "编辑线路、密钥、模型容量与兼容参数",
			"config.intro": "直接写入 DSH settings/credentials；模型预置可从 GitHub 在线刷新。",
			"config.reload": "重新读取",
			"config.addProvider": "新增供应商",
			"config.backToConfig": "返回模型配置",
			"config.addProviderClose": "收起新增目录",
			"config.providerSearch": "搜索已配置供应商…",
			"config.providerCount": "{count} 个供应商",
			"config.providerCardMeta": "{count} 个模型 · {protocol}",
			"config.providerRouteMeta": "{count} 个模型 · {protocol}",
			"config.providerGroupMeta": "{routes} 条路由 · {count} 个模型",
			"config.providerFilterLabel": "供应商状态筛选",
			"config.providerFilterAll": "全部",
			"config.providerFilterNeedsKey": "待配密钥",
			"config.providerFilterFreeSync": "免费同步",
			"config.providerSearchEmpty": "没有匹配的供应商",
			"config.freeBadge": "免费同步",
			"config.keyDotConfigured": "密钥已配置",
			"config.keyDotMissing": "密钥未配置",
			"config.keyDotNone": "未声明凭据（目录路由可空）",
			"config.editModel": "展开编辑参数",
			"config.showAllModels": "显示全部 {count} 条模型",
			"config.discardChanges": "放弃更改",
			"config.emptyTitle": "尚未配置任何供应商",
			"config.emptyHint": "从模板目录一键添加 60+ 内置供应商，或手动新建线路。",
			"config.retryFoldOn": "{retries} 次重试",
			"config.retryFoldOff": "未启用",
			"config.freeSyncOnShort": "已开启",
			"config.freeSyncOffShort": "未开启",
			"config.templateTitle": "从模板新增供应商",
			"config.templateSubtitle": "从模板目录选择",
			"config.templateHint": "选择一个模板自动填好端点、协议与密钥引用；OAuth 订阅需在 DSH 官方设置中添加。",
			"config.templateSearch": "搜索模板…",
			"config.templateCustom": "自定义",
			"config.templateSubscription": "订阅（OAuth）",
			"config.templateApiKey": "API 密钥",
			"config.templateOauth": "OAuth 登录 · 由 DSH 官方设置管理",
			"config.templateOauthOnly": "{name} 使用 OAuth 登录，请在 DSH 官方设置的模型页添加。",
			"config.templateModelCount": "{count} 个内置模型",
			"config.templateBlank": "空白供应商",
			"config.templateBlankHint": "手动填写全部配置",
			"config.templateReady": "已按「{name}」模板预填，检查后保存即可。",
			"config.freeSyncTitle": "OpenRouter 免费线路自动同步",
			"config.freeSyncDescription": "每次 DSH 启动与按间隔自动把该线路替换为当前可用的 :free 模型，只显示免费模型。",
			"config.freeSyncToggle": "自动同步",
			"config.freeSyncOn": "开启（启动 + 定时）",
			"config.freeSyncOff": "关闭",
			"config.freeSyncInterval": "同步间隔（小时，0 表示仅启动与手动）",
			"config.freeSyncStartupOnly": "仅在 DSH 启动时同步，也可手动立即同步。",
			"config.freeSyncEnabled": "已开启免费模型自动同步。",
			"config.freeSyncDisabled": "已关闭免费模型自动同步。",
			"config.freeSyncIntervalSaved": "同步间隔已保存为 {hours} 小时。",
			"config.freeSyncRun": "立即同步免费模型",
			"config.freeSyncRunning": "正在同步…",
			"config.freeSyncDone": "同步完成：共 {total} 个免费模型（新增 {added}，移除 {removed}）。",
			"config.freeSyncActive": "自动同步已开启：DSH 启动时与每个间隔自动更新。",
			"config.freeSyncIdle": "自动同步未开启。",
			"config.freeSyncStateOk": "上次同步 {time}：{total} 个模型（+{added} / -{removed}）",
			"config.freeSyncStateAt": "上次尝试 {time}",
			"config.presetContext": "上下文 {value}",
			"config.presetMaxTokens": "输出 {value}",
			"config.unsaved": "有未保存更改",
			"config.discardConfirm": "当前配置尚未保存，确定放弃这些更改吗？",
			"config.duplicateProvider": "复制供应商",
			"config.copyName": "{name} 副本",
			"config.copyReady": "已复制为新供应商草稿；凭据引用已自动分离，请检查后应用。",
			"config.cancelCreate": "取消新增",
			"config.deleteProvider": "删除供应商",
			"config.deleting": "正在删除…",
			"config.deleteConfirm": "确定从用户配置中删除供应商 {provider} 吗？凭据本身不会删除。",
			"config.deleted": "供应商已从用户配置中删除；关联凭据仍保留。",
			"config.done": "已完成",
			"config.namespaceMissing": "当前 DSH 没有加载 llm-pi-ai 配置命名空间。",
			"config.retryNamespaceMissing": "当前 DSH 没有加载模型选择插件的重试配置命名空间。",
			"config.providerTitle": "供应商设置",
			"config.providerDescription": "配置线路名称、端点、协议与凭据引用。",
			"config.providerId": "供应商 ID",
			"config.providerIdInvalid": "供应商 ID 只能使用小写字母、数字和连字符，并且必须以字母或数字开头。",
			"config.providerExists": "该供应商 ID 已存在，请换一个 ID。",
			"config.displayName": "显示名称",
			"config.baseUrl": "Base URL",
			"config.baseUrlRequired": "Base URL 不能为空。",
			"config.protocol": "协议类型",
			"config.protocolRequired": "请选择有效的协议类型。",
			"config.protocolNote": "OpenAI 兼容供应商默认优先 Responses；推理能力不等于 Responses 支持，插件会用真实请求检测并可拆分仅支持 Chat Completions 的模型。",
			"config.anthropicProtocolNote": "Anthropic Messages 使用版本化 Base URL 后的 /v1/messages（配置中的 /v1 + /messages），请求头包含 x-api-key 与 anthropic-version；API key 检查会直接实测这条 wire。",
			"config.protocolComparisonUnsupported": "Responses/Chat 对比仅适用于 OpenAI 兼容线路；Anthropic Messages 请使用 API key 检查。",
			"config.providerDefaultInput": "供应商默认输入",
			"config.inputDshDefault": "使用 DSH 默认（纯文本）",
			"config.credentialRef": "Credential ref",
			"config.credentialRefInvalid": "Credential ref 必须是合法的环境变量名称。",
			"config.apiKey": "API key",
			"config.keyConfigured": "已配置；留空保持不变",
			"config.keyNotConfigured": "输入新的 API key",
			"config.keyInvalid": "API key 只能包含无空格的可打印 ASCII 字符。",
			"config.show": "显示",
			"config.hide": "隐藏",
			"config.loadStoredKey": "读取已存 key",
			"config.revealLoopbackOnly": "查看已存 key 只允许在 127.0.0.1 / localhost 直接访问时使用。",
			"config.revealLocalReady": "本机直连：允许安全查看已存 key",
			"config.revealSuccess": "已从 DSH credentials 读取到输入框；离开或保存后会清空。",
			"config.credentialStatusConfigured": "凭据已配置（{source}）",
			"config.credentialStatusMissing": "凭据未配置",
			"config.probe": "检查连接",
			"config.probing": "正在检查…",
			"config.modelListRead": "读取模型列表",
			"config.modelListReadDone": "已读取 {count} 个模型，请勾选要导入的模型。",
			"config.modelImportTitle": "导入供应商模型列表",
			"config.modelImportSummary": "共 {count} 个 · 已选 {selected} 个",
			"config.modelImportSearch": "搜索模型名称或 ID",
			"config.modelImportHint": "默认不勾选；导入会自动补全容量、输入类型与精确预置。",
			"config.modelImportSelected": "导入选中（{count}）",
			"config.modelImportDone": "已导入 {count} 个模型（新增 {added}，补全 {enriched}，应用预置 {presets}）。",
			"config.templateCatalog": "API 密钥 · 内置目录",
			"config.templateReadyCatalog": "已按「{name}」创建内置目录线路：端点、协议与模型列表来自 DSH 内置目录，填好密钥即可使用。",
			"config.probeSuccess": "连接成功，供应商返回 {count} 个模型。",
			"config.probeSuccessApplied": "连接成功，发现 {count} 个模型；已自动新增 {added} 个、补全 {enriched} 个，并应用 {presets} 个能力预置。点击“应用配置”后生效。",
			"config.openRouterFreeScan": "检查免费模型",
			"config.openRouterFreeScanning": "正在检查免费模型…",
			"config.openRouterFreeScanned": "OpenRouter 实时目录有 {count} 个可用 :free 模型，其中 {unconfigured} 个尚未配置。请在目录中选择要导入的模型。",
			"config.openRouterFreePickerTitle": "OpenRouter 免费模型目录",
			"config.openRouterFreePickerSummary": "共 {count} 个 · 已选 {selected} 个 · 检查于 {checkedAt}",
			"config.openRouterFreeSearch": "搜索模型名称或 ID",
			"config.openRouterFreeSelectVisible": "全选当前结果",
			"config.openRouterFreeSelectNew": "只选未配置",
			"config.openRouterFreeClear": "清空选择",
			"config.openRouterFreeClose": "关闭",
			"config.openRouterFreeConfigured": "已配置",
			"config.openRouterFreeContext": "上下文 {value}",
			"config.openRouterFreeOutput": "最大输出 {value}",
			"config.openRouterFreeEmpty": "没有匹配的免费模型。",
			"config.openRouterFreeImportHint": "默认不勾选；导入只补全缺失能力，不覆盖手工字段，也不会删除未选模型。",
			"config.openRouterFreeImportSelected": "导入选中（{count}）",
			"config.openRouterFreeImported": "已处理 {selected} 个选中模型：新增 {added} 个、补全 {enriched} 个、应用 {presets} 个能力预置，并为 {prefilled} 个推理模型预填推理档位。点击“应用配置”后生效。",
			"config.openRouterFreeReasoning": "支持推理",
			"config.validateApiKey": "验证 API key",
			"config.apiKeyValidating": "正在验证…",
			"config.apiKeyValidationKeyRequired": "请先输入 API key，或确认当前 credential 已配置。",
			"config.apiKeyValidationConfirm": "将使用模型 {model} 按当前协议验证 DSH 运行时 key；如果输入框中有不同的新 key，也会同时验证。请求可能产生少量费用。继续吗？",
			"config.apiKeyValidationDone": "API key 验证完成，请查看下方状态。",
			"config.apiKeyValidationRuntimeTarget": "DSH 运行时凭据（{source}）",
			"config.apiKeyValidationDraftTarget": "输入框中的待保存 key",
			"config.apiKeyValidationDraftResult": "输入框待保存 key",
			"config.apiKeyValidationDraftOnly": "当前尚无 DSH 运行时凭据；只有点击“应用配置”后，对话才会使用这条 key。",
			"config.apiKeyValidationMismatch": "输入框 key 与 DSH 当前运行时凭据不同；对话仍使用运行时凭据。请点击“应用配置”后重新验证。",
			"config.apiKeyValidationScope": "此结果只证明最小流式请求成功；完整会话仍可能因请求体内容、体积、频率或 Cloudflare/WAF 规则被拦截。",
			"config.apiKeyValidationValid": "API key 可用",
			"config.apiKeyValidationInvalid": "API key 无效或未授权",
			"config.apiKeyValidationBlocked": "请求被供应商或网关拒绝",
			"config.apiKeyValidationUnavailable": "API key 可能已识别，但当前不可用",
			"config.apiKeyValidationUnknown": "暂时无法判断 API key",
			"config.apiKeyValidationMissing": "API key 未配置",
			"config.apiKeyBatch": "一键检查全部 API key",
			"config.apiKeyBatchRunning": "正在检查全部 key…",
			"config.apiKeyBatchConfirm": "将按每个供应商配置的真实模型和协议检查 {count} 个运行时凭据，可能产生少量 API 费用，并为避免限流而依次执行。继续吗？",
			"config.apiKeyBatchResults": "全部 API key 巡检结果",
			"config.apiKeyBatchAllValid": "所有可检查的运行时凭据均可用。",
			"config.apiKeyBatchProblems": "发现 {count} 个需要处理的供应商。",
			"config.apiKeyBatchClose": "收起结果",
			"config.apiKeyBatchEdit": "编辑此供应商",
			"config.apiKeyBatchNoBaseUrl": "未配置 Base URL，无法检查。",
			"config.apiKeyBatchInvalidBaseUrl": "Base URL 格式无效。",
			"config.apiKeyBatchInvalidProtocol": "协议配置无效。",
			"config.apiKeyBatchNoModel": "未配置可用于真实请求的模型 ID。",
			"config.protocolProbe": "测试实际协议",
			"config.protocolProbeModel": "测试模型",
			"config.protocolProbing": "正在测试协议…",
			"config.protocolProbeModelRequired": "请先添加至少一个带模型 ID 的模型，用于测试实际协议。",
			"config.protocolProbeConfirm": "将使用模型 {model} 分别发送一次最小 Completions 和 Responses 请求，可能产生少量 API 费用。继续吗？",
			"config.protocolProbeNone": "两个实际协议请求均未成功，请查看下方错误信息。",
			"config.protocolProbeAuthentication": "API Key 认证失败，因此无法判断协议支持。请先验证或更新凭据，再重新测试。",
			"config.protocolProbeBlocked": "供应商或网关拒绝了请求，因此无法判断协议支持。请先处理 403/WAF 阻断。",
			"config.protocolProbeTransient": "供应商暂时不可达、限流或连接失败，因此无法判断协议支持，请稍后重试。",
			"config.protocolProbeOne": "仅 {protocol} 通过实际请求测试，建议使用该协议。",
			"config.protocolProbeBoth": "Completions 和 Responses 均通过实际请求测试；优先使用 Responses。",
			"config.protocolAvailable": "可用",
			"config.protocolUnavailable": "不可用：{error}",
			"config.protocolApplyRecommended": "采用 {protocol}",
			"config.protocolApplied": "已将协议草稿切换为 {protocol}，点击“应用配置”后生效。",
			"config.protocolScan": "检查全部模型协议",
			"config.protocolScanning": "正在检查全部协议…",
			"config.protocolScanConfirm": "将对 {count} 个模型分别发送 Responses 和 Chat Completions 最小请求，最多 {requests} 次，可能产生少量费用。插件只分类，不会自动修改配置。继续吗？",
			"config.protocolScanDone": "已检查 {count} 个模型：{completionsOnly} 个仅支持 Chat Completions，{unsupported} 个暂时无法判断。",
			"config.protocolScanAuthentication": "模型协议批量检查遇到 API Key 认证失败；本次结果只能视为无法判断，不会自动切分或移动模型。",
			"config.protocolScanResults": "全部模型协议检查",
			"config.protocolScanSummary": "Responses 优先 {responses} 个 · 仅 Completions {completionsOnly} 个 · 无法判断 {unsupported} 个",
			"config.protocolScanResponses": "仅 Responses 可用，保留在主线路",
			"config.protocolScanCompletionsOnly": "仅 Chat Completions 可用，需要分支",
			"config.protocolScanBoth": "两个协议都可用，优先 Responses",
			"config.protocolScanUnsupported": "两个协议均未成功，不自动移动",
			"config.protocolSplit": "切分 Re/CC 协议",
			"config.protocolSplitting": "正在切分…",
			"config.protocolSplitPreview": "安全预览：{responses} 保持 Responses；新建 {completions}，只放入 {count} 个仅支持 Chat Completions 的模型。Base URL、credential ref、容量、输入、推理和重试设置会继承。",
			"config.protocolSplitConfirm": "将立即写入 DSH：新建供应商 {provider}，并移动 {count} 个仅支持 Chat Completions 的模型；原供应商改为 Responses。继续吗？",
			"config.protocolSplitDone": "已完成协议切分：{responses} 使用 Responses，{completions} 使用 Chat Completions，共移动 {count} 个模型。",
			"config.protocolSplitRetryWarning": "供应商已切分，但重试规则复制失败：{error}",
			"config.protocolCatalogMetadataFailed": "无法完整读取目录模型的容量与输入类型，已取消切分，避免创建错误分支：{error}",
			"config.protocolWholeCompletions": "整条线路改用 Completions",
			"config.protocolWholeCompletionsApplied": "所有已检查模型都仅支持 Chat Completions，已切换当前草稿并补齐兼容项；点击“应用配置”后生效。",
			"config.importDiscovery": "导入探测结果（{count}）",
			"config.discoveryApplied": "新增 {added} 个模型，补全 {enriched} 个模型。",
			"config.save": "应用配置",
			"config.saving": "正在应用…",
			"config.saved": "配置已实时写入 DSH。",
			"config.savedWithCompatibilityRepair": "配置已写入 DSH，并为 {count} 个 DeepSeek 推理模型补齐历史消息回传兼容项。",
			"config.settingsSavedKeyFailed": "供应商配置已保存，但 key 写入失败",
			"config.reasoningRepairTitle": "发现 DeepSeek 推理回传兼容项缺失",
			"config.reasoningRepairDescription": "共 {count} 个模型需要补齐 thinkingFormat、reasoning_content 回传与 system role 兼容：{models}",
			"config.reasoningRepairApply": "修复并应用",
			"config.reasoningProviderEnable": "全部模型启用推理档位",
			"config.reasoningProviderApplied": "已为 {count} 个模型补齐通用推理档位；保存后生效。",
			"config.reasoningModelApplied": "已为当前模型补齐全部推理档位和供应商感知的发送方式。",
			"config.reasoningTitle": "推理档位",
			"config.reasoningMode": "模型推理能力",
			"config.reasoningInherit": "继承在线目录",
			"config.reasoningDisabled": "明确禁用",
			"config.reasoningAll": "全部档位 / 自定义",
			"config.reasoningEnableAll": "一键启用全部档位",
			"config.reasoningDescription": "档位是否显示由 reasoningEfforts 决定；wire value 是实际发给供应商的值。插件会按 OpenAI、OpenRouter、DeepSeek、Qwen、GLM 等线路自动选择常见发送方式，仍可在高级兼容参数中修正。",
			"config.reasoningOffWire": "留空表示不发送推理参数",
			"config.reasoningWireValue": "{level} 的供应商 wire value",
			"config.modelsTitle": "模型参数",
			"config.modelsDescription": "上下文窗口、最大输出和输入类型会直接影响 DSH 的容量判断与附件适配。",
			"config.catalogModelsManaged": "当前显示的是 DSH 运行时目录模型；仅修改供应商字段会继续保留 modelOverrides。编辑、增删或批量修改模型时，插件会把完整目录安全转换为显式 models。",
			"config.retryTitle": "模型请求重试",
			"config.retryDescription": "只为当前供应商或指定模型接管瞬态失败；其他线路继续使用 DSH 原有策略。",
			"config.retryPreset50": "B.AI / BankOfAI 预置 50 次",
			"config.retryProviderMode": "供应商默认规则",
			"config.retryProviderInherit": "保持 DSH 原有策略",
			"config.retryProviderCustom": "使用插件重试规则",
			"config.retryProviderCount": "失败后重试次数",
			"config.retrySafetyTitle": "费用与等待时间提示",
			"config.retrySafetyDescription": "N 表示首次失败后的重试次数；当前最多会发送 {attempts} 次请求（{retries} 次重试）。仅网络、超时、429、5xx、空响应和明确 Cloudflare/WAF 403 会重试，401、余额不足、参数错误、模型不存在和上下文超限不会重试。",
			"config.retryCountInvalid": "重试次数必须是 0 到 {max} 的整数。",
			"config.retryModelMode": "模型重试覆盖",
			"config.retryModelInherit": "继承供应商 / DSH",
			"config.retryModelDisabled": "明确不重试",
			"config.retryModelCustom": "自定义次数",
			"config.retryModelCount": "模型失败后重试次数",
			"config.freeModelBadge": "实时免费",
			"config.refreshPresets": "刷新在线预置",
			"config.presetsLoading": "正在读取在线预置…",
			"config.presetsOnline": "在线预置 {date} · {count} 项",
			"config.presetsFallback": "在线失败，使用内置 {date} · {count} 项",
			"config.presetsBundled": "内置预置 {date} · {count} 项",
			"config.autoPreset": "自动补全缺失参数",
			"config.presetsApplied": "已为 {count} 个精确匹配的模型补全缺失参数。",
			"config.addModel": "新增模型",
			"config.noModels": "尚未配置模型。新增供应商至少需要一个模型。",
			"config.model": "模型",
			"config.modelId": "模型 ID",
			"config.modelIdRequired": "每个模型都必须填写模型 ID。",
			"config.modelIdDuplicate": "模型 ID 不能重复：{ids}",
			"config.modelName": "显示名称",
			"config.searchModels": "筛选当前供应商的模型…",
			"config.noMatchingModels": "当前供应商中没有匹配的模型。",
			"config.duplicateModel": "复制参数",
			"config.modelCopyReady": "已复制模型参数；请填写新模型 ID。",
			"config.optional": "可选",
			"config.contextWindow": "上下文窗口",
			"config.maxTokens": "最大输出",
			"config.inputTypes": "输入类型",
			"config.inputInherit": "继承供应商默认输入",
			"config.inputText": "纯文本",
			"config.inputTextImage": "文本 + 图片（视觉）",
			"config.inputImageOnly": "仅图片",
			"config.preset": "模型预置",
			"config.noPreset": "不使用预置 / 手工配置",
			"config.applyPreset": "应用预置",
			"config.presetReasoningLevels": "{count} 个推理档位",
			"config.compatibility": "高级兼容参数",
			"config.compatNone": "当前协议没有需要在这里设置的常用兼容参数。",
			"config.inherit": "继承 / 自动判断",
			"config.remove": "移除",
			"relay.nav": "中继配置",
			"relay.title": "供应商中继配置",
			"relay.subtitle": "查看内置中继并配置可复用的固定目标线路",
			"relay.intro": "当供应商官方域名因本地 DNS、TLS 或线路问题不可达时，让 DSH 通过本机插件后端连接指定的可达入口。",
			"relay.builtIn": "本机回环 · 固定目标",
			"relay.howTitle": "中继由 dsh-model-palette 提供",
			"relay.howDescription": "不是另一款插件，也不是 VPN。DSH 把原始 API 请求发送到本机中继，中继只访问同一个供应商；针对 B.AI 只切换连接策略，不切换 provider 或模型。",
			"relay.routeAria": "中继请求路径",
			"relay.routeDsh": "DSH provider",
			"relay.routeLocal": "本机插件中继",
			"relay.routeProvider": "供应商可达入口",
			"relay.security": "API key 仍由 DSH credentials 管理，只在请求转发时经过本机进程。中继拒绝非回环和带转发头的请求，不会变成局域网开放代理。",
			"relay.baiTitle": "内置 B.AI 中继",
			"relay.baiDescription": "只访问 B.AI，不切换 provider 或模型；失败时依次尝试不同的 B.AI 连接策略。",
			"relay.localBaseUrl": "Provider Base URL",
			"relay.upstream": "连接上游",
			"relay.hostHeader": "HTTP Host / 证书名称",
			"relay.allowedPath": "允许路径",
			"relay.strategyTitle": "B.AI 内部访问策略（不换 provider）",
			"relay.strategyAccelerator": "AWS Global Accelerator 的当前 DNS 地址，Host/SNI 仍指向 B.AI。",
			"relay.strategyNextAddress": "同一 B.AI 加速域名的下一个 DNS 地址，避开上一条坏线路。",
			"relay.strategyDirect": "最后尝试 api.b.ai 直连；仍然是同一个 B.AI provider 和模型。",
			"relay.statusHint": "返回 401 表示已经到达 B.AI，应检查 credential；503、502、504、Cloudflare 403 和 ECONNRESET 会切换到下一条 B.AI 策略，不会改用其他 provider。所有策略失败后才返回 503。",
			"relay.retryPolicy": "每次策略都会新建 HTTPS 连接；动态读取 DNS 地址并轮换，不写死 IP；不超过 16 MiB 的请求体可以在 B.AI 策略之间重放。",
			"relay.copy": "复制地址",
			"relay.copied": "已复制",
			"relay.copyProvider": "复制 B.AI provider 模板",
			"relay.openModelConfig": "打开模型配置",
			"relay.pluginConfigTitle": "B.AI 中继高级配置",
			"relay.pluginConfigDescription": "默认无需填写。只有供应商更换可达入口、Host 或超时要求时，才在 profile 补丁中覆盖。",
			"relay.copyPluginConfig": "复制 B.AI 中继配置",
			"relay.extendTitle": "扩展到其他供应商",
			"relay.extendDescription": "providerRelays 支持添加多个具名、固定目标、仅本机可用的 HTTPS 中继，无需修改插件源码。",
			"relay.extendStepOne": "先确认 key 有效，并找到可连接到同一供应商服务的替代 HTTPS 主机。",
			"relay.extendStepTwo": "在插件 providerRelays 中填写连接主机、原 API Host、TLS SNI、证书名称和允许的路径前缀。",
			"relay.extendStepThree": "重启 dsh web，再把供应商 Base URL 改为本机 /model-palette/api/relay/<id>/v1 地址，并用“检查连接”验证。",
			"relay.genericBaseUrl": "示例 Provider Base URL：",
			"relay.copyGenericBaseUrl": "复制示例 Base URL",
			"relay.copyGenericConfig": "复制通用中继模板",
			"relay.extendWarning": "不要把未知网站、动态 URL 或密钥写进中继配置。每个中继必须固定到你明确核验过的供应商入口；若替代主机并非同一 API 服务，Host/SNI 改写也无法安全解决。",
			"media.nav": "媒体工具",
			"media.imageProvider": "图像供应商",
			"media.providerOpenRouter": "OpenRouter",
			"media.providerPollinations": "Pollinations（免登录）",
			"media.width": "宽度",
			"media.height": "高度",
			"media.dimensionInvalid": "宽高必须是 64–2048 的整数",
			"media.pollinationsFallback": "模型列表暂不可用（{message}），将使用 flux 默认模型",
			"media.videoProvider": "视频供应商",
			"media.providerAgnes": "Agnes（免费）",
			"media.size": "尺寸",
			"media.ratio": "比例",
			"media.seconds": "秒数",
			"media.agnesSecondsInvalid": "秒数必须是 4–12 的整数",
			"media.agnesKeyMissing": "本机未配置 AGNES_API_KEY 凭据，Agnes 媒体不可用",
			"media.agnesCheckStatus": "Agnes 查询",
			"media.agnesDownloadVideo": "Agnes 下载",
			"media.title": "OpenRouter 媒体工具",
			"media.subtitle": "直接查看并使用图像与视频能力",
			"media.intro": "直接读取 OpenRouter 实时目录并调用插件后端，不发送对话。",
			"media.priceProtection": "免费优先 · 逐次确认",
			"media.catalog": "实时模型与价格目录",
			"media.catalogLoading": "正在直接读取 OpenRouter…",
			"media.imageCount": "个图像模型",
			"media.videoCount": "个视频模型",
			"media.refresh": "刷新目录",
			"media.noModels": "当前没有模型",
			"media.chooseModel": "请选择模型",
			"media.free": "免费",
			"media.paidAllowed": "可能付费·配置允许",
			"media.unverifiedFree": "未识别为免费·可手工尝试",
			"media.model": "模型（标注实时价格状态）",
			"media.modelRequired": "请先手工选择一个模型。",
			"media.manualPaidTitle": "我理解本次请求可能扣费，仍要尝试",
			"media.manualPaidDescription": "OpenRouter 的促销免费状态可能未写入价格接口；如果实际收费，费用仍由你的账户承担。本确认仅对下一次提交有效。",
			"media.manualPaidRequired": "该模型未被 OpenRouter 价格接口识别为免费，请先勾选本次可能扣费确认。",
			"media.manualPaidUsed": "已按你的单次确认提交；是否扣费以 OpenRouter 账单为准。",
			"media.imageTitle": "生成图像",
			"media.imageDescription": "直接生成并保存到配置的输出目录。",
			"media.videoTitle": "生成视频",
			"media.videoDescription": "直接提交异步视频任务。",
			"media.jobsTitle": "视频任务",
			"media.jobsDescription": "直接查询任务状态，完成后下载到配置的输出目录。",
			"media.prompt": "生成要求",
			"media.imagePromptPlaceholder": "例如：一只坐在窗边的橘猫，电影感光影",
			"media.videoPromptPlaceholder": "例如：海面日落的电影镜头，缓慢推进",
			"media.outputOptional": "输出名称（可选）",
			"media.durationOptional": "时长秒数（可选）",
			"media.jobId": "任务 ID",
			"media.generateImage": "直接生成图像",
			"media.generateVideo": "直接提交视频",
			"media.checkStatus": "查询状态",
			"media.downloadVideo": "下载视频",
			"media.running": "正在执行…",
			"media.promptRequired": "请先填写生成要求。",
			"media.durationInvalid": "视频时长必须是 1–60 的整数。",
			"media.jobRequired": "请先填写视频任务 ID。",
			"media.imageDone": "图像已保存",
			"media.videoSubmitted": "视频任务已提交",
			"media.statusDone": "视频任务状态",
			"media.downloadDone": "视频已下载"
		};
		const en = {
			"quick.nav": "Quick profiles",
			"quick.title": "My quick profiles",
			"quick.subtitle": "One-click access to saved models and reasoning levels",
			"quick.description": "Select a model and reasoning level, then name the combination. The first three appear beside the composer and support Alt+Shift+1/2/3. Profiles stay in this browser and contain no credentials.",
			"quick.name": "Profile name",
			"quick.namePlaceholder": "For example: Coding, Quick questions, Deep thinking",
			"quick.saveCurrent": "Save current combination",
			"quick.saveName": "Save name",
			"quick.cancelEdit": "Cancel rename",
			"quick.refresh": "Refresh model directory",
			"quick.noCurrent": "No model selected",
			"quick.empty": "No quick profiles yet. Give the current combination a name.",
			"quick.rename": "Rename",
			"quick.updateCurrent": "Update from current",
			"quick.remove": "Delete profile",
			"quick.moveUp": "Move {name} up",
			"quick.moveDown": "Move {name} down",
			"quick.saved": "Saved {name}. An existing name updates its saved combination.",
			"quick.updated": "Updated the model and reasoning level for {name}.",
			"quick.deleted": "Deleted {name}",
			"quick.undo": "Undo deletion",
			"quick.restored": "Profile restored.",
			"quick.nameInvalid": "Use 1–40 characters for the profile name.",
			"quick.nameTaken": "A profile already uses that name. Choose another.",
			"quick.limit": "Save up to 12 profiles. Remove an unused one first.",
			"quick.unavailable": "This model is absent from the current directory. Refresh it or check the provider configuration; the saved profile is retained.",
			"quick.storageFailed": "This browser could not save the profile. Check storage permissions for this site.",
			"quick.switchBack": "Switch back to the previous model: {model}",
			"quick.switchBackHint": "Switch back to {model} with its previous reasoning level · Alt+Shift+M",
			"quick.dismissError": "Dismiss model-switch error",
			"palette.resetFilters": "Reset filters",
			"palette.searchHint": "Search tips: gpt5 matches GPT-5; is:free is:reasoning finds free reasoning models; @provider limits the route.",
			"transfer.title": "Configuration backup & batch import",
			"transfer.hint": "Export saved providers, model parameters, retry rules and sync schedules. Backups omit keys, request headers and sync logs; URLs containing authentication or query parameters are removed.",
			"transfer.export": "Select providers to export",
			"transfer.selectAll": "Select all",
			"transfer.selectNone": "Clear selection",
			"transfer.download": "Export selected ({count})",
			"transfer.noProviders": "No saved providers yet. You can import a backup first.",
			"transfer.file": "Import JSON backup (up to 2 MiB)",
			"transfer.preview": "Import preview",
			"transfer.conflict": "Existing provider IDs",
			"transfer.skip": "Skip existing",
			"transfer.merge": "Merge incoming fields",
			"transfer.copy": "Create copies",
			"transfer.action.add": "add",
			"transfer.action.merge": "merge",
			"transfer.action.skip": "skip",
			"transfer.previewHint": "Only checked entries are applied. Merge retains unmentioned provider fields and replaces incoming model lists. Copies keep the original credential reference. Configure credentials separately on the target host.",
			"transfer.apply": "Apply import ({count})",
			"transfer.cancel": "Cancel preview",
			"transfer.imported": "Imported {count} providers.",
			"transfer.exported": "Exported saved configuration for {count} providers.",
			"transfer.removed": "Removed these nonportable fields; review them on the target host: {fields}",
			"transfer.partial": "Provider settings were saved, but additional rules could not be completed: {error}. Reload and review retry and sync rules.",
			"transfer.tooLarge": "Backup exceeds 2 MiB.",
			"palette.capability": "Model type",
			"palette.capabilityAll": "All types",
			"palette.capabilityReasoning": "Reasoning",
			"palette.capabilityFree": "Free routes",
			"palette.sort": "Sort",
			"palette.sortRecommended": "Frequently used",
			"palette.sortName": "Model name",
			"palette.sortProvider": "Provider name",
			"palette.resultCount": "{count} results",
			"palette.showMore": "Show more ({count} remaining)",
			"trigger.fallback": "Select model",
			"trigger.aria": "Open model command palette",
			"palette.close": "Close model command palette",
			"palette.clear": "Clear search",
			"palette.providers": "Providers",
			"palette.title": "Model command palette",
			"palette.search": "Search model, model ID, provider, or provider ID…",
			"palette.allModels": "All models",
			"palette.configuredProviders": "Configured providers",
			"palette.navCatalog": "Add provider",
			"palette.favorites": "Favorites only",
			"palette.recents": "Recent models",
			"palette.current": "Current",
			"palette.favorite": "Favorite",
			"palette.recent": "Recent",
			"palette.models": "models",
			"palette.empty": "No matching models",
			"palette.loading": "Loading model catalog…",
			"palette.retry": "Retry",
			"palette.failures": "Some providers failed to load",
			"palette.shortcut": "Alt+M to open anywhere",
			"palette.providerDefault": "Provider default",
			"palette.effort": "Reasoning effort",
			"palette.selectFailed": "Failed to switch model",
			"palette.selectFailedReason": "Failed to switch model: {message}",
			"palette.compatRepairFailed": "Could not repair reasoning compatibility before switching: {message}",
			"palette.reasoningEnableFailed": "Could not enable the selected reasoning effort for this model: {message}",
			"palette.freeRefresh": "Update the free-model catalog for {provider}",
			"palette.freeRefreshShort": "Update free models",
			"palette.queryPrefTitle": "Before querying upstream, choose filters",
			"palette.queryPrefHint": "Selected categories will not join this query result:",
			"palette.queryPrefStale": "Filter stale models (published over a year ago)",
			"palette.queryPrefNonReasoning": "Filter models without reasoning support",
			"palette.queryRun": "Run query",
			"palette.cancel": "Cancel",
			"palette.queryFilteredStale": "filtered {count} stale",
			"palette.queryFilteredNonReasoning": "filtered {count} non-reasoning",
			"palette.pruneTitle": "Query finished: models upstream no longer has",
			"palette.pruneHint": "These were configured before but the fresh upstream query cannot find them. Delete?",
			"palette.pruneMissing": "Previously configured, now delisted upstream · {count}",
			"palette.pruneUnsupported": "Routes upstream explicitly refuses · {count}",
			"palette.pruneDelete": "Delete",
			"palette.pruneKeepAll": "Keep all",
			"palette.freeRefreshRunning": "Updating…",
			"palette.freeRefreshed": "{provider} updated: {total} free models (+{added} / -{removed})",
			"palette.freeRefreshFailed": "Failed to update free models for {provider}: {message}",
			"palette.freeLaneName": "Free Models",
			"palette.freeLaneHint": "Keyless free lane: Kilo + OpenCode, no API key needed",
			"palette.familyMode": "Group same model",
			"palette.familyModeHint": "Fold the routes of one model into a single row; expand it to pick a specific provider",
			"palette.familyRoutes": "{count} routes",
			"palette.familyHint": "The same model on several providers; expand to choose one",
			"palette.familyExpand": "Expand routes",
			"palette.familyCollapse": "Collapse routes",
			"palette.preferred": "Preferred",
			"palette.preferRoute": "Make this the preferred route for the model",
			"palette.clearPreferred": "Clear the preferred route",
			"palette.statusMissingKey": "No API key configured",
			"palette.statusError": "Provider catalog failed to load",
			"palette.statusCurrent": "Currently in use",
			"palette.railResize": "Resize provider rail",
			"palette.railResizeHint": "Drag to resize, double-click to reset",
			"palette.sectionModels": "Models",
			"palette.sectionTools": "Tools",
			"palette.navCatalogShort": "Add",
			"config.navShort": "Config",
			"relay.navShort": "Relay",
			"media.navShort": "Media",
			"quick.navShort": "Quick",
			"favorite.add": "Add favorite",
			"favorite.remove": "Remove favorite",
			"config.nav": "Model config",
			"config.title": "Provider and model configuration",
			"config.subtitle": "Edit routes, credentials, model capacity, and compatibility",
			"config.intro": "Writes through DSH settings and credentials; model presets can refresh from GitHub.",
			"config.reload": "Reload",
			"config.addProvider": "Add provider",
			"config.backToConfig": "Back to model config",
			"config.addProviderClose": "Close catalog",
			"config.providerSearch": "Search configured providers…",
			"config.providerCount": "{count} providers",
			"config.providerCardMeta": "{count} models · {protocol}",
			"config.providerRouteMeta": "{count} models · {protocol}",
			"config.providerGroupMeta": "{routes} routes · {count} models",
			"config.providerFilterLabel": "Provider status filters",
			"config.providerFilterAll": "All",
			"config.providerFilterNeedsKey": "Needs key",
			"config.providerFilterFreeSync": "Free sync",
			"config.providerSearchEmpty": "No matching providers",
			"config.freeBadge": "free sync",
			"config.keyDotConfigured": "Key configured",
			"config.keyDotMissing": "Key not configured",
			"config.keyDotNone": "No credential declared (catalog routes may be empty)",
			"config.editModel": "Edit parameters",
			"config.showAllModels": "Show all {count} models",
			"config.discardChanges": "Discard changes",
			"config.emptyTitle": "No providers configured yet",
			"config.emptyHint": "Add 60+ built-in providers from the template catalog, or create a route manually.",
			"config.retryFoldOn": "{retries} retries",
			"config.retryFoldOff": "off",
			"config.freeSyncOnShort": "on",
			"config.freeSyncOffShort": "off",
			"config.templateTitle": "Add provider from a template",
			"config.templateSubtitle": "Pick from the template catalog",
			"config.templateHint": "Pick a template to prefill the endpoint, protocol, and credential reference; OAuth subscriptions are managed in the official DSH settings.",
			"config.templateSearch": "Search templates…",
			"config.templateCustom": "Custom",
			"config.templateSubscription": "Subscription (OAuth)",
			"config.templateApiKey": "API key",
			"config.templateOauth": "OAuth login · managed by official DSH settings",
			"config.templateOauthOnly": "{name} uses OAuth login. Add it on the official DSH models settings page.",
			"config.templateModelCount": "{count} built-in models",
			"config.templateBlank": "Blank provider",
			"config.templateBlankHint": "Fill in every field manually",
			"config.templateReady": "Prefilled from the \"{name}\" template. Review and save.",
			"config.freeSyncTitle": "OpenRouter free-model auto sync",
			"config.freeSyncDescription": "On every DSH start and on an interval, this route is replaced with the currently available :free models — free models only.",
			"config.freeSyncToggle": "Auto sync",
			"config.freeSyncOn": "On (startup + interval)",
			"config.freeSyncOff": "Off",
			"config.freeSyncInterval": "Interval (hours; 0 for startup/manual only)",
			"config.freeSyncStartupOnly": "Sync at DSH startup, or run a manual sync.",
			"config.freeSyncEnabled": "Free-model auto sync enabled.",
			"config.freeSyncDisabled": "Free-model auto sync disabled.",
			"config.freeSyncIntervalSaved": "Sync interval saved: {hours} h.",
			"config.freeSyncRun": "Sync free models now",
			"config.freeSyncRunning": "Syncing…",
			"config.freeSyncDone": "Sync complete: {total} free models (+{added} / -{removed}).",
			"config.freeSyncActive": "Auto sync is on: DSH updates this route at startup and on each interval.",
			"config.freeSyncIdle": "Auto sync is off.",
			"config.freeSyncStateOk": "Last sync {time}: {total} models (+{added} / -{removed})",
			"config.freeSyncStateAt": "Last attempt {time}",
			"config.presetContext": "context {value}",
			"config.presetMaxTokens": "output {value}",
			"config.unsaved": "Unsaved changes",
			"config.discardConfirm": "This configuration has unsaved changes. Discard them?",
			"config.duplicateProvider": "Duplicate provider",
			"config.copyName": "{name} copy",
			"config.copyReady": "Created a provider draft with a separate credential reference. Review it before applying.",
			"config.cancelCreate": "Cancel new provider",
			"config.deleteProvider": "Delete provider",
			"config.deleting": "Deleting…",
			"config.deleteConfirm": "Remove provider {provider} from user settings? Its credential will be kept.",
			"config.deleted": "The provider was removed from user settings; its credential was kept.",
			"config.done": "Done",
			"config.namespaceMissing": "The llm-pi-ai settings namespace is not loaded.",
			"config.retryNamespaceMissing": "The model palette retry settings namespace is not loaded.",
			"config.providerTitle": "Provider settings",
			"config.providerDescription": "Configure the route name, endpoint, protocol, and credential reference.",
			"config.providerId": "Provider ID",
			"config.providerIdInvalid": "Provider ID must use lowercase letters, numbers, and hyphens and start with a letter or number.",
			"config.providerExists": "That provider ID already exists. Choose another ID.",
			"config.displayName": "Display name",
			"config.baseUrl": "Base URL",
			"config.baseUrlRequired": "Base URL is required.",
			"config.protocol": "Protocol",
			"config.protocolRequired": "Select a valid protocol.",
			"config.protocolNote": "OpenAI-compatible providers default to Responses. Reasoning capability does not prove Responses support; live checks can split Chat Completions-only models.",
			"config.anthropicProtocolNote": "Anthropic Messages uses /v1/messages after the versioned base URL (configured /v1 plus /messages) and sends x-api-key plus anthropic-version. API-key validation tests this wire directly.",
			"config.protocolComparisonUnsupported": "The Responses/Chat comparison applies only to OpenAI-compatible routes; use API-key validation for Anthropic Messages.",
			"config.providerDefaultInput": "Provider default input",
			"config.inputDshDefault": "Use DSH default (text only)",
			"config.credentialRef": "Credential ref",
			"config.credentialRefInvalid": "Credential ref must be a valid environment variable name.",
			"config.apiKey": "API key",
			"config.keyConfigured": "Configured; leave blank to keep it",
			"config.keyNotConfigured": "Enter a new API key",
			"config.keyInvalid": "API keys may contain printable non-space ASCII characters only.",
			"config.show": "Show",
			"config.hide": "Hide",
			"config.loadStoredKey": "Load stored key",
			"config.revealLoopbackOnly": "Stored keys can be revealed only through direct 127.0.0.1 or localhost access.",
			"config.revealLocalReady": "Direct localhost access: stored-key reveal is available",
			"config.revealSuccess": "Loaded from DSH credentials; the field is cleared after leaving or saving.",
			"config.credentialStatusConfigured": "Credential configured ({source})",
			"config.credentialStatusMissing": "Credential not configured",
			"config.probe": "Check connection",
			"config.probing": "Checking…",
			"config.modelListRead": "Read model list",
			"config.modelListReadDone": "Fetched {count} models. Select the ones to import.",
			"config.modelImportTitle": "Import provider model list",
			"config.modelImportSummary": "{count} total · {selected} selected",
			"config.modelImportSearch": "Search model name or ID",
			"config.modelImportHint": "Nothing selected by default; import auto-fills capacities, inputs, and exact presets.",
			"config.modelImportSelected": "Import selected ({count})",
			"config.modelImportDone": "Imported {count} models (added {added}, enriched {enriched}, presets {presets}).",
			"config.templateCatalog": "API key · built-in catalog",
			"config.templateReadyCatalog": "Created the \"{name}\" catalog-backed route: endpoint, protocol, and the model list come from the DSH built-in catalog. Add the key and it is ready.",
			"config.probeSuccess": "Connection succeeded and returned {count} models.",
			"config.probeSuccessApplied": "Connection succeeded with {count} models; added {added}, enriched {enriched}, and applied {presets} capability presets automatically. Apply configuration to save them.",
			"config.openRouterFreeScan": "Check free models",
			"config.openRouterFreeScanning": "Checking free models…",
			"config.openRouterFreeScanned": "The live OpenRouter catalog contains {count} usable :free models, including {unconfigured} that are not configured yet. Select the models to import.",
			"config.openRouterFreePickerTitle": "OpenRouter free model catalog",
			"config.openRouterFreePickerSummary": "{count} total · {selected} selected · checked {checkedAt}",
			"config.openRouterFreeSearch": "Search model name or ID",
			"config.openRouterFreeSelectVisible": "Select visible",
			"config.openRouterFreeSelectNew": "Select unconfigured",
			"config.openRouterFreeClear": "Clear selection",
			"config.openRouterFreeClose": "Close",
			"config.openRouterFreeConfigured": "Configured",
			"config.openRouterFreeContext": "Context {value}",
			"config.openRouterFreeOutput": "Max output {value}",
			"config.openRouterFreeEmpty": "No free models match this search.",
			"config.openRouterFreeImportHint": "Nothing is selected by default. Import fills missing capabilities only; it does not overwrite manual fields or remove unselected models.",
			"config.openRouterFreeImportSelected": "Import selected ({count})",
			"config.openRouterFreeImported": "Processed {selected} selected models: added {added}, enriched {enriched}, applied {presets} capability presets, and prefilled reasoning efforts for {prefilled} reasoning models. Apply configuration to save them.",
			"config.openRouterFreeReasoning": "Reasoning supported",
			"config.validateApiKey": "Validate API key",
			"config.apiKeyValidating": "Validating…",
			"config.apiKeyValidationKeyRequired": "Enter an API key or confirm that the current credential is configured.",
			"config.apiKeyValidationConfirm": "This validates the DSH runtime key with {model} over the selected protocol. If the input contains a different new key, it validates that key too. Requests may incur a small charge. Continue?",
			"config.apiKeyValidationDone": "API key validation completed; review the status below.",
			"config.apiKeyValidationRuntimeTarget": "DSH runtime credential ({source})",
			"config.apiKeyValidationDraftTarget": "Unsaved key in the input",
			"config.apiKeyValidationDraftResult": "Unsaved input key",
			"config.apiKeyValidationDraftOnly": "No DSH runtime credential is configured. Conversations use this key only after you apply the configuration.",
			"config.apiKeyValidationMismatch": "The input key differs from the DSH runtime credential. Conversations still use the runtime credential; apply the configuration and validate again.",
			"config.apiKeyValidationScope": "This proves only that a minimal streaming request succeeded. A full conversation may still be blocked because of its content, size, frequency, or Cloudflare/WAF rules.",
			"config.apiKeyValidationValid": "API key is usable",
			"config.apiKeyValidationInvalid": "API key is invalid or unauthorized",
			"config.apiKeyValidationBlocked": "Request was rejected by the provider or gateway",
			"config.apiKeyValidationUnavailable": "API key may be recognized but is currently unavailable",
			"config.apiKeyValidationUnknown": "API key could not be determined",
			"config.apiKeyValidationMissing": "API key is not configured",
			"config.apiKeyBatch": "Check all API keys",
			"config.apiKeyBatchRunning": "Checking all keys…",
			"config.apiKeyBatchConfirm": "This checks {count} runtime credentials through each provider’s configured model and protocol. It may incur a small charge and runs sequentially to reduce rate-limit pressure. Continue?",
			"config.apiKeyBatchResults": "All API key results",
			"config.apiKeyBatchAllValid": "Every checkable runtime credential is usable.",
			"config.apiKeyBatchProblems": "{count} providers need attention.",
			"config.apiKeyBatchClose": "Collapse results",
			"config.apiKeyBatchEdit": "Edit provider",
			"config.apiKeyBatchNoBaseUrl": "No Base URL is configured.",
			"config.apiKeyBatchInvalidBaseUrl": "The Base URL is invalid.",
			"config.apiKeyBatchInvalidProtocol": "The protocol configuration is invalid.",
			"config.apiKeyBatchNoModel": "No model ID is configured for a live request.",
			"config.protocolProbe": "Test live protocols",
			"config.protocolProbeModel": "Test model",
			"config.protocolProbing": "Testing protocols…",
			"config.protocolProbeModelRequired": "Add at least one model ID to test the live protocols.",
			"config.protocolProbeConfirm": "This sends one minimal Completions request and one minimal Responses request with {model}. It may incur a small API charge. Continue?",
			"config.protocolProbeNone": "Neither live protocol request succeeded. Review the errors below.",
			"config.protocolProbeAuthentication": "API key authentication failed, so protocol support cannot be determined. Validate or update the credential, then retry.",
			"config.protocolProbeBlocked": "The provider or gateway rejected the requests, so protocol support cannot be determined. Resolve the 403/WAF block first.",
			"config.protocolProbeTransient": "The provider was temporarily unavailable, rate-limited, or unreachable. Protocol support cannot be determined; retry later.",
			"config.protocolProbeOne": "Only {protocol} passed the live request test; use that protocol.",
			"config.protocolProbeBoth": "Both Completions and Responses passed the live request test; prefer Responses.",
			"config.protocolAvailable": "available",
			"config.protocolUnavailable": "unavailable: {error}",
			"config.protocolApplyRecommended": "Use {protocol}",
			"config.protocolApplied": "Changed the draft protocol to {protocol}. Apply configuration to save it.",
			"config.protocolScan": "Check every model protocol",
			"config.protocolScanning": "Checking every protocol…",
			"config.protocolScanConfirm": "This sends minimal Responses and Chat Completions requests for {count} models, up to {requests} requests total. It may incur a small charge. The plugin only classifies models until you confirm a change. Continue?",
			"config.protocolScanDone": "Checked {count} models: {completionsOnly} are Chat Completions-only and {unsupported} could not be determined.",
			"config.protocolScanAuthentication": "The all-model protocol check hit API key authentication failures. Treat these results as undetermined; no model will be split or moved automatically.",
			"config.protocolScanResults": "All-model protocol results",
			"config.protocolScanSummary": "Responses-first {responses} · Completions-only {completionsOnly} · undetermined {unsupported}",
			"config.protocolScanResponses": "Responses only; keep on the primary route",
			"config.protocolScanCompletionsOnly": "Chat Completions only; branch required",
			"config.protocolScanBoth": "Both protocols work; prefer Responses",
			"config.protocolScanUnsupported": "Neither protocol succeeded; do not move automatically",
			"config.protocolSplit": "Split Re/CC protocols",
			"config.protocolSplitting": "Splitting…",
			"config.protocolSplitPreview": "Safe preview: {responses} stays on Responses. A new {completions} route receives only the {count} Chat Completions-only models. Base URL, credential ref, capacities, inputs, reasoning, and retry settings are preserved.",
			"config.protocolSplitConfirm": "Write the split to DSH now? This creates {provider}, moves {count} Chat Completions-only models, and changes the original provider to Responses.",
			"config.protocolSplitDone": "Protocol split completed: {responses} uses Responses and {completions} uses Chat Completions; {count} models moved.",
			"config.protocolSplitRetryWarning": "The providers were split, but retry rules could not be copied: {error}",
			"config.protocolCatalogMetadataFailed": "Could not fully resolve catalog capacities and input modalities, so the split was cancelled instead of creating an inaccurate branch: {error}",
			"config.protocolWholeCompletions": "Use Completions for this route",
			"config.protocolWholeCompletionsApplied": "Every checked model is Chat Completions-only. The draft now uses Completions with compatibility defaults; apply configuration to save it.",
			"config.importDiscovery": "Import discovered models ({count})",
			"config.discoveryApplied": "Added {added} models and enriched {enriched} models.",
			"config.save": "Apply configuration",
			"config.saving": "Applying…",
			"config.saved": "Configuration was written live to DSH.",
			"config.savedWithCompatibilityRepair": "Configuration was written to DSH and repaired replay compatibility for {count} DeepSeek reasoning models.",
			"config.settingsSavedKeyFailed": "Provider settings were saved, but the key write failed",
			"config.reasoningRepairTitle": "Missing DeepSeek reasoning replay compatibility",
			"config.reasoningRepairDescription": "{count} models need thinkingFormat, reasoning_content replay, and system-role compatibility: {models}",
			"config.reasoningRepairApply": "Repair and apply",
			"config.reasoningProviderEnable": "Enable reasoning for all models",
			"config.reasoningProviderApplied": "Filled universal reasoning efforts for {count} models. Apply configuration to save them.",
			"config.reasoningModelApplied": "Filled every reasoning effort and a provider-aware dispatch format for this model.",
			"config.reasoningTitle": "Reasoning efforts",
			"config.reasoningMode": "Model reasoning capability",
			"config.reasoningInherit": "Inherit live catalog",
			"config.reasoningDisabled": "Explicitly disabled",
			"config.reasoningAll": "All efforts / custom",
			"config.reasoningEnableAll": "Enable every effort",
			"config.reasoningDescription": "reasoningEfforts controls which levels DSH offers; each wire value is sent to the provider. The plugin selects common dispatch formats for OpenAI, OpenRouter, DeepSeek, Qwen, GLM, and similar routes, while advanced compatibility remains editable.",
			"config.reasoningOffWire": "Blank omits the reasoning parameter",
			"config.reasoningWireValue": "Provider wire value for {level}",
			"config.modelsTitle": "Model parameters",
			"config.modelsDescription": "Context, maximum output, and inputs drive DSH capacity and attachment decisions.",
			"config.catalogModelsManaged": "These models come from the live DSH catalog. Provider-only edits preserve modelOverrides; editing, adding, removing, or bulk-changing a model safely materializes the complete catalog as explicit models.",
			"config.retryTitle": "Model request retries",
			"config.retryDescription": "Take over transient failures only for this provider or selected models; every other route keeps its existing DSH policy.",
			"config.retryPreset50": "B.AI / BankOfAI preset: 50",
			"config.retryProviderMode": "Provider default rule",
			"config.retryProviderInherit": "Keep the DSH policy",
			"config.retryProviderCustom": "Use plugin retry rules",
			"config.retryProviderCount": "Retries after failure",
			"config.retrySafetyTitle": "Cost and wait warning",
			"config.retrySafetyDescription": "N counts retries after the first failure, so this setting can send up to {attempts} requests ({retries} retries). Only network, timeout, 429, 5xx, empty-response, and explicit Cloudflare/WAF 403 failures retry; 401, quota, bad parameters, missing models, and context overflow do not.",
			"config.retryCountInvalid": "Retry count must be an integer from 0 to {max}.",
			"config.retryModelMode": "Model retry override",
			"config.retryModelInherit": "Inherit provider / DSH",
			"config.retryModelDisabled": "Never retry",
			"config.retryModelCustom": "Custom count",
			"config.retryModelCount": "Retries after this model fails",
			"config.freeModelBadge": "live free",
			"config.refreshPresets": "Refresh online presets",
			"config.presetsLoading": "Loading online presets…",
			"config.presetsOnline": "Online presets {date} · {count}",
			"config.presetsFallback": "Online failed; bundled {date} · {count}",
			"config.presetsBundled": "Bundled presets {date} · {count}",
			"config.autoPreset": "Fill missing parameters",
			"config.presetsApplied": "Filled missing parameters for {count} exact model matches.",
			"config.addModel": "Add model",
			"config.noModels": "No models are configured. A custom provider needs at least one model.",
			"config.model": "Model",
			"config.modelId": "Model ID",
			"config.modelIdRequired": "Every model needs an ID.",
			"config.modelIdDuplicate": "Model IDs must be unique: {ids}",
			"config.modelName": "Display name",
			"config.searchModels": "Filter this provider’s models…",
			"config.noMatchingModels": "No models in this provider match the filter.",
			"config.duplicateModel": "Copy parameters",
			"config.modelCopyReady": "Copied the model parameters. Enter the new model ID.",
			"config.optional": "Optional",
			"config.contextWindow": "Context window",
			"config.maxTokens": "Maximum output",
			"config.inputTypes": "Input types",
			"config.inputInherit": "Inherit provider default input",
			"config.inputText": "Text only",
			"config.inputTextImage": "Text + image (vision)",
			"config.inputImageOnly": "Image only",
			"config.preset": "Model preset",
			"config.noPreset": "No preset / manual configuration",
			"config.applyPreset": "Apply preset",
			"config.presetReasoningLevels": "{count} reasoning efforts",
			"config.compatibility": "Advanced compatibility",
			"config.compatNone": "This protocol has no common compatibility switches exposed here.",
			"config.inherit": "Inherit / auto detect",
			"config.remove": "Remove",
			"relay.nav": "Relay config",
			"relay.title": "Provider relay configuration",
			"relay.subtitle": "Inspect the built-in relay and configure reusable fixed routes",
			"relay.intro": "When a provider canonical domain is unreachable because of local DNS, TLS, or routing, let the DSH plugin backend connect through a verified reachable entry.",
			"relay.builtIn": "Loopback only · fixed target",
			"relay.howTitle": "The relay is provided by dsh-model-palette",
			"relay.howDescription": "It is not another plugin or a VPN. DSH sends the original API request to the local relay, which stays with the same provider; B.AI changes only the connection strategy, never the provider or model.",
			"relay.routeAria": "Relay request route",
			"relay.routeDsh": "DSH provider",
			"relay.routeLocal": "Local plugin relay",
			"relay.routeProvider": "Reachable provider entry",
			"relay.security": "The API key remains in DSH credentials and passes only through the local process during forwarding. The relay rejects non-loopback and forwarded requests, so it is not a LAN-accessible open proxy.",
			"relay.baiTitle": "Built-in B.AI relay",
			"relay.baiDescription": "It stays on B.AI and does not switch provider or model; transient failures move through alternate B.AI connection strategies.",
			"relay.localBaseUrl": "Provider Base URL",
			"relay.upstream": "Connection upstream",
			"relay.hostHeader": "HTTP Host / certificate name",
			"relay.allowedPath": "Allowed path",
			"relay.strategyTitle": "B.AI internal connection strategies (no provider switch)",
			"relay.strategyAccelerator": "The current DNS address for B.AI AWS Global Accelerator; Host and SNI remain B.AI.",
			"relay.strategyNextAddress": "The next DNS address for the same B.AI accelerator, avoiding the previous bad route.",
			"relay.strategyDirect": "A final direct api.b.ai attempt; it is still the same B.AI provider and model.",
			"relay.statusHint": "HTTP 401 means the request reached B.AI, so check the credential. 503, 502, 504, Cloudflare 403, and ECONNRESET move to the next B.AI strategy instead of another provider. The relay returns 503 only after all attempts fail.",
			"relay.retryPolicy": "Each strategy opens a fresh HTTPS connection, resolves and rotates DNS addresses dynamically, and never hardcodes an IP. Bodies up to 16 MiB can be replayed between B.AI strategies.",
			"relay.copy": "Copy URL",
			"relay.copied": "Copied",
			"relay.copyProvider": "Copy B.AI provider template",
			"relay.openModelConfig": "Open model config",
			"relay.pluginConfigTitle": "Advanced B.AI relay config",
			"relay.pluginConfigDescription": "The defaults normally need no override. Change them in a profile patch only when the provider changes its reachable entry, Host, or timeout requirements.",
			"relay.copyPluginConfig": "Copy B.AI relay config",
			"relay.extendTitle": "Extend to another provider",
			"relay.extendDescription": "providerRelays adds multiple named, fixed-destination, loopback-only HTTPS relays without changing plugin source.",
			"relay.extendStepOne": "Confirm the key is valid and find an alternate HTTPS host that reaches the same provider service.",
			"relay.extendStepTwo": "Configure the connection host, original API Host, TLS SNI, certificate name, and allowed path prefix under providerRelays.",
			"relay.extendStepThree": "Restart dsh web, change the provider Base URL to the local /model-palette/api/relay/<id>/v1 address, and run Check connection.",
			"relay.genericBaseUrl": "Example Provider Base URL:",
			"relay.copyGenericBaseUrl": "Copy example Base URL",
			"relay.copyGenericConfig": "Copy generic relay template",
			"relay.extendWarning": "Do not place unknown sites, dynamic URLs, or secrets in relay configuration. Every relay must stay fixed to a provider entry you verified; Host/SNI rewriting cannot safely turn an unrelated host into the provider API.",
			"media.nav": "Media tools",
			"media.imageProvider": "Image provider",
			"media.providerOpenRouter": "OpenRouter",
			"media.providerPollinations": "Pollinations (keyless)",
			"media.width": "Width",
			"media.height": "Height",
			"media.dimensionInvalid": "Width/height must be integers between 64 and 2048",
			"media.pollinationsFallback": "Model list unavailable ({message}); the flux default will be used",
			"media.videoProvider": "Video provider",
			"media.providerAgnes": "Agnes (free)",
			"media.size": "Size",
			"media.ratio": "Ratio",
			"media.seconds": "Seconds",
			"media.agnesSecondsInvalid": "Seconds must be an integer between 4 and 12",
			"media.agnesKeyMissing": "AGNES_API_KEY is not configured locally; Agnes media is unavailable",
			"media.agnesCheckStatus": "Agnes status",
			"media.agnesDownloadVideo": "Agnes download",
			"media.title": "OpenRouter media tools",
			"media.subtitle": "Direct access to image and video capabilities",
			"media.intro": "Reads the live OpenRouter catalog and calls the plugin backend without sending a conversation message.",
			"media.priceProtection": "Free first · confirm each attempt",
			"media.catalog": "Live model and pricing catalog",
			"media.catalogLoading": "Reading OpenRouter directly…",
			"media.imageCount": "image models",
			"media.videoCount": "video models",
			"media.refresh": "Refresh catalog",
			"media.noModels": "No models are available",
			"media.chooseModel": "Select a model",
			"media.free": "free",
			"media.paidAllowed": "possibly paid · enabled by config",
			"media.unverifiedFree": "not reported free · manual attempt available",
			"media.model": "Model (live pricing status)",
			"media.modelRequired": "Select a model first.",
			"media.manualPaidTitle": "I understand this request may be charged and still want to try",
			"media.manualPaidDescription": "Promotional free access may not appear in OpenRouter pricing data. If the request is charged, your account remains responsible. This confirmation applies only to the next submission.",
			"media.manualPaidRequired": "OpenRouter does not report this model as free. Confirm the possible charge for this attempt first.",
			"media.manualPaidUsed": "Submitted with your one-time confirmation. Check OpenRouter billing for the final charge.",
			"media.imageTitle": "Generate image",
			"media.imageDescription": "Generates directly and saves into the configured output directory.",
			"media.videoTitle": "Generate video",
			"media.videoDescription": "Submits an asynchronous video job directly.",
			"media.jobsTitle": "Video jobs",
			"media.jobsDescription": "Checks job status directly and downloads completed videos.",
			"media.prompt": "Prompt",
			"media.imagePromptPlaceholder": "Example: an orange cat by a window, cinematic lighting",
			"media.videoPromptPlaceholder": "Example: a cinematic sunset over the ocean, slow push in",
			"media.outputOptional": "Output name (optional)",
			"media.durationOptional": "Duration in seconds (optional)",
			"media.jobId": "Job ID",
			"media.generateImage": "Generate image directly",
			"media.generateVideo": "Submit video directly",
			"media.checkStatus": "Check status",
			"media.downloadVideo": "Download video",
			"media.running": "Running…",
			"media.promptRequired": "Enter a prompt first.",
			"media.durationInvalid": "Video duration must be an integer from 1 to 60.",
			"media.jobRequired": "Enter a video job ID first.",
			"media.imageDone": "Image saved",
			"media.videoSubmitted": "Video job submitted",
			"media.statusDone": "Video job status",
			"media.downloadDone": "Video downloaded"
		};
		//#endregion
		//#region src/client/remote-compat.ts
		function jsonValue(value, location) {
			if (value === null || typeof value === "string" || typeof value === "boolean") return value;
			if (typeof value === "number") {
				if (!Number.isFinite(value)) throw new TypeError(`${location} must contain only finite JSON numbers`);
				return value;
			}
			if (Array.isArray(value)) return value.map((item, index) => jsonValue(item, `${location}[${index}]`));
			if (typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, jsonValue(item, `${location}.${key}`)]));
			throw new TypeError(`${location} must be JSON-compatible`);
		}
		function settingsPathOps(ops) {
			return ops.map((op, index) => op.op === "unset" ? {
				op: "unset",
				path: [...op.path]
			} : {
				op: "set",
				path: [...op.path],
				value: jsonValue(op.value, `settings operation ${index} value`)
			});
		}
		/** Adapt DSH alpha.3 positional Remote methods to the palette's request objects. */
		function paletteApi(remote) {
			return {
				settings: {
					describe: async () => ({ result: await remote.settings.describe() }),
					mutate: async (request) => ({ result: await remote.settings.mutate(request.ns, settingsPathOps(request.ops), request.expectedRevision) })
				},
				credentials: {
					describe: async (request) => {
						const result = await remote.credentials.describe(request.refs);
						return { result: result.ok ? {
							ok: true,
							value: { credentials: result.value }
						} : result };
					},
					set: async (request) => ({ result: await remote.credentials.set(request.ref, request.value) })
				},
				llm: {
					discoverModels: async ({ settingsNs, ...request }) => {
						const result = await remote.llm.discoverModels(settingsNs, request);
						return { result: result.ok ? {
							ok: true,
							value: { models: result.value }
						} : result };
					},
					models: async () => ({ result: await remote.session.modelCatalog() })
				}
			};
		}
		//#endregion
		//#region \0dsh-model-palette-css:src/client/style.css.mjs
		const css = ".dmp-launcher { display: inline-flex; align-items: center; gap: 8px; min-width: 0; }\n.dmp-trigger { height: 28px; max-width: 340px; display: inline-flex; align-items: center; gap: 5px; padding: 0 8px; border: 0; border-radius: 16px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; font: inherit; font-size: 13px; }\n.dmp-trigger:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.dmp-trigger:focus-visible { outline: 2px solid var(--dsw-alias-border-l2); outline-offset: 1px; }\n.dmp-trigger:disabled { color: var(--dsw-alias-label-dimmed); cursor: default; }\n.dmp-trigger-icon { color: var(--dsw-alias-brand-primary); font-weight: 700; }\n.dmp-trigger-model, .dmp-trigger-provider { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.dmp-trigger-model { max-width: 150px; font-weight: 600; }\n.dmp-trigger-provider { max-width: 110px; color: var(--dsw-alias-label-caption); }\n.dmp-trigger kbd { padding: 1px 5px; border: 1px solid var(--dsw-alias-border-inverted); border-radius: 5px; color: var(--dsw-alias-label-tertiary); font-size: 10px; font-family: inherit; }\n.dmp-overlay { position: fixed; inset: 0; z-index: 10020; display: grid; place-items: center; padding: 24px; background: color-mix(in srgb, var(--dsw-alias-bg-mask, #000) 46%, transparent); backdrop-filter: blur(8px); }\n.dmp-dialog { width: min(920px, calc(100vw - 32px)); height: min(720px, calc(100vh - 48px)); display: flex; flex-direction: column; overflow: hidden; border: 1px solid var(--dsw-alias-border-inverted); border-radius: 18px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); box-shadow: 0 24px 80px rgb(0 0 0 / 28%); }\n.dmp-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; padding: 20px 22px 14px; }\n.dmp-header h2 { margin: 0; font-size: 18px; line-height: 24px; }\n.dmp-header p { margin: 3px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; }\n.dmp-close { width: 30px; height: 30px; border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 22px; }\n.dmp-close:hover { background: var(--dsw-alias-interactive-bg-hover); }\n.dmp-search-wrap { display: flex; align-items: center; gap: 9px; margin: 0 22px 12px; padding: 0 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 11px; background: var(--dsw-alias-bg-layer-1); }\n.dmp-search-wrap:focus-within { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 55%, transparent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, transparent); }\n.dmp-search-wrap input { flex: 1; min-width: 0; height: 42px; border: 0; outline: 0; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 14px; }\n.dmp-search-wrap input::placeholder { color: var(--dsw-alias-label-tertiary); }\n.dmp-search-wrap button { border: 0; background: transparent; color: var(--dsw-alias-label-tertiary); cursor: pointer; font-size: 18px; }\n.dmp-search-icon { color: var(--dsw-alias-label-tertiary); }\n.dmp-error { display: flex; align-items: center; gap: 12px; margin: 0 22px 10px; padding: 8px 10px; border-radius: 8px; background: var(--dsw-alias-state-error-secondary); color: var(--dsw-alias-state-error-primary); font-size: 12px; }\n.dmp-error button { margin-left: auto; border: 1px solid currentColor; border-radius: 12px; background: transparent; color: inherit; cursor: pointer; }\n.dmp-body { flex: 1; min-height: 0; display: grid; grid-template-columns: 236px 5px minmax(0, 1fr); border-top: 1px solid var(--dsw-alias-border-inverted); border-bottom: 1px solid var(--dsw-alias-border-inverted); }\n.dmp-rail-resizer { grid-column: 2; position: relative; cursor: col-resize; background: transparent; touch-action: none; }\n.dmp-rail-resizer::before { content: ''; position: absolute; inset: 0 -4px; }\n.dmp-rail-resizer::after { content: ''; position: absolute; top: 50%; left: 50%; width: 3px; height: 34px; border-radius: 3px; background: color-mix(in srgb, var(--dsw-alias-label-tertiary) 42%, transparent); transform: translate(-50%, -50%); transition: background .12s ease, height .12s ease, width .12s ease; }\n.dmp-rail-resizer:hover::after, .dmp-rail-resizer:active::after { background: var(--dsw-alias-brand-primary); height: 52px; width: 4px; }\n.dmp-providers { min-height: 0; display: flex; flex-direction: column; background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 72%, transparent); }\n.dmp-rail-scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 10px 10px 6px; }\n.dmp-providers button { width: 100%; display: flex; align-items: center; gap: 8px; min-height: 32px; padding: 6px 9px; border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; text-align: left; font: inherit; font-size: 12.5px; }\n.dmp-providers button:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.dmp-providers button.is-active { position: relative; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, transparent); color: var(--dsw-alias-brand-primary); }\n.dmp-providers button.is-active::after { content: ''; position: absolute; left: 0; top: 22%; bottom: 22%; width: 3px; border-radius: 0 2px 2px 0; background: var(--dsw-alias-brand-primary); }\n.dmp-providers button span:not(.dmp-rail-icon):not(.dmp-rail-status):not(.dmp-rail-inuse):not(.dmp-family-dot):not(.dmp-rail-free) { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.dmp-providers button small { color: var(--dsw-alias-label-tertiary); }\n.dmp-provider-divider { height: 1px; margin: 8px 4px; background: var(--dsw-alias-border-inverted); }\n.dmp-provider-group-label { padding: 7px 9px 4px; color: var(--dsw-alias-label-tertiary); font-size: 10px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; }\n.dmp-rail-icon { flex: none; display: inline-grid; place-items: center; width: 16px; color: var(--dsw-alias-label-tertiary); font-size: 12px; }\n.dmp-rail-free { flex: none; padding: 0 5px; border-radius: 5px; background: color-mix(in srgb, #2e9e5b 12%, transparent); color: #34b36a; font-size: 9px; font-style: normal; font-weight: 700; letter-spacing: .04em; line-height: 14px; }\n.dmp-rail-free-lane { color: #2e9e5b !important; font-weight: 600; }\n.dmp-rail-free-lane:hover { color: #2e9e5b !important; background: color-mix(in srgb, #2e9e5b 10%, transparent) !important; }\n.dmp-rail-free-lane.is-active { color: #2e9e5b !important; background: color-mix(in srgb, #2e9e5b 14%, transparent) !important; }\n.dmp-provider-item { display: flex; align-items: center; gap: 3px; }\n.dmp-provider-item > button:first-child { flex: 1 1 0; min-width: 0; }\n.dmp-provider-item.is-free-lane > button .dmp-rail-icon { color: #2e9e5b; }\n.dmp-providers .dmp-provider-refresh { flex: 0 0 auto; width: 24px; min-height: 24px; padding: 0; justify-content: center; border-radius: 7px; color: var(--dsw-alias-label-tertiary); font-size: 13px; line-height: 1; opacity: .48; transition: opacity .12s ease, color .12s ease, background .12s ease; }\n.dmp-provider-item:hover .dmp-provider-refresh, .dmp-providers .dmp-provider-refresh:focus-visible, .dmp-providers .dmp-provider-refresh.is-busy, .dmp-providers .dmp-provider-refresh.is-done { opacity: 1; }\n.dmp-providers .dmp-provider-refresh:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-brand-primary); }\n.dmp-providers .dmp-provider-refresh.is-busy { pointer-events: none; animation: dmp-spin 1s linear infinite; }\n.dmp-providers .dmp-provider-refresh.is-done { color: #2e9e5b; }\n@keyframes dmp-spin { to { transform: rotate(360deg); } }\n.dmp-rail-tools { flex: none; display: grid; grid-template-columns: repeat(5, 1fr); gap: 2px; padding: 6px 8px 8px; border-top: 1px solid var(--dsw-alias-border-inverted); }\n.dmp-rail-tools button { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; min-height: 42px; padding: 4px 0 3px; border-radius: 8px; font-size: 12px; color: var(--dsw-alias-label-secondary); }\n.dmp-rail-tools button span { font-size: 13px; line-height: 1; }\n.dmp-rail-tools button small { color: inherit; font-size: 9.5px; }\n.dmp-rail-tools button:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.dmp-rail-tools button.is-active { background: var(--dsw-alias-interactive-bg-hover-accent); color: var(--dsw-alias-brand-primary); }\n.dmp-status { display: flex; align-items: center; margin: 0 22px 10px; padding: 8px 10px; border-radius: 8px; background: color-mix(in srgb, #2e9e5b 12%, transparent); color: #2e9e5b; font-size: 12px; }\n.dmp-results { min-height: 0; overflow-y: auto; padding: 10px; }\n.dmp-group-header { position: sticky; top: 0; z-index: 2; margin: 14px -4px 4px; padding: 3px 5px; border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 90%, transparent); backdrop-filter: blur(8px); }\n.dmp-results > .dmp-group-header:first-child { margin-top: 2px; }\n.dmp-group-header button { display: flex; align-items: center; gap: 7px; width: 100%; min-height: 30px; padding: 4px 8px; border: 0; border-radius: 7px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; text-align: left; font: inherit; }\n.dmp-group-header button:hover { background: var(--dsw-alias-interactive-bg-hover); }\n.dmp-group-header strong { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: color-mix(in srgb, var(--dmp-provider, var(--dsw-alias-label-primary)) 80%, var(--dsw-alias-label-primary)); font-size: 12px; letter-spacing: .02em; }\n.dmp-group-header small { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }\n.dmp-group-chevron { margin-left: auto; color: var(--dsw-alias-label-tertiary); transition: transform .15s ease; }\n.dmp-group-header.is-collapsed .dmp-group-chevron { transform: rotate(-90deg); }\n.dmp-group-header.is-collapsed { opacity: .75; }\n.dmp-result { position: relative; width: 100%; display: flex; align-items: center; gap: 2px; border-radius: 10px; background: transparent; color: var(--dsw-alias-label-primary); }\n/* Provider identity: a thin accent rail on every row, bright on the active row. */\n.dmp-result::before { content: ''; position: absolute; left: 0; top: 9px; bottom: 9px; width: 3px; border-radius: 3px; background: var(--dmp-provider, transparent); opacity: .42; transition: opacity .12s ease; pointer-events: none; }\n.dmp-result:hover::before, .dmp-result.is-cursor::before, .dmp-result.is-current::before { opacity: 1; }\n.dmp-result:hover, .dmp-result.is-cursor { background: var(--dsw-alias-interactive-bg-hover); }\n.dmp-result.is-current { background: color-mix(in srgb, var(--dmp-provider, var(--dsw-alias-brand-primary)) 11%, transparent); }\n.dmp-result-select { flex: 1; min-width: 0; display: flex; align-items: center; gap: 10px; padding: 10px 5px 10px 11px; border: 0; background: transparent; color: inherit; cursor: pointer; text-align: left; font: inherit; }\n.dmp-result-select:focus-visible, .dmp-star:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }\n.dmp-result-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }\n.dmp-result-title { display: flex; align-items: center; gap: 7px; font-size: 13.5px; font-weight: 600; }\n.dmp-result-title em { padding: 1px 6px; border-radius: 5px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent); color: var(--dsw-alias-brand-primary); font-size: 9.5px; font-style: normal; font-weight: 500; }\n.dmp-result-meta { display: flex; align-items: center; gap: 8px; min-width: 0; color: var(--dsw-alias-label-tertiary); font-size: 11px; }\n.dmp-result-meta strong { color: color-mix(in srgb, var(--dmp-provider, var(--dsw-alias-label-tertiary)) 58%, var(--dsw-alias-label-secondary)); font-weight: 500; }\n.dmp-result-meta span { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 10.5px; color: var(--dsw-alias-label-secondary); }\n.dmp-result-meta span, .dmp-result-description { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.dmp-result-description { color: var(--dsw-alias-label-tertiary); font-size: 11px; }\n.dmp-reasoning { width: 21px; height: 21px; display: grid; place-items: center; border: 1px solid var(--dsw-alias-border-inverted); border-radius: 6px; color: var(--dsw-alias-label-tertiary); font-size: 10px; font-weight: 700; }\n.dmp-star { margin-right: 7px; padding: 4px; border: 0; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-dimmed); cursor: pointer; font: inherit; font-size: 16px; }\n.dmp-star:hover, .dmp-star.is-favorite { color: var(--dsw-alias-state-warn-primary); background: var(--dsw-alias-interactive-bg-hover); }\n.dmp-empty { display: grid; min-height: 220px; place-items: center; color: var(--dsw-alias-label-tertiary); font-size: 13px; }\n.dmp-footer { min-height: 66px; display: flex; align-items: center; gap: 20px; padding: 12px 20px; }\n.dmp-current { flex: 1; min-width: 0; min-height: 40px; display: flex; align-items: center; gap: 8px; padding: 6px 12px; border: 1px solid var(--dsw-alias-border-inverted); border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 72%, transparent); }\n.dmp-current span { flex: none; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }\n.dmp-current strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12.5px; color: color-mix(in srgb, var(--dmp-provider, var(--dsw-alias-label-primary)) 76%, var(--dsw-alias-label-primary)); }\n.dmp-current small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); }\n.dmp-effort { display: flex; align-items: center; gap: 8px; color: var(--dsw-alias-label-tertiary); font-size: 11px; }\n.dmp-effort select { height: 30px; max-width: 170px; border: 1px solid var(--dsw-alias-border-inverted); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); padding: 0 8px; }\n.dmp-failures { color: var(--dsw-alias-state-warn-primary); font-size: 11px; }\n.dmp-media { min-height: 0; overflow-y: auto; padding: 12px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 32%, transparent); }\n.dmp-media-intro { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 10px; padding: 11px 13px; border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 28%, var(--dsw-alias-border-inverted)); border-radius: 11px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, transparent); }\n.dmp-media-intro div { display: flex; flex-direction: column; gap: 2px; }\n.dmp-media-intro strong { font-size: 13px; }\n.dmp-media-intro span { color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 17px; }\n.dmp-media-intro .dmp-media-safety { flex: none; padding: 4px 8px; border-radius: 999px; background: color-mix(in srgb, #22a06b 15%, transparent); color: #22a06b; font-size: 10px; font-weight: 600; }\n.dmp-media-catalog { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 10px; padding: 9px 11px; border-bottom: 1px solid var(--dsw-alias-border-inverted); }\n.dmp-media-catalog div { display: flex; flex-direction: column; gap: 2px; min-width: 0; }\n.dmp-media-catalog strong { font-size: 12px; }\n.dmp-media-catalog span { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }\n.dmp-media-catalog button { flex: none; min-height: 29px; padding: 0 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; font: inherit; font-size: 10.5px; }\n.dmp-media-catalog button:hover:not(:disabled) { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }\n.dmp-media-catalog button:disabled { opacity: .5; cursor: default; }\n.dmp-media-error { margin-bottom: 10px; padding: 8px 10px; border-radius: 8px; background: var(--dsw-alias-state-error-secondary); color: var(--dsw-alias-state-error-primary); font-size: 12px; }\n.dmp-media-feedback { margin-bottom: 10px; padding: 9px 10px; border-radius: 8px; background: color-mix(in srgb, #22a06b 11%, var(--dsw-alias-bg-layer-2)); color: var(--dsw-alias-label-primary); font-size: 11px; }\n.dmp-media-feedback strong { display: block; margin-bottom: 4px; color: #22a06b; }\n.dmp-media-feedback pre { max-height: 110px; margin: 0; overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere; color: var(--dsw-alias-label-secondary); font: inherit; line-height: 16px; }\n.dmp-media-card { display: flex; flex-direction: column; gap: 10px; min-width: 0; padding: 12px; border: 1px solid var(--dsw-alias-border-inverted); border-radius: 12px; background: var(--dsw-alias-bg-layer-2); }\n.dmp-media-card-heading { display: flex; align-items: flex-start; gap: 9px; }\n.dmp-media-card-heading div { min-width: 0; }\n.dmp-media-card-heading h3 { margin: 0; font-size: 13px; line-height: 18px; }\n.dmp-media-card-heading p { margin: 2px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 15px; }\n.dmp-media-icon { width: 25px; height: 25px; flex: none; display: grid; place-items: center; border-radius: 7px; background: var(--dsw-alias-interactive-bg-hover-accent); color: var(--dsw-alias-brand-primary); font-size: 14px; font-weight: 700; }\n.dmp-media-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-bottom: 10px; }\n.dmp-media-fields { display: grid; grid-template-columns: minmax(0, 1fr) 120px; gap: 8px; }\n.dmp-media-field { min-width: 0; display: flex; flex-direction: column; gap: 4px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }\n.dmp-media-field input, .dmp-media-field textarea, .dmp-media-field select { width: 100%; box-sizing: border-box; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; outline: 0; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; }\n.dmp-media-field input, .dmp-media-field select { height: 32px; padding: 0 9px; }\n.dmp-media-field textarea { min-height: 58px; resize: vertical; padding: 8px 9px; line-height: 17px; }\n.dmp-media-field input:focus, .dmp-media-field textarea:focus, .dmp-media-field select:focus { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); }\n.dmp-media-field input::placeholder, .dmp-media-field textarea::placeholder { color: var(--dsw-alias-label-dimmed); }\n.dmp-media-paid-confirm { display: flex; align-items: flex-start; gap: 8px; padding: 8px 9px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 46%, var(--dsw-alias-border-inverted)); border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 9%, transparent); color: var(--dsw-alias-label-secondary); cursor: pointer; }\n.dmp-media-paid-confirm input { width: 14px; height: 14px; flex: none; margin: 2px 0 0; accent-color: var(--dsw-alias-state-warn-primary, #d97706); }\n.dmp-media-paid-confirm span { display: flex; flex-direction: column; gap: 2px; min-width: 0; }\n.dmp-media-paid-confirm strong { color: var(--dsw-alias-state-warn-primary, #d97706); font-size: 10.5px; line-height: 15px; }\n.dmp-media-paid-confirm small { color: var(--dsw-alias-label-tertiary); font-size: 9.5px; line-height: 14px; }\n.dmp-media-actions { display: flex; flex-wrap: wrap; gap: 7px; }\n.dmp-media-actions button, .dmp-media-primary { min-height: 31px; padding: 0 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); cursor: pointer; font: inherit; font-size: 11px; }\n.dmp-media-actions button:hover:not(:disabled), .dmp-media-primary:hover:not(:disabled) { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }\n.dmp-media-actions button.dmp-media-primary, .dmp-media-primary { align-self: flex-end; border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 50%, var(--dsw-alias-border-l2)); background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-label-on-primary, #fff); font-weight: 600; }\n.dmp-media-actions button.dmp-media-primary:hover:not(:disabled), .dmp-media-primary:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 88%, #000); color: var(--dsw-alias-label-on-primary, #fff); }\n.dmp-media-actions button:disabled, .dmp-media-primary:disabled { opacity: .5; cursor: default; }\n.dmp-media-job-row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto; align-items: end; gap: 8px; }\n.dmp-media-job-actions { flex-wrap: nowrap; }\n.dmp-relay { min-height: 0; overflow-y: auto; padding: 12px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 32%, transparent); }\n.dmp-relay-intro { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 10px; padding: 11px 13px; border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 28%, var(--dsw-alias-border-inverted)); border-radius: 11px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, transparent); }\n.dmp-relay-intro div { display: flex; flex-direction: column; gap: 2px; min-width: 0; }\n.dmp-relay-intro strong { font-size: 13px; }\n.dmp-relay-intro span { color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 16px; }\n.dmp-relay-intro .dmp-relay-status { flex: none; padding: 4px 8px; border-radius: 999px; background: color-mix(in srgb, #22a06b 15%, transparent); color: #22a06b; font-size: 10px; font-weight: 600; }\n.dmp-relay-card { position: relative; display: flex; flex-direction: column; gap: 10px; margin-bottom: 10px; padding: 12px; border: 1px solid var(--dsw-alias-border-inverted); border-radius: 12px; background: var(--dsw-alias-bg-layer-2); }\n.dmp-relay-card-heading { display: flex; align-items: flex-start; gap: 9px; }\n.dmp-relay-card-heading div { min-width: 0; }\n.dmp-relay-card-heading h3 { margin: 0; font-size: 13px; line-height: 18px; }\n.dmp-relay-card-heading p { margin: 2px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 15px; }\n.dmp-relay-icon { width: 25px; height: 25px; flex: none; display: grid; place-items: center; border-radius: 7px; background: var(--dsw-alias-interactive-bg-hover-accent); color: var(--dsw-alias-brand-primary); font-size: 13px; font-weight: 700; }\n.dmp-relay-route { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: 7px; }\n.dmp-relay-route span { min-width: 0; padding: 8px; border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); text-align: center; font-size: 10.5px; }\n.dmp-relay-route b { color: var(--dsw-alias-brand-primary); font-size: 12px; }\n.dmp-relay-note, .dmp-relay-warning, .dmp-relay-base-example { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 15px; }\n.dmp-relay-details { display: grid; gap: 1px; margin: 0; overflow: hidden; border: 1px solid var(--dsw-alias-border-inverted); border-radius: 9px; background: var(--dsw-alias-border-inverted); }\n.dmp-relay-details > div { min-width: 0; display: grid; grid-template-columns: 145px minmax(0, 1fr); align-items: center; gap: 10px; padding: 8px 9px; background: var(--dsw-alias-bg-layer-1); }\n.dmp-relay-details dt { color: var(--dsw-alias-label-tertiary); font-size: 10px; }\n.dmp-relay-details dd { min-width: 0; display: flex; align-items: center; gap: 7px; margin: 0; color: var(--dsw-alias-label-secondary); font-size: 10.5px; }\n.dmp-relay-details code, .dmp-relay-base-example code { min-width: 0; overflow: hidden; color: var(--dsw-alias-label-primary); text-overflow: ellipsis; white-space: nowrap; }\n.dmp-relay-strategies { display: grid; gap: 7px; padding: 9px; border: 1px solid var(--dsw-alias-border-inverted); border-radius: 9px; background: var(--dsw-alias-bg-layer-1); }\n.dmp-relay-strategies strong { color: var(--dsw-alias-label-secondary); font-size: 10.5px; }\n.dmp-relay-strategies ol { display: grid; gap: 5px; margin: 0; padding-left: 20px; color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 15px; }\n.dmp-relay-strategies li { padding-left: 2px; }\n.dmp-relay-strategies li code { margin-right: 6px; color: var(--dsw-alias-brand-primary); }\n.dmp-relay-strategies li span { color: var(--dsw-alias-label-tertiary); }\n.dmp-relay-details button, .dmp-relay-actions button, .dmp-relay-copy-code { flex: none; min-height: 29px; padding: 0 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); cursor: pointer; font: inherit; font-size: 10.5px; }\n.dmp-relay-details button:hover, .dmp-relay-actions button:hover, .dmp-relay-copy-code:hover { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }\n.dmp-relay-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 7px; }\n.dmp-relay-actions button.dmp-relay-primary { border-color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-label-on-primary, #fff); font-weight: 600; }\n.dmp-relay-code { max-height: 230px; margin: 0; overflow: auto; padding: 10px; border: 1px solid var(--dsw-alias-border-inverted); border-radius: 9px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 15px; white-space: pre; }\n.dmp-relay-copy-code { align-self: flex-end; }\n.dmp-relay-expand ol { margin: 0; padding-left: 21px; color: var(--dsw-alias-label-secondary); font-size: 10.5px; line-height: 16px; }\n.dmp-relay-warning { padding: 8px 9px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 44%, var(--dsw-alias-border-inverted)); border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 8%, transparent); color: var(--dsw-alias-state-warn-primary, #d97706); }\n.dmp-config { min-height: 0; overflow-y: auto; padding: 12px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 32%, transparent); }\n.dmp-config-toolbar, .dmp-config-card-heading, .dmp-config-status-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }\n.dmp-config-status-row { flex-wrap: wrap; row-gap: 8px; }\n.dmp-config-protocol-model { white-space: nowrap; }\n.dmp-config-status-row > div { flex-wrap: wrap; row-gap: 6px; }\n.dmp-config-toolbar { margin-bottom: 10px; padding: 10px 12px; border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 26%, var(--dsw-alias-border-inverted)); border-radius: 11px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 6%, transparent); }\n.dmp-config-toolbar > div:first-child { display: flex; flex-direction: column; gap: 2px; min-width: 0; }\n.dmp-config-toolbar strong { font-size: 13px; }\n.dmp-config-toolbar span, .dmp-config-card-heading p, .dmp-config-status-row, .dmp-config-heading-actions > span { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 15px; }\n.dmp-config-toolbar-actions, .dmp-config-heading-actions, .dmp-config-provider-actions, .dmp-config-status-row > div, .dmp-config-key-input, .dmp-config-preset, .dmp-config-model-top > div { display: flex; align-items: center; gap: 8px; }\n.dmp-config-toolbar-actions { flex-wrap: wrap; row-gap: 6px; }\n.dmp-config-dirty { padding: 3px 7px; border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 12%, transparent); color: var(--dsw-alias-state-warn-primary, #d97706) !important; font-size: 9.5px !important; font-weight: 600; }\n.dmp-config-compat-warning { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 10px; padding: 10px 12px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 44%, var(--dsw-alias-border-inverted)); border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 9%, var(--dsw-alias-bg-layer-2)); }\n.dmp-config-compat-warning > div { min-width: 0; display: flex; flex-direction: column; gap: 3px; }\n.dmp-config-compat-warning strong { color: var(--dsw-alias-state-warn-primary, #d97706); font-size: 11.5px; }\n.dmp-config-compat-warning span { color: var(--dsw-alias-label-secondary); font-size: 10.5px; line-height: 15px; overflow-wrap: anywhere; }\n.dmp-config-compat-warning button { flex: none; min-height: 31px; padding: 0 10px; border: 1px solid var(--dsw-alias-state-warn-primary, #d97706); border-radius: 8px; background: var(--dsw-alias-state-warn-primary, #d97706); color: #fff; cursor: pointer; font-size: 10.5px; font-weight: 600; }\n.dmp-config button, .dmp-config select { font: inherit; }\n.dmp-config-toolbar button, .dmp-config-card-heading button, .dmp-config-provider-actions button, .dmp-config-status-row button, .dmp-config-preset button, .dmp-config-model-top button { min-height: 29px; padding: 0 11px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 11px; }\n.dmp-config-toolbar button:hover:not(:disabled), .dmp-config-card-heading button:hover:not(:disabled), .dmp-config-provider-actions button:hover:not(:disabled), .dmp-config-status-row button:hover:not(:disabled), .dmp-config-preset button:hover:not(:disabled), .dmp-config-model-top button:hover:not(:disabled) { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }\n.dmp-config button.dmp-danger { color: var(--dsw-alias-state-error-primary); }\n.dmp-config button.dmp-danger:hover:not(:disabled) { border-color: var(--dsw-alias-state-error-primary); color: var(--dsw-alias-state-error-primary); }\n.dmp-config button:disabled { opacity: .5; cursor: default; }\n.dmp-config-card { margin-bottom: 10px; padding: 12px; border: 1px solid var(--dsw-alias-border-inverted); border-radius: 12px; background: var(--dsw-alias-bg-layer-2); }\n.dmp-config-card-heading { align-items: flex-start; margin-bottom: 11px; }\n.dmp-config-card-heading h3 { margin: 0; font-size: 13px; line-height: 18px; }\n.dmp-config-card-heading p { margin: 2px 0 0; }\n.dmp-config-retry-preset { flex: none; padding: 4px 8px; border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); color: var(--dsw-alias-brand-primary); font-size: 10px; font-weight: 650; }\n.dmp-config-retry-note { display: flex; flex-direction: column; justify-content: center; gap: 2px; min-height: 54px; padding: 8px 10px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 38%, var(--dsw-alias-border-inverted)); border-radius: 9px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 7%, transparent); }\n.dmp-config-retry-note strong { color: var(--dsw-alias-state-warn-primary, #d97706); font-size: 10.5px; }\n.dmp-config-retry-note span { color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 14px; }\n.dmp-config-model-retry { display: flex; align-items: end; gap: 6px; }\n.dmp-config-model-retry > label { flex: 1; }\n.dmp-config-model-retry > input { width: 76px; height: 32px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); padding: 0 8px; }\n.dmp-config-provider-actions { flex-wrap: wrap; justify-content: flex-end; }\n.dmp-config-provider-actions select { min-width: 190px; height: 31px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); padding: 0 8px; }\n.dmp-config-provider-grid, .dmp-config-model-grid, .dmp-config-compat-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 9px; }\n.dmp-config-span-2 { grid-column: span 2; }\n.dmp-config-protocol-note { grid-column: span 3; align-self: end; min-height: 32px; display: flex; align-items: center; padding: 0 9px; border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, transparent); color: var(--dsw-alias-label-tertiary); font-size: 10px; line-height: 14px; }\n.dmp-config-key-field { grid-column: span 3; }\n.dmp-config-key-input input { flex: 1; min-width: 0; }\n.dmp-config-key-input button { flex: none; min-height: 30px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 7px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 10px; }\n.dmp-config-status-row { margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--dsw-alias-border-inverted); }\n.dmp-config-status-row > span.is-ok { color: #22a06b; }\n.dmp-config-status-row > div { margin-left: auto; }\n.dmp-config-protocol-model { display: flex; align-items: center; gap: 6px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }\n.dmp-config-protocol-model select { max-width: 190px; height: 29px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 7px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); padding: 0 7px; font: inherit; font-size: 10.5px; }\n.dmp-config-status-row button.dmp-media-primary { border-color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-label-on-primary, #fff); }\n.dmp-config-protocol-results { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; margin-top: 9px; padding-top: 9px; border-top: 1px solid var(--dsw-alias-border-inverted); font-size: 10.5px; }\n.dmp-config-protocol-results span { display: inline-flex; align-items: baseline; gap: 4px; color: var(--dsw-alias-label-secondary); }\n.dmp-config-protocol-results span.is-ok { color: #22a06b; }\n.dmp-config-protocol-results span.is-error { color: var(--dsw-alias-state-error-primary); }\n.dmp-config-protocol-results button { min-height: 27px; padding: 0 8px; border: 1px solid var(--dsw-alias-brand-primary); border-radius: 7px; background: transparent; color: var(--dsw-alias-brand-primary); cursor: pointer; font-size: 10px; }\n.dmp-config-protocol-scan { margin-top: 9px; padding: 10px; border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, var(--dsw-alias-border-inverted)); border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 5%, var(--dsw-alias-bg-layer-2)); }\n.dmp-config-protocol-scan-heading { display: flex; align-items: center; justify-content: space-between; gap: 10px; }\n.dmp-config-protocol-scan-heading > div { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }\n.dmp-config-protocol-scan-heading > div:first-child { min-width: 0; flex-direction: column; align-items: flex-start; gap: 2px; }\n.dmp-config-protocol-scan-heading strong { font-size: 11.5px; }\n.dmp-config-protocol-scan-heading span, .dmp-config-protocol-scan > p { color: var(--dsw-alias-label-tertiary); font-size: 10px; line-height: 14px; }\n.dmp-config-protocol-scan-heading button { min-height: 27px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 7px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 10px; }\n.dmp-config-protocol-scan-heading button.dmp-media-primary { border-color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-label-on-primary, #fff); }\n.dmp-config-protocol-scan > p { margin: 8px 0 0; padding: 7px 8px; border-radius: 7px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, transparent); }\n.dmp-config-protocol-scan-list { display: flex; flex-direction: column; gap: 5px; max-height: 300px; overflow-y: auto; margin-top: 8px; }\n.dmp-config-protocol-scan-list article { padding: 7px 8px; border: 1px solid var(--dsw-alias-border-inverted); border-radius: 7px; background: var(--dsw-alias-bg-layer-1); }\n.dmp-config-protocol-scan-list article > div { display: flex; align-items: center; justify-content: space-between; gap: 8px; }\n.dmp-config-protocol-scan-list article strong, .dmp-config-protocol-scan-list article span { font-size: 10px; }\n.dmp-config-protocol-scan-list article span { color: var(--dsw-alias-label-secondary); }\n.dmp-config-protocol-scan-list article small { display: block; margin-top: 3px; color: var(--dsw-alias-label-tertiary); font-size: 9px; line-height: 13px; overflow-wrap: anywhere; }\n.dmp-config-protocol-scan-list article.is-responses-preferred, .dmp-config-protocol-scan-list article.is-both { border-color: color-mix(in srgb, #22a06b 44%, var(--dsw-alias-border-inverted)); }\n.dmp-config-protocol-scan-list article.is-completions-only { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 48%, var(--dsw-alias-border-inverted)); }\n.dmp-config-protocol-scan-list article.is-unsupported { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 42%, var(--dsw-alias-border-inverted)); }\n.dmp-config-catalog-note { margin: 0 0 10px; padding: 8px 10px; border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, var(--dsw-alias-border-inverted)); border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 6%, var(--dsw-alias-bg-layer-2)); color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 15px; }\n.dmp-config-key-validation { display: flex; align-items: baseline; flex-wrap: wrap; gap: 6px; margin-top: 9px; padding-top: 9px; border-top: 1px solid var(--dsw-alias-border-inverted); font-size: 10.5px; }\n.dmp-config-key-validation strong { font-weight: 600; }\n.dmp-config-key-validation span { color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }\n.dmp-config-key-validation.is-valid strong { color: #22a06b; }\n.dmp-config-key-validation.is-invalid strong, .dmp-config-key-validation.is-blocked strong { color: var(--dsw-alias-state-error-primary); }\n.dmp-config-key-validation.is-unavailable strong { color: var(--dsw-alias-state-warn-primary, #d97706); }\n.dmp-config-key-validation.is-unknown strong { color: var(--dsw-alias-label-tertiary); }\n.dmp-config-batch-results { margin-bottom: 10px; padding: 10px 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 11px; background: var(--dsw-alias-bg-layer-2); }\n.dmp-config-batch-heading { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 8px; }\n.dmp-config-batch-heading > div { display: flex; flex-direction: column; gap: 2px; }\n.dmp-config-batch-heading strong { font-size: 12px; }\n.dmp-config-batch-heading span { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }\n.dmp-config-batch-heading button, .dmp-config-batch-list button, .dmp-config-reasoning-toolbar button { min-height: 27px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 7px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 10px; }\n.dmp-config-batch-list { display: flex; flex-direction: column; gap: 6px; }\n.dmp-config-batch-list article { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 9px; border: 1px solid var(--dsw-alias-border-inverted); border-radius: 8px; }\n.dmp-config-batch-list article > div { display: flex; flex-direction: column; gap: 2px; min-width: 0; }\n.dmp-config-batch-list article > div:last-child { align-items: flex-end; flex: none; }\n.dmp-config-batch-list article strong, .dmp-config-batch-list article > div:last-child > span { font-size: 10.5px; }\n.dmp-config-batch-list article span, .dmp-config-batch-list article small { color: var(--dsw-alias-label-tertiary); font-size: 9.5px; overflow-wrap: anywhere; }\n.dmp-config-batch-list article.is-valid { border-color: color-mix(in srgb, #22a06b 48%, var(--dsw-alias-border-inverted)); }\n.dmp-config-batch-list article.is-valid > div:last-child > span { color: #22a06b; }\n.dmp-config-batch-list article.is-invalid, .dmp-config-batch-list article.is-blocked, .dmp-config-batch-list article.is-missing { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 48%, var(--dsw-alias-border-inverted)); }\n.dmp-config-batch-list article.is-invalid > div:last-child > span, .dmp-config-batch-list article.is-blocked > div:last-child > span, .dmp-config-batch-list article.is-missing > div:last-child > span { color: var(--dsw-alias-state-error-primary); }\n.dmp-config-free-picker { margin-top: 10px; padding: 10px; border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 32%, var(--dsw-alias-border-inverted)); border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 5%, var(--dsw-alias-bg-layer-2)); }\n.dmp-config-free-picker-heading, .dmp-config-free-picker-toolbar, .dmp-config-free-picker-footer { display: flex; align-items: center; justify-content: space-between; gap: 8px; }\n.dmp-config-free-picker-heading > div { display: flex; flex-direction: column; gap: 2px; min-width: 0; }\n.dmp-config-free-picker-heading strong { font-size: 12px; }\n.dmp-config-free-picker-heading span, .dmp-config-free-picker-footer span { color: var(--dsw-alias-label-tertiary); font-size: 10px; line-height: 14px; }\n.dmp-config-free-picker button { min-height: 27px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 7px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 10px; }\n.dmp-config-free-picker button:hover:not(:disabled) { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }\n.dmp-config-free-picker button:disabled { opacity: .5; cursor: default; }\n.dmp-config-free-picker-toolbar { justify-content: flex-start; flex-wrap: wrap; margin-top: 9px; }\n.dmp-config-free-picker-toolbar input { width: min(260px, 100%); height: 29px; box-sizing: border-box; border: 1px solid var(--dsw-alias-border-l2); border-radius: 7px; outline: 0; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); padding: 0 8px; font: inherit; font-size: 10.5px; }\n.dmp-config-free-picker-toolbar input:focus { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); }\n.dmp-config-free-picker-list { display: flex; flex-direction: column; gap: 5px; max-height: 310px; overflow-y: auto; margin-top: 9px; padding-right: 2px; }\n.dmp-config-free-picker-list > label { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 8px; padding: 7px 8px; border: 1px solid var(--dsw-alias-border-inverted); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); cursor: pointer; }\n.dmp-config-free-picker-list > label:hover { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 48%, var(--dsw-alias-border-inverted)); }\n.dmp-config-free-picker-list input { accent-color: var(--dsw-alias-brand-primary); }\n.dmp-config-free-picker-model, .dmp-config-free-picker-meta { display: flex; min-width: 0; }\n.dmp-config-free-picker-model { flex-direction: column; gap: 1px; }\n.dmp-config-free-picker-model strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10.5px; }\n.dmp-config-free-picker-model small, .dmp-config-free-picker-meta small { color: var(--dsw-alias-label-tertiary); font-size: 9px; }\n.dmp-config-free-picker-model small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.dmp-config-free-picker-meta { align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 5px 8px; }\n.dmp-config-free-picker-meta em { padding: 1px 5px; border-radius: 999px; background: color-mix(in srgb, #22a06b 12%, transparent); color: #22a06b; font-size: 8.5px; font-style: normal; font-weight: 700; }\n.dmp-config-free-picker-footer { margin-top: 9px; padding-top: 9px; border-top: 1px solid var(--dsw-alias-border-inverted); }\n.dmp-config-free-picker-footer button.dmp-media-primary { flex: none; border-color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-label-on-primary, #fff); }\n.dmp-config-heading-actions { flex-wrap: wrap; justify-content: flex-end; }\n.dmp-config-model-search { width: 190px; height: 29px; box-sizing: border-box; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; outline: 0; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); padding: 0 9px; font: inherit; font-size: 10.5px; }\n.dmp-config-model-search:focus { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); }\n.dmp-config-models { display: flex; flex-direction: column; gap: 9px; }\n.dmp-config-empty { min-height: 90px; display: grid; place-items: center; color: var(--dsw-alias-label-tertiary); font-size: 11px; }\n.dmp-config-model { padding: 10px; border: 1px solid var(--dsw-alias-border-inverted); border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 70%, transparent); }\n.dmp-config-model-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 8px; }\n.dmp-config-model-title { display: flex; align-items: center; gap: 7px; min-width: 0; }\n.dmp-config-model-title > strong { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; }\n.dmp-config-model-title > small { flex: 0 0 auto; padding: 1px 6px; border: 1px solid color-mix(in srgb, #22a06b 38%, transparent); border-radius: 999px; background: color-mix(in srgb, #22a06b 12%, transparent); color: #22a06b; font-size: 9px; font-weight: 700; line-height: 15px; text-transform: uppercase; }\n.dmp-config-model-top button { min-height: 25px; color: var(--dsw-alias-state-error-primary); }\n.dmp-config-inputs { grid-column: span 2; min-width: 0; display: flex; align-items: center; flex-wrap: wrap; gap: 9px; margin: 0; padding: 5px 8px 7px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; }\n.dmp-config-inputs legend { padding: 0 4px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }\n.dmp-config-inputs label { display: flex; align-items: center; gap: 4px; color: var(--dsw-alias-label-secondary); font-size: 10.5px; }\n.dmp-config-inputs input { accent-color: var(--dsw-alias-brand-primary); }\n.dmp-config-inputs small { color: var(--dsw-alias-label-dimmed); font-size: 9.5px; }\n.dmp-config-preset { grid-column: span 2; align-items: end; min-width: 0; }\n.dmp-config-preset .dmp-media-field { flex: 1; }\n.dmp-config-preset a { flex: none; max-width: 110px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-brand-primary); font-size: 9.5px; text-decoration: none; }\n.dmp-config-preset > small { flex: none; max-width: 150px; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; line-height: 13px; }\n.dmp-config-compat { margin-top: 8px; border-top: 1px solid var(--dsw-alias-border-inverted); }\n.dmp-config-compat summary { padding-top: 8px; color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 10.5px; }\n.dmp-config-compat-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); padding-top: 8px; }\n.dmp-config-compat p { margin: 8px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 10px; }\n.dmp-config-reasoning { margin-top: 8px; border-top: 1px solid var(--dsw-alias-border-inverted); }\n.dmp-config-reasoning summary { padding-top: 8px; color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 10.5px; }\n.dmp-config-reasoning-toolbar { display: flex; align-items: end; gap: 8px; padding-top: 8px; }\n.dmp-config-reasoning-toolbar > label { width: 190px; flex: none; }\n.dmp-config-reasoning-toolbar small { color: var(--dsw-alias-label-tertiary); font-size: 9.5px; line-height: 14px; }\n.dmp-config-reasoning-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 7px; margin-top: 8px; }\n.dmp-config-reasoning-grid > label { display: flex; flex-direction: column; gap: 4px; padding: 7px; border: 1px solid var(--dsw-alias-border-inverted); border-radius: 7px; }\n.dmp-config-reasoning-grid span { color: var(--dsw-alias-label-secondary); font-size: 10px; }\n.dmp-config-reasoning-grid input[type='text'], .dmp-config-reasoning-grid > label > input { width: 100%; min-width: 0; height: 27px; box-sizing: border-box; border: 1px solid var(--dsw-alias-border-l2); border-radius: 6px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); padding: 0 7px; font: inherit; font-size: 10px; }\n@media (max-width: 680px) { .dmp-overlay { padding: 8px; } .dmp-dialog { width: 100%; height: min(680px, calc(100vh - 16px)); border-radius: 14px; } .dmp-body { grid-template-columns: 125px minmax(0, 1fr) !important; } .dmp-rail-resizer { display: none; } .dmp-providers { padding: 7px; } .dmp-result-description, .dmp-trigger kbd { display: none; } .dmp-footer { flex-wrap: wrap; } }\n@media (max-width: 760px) { .dmp-media-grid { grid-template-columns: 1fr; } .dmp-media-job-row { grid-template-columns: 1fr; } .dmp-media-job-actions { flex-wrap: wrap; } }\n@media (max-width: 760px) { .dmp-relay-route { grid-template-columns: 1fr; } .dmp-relay-route b { transform: rotate(90deg); text-align: center; } .dmp-relay-details > div { grid-template-columns: 1fr; gap: 4px; } .dmp-relay-details dd { align-items: stretch; flex-direction: column; } .dmp-relay-details code { white-space: normal; overflow-wrap: anywhere; } }\n@media (max-width: 820px) { .dmp-config-provider-grid, .dmp-config-model-grid, .dmp-config-compat-grid, .dmp-config-reasoning-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .dmp-config-span-2, .dmp-config-key-field, .dmp-config-protocol-note, .dmp-config-inputs, .dmp-config-preset { grid-column: span 2; } .dmp-config-toolbar, .dmp-config-card-heading, .dmp-config-status-row, .dmp-config-compat-warning, .dmp-config-batch-list article, .dmp-config-reasoning-toolbar, .dmp-config-free-picker-heading, .dmp-config-free-picker-footer, .dmp-config-protocol-scan-heading { align-items: stretch; flex-direction: column; } .dmp-config-toolbar-actions, .dmp-config-heading-actions, .dmp-config-provider-actions, .dmp-config-status-row > div, .dmp-config-protocol-scan-heading > div { justify-content: flex-start; margin-left: 0; flex-wrap: wrap; } .dmp-config-model-search, .dmp-config-reasoning-toolbar > label { width: min(100%, 260px); } .dmp-config-batch-list article > div:last-child { align-items: flex-start; } .dmp-config-free-picker-list > label { grid-template-columns: auto minmax(0, 1fr); } .dmp-config-free-picker-meta { grid-column: 2; justify-content: flex-start; } }\n\n/* ---- provider catalog cards + template gallery + free sync (v0.11) ---- */\n.dmp-config-provider-browser { display: flex; flex-direction: column; gap: 8px; margin-bottom: 12px; }\n.dmp-config-provider-browser-bar { display: flex; align-items: center; gap: 10px; }\n.dmp-config-provider-browser-bar input { flex: 1; min-width: 0; height: 32px; box-sizing: border-box; border: 1px solid var(--dsw-alias-border-l2); border-radius: 9px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); padding: 0 10px; font: inherit; font-size: 12px; }\n.dmp-config-provider-browser-bar input:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -1px; }\n.dmp-config-provider-browser-bar span { flex: none; color: var(--dsw-alias-label-tertiary); font-size: 11px; }\n.dmp-config-provider-cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }\n.dmp-config-provider-filters { display: flex; flex-wrap: wrap; gap: 6px; }\n.dmp-config-provider-filters button { display: inline-flex; align-items: center; gap: 5px; padding: 4px 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); cursor: pointer; font: inherit; font-size: 10.5px; }\n.dmp-config-provider-filters button:hover:not(:disabled) { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }\n.dmp-config-provider-filters button.is-active { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 55%, transparent); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); color: var(--dsw-alias-brand-primary); font-weight: 650; }\n.dmp-config-provider-filters small { color: inherit; opacity: .75; }\n.dmp-config-provider-groups { display: flex; flex-direction: column; gap: 8px; max-height: 264px; overflow-y: auto; padding-right: 2px; }\n.dmp-config-provider-route-group { display: flex; flex-direction: column; gap: 6px; }\n.dmp-config-provider-route-group + .dmp-config-provider-route-group { padding-top: 7px; border-top: 1px solid var(--dsw-alias-border-inverted); }\n.dmp-config-provider-route-group > header { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 0 2px; }\n.dmp-config-provider-route-group > header strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11.5px; }\n.dmp-config-provider-route-group > header small { display: block; color: var(--dsw-alias-label-tertiary); font-size: 10px; }\n.dmp-config-provider-protocols { display: inline-flex; flex: none; gap: 4px; }\n.dmp-config-provider-protocols em { padding: 1px 6px; border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 34%, transparent); border-radius: 999px; color: var(--dsw-alias-brand-primary); font-size: 9px; font-style: normal; font-weight: 650; }\n.dmp-config-provider-card { display: flex; align-items: center; gap: 10px; min-height: 56px; padding: 9px 11px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 11px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); cursor: pointer; text-align: left; font: inherit; }\n.dmp-config-provider-card:hover:not(:disabled) { border-color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-interactive-bg-hover); }\n.dmp-config-provider-card.is-active { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, transparent); }\n.dmp-config-provider-card.is-blank { border-style: dashed; color: var(--dsw-alias-label-secondary); }\n.dmp-config-provider-card:disabled { opacity: 0.55; cursor: default; }\n.dmp-config-provider-card-icon { flex: none; display: grid; place-items: center; width: 34px; height: 34px; border-radius: 9px; background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-brand-primary); font-size: 18px; font-weight: 700; }\n.dmp-config-provider-card-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }\n.dmp-config-provider-card-main strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12.5px; }\n.dmp-config-provider-card-main small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }\n.dmp-config-provider-card-free { flex: none; padding: 1px 7px; border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-state-ok-primary, #2e9e5b) 16%, transparent); color: var(--dsw-alias-state-ok-primary, #2e9e5b); font-size: 9.5px; font-style: normal; font-weight: 600; }\n.dmp-config-template-dialog { width: min(880px, calc(100vw - 48px)); height: min(680px, calc(100vh - 64px)); }\n.dmp-config-template-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; }\n.dmp-config-template-heading strong { font-size: 12.5px; }\n.dmp-config-template-heading span { display: block; margin-top: 2px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }\n.dmp-config-template-toolbar { display: flex; align-items: center; gap: 8px; }\n.dmp-config-template-toolbar input { width: min(240px, 100%); height: 30px; box-sizing: border-box; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); padding: 0 9px; font: inherit; font-size: 11.5px; }\n.dmp-config-template-group h4 { margin: 2px 0 6px; color: var(--dsw-alias-label-secondary); font-size: 11px; font-weight: 600; }\n.dmp-config-template-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }\n.dmp-config-freesync-state { flex: none; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }\n@media (max-width: 820px) { .dmp-config-provider-cards, .dmp-config-template-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }\n\n/* ---- diagram-style effort control + import picker polish (v0.12 → v0.20) ---- */\n.dmp-footer { flex-wrap: wrap; row-gap: 8px; }\n.dmp-effort-seg { flex: 1 1 250px; min-width: 250px; max-width: 430px; display: flex; flex-direction: column; gap: 4px; padding: 6px 10px 7px; border: 1px solid var(--dsw-alias-border-inverted); border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 72%, transparent); }\n.dmp-effort-seg-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }\n.dmp-effort-seg-head span { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }\n.dmp-effort-seg-head strong { color: var(--dsw-alias-brand-primary); font-size: 11.5px; }\n.dmp-effort-seg-track { position: relative; display: flex; gap: 2px; padding: 2px; border: 1px solid var(--dsw-alias-border-inverted); border-radius: 9px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 88%, transparent); }\n.dmp-effort-seg-thumb { position: absolute; top: 2px; bottom: 2px; left: 2px; border-radius: 7px; background: linear-gradient(135deg, var(--dsw-alias-brand-primary), color-mix(in srgb, var(--dsw-alias-brand-primary) 62%, #8b5cf6)); box-shadow: 0 1px 6px color-mix(in srgb, var(--dsw-alias-brand-primary) 35%, transparent); transition: transform .18s cubic-bezier(.3, .8, .3, 1); }\n.dmp-effort-seg-track button { position: relative; z-index: 1; flex: 1 1 0; min-width: 0; display: grid; place-items: center; min-height: 26px; padding: 3px 2px; border: 0; border-radius: 7px; background: transparent; color: var(--dsw-alias-label-tertiary); cursor: pointer; transition: color .15s ease, transform .12s ease; }\n.dmp-effort-seg-track button + button::after { content: ''; position: absolute; top: 4px; bottom: 4px; left: -2.5px; width: 1px; border-radius: 1px; background: color-mix(in srgb, var(--dsw-alias-label-tertiary) 26%, transparent); }\n.dmp-effort-seg-track button.is-active::after, .dmp-effort-seg-track button.is-active + button::after { opacity: 0; }\n.dmp-effort-seg-track button:hover:not(:disabled) { color: var(--dsw-alias-label-primary); transform: translateY(-1px); }\n.dmp-effort-seg-track button.is-active { color: #fff; }\n.dmp-effort-seg-track button:disabled { cursor: default; }\n.dmp-effort-seg-track button:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }\n.dmp-effort-seg.is-busy { opacity: .6; pointer-events: none; }\n.dmp-effort-glyph { display: block; }\n.dmp-config-import-picker .dmp-config-free-picker-list { max-height: 300px; }\n.dmp-config-import-picker .dmp-config-free-picker-list label { cursor: pointer; transition: background .1s ease; }\n.dmp-config-import-picker .dmp-config-free-picker-list label:hover { background: var(--dsw-alias-interactive-bg-hover); }\n.dmp-config-free-reasoning { margin-left: 5px; padding: 0 4px; border-radius: 5px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent); color: var(--dsw-alias-brand-primary); font-size: 9px; font-style: normal; font-weight: 700; vertical-align: 1px; }\n\n\n.dmp-config-template-dialog-body { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 12px; overflow-y: auto; padding: 0 22px 20px; }\n.dmp-config-template-dialog .dmp-config-template-toolbar input { width: min(320px, 100%); height: 34px; }\n.dmp-config-template-dialog .dmp-config-template-group h4 { margin: 4px 0 6px; padding-top: 2px; border-top: 1px solid var(--dsw-alias-border-inverted); }\n.dmp-config-template-dialog .dmp-config-provider-card { background: var(--dsw-alias-bg-layer-1); }\n\n\n/* media provider switch + dimensions (v0.23.0) */\n.dmp-media-provider-row { display: inline-flex; gap: 4px; padding: 3px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 72%, transparent); }\n.dmp-media-provider-row button { padding: 5px 12px; border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-tertiary); cursor: pointer; font: inherit; font-size: 11.5px; }\n.dmp-media-provider-row button:hover:not(:disabled) { color: var(--dsw-alias-label-primary); }\n.dmp-media-provider-row button.is-active { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); color: var(--dsw-alias-brand-primary); font-weight: 600; }\n.dmp-media-dimensions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }\n.dmp-media-hint { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 11px; }\n\n/* upstream-check prune confirmation card (v0.22.0) */\n.dmp-prune-card { display: flex; flex-direction: column; gap: 8px; margin: 0 22px 12px; padding: 12px 14px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d08b3c) 42%, var(--dsw-alias-border-inverted)); border-radius: 12px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d08b3c) 7%, transparent); }\n.dmp-prune-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }\n.dmp-prune-head strong { font-size: 12.5px; }\n.dmp-prune-head button { border: 0; background: transparent; color: var(--dsw-alias-label-tertiary); cursor: pointer; font-size: 16px; }\n.dmp-prune-card > p { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 11px; }\n.dmp-prune-row { display: flex; align-items: center; gap: 10px; padding: 7px 10px; border: 1px solid var(--dsw-alias-border-inverted); border-radius: 9px; background: var(--dsw-alias-bg-layer-1); }\n.dmp-prune-row > span { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }\n.dmp-prune-row em { color: var(--dsw-alias-label-primary); font-size: 11.5px; font-style: normal; font-weight: 600; }\n.dmp-prune-row small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }\n.dmp-prune-row button { flex: none; min-height: 26px; padding: 0 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 11px; }\n.dmp-prune-row button:hover { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }\n.dmp-prune-row.as-toggle { padding: 0; border: 0; background: transparent; gap: 8px; }\n.dmp-prune-row.as-toggle button { flex: 1 1 0; min-height: 30px; }\n.dmp-prune-row.as-toggle button.is-on { border-color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent); color: var(--dsw-alias-brand-primary); font-weight: 600; }\n.dmp-prune-foot { gap: 8px; justify-content: flex-end; }\n.dmp-prune-foot { display: flex; justify-content: flex-end; }\n.dmp-prune-foot button { min-height: 26px; padding: 0 14px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 11px; }\n.dmp-prune-foot button:hover { color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-label-tertiary); }\n\n/* provider view header with inline free refresh (v0.21.2) */\n.dmp-provider-header { display: flex; align-items: center; gap: 8px; margin: 0 2px 10px; padding: 8px 12px; border: 1px solid var(--dsw-alias-border-inverted); border-left: 3px solid var(--dmp-provider, var(--dsw-alias-border-inverted)); border-radius: 11px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 72%, transparent); }\n.dmp-provider-header strong { font-size: 13px; color: color-mix(in srgb, var(--dmp-provider, var(--dsw-alias-label-primary)) 76%, var(--dsw-alias-label-primary)); }\n.dmp-provider-header small { color: var(--dsw-alias-label-tertiary); font-size: 11px; }\n.dmp-provider-header-refresh { margin-left: auto; display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 38%, transparent); border-radius: 9px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, transparent); color: var(--dsw-alias-brand-primary); font: 600 11.5px/1 var(--sans-fallback, inherit); font-family: inherit; font-size: 11.5px; cursor: pointer; transition: background .15s ease, transform .15s ease; }\n.dmp-provider-header-refresh:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent); transform: translateY(-1px); }\n.dmp-provider-header-refresh:disabled { cursor: default; opacity: .7; }\n.dmp-provider-header-refresh.is-busy span { display: inline-block; animation: dmp-spin 1s linear infinite; }\n.dmp-provider-header-refresh.is-done { border-color: transparent; background: color-mix(in srgb, #2e9e5b 14%, transparent); color: #2e9e5b; }\n\n/* composer-seat effort popover (v0.21.2) */\n.dmp-seat-effort { position: relative; }\n.dmp-seat-effort-btn { height: 26px; display: inline-flex; align-items: center; gap: 5px; padding: 0 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; transition: background .15s ease, color .15s ease, border-color .15s ease; }\n.dmp-seat-effort-name { font-size: 11.5px; font-weight: 600; }\n.dmp-seat-effort-caret { font-size: 8px; color: var(--dsw-alias-label-tertiary); transition: transform .15s ease; }\n.dmp-seat-effort-btn.is-open .dmp-seat-effort-caret { transform: rotate(180deg); }\n.dmp-seat-effort-btn:hover:not(:disabled), .dmp-seat-effort-btn.is-open { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-brand-primary); }\n.dmp-seat-effort-btn:disabled { color: var(--dsw-alias-label-dimmed); cursor: default; }\n.dmp-seat-effort-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }\n.dmp-seat-effort-pop { position: fixed; z-index: 10015; width: 316px; padding: 8px; border: 1px solid var(--dsw-alias-border-inverted); border-radius: 12px; background: var(--dsw-alias-bg-layer-2); box-shadow: 0 16px 48px rgb(0 0 0 / 24%); animation: dmp-pop-in .16s cubic-bezier(.2,.8,.3,1); }\n.dmp-seat-effort-pop .dmp-effort-seg { flex: none; max-width: none; border: 0; background: transparent; }\n@keyframes dmp-pop-in { from { opacity: 0; transform: translateY(-5px); } to { opacity: 1; transform: none; } }\n\n/* compact seat control + add-provider card (v0.12.1 → v0.20) */\n.dmp-effort-seg.is-compact { flex: 0 1 auto; min-width: 0; max-width: 260px; flex-direction: row; align-items: center; gap: 8px; padding: 3px 10px; border-radius: 14px; }\n.dmp-effort-seg.is-compact .dmp-effort-seg-value { flex: none; max-width: 72px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-brand-primary); font-size: 11px; font-weight: 700; }\n.dmp-effort-seg.is-compact .dmp-effort-seg-track { flex: 0 1 auto; }\n.dmp-effort-seg.is-compact .dmp-effort-seg-track button { min-height: 24px; }\n.dmp-effort-seg.is-compact.is-busy { opacity: .6; pointer-events: none; }\n.dmp-config-provider-card.is-add { border-style: dashed; border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, var(--dsw-alias-border-l2)); justify-content: center; }\n.dmp-config-provider-card.is-add:hover:not(:disabled) { border-color: var(--dsw-alias-brand-primary); }\n.dmp-config-provider-card.is-add .dmp-config-provider-card-icon { background: transparent; color: var(--dsw-alias-brand-primary); font-size: 20px; font-weight: 700; }\n\n/* catalog page + provider group label (v0.12.2) */\n.dmp-config-catalog .dmp-config-template-toolbar { margin-bottom: 10px; }\n.dmp-config-catalog .dmp-config-template-toolbar input { width: min(360px, 100%); height: 36px; box-sizing: border-box; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); padding: 0 11px; font: inherit; font-size: 12.5px; }\n.dmp-config-catalog .dmp-config-template-group h4 { margin: 4px 0 6px; padding-top: 8px; border-top: 1px solid var(--dsw-alias-border-inverted); color: var(--dsw-alias-label-secondary); font-size: 11.5px; }\n\n/* ---- v0.13.0 usability: folds, badges, save bar, welcome ---- */\n.dmp-key-dot { flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--dsw-alias-label-dimmed, #9aa3ad); }\n.dmp-key-dot.is-configured { background: #2e9e5b; }\n.dmp-key-dot.is-missing { background: #d64545; }\n.dmp-key-dot.is-unknown { background: var(--dsw-alias-label-dimmed, #9aa3ad); }\n.dmp-config-model-body > summary { display: inline-flex; align-items: center; cursor: pointer; list-style: none; padding: 2px 0; color: var(--dsw-alias-brand-primary); font-size: 10px; }\n.dmp-config-model-body > summary::before { content: '▸'; margin-right: 5px; transition: transform .12s ease; }\n.dmp-config-model-body[open] > summary::before { transform: rotate(90deg); }\n.dmp-config-model-body > summary::after { content: ''; }\n.dmp-config-model-badges { display: inline-flex; align-items: center; gap: 4px; margin-left: 6px; }\n.dmp-config-model-badges em { flex: none; padding: 0 5px; border-radius: 999px; border: 1px solid var(--dsw-alias-border-l2); color: var(--dsw-alias-label-tertiary); font-size: 8.5px; font-style: normal; line-height: 14px; }\n.dmp-config-model-badges em.is-free { border-color: transparent; background: color-mix(in srgb, #2e9e5b 16%, transparent); color: #2e9e5b; font-weight: 700; }\n.dmp-config-model-badges em.is-preset { color: var(--dsw-alias-brand-primary); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 40%, transparent); }\n.dmp-config-model-top code { margin-left: 6px; overflow: hidden; max-width: 260px; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; }\n.dmp-config-show-all { display: block; width: 100%; margin-top: 8px; padding: 7px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; font: inherit; font-size: 11px; }\n.dmp-config-show-all:hover:not(:disabled) { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }\n.dmp-config-savebar { position: sticky; bottom: 10px; z-index: 5; display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 10px; padding: 9px 13px; border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 40%, var(--dsw-alias-border-inverted)); border-radius: 11px; background: var(--dsw-alias-bg-layer-2); box-shadow: 0 8px 28px rgb(0 0 0 / 22%); }\n.dmp-config-savebar > span { color: var(--dsw-alias-state-warn-primary, #d99a2b); font-size: 11.5px; font-weight: 600; }\n.dmp-config-savebar > div { display: flex; gap: 8px; }\n.dmp-config-welcome { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; margin-bottom: 12px; padding: 18px; border: 1px dashed color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, var(--dsw-alias-border-inverted)); border-radius: 13px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 6%, transparent); }\n.dmp-config-welcome strong { font-size: 14px; }\n.dmp-config-welcome span { color: var(--dsw-alias-label-secondary); font-size: 12px; }\n.dmp-config-fold > summary { display: flex; align-items: center; gap: 10px; cursor: pointer; list-style: none; padding: 2px 0; }\n.dmp-config-fold > summary::-webkit-details-marker { display: none; }\n.dmp-config-fold > summary::before { content: '▸'; color: var(--dsw-alias-label-tertiary); transition: transform .12s ease; }\n.dmp-config-fold[open] > summary::before { transform: rotate(90deg); }\n.dmp-config-fold-title { flex: 1; font-size: 13px; font-weight: 700; color: var(--dsw-alias-label-primary); }\n.dmp-config-fold-state { flex: none; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }\n.dmp-config-fold-hint { margin: 6px 0 8px; color: var(--dsw-alias-label-tertiary); font-size: 11px; }\n.dmp-config-fold .dmp-config-provider-grid { padding-top: 4px; }\n.dmp-result-badges { display: inline-flex; align-items: center; gap: 5px; margin-left: 8px; }\n.dmp-result-badges em { flex: none; padding: 0; border: 0; border-radius: 5px; color: var(--dsw-alias-label-tertiary); font-size: 10px; font-style: normal; font-weight: 400; line-height: 14px; opacity: .78; font-variant-numeric: tabular-nums; }\n.dmp-result:hover .dmp-result-badges em:not(.is-free), .dmp-result.is-cursor .dmp-result-badges em:not(.is-free), .dmp-result.is-current .dmp-result-badges em:not(.is-free) { padding: 0 5px; background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-secondary); opacity: 1; }\n.dmp-result-badges em.is-free { padding: 0 5px; border-radius: 999px; background: color-mix(in srgb, #2e9e5b 13%, transparent); color: #34b36a; font-size: 9px; font-weight: 700; letter-spacing: .03em; }\n\n/* ---- v0.14.0 beautification: brand tiles, rail icons, scrollbars, motion ---- */\n.dmp-providers button { transition: background .12s ease, color .12s ease; }\n.dmp-providers button.is-active { background: var(--dsw-alias-interactive-bg-hover); }\n.dmp-providers button.is-active span:first-of-type { color: var(--dsw-alias-label-primary); font-weight: 600; }\n.dmp-config-provider-card-icon { transition: transform .14s ease; }\n.dmp-config-provider-card:hover:not(:disabled) .dmp-config-provider-card-icon { transform: scale(1.06); }\n.dmp-config-provider-card { transition: border-color .12s ease, background .12s ease, transform .12s ease, box-shadow .12s ease; }\n.dmp-config-provider-card:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 5px 16px rgb(0 0 0 / 10%); }\n.dmp-config-model-body > summary:hover { background: var(--dsw-alias-interactive-bg-hover); border-radius: 6px; padding: 2px 6px; margin: 0 -6px; }\n.dmp-dialog *:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; border-radius: 4px; }\n.dmp-dialog ::-webkit-scrollbar { width: 10px; height: 10px; }\n.dmp-dialog ::-webkit-scrollbar-track { background: transparent; }\n.dmp-dialog ::-webkit-scrollbar-thumb { border-radius: 6px; border: 3px solid transparent; background-clip: content-box; background-color: color-mix(in srgb, var(--dsw-alias-label-tertiary) 45%, transparent); }\n.dmp-dialog ::-webkit-scrollbar-thumb:hover { background-color: color-mix(in srgb, var(--dsw-alias-label-secondary) 65%, transparent); }\n.dmp-empty { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 34px 16px; color: var(--dsw-alias-label-tertiary); text-align: center; }\n.dmp-empty::before { content: '⌕'; font-size: 30px; line-height: 1; opacity: .45; }\n.dmp-current { display: flex; align-items: center; gap: 6px; min-width: 0; }\n.dmp-model-filters { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; margin: 0 22px 10px; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; }\n.dmp-model-filters label { display: inline-flex; align-items: center; gap: 5px; }\n.dmp-model-filters select { max-width: 100%; padding: 3px 4px; border: 0; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 11.5px; }\n.dmp-model-filters select:hover { background: var(--dsw-alias-interactive-bg-hover); }\n.dmp-transfer select { max-width: 100%; padding: 4px 7px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 7px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; }\n.dmp-model-filters > span { margin-left: auto; font-variant-numeric: tabular-nums; }\n.dmp-load-more { display: block; width: 100%; padding: 12px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 8px; color: var(--dsw-alias-brand-primary); background: transparent; font: inherit; cursor: pointer; }\n.dmp-transfer { margin: 0 0 14px; padding: 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; color: var(--dsw-alias-label-secondary); font-size: 12px; }\n.dmp-transfer summary { cursor: pointer; font-weight: 600; color: var(--dsw-alias-label-primary); }\n.dmp-transfer p { line-height: 1.6; overflow-wrap: anywhere; }\n.dmp-transfer fieldset { min-width: 0; margin: 12px 0; padding: 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; }\n.dmp-transfer legend { padding: 0 5px; }\n.dmp-transfer-actions { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0; }\n.dmp-transfer-actions button { padding: 6px 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 7px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; cursor: pointer; }\n.dmp-transfer-actions button:disabled { opacity: .5; cursor: default; }\n.dmp-transfer-options { display: grid; gap: 5px; max-height: 180px; overflow-y: auto; }\n.dmp-transfer-options label { display: flex; align-items: center; gap: 7px; min-height: 28px; overflow-wrap: anywhere; }\n.dmp-transfer-file { display: grid; gap: 8px; margin-top: 12px; }\n.dmp-transfer-file input { max-width: 100%; color: inherit; font: inherit; }\n.dmp-transfer :focus-visible, .dmp-model-filters :focus-visible, .dmp-load-more:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }\n.dmp-transfer [role=\"alert\"] { color: var(--dsw-alias-state-error-primary); }\n.dmp-launcher { flex-wrap: wrap; }\n.dmp-back-switch, .dmp-quick-chip { border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); cursor: pointer; font: inherit; padding: 4px 8px; }\n.dmp-back-switch { min-width: 30px; font-size: 18px; }\n.dmp-quick-chip { max-width: 110px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; }\n.dmp-back-switch:disabled, .dmp-quick-chip:disabled { opacity: .45; cursor: default; }\n.dmp-launcher-error { flex-basis: 100%; display: flex; align-items: center; gap: 8px; color: var(--dsw-alias-state-error-primary); font-size: 12px; overflow-wrap: anywhere; }\n.dmp-launcher-error button { border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; }\n.dmp-search-help { margin: -2px 22px 8px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.45; opacity: .68; }\n.dmp-reset-filters, .dmp-empty button { border: 1px solid var(--dsw-alias-border-l2); border-radius: 7px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-brand-primary); padding: 6px 8px; font: inherit; cursor: pointer; }\n/* Same-model folding: a filter-bar toggle, a family header, and per-row controls. */\n.dmp-model-filters .dmp-family-mode { border: 1px solid var(--dsw-alias-border-l2); border-radius: 7px; background: transparent; color: var(--dsw-alias-label-tertiary); padding: 4px 8px; font: inherit; font-size: 11px; cursor: pointer; transition: color .12s ease, border-color .12s ease, background .12s ease; }\n.dmp-model-filters .dmp-family-mode:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-interactive-bg-hover); }\n.dmp-model-filters .dmp-family-mode.is-on { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, transparent); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); color: var(--dsw-alias-brand-primary); }\n.dmp-family-header { display: flex; align-items: center; margin: 12px 0 2px; }\n.dmp-family-header button { display: flex; align-items: center; gap: 7px; width: 100%; min-height: 26px; padding: 3px 8px; border: 0; border-radius: 7px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; text-align: left; font: inherit; }\n.dmp-family-header button:hover { background: var(--dsw-alias-interactive-bg-hover); }\n.dmp-family-header strong { color: color-mix(in srgb, var(--dmp-provider, var(--dsw-alias-label-primary)) 78%, var(--dsw-alias-label-primary)); font-size: 11.5px; letter-spacing: .02em; }\n.dmp-family-header small { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }\n.dmp-family-dot { flex: none; width: 6px; height: 6px; border-radius: 50%; background: var(--dmp-provider, var(--dsw-alias-label-tertiary)); }\n.dmp-family-collapse { margin-left: auto; color: var(--dsw-alias-brand-primary); font-size: 10.5px; }\n.dmp-result.is-family .dmp-result-select { padding-left: 11px; }\n.dmp-result-badges em.is-family { padding: 0 5px; border-radius: 999px; background: color-mix(in srgb, var(--dmp-provider, var(--dsw-alias-brand-primary)) 14%, transparent); color: var(--dmp-provider, var(--dsw-alias-brand-primary)); font-weight: 600; opacity: 1; }\n.dmp-result-title em.is-preferred { background: color-mix(in srgb, var(--dmp-provider, var(--dsw-alias-brand-primary)) 16%, transparent); color: var(--dmp-provider, var(--dsw-alias-brand-primary)); }\n.dmp-pin, .dmp-family-toggle { flex: none; padding: 4px 5px; border: 0; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-dimmed); cursor: pointer; font: inherit; font-size: 13px; line-height: 1; opacity: .45; transition: opacity .12s ease, color .12s ease, background .12s ease; }\n.dmp-result:hover .dmp-pin, .dmp-result:hover .dmp-family-toggle, .dmp-result.is-cursor .dmp-pin, .dmp-result.is-cursor .dmp-family-toggle { opacity: 1; }\n.dmp-pin:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dmp-provider, var(--dsw-alias-brand-primary)); }\n.dmp-pin.is-active { opacity: 1; color: var(--dmp-provider, var(--dsw-alias-brand-primary)); }\n.dmp-family-toggle svg { display: block; transition: transform .12s ease; }\n.dmp-family-toggle.is-open svg { transform: rotate(180deg); }\n.dmp-family-toggle:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n/* Provider rail status: catalog failure, missing credential, and the live provider. */\n.dmp-rail-status { flex: none; width: 14px; height: 14px; display: inline-grid; place-items: center; border-radius: 50%; font-size: 9px; font-weight: 700; line-height: 1; }\n.dmp-rail-status.is-warn { background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 18%, transparent); color: var(--dsw-alias-state-warn-primary, #d97706); }\n.dmp-rail-status.is-error { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 18%, transparent); color: var(--dsw-alias-state-error-primary); }\n.dmp-rail-inuse { flex: none; width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-brand-primary); }\n.dmp-quick-panel { min-width: 0; padding: 18px; overflow-y: auto; font-size: 12px; }\n.dmp-quick-panel h3 { margin: 0 0 8px; font-size: 16px; }\n.dmp-quick-panel p { line-height: 1.65; color: var(--dsw-alias-label-tertiary); }\n.dmp-quick-panel [role=\"alert\"] { color: var(--dsw-alias-state-error-primary); }\n.dmp-quick-panel [role=\"status\"] { color: var(--dsw-alias-brand-primary); }\n.dmp-quick-form { padding: 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; }\n.dmp-quick-form label { display: grid; gap: 7px; color: var(--dsw-alias-label-secondary); }\n.dmp-quick-form input { box-sizing: border-box; width: 100%; padding: 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 7px; color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-1); font: inherit; }\n.dmp-quick-selection { display: grid; gap: 5px; margin: 10px 0; overflow-wrap: anywhere; }\n.dmp-quick-selection span { color: var(--dsw-alias-label-tertiary); font-size: 11px; }\n.dmp-quick-actions { display: flex; flex-wrap: wrap; gap: 7px; }\n.dmp-quick-panel button { border: 1px solid var(--dsw-alias-border-l2); border-radius: 7px; padding: 6px 9px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font: inherit; cursor: pointer; }\n.dmp-quick-panel button:disabled { opacity: .45; cursor: default; }\n.dmp-quick-list { list-style: none; margin: 16px 0 0; padding: 0; display: grid; gap: 10px; }\n.dmp-quick-list li { padding: 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; }\n.dmp-quick-list li.is-current { border-color: var(--dsw-alias-brand-primary); }\n.dmp-quick-card-head { display: flex; align-items: center; gap: 7px; }\n.dmp-quick-panel .dmp-quick-activate { display: flex; flex: 1; flex-wrap: wrap; align-items: center; gap: 7px; min-width: 0; padding: 0; border: 0; background: transparent; text-align: left; color: var(--dsw-alias-label-primary); }\n.dmp-quick-activate strong { overflow-wrap: anywhere; }\n.dmp-quick-activate kbd { font-size: 9px; color: var(--dsw-alias-label-tertiary); }\n.dmp-quick-activate em { font-size: 10px; font-style: normal; color: var(--dsw-alias-brand-primary); }\n.dmp-quick-undo { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-top: 12px; }\n.dmp-back-switch:focus-visible, .dmp-quick-chip:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }\n";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=\"dsh-model-palette/style.css\"]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-model-palette";
			tag.dataset.pluginCss = "dsh-model-palette/style.css";
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		//#endregion
		//#region src/client/index.tsx
		const inject = [
			"locale",
			"sessions",
			"slots",
			"modelDirectories",
			"connection",
			"remote",
			"remote.settings",
			"remote.credentials",
			"remote.llm",
			"remote.session"
		];
		function apply(ctx) {
			const connection = ctx.get("connection");
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "dsh-model-palette: dictionaries");
			ctx.inject([
				"slots",
				"modelDirectories",
				"sessions"
			], (scope) => {
				scope.slots.inject("conversation.input.model", () => scope.slots.register({
					name: "conversation.input.model",
					locale: NS,
					priority: -2,
					registrant: "dsh-model-palette",
					inject: (sessionId) => {
						const directory = scope.modelDirectories.directoryFor(sessionId);
						const available = scope.sessions.subagentAddress(sessionId) === void 0;
						return {
							available,
							directory: directory.store,
							load: () => {
								if (available) directory.load().catch((error) => {
									console.error("[dsh-model-palette] model directory load failed", error);
								});
							},
							select: async (selection) => {
								if (!available) return void 0;
								try {
									return await directory.select(selection);
								} catch (error) {
									console.error("[dsh-model-palette] model selection failed", error);
									return;
								}
							},
							api: paletteApi(ctx.remote),
							isLoopback: connection.isLoopback
						};
					}
				}, ModelPalette), "dsh-model-palette: composer model seat");
			});
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});
