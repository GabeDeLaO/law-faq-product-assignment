import type { QueryLog } from '../lib/types'

interface LogsTableProps {
  logs: QueryLog[]
}

export const LogsTable = ({ logs }: LogsTableProps) => {
  if (logs.length === 0) {
    return (
      <div className='text-center py-12 text-gray-500'>
        <p>No queries logged yet.</p>
        <p className='text-sm mt-1'>
          Ask a question on the Chat page to get started.
        </p>
      </div>
    )
  }

  return (
    <div className='space-y-4'>
      {logs.map(log => (
        <div
          key={log.id}
          className='bg-white border border-gray-200 rounded-lg p-4'>
          <div className='flex items-center justify-between gap-2 mb-3'>
            <span className='text-xs text-gray-500'>
              {new Date(log.timestamp).toLocaleString()}
            </span>
            {log.retrieved_faq_ids.length > 0 && (
              <div className='flex items-center gap-1 flex-wrap justify-end'>
                {log.retrieved_faq_ids.map(faqId => (
                  <span
                    key={faqId}
                    className='text-xs font-mono px-2 py-0.5 bg-gray-100 text-gray-700 rounded'>
                    {faqId}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className='mb-3'>
            <p className='text-xs font-medium text-gray-500 mb-1'>Question</p>
            <p className='text-sm text-gray-900'>{log.question}</p>
          </div>

          <div>
            <p className='text-xs font-medium text-gray-500 mb-1'>Answer</p>
            <p className='text-sm text-gray-700 whitespace-pre-wrap leading-relaxed'>
              {log.answer}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}
