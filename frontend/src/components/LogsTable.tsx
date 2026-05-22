import { useState } from 'react'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import type { ColumnDef, SortingState } from '@tanstack/react-table'

import type { QueryLog } from '../lib/types'

interface LogsTableProps {
  logs: QueryLog[]
}

const columnHelper = createColumnHelper<QueryLog>()

const columns: ColumnDef<QueryLog, any>[] = [
  columnHelper.accessor('timestamp', {
    header: 'Time',
    cell: info => (
      <span className='text-gray-500 whitespace-nowrap'>
        {new Date(info.getValue()).toLocaleString()}
      </span>
    ),
  }),
  columnHelper.accessor('question', {
    header: 'Question',
    cell: info => <span className='text-gray-900'>{info.getValue()}</span>,
  }),
  columnHelper.accessor('answer', {
    header: 'Answer',
    cell: info => (
      <p className='text-gray-700 line-clamp-3 whitespace-pre-wrap'>
        {info.getValue()}
      </p>
    ),
    enableSorting: false,
  }),
  columnHelper.accessor('retrieved_faq_ids', {
    header: 'Sources',
    cell: info => {
      const ids = info.getValue()
      if (ids.length === 0) {
        return <span className='text-xs text-gray-400'>—</span>
      }
      return (
        <div className='flex flex-wrap gap-1'>
          {ids.map(faqId => (
            <span
              key={faqId}
              className='text-xs font-mono px-2 py-0.5 bg-gray-100 text-gray-700 rounded'>
              {faqId}
            </span>
          ))}
        </div>
      )
    },
    enableSorting: false,
  }),
]

export const LogsTable = ({ logs }: LogsTableProps) => {
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'timestamp', desc: true },
  ])
  const [globalFilter, setGlobalFilter] = useState('')

  const table = useReactTable({
    data: logs,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  })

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
      <input
        type='text'
        value={globalFilter}
        onChange={e => setGlobalFilter(e.target.value)}
        placeholder='Search questions and answers...'
        className='w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
      />

      <div className='bg-white border border-gray-200 rounded-lg overflow-hidden'>
        <div className='overflow-x-auto'>
          <table className='w-full text-sm'>
            <thead className='bg-gray-50 border-b border-gray-200'>
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => {
                    const canSort = header.column.getCanSort()
                    const sortDirection = header.column.getIsSorted()
                    return (
                      <th
                        key={header.id}
                        className={`px-4 py-3 text-left font-medium text-gray-600 ${
                          canSort
                            ? 'cursor-pointer select-none hover:bg-gray-100'
                            : ''
                        }`}
                        onClick={
                          canSort
                            ? header.column.getToggleSortingHandler()
                            : undefined
                        }>
                        <div className='flex items-center gap-1'>
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                          {sortDirection === 'asc' && <span>▲</span>}
                          {sortDirection === 'desc' && <span>▼</span>}
                        </div>
                      </th>
                    )
                  })}
                </tr>
              ))}
            </thead>
            <tbody className='divide-y divide-gray-200'>
              {table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length}
                    className='px-4 py-8 text-center text-gray-500'>
                    No matches for "{globalFilter}"
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map(row => (
                  <tr key={row.id} className='hover:bg-gray-50'>
                    {row.getVisibleCells().map(cell => (
                      <td key={cell.id} className='px-4 py-3 align-top'>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className='px-4 py-2 bg-gray-50 border-t border-gray-200 text-xs text-gray-500'>
          Showing {table.getRowModel().rows.length} of {logs.length}{' '}
          {logs.length === 1 ? 'entry' : 'entries'}
        </div>
      </div>
    </div>
  )
}
