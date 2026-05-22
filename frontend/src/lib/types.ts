export interface FAQSource {
  faq_id: string
  title: string
  category: string
  score: number
}

export interface AskResponse {
  answer: string
  sources: FAQSource[]
}

export interface QueryLog {
  id: number
  timestamp: string
  question: string
  answer: string
  retrieved_faq_ids: string[]
}

export interface LogsResponse {
  logs: QueryLog[]
}

export type ChatMessage =
  | {
      id: string
      role: 'user'
      content: string
    }
  | {
      id: string
      role: 'assistant'
      content: string
      sources: FAQSource[]
    }
