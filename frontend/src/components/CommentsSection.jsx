import { useState, useEffect } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { toast } from 'react-hot-toast'

function CommentsSection({ taskId, topicId }) {
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(true)

  // ✨ Додаємо стан для мобільних пристроїв
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const fetchComments = () => {
    let url = 'http://192.168.0.247:8000/api/comments/?'
    if (taskId) url += `task=${taskId}`
    if (topicId) url += `topic=${topicId}`

    axios.get(url)
      .then(res => {
        setComments(res.data)
        setLoading(false)
      })
      .catch(err => {
        console.error("Помилка завантаження коментарів:", err)
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchComments()
  }, [taskId, topicId])

  const handleSubmit = (e) => {
    e.preventDefault()
    
    const trimmedComment = newComment.trim()
    
    if (!trimmedComment) {
      toast.error('Коментар не може бути порожнім! ✍️')
      return
    }
    
    if (trimmedComment.length > 1000) {
      toast.error('Коментар занадто довгий! Максимум 1000 символів. 🛑')
      return
    }

    if (trimmedComment.includes('<script>') || trimmedComment.includes('javascript:')) {
      toast.error('Використання скриптів заборонено системою безпеки! 🛡️')
      setNewComment('') 
      return
    }

    const token = localStorage.getItem('access_token')
    if (!token) {
      toast.error('Тільки авторизовані користувачі можуть залишати коментарі 🔒')
      return
    }

    const payload = { text: trimmedComment }
    if (taskId) payload.task = taskId
    if (topicId) payload.topic = topicId

    axios.post('http://192.168.0.247:8000/api/comments/', payload, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(() => {
      toast.success('Коментар успішно додано! ✅')
      setNewComment('')
      fetchComments() 
    })
    .catch(err => {
      console.error(err)
      if (err.response && err.response.status === 401) {
        toast.error('Ваша сесія закінчилася. Будь ласка, перезайдіть в акаунт 🔄')
      } else {
        toast.error('Помилка при відправці коментаря ❌')
      }
    })
  }

  return (
    // ✨ Додаємо boxSizing і 100% ширину
    <div style={{ marginTop: '50px', borderTop: '2px solid #eee', paddingTop: '30px', width: '100%', boxSizing: 'border-box' }}>
      <h3 style={{ marginBottom: '20px', fontSize: '1.5rem' }}>💬 Обговорення</h3>

      {/* ✨ Форма тепер стає в колонку на телефоні */}
      <form onSubmit={handleSubmit} style={{ 
          marginBottom: '30px', 
          display: 'flex', 
          flexDirection: isMobile ? 'column' : 'row', 
          gap: '15px',
          width: '100%',
          boxSizing: 'border-box'
      }}>
        <input 
          type="text" 
          placeholder="Напишіть своє запитання або думку..." 
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          style={{ 
            flex: 1, 
            padding: '15px', 
            borderRadius: '12px', 
            border: '1px solid #ddd', 
            fontSize: '1rem', 
            background: '#f8f9fa', 
            color: '#000000', 
            outline: 'none',
            width: '100%',
            boxSizing: 'border-box'
          }}
        />
        <button 
          type="submit" 
          disabled={!newComment.trim()}
          style={{ 
            padding: '15px 30px', 
            background: newComment.trim() ? 'linear-gradient(45deg, #2575fc, #6a11cb)' : '#ccc', 
            color: 'white', 
            border: 'none', 
            borderRadius: '12px', 
            fontWeight: 'bold', 
            cursor: newComment.trim() ? 'pointer' : 'not-allowed',
            transition: '0.3s',
            width: isMobile ? '100%' : 'auto', // ✨ Кнопка на всю ширину на телефоні
            boxSizing: 'border-box'
          }}
        >
          Відправити
        </button>
      </form>

      {/* Список коментарів */}
      {loading ? (
        <div style={{ textAlign: 'center', color: '#888' }}>Завантаження коментарів... ⏳</div>
      ) : comments.length === 0 ? (
        <div style={{ textAlign: 'center', color: '#888', padding: '20px', background: '#f8f9fa', borderRadius: '12px' }}>
          Поки що немає коментарів. Будьте першим! ✨
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {comments.map((comment, index) => (
            <motion.div 
              key={comment.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              style={{ background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', display: 'flex', gap: '15px', wordWrap: 'break-word', boxSizing: 'border-box', overflowWrap: 'anywhere' }} // ✨ Додали перенос слів
            >
              <div style={{ width: '45px', height: '45px', borderRadius: '50%', background: 'linear-gradient(45deg, #2575fc, #6a11cb)', color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', fontSize: '1.2rem', flexShrink: 0 }}>
                {comment.username ? comment.username.charAt(0).toUpperCase() : 'U'}
              </div>
              <div style={{ width: '100%', minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '5px', flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 'bold', fontSize: '1.1rem', color: '#000000' }}>{comment.username}</span>
                  <span style={{ fontSize: '0.85rem', color: '#888' }}>
                    {new Date(comment.created_at).toLocaleDateString('uk-UA', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div style={{ color: '#000000', lineHeight: '1.5', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                  {comment.text}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}

export default CommentsSection