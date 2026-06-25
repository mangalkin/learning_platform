import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

function LandingPage() {
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (token) {
      navigate('/tasks')
    }
  }, [navigate])

  const features = [
    { icon: '🤖', title: 'ШІ-Рекомендації', desc: 'Алгоритм аналізує ваші успіхи та помилки, пропонуючи задачі, які підходять саме вам.' },
    { icon: '💻', title: 'Вбудований редактор', desc: 'Пишіть, тестуйте та відправляйте код на перевірку прямо у браузері. Ніяких зайвих програм.' },
    { icon: '📈', title: 'Адаптивна складність', desc: 'Система автоматично підвищує рівень складності задач, коли ви готові до нових викликів.' },
    { icon: '🏆', title: 'Рейтинг та лідери', desc: 'Змагайтеся з іншими студентами, отримуйте досягнення та ставайте найкращим на курсі.' },
    { icon: '📊', title: 'Детальна статистика', desc: 'Відстежуйте свій прогрес за допомогою наочних графіків та кругових діаграм у профілі.' },
    { icon: '🛡️', title: 'Безпека та надійність', desc: 'Ваш код, особисті дані та історія рішень надійно захищені сучасними стандартами безпеки.' }
  ]

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: 'sans-serif', overflowX: 'hidden', width: '100%', boxSizing: 'border-box' }}>
      
      {/* Головний екран (Hero Section) */}
      <div style={{ 
          flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', 
          textAlign: 'center', padding: '10vh 20px', width: '100%', boxSizing: 'border-box'
      }}>
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          style={{ width: '100%', maxWidth: '800px' }}
        >
          {/* ✨ Магія clamp: шрифт сам плавно міняється від 2rem на телефонах до 4rem на ПК */}
          <h1 style={{ 
              fontSize: 'clamp(2rem, 8vw, 4rem)', 
              margin: '0 0 20px 0', 
              background: 'linear-gradient(45deg, #2575fc, #6a11cb)', 
              WebkitBackgroundClip: 'text', 
              WebkitTextFillColor: 'transparent', 
              fontWeight: '900', 
              lineHeight: '1.2',
              wordWrap: 'break-word'
          }}>
            Розумна освітня платформа
          </h1>
          <p style={{ 
              fontSize: 'clamp(1rem, 4vw, 1.25rem)', 
              color: '#666', 
              width: '100%', 
              margin: '0 auto 40px auto', 
              lineHeight: '1.6' 
          }}>
            Вивчайте програмування легко та ефективно. Наш ШІ-ментор підлаштується під ваш рівень, а інтерактивні задачі допоможуть закріпити теорію на практиці.
          </p>
        </motion.div>

        {/* ✨ Блок кнопок: тепер вони ІДЕАЛЬНО однакові */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          style={{ 
              display: 'flex', 
              gap: '15px', 
              flexWrap: 'wrap', // Дозволяє стрибнути вниз на вузькому екрані
              width: '100%', 
              justifyContent: 'center',
              boxSizing: 'border-box'
          }}
        >
          {/* Кожна кнопка намагається зайняти 250px. Якщо не влазять дві - стають у стовпчик */}
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} style={{ flex: '1 1 200px', maxWidth: '250px' }}>
              <Link to="/register" style={{ 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60px', 
                  background: 'linear-gradient(45deg, #2575fc, #6a11cb)', color: 'white', textDecoration: 'none', 
                  borderRadius: '30px', fontSize: '1.1rem', fontWeight: 'bold', boxShadow: '0 8px 20px rgba(37, 117, 252, 0.4)',
                  boxSizing: 'border-box', padding: '0 15px', whiteSpace: 'nowrap'
              }}>
                Почати навчання 🚀
              </Link>
          </motion.div>
          
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} style={{ flex: '1 1 200px', maxWidth: '250px' }}>
              <Link to="/login" style={{ 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60px', 
                  background: 'transparent', color: '#2575fc', border: '2px solid #2575fc', boxSizing: 'border-box', 
                  textDecoration: 'none', borderRadius: '30px', fontSize: '1.1rem', fontWeight: 'bold',
                  padding: '0 15px', whiteSpace: 'nowrap'
              }}>
                Увійти
              </Link>
          </motion.div>
        </motion.div>
      </div>

      {/* Переваги платформи */}
      <div style={{ background: '#f8f9fa', padding: '10vh 20px', width: '100%', boxSizing: 'border-box' }}>
        <motion.h2 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', fontSize: 'clamp(1.8rem, 5vw, 2.8rem)', marginBottom: '50px', color: '#000', fontWeight: '900' }}
        >
            Чому обирають нас?
        </motion.h2>
        
        {/* Сітка тепер підлаштовується навіть під найменші екрани (від 260px) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '30px', maxWidth: '1100px', margin: '0 auto' }}>
          
          {features.map((feature, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }} 
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -10, boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}
              style={{ background: '#fff', padding: '40px 20px', borderRadius: '20px', textAlign: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', transition: 'transform 0.3s, box-shadow 0.3s' }}
            >
              <div style={{ fontSize: '3.5rem', marginBottom: '20px' }}>{feature.icon}</div>
              <h3 style={{ margin: '0 0 15px 0', fontSize: '1.4rem', color: '#000', fontWeight: '800' }}>{feature.title}</h3>
              <p style={{ color: '#555', lineHeight: '1.6', fontSize: '1rem' }}>{feature.desc}</p>
            </motion.div>
          ))}

        </div>
      </div>

      {/* Футер (Підвал сайту) */}
      <footer style={{ background: '#1a1a2e', color: '#e0e0e0', padding: '50px 20px', textAlign: 'center', width: '100%', boxSizing: 'border-box' }}>
        <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            style={{ 
              maxWidth: '900px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', 
              justifyContent: 'space-around', gap: '40px', textAlign: 'center' 
            }}
        >
            <div style={{ flex: '1 1 250px' }}>
                <h4 style={{ color: 'white', fontSize: '1.3rem', marginBottom: '20px', borderBottom: '2px solid #2575fc', display: 'inline-block', paddingBottom: '5px' }}>Контактна інформація</h4>
                <p style={{ margin: '10px 0', fontSize: '1.1rem' }}>📞 Телефон: +38 (050) 123-45-67</p>
                <p style={{ margin: '10px 0', fontSize: '1.1rem' }}>📧 Email: support@python-mentor.ua</p>
                <p style={{ margin: '10px 0', fontSize: '1.1rem' }}>📍 Адреса: Україна, м. Суми</p>
            </div>
            
            <div style={{ flex: '1 1 250px' }}>
                <h4 style={{ color: 'white', fontSize: '1.3rem', marginBottom: '20px', borderBottom: '2px solid #6a11cb', display: 'inline-block', paddingBottom: '5px' }}>Про проєкт</h4>
                <p style={{ margin: '10px 0', fontSize: '1.1rem' }}>Розроблено як дипломний проєкт.</p>
                <p style={{ margin: '10px 0', fontSize: '1.2rem', fontWeight: 'bold', color: '#f39c12' }}>Автор: Вікторія</p>
                <p style={{ margin: '15px 0 0 0', fontSize: '0.9rem', color: '#888' }}>© 2026 Всі права захищені.</p>
            </div>
        </motion.div>
      </footer>

    </div>
  )
}

export default LandingPage