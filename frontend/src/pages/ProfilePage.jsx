import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { motion } from 'framer-motion'
import { toast } from 'react-hot-toast'

function Profile() {
  const [profile, setProfile] = useState(null)
  const navigate = useNavigate()

  // Дані для графіка (можна буде замінити на реальні з бекенду)
  const statsData = [
    { name: 'Легкі', value: 8, color: '#28a745' }, // Зелений
    { name: 'Середні', value: 4, color: '#ffc107' }, // Жовтий
    { name: 'Складні', value: 1, color: '#dc3545' }, // Червоний
  ]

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

  return (
    <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        style={{ padding: '40px', maxWidth: '800px', margin: '0 auto', fontFamily: 'sans-serif' }}
    >
      <div style={{ background: 'var(--bg-panel, #fff)', borderRadius: '20px', padding: '40px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '30px', borderBottom: '2px solid #eee', paddingBottom: '30px', marginBottom: '30px' }}>
          <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'linear-gradient(45deg, #2575fc, #6a11cb)', color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '3rem', fontWeight: 'bold', boxShadow: '0 4px 15px rgba(106, 17, 203, 0.4)' }}>
            {profile.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 style={{ margin: '0 0 10px 0', fontSize: '2.5rem' }}>{profile.username}</h1>
            <p style={{ margin: 0, color: '#888', fontSize: '1.2rem' }}>📧 {profile.email}</p>
          </div>
        </div>

        <h2 style={{ textAlign: 'center', marginBottom: '30px' }}>📊 Твоя статистика навчання</h2>

        {/* БЛОК З ГРАФІКОМ */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center', justifyContent: 'center' }}>
            
            {/* Круговий графік (Recharts) */}
            <div style={{ width: '300px', height: '300px' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie 
                            data={statsData} 
                            cx="50%" cy="50%" 
                            innerRadius={70} // Робить з пирога "бублик"
                            outerRadius={100} 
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

            {/* Текстова статистика */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {statsData.map(stat => (
                    <div key={stat.name} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.2rem' }}>
                        <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: stat.color }}></div>
                        <strong>{stat.name}:</strong> {stat.value} задач
                    </div>
                ))}
                <div style={{ marginTop: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '10px', textAlign: 'center' }}>
                    <div style={{ fontSize: '1rem', color: '#666' }}>Всього вирішено:</div>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#2575fc' }}>
                        {statsData.reduce((acc, curr) => acc + curr.value, 0)}
                    </div>
                </div>
            </div>

        </div>
      </div>
    </motion.div>
  )
}

export default Profile