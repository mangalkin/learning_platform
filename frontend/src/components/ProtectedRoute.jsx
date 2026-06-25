import { Navigate } from 'react-router-dom'

function ProtectedRoute({ children }) {
  // Перевіряємо, чи є токен доступу в пам'яті браузера
  const isAuthenticated = !!localStorage.getItem('access_token')

  // Якщо користувач не увійшов, перенаправляємо на сторінку /login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Якщо все добре, пропускаємо його до сторінки (children)
  return children
}

export default ProtectedRoute