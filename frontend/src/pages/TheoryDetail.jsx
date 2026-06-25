import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import { motion } from 'framer-motion'
import CommentsSection from '../components/CommentsSection'

function TheoryDetail() {
  const { id } = useParams()
  const [topic, setTopic] = useState(null)
  const [loading, setLoading] = useState(true)

  // ✨ Додаємо перевірку на мобільний
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    axios.get(`http://192.168.0.247:8000/api/topics/${id}/`)
      .then(res => { setTopic(res.data); setLoading(false) })
      .catch(err => { console.error(err); setLoading(false) })
  }, [id])

  if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>Завантаження лекції... ⏳</div>
  if (!topic) return <div style={{ textAlign: 'center', marginTop: '50px' }}>Тему не знайдено 😢</div>

  return (
    <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{ padding: isMobile ? '20px 10px' : '40px 20px', maxWidth: '800px', margin: '0 auto', fontFamily: 'sans-serif', boxSizing: 'border-box', width: '100%', overflowX: 'hidden' }}
    >
      <Link to="/theory" style={{ display: 'inline-block', marginBottom: '20px', color: '#2575fc', textDecoration: 'none', fontWeight: 'bold' }}>
        ⬅ Повернутися до списку тем
      </Link>

      <div style={{ background: 'var(--bg-panel, #fff)', padding: 'clamp(20px, 5vw, 50px)', borderRadius: '20px', boxShadow: '0 10px 40px rgba(0,0,0,0.05)', boxSizing: 'border-box', width: '100%' }}>
        <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', margin: '0 0 20px 0', borderBottom: '3px solid #6a11cb', paddingBottom: '15px', display: 'inline-block' }}>
            {topic.title}
        </h1>
        
        <div style={{ fontSize: '1.15rem', lineHeight: '1.8', color: '#444', marginTop: '30px', whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>
            {topic.theory ? topic.theory : "Лекція ще не додана. Викладач скоро заповнить цей розділ!"}
        </div>

        <div style={{ marginTop: '50px', textAlign: 'center', width: '100%', boxSizing: 'border-box' }}>
            {/* ✨ Кнопка стає повністю гумовою */}
            <Link to="/tasks" style={{ 
                display: isMobile ? 'block' : 'inline-block', 
                whiteSpace: isMobile ? 'normal' : 'nowrap', 
                background: 'linear-gradient(45deg, #2575fc, #6a11cb)', 
                color: 'white', 
                textDecoration: 'none', 
                padding: '15px 30px', 
                borderRadius: '30px', 
                fontSize: '1.1rem', 
                fontWeight: 'bold', 
                boxShadow: '0 4px 15px rgba(37, 117, 252, 0.4)',
                boxSizing: 'border-box',
                width: isMobile ? '100%' : 'auto' // На телефоні на всю ширину
            }}>
                Перейти до практики 🚀
            </Link>
        </div>

        <CommentsSection topicId={topic.id} />
        
      </div>
    </motion.div>
  )
}

export default TheoryDetail