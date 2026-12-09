import type { JSX } from 'react'

/** Inline monochrome brand glyphs; every path inherits currentColor. */
const GLYPHS: Record<string, JSX.Element> = {
  openai: (
    <path d="M12 3.2 15 5v3.2l2.8 1.6v3.6L15 15v3.2l-3 1.8-3-1.8V15l-2.8-1.6V9.8L9 8.2V5l3-1.8Zm0 2.2-1 .6v2.6l-2.8 1.6v2.4L11 14.2v2.6l1 .6 1-.6v-2.6l2.8-1.6v-2.4L13 8.6V6l-1-.6Z" />
  ),
  anthropic: (
    <path d="M13.8 5h2.9L21 19h-3l-1-3.4h-4.6L11.3 19H8.4L13.8 5Zm.4 4.6-1.4 4.6h3.4l-1.5-4.6h-.5ZM5 15.2 9.4 5h2.4L7.4 15.2H5Z" transform="translate(-1.2 0)" />
  ),
  google: (
    <path d="M12 10.2v3.4h4.9c-.2 1.3-1.5 3.8-4.9 3.8-3 0-5.4-2.5-5.4-5.4S9 6.6 12 6.6c1.7 0 2.8.7 3.5 1.3l2.4-2.3C16.4 4.2 14.4 3.4 12 3.4 6.9 3.4 2.8 7.5 2.8 12.4S6.9 21.6 12 21.6c5.3 0 8.8-3.7 8.8-9 0-.6-.1-1-.1-1.5H12Z" transform="scale(.92) translate(1 .4)" />
  ),
  deepseek: (
    <path d="M20.2 6.6c-.5-.3-1.2-.2-1.6.1-.3-.9-1-1.7-2-2.1-.5-.2-1 .1-1.1.5l-.3 1.3c-2.7.5-4.9 2-6.3 4.3-.9 1.5-2.4 2.3-4 2.1-.5-.1-.9.2-1 .6-.1.3 0 .7.3 1 1.7 1.4 4 1.9 6.3 1.2 3-1 5.2-3.4 6-6.4.6.2 1.3.1 1.9-.3.8-.5 1.4-1.3 1.8-2.3ZM9.4 16.4c-1 .3-2 .4-3 .1.5.6 1.3 1 2.2 1.1 1.9.2 3.8-.5 5.4-1.9-.7.4-1.5.7-2.3.8-.8.1-1.6 0-2.3-.1Z" />
  ),
  openrouter: (
    <path d="M4 4h2.4v6.2L18 4.6v6.3l2-.9V14l-2-.9v6.3L6.4 13.8V20H4V4Zm2.4 8.7 9.2 4.6V6.7L6.4 11.3Z" />
  ),
  moonshot: (
    <path d="M12 4a8 8 0 1 0 0 16 8 8 0 0 0 7.4-5H14a4 4 0 0 1-6.9-4A4 4 0 0 1 14 9h5.4A8 8 0 0 0 12 4Zm4.9 7h2.8a8.2 8.2 0 0 0 0 0Z" />
  ),
  kimi: (
    <path d="M5 4h2.6v7.1L14 4h3.3l-6 6.9 6.2 9.1h-3.3l-4.9-7.3-2.7 3.1V20H5V4Zm13.8.6a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8Z" />
  ),
  minimax: (
    <path d="M4 10h2v4H4v-4Zm3.5-3h2v10h-2V7ZM11 4.5h2v15h-2v-15Zm3.5 2.5h2v10h-2V7ZM18 10h2v4h-2v-4Z" />
  ),
  zai: (
    <path d="M5 5h14v2.4l-8.6 8.2H19V18H5v-2.4l8.6-8.2H5V5Zm7.6-1.6 1.5 2-1.5 2-1.5-2 1.5-2Z" />
  ),
  qwen: (
    <path d="M12 4a8 8 0 0 1 8 8c0 2.5-1.2 4.8-3 6.2l1.6 2.4-1.9 1.2-1.8-2.7c-.9.3-1.9.5-2.9.5a8 8 0 0 1 0-16Zm0 2.6a5.4 5.4 0 1 0 0 10.8c.5 0 1-.1 1.4-.2l-1.2-1.8 1.9-1.2 1.3 1.9A5.4 5.4 0 0 0 12 6.6Z" />
  ),
  xai: (
    <path d="M4 4h3.4l4.6 6.6L16.6 4H20l-6.3 8.8L20 20h-3.4L12 13.4 7.4 20H4l6.3-7.2L4 4Z" />
  ),
  xiaomi: (
    <path d="M4 7h9.5c3.6 0 6.5 2.2 6.5 5s-2.9 5-6.5 5H4v-2.6h9.3c2.1 0 3.7-1 3.7-2.4s-1.6-2.4-3.7-2.4H6.6V17H4V7Zm2.6 2.6v4.8h2.3V9.6H6.6Z" />
  ),
  meta: (
    <path d="M7.2 7c2.1 0 3.6 1.6 4.8 3.5 1.2-1.9 2.7-3.5 4.8-3.5 2.4 0 4.2 2.2 4.2 5s-1.8 5-4.2 5c-2.1 0-3.6-1.5-4.8-3.4C10.8 15.5 9.3 17 7.2 17 4.8 17 3 14.8 3 12s1.8-5 4.2-5Zm0 2.4c-1.1 0-1.9 1.1-1.9 2.6s.8 2.6 1.9 2.6c1.2 0 2.3-1.1 3.4-2.6-1.1-1.5-2.2-2.6-3.4-2.6Zm9.6 0c-1.2 0-2.3 1.1-3.4 2.6 1.1 1.5 2.2 2.6 3.4 2.6 1.1 0 1.9-1.1 1.9-2.6s-.8-2.6-1.9-2.6Z" />
  ),
  bytedance: (
    <path d="M4.5 9.4 7.3 8.2v9.4l-2.8-1.2V9.4Zm4.3-2.6 2.8-1.2v12.8l-2.8-1.2V6.8Zm4.3 3.6 2.8-1.2v8.2l-2.8 1.2v-8.2Zm4.3-5.2 2.8 1.2v12l-2.8 1.2v-14.4Z" />
  ),
  baidu: (
    <path d="M8.3 5.2a1.9 2.5 0 1 1 0 5 1.9 2.5 0 0 1 0-5Zm7.4 0a1.9 2.5 0 1 1 0 5 1.9 2.5 0 0 1 0-5ZM4.6 9.6a1.7 2.2 0 1 1 0 4.4 1.7 2.2 0 0 1 0-4.4Zm14.8 0a1.7 2.2 0 1 1 0 4.4 1.7 2.2 0 0 1 0-4.4ZM12 11.4c2.8 0 5.1 2.2 5.4 4.8.2 1.7-1.1 3-2.9 3-1 0-1.8-.3-2.5-.3s-1.5.3-2.5.3c-1.8 0-3.1-1.3-2.9-3 .3-2.6 2.6-4.8 5.4-4.8Z" />
  ),
  microsoft: (
    <path d="M4 4h7.3v7.3H4V4Zm8.7 0H20v7.3h-7.3V4ZM4 12.7h7.3V20H4v-7.3Zm8.7 0H20V20h-7.3v-7.3Z" />
  ),
  amazon: (
    <path d="M13.7 13.6c-.4.5-1.1.9-1.9.9-1.2 0-2-.8-2-1.9 0-1.6 1.3-2.3 3.9-2.5v-.5c0-.9-.5-1.4-1.5-1.4-.8 0-1.5.3-2.1.7l-.9-1.7c.9-.6 2.1-1 3.4-1 2.3 0 3.6 1.2 3.6 3.5v4.9h-2.3l-.2-1Zm0-1.9c-1.2.1-1.7.4-1.7 1 0 .5.4.8.9.8.5 0 .8-.3.8-.9v-.9ZM4.4 16.9c2.5 1.8 5.8 2.6 9.1 2.2 2.4-.3 4.6-1.2 6.2-2.4.4-.3.8.2.4.6-1.8 1.8-4.5 3.1-7.6 3.3-3.4.2-6.8-.9-8.8-2.9-.4-.4.2-1.1.7-.8Zm14.2-1.3c.6-.3 1.7-.5 2.2-.2.4.3.2 1.6-.4 2.5-.2.3-.5.2-.4-.2.2-.7.4-1.4.2-1.6-.2-.2-.9-.1-1.5 0-.4.1-.5-.3-.1-.5Z" />
  ),
  cohere: (
    <path d="M9.6 6.2c3.2 0 5.4 1.6 5.4 3.8 0 1.8-1.4 3.1-3.9 3.6l-2.3.5c-2.5.5-4.3-1-4.3-3.3 0-2.6 2.1-4.6 5.1-4.6Zm6.6 4.9c1.9 0 3.3 1.4 3.3 3.2 0 2-1.5 3.5-3.6 3.5h-4.7c-1.7 0-2.8-1-2.8-2.4 0-1.2.9-2.2 2.4-2.5l3.5-.7c.6-.1 1.3-1.1 1.9-1.1Z" />
  ),
  perplexity: (
    <path d="M11 3.5h2V8l4-3.2 1.3 1.6-3.7 3h4.9v2h-4.9l3.7 3-1.3 1.6-4-3.2v7.7h-2v-7.7L7 16l-1.3-1.6 3.7-3H4.5v-2h4.9l-3.7-3L7 4.8 11 8V3.5Z" />
  ),
  agnes: (
    <path d="M12 3.5 18.8 19.5h-2.8l-1.5-3.8H9.5L8 19.5H5.2L12 3.5Zm0 4.8-1.6 4.8h3.2L12 8.3ZM18.4 4.2l.7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7.7-1.7Z" />
  ),
  bankofai: (
    <path d="M12 3.6 20 7.6V9.6H4V7.6l8-4ZM5.6 11h2.4v6.2H5.6V11Zm5.2 0h2.4v6.2h-2.4V11Zm5.2 0h2.4v6.2H16V11ZM4 18.4h16V20H4v-1.6Z" />
  ),
  ibm: (
    <path d="M4 6h16v1.8H4V6Zm0 3.4h16v1.8H4V9.4Zm2.2 3.4h11.6v1.8H6.2v-1.8ZM4 16.2h16V18H4v-1.8Z" />
  ),
  liquid: (
    <path d="M12 3.5c3.5 4.2 6.2 7.5 6.2 10.7a6.2 6.2 0 1 1-12.4 0c0-3.2 2.7-6.5 6.2-10.7Zm0 14.3a3.6 3.6 0 0 0 3.6-3.6c0-1.3-.9-3-3.6-6.4-2.7 3.4-3.6 5.1-3.6 6.4a3.6 3.6 0 0 0 3.6 3.6Z" />
  ),
  meituan: (
    <path d="M6.2 5.2 9.4 8h5.2l3.2-2.8.8 4.4c.5.9.8 2 .8 3.2 0 3.8-3.3 6.8-7.4 6.8s-7.4-3-7.4-6.8c0-1.2.3-2.3.8-3.2l.8-4.4ZM9.3 12a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Zm5.4 0a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z" />
  ),
  siliconflow: (
    <path d="M4 8.5c2.2-2.2 5.4-2.2 7.6 0l.8.8c1.1 1.1 2.9 1.1 4 0L20 5.7v3.4l-2 2c-2.2 2.2-5.4 2.2-7.6 0l-.8-.8c-1.1-1.1-2.9-1.1-4 0L4 11.9V8.5Zm0 6.4 1.6-1.6c2.2-2.2 5.4-2.2 7.6 0l.8.8c1.1 1.1 2.9 1.1 4 0l2-2v3.4l-.4.4c-2.2 2.2-5.4 2.2-7.6 0l-.8-.8c-1.1-1.1-2.9-1.1-4 0L4 18.3v-3.4Z" />
  ),
  ollama: (
    <path d="M8.4 4.2c1 0 1.8.8 1.8 1.8v2.2h3.6V6c0-1 .8-1.8 1.8-1.8s1.8.8 1.8 1.8v3.6c1.1 1 1.8 2.5 1.8 4.2 0 3.3-3.2 6-7.2 6s-7.2-2.7-7.2-6c0-1.7.7-3.2 1.8-4.2V6c0-1 .8-1.8 1.8-1.8Zm1.1 8.4a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Zm5 0a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2Z" />
  ),
  kilo: (
    <path d="M13.6 3.5 6.4 13h5l-1 7.5 7.2-9.5h-5l1-7.5Z" />
  ),
  pollinations: (
    <path d="M12 4.2a2.6 2.6 0 0 1 2.2 4 2.6 2.6 0 0 1 3.6 2.4 2.6 2.6 0 0 1-1.8 4.1 2.6 2.6 0 0 1-4 2.7 2.6 2.6 0 0 1-4-2.7 2.6 2.6 0 0 1-1.8-4.1 2.6 2.6 0 0 1 3.6-2.4 2.6 2.6 0 0 1 2.2-4Zm0 5.4a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Z" />
  ),
  allenai: (
    <path d="M12 4 4.8 19.2h3l1.5-3.4h5.4l1.5 3.4h3L12 4Zm0 5.4 1.8 4.2h-3.6L12 9.4Z" />
  ),
  together: (
    <path d="M12 4.5a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8ZM6.4 13a2.4 2.4 0 1 1 4.8 0 2.4 2.4 0 0 1-4.8 0Zm6.4 0a2.4 2.4 0 1 1 4.8 0 2.4 2.4 0 0 1-4.8 0ZM12 15.8a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8Z" />
  ),
  fireworks: (
    <path d="M12 3l1.7 4.9L18.6 6l-3.4 3.8 4 2.9-4.9.5.9 4.9-3.2-3.8-3.2 3.8.9-4.9-4.9-.5 4-2.9L5.4 6l4.9 1.9L12 3Z" />
  ),
  groq: (
    <path d="M4 7h13.5A2.5 2.5 0 0 1 20 9.5V13a4 4 0 0 1-4 4H9.5v-2.6H16a1.4 1.4 0 0 0 1.4-1.4v-.4H12v-2.4h5.4V9.6H4V7Zm5.5 2.6v2.4H4V9.6h5.5Z" />
  ),
  mistral: (
    <path d="M4 6h3v3H4V6Zm4.3 0h3v3h-3V6ZM12.7 6h3v3h-3V6ZM17 6h3v3h-3V6ZM4 9.7h3v3.6H4V9.7Zm12.9 0h3v3.6h-3V9.7ZM4 13.3h3v3.6H4v-3.6Zm4.3 0h3v3.6h-3v-3.6Zm4.4 0h3v3.6h-3v-3.6Zm4.3 0h3v3.6h-3v-3.6ZM8.3 17h3v1.6h-3V17Zm4.4 0h3v1.6h-3V17Z" transform="scale(.9) translate(1.2 1.2)" />
  ),
  nvidia: (
    <path d="M12 6.6c4.3 0 7.6 2.3 9 5.4-1.4 3.1-4.7 5.4-9 5.4-4.3 0-7.6-2.3-9-5.4 1.4-3.1 4.7-5.4 9-5.4Zm0 2.2c-2.6 0-4.9 1.2-6.2 3.2 1.3 2 3.6 3.2 6.2 3.2s4.9-1.2 6.2-3.2c-1.3-2-3.6-3.2-6.2-3.2Zm0 1.2a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z" />
  ),
  azure: (
    <path d="M10.2 4 5 18.6h4.3l1-2.8 4 2.8h4.9L13.4 4h-3.2Zm.8 4.5 2.5 7.6-3.4-2.4.9-5.2Z" />
  ),
  bedrock: (
    <path d="M5 5h6v6H5V5Zm8 0h6v6h-6V5ZM5 13h6v6H5v-6Zm8 3h6v3h-6v-3Z" />
  ),
  cloudflare: (
    <path d="M16.9 15.4c.2-2-1.2-3.7-3.4-4.1-.3-1.8-1.9-3.2-4-3.2-2.4 0-4.3 1.8-4.5 4.1-1.6.3-2.7 1.6-2.7 3.2 0 1.8 1.5 3.2 3.4 3.2h10.4c1.6 0 2.9-1.2 2.9-2.8 0-1.4-1-2.6-2.4-2.9l.3 2.5Z" transform="scale(.94) translate(.6 1)" />
  ),
  vercel: (<path d="M12 4.5 20.5 19h-17L12 4.5Z" />),
  baseten: (
    <path d="M5 5h3.4v4.6H5V5Zm0 6.2h3.4V19H5v-7.8ZM10.3 5h3.4v8.4h-3.4V5Zm0 10h3.4V19h-3.4v-4ZM15.6 5H19v11h-3.4V5Zm0 12.6H19V19h-3.4v-1.4Z" />
  ),
  cerebras: (
    <path d="M12 4a8 8 0 0 1 6.9 4l-2.2 1.3A5.6 5.6 0 0 0 12 6.4 5.6 5.6 0 0 0 6.4 12 5.6 5.6 0 0 0 12 17.6a5.6 5.6 0 0 0 4.7-2.9l2.2 1.3A8 8 0 1 1 12 4Z" />
  ),
  huggingface: (
    <path d="M12 3.6a8.4 8.4 0 1 0 0 16.8 8.4 8.4 0 0 0 0-16.8ZM9.3 8.6a1 1 0 0 1 1 1v1.2a1 1 0 1 1-2 0V9.6a1 1 0 0 1 1-1Zm5.4 0a1 1 0 0 1 1 1v1.2a1 1 0 1 1-2 0V9.6a1 1 0 0 1 1-1ZM8 13.4c1 1.4 2.4 2.1 4 2.1s3-.7 4-2.1c.3.9-.1 1.7-1 2.4a5 5 0 0 1-3 .9 5 5 0 0 1-3-.9c-.9-.7-1.3-1.5-1-2.4Z" />
  ),
  copilot: (
    <path d="M9 4h6c.6 2.4.9 5 .9 8S15.6 17.6 15 20H9c-.6-2.4-.9-5-.9-8S8.4 6.4 9 4Zm-3.2 2c-.4 1.9-.6 4-.6 6s.2 4.1.6 6H4.4C3.5 16.2 3 14.2 3 12s.5-4.2 1.4-6h1.4Zm12.4 0h1.4c.9 1.8 1.4 3.8 1.4 6s-.5 4.2-1.4 6h-1.4c.4-1.9.6-4 .6-6s-.2-4.1-.6-6Z" />
  ),
  opencode: (
    <path d="M5 5h6.4v2.6H7.6v8.8h3.8V19H5V5Zm7.6 0H19v14h-6.4v-2.6h3.8V7.6h-3.8V5Z" />
  ),
  antling: (
    <path d="M12 3.4c.9 0 1.6.7 1.6 1.6 0 .6-.3 1.1-.8 1.4l.8 1.6h4.6l2 8.8c.2 1-.4 1.8-1.4 1.8H5.2c-1 0-1.6-.8-1.4-1.8l2-8.8h4.6l.8-1.6c-.5-.3-.8-.8-.8-1.4 0-.9.7-1.6 1.6-1.6ZM6.2 10.2l-1.4 6.2h14.4l-1.4-6.2H6.2Zm2.3 2.2a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Zm7 0a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z" />
  ),
  sensenova: (
    <path d="M12 4a8 8 0 0 1 8 8h-2.6A5.4 5.4 0 0 0 12 6.6 5.4 5.4 0 0 0 6.6 12H4a8 8 0 0 1 8-8Zm0 5.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6ZM4 12h2.6A5.4 5.4 0 0 0 12 17.4 5.4 5.4 0 0 0 17.4 12H20a8 8 0 0 1-16 0Z" />
  ),
  scnet: (
    <path d="M4 6h7v2.4H6.4v2.2H11V13H6.4v2.6H11V18H4V6Zm9 0h7v2.4h-4.6v2.2H20V13h-4.6v5H13V6Z" transform="scale(.98)" />
  ),
  stepfun: (
    <path d="M5 5h9.4a4.6 4.6 0 0 1 0 9.2H8.4V19H5V5Zm3.4 2.6v4h5.8a2 2 0 0 0 0-4H8.4Z" />
  ),
  tencent: (
    <path d="M12 4c4.4 0 8 2.9 8 6.5 0 3.1-2.6 5.7-6.1 6.4l-.3 2.7c0 .5-.6.8-1 .5l-3.4-2.6C6 16.4 4 13.9 4 10.5 4 6.9 7.6 4 12 4Z" />
  ),
  responses: (
    <path d="M12 4a8 8 0 1 1-7.4 5H2.8L6 5l3.2 4H6.9A5.6 5.6 0 1 0 12 6.4c-1.7 0-3.2.7-4.2 1.9L6 6.5A8 8 0 0 1 12 4Z" />
  ),
  completions: (
    <path d="M4 5h16v11H9.8L6 19.4V16H4V5Zm2.4 2.4v6.2h11.2V7.4H6.4Z" />
  ),
  anthropiccompat: (
    <path d="M6.4 4h11.2c1.3 0 2.4 1.1 2.4 2.4v7.2c0 1.3-1.1 2.4-2.4 2.4H10l-4.2 3.6V16H6.4A2.4 2.4 0 0 1 4 13.6V6.4C4 5.1 5.1 4 6.4 4Z" transform="scale(.92) translate(1 1)" />
  ),
  radius: (
    <path d="M12 3.6a8.4 8.4 0 1 0 0 16.8 8.4 8.4 0 0 0 0-16.8Zm0 2.4a6 6 0 1 1 0 12 6 6 0 0 1 0-12Zm0 3.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Z" />
  ),
  free: (
    <path d="M12 4.2c1.2 0 2.2.8 2.5 1.9.6-.5 1.4-.8 2.2-.6 1.3.3 2.1 1.5 1.9 2.7-.2 1.1-1.1 1.9-2.2 2h1.4c1 0 1.8.8 1.8 1.8 0 .8-.5 1.4-1.2 1.7l-.9 4.1c-.2.8-.9 1.4-1.7 1.4H8.2c-.8 0-1.5-.6-1.7-1.4l-.9-4.1A1.8 1.8 0 0 1 4.4 12c0-1 .8-1.8 1.8-1.8h1.4c-1.1-.1-2-.9-2.2-2-.2-1.2.6-2.4 1.9-2.7.8-.2 1.6.1 2.2.6.3-1.1 1.3-1.9 2.5-1.9Zm-.6 6h-3l1 8h2v-8Zm4.2 0h-3v8h2l1-8Z" />
  ),
  generic: (
    <path d="M10.6 4h2.8l.4 2.3c.6.2 1.2.5 1.7.9l2.2-.8 1.4 2.4-1.7 1.6a7 7 0 0 1 0 2l1.7 1.6-1.4 2.4-2.2-.8c-.5.4-1.1.7-1.7.9l-.4 2.3h-2.8l-.4-2.3a6.6 6.6 0 0 1-1.7-.9l-2.2.8-1.4-2.4 1.7-1.6a7 7 0 0 1 0-2L3.2 8.8l1.4-2.4 2.2.8c.5-.4 1.1-.7 1.7-.9L10.6 4ZM12 9.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Z" />
  ),
}

/** Mid-tone brand accents chosen to read on both light and dark themes. */
const BRAND_COLORS: Record<string, string> = {
  openai: '#10a37f',
  anthropic: '#d97757',
  google: '#4285f4',
  deepseek: '#4d6bfe',
  openrouter: '#7c7ff2',
  free: '#2e9e5b',
  moonshot: '#5b7fd9',
  kimi: '#4d9fff',
  minimax: '#e0483e',
  zai: '#7c5cff',
  qwen: '#7b5cf0',
  xai: '#9ca3af',
  xiaomi: '#ff6900',
  meta: '#0668e1',
  bytedance: '#3370ff',
  baidu: '#2932e1',
  microsoft: '#00a4ef',
  amazon: '#ff9900',
  cohere: '#4f7d6e',
  perplexity: '#20808d',
  agnes: '#7c3aed',
  bankofai: '#2563eb',
  ibm: '#0f62fe',
  liquid: '#06b6d4',
  meituan: '#d97706',
  siliconflow: '#6366f1',
  ollama: '#64748b',
  kilo: '#f59e0b',
  pollinations: '#10b981',
  allenai: '#e11d48',
  mistral: '#ff7000',
  nvidia: '#76b900',
  together: '#4f7cf7',
  fireworks: '#a855f7',
  groq: '#f55036',
  azure: '#0078d4',
  bedrock: '#ff9900',
  cloudflare: '#f6821f',
  vercel: '#6b7280',
  baseten: '#4f46e5',
  cerebras: '#f05a28',
  huggingface: '#e3b341',
  copilot: '#57606a',
  opencode: '#0ea5a5',
  antling: '#ff6a00',
  sensenova: '#3b82f6',
  scnet: '#dc2626',
  stepfun: '#2563eb',
  tencent: '#0052d9',
}

const MONOGRAM_PALETTE = [
  '#3b82f6', '#8b5cf6', '#0ea5e9', '#10b981', '#d97757',
  '#f59e0b', '#ec4899', '#14b8a6', '#6366f1', '#06b6d4',
] as const

function hashLabel(value: string): number {
  let hash = 2166136261
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function monogramText(label: string): string {
  const cleaned = label.trim()
  if (cleaned === '') return '?'
  const parts = cleaned.split(/[\s\-_./·]+/u).filter(Boolean)
  if (parts.length >= 2) {
    const first = [...parts[0]!][0] ?? ''
    const second = [...parts[1]!][0] ?? ''
    if (/[a-z0-9]/iu.test(first) && /[a-z0-9]/iu.test(second)) return (first + second).toLocaleUpperCase()
    return first.toLocaleUpperCase()
  }
  const chars = [...cleaned]
  if (chars.length >= 2 && /[a-z0-9]/iu.test(chars[0]!) && /[a-z0-9]/iu.test(chars[1]!)) {
    return (chars[0]! + chars[1]!).toLocaleUpperCase()
  }
  return (chars[0] ?? '?').toLocaleUpperCase()
}

/** Brand accent for one icon id (or deterministic hue for a custom label). */
export function providerBrandColor(id: string, label?: string): string | undefined {
  if (BRAND_COLORS[id] !== undefined) return BRAND_COLORS[id]
  const trimmed = label?.trim() ?? ''
  if (id === 'generic' && trimmed !== '') {
    return MONOGRAM_PALETTE[hashLabel(trimmed.toLocaleLowerCase()) % MONOGRAM_PALETTE.length]
  }
  return undefined
}

interface ProviderIconProps {
  id: string
  /** Optional display name or route id used for a crisp monogram badge when no brand logo matches. */
  label?: string
  size?: number
  /** Render with the brand accent instead of currentColor. */
  colored?: boolean
}

export function ProviderIcon({ id, label, size = 20, colored = false }: ProviderIconProps): JSX.Element {
  const knownGlyph = id !== 'generic' ? GLYPHS[id] : undefined
  const trimmedLabel = label?.trim() ?? ''
  if (knownGlyph === undefined && trimmedLabel !== '') {
    const accent = colored === true ? providerBrandColor('generic', trimmedLabel) : undefined
    const initials = monogramText(trimmedLabel)
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        style={accent === undefined ? undefined : { color: accent }}
        aria-hidden="true"
        focusable="false"
        className="dmp-provider-icon is-monogram"
      >
        <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeOpacity="0.42" strokeWidth="1.25" />
        <text
          x="12"
          y="12.6"
          textAnchor="middle"
          dominantBaseline="central"
          fill="currentColor"
          fontSize={initials.length > 1 ? '9.6' : '11.4'}
          fontWeight="700"
          fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          letterSpacing="-0.3"
        >{initials}</text>
      </svg>
    )
  }
  const glyph = knownGlyph ?? GLYPHS.generic
  const color = colored === true ? BRAND_COLORS[id] : undefined
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color ?? 'currentColor'}
      style={color === undefined ? undefined : { color }}
      aria-hidden="true"
      focusable="false"
      className="dmp-provider-icon"
    >
      {glyph}
    </svg>
  )
}
