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
        <form onSubmit={handleSubmit} className='flex gap-2 items-end'>
          <textarea
            value={question}
            onChange={e => setQuestion(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            placeholder='Ask a legal question...'
            rows={2}
            className='flex-1 px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed resize-none'
          />
          <button
            type='submit'
            disabled={isLoading || !question.trim()}
            className='px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed'>
            {isLoading ? '...' : 'Send'}
          </button>
        </form>
        <p className='text-xs text-gray-400 mt-2 text-center'>
          Press Enter to send. Shift+Enter for a new line.
        </p>
      </div>
    </div>
  )
}
