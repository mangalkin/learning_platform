import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import { motion } from 'framer-motion'
import { toast } from 'react-hot-toast'

function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  // ✨ ФУНКЦІЯ ВАЛІДАЦІЇ ДЛЯ ВХОДУ (додано)
  const validateInput = () => {
    if (!username.trim()) {
      toast.error('Будь ласка, введіть свій логін! 👤')
      return false
    }
    if (!password.trim()) {
      toast.error('Будь ласка, введіть пароль! 🔑')
      return false
    }
    return true
  }

  const handleLogin = async (e) => {
    e.preventDefault()

    // ✨ Запускаємо валідацію ПЕРЕД відправкою на сервер
    if (!validateInput()) return;

    try {
      const response = await axios.post('http://192.168.0.247:8000/api/auth/login/', {
        username,
        password
      })
      localStorage.setItem('access_token', response.data.access)
      localStorage.setItem('refresh_token', response.data.refresh)
      localStorage.setItem('username', username)
      
      toast.success('Успішний вхід! З поверненням 🚀')
      navigate('/tasks')
      // Примусово оновлюємо сторінку, щоб оновилося меню (Navbar)
      window.location.reload()
    } catch (error) {
      toast.error('Помилка входу! Перевірте логін та пароль ❌')
      console.error(error)
    }
  }

  return (
    <div style={{ minHeight: '80vh', display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: 'sans-serif' }}>
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{ 
            background: 'var(--bg-panel, #fff)', 
            padding: '50px 40px', 
            borderRadius: '20px', 
            boxShadow: '0 10px 40px rgba(0,0,0,0.1)', 
            width: '100%', 
            maxWidth: '400px',
            textAlign: 'center'
        }}
      >
        <h2 style={{ margin: '0 0 10px 0', fontSize: '2rem', color: '#2d2d2d' }}>З поверненням! 👋</h2>
        <p style={{ color: '#888', marginBottom: '30px' }}>Увійдіть, щоб продовжити навчання</p>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          
          <input 
            type="text" 
            placeholder="Логін" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
            required
            style={{ 
                width: '100%', 
                boxSizing: 'border-box', 
                padding: '15px', 
                marginBottom: '20px', 
                borderRadius: '12px', 
                border: '1px solid #ddd', 
                background: '#f8f9fa',
                color: '#2d2d2d', /* ✨ ДОДАНО: Темний колір тексту */
                fontSize: '1rem',
                outline: 'none',
                transition: 'border 0.3s'
            }}
          />
          
          <input 
            type="password" 
            placeholder="Пароль" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required
            style={{ 
                width: '100%', 
                boxSizing: 'border-box', 
                padding: '15px', 
                marginBottom: '30px', 
                borderRadius: '12px', 
                border: '1px solid #ddd', 
                background: '#f8f9fa',
                color: '#2d2d2d', /* ✨ ДОДАНО: Темний колір тексту */
                fontSize: '1rem',
                outline: 'none',
                transition: 'border 0.3s'
            }}
          />
          
          <motion.button 
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            type="submit" 
            style={{ 
                width: '100%', 
                padding: '15px', 
                background: 'linear-gradient(45deg, #2575fc, #6a11cb)', 
                color: 'white', 
                border: 'none', 
                borderRadius: '30px', 
                fontSize: '1.1rem', 
                fontWeight: 'bold', 
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(37, 117, 252, 0.3)'
            }}
          >
            Увійти
          </motion.button>
        </form>

        <p style={{ marginTop: '25px', color: '#666' }}>
          Ще не з нами? <Link to="/register" style={{ color: '#2575fc', fontWeight: 'bold', textDecoration: 'none' }}>Зареєструватися</Link>
        </p>
      </motion.div>
    </div>
  )
}

export default LoginPage