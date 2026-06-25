import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { motion } from 'framer-motion'
import { toast } from 'react-hot-toast'

function Profile() {
  const [profile, setProfile] = useState(null)
  const navigate = useNavigate()

  // ✨ Додаємо стан для мобільних пристроїв
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (!token) return

    axios.get('http://192.168.0.247:8000/api/profile/', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setProfile(res.data))
    .catch(err => {
      console.error(err)
      toast.error('Помилка завантаження профілю')
    })
  }, [])

  if (!profile) return <div style={{ textAlign: 'center', marginTop: '50px' }}>Завантаження профілю... ⏳</div>

  const statsData = [
    { name: 'Легкі', value: profile.stats?.easy || 0, color: '#28a745' }, 
    { name: 'Середні', value: profile.stats?.medium || 0, color: '#ffc107' }, 
    { name: 'Складні', value: profile.stats?.hard || 0, color: '#dc3545' }, 
  ]

  const hasSolvedTasks = statsData.some(stat => stat.value > 0);

  return (
    <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        // ✨ Робимо зовнішні відступи адаптивними
        style={{ padding: isMobile ? '20px 10px' : '40px', maxWidth: '800px', margin: '0 auto', fontFamily: 'sans-serif', boxSizing: 'border-box' }}
    >
      <div style={{ background: 'var(--bg-panel, #fff)', borderRadius: '20px', padding: isMobile ? '25px 15px' : '40px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', boxSizing: 'border-box' }}>
        
        {/* ✨ БЛОК КОРИСТУВАЧА: На телефоні вишиковується у стовпчик по центру */}
        <div style={{ 
            display: 'flex', 
            flexDirection: isMobile ? 'column' : 'row', 
            alignItems: 'center', 
            justifyContent: isMobile ? 'center' : 'flex-start',
            textAlign: isMobile ? 'center' : 'left',
            gap: isMobile ? '15px' : '30px', 
            borderBottom: '2px solid #eee', 
            paddingBottom: '30px', 
            marginBottom: '30px' 
        }}>
          <div style={{ 
              width: isMobile ? '80px' : '100px', 
              height: isMobile ? '80px' : '100px', 
              borderRadius: '50%', 
              background: 'linear-gradient(45deg, #2575fc, #6a11cb)', 
              color: 'white', 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              fontSize: isMobile ? '2.5rem' : '3rem', 
              fontWeight: 'bold', 
              boxShadow: '0 4px 15px rgba(106, 17, 203, 0.4)' 
          }}>
            {profile.username.charAt(0).toUpperCase()}
          </div>
          <div style={{ width: '100%', wordWrap: 'break-word' }}>
            <h1 style={{ margin: '0 0 10px 0', fontSize: isMobile ? '2rem' : '2.5rem' }}>{profile.username}</h1>
            <p style={{ margin: 0, color: '#888', fontSize: isMobile ? '1rem' : '1.2rem' }}>📧 {profile.email}</p>
          </div>
        </div>

        <h2 style={{ textAlign: 'center', marginBottom: '30px', fontSize: isMobile ? '1.5rem' : '2rem' }}>📊 Твоя статистика навчання</h2>

        {hasSolvedTasks ? (
          <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', flexWrap: 'wrap', gap: '30px', alignItems: 'center', justifyContent: 'center' }}>
              
              {/* ✨ ГРАФІК: На телефоні стає меншим по висоті, але займає всю доступну ширину */}
              <div style={{ width: '100%', maxWidth: '300px', height: isMobile ? '250px' : '300px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                          <Pie 
                              data={statsData} 
                              cx="50%" cy="50%" 
                              innerRadius={isMobile ? 50 : 70} // Зменшили товщину бублика для телефонів
                              outerRadius={isMobile ? 80 : 100} 
                              paddingAngle={5} 
                              dataKey="value"
                          >
                              {statsData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                          </Pie>
                          <Tooltip />
                          <Legend verticalAlign="bottom" height={36}/>
                      </PieChart>
                  </ResponsiveContainer>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', width: isMobile ? '100%' : 'auto' }}>
                  {statsData.map(stat => (
                      <div key={stat.name} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.2rem' }}>
                          <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: stat.color }}></div>
                          <strong>{stat.name}:</strong> {stat.value} задач
                      </div>
                  ))}
                  <div style={{ marginTop: '20px', padding: '15px', background: 'var(--bg-panel, #f8f9fa)', borderRadius: '10px', textAlign: 'center', border: '1px solid #eee' }}>
                      <div style={{ fontSize: '1rem', color: '#666' }}>Всього вирішено:</div>
                      <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#2575fc' }}>
                          {profile.solved_count}
                      </div>
                  </div>
              </div>

          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '30px', background: 'var(--bg-panel, #f8f9fa)', borderRadius: '15px', color: '#666', border: '1px solid #eee' }}>
            <p style={{ fontSize: '1.2rem', marginBottom: '15px' }}>Ти ще не вирішив жодної задачі. 📚</p>
            <p>Перейди до розділу "Задачі", щоб почати своє навчання!</p>
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default Profile