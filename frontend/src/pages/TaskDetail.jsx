import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import Editor from '@monaco-editor/react'
import { toast } from 'react-hot-toast'
import CommentsSection from '../components/CommentsSection'

function TaskDetail() {
  const { id } = useParams()
  const [task, setTask] = useState(null)
  
  const [code, setCode] = useState("# Пиши свій код тут\nprint('Hello, World!')")
  const [submissionStatus, setSubmissionStatus] = useState(null)
  const [aiExplanation, setAiExplanation] = useState('')
  const [loadingAI, setLoadingAI] = useState(false)

  // ✨ Додаємо стан для мобільних пристроїв
  const [isMobile, setIsMobile] = useState(window.innerWidth < 992)

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 992)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    axios.get(`http://192.168.0.247:8000/api/tasks/${id}/`)
      .then(response => setTask(response.data))
      .catch(error => console.error(error))
  }, [id])

  const handleAskAI = () => {
    setLoadingAI(true)
    setAiExplanation('')
    
    const token = localStorage.getItem('access_token')
    
    axios.post('http://192.168.0.247:8000/api/ai-help/', {
      code: code,
      error_log: submissionStatus,
      task_title: task.title
    }, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(response => {
      setAiExplanation(response.data.explanation)
      setLoadingAI(false)
    })
    .catch(error => {
      console.error(error)
      setAiExplanation('Вибач, ШІ зараз не може відповісти. Перевір консоль.')
      setLoadingAI(false)
    })
  }

  const handleSubmit = () => {
    const token = localStorage.getItem('access_token')
    
    if (!token) {
        toast.error("Будь ласка, увійдіть у систему, щоб відправляти рішення! 🔒")
        return
    }

    setSubmissionStatus('⏳ Перевірка...')
    setAiExplanation('')
    
    const submissionData = {
      task: id,     
      language: 1,  
      code: code,   
      status: 'pending' 
    }

    const config = {
        headers: { Authorization: `Bearer ${token}` }
    }

    axios.post('http://192.168.0.247:8000/api/submissions/', submissionData, config)
      .then(response => {
        const result = response.data
        if (result.status === 'accepted') {
            setSubmissionStatus('✅ Прийнято! Всі тести пройдено.')
            toast.success('Задачу вирішено правильно! 🎉')
        } else if (result.status === 'wrong_answer') {
            setSubmissionStatus(`❌ Неправильна відповідь.\n${result.error_log || ''}`)
            toast.error('Є помилка. Спробуй ще раз! 🤔')
        } else if (result.status === 'compilation_error') {
            setSubmissionStatus(`⚠️ Помилка в коді:\n${result.error_log || ''}`)
            toast.error('Код не компілюється 🛠️')
        } else {
            setSubmissionStatus(`❌ Статус: ${result.status}`)
        }
      })
      .catch(error => {
        console.error(error)
        if (error.response && error.response.status === 401) {
            setSubmissionStatus('❌ Сесія закінчилася. Будь ласка, увійдіть знову.')
        } else {
            setSubmissionStatus('❌ Помилка відправки')
        }
      })
  }

  const handleEditorDidMount = (editor, monaco) => {
    editor.onKeyDown((e) => {
      const isPaste = (e.ctrlKey || e.metaKey) && e.keyCode === monaco.KeyCode.KeyV;
      const isCopy = (e.ctrlKey || e.metaKey) && e.keyCode === monaco.KeyCode.KeyC;
      const isCut = (e.ctrlKey || e.metaKey) && e.keyCode === monaco.KeyCode.KeyX;

      if (isPaste || isCopy || isCut) {
        e.preventDefault();
        e.stopPropagation();
        if (isPaste) toast.error('🚫 Вставлення заборонено! Тільки ручками 😉');
        if (isCopy) toast.error('🚫 Копіювання коду заборонено!');
        if (isCut) toast.error('🚫 Вирізання заборонено!');
      }
    });
  };

  if (!task) return <div style={{ padding: '20px' }}>Завантаження... ⏳</div>
  
  return (
    // ✨ Головний контейнер: змінює напрямок на колонку для телефонів
    <div style={{ 
        display: 'flex', 
        flexDirection: isMobile ? 'column' : 'row',
        minHeight: isMobile ? 'auto' : 'calc(100vh - 70px)' // Віднімаємо приблизну висоту Navbar
    }}>
      
      {/* ЛІВА ЧАСТИНА: Умова, Результат та Коментарі */}
      <div style={{ 
          width: isMobile ? '100%' : '40%', 
          padding: '20px', 
          borderRight: isMobile ? 'none' : '1px solid #ccc',
          borderBottom: isMobile ? '1px solid #ccc' : 'none', 
          overflowY: isMobile ? 'visible' : 'auto', 
          maxHeight: isMobile ? 'none' : 'calc(100vh - 70px)', // На ПК скролиться окремо
          textAlign: 'left',
          boxSizing: 'border-box'
      }}>
        <Link to="/tasks" style={{ textDecoration: 'none', color: '#2575fc', fontWeight: 'bold' }}>← Назад до задач</Link>
        <h1 style={{ marginTop: '15px' }}>{task.title}</h1>
        <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', wordWrap: 'break-word' }}>{task.description}</p>
        
        <div style={{ marginTop: '20px', background: 'var(--bg-panel, #f9f9f9)', color: '#333', padding: '15px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <p style={{margin: '5px 0'}}><strong>Складність:</strong> {task.difficulty}</p>
            <p style={{margin: '5px 0'}}><strong>Ліміт часу:</strong> {task.time_limit} с</p>
        </div>

        {submissionStatus && (
            <div style={{ 
                marginTop: '20px', 
                padding: '15px', 
                background: submissionStatus.includes('✅') ? '#d4edda' : '#f8d7da', 
                color: submissionStatus.includes('✅') ? '#155724' : '#721c24',
                borderRadius: '10px',
                whiteSpace: 'pre-wrap', 
                fontFamily: 'monospace',
                fontSize: '0.9rem',
                border: '1px solid rgba(0,0,0,0.1)',
                wordWrap: 'break-word'
            }}>
                <strong style={{ color: 'inherit' }}>Результат:</strong><br/>
                {submissionStatus}

                {!submissionStatus.includes('✅') && !submissionStatus.includes('⏳') && (
                    <div style={{ marginTop: '15px', borderTop: '1px solid rgba(0,0,0,0.1)', paddingTop: '15px' }}>
                        <button 
                            onClick={handleAskAI} 
                            disabled={loadingAI}
                            style={{
                                background: 'linear-gradient(45deg, #6a11cb 0%, #2575fc 100%)',
                                color: 'white',
                                border: 'none',
                                padding: '10px 20px',
                                borderRadius: '25px',
                                cursor: 'pointer',
                                fontWeight: 'bold',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                boxShadow: '0 4px 15px rgba(106, 17, 203, 0.3)',
                                transition: 'transform 0.2s',
                                width: isMobile ? '100%' : 'auto', // На телефоні кнопка на всю ширину
                                justifyContent: 'center'
                            }}
                        >
                            {loadingAI ? '🤖 Думаю...' : '🤖 Поясни помилку (ШІ)'}
                        </button>
                        
                        {aiExplanation && (
                            <div style={{ marginTop: '15px', background: '#fff', padding: '15px', borderRadius: '10px', border: '1px solid #e0e0e0', color: '#333', lineHeight: '1.5' }}>
                                <strong style={{color: '#6a11cb'}}>💡 Ментор каже:</strong>
                                <p style={{ margin: '5px 0 0 0', whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>{aiExplanation}</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        )}

        <CommentsSection taskId={task.id} />

      </div>

      {/* ПРАВА ЧАСТИНА: Редактор коду */}
      <div style={{ 
          width: isMobile ? '100%' : '60%', 
          display: 'flex', 
          flexDirection: 'column',
          height: isMobile ? '70vh' : 'auto', // На телефоні редактор займає 70% висоти екрану
          minHeight: '500px', // Щоб редактор не стискався занадто сильно
          boxSizing: 'border-box'
      }}>
        
        <div style={{ flex: 1 }}>
            <Editor
                height="100%"
                defaultLanguage="python"
                defaultValue="# Пиши код тут"
                theme="vs-dark"
                value={code}
                onChange={(value) => setCode(value)}
                onMount={handleEditorDidMount} 
                options={{
                    minimap: { enabled: false },
                    fontSize: isMobile ? 14 : 16, // Менший шрифт на телефоні
                    automaticLayout: true,
                    dropIntoEditor: false, 
                    contextmenu: false,    
                    wordWrap: "on" // Переносити довгі рядки коду
                }}
            />
        </div>

        <div style={{ padding: '15px', background: '#1e1e1e', display: 'flex', justifyContent: isMobile ? 'center' : 'flex-end', borderTop: '1px solid #333' }}>
            <button 
                onClick={handleSubmit}
                style={{
                    background: '#28a745', 
                    color: 'white', 
                    border: 'none', 
                    padding: '12px 25px', 
                    fontSize: '16px', 
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    boxShadow: '0 4px 15px rgba(40, 167, 69, 0.3)',
                    width: isMobile ? '100%' : 'auto' // Велика кнопка відправки на телефоні
                }}
            >
                Запустити / Відправити 🚀
            </button>
        </div>
      </div>
    </div>
  )
}

export default TaskDetail