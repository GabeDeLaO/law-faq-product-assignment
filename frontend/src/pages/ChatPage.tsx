import { useEffect, useRef, useState } from 'react'

import { ChatInput } from '../components/ChatInput'
import { ChatMessage } from '../components/ChatMessage'
import { askQuestion, ApiError } from '../lib/api'
import type {
  ChatMessage as ChatMessageType,
  ConversationMessage,
} from '../lib/types'

export const ChatPage = () => {
  const [messages, setMessages] = useState<ChatMessageType[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const handleAsk = async (question: string) => {
    const history: ConversationMessage[] = messages.map(msg => ({
      role: msg.role,
      content: msg.content,
    }))

    const userMessage: ChatMessageType = {
      id: crypto.randomUUID(),
      role: 'user',
      content: question,
    }

    setMessages(prev => [...prev, userMessage])
    setIsLoading(true)
    setError(null)

    try {
      const response = await askQuestion(question, history)
      const assistantMessage: ChatMessageType = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: response.answer,
        sources: response.sources,
        rewritten_question: response.rewritten_question,
      }
      setMessages(prev => [...prev, assistantMessage])
    } catch (err) {
      const message =
        err instanceof ApiError
          ? `Request failed (${err.status}). Please try again.`
          : 'Something went wrong. Please try again.'
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className='flex flex-col h-[calc(100vh-57px)]'>
      <div className='flex-1 overflow-y-auto'>
        <div className='max-w-4xl mx-auto px-4 py-6 space-y-4'>
          {messages.length === 0 && !isLoading && (
            <div className='text-center py-12 text-gray-500'>
              <p className='text-lg'>Ask a legal question to get started.</p>
              <p className='text-sm mt-2'>
                Try: "Can I terminate my apartment lease early?"
              </p>
            </div>
          )}

          {messages.map(message => (
            <ChatMessage key={message.id} message={message} />
          ))}

          {isLoading && (
            <div className='flex justify-start'>
              <div className='bg-white border border-gray-200 rounded-2xl rounded-bl-md px-4 py-3'>
                <p className='text-gray-500 italic'>Thinking...</p>
              </div>
            </div>
          )}

          {error && (
            <div className='bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700'>
              {error}
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      <ChatInput onSubmit={handleAsk} isLoading={isLoading} />
    </div>
  )
}
