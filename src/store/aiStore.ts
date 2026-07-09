import { create } from 'zustand'
import { historyFromUi, runAgent } from '../ai/agent'
import { loadAiSettings, saveAiSettings } from '../ai/settings'
import type { AiSettings, UiChatMessage } from '../ai/types'

let msgCounter = 1
function msgId(): string {
  return `m_${Date.now().toString(36)}_${msgCounter++}`
}

export interface AiState {
  panelOpen: boolean
  settings: AiSettings
  settingsOpen: boolean
  messages: UiChatMessage[]
  busy: boolean
  error: string | null

  setPanelOpen: (open: boolean) => void
  togglePanel: () => void
  setSettingsOpen: (open: boolean) => void
  updateSettings: (partial: Partial<AiSettings>) => void
  clearChat: () => void
  sendMessage: (text: string) => Promise<void>
}

export const useAiStore = create<AiState>((set, get) => ({
  panelOpen: false,
  settings: loadAiSettings(),
  settingsOpen: !loadAiSettings().apiKey,
  messages: [],
  busy: false,
  error: null,

  setPanelOpen: (panelOpen) => set({ panelOpen }),
  togglePanel: () => set((s) => ({ panelOpen: !s.panelOpen })),
  setSettingsOpen: (settingsOpen) => set({ settingsOpen }),

  updateSettings: (partial) => {
    const settings = saveAiSettings(partial)
    set({
      settings,
      settingsOpen: !settings.apiKey,
    })
  },

  clearChat: () => set({ messages: [], error: null }),

  sendMessage: async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || get().busy) return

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
