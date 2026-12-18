import { Readable } from 'node:stream'
import { describe, expect, it, vi } from 'vitest'
import { createModelConfigApiHandler, parseOpenRouterFreeModels } from '../src/model-config-api.js'

async function invoke(handler, body, options = {}) {
  const req = Readable.from([JSON.stringify(body)])
  Object.assign(req, {
    method: 'POST',
    url: options.url ?? '/model-palette/api/config/credentials/reveal',
    headers: {
      'content-type': 'application/json',
      'sec-fetch-site': 'same-origin',
      host: options.host ?? '127.0.0.1:3080',
      origin: options.origin ?? 'http://127.0.0.1:3080',
      ...(options.headers ?? {}),
    },
    socket: { remoteAddress: options.remoteAddress ?? '127.0.0.1' },
  })
  let status = 0
  let text = ''
  const res = {
    writeHead(nextStatus) { status = nextStatus },
    end(chunk = '') { text += String(chunk) },
  }
  await handler(req, res)
  return { status, body: JSON.parse(text) }
}

describe('model configuration credential API', () => {
  it('parses only DSH-compatible OpenRouter :free text models with live capacities', () => {
    expect(parseOpenRouterFreeModels({ data: [
      {
        id: 'vendor/vision:free', name: 'Vision (free)', context_length: 262144,
        architecture: { input_modalities: ['text', 'image', 'audio'], output_modalities: ['text'] },
        top_provider: { max_completion_tokens: 32768 },
      },
      {
        id: 'vendor/audio:free', name: 'Audio', context_length: 1000,
        architecture: { input_modalities: ['audio'], output_modalities: ['audio'] },
        top_provider: { max_completion_tokens: 100 },
      },
      {
        id: 'vendor/paid', name: 'Paid', context_length: 1000,
        architecture: { input_modalities: ['text'], output_modalities: ['text'] },
      },
    ] })).toEqual([{
      id: 'vendor/vision:free', name: 'Vision (free)', contextWindow: 262144, maxTokens: 32768,
      input: ['text', 'image'], free: true,
    }])
  })

  it('flags free models whose catalog declares reasoning support', () => {
    const rows = parseOpenRouterFreeModels({ data: [
      {
        id: 'vendor/thinker:free', name: 'Thinker (free)', context_length: 131072,
        architecture: { input_modalities: ['text'], output_modalities: ['text'] },
        supported_parameters: ['tools', 'reasoning'],
      },
      {
        id: 'vendor/plain:free', name: 'Plain (free)', context_length: 131072,
        architecture: { input_modalities: ['text'], output_modalities: ['text'] },
        supported_parameters: ['tools'],
      },
    ] })
    expect(rows[0]).toMatchObject({ id: 'vendor/thinker:free', reasoning: true })
    expect(rows[1].reasoning).toBeUndefined()
  })

  it('returns the live OpenRouter free catalog without requiring a credential', async () => {
    const originalFetch = globalThis.fetch
    globalThis.fetch = vi.fn(async (url, init) => {
      expect(url).toBe('https://openrouter.ai/api/v1/models')
      expect(init.headers.accept).toBe('application/json')
      return new Response(JSON.stringify({ data: [{
        id: 'vendor/model:free', name: 'Model (free)', context_length: 131072,
        architecture: { input_modalities: ['text'], output_modalities: ['text'] },
        top_provider: { max_completion_tokens: 16384 },
      }] }), { status: 200, headers: { 'content-type': 'application/json' } })
    })
    try {
      const response = await invoke(createModelConfigApiHandler({ credentials: { resolve: vi.fn() } }), {}, {
        url: '/model-palette/api/config/models/openrouter/free',
      })
      expect(response.status).toBe(200)
      expect(response.body.value).toMatchObject({ models: [{
        id: 'vendor/model:free', contextWindow: 131072, maxTokens: 16384, input: ['text'], free: true,
      }] })
      expect(response.body.value.checkedAt).toEqual(expect.any(String))
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('reveals a configured key only on direct loopback access', async () => {
    const resolve = vi.fn(async () => ({ value: 'secret-value', source: 'file' }))
    const response = await invoke(createModelConfigApiHandler({ credentials: { resolve } }), { ref: 'BANKOFAI_API_KEY' })
    expect(response).toEqual({ status: 200, body: { ok: true, value: { value: 'secret-value' } } })
    expect(resolve).toHaveBeenCalledWith('BANKOFAI_API_KEY')
  })

  it('rejects LAN access even when the browser request is same-origin', async () => {
    const resolve = vi.fn()
    const response = await invoke(createModelConfigApiHandler({ credentials: { resolve } }), { ref: 'BANKOFAI_API_KEY' }, {
      host: '192.168.1.20:3080',
      origin: 'http://192.168.1.20:3080',
      remoteAddress: '192.168.1.30',
    })
    expect(response.status).toBe(403)
    expect(resolve).not.toHaveBeenCalled()
  })

  it('rejects reverse-proxy traffic that arrives from loopback', async () => {
    const resolve = vi.fn()
    const response = await invoke(createModelConfigApiHandler({ credentials: { resolve } }), { ref: 'BANKOFAI_API_KEY' }, {
      headers: { 'x-forwarded-for': '203.0.113.5' },
    })
    expect(response.status).toBe(403)
    expect(resolve).not.toHaveBeenCalled()
  })

  it('tests both OpenAI protocols with the stored key without returning it', async () => {
    const originalFetch = globalThis.fetch
    const calls = []
    globalThis.fetch = vi.fn(async (url, init) => {
      calls.push({ url, init })
      const body = JSON.parse(init.body)
      if (url.endsWith('/chat/completions')) {
        return body.max_tokens > 2
          ? new Response(JSON.stringify({ id: 'ok' }), { status: 200, headers: { 'content-type': 'application/json' } })
          : new Response(JSON.stringify({ error: { message: 'max_tokens must be greater than 2' } }), { status: 400, headers: { 'content-type': 'application/json' } })
      }
      return new Response(JSON.stringify(JSON.stringify({
        error: { message: 'model glm-5.3-flash is not supported on /v1/responses; use /v1/chat/completions instead' },
        request_id: `req_${'x'.repeat(400)}`,
      })), { status: 400, headers: { 'content-type': 'application/json' } })
    })
    try {
      const response = await invoke(createModelConfigApiHandler({ credentials: {
        resolve: vi.fn(async () => ({ value: 'stored-secret', source: 'file' })),
      } }), { baseURL: 'https://gateway.example/v1', credentialRef: 'GATEWAY_API_KEY', model: 'reasoner' }, {
        url: '/model-palette/api/config/protocols/probe',
      })
      expect(response).toEqual({ status: 200, body: { ok: true, value: { results: [
        { protocol: 'openai-completions', available: true, latencyMs: expect.any(Number) },
        {
          protocol: 'openai-responses',
          available: false,
          httpStatus: 400,
          failure: 'rejected',
          error: 'HTTP 400: model glm-5.3-flash is not supported on /v1/responses; use /v1/chat/completions instead',
          latencyMs: expect.any(Number),
        },
      ] } } })
      expect(calls).toHaveLength(2)
      expect(calls[0].init.headers.authorization).toBe('Bearer stored-secret')
      expect(JSON.stringify(response.body)).not.toContain('stored-secret')
      expect(JSON.parse(calls[0].init.body)).toMatchObject({ model: 'reasoner', max_tokens: 16 })
      expect(JSON.parse(calls[1].init.body)).toMatchObject({ model: 'reasoner', max_output_tokens: 16 })
      expect(JSON.parse(calls[0].init.body).stream).toBe(true)
      expect(JSON.parse(calls[1].init.body).stream).toBe(true)
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('marks missing authentication as a credential failure instead of protocol incompatibility', async () => {
    const originalFetch = globalThis.fetch
    globalThis.fetch = vi.fn(async () => new Response(JSON.stringify({ error: { message: 'Missing Authentication header' } }), {
      status: 401,
      headers: { 'content-type': 'application/json' },
    }))
    try {
      const response = await invoke(createModelConfigApiHandler({ credentials: {
        resolve: vi.fn(async () => ({ value: 'wrong-provider-secret', source: 'file' })),
      } }), { baseURL: 'https://openrouter.ai/api/v1', credentialRef: 'OPENROUTER_API_KEY', model: 'openrouter/free' }, {
        url: '/model-palette/api/config/protocols/probe',
      })

      expect(response.status).toBe(200)
      expect(response.body.value.results).toEqual([
        expect.objectContaining({ protocol: 'openai-completions', available: false, httpStatus: 401, failure: 'authentication' }),
        expect.objectContaining({ protocol: 'openai-responses', available: false, httpStatus: 401, failure: 'authentication' }),
      ])
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('classifies every configured model by live Responses and Completions support', async () => {
    const originalFetch = globalThis.fetch
    const calls = []
    globalThis.fetch = vi.fn(async (url, init) => {
      calls.push({ url, init })
      const { model } = JSON.parse(init.body)
      const responses = url.endsWith('/responses')
      const available = model === 'both'
        || model === 'responses-only' && responses
        || model === 'completions-only' && !responses
      return new Response(JSON.stringify(available ? { id: 'ok' } : { error: { message: `${model} rejected ${responses ? 'responses' : 'completions'}` } }), {
        status: available ? 200 : 400,
        headers: { 'content-type': 'application/json' },
      })
    })
    try {
      const response = await invoke(createModelConfigApiHandler({ credentials: {
        resolve: vi.fn(async () => ({ value: 'stored-secret', source: 'file' })),
      } }), {
        baseURL: 'https://gateway.example/v1',
        credentialRef: 'GATEWAY_API_KEY',
        models: ['responses-only', 'both', 'completions-only', 'neither'],
      }, { url: '/model-palette/api/config/protocols/probe' })

      expect(response.status).toBe(200)
      expect(response.body.value.results).toEqual([
        expect.objectContaining({ model: 'responses-only', classification: 'responses-preferred', responses: expect.objectContaining({ protocol: 'openai-responses', available: true }) }),
        expect.objectContaining({ model: 'both', classification: 'both', responses: expect.objectContaining({ protocol: 'openai-responses', available: true }), completions: expect.objectContaining({ protocol: 'openai-completions', available: true }) }),
        expect.objectContaining({ model: 'completions-only', classification: 'completions-only', completions: expect.objectContaining({ protocol: 'openai-completions', available: true }) }),
        expect.objectContaining({ model: 'neither', classification: 'unsupported' }),
      ])
      expect(calls).toHaveLength(8)
      expect(JSON.stringify(response.body)).not.toContain('stored-secret')
      expect(calls.every(call => JSON.parse(call.init.body).stream === true)).toBe(true)
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('resolves running provider capacities and input modalities for catalog materialization', async () => {
    const resolveModelInfo = vi.fn(async (provider, model) => ({
      provider,
      id: model,
      name: 'Vision Reasoner',
      inputModalities: ['text', 'image', 'audio'],
      context: { contextWindow: 200_000 },
      defaultMaxTokens: 32_000,
    }))
    const response = await invoke(createModelConfigApiHandler({ credentials: { resolve: vi.fn() }, llm: { resolveModelInfo } }), {
      provider: 'openai', models: ['gpt-vision'],
    }, { url: '/model-palette/api/config/models/resolve' })
    expect(response).toEqual({ status: 200, body: { ok: true, value: { models: [{
      id: 'gpt-vision', name: 'Vision Reasoner', contextWindow: 200_000, maxTokens: 32_000, input: ['text', 'image'],
    }] } } })
    expect(resolveModelInfo).toHaveBeenCalledWith('openai', 'gpt-vision')
  })

  it('rejects oversized or duplicate model protocol scans before reading a credential', async () => {
    const resolve = vi.fn()
    const handler = createModelConfigApiHandler({ credentials: { resolve } })
    const oversized = await invoke(handler, {
      baseURL: 'https://gateway.example/v1', credentialRef: 'KEY', models: Array.from({ length: 101 }, (_value, index) => `m-${index}`),
    }, { url: '/model-palette/api/config/protocols/probe' })
    const duplicate = await invoke(handler, {
      baseURL: 'https://gateway.example/v1', credentialRef: 'KEY', models: ['same', 'same'],
    }, { url: '/model-palette/api/config/protocols/probe' })
    expect(oversized).toMatchObject({ status: 400, body: { ok: false } })
    expect(duplicate).toMatchObject({ status: 400, body: { ok: false } })
    expect(resolve).not.toHaveBeenCalled()
  })

  it('rejects protocol probing from a cross-site browser request', async () => {
    const resolve = vi.fn()
    const response = await invoke(createModelConfigApiHandler({ credentials: { resolve } }), { baseURL: 'https://gateway.example/v1', credentialRef: 'KEY', model: 'm' }, {
      url: '/model-palette/api/config/protocols/probe',
      headers: { 'sec-fetch-site': 'cross-site' },
    })
    expect(response.status).toBe(403)
    expect(resolve).not.toHaveBeenCalled()
  })

  it('validates through the selected model instead of trusting a public model catalog', async () => {
    const originalFetch = globalThis.fetch
    const fetchMock = vi.fn(async (url, init) => {
      expect(url).toBe('https://gateway.example/v1/responses')
      expect(init.method).toBe('POST')
      expect(init.headers.authorization).toBe('Bearer stored-secret')
      return new Response(JSON.stringify({ error: { message: 'API key is invalid' } }), { status: 401, headers: { 'content-type': 'application/json' } })
    })
    globalThis.fetch = fetchMock
    try {
      const response = await invoke(createModelConfigApiHandler({ credentials: {
        resolve: vi.fn(async () => ({ value: 'stored-secret', source: 'file' })),
      } }), { baseURL: 'https://gateway.example/v1', credentialRef: 'GATEWAY_API_KEY', protocol: 'openai-responses', model: 'reasoner' }, {
        url: '/model-palette/api/config/credentials/validate',
      })
      expect(response).toEqual({ status: 200, body: { ok: true, value: {
        protocol: 'openai-responses', model: 'reasoner', status: 'invalid', checkedBy: 'request', httpStatus: 401,
        latencyMs: expect.any(Number),
        message: 'HTTP 401: API key is invalid', credentialTarget: 'runtime', runtimeConfigured: true, credentialSource: 'file',
      } } })
      expect(fetchMock).toHaveBeenCalledTimes(1)
      expect(JSON.stringify(response.body)).not.toContain('stored-secret')
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('classifies a rejected runtime key through the selected model', async () => {
    const originalFetch = globalThis.fetch
    const calls = []
    globalThis.fetch = vi.fn(async (url, init) => {
      calls.push({ url, init })
      return new Response(JSON.stringify({ error: { message: 'Incorrect API key' } }), { status: 401, headers: { 'content-type': 'application/json' } })
    })
    try {
      const response = await invoke(createModelConfigApiHandler({ credentials: {
        resolve: vi.fn(async () => ({ value: 'bad-secret' })),
      } }), { baseURL: 'https://gateway.example/v1', credentialRef: 'GATEWAY_API_KEY', protocol: 'openai-completions', model: 'reasoner' }, {
        url: '/model-palette/api/config/credentials/validate',
      })
      expect(response.body.value).toMatchObject({
        protocol: 'openai-completions', model: 'reasoner', status: 'invalid', checkedBy: 'request', httpStatus: 401,
        message: 'HTTP 401: Incorrect API key',
      })
      expect(calls).toHaveLength(1)
      expect(calls[0].url).toBe('https://gateway.example/v1/chat/completions')
      expect(calls[0].init.headers.authorization).toBe('Bearer bad-secret')
      expect(JSON.parse(calls[0].init.body).max_tokens).toBe(16)
      expect(JSON.parse(calls[0].init.body).stream).toBe(true)
      expect(JSON.stringify(response.body)).not.toContain('bad-secret')
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('identifies a Cloudflare block without calling it an invalid key', async () => {
    const originalFetch = globalThis.fetch
    globalThis.fetch = vi.fn(async () => new Response(
      '<!DOCTYPE html><html><head><title>Attention Required! | Cloudflare</title><link href="/cdn-cgi/styles/cf.errors.css"></head></html>',
      { status: 403, headers: { 'content-type': 'text/html' } },
    ))
    try {
      const response = await invoke(createModelConfigApiHandler({ credentials: {
        resolve: vi.fn(async () => ({ value: 'stored-secret', source: 'file' })),
      } }), { baseURL: 'https://gateway.example/v1', credentialRef: 'GATEWAY_API_KEY', protocol: 'openai-completions', model: 'reasoner' }, {
        url: '/model-palette/api/config/credentials/validate',
      })
      expect(response.body.value).toMatchObject({
        status: 'blocked', httpStatus: 403,
        message: 'HTTP 403: Cloudflare blocked the provider request before it reached the API; this does not prove the API key is invalid',
      })
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('reports when a valid draft key differs from the failing runtime credential', async () => {
    const originalFetch = globalThis.fetch
    const calls = []
    globalThis.fetch = vi.fn(async (url, init) => {
      calls.push({ url, init })
      return init.headers.authorization === 'Bearer draft-secret'
        ? new Response(JSON.stringify({ id: 'ok' }), { status: 200, headers: { 'content-type': 'application/json' } })
        : new Response(JSON.stringify({ error: { message: 'API key is invalid' } }), { status: 400, headers: { 'content-type': 'application/json' } })
    })
    try {
      const response = await invoke(createModelConfigApiHandler({ credentials: {
        resolve: vi.fn(async () => ({ value: 'runtime-secret', source: 'file' })),
      } }), {
        baseURL: 'https://gateway.example/v1', credentialRef: 'GATEWAY_API_KEY', protocol: 'openai-completions', model: 'reasoner', apiKey: 'draft-secret',
      }, { url: '/model-palette/api/config/credentials/validate' })
      expect(response.body.value).toEqual({
        protocol: 'openai-completions', model: 'reasoner', status: 'invalid', checkedBy: 'request', httpStatus: 400,
        latencyMs: expect.any(Number),
        message: 'HTTP 400: API key is invalid', credentialTarget: 'runtime', runtimeConfigured: true,
        credentialSource: 'file', runtimeMatchesDraft: false,
        draft: { status: 'valid', httpStatus: 200, message: 'HTTP 200: minimal model request succeeded' },
      })
      expect(calls).toHaveLength(2)
      expect(JSON.stringify(response.body)).not.toContain('runtime-secret')
      expect(JSON.stringify(response.body)).not.toContain('draft-secret')
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('uses Anthropic authentication for message protocol validation', async () => {
    const originalFetch = globalThis.fetch
    const calls = []
    globalThis.fetch = vi.fn(async (url, init) => {
      calls.push({ url, init })
      return new Response('', { status: 200 })
    })
    try {
      const response = await invoke(createModelConfigApiHandler({ credentials: {
        resolve: vi.fn(async () => ({ value: 'anthropic-secret' })),
      } }), { baseURL: 'https://gateway.example/v1', credentialRef: 'ANTHROPIC_API_KEY', protocol: 'anthropic-messages', model: 'claude-test' }, {
        url: '/model-palette/api/config/credentials/validate',
      })
      expect(response.body.value).toMatchObject({ protocol: 'anthropic-messages', status: 'valid', checkedBy: 'request', httpStatus: 200 })
      expect(calls[0].url).toBe('https://gateway.example/v1/messages')
      expect(calls[0].init.headers['x-api-key']).toBe('anthropic-secret')
      expect(calls[0].init.headers.authorization).toBeUndefined()
      expect(calls[0].init.headers['anthropic-version']).toBe('2023-06-01')
      expect(JSON.parse(calls[0].init.body).max_tokens).toBe(16)
      expect(JSON.parse(calls[0].init.body).stream).toBe(true)
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('checks all configured runtime credentials without returning any key', async () => {
    const originalFetch = globalThis.fetch
    const calls = []
    globalThis.fetch = vi.fn(async (url, init) => {
      calls.push({ url, init })
      return init.headers.authorization === 'Bearer valid-secret'
        ? new Response(JSON.stringify({ id: 'ok' }), { status: 200 })
        : new Response(JSON.stringify({ error: { message: 'Incorrect API key' } }), { status: 401 })
    })
    const resolve = vi.fn(async (ref) => ({
      GOOD_API_KEY: { value: 'valid-secret', source: 'file' },
      BAD_API_KEY: { value: 'bad-secret', source: 'env' },
    })[ref])
    try {
      const response = await invoke(createModelConfigApiHandler({ credentials: { resolve }, llm: { listModels: vi.fn() } }), { providers: [
        { provider: 'good', displayName: 'Good', baseURL: 'https://good.example/v1', credentialRef: 'GOOD_API_KEY', protocol: 'openai-responses', model: 'gpt-test' },
        { provider: 'bad', displayName: 'Bad', baseURL: 'https://bad.example/v1', credentialRef: 'BAD_API_KEY', protocol: 'openai-completions', model: 'bad-model' },
        { provider: 'missing', displayName: 'Missing', baseURL: 'https://missing.example/v1', credentialRef: 'MISSING_API_KEY', protocol: 'anthropic-messages', model: 'claude-test' },
      ] }, { url: '/model-palette/api/config/credentials/validate-batch' })
      expect(response.status).toBe(200)
      expect(response.body.value.results).toEqual([
        expect.objectContaining({ provider: 'good', status: 'valid', credentialSource: 'file', httpStatus: 200 }),
        expect.objectContaining({ provider: 'bad', status: 'invalid', credentialSource: 'env', httpStatus: 401 }),
        expect.objectContaining({ provider: 'missing', status: 'missing', message: 'credential MISSING_API_KEY is not configured' }),
      ])
      expect(calls).toHaveLength(2)
      expect(JSON.stringify(response.body)).not.toContain('valid-secret')
      expect(JSON.stringify(response.body)).not.toContain('bad-secret')
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('uses the live DSH catalog when a configured provider inherits its model list', async () => {
    const originalFetch = globalThis.fetch
    globalThis.fetch = vi.fn(async (_url, init) => {
      expect(JSON.parse(init.body).model).toBe('gpt-runtime')
      return new Response('{}', { status: 200 })
    })
    try {
      const response = await invoke(createModelConfigApiHandler({
        credentials: { resolve: vi.fn(async () => ({ value: 'stored-secret' })) },
        llm: { listModels: vi.fn(async () => [{ id: 'gpt-runtime', name: 'GPT Runtime', provider: 'openai' }]) },
      }), { providers: [
        { provider: 'openai', displayName: 'OpenAI', baseURL: 'https://api.example/v1', credentialRef: 'OPENAI_API_KEY', protocol: 'openai-responses', model: '' },
      ] }, { url: '/model-palette/api/config/credentials/validate-batch' })
      expect(response.body.value.results[0]).toMatchObject({ status: 'valid', model: 'gpt-runtime' })
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('probes all three wire protocols including Anthropic Messages with auto /v1/messages path', async () => {
    const originalFetch = globalThis.fetch
    const calls = []
    globalThis.fetch = vi.fn(async (url, init) => {
      calls.push({ url, init })
      if (url.endsWith('/v1/messages')) {
        return new Response(JSON.stringify({ id: 'msg_ok' }), { status: 200, headers: { 'content-type': 'application/json' } })
      }
      return new Response(JSON.stringify({ error: { message: 'unsupported' } }), { status: 404, headers: { 'content-type': 'application/json' } })
    })
    try {
      const response = await invoke(createModelConfigApiHandler({ credentials: {
        resolve: vi.fn(async () => ({ value: 'anth-secret' })),
      } }), {
        baseURL: 'https://api.deepseek.com/anthropic',
        credentialRef: 'DEEPSEEK_API_KEY',
        model: 'deepseek-flash',
        protocols: ['openai-responses', 'openai-completions', 'anthropic-messages'],
      }, { url: '/model-palette/api/config/protocols/probe' })

      expect(response.status).toBe(200)
      expect(response.body.value.results).toEqual([
        expect.objectContaining({ protocol: 'openai-responses', available: false, httpStatus: 404 }),
        expect.objectContaining({ protocol: 'openai-completions', available: false, httpStatus: 404 }),
        expect.objectContaining({ protocol: 'anthropic-messages', available: true, latencyMs: expect.any(Number) }),
      ])
      const anthCall = calls.find(c => c.url.endsWith('/v1/messages'))
      expect(anthCall?.url).toBe('https://api.deepseek.com/anthropic/v1/messages')
      expect(anthCall?.init.headers['x-api-key']).toBe('anth-secret')

      const scan = await invoke(createModelConfigApiHandler({ credentials: {
        resolve: vi.fn(async () => ({ value: 'anth-secret' })),
      } }), {
        baseURL: 'https://api.deepseek.com/anthropic',
        credentialRef: 'DEEPSEEK_API_KEY',
        models: ['deepseek-flash'],
        protocols: ['openai-responses', 'openai-completions', 'anthropic-messages'],
      }, { url: '/model-palette/api/config/protocols/probe' })
      expect(scan.status).toBe(200)
      expect(scan.body.value.results[0]).toMatchObject({
        model: 'deepseek-flash',
        classification: 'anthropic-only',
        anthropic: expect.objectContaining({ protocol: 'anthropic-messages', available: true }),
      })
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('probes and validates Google GenAI with x-goog-api-key and parses Gemini error arrays', async () => {
    const originalFetch = globalThis.fetch
    const calls = []
    globalThis.fetch = vi.fn(async (url, init) => {
      calls.push({ url, init })
      if (url.includes(':streamGenerateContent?alt=sse')) {
        if (init.headers['x-goog-api-key'] === 'bad-gemini-key') {
          return new Response(JSON.stringify([{ error: { code: 400, message: 'API key not valid. Please pass a valid API key.', status: 'INVALID_ARGUMENT' } }]), {
            status: 400,
            headers: { 'content-type': 'application/json' },
          })
        }
        return new Response('data: {"candidates":[]}\n\n', { status: 200, headers: { 'content-type': 'text/event-stream' } })
      }
      return new Response(JSON.stringify({ error: { message: 'unsupported' } }), { status: 404, headers: { 'content-type': 'application/json' } })
    })
    try {
      const probe = await invoke(createModelConfigApiHandler({ credentials: {
        resolve: vi.fn(async () => ({ value: 'gemini-secret' })),
      } }), {
        baseURL: 'https://generativelanguage.googleapis.com/v1beta',
        credentialRef: 'GEMINI_API_KEY',
        model: 'gemini-3.1-pro',
        protocols: ['openai-responses', 'openai-completions', 'anthropic-messages', 'google-generative-ai'],
      }, { url: '/model-palette/api/config/protocols/probe' })

      expect(probe.status).toBe(200)
      expect(probe.body.value.results).toEqual([
        expect.objectContaining({ protocol: 'openai-responses', available: false, httpStatus: 404 }),
        expect.objectContaining({ protocol: 'openai-completions', available: false, httpStatus: 404 }),
        expect.objectContaining({ protocol: 'anthropic-messages', available: false, httpStatus: 404 }),
        expect.objectContaining({ protocol: 'google-generative-ai', available: true, latencyMs: expect.any(Number) }),
      ])
      const googleCall = calls.find(c => c.url.includes(':streamGenerateContent'))
      expect(googleCall?.url).toBe('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-pro:streamGenerateContent?alt=sse')
      expect(googleCall?.init.headers['x-goog-api-key']).toBe('gemini-secret')
      expect(JSON.parse(googleCall?.init.body)).toMatchObject({
        contents: [{ role: 'user', parts: [{ text: expect.any(String) }] }],
        generationConfig: { maxOutputTokens: 16 },
      })

      const scan = await invoke(createModelConfigApiHandler({ credentials: {
        resolve: vi.fn(async () => ({ value: 'gemini-secret' })),
      } }), {
        baseURL: 'https://generativelanguage.googleapis.com/v1beta',
        credentialRef: 'GEMINI_API_KEY',
        models: ['models/gemini-3.6-flash'],
        protocols: ['openai-responses', 'openai-completions', 'anthropic-messages', 'google-generative-ai'],
      }, { url: '/model-palette/api/config/protocols/probe' })
      expect(scan.status).toBe(200)
      expect(scan.body.value.results[0]).toMatchObject({
        model: 'models/gemini-3.6-flash',
        classification: 'google-only',
        google: expect.objectContaining({ protocol: 'google-generative-ai', available: true }),
      })
      expect(calls.some(c => c.url === 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:streamGenerateContent?alt=sse')).toBe(true)

      const invalidKey = await invoke(createModelConfigApiHandler({ credentials: {
        resolve: vi.fn(async () => ({ value: 'bad-gemini-key', source: 'file' })),
      } }), {
        baseURL: 'https://generativelanguage.googleapis.com/v1beta',
        credentialRef: 'GEMINI_API_KEY',
        protocol: 'google-generative-ai',
        model: 'gemini-3.1-pro',
      }, { url: '/model-palette/api/config/credentials/validate' })
      expect(invalidKey.status).toBe(200)
      expect(invalidKey.body.value).toMatchObject({
        protocol: 'google-generative-ai',
        status: 'invalid',
        httpStatus: 400,
        message: 'HTTP 400: API key not valid. Please pass a valid API key.',
      })
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('probes upstream reasoning levels across all four protocols and detects SSE thinking tokens', async () => {
    const originalFetch = globalThis.fetch
    const calls = []
    globalThis.fetch = vi.fn(async (url, init) => {
      const body = JSON.parse(init.body)
      calls.push({ url, body })
      if (url.endsWith('/chat/completions')) {
        if (body.reasoning_effort === 'max' || body.reasoning_effort === 'xhigh') {
          return new Response(JSON.stringify({ error: { message: 'unsupported effort level' } }), { status: 400 })
        }
        const sse = body.thinking?.type === 'disabled'
          ? 'data: {"choices":[{"delta":{"content":"391"}}]}\n\ndata: [DONE]\n\n'
          : 'data: {"choices":[{"delta":{"reasoning_content":"17*23=391"}}]}\n\ndata: {"choices":[{"delta":{"content":"391"}}]}\n\n'
        return new Response(sse, { status: 200, headers: { 'content-type': 'text/event-stream' } })
      }
      if (url.endsWith('/responses')) {
        const sse = body.reasoning?.effort === 'none'
          ? 'data: {"type":"response.output_text.delta","delta":"391"}\n\n'
          : 'data: {"type":"response.reasoning_summary_text.delta","delta":"17*23"}\n\ndata: {"type":"response.output_text.delta","delta":"391"}\n\n'
        return new Response(sse, { status: 200, headers: { 'content-type': 'text/event-stream' } })
      }
      if (url.endsWith('/v1/messages')) {
        const sse = body.thinking === undefined
          ? 'data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"391"}}\n\n'
          : 'data: {"type":"content_block_delta","delta":{"type":"thinking_delta","thinking":"17*23"}}\n\ndata: {"type":"content_block_delta","delta":{"type":"text_delta","text":"391"}}\n\n'
        return new Response(sse, { status: 200, headers: { 'content-type': 'text/event-stream' } })
      }
      if (url.includes(':streamGenerateContent')) {
        const isOff = body.generationConfig?.thinkingConfig?.thinkingBudget === 0
        const sse = isOff
          ? 'data: {"candidates":[{"content":{"parts":[{"text":"391"}]}}]}\n\n'
          : 'data: {"candidates":[{"content":{"parts":[{"thought":true,"text":"17*23"},{"text":"391"}]}}]}\n\n'
        return new Response(sse, { status: 200, headers: { 'content-type': 'text/event-stream' } })
      }
      return new Response('', { status: 404 })
    })
    try {
      const handler = createModelConfigApiHandler({
        credentials: { resolve: vi.fn(async () => ({ value: 'probe-secret' })) },
      })

      const cc = await invoke(handler, {
        baseURL: 'https://relay.example/v1',
        protocol: 'openai-completions',
        model: 'deepseek-reasoner',
        credentialRef: 'RELAY_API_KEY',
        thinkingFormat: 'deepseek',
        mode: 'levels',
      }, { url: '/model-palette/api/config/reasoning/probe' })
      expect(cc.status).toBe(200)
      expect(cc.body.value).toMatchObject({
        mode: 'levels',
        protocol: 'openai-completions',
        thinkingFormat: 'deepseek',
        canDisable: true,
        supportedLevels: ['minimal', 'low', 'medium', 'high'],
        reasoningObservedLevels: ['minimal', 'low', 'medium', 'high'],
        recommendedEfforts: { off: null, minimal: 'minimal', low: 'low', medium: 'medium', high: 'high' },
      })
      expect(cc.body.value.results.find(r => r.level === 'high')).toMatchObject({
        accepted: true,
        emittedReasoning: true,
        reasoningField: 'reasoning_content',
      })
      expect(cc.body.value.results.find(r => r.level === 'max')).toMatchObject({
        accepted: false,
        httpStatus: 400,
      })

      const resp = await invoke(handler, {
        baseURL: 'https://openai.example/v1',
        protocol: 'openai-responses',
        model: 'gpt-5.4',
        credentialRef: 'OPENAI_API_KEY',
        levels: ['off', 'high'],
      }, { url: '/model-palette/api/config/reasoning/probe' })
      expect(resp.status).toBe(200)
      expect(resp.body.value).toMatchObject({
        canDisable: true,
        supportedLevels: ['high'],
        reasoningObservedLevels: ['high'],
        recommendedEfforts: { off: null, high: 'high' },
      })

      const anth = await invoke(handler, {
        baseURL: 'https://anthropic.example',
        protocol: 'anthropic-messages',
        model: 'claude-sonnet-4-6',
        credentialRef: 'ANTHROPIC_API_KEY',
        levels: ['off', 'medium'],
      }, { url: '/model-palette/api/config/reasoning/probe' })
      expect(anth.status).toBe(200)
      expect(anth.body.value.results.find(r => r.level === 'medium')).toMatchObject({
        accepted: true,
        emittedReasoning: true,
        reasoningField: 'thinking',
      })

      const google = await invoke(handler, {
        baseURL: 'https://generativelanguage.googleapis.com/v1beta',
        protocol: 'google-generative-ai',
        model: 'gemini-3.1-pro',
        credentialRef: 'GEMINI_API_KEY',
        levels: ['off', 'high'],
      }, { url: '/model-palette/api/config/reasoning/probe' })
      expect(google.status).toBe(200)
      expect(google.body.value.results.find(r => r.level === 'high')).toMatchObject({
        accepted: true,
        emittedReasoning: true,
        reasoningField: 'thought',
      })
      expect(JSON.stringify([cc.body, resp.body, anth.body, google.body])).not.toContain('probe-secret')
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('auto-detects Chat Completions thinkingFormat preferring formats that actually emit reasoning tokens', async () => {
    const originalFetch = globalThis.fetch
    globalThis.fetch = vi.fn(async (_url, init) => {
      const body = JSON.parse(init.body)
      // Plain openai reasoning_effort is accepted silently without thinking tokens,
      // while deepseek thinking:{type:'enabled'} actually emits reasoning_content.
      if (body.thinking?.type === 'enabled' && body.thinking.clear_thinking === undefined) {
        return new Response('data: {"choices":[{"delta":{"reasoning_content":"step 1"}}]}\n\ndata: {"choices":[{"delta":{"content":"391"}}]}\n\n', { status: 200 })
      }
      if (body.reasoning_effort === 'high' && body.thinking === undefined && body.enable_thinking === undefined) {
        return new Response('data: {"choices":[{"delta":{"content":"391"}}]}\n\n', { status: 200 })
      }
      return new Response(JSON.stringify({ error: { message: 'unknown field' } }), { status: 400 })
    })
    try {
      const handler = createModelConfigApiHandler({
        credentials: { resolve: vi.fn(async () => ({ value: 'dialect-secret' })) },
      })
      const response = await invoke(handler, {
        baseURL: 'https://relay.example/v1',
        protocol: 'openai-completions',
        model: 'deepseek-v3.2',
        credentialRef: 'RELAY_API_KEY',
        mode: 'formats',
      }, { url: '/model-palette/api/config/reasoning/probe' })
      expect(response.status).toBe(200)
      expect(response.body.value.mode).toBe('formats')
      expect(response.body.value.recommendedFormat).toBe('deepseek')
      expect(response.body.value.results.find(r => r.format === 'openai')).toMatchObject({ accepted: true, emittedReasoning: false })
      expect(response.body.value.results.find(r => r.format === 'deepseek')).toMatchObject({
        accepted: true,
        emittedReasoning: true,
        reasoningField: 'reasoning_content',
      })
    } finally {
      globalThis.fetch = originalFetch
    }
  })
})
