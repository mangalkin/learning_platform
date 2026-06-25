import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
//import { motion, AnimatePresence } from 'framer-motion'
import { AnimatePresence } from 'framer-motion'
function Navbar() {
  const navigate = useNavigate()
  const username = localStorage.getItem('username')
  const isAuthenticated = !!localStorage.getItem('access_token')

  const [isOpen, setIsOpen] = useState(false)
  const [isDark, setIsDark] = useState(localStorage.getItem('theme') === 'dark')

  // Логіка перемикання теми
  useEffect(() => {
    if (isDark) {
      document.body.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.body.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [isDark])

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('username')
    setIsOpen(false) 
    navigate('/')
  }

  const closeMenu = () => setIsOpen(false)

  return (
    <nav style={{ 
        background: isDark ? '#1a1a2e' : '#333', 
        padding: '15px 20px', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        color: 'white',
        boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
        position: 'relative', 
        zIndex: 1000,
        transition: 'background 0.3s'
    }}>
      {/* Логотип */}
      <Link to="/" onClick={closeMenu} style={{ color: 'white', textDecoration: 'none', fontSize: '1.5rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '10px', whiteSpace: 'nowrap' }}>
        🐍 Python Mentor
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
        {/* ✨ Перемикач теми */}
        <button 
            onClick={() => setIsDark(!isDark)}
            style={{ background: 'transparent', border: 'none', fontSize: '1.5rem', cursor: 'pointer', padding: '0' }}
            title="Перемкнути тему"
        >
            {isDark ? '☀️' : '🌙'}
        </button>

        {/* Кнопка "Бургер" */}
        <button 
            className="mobile-burger"
            onClick={() => setIsOpen(!isOpen)}
            style={{
                background: 'transparent',
                border: 'none',
                color: 'white',
                fontSize: '1.8rem',
                cursor: 'pointer',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0' 
            }}
        >
            {isOpen ? '✕' : '☰'} 
        </button>
      </div>

      {/* Меню для ПК */}
      <div className="desktop-menu">
          {isAuthenticated ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <span style={{ color: '#aaa', marginRight: '10px' }}>Вітаю, <b style={{color: 'white'}}>{username}</b>!</span>
                  <Link to="/theory" style={{ color: '#00d2ff', textDecoration: 'none', fontWeight: 'bold' }}>📖 Теорія</Link>
                  <Link to="/tasks" style={{ color: '#e0e0e0', textDecoration: 'none', fontWeight: '500' }}>📚 Задачі</Link>
                  <Link to="/leaderboard" style={{ color: '#f39c12', textDecoration: 'none', fontWeight: 'bold' }}>🏆 Рейтинг</Link>
                  <Link to="/profile" style={{ color: '#ffc107', textDecoration: 'none', fontWeight: '500' }}>👤 Профіль</Link>
                  
                  <button 
                      onClick={handleLogout} 
                      style={{ 
                          background: '#dc3545', 
                          color: 'white', 
                          border: 'none', 
                          padding: '8px 20px', 
                          borderRadius: '20px', 
                          cursor: 'pointer',
                          fontWeight: 'bold',
                          transition: 'background 0.3s'
                      }}
                  >
                      Вийти
                  </button>
              </div>
          ) : (
              <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                  <Link to="/login" style={{ color: 'white', textDecoration: 'none', fontWeight: '500' }}>Увійти</Link>
                  <Link to="/register" style={{ 
                      background: '#2575fc', 
                      color: 'white', 
                      textDecoration: 'none', 
                      padding: '8px 20px', 
                      borderRadius: '20px',
                      fontWeight: 'bold'
                  }}>
                      Реєстрація
                  </Link>
              </div>
          )}
      </div>

      {/* ВИПАДАЮЧЕ МЕНЮ ДЛЯ ТЕЛЕФОНУ */}
      <AnimatePresence>
        {isOpen && (
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }} 
                transition={{ duration: 0.2 }}
                style={{
                    position: 'absolute',
                    top: '100%', 
                    left: 0,
                    width: '100%',
                    background: isDark ? '#1a1a2e' : '#333',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '20px 0',
                    boxShadow: '0 10px 20px rgba(0,0,0,0.2)',
                    borderTop: '1px solid #555'
                }}
            >
                {isAuthenticated ? (
                    <>
                        <span style={{ color: '#aaa', marginBottom: '15px' }}>Вітаю, <b style={{color: 'white'}}>{username}</b>!</span>
                        <Link to="/theory" onClick={closeMenu} style={{ color: '#00d2ff', textDecoration: 'none', fontSize: '1.2rem', padding: '15px', width: '100%', textAlign: 'center', fontWeight: 'bold' }}>📖 Теорія</Link>
                        <Link to="/tasks" onClick={closeMenu} style={{ color: '#e0e0e0', textDecoration: 'none', fontSize: '1.2rem', padding: '15px', width: '100%', textAlign: 'center' }}>📚 Задачі</Link>
                        <Link to="/leaderboard" onClick={closeMenu} style={{ color: '#f39c12', textDecoration: 'none', fontSize: '1.2rem', padding: '15px', width: '100%', textAlign: 'center', fontWeight: 'bold' }}>🏆 Рейтинг</Link>
                        <Link to="/profile" onClick={closeMenu} style={{ color: '#ffc107', textDecoration: 'none', fontSize: '1.2rem', padding: '15px', width: '100%', textAlign: 'center' }}>👤 Профіль</Link>
                        <button 
                            onClick={handleLogout} 
                            style={{ 
                                background: '#dc3545', color: 'white', border: 'none', 
                                padding: '12px 40px', borderRadius: '30px', fontSize: '1.1rem',
                                fontWeight: 'bold', marginTop: '10px', cursor: 'pointer'
                            }}
                        >
                            Вийти
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" onClick={closeMenu} style={{ color: 'white', textDecoration: 'none', fontSize: '1.2rem', padding: '15px', width: '100%', textAlign: 'center' }}>Увійти</Link>
                        <Link to="/register" onClick={closeMenu} style={{ 
                            background: '#2575fc', color: 'white', textDecoration: 'none', 
                            padding: '12px 40px', borderRadius: '30px', fontSize: '1.1rem',
                            fontWeight: 'bold', marginTop: '10px'
                        }}>
                            Реєстрація
                        </Link>
                    </>
                )}
            </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}

export default Navbar