import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { motion } from 'framer-motion'

function TheoryList() {
  const [topics, setTopics] = useState([])
  const [languages, setLanguages] = useState([])
  const [selectedLang, setSelectedLang] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Завантажуємо список мов для фільтра
    axios.get('http://192.168.0.247:8000/api/languages/')
      .then(res => setLanguages(res.data))
      .catch(err => console.error(err))
  }, [])

  useEffect(() => {
    setLoading(true)
    let url = 'http://192.168.0.247:8000/api/topics/'
    if (selectedLang) url += `?language=${selectedLang}`

    axios.get(url)
      .then(res => { setTopics(res.data); setLoading(false) })
      .catch(err => { console.error(err); setLoading(false) })
  }, [selectedLang])

  return (
    <div style={{ padding: '20px', maxWidth: '900px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '30px', fontSize: '2.5rem' }}>📖 Бібліотека знань</h1>

      {/* Фільтр по мові */}
      <div style={{ display: 'flex', gap: '20px', marginBottom: '40px', background: 'var(--bg-panel, #fff)', padding: '20px', borderRadius: '15px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <label style={{ fontWeight: 'bold', marginBottom: '10px' }}>Мова програмування:</label>
          <select 
            value={selectedLang} 
            onChange={(e) => setSelectedLang(e.target.value)} 
            style={{ padding: '12px', borderRadius: '10px', border: '1px solid #ddd', fontSize: '1rem', outline: 'none' }}
          >
            <option value="">🌐 Всі мови</option>
            {languages.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </div>
      </div>

      {/* Список тем */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
        {loading ? <div style={{ textAlign: 'center', width: '100%' }}>Завантаження... ⏳</div> : 
         topics.length === 0 ? <div style={{ textAlign: 'center', width: '100%', color: '#888' }}>Тем не знайдено</div> : (
          topics.map((topic, index) => (
            <motion.div 
                key={topic.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                whileHover={{ y: -5, boxShadow: '0 10px 20px rgba(0,0,0,0.1)' }}
                style={{ background: 'var(--bg-panel, #fff)', padding: '25px', borderRadius: '15px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderTop: '4px solid #6a11cb' }}
            >
              <div>
                <h3 style={{ margin: '0 0 10px 0', fontSize: '1.4rem' }}>{topic.title}</h3>
                <p style={{ color: '#666', fontSize: '0.95rem', lineHeight: '1.5' }}>
                  {topic.description ? topic.description.substring(0, 80) + '...' : 'Детальний розбір теми та приклади коду.'}
                </p>
              </div>
              <Link to={`/theory/${topic.id}`} style={{ marginTop: '20px', display: 'inline-block', textAlign: 'center', background: '#f0f4ff', color: '#2575fc', padding: '10px 15px', borderRadius: '10px', textDecoration: 'none', fontWeight: 'bold', transition: '0.2s' }}>
                Читати лекцію ➡️
              </Link>
            </motion.div>
          ))
        )}
      </div>
    </div>
  )
}

export default TheoryList