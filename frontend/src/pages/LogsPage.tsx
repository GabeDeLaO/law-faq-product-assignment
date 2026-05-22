import { useEffect, useState } from 'react'

import { LogsTable } from '../components/LogsTable'
import { fetchLogs, ApiError } from '../lib/api'
import type { QueryLog } from '../lib/types'

export const LogsPage = () => {
  const [logs, setLogs] = useState<QueryLog[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadLogs = async () => {
      try {
        const response = await fetchLogs()
        setLogs(response.logs)
      } catch (err) {
        const message =
          err instanceof ApiError
            ? `Failed to load logs (${err.status}).`
            : 'Failed to load logs.'
        setError(message)
      } finally {
        setIsLoading(false)
      }
    }

    loadLogs()
  }, [])

  return (
    <div className='max-w-4xl mx-auto px-4 py-6'>
      <div className='mb-6'>
        <h1 className='text-2xl font-semibold text-gray-900'>Query Logs</h1>
        <p className='text-sm text-gray-500 mt-1'>
          Past questions and answers from the assistant.
        </p>
      </div>

      {isLoading && (
        <div className='text-center py-12 text-gray-500'>Loading logs...</div>
      )}

      {error && (
        <div className='bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700'>
          {error}
        </div>
      )}

      {!isLoading && !error && <LogsTable logs={logs} />}
    </div>
  )
}
