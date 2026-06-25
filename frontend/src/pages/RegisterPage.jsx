import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import { motion } from 'framer-motion'
import { toast } from 'react-hot-toast'

function RegisterPage() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  // ✨ ФУНКЦІЯ ВАЛІДАЦІЇ ДАНИХ (додано)
  const validateInput = () => {
    // Перевірка імені (тільки латинські літери та цифри, від 3 до 20 символів)
    const usernameRegex = /^[a-zA-Z0-9]{3,20}$/;
    if (!usernameRegex.test(username)) {
      toast.error('Ім\'я має містити від 3 до 20 латинських літер/цифр без пробілів та спецсимволів! 🛑')
      return false
    }

    // Перевірка email (стандартний регулярний вираз)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error('Введіть коректну email адресу! 📧')
      return false
    }

    // Перевірка пароля
    if (password.length < 6) {
      toast.error('Пароль має містити щонайменше 6 символів! 🔐')
      return false
    }

    return true
  }

  const handleRegister = async (e) => {
    e.preventDefault()

    // ✨ Запускаємо валідацію ПЕРЕД відправкою на сервер
    if (!validateInput()) return;

    try {
      await axios.post('http://192.168.0.247:8000/api/auth/register/', {
        username,
        email,
        password
      })
      toast.success('Реєстрація успішна! Тепер увійдіть 🚀')
      navigate('/login')
    } catch (error) {
      toast.error('Помилка реєстрації! Можливо, такий користувач вже існує ❌')
      console.error(error)
    }
  }

  return (
    <div style={{ minHeight: '80vh', display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: 'sans-serif' }}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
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
        <h2 style={{ margin: '0 0 10px 0', fontSize: '2rem', color: '#2d2d2d' }}>Створити акаунт 🎓</h2>
        <p style={{ color: '#888', marginBottom: '30px' }}>Приєднуйся до найкращої платформи</p>

        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          
          <input 
            type="text" 
            placeholder="Придумайте логін" 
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
                color: '#2d2d2d', 
                fontSize: '1rem',
                outline: 'none'
            }}
          />

          <input 
            type="email" 
            placeholder="Ваш Email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required
            style={{ 
                width: '100%', 
                boxSizing: 'border-box',
                padding: '15px', 
                marginBottom: '20px', 
                borderRadius: '12px', 
                border: '1px solid #ddd', 
                background: '#f8f9fa',
                color: '#2d2d2d', 
                fontSize: '1rem',
                outline: 'none'
            }}
          />
          
          <input 
            type="password" 
            placeholder="Придумайте пароль (мін. 6 символів)" 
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
                color: '#2d2d2d', 
                fontSize: '1rem',
                outline: 'none'
            }}
          />
          
          <motion.button 
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            type="submit" 
            style={{ 
                width: '100%', 
                padding: '15px', 
                background: 'linear-gradient(45deg, #4caf50, #2E8B57)', 
                color: 'white', 
                border: 'none', 
                borderRadius: '30px', 
                fontSize: '1.1rem', 
                fontWeight: 'bold', 
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(76, 175, 80, 0.4)'
            }}
          >
            Зареєструватися
          </motion.button>
        </form>

        <p style={{ marginTop: '25px', color: '#666' }}>
          Вже маєте акаунт? <Link to="/login" style={{ color: '#4caf50', fontWeight: 'bold', textDecoration: 'none' }}>Увійти</Link>
        </p>
      </motion.div>
    </div>
  )
}

export default RegisterPage