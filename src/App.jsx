import { Navigate, Route, Routes } from 'react-router-dom'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import HomePage from './pages/HomePage.jsx'
import useAuth from './hooks/useAuth.js'
import { isSupabaseConfigured } from './lib/supabase.js'

function App() {
  const { session, error } = useAuth()

  if (!isSupabaseConfigured || error) {
    return (
      <Box component="main" sx={{ p: 3 }}>
        <Alert
          severity="error"
          action={
            error && (
              <Button color="inherit" size="small" onClick={() => window.location.reload()}>
                다시 시도
              </Button>
            )
          }
        >
          {error
            ? `드라이브에 연결하지 못했어요. (${error})`
            : 'Supabase 접속 정보가 없어요. VITE_SUPABASE_URL과 VITE_SUPABASE_PUBLISHABLE_KEY를 설정해 주세요.'}
        </Alert>
      </Box>
    )
  }

  if (!session) {
    return (
      <Box sx={{ minHeight: '100svh', display: 'grid', placeItems: 'center' }}>
        <CircularProgress aria-label="드라이브 연결 중" />
      </Box>
    )
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage key={session.user.id} user={session.user} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
