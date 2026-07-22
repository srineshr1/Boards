const KEY = 'boards:ai:windowRect'

export interface AiWindowRect {
  x: number
  y: number
  width: number
  height: number
}

export const AI_WINDOW_MIN_WIDTH = 300
export const AI_WINDOW_MIN_HEIGHT = 320
export const AI_WINDOW_DEFAULT: AiWindowRect = {
  x: -1, // sentinel: "not yet positioned" — caller derives a viewport-relative default
  y: -1,
  width: 380,
  height: 520,
}

function read(): Partial<AiWindowRect> | null {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<AiWindowRect>
    if (typeof parsed !== 'object' || parsed === null) return null
    return parsed
  } catch {
    return null
  }
}

export function loadAiWindowRect(): AiWindowRect {
  const saved = read()
  return {
    x: typeof saved?.x === 'number' ? saved.x : AI_WINDOW_DEFAULT.x,
    y: typeof saved?.y === 'number' ? saved.y : AI_WINDOW_DEFAULT.y,
    width: typeof saved?.width === 'number' ? saved.width : AI_WINDOW_DEFAULT.width,
    height: typeof saved?.height === 'number' ? saved.height : AI_WINDOW_DEFAULT.height,
  }
}

export function saveAiWindowRect(rect: AiWindowRect) {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(KEY, JSON.stringify(rect))
  } catch {
    /* ignore quota / private mode */
  }
}
