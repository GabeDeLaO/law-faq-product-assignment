import type { AskResponse, LogsResponse, ConversationMessage } from './types'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  })

  if (!response.ok) {
    const body = await response.text()
    throw new ApiError(response.status, body || response.statusText)
  }

  return response.json()
}

export async function askQuestion(
  question: string,
  history: ConversationMessage[] = []
): Promise<AskResponse> {
  return request<AskResponse>('/api/v1/ask', {
    method: 'POST',
    body: JSON.stringify({ question, history }),
  })
}

export async function fetchLogs(): Promise<LogsResponse> {
  return request<LogsResponse>('/api/v1/logs')
}

export { ApiError }
