import { useState } from 'react'

interface ChatInputProps {
  onSubmit: (question: string) => void
  isLoading: boolean
}

export const ChatInput = ({ onSubmit, isLoading }: ChatInputProps) => {
  const [question, setQuestion] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = question.trim()
    if (!trimmed || isLoading) return
    onSubmit(trimmed)
    setQuestion('')
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e as unknown as React.FormEvent)
    }
  }

  return (
    <div className='border-t border-gray-200 bg-white'>
      <div className='max-w-4xl mx-auto px-4 py-4'>
        <form onSubmit={handleSubmit}>
          <div className='relative flex items-end bg-white border border-gray-300 rounded-3xl shadow-sm focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500'>
            <textarea
              value={question}
              onChange={e => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              placeholder='Ask a legal question...'
              rows={1}
              className='flex-1 px-5 py-3 bg-transparent border-0 focus:outline-none focus:ring-0 resize-none disabled:cursor-not-allowed min-h-[48px] max-h-40'
            />
            <button
              type='submit'
              disabled={isLoading || !question.trim()}
              className='m-1.5 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-full hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors'>
              {isLoading ? '...' : 'Send'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
