import type { FAQSource } from '../lib/types'

interface SourceCardProps {
  source: FAQSource
}

export const SourceCard = ({ source }: SourceCardProps) => {
  const scorePercent = Math.round(source.score * 100)

  return (
    <div className='border border-gray-200 rounded-lg p-3 bg-white'>
      <div className='flex items-center justify-between gap-2 mb-1'>
        <div className='flex items-center gap-2 min-w-0'>
          <span className='text-xs font-mono text-gray-500 shrink-0'>
            {source.faq_id}
          </span>
          <span className='text-xs text-gray-500 shrink-0'>·</span>
          <span className='text-xs text-gray-500 capitalize truncate'>
            {source.category.replace(/_/g, ' ')}
          </span>
        </div>
        <span className='text-xs text-gray-400 shrink-0'>
          {scorePercent}% match
        </span>
      </div>
      <div className='text-sm font-medium text-gray-900'>{source.title}</div>
    </div>
  )
}
