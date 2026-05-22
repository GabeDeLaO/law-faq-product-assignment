import type { ChatMessage as ChatMessageType } from '../lib/types'
import { SourceCard } from './SourceCard'

interface ChatMessageProps {
  message: ChatMessageType
}

export const ChatMessage = ({ message }: ChatMessageProps) => {
  return message.role === 'user' ? (
    <div className='flex justify-end'>
      <div className='max-w-2xl bg-blue-600 text-white rounded-2xl rounded-br-md px-4 py-2.5'>
        <p className='whitespace-pre-wrap leading-relaxed'>{message.content}</p>
      </div>
    </div>
  ) : (
    <div className='flex justify-start'>
      <div className='max-w-2xl space-y-3 w-full'>
        {message.rewritten_question && (
          <div className='text-xs text-gray-500 italic px-1'>
            Searched for:{' '}
            <span className='text-gray-600 not-italic'>
              "{message.rewritten_question}"
            </span>
          </div>
        )}
        <div className='bg-white border border-gray-200 rounded-2xl rounded-bl-md px-4 py-3'>
          <p className='text-gray-900 whitespace-pre-wrap leading-relaxed'>
            {message.content}
          </p>
        </div>

        {message.sources.length > 0 && (
          <div className='space-y-1.5'>
            <p className='text-xs font-medium text-gray-500 px-1'>Sources</p>
            <div className='space-y-1.5'>
              {message.sources.map(source => (
                <SourceCard key={source.faq_id} source={source} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
