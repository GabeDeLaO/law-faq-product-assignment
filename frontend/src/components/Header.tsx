import { NavLink } from 'react-router-dom'

export const Header = () => {
  const linkClasses = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 text-sm font-medium rounded-md transition-colors ${
      isActive ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-200'
    }`

  return (
    <header className='border-b border-gray-200 bg-white'>
      <div className='max-w-4xl mx-auto px-4 py-3 flex items-center justify-between'>
        <div className='flex items-center gap-3'>
          <span className='text-lg font-semibold text-gray-900'>Legal FAQ</span>
          <span className='text-sm text-gray-500'>RAG Assistant</span>
        </div>
        <nav className='flex items-center gap-1'>
          <NavLink to='/' className={linkClasses} end>
            Chat
          </NavLink>
          <NavLink to='/logs' className={linkClasses}>
            Logs
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
