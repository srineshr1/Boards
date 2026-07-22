import { describe, it, expect, beforeEach, vi } from 'vitest'
import { callChatCompletions, historyFromUi, runAgent } from './agent'
import { useDiagramStore } from '../store/diagramStore'
import type { AiSettings, ChatMessage } from './types'

const settings: AiSettings = {
  apiKey: 'test-key',
  baseUrl: 'https://api.example.com/v1',
  model: 'test-model',
}

beforeEach(() => {
  useDiagramStore.getState().clear()
})

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response
}

describe('historyFromUi', () => {
  it('keeps only user and assistant messages', () => {
    const out = historyFromUi([
      { role: 'user', content: 'hi' },
      { role: 'tool', content: 'created' },
      { role: 'assistant', content: 'done' },
    ])
    expect(out).toEqual([
      { role: 'user', content: 'hi' },
      { role: 'assistant', content: 'done' },
    ])
  })
})

describe('callChatCompletions', () => {
  it('posts to baseUrl/chat/completions with auth', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      jsonResponse({
        choices: [{ message: { role: 'assistant', content: 'Hello' } }],
      }),
    )
    const msg = await callChatCompletions(
      settings,
      [{ role: 'user', content: 'hi' }],
      fetchImpl,
    )
    expect(msg.content).toBe('Hello')
    expect(fetchImpl).toHaveBeenCalledOnce()
    const [url, init] = fetchImpl.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://api.example.com/v1/chat/completions')
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer test-key')
  })

  it('surfaces API error messages', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      jsonResponse({ error: { message: 'Invalid API key' } }, 401),
    )
    await expect(
      callChatCompletions(settings, [{ role: 'user', content: 'hi' }], fetchImpl),
    ).rejects.toThrow('Invalid API key')
  })
})

describe('runAgent', () => {
  it('does not require a client API key (managed proxy injects it)', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      jsonResponse({
        choices: [{ message: { role: 'assistant', content: 'Done.' } }],
      }),
    )
    const result = await runAgent([], 'draw something', {
      settings: { ...settings, apiKey: '' },
      fetchImpl,
    })
    expect(result.assistantText).toBe('Done.')
    const [, init] = fetchImpl.mock.calls[0] as [string, RequestInit]
    expect((init.headers as Record<string, string>).Authorization).toBeUndefined()
  })

  it('requires a configured endpoint', async () => {
    await expect(
      runAgent([], 'draw something', {
        settings: { ...settings, baseUrl: '' },
      }),
    ).rejects.toThrow(/not configured/i)
  })

  it('runs a tool call then returns final text', async () => {
    const createCall = {
      id: 'call_1',
      type: 'function' as const,
      function: {
        name: 'create_diagram',
        arguments: JSON.stringify({
          nodes: [
            { id: 'Customer', kind: 'classNode', x: 0, y: 0, name: 'Customer' },
            { id: 'Order', kind: 'classNode', x: 250, y: 0, name: 'Order' },
          ],
          edges: [
            {
              source: 'Customer',
              target: 'Order',
              relationship: 'association',
            },
          ],
        }),
      },
    }

    let round = 0
    const fetchImpl = vi.fn().mockImplementation(async () => {
      round++
      if (round === 1) {
        return jsonResponse({
          choices: [
            {
              message: {
                role: 'assistant',
                content: null,
                tool_calls: [createCall],
              },
            },
          ],
        })
      }
      return jsonResponse({
        choices: [
          {
            message: {
              role: 'assistant',
              content: 'Created a Customer–Order class diagram.',
            },
          },
        ],
      })
    })

    const result = await runAgent([], 'Class diagram for Customer and Order', {
      settings,
      fetchImpl,
    })

    expect(result.assistantText).toContain('Customer')
    expect(result.toolSummaries.some((s) => /Created 2 nodes/.test(s))).toBe(true)
    expect(useDiagramStore.getState().nodes).toHaveLength(2)
    expect(useDiagramStore.getState().edges).toHaveLength(1)
  })

  it('returns tool errors as JSON without crashing', async () => {
    const badCall = {
      id: 'call_bad',
      type: 'function' as const,
      function: {
        name: 'connect_nodes',
        arguments: JSON.stringify({
          source: 'missing',
          target: 'also_missing',
          relationship: 'association',
        }),
      },
    }

    let round = 0
    const fetchImpl = vi.fn().mockImplementation(async () => {
      round++
      if (round === 1) {
        return jsonResponse({
          choices: [
            {
              message: {
                role: 'assistant',
                content: null,
                tool_calls: [badCall],
              },
            },
          ],
        })
      }
      return jsonResponse({
        choices: [
          {
            message: {
              role: 'assistant',
              content: 'Could not connect those nodes.',
            },
          },
        ],
      })
    })

    const result = await runAgent([], 'connect stuff', {
      settings,
      fetchImpl,
    })

    expect(result.assistantText).toContain('Could not connect')
    const toolMsg = result.messages.find((m) => m.role === 'tool') as ChatMessage
    expect(toolMsg.content).toContain('"ok":false')
  })

  it('stops after max rounds', async () => {
    const loopCall = {
      id: 'call_loop',
      type: 'function' as const,
      function: {
        name: 'get_diagram',
        arguments: '{}',
      },
    }
    const fetchImpl = vi.fn().mockResolvedValue(
      jsonResponse({
        choices: [
          {
            message: {
              role: 'assistant',
              content: null,
              tool_calls: [loopCall],
            },
          },
        ],
      }),
    )

    const result = await runAgent([], 'loop forever', {
      settings,
      fetchImpl,
      maxRounds: 2,
    })

    expect(result.assistantText).toMatch(/too many tool rounds/i)
    expect(fetchImpl).toHaveBeenCalledTimes(2)
  })
})
