import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { motion } from 'framer-motion'

function TaskList() {
  const [tasks, setTasks] = useState([])
  const [topics, setTopics] = useState([])
  
  const [recommendations, setRecommendations] = useState([])
  const [loadingRecs, setLoadingRecs] = useState(false)
  
  const [difficulty, setDifficulty] = useState('')
  const [topic, setTopic] = useState('')
  const [loading, setLoading] = useState(true)

  const token = localStorage.getItem('access_token')

  // ✨ Додаємо стан для відстеження мобільного екрану
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    axios.get('http://192.168.0.247:8000/api/topics/')
      .then(res => setTopics(res.data))
      .catch(err => console.error("Помилка завантаження тем:", err))

    if (token) {
        setLoadingRecs(true)
        axios.get('http://192.168.0.247:8000/api/recommendations/', {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then(res => {
            setRecommendations(res.data)
            setLoadingRecs(false)
        })
        .catch(err => {
            console.error("Помилка завантаження рекомендацій:", err)
            setLoadingRecs(false)
        })
    }
  }, [token])

  useEffect(() => {
    setLoading(true)
    let url = 'http://192.168.0.247:8000/api/tasks/?'
    if (difficulty) url += `difficulty=${difficulty}&`
    if (topic) url += `topic=${topic}`

    axios.get(url)
      .then(response => {
        setTasks(response.data)
        setLoading(false)
      })
      .catch(error => {
        console.error("Помилка завантаження задач:", error)
        setLoading(false)
      })
  }, [difficulty, topic])

  return (
    // ✨ Додано boxSizing: 'border-box' та width: '100%' щоб не вилазило за екран
    <div style={{ padding: '20px', maxWidth: '900px', margin: '0 auto', fontFamily: 'sans-serif', width: '100%', boxSizing: 'border-box' }}>
      
      {/* РЕКОМЕНДАЦІЇ */}
      {token && recommendations.length > 0 && (
        <div style={{ marginBottom: '40px' }}>
            <h2 style={{ color: '#6a11cb', display: 'flex', alignItems: 'center', gap: '10px', fontSize: isMobile ? '1.5rem' : '2rem' }}>
                ✨ Рекомендовано для тебе
            </h2>
            <p style={{ color: '#666', marginTop: '-10px', marginBottom: '20px' }}>
                ШІ проаналізував твій прогрес і підібрав ці задачі:
            </p>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                {loadingRecs ? (
                    <div>Аналізуємо прогрес... 🤖</div>
                ) : (
                    recommendations.map((task, index) => (
                        <motion.div 
                            key={`rec-${task.id}`} 
                            initial={{ opacity: 0, y: 30 }} 
                            animate={{ opacity: 1, y: 0 }} 
                            transition={{ duration: 0.4, delay: index * 0.15 }}
                            whileHover={!isMobile ? { scale: 1.03 } : {}}
                            style={{ 
                                background: 'linear-gradient(135deg, #f6f8fd 0%, #f1f5f9 100%)',
                                border: '2px solid #e2e8f0',
                                borderRadius: '15px', 
                                padding: '20px',
                                boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
                                position: 'relative',
                                overflow: 'hidden'
                        }}>
                            <div style={{ position: 'absolute', top: '-10px', right: '-10px', fontSize: '3rem', opacity: '0.1' }}>🎯</div>
                            <h3 style={{ margin: '0 0 10px 0', color: '#2d2d2d', fontSize: '1.2rem' }}>{task.title}</h3>
                            <div style={{ marginBottom: '20px' }}>
                                <span style={{ 
                                    background: task.difficulty === 'easy' ? '#d4edda' : task.difficulty === 'medium' ? '#fff3cd' : '#f8d7da',
                                    color: task.difficulty === 'easy' ? '#155724' : task.difficulty === 'medium' ? '#856404' : '#721c24',
                                    padding: '4px 10px', borderRadius: '15px', fontSize: '0.8rem', fontWeight: 'bold'
                                }}>
                                    {task.difficulty.toUpperCase()}
                                </span>
                            </div>
                            <Link to={`/task/${task.id}`} style={{ 
                                display: 'block', textAlign: 'center', background: '#2d2d2d', color: 'white', 
                                textDecoration: 'none', padding: '10px', borderRadius: '8px', fontWeight: 'bold',
                                transition: 'background 0.2s'
                            }}>
                                Почати 🚀
                            </Link>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
      )}

      {token && <hr style={{ border: '0', borderTop: '2px dashed #eee', margin: '40px 0' }} />}

      <h2 style={{ marginBottom: '20px', fontSize: isMobile ? '1.5rem' : '2rem' }}>📚 Всі доступні задачі</h2>

      {/* ✨ ПАНЕЛЬ ФІЛЬТРІВ: Тепер адаптивна! */}
      <div style={{ 
          display: 'flex', 
          flexDirection: isMobile ? 'column' : 'row', // На телефоні один під одним
          gap: '20px', 
          marginBottom: '30px', 
          background: 'var(--bg-panel, #fff)', 
          padding: '20px', 
          borderRadius: '10px', 
          boxShadow: '0 4px 15px rgba(0,0,0,0.05)' 
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <label style={{ fontWeight: 'bold', marginBottom: '8px', color: '#555' }}>Тема:</label>
          <select value={topic} onChange={(e) => setTopic(e.target.value)} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '1rem', cursor: 'pointer', width: '100%' }}>
            <option value="">Всі теми</option>
            {topics.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <label style={{ fontWeight: 'bold', marginBottom: '8px', color: '#555' }}>Складність:</label>
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '1rem', cursor: 'pointer', width: '100%' }}>
            <option value="">Будь-яка</option>
            <option value="easy">🟩 Легка (Easy)</option>
            <option value="medium">🟨 Середня (Medium)</option>
            <option value="hard">🟥 Складна (Hard)</option>
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: isMobile ? 'stretch' : 'flex-end' }}>
          <button onClick={() => { setDifficulty(''); setTopic(''); }} disabled={!difficulty && !topic} style={{ padding: '10px 20px', background: (!difficulty && !topic) ? '#e9ecef' : '#6c757d', color: (!difficulty && !topic) ? '#adb5bd' : 'white', border: 'none', borderRadius: '8px', cursor: (!difficulty && !topic) ? 'default' : 'pointer', fontWeight: 'bold', transition: '0.3s', width: isMobile ? '100%' : 'auto' }}>
            Скинути ✖
          </button>
        </div>
      </div>

      {/* СПИСОК ЗАДАЧ */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {loading ? (
            <div style={{ textAlign: 'center', padding: '20px', color: '#888' }}>Завантаження... ⏳</div>
        ) : tasks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', background: '#f8f9fa', borderRadius: '10px', color: '#888' }}>
            Задач з такими параметрами не знайдено 😢
          </div>
        ) : (
          tasks.map((task, index) => (
            <motion.div 
                key={`all-${task.id}`} 
                initial={{ opacity: 0, x: -50 }} 
                animate={{ opacity: 1, x: 0 }} 
                transition={{ duration: 0.3, delay: index * 0.05 }}
                whileHover={!isMobile ? { x: 10 } : {}}
                style={{ 
                    padding: '20px', 
                    background: 'var(--bg-panel, #fff)', 
                    borderRadius: '10px', 
                    display: 'flex', 
                    flexDirection: isMobile ? 'column' : 'row', // ✨ Адаптивний напрямок картки
                    justifyContent: 'space-between', 
                    alignItems: isMobile ? 'flex-start' : 'center', 
                    gap: isMobile ? '15px' : '0',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)', 
                    borderLeft: `5px solid ${task.difficulty === 'easy' ? '#28a745' : task.difficulty === 'medium' ? '#ffc107' : '#dc3545'}` 
                }}
            >
              <div style={{ width: '100%' }}>
                <h3 style={{ margin: '0 0 10px 0', color: 'var(--text-color, #2d2d2d)' }}>{task.title}</h3>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ background: task.difficulty === 'easy' ? '#d4edda' : task.difficulty === 'medium' ? '#fff3cd' : '#f8d7da', color: task.difficulty === 'easy' ? '#155724' : task.difficulty === 'medium' ? '#856404' : '#721c24', padding: '4px 10px', borderRadius: '15px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                        {task.difficulty.toUpperCase()}
                    </span>
                    <span style={{ color: '#888', fontSize: '0.9rem' }}>⏱ {task.time_limit} сек</span>
                </div>
              </div>
              <Link to={`/task/${task.id}`} style={{ 
                  background: 'linear-gradient(45deg, #2575fc, #6a11cb)', 
                  color: 'white', 
                  textDecoration: 'none', 
                  padding: '10px 20px', 
                  borderRadius: '25px', 
                  fontWeight: 'bold', 
                  boxShadow: '0 4px 10px rgba(37, 117, 252, 0.3)', 
                  transition: 'transform 0.2s',
                  width: isMobile ? '100%' : 'auto', // ✨ Кнопка розтягується на телефоні
                  textAlign: 'center',
                  boxSizing: 'border-box'
              }}>
                Вирішувати 🚀
              </Link>
            </motion.div>
          ))
        )}
      </div>
    </div>
  )
}

export default TaskList