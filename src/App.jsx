import { Navigate, Route, Routes } from 'react-router-dom'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import HomePage from './pages/HomePage.jsx'
import AuthPage from './pages/AuthPage.jsx'
import useAuth from './hooks/useAuth.js'
import { isSupabaseConfigured } from './lib/supabase.js'

function App() {
  const { session, loading } = useAuth()

  if (!isSupabaseConfigured) {
    return (
      <Box component="main" sx={{ p: 3 }}>
        <Alert severity="error">
          Supabase 접속 정보가 없어요. VITE_SUPABASE_URL과 VITE_SUPABASE_PUBLISHABLE_KEY를 설정해 주세요.
        </Alert>
      </Box>
    )
  }

  if (loading) {
    return (
      <Box sx={{ minHeight: '100svh', display: 'grid', placeItems: 'center' }}>
        <CircularProgress aria-label="불러오는 중" />
      </Box>
    )
  }

  return (
    <Routes>
      <Route
        path="/"
        element={session ? <HomePage key={session.user.id} user={session.user} /> : <AuthPage />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
