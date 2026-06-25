import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

// ✨ Імпортуємо наш новий адаптивний Navbar
import Navbar from './components/Navbar'

// Імпортуємо всі наші сторінки
import LandingPage from './pages/LandingPage'
import TaskList from './pages/TaskList'
import Profile from './pages/Profile'
import TaskDetail from './pages/TaskDetail'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import Leaderboard from './pages/Leaderboard'
import ProtectedRoute from './components/ProtectedRoute'
import TheoryList from './pages/TheoryList'
import TheoryDetail from './pages/TheoryDetail'

import './App.css'

function App() {
  return (
    <Router>
      {/* ✨ Використовуємо підключений компонент */}
      <Navbar /> 
      <Toaster position="top-right" reverseOrder={false} toastOptions={{ duration: 3000, style: { fontSize: '1.1rem' } }} />
      
      <div className="content">
        <Routes>
          {/* ТИТУЛЬНА СТОРІНКА */}
          <Route path="/" element={<LandingPage />} />
          
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          {/* ЗАХИЩЕНІ МАРШРУТИ */}
          <Route path="/theory" element={<ProtectedRoute><TheoryList /></ProtectedRoute>} />
          <Route path="/theory/:id" element={<ProtectedRoute><TheoryDetail /></ProtectedRoute>} />
          <Route path="/tasks" element={<ProtectedRoute><TaskList /></ProtectedRoute>} />
          
          <Route path="/task/:id" element={<ProtectedRoute><TaskDetail /></ProtectedRoute>} />
          <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        </Routes>
      </div>
    </Router>
  )
}

export default App