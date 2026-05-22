import { BrowserRouter, Routes, Route } from 'react-router-dom'

import { Header } from './components/Header'
import { ChatPage } from './pages/ChatPage'
import { LogsPage } from './pages/LogsPage'

export const App = () => {
  return (
    <BrowserRouter>
      <div className='min-h-screen bg-gray-50'>
        <Header />
        <main>
          <Routes>
            <Route path='/' element={<ChatPage />} />
            <Route path='/logs' element={<LogsPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App
