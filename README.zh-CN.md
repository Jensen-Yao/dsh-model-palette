<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.svg" />
    <img src="assets/banner-light.svg" alt="dsh-model-palette — DeepSeek Harness 全局模型命令面板" width="100%" />
  </picture>
  <p>
    <a href="https://github.com/Jensen-Yao/dsh-model-palette/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License" /></a>
    <a href="https://github.com/Jensen-Yao/dsh-model-palette/releases"><img src="https://img.shields.io/github/v/release/Jensen-Yao/dsh-model-palette?color=D97757" alt="Latest Release" /></a>
    <a href="https://github.com/Jensen-Yao/dsh-model-palette/releases/tag/v0.26.0"><img src="https://img.shields.io/badge/version-0.26.0-D97757" alt="v0.26.0" /></a>
    <a href="https://jensen-yao.github.io/dsh-model-palette/"><img src="https://img.shields.io/badge/项目主页-Claude%20风格-7A8B6F" alt="项目主页" /></a>
    <a href="https://github.com/Jensen-Yao/dsh-model-palette/blob/main/README.md"><img src="https://img.shields.io/badge/English-Doc-0078ff" alt="English Doc" /></a>
  </p>
  <p>
    <kbd>Alt+M</kbd> 随处呼出 &nbsp;·&nbsp; 跨线路合并模型 &nbsp;·&nbsp; 免登录免费模型 &nbsp;·&nbsp; 滑块式推理档位 &nbsp;·&nbsp; 供应商配置 &nbsp;·&nbsp; 本地 OpenAI 网关 &nbsp;·&nbsp; 图像与视频生成
  </p>
</div>

**dsh-model-palette** 是 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 的一款插件，用全局命令面板取代原生模型选择器。在界面任意位置按下 **Alt+M** 或点击输入区的模型触发器，即可跨所有供应商搜索、筛选、收藏和切换模型——还包括免登录的 Kilo + OpenCode 免费线路。模型、供应商、媒体、中继、快捷方案都收在同一个面板里。

### 界面截图

| 全部模型：跨线路合并、按厂商分组 | 线路菜单：同一个模型换个供应商 |
| --- | --- |
| ![全部模型：合并重复、按厂商分组](assets/screenshots/palette-models.png) | ![线路菜单：选择可用线路](assets/screenshots/palette-route-menu.png) |

| 供应商配置：左栏选供应商，右侧表单即开即见 | 供应商的「模型」页签 |
| --- | --- |
| ![供应商配置：主从布局](assets/screenshots/palette-config.png) | ![供应商的模型页签](assets/screenshots/palette-config-models.png) |

| 免登录免费线路：右上角「更新免费模型」 | 输入区的推理档位浮层 |
| --- | --- |
| ![免登录免费线路](assets/screenshots/palette-free-lane.png) | ![输入区的推理档位浮层](assets/screenshots/effort-meter.png) |

| 媒体工具：图像、视频与任务 | 快捷方案 |
| --- | --- |
| ![媒体工具](assets/screenshots/palette-media.png) | ![快捷方案](assets/screenshots/palette-quick.png) |

| 深色主题 · 模型 | 深色主题 · 供应商配置 |
| --- | --- |
| ![深色主题下的模型页](assets/screenshots/palette-dark.png) | ![深色主题下的供应商配置](assets/screenshots/palette-config-dark.png) |

---

项目展示页：[jensen-yao.github.io/dsh-model-palette](https://jensen-yao.github.io/dsh-model-palette/)

当前版本：[v0.26.0](https://github.com/Jensen-Yao/dsh-model-palette/releases/tag/v0.26.0)。

插件全面适配 DSH 0.3（含 `0.3.0-rc.1` 兼容性预检、`remote.models.catalog()`、输入栏 Agent Team 团队模式开关、可续聊子代理切模型与 `pi-ai@1.10.0` 全量内置目录及兼容项），同时向下兼容 DSH 0.2 与 0.1。内置模型预置现为 700 项经厂商核验的条目（v7）。

### 0.26.0 新增亮点

- **往上游实测推理模式与方言探测**：在模型编辑弹窗与连接页支持向 OpenAI Responses / Chat Completions / Anthropic Messages / Google GenAI 四协议上游逐档实测 `off` → `max`，通过流式检测区分「真实返回思考内容」与「仅 HTTP 接受」，支持一键应用实测档位；Chat Completions 额外支持自动探测 `openai` / `deepseek` / `openrouter` / `zai` / `qwen` / `qwen-chat-template` 六种 `thinkingFormat` 方言并一键选用。
- **收藏 / 任意模型行一键直达编辑模型**：在「收藏」「最近」「全部模型」、合并线路菜单、底栏当前模型及快捷方案卡片上点击编辑图标，自动定位到对应供应商的「模型」页并直接打开该模型的编辑弹窗。
- **高频便捷能力**：弹窗内「快测此模型」与一键复制模型 ID、模型页「全部 / 推理 / 视觉 / 缺容量」快筛胶囊、以及四协议扫描后一键移除不可用模型。

### 0.24.0 重做了整个面板

- **五个页签**：模型 / 供应商 / 媒体 / 中继 / 快捷，取代原来挤在左侧栏底部的工具入口。
- **合并重复**：同一模型在多个供应商的线路合并成一行，右侧显示当前线路和其余可用线路数（如 `Alpha Relay +3`），点开线路菜单还能对比每条线路的上下文与最大输出容量，选定后自动记住。列表按厂商分组并可折叠；模型名自动转成易读形式（`claude-sonnet-5` → Claude Sonnet 5），非对话模型带「图像 / 视频 / 音频 / 向量 / 重排」标签。
- **从模型直达配置**：选中某个供应商后，列表头部的「配置供应商」直接跳到该供应商的表单，表单出现在右侧首屏，不用再滚动寻找。
- **供应商配置改为两栏**：左栏为每家供应商展示品牌图标或彩色首字母徽章、`Resp` / `ChatC` / `Ath` / `GenAI` 四协议徽标、搜索、待配密钥 / 免费同步筛选与实时密钥状态圆点；右栏提供「连接 / 模型 / 高级」三个页签，内置 **OpenAI Responses / Chat Completions / Anthropic Messages / Google GenAI** 四协议可视化选择卡片（切换时自动清理不兼容 `compat`）、一键派生同端点协议分支、四协议实时探测与毫秒延迟显示、等宽技术字段以及 `Ctrl+S` 快捷保存。为已有供应商添加第二个密钥时自动编号（如 `deepseek-2` / `google-2`），内置目录模板可免填地址直接保存与验证，模型编辑弹窗支持输入即搜的预置候选项与全协议兼容项编辑。
- **推理档位**：输入区的档位胶囊显示档位文字，点击后在正下方展开带标签与递增柱状指示的滑块式控件，贴近窗口底部时自动翻到上方；只列出模型声明过的档位。
- **全宿主主题 WCAG AA 对比度适配**：颜色全部由 DSH 的 `--dsw-*` 主题令牌派生，同时适配原生 DSH 明暗主题与 `dsh-claude-style` 皮肤，修复原生皮肤下主按钮白字白底/黑字黑底、边框透明和次要文字过淡等问题。
- **媒体与快捷方案**：图像生成支持 OpenRouter、Pollinations（免登录）和 Agnes（免费），视频生成与任务查询支持 OpenRouter 和 Agnes；快捷方案页可保存当前搭配，并集中改名、更新、排序和删除。
- **全尺寸流畅响应**：搜索采用延迟渲染、容量徽标持久并行缓存（700+ 模型下无闪烁卡顿）；宽度不足 760px 时模型页自动切为横向供应商条、配置页支持列表/表单顺滑切换、表单单列、页签精简为图标；弹窗锁定焦点并在关闭后归还。

### 快捷方案与一键切回

打开「快捷」页签，把当前供应商、模型与推理档位搭配命名为「写代码」「快问」「深度思考」等。最多保存 12 个方案，前三个显示在输入区旁，支持 **Alt+Shift+1/2/3**。可以改名、用当前搭配更新、调整顺序和删除；删除后可撤销，保存同名方案会更新原搭配。方案仅保存在当前浏览器站点，不包含凭据，并会同步到同一站点的其他标签页与输入区。模型暂时不在目录中时，方案仍会保留并显示不可用原因。

输入区的 **↶** 按钮或 **Alt+Shift+M** 可切回当前会话的上一个模型，并恢复当时的推理档位。只调整推理档位不会挤掉上一个模型。切换失败时保留当前模型，锁定和正在切换期间不会重复提交快捷操作。

搜索可直接输入 `gpt5`、全角字符、`免费 推理`、`is:free is:reasoning` 或 `@供应商`；搜索时更精确的匹配排在收藏前面。「重置筛选」会一并清除搜索词、供应商、收藏/最近、类型与排序。关闭有未保存修改的配置页或切到其他供应商时，会先确认是否放弃草稿；配置正在写入时需要等待完成。

### 免登录免费模型与本地网关

原生 **dsh-free-models** 供应商合并 Kilo 免费池与 OpenCode 明确免费的模型。Kilo 只收录其目录自己标记 `isFree` 的行；OpenCode 使用公共池会话 wire。可用性探测使用最小真实请求，但只有明确的 400/404/422 路由拒绝才会移除模型；429、超时或 5xx 都保持可选。免费池上游可能记录提示词，不要通过它发送敏感内容。

面板中该线路固定排在列表最前，带 FREE 徽标。选中它以后，列表头部右上角是「更新免费模型」；点击分两步：先勾选本次查询要过滤的类别（发布超过一年的陈旧模型、不支持推理的模型），查询完成后再逐项确认是否删除上游已下架或明确拒绝的旧模型——不会静默删除。目录随每个探测间隔自动重读；上下文窗口、输出上限、推理档位与显示名会从公共 models.dev 目录补全（缓存 12 小时，更新按钮强制重读）。免费筛选和 `免费`/`is:free` 搜索同时覆盖免登录线路与 `:free` 路由。

本机 OpenAI 兼容网关默认监听 `http://127.0.0.1:4180/v1`，提供 `/models` 以及流式/非流式 `/chat/completions`。它只绑定回环地址；设置 `freeModels.gateway.credentialRef` 后还要求请求携带对应 DSH 凭据的 Bearer token。网关按响应体字节识别 SSE，即使上游把流标成 JSON 也能继续解析。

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

### 配置备份与批量导入

在「供应商」页签左栏底部打开「备份与导入」，勾选已保存的供应商，导出模型参数、重试规则与免费模型同步计划。备份不包含未保存草稿、API Key、请求头和同步日志，凭据引用仍保留为名称。包含用户名、密码、查询参数或片段的 URL 会被移除并列出供检查；目标环境中的凭据需要单独配置。

选择最大 2 MiB 的 JSON 文件，预览并勾选要导入的供应商，再选择「跳过同名」（默认）、「合并导入字段」或「创建副本」。合并保留未导入的供应商字段，模型列表以导入内容为准；副本沿用来源凭据名。点击「应用导入」才会写入，设置版本号用于拒绝并发覆盖。供应商设置与插件规则分两次保存；第二次失败时会明确提示供应商已保存，并要求重新读取后检查附加规则。

### 模型筛选与自动同步

面板可将供应商、搜索、收藏和最近使用筛选与「推理」「免费」或「图像 / 视频」组合使用，并按常用优先、模型名称或供应商名称排序。结果每批显示 100 行，通过「显示更多」或方向键继续浏览。容量徽标（上下文 → 最大输出）通过 DSH 解析当前显示的模型，不依赖原生模型目录中缺失的容量字段；👁 表示模型接受图片输入。弹窗内限制 Tab 焦点，关闭后恢复焦点；输入法组字期间不会选择模型。

免费同步在上游返回空兼容目录时保留现有模型，获取目录后复查线路设置，并在插件卸载时取消请求。`intervalHours: 0` 关闭周期同步，仍保留启动和手动同步。SettingsForms 条目改名后可依据唯一的可编辑字段识别；存在多个候选时会列出条目 ID 并拒绝写入。

## ✨ 功能特性

<table>
<tr>
<td width="50%">

### 🎯 全局命令面板
- 任意位置可用 **<kbd>Alt+M</kbd>** 唤起，<kbd>Esc</kbd> 关闭
- 五个页签：模型 / 供应商 / 媒体 / 中继 / 快捷
- 统一的模糊搜索：模型名、模型 ID、供应商名一次搜索搞定，`@供应商` 限定线路
- 方向键导航 + 回车选择

</td>
<td width="50%">

### 🧭 合并重复与线路选择
- 同一模型的多个供应商线路合并成一行，可随时关掉「合并重复」逐条查看
- 行右侧是当前线路和其余线路数，点开菜单即可换线路并记住选择
- 按厂商分组，组可折叠
- 模型名转成易读形式，别名行尾部保留原始 ID

</td>
</tr>
<tr>
<td width="50%">

### 🏷️ 供应商栏
- 全部模型 / 免费模型 / 收藏 / 最近，其下是已配置供应商与实时模型数量
- 免登录线路置顶，带 FREE 徽标
- 宽度 180–460px 可拖拽并记住，双击分隔条复位
- 供应商目录加载失败有可见提示

</td>
<td width="50%">

### ⭐ 收藏与最近使用
- 为任意模型点亮星标加入收藏
- 最近使用过的模型优先排序
- 当前模型始终置顶并标记「当前」
- 供应商栏提供「收藏」「最近」快捷入口
- 收藏与最近记录保存在 `localStorage`，跨会话持久化

</td>
</tr>
<tr>
<td width="50%">

### 🧠 推理档位
- 输入区的档位胶囊显示当前档位，点开是滑块式控件，方向键逐档移动
- 只列出模型声明的档位；没有声明档位的模型不显示控件
- 模型尚未声明档位时，可以在配置里逐模型编辑档位与供应商 wire value，或一键为当前线路全部已声明模型启用
- 自动适配 OpenAI、OpenRouter、DeepSeek、Qwen、GLM/Z.AI、Together，并保留手工修正入口

</td>
<td width="50%">

### ⚡ 快捷方案
- 把供应商、模型与推理档位存成一键切换的方案
- 前三个方案显示在输入区旁，支持 <kbd>Alt+Shift+1/2/3</kbd>
- 改名、用当前搭配更新、排序、删除（可撤销）
- <kbd>Alt+Shift+M</kbd> 切回上一个模型
- 只保存在当前浏览器，不含凭据

</td>
</tr>
<tr>
<td width="50%">

### ⚙️ 供应商与模型配置
两栏布局：左边选供应商，右边直接编辑：
- **左栏列表**：搜索与重新读取、全部 / 待配密钥 / 免费同步筛选、密钥状态圆点；从模型页的「配置供应商」可直接跳到对应表单
- **连接**：供应商 ID、显示名称、Base URL、协议类型（`openai-completions`、`openai-responses`、`anthropic-messages`）、默认输入、凭据引用与 API key（默认掩码）；新建 OpenAI 兼容供应商默认优先 `openai-responses`
- **检查与操作**：检查连接（`llm.discoverModels`，探测到的模型立即加入草稿并补齐元数据）、验证密钥、协议探测 / 全量扫描 / 应用推荐，确认后可把仅支持 Chat Completions 的模型切分到 `provider-completions` 分支
- **模型**：搜索、读取模型列表、新增模型、批量操作；每行显示上下文 → 最大输出、输入类型与推理声明
- **高级**：方言兼容修复（缺失的 `thinkingFormat` / `reasoning_content` 一键修复）、按供应商和按模型的瞬态请求重试、OpenRouter 免费线路自动同步
- **模板库**：自定义（OpenAI Compatible / Responses / Anthropic）、OAuth 订阅与内置 API 密钥模板（同步至 pi-ai 1.6.1），点击即预填端点、协议与凭据引用；为已有供应商追加第二个密钥时自动生成编号 ID、名称与独立凭据引用（`provider-2` / `PROVIDER_2_API_KEY`）
- **备份与导入**：导出 JSON，批量导入支持跳过 / 合并 / 创建副本
- **检查全部密钥**：依次测试每个运行时凭据，并从结果直接打开有问题的供应商
- 可复制已有供应商，自动生成独立的凭据引用；保存前拒绝重复模型 ID
- 已知需要该字段的 DeepSeek 方言模型会在切换前自动补齐历史回传兼容项
- 明确的 Cloudflare/WAF 403 用尽重试后显示网关拦截，不再误报 key 无效
- 「中继」页签：说明内置 B.AI 中继、复制当前端口的 Base URL 与配置模板，并支持为其他供应商声明固定目标中继
- 安全设计：已存的 key 仅在直连 `127.0.0.1` / `localhost` 时可查看

</td>
<td width="50%">

### 📦 模型预置
- **696 项内置预置**（v7）：整合 pi-ai 1.6.1 内置目录、OpenRouter 实时目录、models.dev 与经厂商核验的推理档位表，以及豆包、混元、Cohere、Perplexity 和 Agnes 等条目
- **在线刷新**：从 GitHub 拉取最新预置数据
- **自动补全与实时检索**：支持规范化别名（自动剥离 `:free`/`:batch`/`:tee` 等变体后缀），自动填充缺失的容量、输入模态（统一 `text` 在前）与按协议区分的推理档位，且不对第三方中继强制写入 `supportsStrictMode`；模型编辑弹窗内支持输入关键字即时点选预置
- 读取模型列表、导入 OpenRouter 免费模型时同步补齐容量、输入类型与推理档位
- 供应商默认输入与单模型输入均可选继承、纯文本、文本 + 图片或仅图片
- 绝不猜测未知别名，只应用经过核验的数据

</td>
</tr>
<tr>
<td width="50%">

### 🖼️ 媒体工具（可选）
- **图像生成** — OpenRouter、Pollinations（免登录）、Agnes（免费）
- **视频生成** — OpenRouter 与 Agnes，提交异步任务，支持时长控制
- **任务管理** — 查询状态、下载完成的视频
- 所有操作直接执行，不向会话发送提示词
- **默认阻止付费生成**，可通过配置或逐次确认放开

</td>
<td width="50%">

### 🔒 安全与隐私
- API key 默认掩码，存入 DSH credentials 服务
- 凭据查看仅限回环连接，杜绝局域网/反向代理泄露
- 所有插件 API 均有跨站请求伪造防护
- OpenRouter 凭据由宿主解析，绝不下发浏览器
- 非免费媒体模型需逐次确认可能扣费

</td>
</tr>
</table>

## 🚀 快速开始

### 安装

```sh
dsh plugin --profile web add github:Jensen-Yao/dsh-model-palette#v0.26.0
```

重启 `dsh web`，然后按下 **<kbd>Alt+M</kbd>**，或点击输入区里的模型触发器。

### 媒体工具（可选）

打开「媒体」页签即可使用，三个来源各有开关：

- **OpenRouter**：复用 DSH 凭据库里已保存的 `OPENROUTER_API_KEY`，图像与视频目录带实时价格。付费生成默认关闭，面板内逐次勾选确认后才执行，也可在配置中放行。
- **Pollinations**：免登录的免费图像生成，可调宽高，无需任何凭据。
- **Agnes**：使用本地凭据 `AGNES_API_KEY`，提供免费的 flash 图像与 720P flash 视频管线；未配置该凭据时，选择这一来源会提示缺少凭据。

产物默认写入 `~/.dsh/media-output`。如需关闭或自定义，在配置文件中加入补丁（所有字段均可选）：

```yaml
# cordis.patch.yml 或你的 profile 补丁文件
- id: dsh-model-palette
  config:
    openrouterMedia:
      enabled: false                # 设为 false 关闭 OpenRouter 媒体工具
      credentialRef: OPENROUTER_API_KEY   # 任意 DSH 凭据引用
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

OpenRouter 密钥缺失时会明确提示 `Credential OPENROUTER_API_KEY is not configured in DSH`——像其他供应商一样在配置页填好即可。

注册的 Agent 工具：

| 工具 | 说明 |
|------|------|
| `openrouter_media_models` | 浏览 OpenRouter 实时图像 / 视频模型与价格 |
| `openrouter_generate_image` | 通过 OpenRouter 生成图像 |
| `openrouter_generate_video` | 提交异步视频生成任务 |
| `openrouter_video_status` | 查询视频任务状态 |
| `openrouter_download_video` | 下载已完成的视频到配置的输出目录 |
| `pollinations_media_models` | 列出 Pollinations 免费图像模型 |
| `pollinations_generate_image` | 通过 Pollinations 生成图像 |
| `agnes_media_models` | 列出 Agnes 免费图像 / 视频模型 |
| `agnes_generate_image` | 通过 Agnes 生成图像 |
| `agnes_generate_video` | 提交 Agnes 异步视频生成任务 |
| `agnes_video_status` | 查询 Agnes 视频任务状态 |
| `agnes_video_download` | 下载已完成的 Agnes 视频 |

### B.AI 无 VPN 连接修复

如果本机访问 `https://api.b.ai/v1/models` 超时，但 key 本身确认有效，通常是当前网络对 `api.b.ai` 的 DNS 或 TLS 路由不可达。插件内置了仅限本机回环访问的 B.AI 中继：它把 DSH 的 `/v1/*` 请求转发到 B.AI 的可达入口，并使用 `api.b.ai` 的 Host 与证书名称完成校验；不需要 VPN，也不会把 key 写入插件配置。这里的“策略切换”始终发生在 B.AI 内部：请求的 provider、模型、API key 和请求路径都不变，只更换连接主机、DNS 地址或直连方式。中继每次尝试都会新建 HTTPS 连接，会动态读取并轮换 DNS 地址，对可重放请求体自动尝试下一条 B.AI 策略。按 `Alt+M` 后打开「中继」页签，可以直接复制适配当前 DSH 端口的 `127.0.0.1` Base URL 与 provider 模板。

把对应 B.AI provider 的 `baseURL` 改为下面的值，然后重启 `dsh web`：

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

中继只接受直接来自 `127.0.0.1` / `::1` 的请求，并固定目标为 B.AI，不是通用开放代理。默认策略依次是：AWS Global Accelerator 的当前 DNS 地址、同一加速域名的下一个 DNS 地址、`api.b.ai` 直连。`503`、`502`、`504`、明确的 Cloudflare 403、限流和 `ECONNRESET` 等瞬态失败会转到下一条 B.AI 策略；只有全部策略失败后才返回 `503 UPSTREAM_TRANSIENT`。`/v1/models` 返回 401 时表示已经到达 B.AI，优先检查 credential，不应把它当作线路失败。不可重放的大请求不会伪造重试，而是保留 B.AI 原始 HTTP 错误。若 B.AI 更换加速入口，可通过插件配置中的 `baiRelay.strategies` 覆盖整条策略链。

内置中继的重试参数属于插件配置，不属于 provider 配置：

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

`upstreamRetries` 表示在同一 B.AI 请求中最多额外尝试多少次；默认的 `2` 会依次覆盖上面三条策略。中继自身的传输恢复与下面的供应商/模型请求重试是两层机制；前者处理建立上游连接时的 socket 错误或 B.AI 网关瞬态响应，后者处理 DSH 请求路径已经收到的失败。两者都不会把请求切换到其他 provider。

### 扩展到其他供应商

遇到其他「key 有效但官方域名在本机无法访问」的供应商时，可在插件配置中声明具名固定目标中继。每个中继都有独立 ID、固定 HTTPS 连接主机、原 API Host、TLS SNI、证书校验名称和允许路径；插件不会接受浏览器动态指定目标。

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

重启 `dsh web` 后，把对应 provider 的 Base URL 改为 `http://127.0.0.1:3080/model-palette/api/relay/example-provider/v1`。如果 DSH 不是运行在 `3080` 端口，以「中继」页签显示的当前回环地址为准。只应配置经过核验、确实连接到同一供应商 API 的替代入口；不要把未知网站、密钥或动态 URL 写入中继配置。

## 🎮 使用面板

### 基本操作

| 操作 | 方式 |
|------|------|
| 打开面板 | 按 **<kbd>Alt+M</kbd>** 或点击输入区的模型触发器 |
| 关闭面板 | 按 **<kbd>Esc</kbd>** 或点击对话框外部 |
| 搜索 | 匹配模型名、模型 ID、供应商名与描述；`@供应商` 限定线路 |
| 导航与选择 | **<kbd>↑</kbd>** / **<kbd>↓</kbd>** 移动，**<kbd>Enter</kbd>** 选中 |
| 按类型筛选 | 工具栏的 全部 / 推理 / 免费 / 图像·视频 |
| 排序 | 常用优先 / 模型名称 / 供应商名称 |
| 合并或拆开重复线路 | 工具栏的「合并重复」 |
| 换线路 | 点击行右侧的线路名，在菜单里选择供应商 |
| 限定供应商 | 点击供应商栏中的供应商 |
| 收藏与最近 | 供应商栏的「收藏」「最近」；悬停行时点 ★ 收藏 |
| 调推理档位 | 输入区的档位胶囊，或面板底部的档位条 |
| 修改供应商配置 | 选中供应商后点击列表头部的「配置供应商」 |
| 更新免费模型 | 选中免费线路或免费供应商后，点击列表头部右上角的「更新免费模型」 |

### 供应商配置

按 **<kbd>Alt+M</kbd>**，切到顶部的「供应商」页签。左栏是已配置供应商，右栏是所选供应商的配置——点谁就立刻显示谁的表单：

1. **找供应商** — 左栏搜索（搜索框右端的 ↻ 可随时从 DSH 重新读取），或按「待配密钥」「免费同步」筛选；每行右侧的圆点表示密钥状态，开启免费同步的线路带「免费同步」徽标
2. **新建供应商** — 左栏底部「新增供应商」，从模板库选择自定义（OpenAI Compatible / Responses / Anthropic）、OAuth 订阅或 API 密钥模板
3. **配置端点** — 「连接」页签里设置显示名称、供应商 ID、Base URL、协议类型与凭据引用
4. **管理 API key** — 输入新 key 或读取已存 key（仅回环）
5. **检查连接** — 探测模型，并立即填入接口返回或预置提供的上下文、最大输出、输入与推理信息
6. **验证 API key** — 使用所选模型和协议发送最小请求，并区分 DSH 当前运行时凭据与输入框中不同的待保存 key
7. **检测协议** — 用一个模型分别测试 `/chat/completions` 与 `/responses`；「全量扫描」对显式模型、DSH 实时目录和 `modelOverrides` 一起分类，模型很多时自动分批，确认前不会修改配置
8. **应用推荐（切分 Re/CC 协议）** — 原供应商保留 Responses 可用模型，新建 `-completions` 分支并只放入仅支持 Chat Completions 的模型；写入前会解析容量与文本/图片输入
9. **管理模型** — 「模型」页签里搜索、读取模型列表、新增模型或批量操作；点任一模型在弹窗中设置上下文窗口、最大输出、输入模态与推理 wire value
10. **启用推理档位** — 为单模型或当前线路全部已声明模型补齐档位
11. **选择 OpenRouter 免费模型** — 扫描当前可用 `:free` 目录，搜索并查看容量后，只导入手工勾选的模型
12. **高级设置** — 「高级」页签里修复已知方言兼容项（缺失的 `reasoning_content` 回传配置一键修复；正常切换模型时插件也会自动预检）、配置供应商重试与按模型覆盖、开关免费线路自动同步
13. **保存** — 右上角「保存」；重复模型 ID 会被拒绝，有未保存修改时出现「放弃更改」
14. **删除供应商** — 二次确认后删除配置；关联 credential 会保留，不会误删密钥

API key 验证会明确区分“可用”“无效”“被供应商或网关拒绝”“暂不可用”“未配置”和“无法判断”。插件不会把公开 `/models` 成功当成 key 可用于对话的证明，而是使用与 DSH 对话一致的最小流式请求；「检查全部密钥」会依次测试运行时凭据以降低限流压力，并显示供应商、credential ref、来源、协议、模型与诊断。DSH 当前运行时凭据与输入框中不同的待保存 key 会分开验证，且 key 始终只在插件后端使用。每次请求可能产生少量费用。

选择性重试规则保存在插件自己的 `dsh-model-palette` settings 命名空间并实时生效。供应商规则只接管该线路，精确模型覆盖优先于供应商规则。B.AI / BankOfAI 常见 ID（`b.ai`、`bai`、`bailsb`、`baiwhr`、`bankofai`）默认预置 50 次。`N` 表示第一次失败后的重试次数，因此 `50` 最多可能产生 `51` 次可计费请求。只有网络错误、超时、限流、服务器错误、空响应和明确的 Cloudflare/WAF 403 会重试；无效凭据、余额或配额耗尽、请求参数错误、模型不存在和上下文超限会直接结束。模型覆盖设为 `0` 时会明确禁止该模型恢复；没有插件规则的线路继续走 DSH 原有恢复链路。这套供应商/模型重试与中继自身的传输恢复是两层机制：中继先处理建立连接阶段的 socket 错误，DSH 收到请求失败后才使用这里的规则。

明确的 Cloudflare/WAF 403 用尽重试次数后，会把错误改标为“供应商网关拦截”，避免 DSH 因上游将 403 归类为 `AUTH` 而显示 `API key is invalid`。重试不能绕过永久 WAF 规则；请求内容、体积、频率、账户策略或网关本身仍可能需要调整。

推理档位是模型能力声明，不等于协议选择。新建 OpenAI 兼容线路默认使用 `openai-responses`，但最终仍以真实端点检查为准。「全量扫描」会对显式模型以及从 DSH 实时目录继承的模型发送受限请求，`modelOverrides` 里的定制也会合并参与；Responses 成功的模型留在主线路，即使两个协议都成功也优先 Responses；只有 Responses 失败且 Chat Completions 成功的模型，才会在预览和二次确认后移动到自动生成且不会覆盖同名供应商的 `provider-completions` 分支。目录线路切分前，插件会从正在运行的适配器解析上下文容量、已配置输出上限和文本/图片输入，并补齐精确预置；解析失败时会取消切分，而不是写入不准确的分支。只修改供应商字段时仍保留紧凑目录和 `modelOverrides`；编辑模型或切分时才物化完整列表。两个协议都失败的模型不会自动移动。切分会保留 Base URL、credential ref、上下文、最大输出、输入、推理声明、协议有效的兼容参数以及供应商/模型重试规则。

OpenRouter 免费模型检查使用公开 `/api/v1/models` 目录，只接收带明确 `:free` 标识、输出文本且至少支持一种 DSH 输入（`text` 或 `image`）的模型。检查不需要 API key，也不会直接修改供应商配置。选择器默认全部不勾选，支持搜索、手工勾选，并展示上下文、最大输出和输入类型；只有勾选的条目才会导入。导入只补全缺失元数据和能力预置，不覆盖手工字段，也不删除未选中的本地模型。

协议检测会发送真实请求并将最大输出限制为 16 token，可能产生少量费用；该上限可避免部分网关拒绝单 token 探测而造成误判。完整目录检查每个后端批次最多 100 个模型，每个模型最多发送两次请求。认证失败、WAF 阻断、限流、服务器错误和网络错误会标记为“无法判断”，不会被当作协议不兼容。插件不会根据“是否推理”自动更改协议，也不会在用户明确确认前写入切分结果。

### 媒体工具面板

按 **<kbd>Alt+M</kbd>**，切到顶部的「媒体」页签：

1. 「生成图像」卡片选择来源（OpenRouter / Pollinations 免登录 / Agnes 免费）与模型，填写提示词后直接生成，保存到输出目录
2. 「生成视频」卡片选择来源与模型，可填时长，提交异步任务
3. 「视频任务」卡片按来源查询状态，完成后下载到配置的输出目录
4. OpenRouter 下标记为**免费**的模型可正常使用；未被价格接口识别为**免费**的模型，每次提交前需勾选可能扣费确认

## 🛠️ 开发

```sh
# 克隆仓库
git clone https://github.com/Jensen-Yao/dsh-model-palette.git
cd dsh-model-palette

# 安装依赖
pnpm install

# 类型检查 + 测试 + 构建
pnpm check

# 仅构建
pnpm build

# 仅测试
pnpm test

# 浏览器冒烟夹具：http://127.0.0.1:4178/tests/browser/index.html
pnpm preview:smoke
```

仓库已提交预构建的 `lib/` 文件，GitHub 安装无需构建脚本。

冒烟夹具用虚构的内存数据渲染完整面板（三家虚构中继、一条 OpenRouter 免费线路和一个自定义供应商），不读取凭据，也不调用真实模型；`tests/browser/sample-backup.json` 用于检查导入预览与冲突处理。URL 参数：

| 参数 | 作用 |
|------|------|
| `?built=1` | 按宿主的方式通过 `window.__ModuleLoader__` 加载 `lib/client.js`，验证实际发布的构建产物（需先 `pnpm build`） |
| `?view=models` `config` `media` `relay` `quick` | 打开面板并直接切到该页签 |
| `?theme=dark` | 切换到深色主题令牌 |
| `?skin=stock` | 使用原生 DSH 明暗主题令牌（替代 `dsh-claude-style` 皮肤） |
| `?lang=en` | 使用英文字典 |
| `?shot=1` | 隐藏夹具自带的控制条，用于文档截图 |

### 项目结构

```
dsh-model-palette/
├── src/
│   ├── client/                  # 前端 React 组件
│   │   ├── index.tsx            # 客户端入口与插槽注册
│   │   ├── ModelPalette.tsx     # 面板外壳与模型列表
│   │   ├── ConfigPanel.tsx      # 供应商与模型配置（两栏）
│   │   ├── MediaPanel.tsx       # 媒体工具界面
│   │   ├── RelayPanel.tsx       # 中继配置界面
│   │   ├── QuickProfilesPanel.tsx # 快捷方案界面
│   │   ├── ConfigTransferPanel.tsx # 配置备份与批量导入
│   │   ├── effort-control.tsx   # 滑块式推理档位控件
│   │   ├── Modal.tsx / popover.tsx # 弹窗与浮层
│   │   ├── model.ts             # 搜索、排序、收藏逻辑
│   │   ├── model-identity.ts    # 模型识别：厂商、易读名称、类型
│   │   ├── model-rows.ts        # 跨线路合并与分组
│   │   ├── model-config.ts      # 配置数据工具函数
│   │   ├── model-presets.ts     # 预置注册表管理
│   │   ├── quick-profiles.ts    # 快捷方案
│   │   ├── selection-compatibility.ts # 切换模型前的 DeepSeek 兼容预检
│   │   ├── config-api.ts        # 配置 API 客户端
│   │   ├── media-api.ts         # 媒体 API 客户端
│   │   ├── remote-compat.ts     # 宿主 Remote 适配层
│   │   ├── locales.ts           # i18n（中 / 英）
│   │   ├── types.ts             # TypeScript 类型定义
│   │   └── style.css            # 组件样式（由宿主主题令牌派生）
│   ├── index.js                 # 插件入口（服务端）
│   ├── free-model.ts            # 免登录免费线路
│   ├── free-gateway.ts          # 本地 OpenAI 兼容网关
│   ├── openrouter-media.js      # OpenRouter 媒体后端
│   ├── pollinations-media.js    # Pollinations 媒体后端
│   ├── agnes-media.js           # Agnes 媒体后端
│   ├── bai-relay.js             # B.AI 中继
│   ├── model-config-api.js      # 模型配置 API 后端
│   ├── openrouter-free-sync.js  # OpenRouter 免费线路自动同步
│   ├── request-retry-settings.js # 实时供应商 / 模型重试设置
│   └── media-protocol.ts        # 共享协议常量
├── assets/
│   ├── icon.svg                 # 插件图标
│   ├── banner-light.svg / banner-dark.svg
│   ├── model-presets.json       # 内置模型预置
│   └── screenshots/             # README 截图（en/ 为英文界面）
├── docs/
│   ├── index.html               # GitHub Pages 项目主页
│   ├── screenshots/             # 主页截图
│   └── openrouter-media.zh-CN.md # 媒体工具说明文档（中文）
├── tests/                       # 单元测试
│   └── browser/                 # 浏览器冒烟夹具
├── lib/                         # 预构建产物
├── package.json
├── tsconfig.json
├── tsdown.config.ts
└── cordis.patch.yml
```

## 📋 环境要求

- **Node.js** >= 22.19
- **DeepSeek Harness** 0.1.6-alpha.2 或受支持的 0.2 alpha 系列（具体见 package peer dependencies）；Cordis 使用独立版本号
- **pnpm** >= 11.21（开发用）

## 📄 许可证

[MIT](LICENSE) © Jensen Yao

---

<div align="center">
  <sub>为 DeepSeek Harness 生态用心打造 ❤️</sub>
</div>
