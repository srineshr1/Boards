import { create } from 'zustand'
import { historyFromUi, runAgent } from '../ai/agent'
import { loadAiSettings } from '../ai/settings'
import { loadAiWindowRect, saveAiWindowRect, type AiWindowRect } from '../ai/windowState'
import {
  DAILY_PROMPT_LIMIT,
  consumePrompt,
  exhaustPrompts,
  getPromptsLeft,
} from '../ai/aiQuota'
import type { AiSettings, UiChatMessage } from '../ai/types'

let msgCounter = 1
function msgId(): string {
  return `m_${Date.now().toString(36)}_${msgCounter++}`
}

export interface AiState {
  panelOpen: boolean
  windowRect: AiWindowRect
  settings: AiSettings
  settingsOpen: boolean
  messages: UiChatMessage[]
  busy: boolean
  error: string | null
  /** Remaining prompts today (client mirror of the server per-IP cap). */
  promptsLeft: number
  promptLimit: number

  setPanelOpen: (open: boolean) => void
  togglePanel: () => void
  setWindowRect: (rect: Partial<AiWindowRect>) => void
  setSettingsOpen: (open: boolean) => void
  refreshQuota: () => void
  clearChat: () => void
  sendMessage: (text: string) => Promise<void>
}

export const useAiStore = create<AiState>((set, get) => ({
  panelOpen: false,
  windowRect: loadAiWindowRect(),
  settings: loadAiSettings(),
  settingsOpen: false,
  messages: [],
  busy: false,
  error: null,
  promptsLeft: getPromptsLeft(),
  promptLimit: DAILY_PROMPT_LIMIT,

  setPanelOpen: (panelOpen) => set({ panelOpen }),
  togglePanel: () => set((s) => ({ panelOpen: !s.panelOpen })),
  setWindowRect: (partial) => {
    const next = { ...get().windowRect, ...partial }
    set({ windowRect: next })
    saveAiWindowRect(next)
  },
  setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
  refreshQuota: () => set({ promptsLeft: getPromptsLeft() }),

  clearChat: () => set({ messages: [], error: null }),

  sendMessage: async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || get().busy) return

    if (getPromptsLeft() <= 0) {
      set({
        promptsLeft: 0,
        error: `Daily limit reached — ${DAILY_PROMPT_LIMIT} prompts per day. Resets tomorrow.`,
      })
      return
    }

    const userMsg: UiChatMessage = {
      id: msgId(),
      role: 'user',
      content: trimmed,
    }

    set({
      messages: [...get().messages, userMsg],
      busy: true,
      error: null,
    })

    // Count this prompt (mirrors the server, which counts on attempt).
    set({ promptsLeft: consumePrompt() })

    try {
      const history = historyFromUi(get().messages.slice(0, -1))
      const result = await runAgent(history, trimmed, {
        settings: get().settings,
        callbacks: {
          onToolEnd: (name, resultJson) => {
            let summary = name
            try {
              const data = JSON.parse(resultJson) as Record<string, unknown>
              if (data.error) summary = `${name}: ${data.error}`
              else if (name === 'create_diagram') {
                summary =
                  data.mode === 'append'
                    ? `Appended ${data.addedNodes} nodes, ${data.addedEdges} edges`
                    : `Created ${data.nodeCount} nodes, ${data.edgeCount} edges`
              } else if (name === 'get_diagram') {
                summary = `Read diagram (${data.nodeCount} nodes)`
              } else if (name === 'update_nodes') {
                summary = `Updated ${(data.updated as string[])?.length ?? 0} node(s)`
              } else if (name === 'connect_nodes') {
                summary = `Connected ${data.source} → ${data.target}`
              } else if (name === 'clear_diagram') {
                summary = 'Cleared diagram'
              }
            } catch {
              /* keep name */
            }
            set({
              messages: [
                ...get().messages,
                {
                  id: msgId(),
                  role: 'tool',
                  content: summary,
                  toolName: name,
                },
              ],
            })
          },
        },
      })

      set({
        messages: [
          ...get().messages,
          {
            id: msgId(),
            role: 'assistant',
            content: result.assistantText,
          },
        ],
        busy: false,
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      // Only our proxy's daily cap should zero the local quota — NOT a Groq
      // per-minute (TPM) rate limit, which is transient.
      if (/daily prompt limit reached/i.test(message)) {
        exhaustPrompts()
        set({ promptsLeft: 0 })
      }
      set({
        busy: false,
        error: message,
        messages: [
          ...get().messages,
          {
            id: msgId(),
            role: 'assistant',
            content: `Error: ${message}`,
          },
        ],
      })
    }
  },
}))
