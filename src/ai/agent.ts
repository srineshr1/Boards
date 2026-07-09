import { SYSTEM_PROMPT } from './systemPrompt'
import { loadAiSettings } from './settings'
import { executeTool, TOOL_DEFINITIONS } from './tools'
import type { AiSettings, ChatMessage, ToolCall } from './types'

const MAX_ROUNDS = 8

export interface AgentResult {
  messages: ChatMessage[]
  assistantText: string
  toolSummaries: string[]
}

export interface AgentCallbacks {
  onToolStart?: (name: string) => void
  onToolEnd?: (name: string, result: string) => void
}

interface ChatCompletionResponse {
  choices?: Array<{
    message?: {
      role?: string
      content?: string | null
      tool_calls?: ToolCall[]
    }
    finish_reason?: string
  }>
  error?: { message?: string }
}

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, '')
}

export async function callChatCompletions(
  settings: AiSettings,
  messages: ChatMessage[],
  fetchImpl: typeof fetch = fetch,
): Promise<ChatMessage> {
  const url = `${normalizeBaseUrl(settings.baseUrl)}/chat/completions`
  const res = await fetchImpl(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${settings.apiKey}`,
    },
    body: JSON.stringify({
      model: settings.model,
      messages,
      tools: TOOL_DEFINITIONS,
      tool_choice: 'auto',
    }),
  })

  let body: ChatCompletionResponse
  try {
    body = (await res.json()) as ChatCompletionResponse
  } catch {
    throw new Error(`API returned non-JSON (HTTP ${res.status})`)
  }

  if (!res.ok) {
    const msg = body.error?.message || `API error HTTP ${res.status}`
    throw new Error(msg)
  }

  const message = body.choices?.[0]?.message
  if (!message) {
    throw new Error('API response missing choices[0].message')
  }

  return {
    role: 'assistant',
    content: message.content ?? null,
    tool_calls: message.tool_calls,
  }
}

function summarizeTool(name: string, result: string): string {
  try {
    const data = JSON.parse(result) as Record<string, unknown>
    if (name === 'create_diagram') {
      if (data.mode === 'append') {
        return `Appended ${data.addedNodes ?? 0} nodes, ${data.addedEdges ?? 0} edges`
      }
      return `Created ${data.nodeCount ?? 0} nodes, ${data.edgeCount ?? 0} edges`
    }
    if (name === 'get_diagram') {
      return `Read diagram (${data.nodeCount ?? 0} nodes)`
    }
    if (name === 'update_nodes') {
      const updated = data.updated as string[] | undefined
      return `Updated ${updated?.length ?? 0} node(s)`
    }
    if (name === 'connect_nodes') {
      return `Connected ${data.source} → ${data.target} (${data.relationship})`
    }
    if (name === 'clear_diagram') {
      return 'Cleared diagram'
    }
  } catch {
    /* fall through */
  }
  return name
}

/**
 * Run a multi-turn tool-calling loop against an OpenAI-compatible endpoint.
 * Returns updated conversation messages (excluding the system prompt).
 */
export async function runAgent(
  history: ChatMessage[],
  userText: string,
  options: {
    settings?: AiSettings
    fetchImpl?: typeof fetch
    callbacks?: AgentCallbacks
    maxRounds?: number
  } = {},
): Promise<AgentResult> {
  const settings = options.settings ?? loadAiSettings()
  if (!settings.apiKey.trim()) {
    throw new Error('API key is required. Open AI settings and paste your key.')
  }
  if (!settings.model.trim()) {
    throw new Error('Model name is required.')
  }
  if (!settings.baseUrl.trim()) {
    throw new Error('Base URL is required.')
  }

  const fetchImpl = options.fetchImpl ?? fetch
  const maxRounds = options.maxRounds ?? MAX_ROUNDS
  const toolSummaries: string[] = []

  const messages: ChatMessage[] = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...history.filter((m) => m.role !== 'system'),
    { role: 'user', content: userText },
  ]

  for (let round = 0; round < maxRounds; round++) {
    const assistant = await callChatCompletions(settings, messages, fetchImpl)
    messages.push(assistant)

    const toolCalls = assistant.tool_calls
    if (!toolCalls || toolCalls.length === 0) {
      const text = (assistant.content ?? '').trim() || 'Done.'
      return {
        messages: messages.filter((m) => m.role !== 'system'),
        assistantText: text,
        toolSummaries,
      }
    }

    for (const call of toolCalls) {
      const name = call.function?.name ?? 'unknown'
      const args = call.function?.arguments ?? '{}'
      options.callbacks?.onToolStart?.(name)

      let result: string
      try {
        result = executeTool(name, args)
      } catch (err) {
        result = JSON.stringify({
          ok: false,
          error: err instanceof Error ? err.message : String(err),
        })
      }

      toolSummaries.push(summarizeTool(name, result))
      options.callbacks?.onToolEnd?.(name, result)

      messages.push({
        role: 'tool',
        tool_call_id: call.id,
        content: result,
      })
    }
  }

  return {
    messages: messages.filter((m) => m.role !== 'system'),
    assistantText:
      'Stopped after too many tool rounds. The diagram may be partially updated.',
    toolSummaries,
  }
}

/** Convert UI history into API chat messages (user/assistant text only for context). */
export function historyFromUi(
  uiMessages: Array<{ role: string; content: string }>,
): ChatMessage[] {
  return uiMessages
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }))
}
