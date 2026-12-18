<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.svg" />
    <img src="assets/banner-light.svg" alt="dsh-model-palette — Global model command palette for DeepSeek Harness" width="100%" />
  </picture>
  <p>
    <a href="https://github.com/Jensen-Yao/dsh-model-palette/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License" /></a>
    <a href="https://github.com/Jensen-Yao/dsh-model-palette/releases"><img src="https://img.shields.io/github/v/release/Jensen-Yao/dsh-model-palette?color=D97757" alt="Latest Release" /></a>
    <a href="https://github.com/Jensen-Yao/dsh-model-palette/releases/tag/v0.26.0"><img src="https://img.shields.io/badge/version-0.26.0-D97757" alt="v0.26.0" /></a>
    <a href="https://jensen-yao.github.io/dsh-model-palette/"><img src="https://img.shields.io/badge/project-site-Claude%20style-7A8B6F" alt="Project site" /></a>
    <a href="https://github.com/Jensen-Yao/dsh-model-palette/blob/main/README.zh-CN.md"><img src="https://img.shields.io/badge/中文文档-available-07c160" alt="中文文档" /></a>
  </p>
  <p>
    <kbd>Alt+M</kbd> open anywhere &nbsp;·&nbsp; Models merged across routes &nbsp;·&nbsp; Keyless free models &nbsp;·&nbsp; Slider-style reasoning effort &nbsp;·&nbsp; Provider config &nbsp;·&nbsp; Loopback OpenAI gateway &nbsp;·&nbsp; Image &amp; video generation
  </p>
</div>

**dsh-model-palette** is a plugin for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) that replaces the native model selector with a global command palette. Press **Alt+M** from anywhere — or click the composer trigger — to search, filter, favorite, and switch models across every provider, including a keyless Kilo + OpenCode free lane. Models, providers, media, relays and quick profiles live in one panel.

### Screenshots

| All models: merged across routes, grouped by vendor | Route menu: the same model through another provider |
| --- | --- |
| ![All models with merged duplicates, grouped by vendor](assets/screenshots/en/palette-models.png) | ![Route menu listing the available routes](assets/screenshots/en/palette-route-menu.png) |

| Provider config: pick on the left, the form opens on the right | A provider's **Models** tab |
| --- | --- |
| ![Provider configuration with a master-detail layout](assets/screenshots/en/palette-config.png) | ![The provider's Models tab](assets/screenshots/en/palette-config-models.png) |

| Keyless free lane: **Update free models** at the top right | Reasoning effort popover in the composer |
| --- | --- |
| ![Keyless free models lane](assets/screenshots/en/palette-free-lane.png) | ![Reasoning effort popover beside the composer](assets/screenshots/en/effort-meter.png) |

| Media tools: images, video and jobs | Quick profiles |
| --- | --- |
| ![Media tools](assets/screenshots/en/palette-media.png) | ![Quick profiles](assets/screenshots/en/palette-quick.png) |

| Dark theme · Models | Dark theme · Provider config |
| --- | --- |
| ![Models tab in the dark theme](assets/screenshots/en/palette-dark.png) | ![Provider config in the dark theme](assets/screenshots/en/palette-config-dark.png) |

---

Project site: [jensen-yao.github.io/dsh-model-palette](https://jensen-yao.github.io/dsh-model-palette/)

Current release: [v0.26.0](https://github.com/Jensen-Yao/dsh-model-palette/releases/tag/v0.26.0)

The plugin supports DSH 0.3 (0.3.0-rc.1+, including `remote.models.catalog()`, Agent Team composer toggle, continuable subagent selection, and `pi-ai@1.10.0` built-in catalogs & compat switches) while retaining backwards compatibility with DSH 0.2 and 0.1. The bundled preset registry contains 700 vendor-verified entries (v7).

### What's new in 0.26.0

- **Live upstream reasoning mode & dialect probing**: test `off` → `max` reasoning levels live against any OpenAI Responses, Chat Completions, Anthropic Messages, or Google GenAI endpoint; bounded SSE inspection distinguishes HTTP acceptance from genuine thinking tokens (`reasoning_content`, `reasoning_summary`, `thinking_delta`, `part.thought`, `<think>`) and applies the verified `reasoningEfforts` map in one click. Chat Completions routes also auto-detect `compat.thinkingFormat` across six dialects (`openai` / `deepseek` / `openrouter` / `zai` / `qwen` / `qwen-chat-template`).
- **One-click jump from Favorites / any model row to Edit Model**: click the edit icon on any model row (in Favorites, Recents, All Models, or provider views), inside multi-route menus, beside the footer current-model badge, or on Quick Profiles cards to open straight into that exact model's editor dialog.
- **Daily workflow shortcuts**: single-model **Quick test** and **Copy ID** inside the model editor, **All / Reasoning / Vision / Missing caps** filter chips on the Models tab, and one-click removal of unsupported models after a 4-protocol scan.

### 0.24.0 rebuilds the whole panel

- **Five tabs** — Models / Providers / Media / Relay / Quick — replace the tool entries that used to sit at the bottom of the left rail.
- **Merge duplicates** — one row per model across providers. The right side names the current route and counts the others (`Alpha Relay +3`); opening the route menu shows per-route capacity (`context → max output`), switches routes, and remembers your choice. The list groups by vendor with collapsible sections, model ids become readable names (`claude-sonnet-5` → Claude Sonnet 5), and non-chat models carry an Image / Video / Audio / Embedding / Rerank tag.
- **From a model straight to its config** — with a provider selected, **Configure** in the list header jumps to that provider's form, which opens in the right-hand pane on the first screen.
- **Provider config in two panes** — the left pane lists every provider with brand logos or colored monograms, `Resp` / `ChatC` / `Ath` / `GenAI` protocol tags, search, needs-key / free-sync filters, and live key status dots; the right pane has **Connection / Models / Advanced** tabs with visual 4-protocol selector cards (**OpenAI Responses** / **Chat Completions** / **Anthropic Messages** / **Google GenAI**), automatic compat cleanup on protocol switch, one-click sibling protocol branching, full 4-protocol live probing and key validation with response latency, monospace technical fields, and `Ctrl+S` quick save. Adding another key for an existing provider automatically numbers the ID and credential reference (`deepseek-2` / `DEEPSEEK_2_API_KEY`, `google-2` / `GOOGLE_2_API_KEY`), built-in catalog templates save cleanly with default endpoints, and the model editor includes instant preset search chips plus full compat controls for all protocols.
- **Reasoning effort** — the composer chip shows the level as text and opens a labeled slider-style control with proportional ascending bars right below it, flipping above the chip near the bottom edge; only the stops a model declares are listed.
- **Follows every host theme with WCAG AA contrast** — colors derive from DSH's `--dsw-*` tokens through a dedicated contrast layer that works cleanly on both stock DSH (light/dark) and `dsh-claude-style`, fixing invisible text on primary fills, transparent borders, and faint labels.
- **Media and quick profiles** — image generation from OpenRouter, Pollinations (keyless) and Agnes (free); video generation and job lookup from OpenRouter and Agnes; the Quick tab saves the current combination and gathers rename, update, reorder and delete.
- **Usable and fast at any window width** — deferred search and parallel incremental capacity caching keep 700+ model catalogs responsive without flicker; below 760px the model list switches to a horizontal provider strip, provider config toggles cleanly between list and detail, forms go single-column, tabs collapse to icons, and modals trap focus.

### Quick profiles and previous-model switching

Open the **Quick** tab to name the current provider/model/reasoning combination, such as Coding, Quick answers or Deep thinking. Save up to twelve profiles; the first three appear beside the composer and use **Alt+Shift+1/2/3**. Rename, update from the current selection, reorder or delete with undo. Saving an existing name updates its combination. Profiles stay in this browser origin, contain no credentials, and synchronize across tabs and composer seats. Missing models retain their profiles and show why selection is unavailable.

The **↶** composer button or **Alt+Shift+M** switches back to the previous model in this session, including its prior reasoning effort. Changing only the reasoning level does not replace previous-model history. Failed selection preserves the active model; locked seats and in-flight selections reject repeated shortcut actions.

Search accepts compact spellings such as `gpt5`, full-width characters, `is:free is:reasoning`, Chinese `免费 推理`, and `@provider` terms. Precise matches rank before favorites while searching. **Reset filters** clears all filters and sorting. Leaving a configuration form with unsaved edits — closing it or picking another provider — asks before discarding the draft; active settings writes must finish first.

### Keyless free models and local gateway

The native **dsh-free-models** provider combines the keyless Kilo free pool with OpenCode's explicit free ids. Kilo contributes only rows its own catalog marks `isFree`; OpenCode keeps its public-pool session wire. Availability probes use small real requests but remove a model only after an explicit 400/404/422 routing refusal — a 429, timeout, or 5xx leaves it selectable. Free pools can log prompts upstream, so do not send secrets through them.

In the palette the lane is pinned at the top of the list with a FREE pill. Select it and **Update free models** sits at the top right of the list header. It runs in two steps: first choose the categories to filter out of this query (stale models published over a year ago, models without reasoning support); once the query completes, confirm one by one whether to delete old models that upstream has delisted or explicitly refuses — nothing is deleted silently. Catalogs re-read on every probe interval, and context windows, output limits, reasoning ladders, and display names are enriched from the public models.dev catalog (cached 12 hours; the update button forces a re-read). The free filter and `免费`/`is:free` search cover the keyless lane as well as `:free` routes.

A loopback OpenAI-compatible gateway also listens on `http://127.0.0.1:4180/v1` by default and serves `/models` plus streaming/non-streaming `/chat/completions`. It binds only to loopback; set `freeModels.gateway.credentialRef` to require a bearer token from a configured DSH credential. Response framing is detected from body bytes, so an SSE stream mislabelled as JSON remains readable.

```yaml
freeModels:
  enabled: true
  baseURL: https://ai-gateway.kilo.ai/api/v1
  opencodeBaseURL: https://opencode.ai
  probeOnStartup: true
  probeIntervalMinutes: 60
  probeConcurrency: 2
  gateway:
    enabled: true
    port: 4180
    credentialRef: ''
```

### Configuration backup and batch import

Open **Backup & import** at the bottom of the **Providers** left pane. Choose saved providers and export their model parameters, retry rules and free-sync schedules as JSON. Unsaved drafts, API keys, request headers and sync diagnostics are excluded; credential references remain names. URLs containing user information, query parameters or fragments are omitted and listed for review. Configure credentials separately on the destination host.

Choose a JSON file up to 2 MiB to preview an import, select the providers, and choose **Skip existing** (default), **Merge incoming fields**, or **Create copies**. Merge preserves unmentioned provider fields and replaces incoming model lists; copies retain the source credential reference. Only **Apply import** writes settings. Revisions protect concurrent changes. Provider settings and palette rules are separate writes: if the second write fails, the panel reports the saved provider settings and asks you to reload and review the rules.

### Model filtering and synchronization

The palette combines provider, search, favorites and recent filters with **Reasoning**, **Free** or **Image & video**, and sorts by frequently used, model name or provider name. Results render 100 rows at a time; **Show more** and arrow-key navigation reveal later results. Capacity badges (context → max output) resolve the displayed models through DSH rather than relying on fields absent from the native model directory; 👁 marks models that accept image input. Modal focus stays inside the palette and returns to its trigger on close; IME composition does not select models.

Free sync retains configured models when OpenRouter returns an empty compatible catalog, rechecks route settings after fetching, and aborts catalog requests during plugin disposal. `intervalHours: 0` disables interval synchronization while retaining startup and manual synchronization. Unique renamed SettingsForms entries are recognized by their editable fields; ambiguous entries fail with a list of candidate ids.

## ✨ Features

<table>
<tr>
<td width="50%">

### 🎯 Global Command Palette
- **<kbd>Alt+M</kbd>** from anywhere, <kbd>Esc</kbd> to close
- Five tabs: Models / Providers / Media / Relay / Quick
- One unified fuzzy search over model names, model IDs and provider names; `@provider` limits the route
- Arrow-key navigation and Enter to select

</td>
<td width="50%">

### 🧭 Merged Models & Route Picker
- One row per model across providers; switch **Merge duplicates** off to see every route
- The right side names the current route and counts the rest; open the menu to switch and remember it
- Grouped by vendor, with collapsible groups
- Readable model names; aliased rows keep the raw ID at the end

</td>
</tr>
<tr>
<td width="50%">

### 🏷️ Provider Rail
- All models / free lane / favorites / recent, then the configured providers with live model counts
- The keyless lane is pinned at the top with a FREE pill
- Drag its width between 180 and 460px; it is remembered, and double-clicking the divider resets it
- Visual indicators for provider catalog errors

</td>
<td width="50%">

### ⭐ Favorites & Recents
- Star any model to add it to favorites
- Recently used models are ranked first
- The current model stays pinned and marked **Current**
- Dedicated **Favorites** and **Recent** entries in the rail
- Persisted in `localStorage` across sessions

</td>
</tr>
<tr>
<td width="50%">

### 🧠 Reasoning Effort
- The composer chip shows the current level and opens a slider-style control; arrow keys step between stops
- Only the stops a model declares appear; a model without declared stops shows no control
- Edit levels and provider wire values per model, or enable every declared model on a route with one click
- Provider-aware defaults cover OpenAI, OpenRouter, DeepSeek, Qwen, GLM/Z.AI, Together, and manual gateways

</td>
<td width="50%">

### ⚡ Quick Profiles
- Save a provider, model and reasoning level as a one-click profile
- The first three appear beside the composer, on **<kbd>Alt+Shift+1/2/3</kbd>**
- Rename, update from the current selection, reorder, delete with undo
- **<kbd>Alt+Shift+M</kbd>** switches back to the previous model
- Stored in this browser only; no credentials

</td>
</tr>
<tr>
<td width="50%">

### ⚙️ Provider & Model Configuration
Two panes: pick a provider on the left, edit it on the right:
- **Provider list**: search and reload, needs-key / free-sync filters, key status dots; **Configure** in the model list jumps straight to the matching form
- **Connection**: provider ID, display name, base URL, protocol (`openai-completions`, `openai-responses`, `anthropic-messages`), default input, credential reference and API key (masked by default); new OpenAI-compatible providers default to `openai-responses`
- **Checks and actions**: test the connection (`llm.discoverModels`; discovered models join the draft with their metadata), validate the key, probe / scan / apply protocol recommendations, and split Chat Completions-only models into a `provider-completions` branch after confirmation
- **Models**: search, read the model list, add models, batch actions; each row shows context → max output, input types and reasoning declarations
- **Advanced**: dialect compatibility repair (missing `thinkingFormat` / `reasoning_content` fixed in one click), transient request retries per provider and per model, OpenRouter free-route auto sync
- **Template gallery**: custom (OpenAI Compatible / Responses / Anthropic), OAuth subscription, and built-in API-key templates (pi-ai 1.6.1) that prefill endpoint, protocol, and credential reference — adding a second key for an existing provider automatically numbers ID, display name, and credential reference (`provider-2` / `PROVIDER_2_API_KEY`)
- **Backup & import**: export JSON; batch import skips, merges or creates copies
- **Check all keys**: test every runtime credential in turn and open any provider that needs attention straight from the results
- Duplicate a provider into a draft with a separate credential reference; duplicate model IDs are rejected before saving
- Known DeepSeek-dialect models get their replay compatibility fields filled in before switching
- A Cloudflare/WAF 403 that outlives its retries is reported as a gateway block instead of an invalid key
- **Relay** tab: explains the built-in B.AI relay, copies the loopback base URL and config template for the current port, and declares fixed-destination relays for other providers
- Security: stored keys can only be revealed through direct `127.0.0.1` / `localhost` access

</td>
<td width="50%">

### 📦 Model Presets
- **696 bundled presets** (v7): refreshed from pi-ai 1.6.1, live OpenRouter, and models.dev with a vendor-verified reasoning ladder table, plus Doubao, Hunyuan, Cohere, Perplexity and Agnes entries
- **Online refresh** from GitHub
- **Auto-fill & search**: exact and variant-normalized (`:free`, `:batch`, `:tee`, etc.) matching auto-fills missing capacities, input modalities (`text` before `image`), and protocol-aware reasoning efforts without forcing unsafe `supportsStrictMode` on relays; instant preset search chips inside the model editor
- Reading a model list or importing OpenRouter free models fills in capacities, input types and reasoning ladders
- Provider default input and per-model input can be inherit, text, text + image, or image only
- Unknown aliases are never guessed — only verified data is applied

</td>
</tr>
<tr>
<td width="50%">

### 🖼️ Media Tools (Optional)
- **Image generation** — OpenRouter, Pollinations (keyless) and Agnes (free)
- **Video generation** — OpenRouter and Agnes, async jobs with duration control
- **Job management** — check status and download completed videos
- All actions run without sending prompts to the conversation
- **Paid generation blocked** by default; configurable or confirmed per run

</td>
<td width="50%">

### 🔒 Safety & Privacy
- API keys masked by default; stored in DSH credentials service
- Credential reveal restricted to loopback connections only
- Cross-site request forgery protection on all plugin APIs
- OpenRouter credential never returned to the browser
- One-time charge acknowledgement for non-free media models

</td>
</tr>
</table>

## 🚀 Quick Start

### Install

```sh
dsh plugin --profile web add github:Jensen-Yao/dsh-model-palette#v0.26.0
```

Restart `dsh web`, then press **<kbd>Alt+M</kbd>** or click the model trigger in the composer area.

### Media Tools (Optional)

Open the **Media** tab; each source has its own switch:

- **OpenRouter**: reuses the `OPENROUTER_API_KEY` already stored in your DSH credentials, with live pricing on the image and video catalog. Paid generation is off by default and asks for confirmation per run unless allowed in config.
- **Pollinations**: keyless free image generation with adjustable width and height; no credential involved.
- **Agnes**: uses the local `AGNES_API_KEY` credential for the free flash image and 720P flash video pipeline; without that credential, picking the source reports that the key is missing.

Outputs go to `~/.dsh/media-output` by default. Opt out or customize via a profile patch — every field is optional:

```yaml
# cordis.patch.yml or your profile patch file
- id: dsh-model-palette
  config:
    openrouterMedia:
      enabled: false                # set false to turn the OpenRouter media tools off
      credentialRef: OPENROUTER_API_KEY   # any DSH credential reference
      outputDir: 'D:\AI\openrouter\outputs'
      allowPaidImages: false
      allowPaidVideos: false
      preferredImageModels: []
      preferredVideoModels: []
      pollinations:
        enabled: true
        baseURL: https://image.pollinations.ai
      agnes:
        enabled: true
        credentialRef: AGNES_API_KEY
```

If the OpenRouter key is missing you get a clear `Credential OPENROUTER_API_KEY is not configured in DSH` message — add it on the provider tab like any other provider key.

This registers agent tools:

| Tool | Description |
|------|-------------|
| `openrouter_media_models` | Browse live OpenRouter image/video models and pricing |
| `openrouter_generate_image` | Generate images via OpenRouter |
| `openrouter_generate_video` | Submit asynchronous video generation |
| `openrouter_video_status` | Poll a video job's status |
| `openrouter_download_video` | Download a completed video to the configured output directory |
| `pollinations_media_models` | List the free Pollinations image models |
| `pollinations_generate_image` | Generate images via Pollinations |
| `agnes_media_models` | List the free Agnes image/video models |
| `agnes_generate_image` | Generate images via Agnes |
| `agnes_generate_video` | Submit an asynchronous Agnes video job |
| `agnes_video_status` | Poll an Agnes video job's status |
| `agnes_video_download` | Download a completed Agnes video |

### B.AI direct-connection recovery without a VPN

If `https://api.b.ai/v1/models` times out locally while the key is known to be valid, the network is usually blocking the `api.b.ai` DNS or TLS route rather than rejecting the key. The plugin includes a loopback-only B.AI relay: it forwards DSH `/v1/*` requests through a reachable B.AI entry while using the `api.b.ai` host and certificate name. No VPN is required, and the key remains in DSH credentials. “Switching strategy” always stays inside B.AI: the provider, model, API key, and request path remain unchanged; only the connection host, DNS address, or direct-versus-accelerator route changes. The relay opens a fresh HTTPS socket for every attempt, dynamically resolves and rotates DNS addresses, and moves replayable requests to the next B.AI strategy after a transient failure. Press `Alt+M` and open the Relay tab to copy a `127.0.0.1` Base URL and provider template using the current DSH port.

Change the affected B.AI provider `baseURL` to the following value and restart `dsh web`:

```yaml
llm-pi-ai:
  providers:
    bailsb:
      apiKeyEnv: BAILSB_API_KEY
      api: openai-responses
      baseURL: http://127.0.0.1:3080/model-palette/api/bai-relay/v1
      models:
        - id: deepseek-v4-flash
    baiwhr:
      apiKeyEnv: BAIWHR_API_KEY
      api: openai-responses
      baseURL: http://127.0.0.1:3080/model-palette/api/bai-relay/v1
      models:
        - id: deepseek-v4-flash
```

The relay accepts only direct `127.0.0.1` / `::1` requests and has a fixed B.AI destination; it is not an open proxy. Its default strategies are: the current DNS address for the AWS Global Accelerator entry, the next address for that same accelerator hostname, and direct `api.b.ai`. `503`, `502`, `504`, explicit Cloudflare 403 pages, rate limits, and transient socket failures move to the next B.AI strategy; the relay returns `503 UPSTREAM_TRANSIENT` only after all attempts fail. A 401 from `/v1/models` means the request reached B.AI, so check the credential first. Large non-replayable requests preserve the original B.AI HTTP error instead of being replayed. If B.AI changes its accelerator entry, override the full chain with `baiRelay.strategies` in the plugin configuration.

The built-in relay retry settings belong to the plugin config, not the provider profile:

```yaml
- id: dsh-model-palette
  config:
    baiRelay:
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
          addressIndex: 0
```

`upstreamRetries` is the number of extra attempts for the same B.AI request; the default `2` covers the three strategies above in order. Relay transport recovery and the provider/model request-retry rules below are separate layers, and neither layer switches to another provider.

### Extend the relay to another provider

For another provider whose key works but canonical domain is unreachable locally, declare a named fixed-destination relay in plugin configuration. Each relay has an ID, fixed HTTPS connection host, original API Host, TLS SNI, certificate validation name, and allowed path prefix. Browser requests cannot choose an upstream dynamically.

```yaml
- id: dsh-model-palette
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
        retryBodyLimitBytes: 16777216
```

After restarting `dsh web`, set the provider Base URL to `http://127.0.0.1:3080/model-palette/api/relay/example-provider/v1`. If DSH uses another port, copy the current loopback address from the Relay tab. Configure only a verified alternate entry for the same provider API; never place an unknown site, secret, or dynamic URL in relay configuration.

## 🎮 Using the Palette

### Basic Usage

| Action | How |
|--------|-----|
| Open palette | Press **<kbd>Alt+M</kbd>** or click the model trigger in the composer |
| Close palette | Press **<kbd>Esc</kbd>** or click outside the dialog |
| Search | Matches model name, model ID, provider name and description; `@provider` limits the route |
| Navigate & select | **<kbd>↑</kbd>** / **<kbd>↓</kbd>** to move, **<kbd>Enter</kbd>** to select |
| Filter by kind | All / Reasoning / Free / Image & video in the toolbar |
| Sort | Frequently used / Model name / Provider name |
| Merge or split duplicate routes | **Merge duplicates** in the toolbar |
| Switch route | Click the route name at the end of a row and pick a provider |
| Limit to one provider | Click a provider in the rail |
| Favorites & recents | **Favorites** and **Recent** in the rail; click ★ on a hovered row to favorite |
| Change reasoning effort | The effort chip in the composer, or the effort control in the palette footer |
| Edit a provider | With the provider selected, click **Configure** in the list header |
| Update free models | With the free lane or a free provider selected, click **Update free models** at the top right |

### Provider Configuration

Press **<kbd>Alt+M</kbd>** and open the **Providers** tab. The left pane lists the configured providers; the right pane shows the selected one's form the moment you click it:

1. **Find a provider** — search the left pane (the ↻ at the end of the search box re-reads everything from DSH), or filter by **Needs key** / **Free sync**; the dot on each row is the key status, and routes with free sync carry a **Free sync** badge
2. **Add a provider** — **Add provider** at the bottom of the left pane opens the template gallery: custom (OpenAI Compatible / Responses / Anthropic), OAuth subscription or API-key templates
3. **Configure the endpoint** — display name, provider ID, base URL, protocol and credential reference on the **Connection** tab
4. **Manage API keys** — enter a new key or load the stored one (loopback only)
5. **Test the connection** — discover models and immediately fill their disclosed or preset context, output, input, and reasoning metadata
6. **Validate the API key** — send a minimal request through the selected model and protocol, and distinguish the active DSH runtime credential from a different unsaved key in the input
7. **Probe protocols** — test `/chat/completions` and `/responses` with one model; **Scan all** classifies explicit models plus live DSH catalog entries and `modelOverrides`, in batches for large providers, changing nothing until you confirm
8. **Apply the recommendation (split Re/CC)** — keep Responses-capable models on the original provider and create a `-completions` branch containing only Chat Completions-only models, after resolving capacities and text/image inputs
9. **Manage models** — search, read the model list, add a model or run batch actions on the **Models** tab; click any model to set context window, max output, input types and reasoning wire values in a modal
10. **Enable reasoning levels** — add the levels to one model or to every declared model on the route
11. **Choose OpenRouter free models** — scan the current usable `:free` catalog, search and inspect capacities, then import only the checked models
12. **Advanced settings** — repair known dialect compatibility (missing `reasoning_content` replay fields, also preflighted on normal model switches), set provider retries and per-model overrides, and switch free-route auto sync on or off
13. **Save** — **Save** at the top right; duplicate model IDs are rejected, and **Discard changes** appears while there are unsaved edits
14. **Delete a provider** — remove its settings profile after confirmation; its credential is intentionally kept

API key validation reports whether the credential is usable, invalid, blocked, unavailable, missing, or inconclusive. It never treats a public `/models` response as proof that a key can run conversations and uses the same streaming mode as DSH conversations. **Check all keys** runs real requests sequentially to reduce rate-limit pressure and shows the provider, credential reference, source, protocol, model, and diagnostic. The active DSH runtime credential is tested separately from a different unsaved input key, and all keys stay on the plugin backend. Each request may incur a small charge.

Selective request retry rules live in the plugin's `dsh-model-palette` settings namespace and apply live. A provider rule owns recovery only for that route; an exact model override wins over it. B.AI/BankOfAI aliases (`b.ai`, `bai`, `bailsb`, `baiwhr`, and `bankofai`) default to 50 retries. `N` means retries after the first failed request, so `50` can produce at most `51` billable attempts. Only transport errors, timeouts, rate limits, server errors, empty responses, and explicit Cloudflare/WAF 403 pages retry. Invalid credentials, quota exhaustion, malformed requests, missing models, and context overflow remain terminal. Setting a model override to `0` explicitly disables recovery for that model; routes without plugin rules continue through the normal DSH recovery chain. These provider/model rules are separate from the relay's own transport recovery: the relay handles socket setup failures before DSH receives a response, while this namespace handles failures reported by the DSH request path.

If an explicit Cloudflare/WAF 403 keeps failing after its retry budget, the failure is relabeled as a provider block so the conversation does not misleadingly report `API key is invalid`. Retries cannot bypass a permanent WAF rule; request content, size, frequency, account policy, or the gateway itself may still need correction.

Reasoning effort is a model capability declaration, not a protocol selector. New OpenAI-compatible routes start on `openai-responses`, but real endpoint checks remain authoritative. **Scan all** sends bounded requests for explicit models and for models inherited from the live DSH catalog, including entries customized through `modelOverrides`. Models that accept Responses stay on the primary route even when both protocols work; models that reject Responses but accept Chat Completions can be moved, after a preview and confirmation, to a generated collision-safe `provider-completions` branch. Before a catalog route is split, the plugin resolves installed context capacities, configured output caps, and text/image input modalities from the running adapter and fills exact presets; if that metadata cannot be resolved, it cancels rather than writing an inaccurate branch. Provider-only edits preserve the compact catalog plus `modelOverrides`; an explicit model edit or split materializes the full list. Undetermined models are never moved automatically. The split preserves the endpoint, credential reference, model capacities, inputs, reasoning declarations, valid compatibility fields, and provider/model retry rules.

OpenRouter free-model discovery uses the public `/api/v1/models` catalog and accepts only explicit `:free` variants that produce text and have at least one DSH-supported input (`text` or `image`). The check requires no API key and changes no provider settings. The picker leaves everything unchecked by default, supports search and manual selection, previews context/output/input capabilities, and imports only the checked entries. Import fills missing metadata and presets without overwriting manual fields or deleting unselected local models.

Live protocol probing sends real requests capped at 16 output tokens and may incur a small charge. The cap avoids false negatives from gateways that reject one-token probes. Full-catalog checks use batches of at most 100 models per backend request and may send up to two model requests per entry. Authentication failures, WAF blocks, rate limits, server failures, and transport errors are reported as undetermined rather than protocol incompatibility. The plugin never changes protocol based solely on reasoning capability and never writes a split before explicit confirmation.

### Media Tools Panel

Press **<kbd>Alt+M</kbd>** and open the **Media** tab:

1. **Generate image** picks the source (OpenRouter / Pollinations keyless / Agnes free) and the model, then takes a prompt and generates straight to the output directory
2. **Generate video** picks the source and model, takes an optional duration, and submits an async job
3. **Video jobs** checks a job's status by source and downloads it to the configured output directory once it completes
4. OpenRouter models reported as **free** run without restrictions; models **not reported as free** require a charge acknowledgement for each request

## 🛠️ Development

```sh
# Clone the repository
git clone https://github.com/Jensen-Yao/dsh-model-palette.git
cd dsh-model-palette

# Install dependencies
pnpm install

# Run type check, tests, and build
pnpm check

# Build only
pnpm build

# Run tests
pnpm test

# Browser smoke fixture: http://127.0.0.1:4178/tests/browser/index.html
pnpm preview:smoke
```

Prebuilt `lib/` files are committed to the repository so GitHub-based installs do not need build scripts.

The smoke fixture renders the whole panel from fictional in-memory data (three fictional relays, an OpenRouter free lane and a custom provider); it reads no credentials and calls no real model. `tests/browser/sample-backup.json` exercises the import preview and conflict handling. URL parameters:

| Parameter | Effect |
|-----------|--------|
| `?built=1` | Loads `lib/client.js` through `window.__ModuleLoader__` the way the host does, proving the shipped bundle (run `pnpm build` first) |
| `?view=models` `config` `media` `relay` `quick` | Opens the palette straight into that tab |
| `?theme=dark` | Switches to the dark theme tokens |
| `?skin=stock` | Uses stock DSH light/dark theme tokens instead of `dsh-claude-style` |
| `?lang=en` | Uses the English dictionary |
| `?shot=1` | Hides the fixture's own controls, for documentation screenshots |

### Project Structure

```
dsh-model-palette/
├── src/
│   ├── client/                  # Frontend React components
│   │   ├── index.tsx            # Client entry point & slot registration
│   │   ├── ModelPalette.tsx     # Palette shell and model list
│   │   ├── ConfigPanel.tsx      # Provider & model config (two panes)
│   │   ├── MediaPanel.tsx       # Media tools UI
│   │   ├── RelayPanel.tsx       # Relay config UI
│   │   ├── QuickProfilesPanel.tsx # Quick profiles UI
│   │   ├── ConfigTransferPanel.tsx # Backup & batch import
│   │   ├── effort-control.tsx   # Slider-style reasoning effort control
│   │   ├── Modal.tsx / popover.tsx # Modal and popover primitives
│   │   ├── model.ts             # Search, ranking, favorites logic
│   │   ├── model-identity.ts    # Model identity: vendor, readable name, kind
│   │   ├── model-rows.ts        # Cross-route merging and grouping
│   │   ├── model-config.ts      # Configuration data utilities
│   │   ├── model-presets.ts     # Preset registry management
│   │   ├── quick-profiles.ts    # Quick profiles
│   │   ├── selection-compatibility.ts # DeepSeek compatibility preflight before selection
│   │   ├── config-api.ts        # Config API client
│   │   ├── media-api.ts         # Media API client
│   │   ├── remote-compat.ts     # Host Remote adapter
│   │   ├── locales.ts           # i18n (zh & en)
│   │   ├── types.ts             # TypeScript types
│   │   └── style.css            # Component styles, derived from host theme tokens
│   ├── index.js                 # Plugin entry point (server-side)
│   ├── free-model.ts            # Keyless free lane
│   ├── free-gateway.ts          # Loopback OpenAI-compatible gateway
│   ├── openrouter-media.js      # OpenRouter media backend
│   ├── pollinations-media.js    # Pollinations media backend
│   ├── agnes-media.js           # Agnes media backend
│   ├── bai-relay.js             # B.AI relay
│   ├── model-config-api.js      # Model config API backend
│   ├── openrouter-free-sync.js  # OpenRouter free-route auto sync
│   ├── request-retry-settings.js # Live provider/model retry settings
│   └── media-protocol.ts        # Shared protocol constants
├── assets/
│   ├── icon.svg                 # Plugin icon
│   ├── banner-light.svg / banner-dark.svg
│   ├── model-presets.json       # Bundled model presets
│   └── screenshots/             # README screenshots (en/ is the English UI)
├── docs/
│   ├── index.html               # GitHub Pages project site
│   ├── screenshots/             # Site screenshots
│   └── openrouter-media.zh-CN.md # Media tools documentation (zh)
├── tests/                       # Unit tests
│   └── browser/                 # Browser smoke fixture
├── lib/                         # Prebuilt output
├── package.json
├── tsconfig.json
├── tsdown.config.ts
└── cordis.patch.yml
```

## 📋 Requirements

- **Node.js** >= 22.19
- **DeepSeek Harness** 0.1.6-alpha.2 or the supported 0.2 alpha series (see package peer dependencies); Cordis has its own version
- **pnpm** >= 11.21 (for development)

## 📄 License

[MIT](LICENSE) © Jensen Yao

---

<div align="center">
  <sub>Built with ❤️ for the DeepSeek Harness ecosystem</sub>
</div>
