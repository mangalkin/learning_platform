import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

function Leaderboard() {
  const [leaders, setLeaders] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    
    if (!token) {
        navigate('/login')
        return
    }

    axios.get('http://192.168.0.247:8000/api/leaderboard/', {
        headers: { Authorization: `Bearer ${token}` }
    })
    .then(response => {
        setLeaders(response.data)
        setLoading(false)
    })
    .catch(error => {
        console.error("Помилка завантаження рейтингу:", error)
        setLoading(false)
    })
  }, [navigate])

  // Функція для визначення медалі
  const getMedal = (index) => {
    if (index === 0) return '🥇'
    if (index === 1) return '🥈'
    if (index === 2) return '🥉'
    return <span style={{ color: '#888', width: '24px', display: 'inline-block', textAlign: 'center' }}>{index + 1}</span>
  }

  if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>Завантаження рейтингу...</div>

  return (
    <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto', fontFamily: 'sans-serif', color: '#333' }}>
      
      {/* Навігація */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <Link to="/" style={{ textDecoration: 'none', color: '#2575fc', fontWeight: 'bold' }}>← На головну</Link>
        <Link to="/profile" style={{ textDecoration: 'none', color: '#6a11cb', fontWeight: 'bold' }}>Мій профіль 👤</Link>
      </div>

      <h1 style={{ textAlign: 'center', color: '#2d2d2d', marginBottom: '40px' }}>🏆 Рейтинг студентів</h1>

      <div style={{ background: '#fff', borderRadius: '15px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
        {/* Заголовок таблиці */}
        <div style={{ display: 'flex', padding: '15px 30px', background: '#f8f9fa', borderBottom: '2px solid #eee', fontWeight: 'bold', color: '#555' }}>
            <div style={{ width: '15%' }}>Місце</div>
            <div style={{ width: '60%' }}>Студент</div>
            <div style={{ width: '25%', textAlign: 'center' }}>Вирішено задач</div>
        </div>

        {/* Список лідерів */}
        {leaders.length === 0 ? (
            <div style={{ padding: '30px', textAlign: 'center', color: '#888' }}>Поки що немає вирішених задач. Будь першим!</div>
        ) : (
            leaders.map((user, index) => (
                <div 
                    key={user.id} 
                    style={{ 
                        display: 'flex', 
                        padding: '20px 30px', 
                        borderBottom: '1px solid #eee',
                        alignItems: 'center',
                        background: index % 2 === 0 ? '#fff' : '#fafafa', // Зебра-стиль
                        transition: 'background 0.2s'
                    }}
                >
                    <div style={{ width: '15%', fontSize: '1.5rem' }}>
                        {getMedal(index)}
                    </div>
                    <div style={{ width: '60%', fontWeight: index < 3 ? 'bold' : 'normal', fontSize: '1.1rem' }}>
                        {user.username}
                    </div>
                    <div style={{ width: '25%', textAlign: 'center', fontWeight: 'bold', color: '#28a745', fontSize: '1.2rem' }}>
                        {user.solved_count}
                    </div>
                </div>
            ))
        )}
      </div>
    </div>
  )
}

export default Leaderboard