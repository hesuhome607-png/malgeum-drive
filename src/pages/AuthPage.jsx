import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import CloudRoundedIcon from '@mui/icons-material/CloudRounded'
import { supabase } from '../lib/supabase.js'

const MIN_PASSWORD = 6

const ERROR_MESSAGES = {
  'Invalid login credentials': '이메일 또는 비밀번호가 맞지 않아요.',
  'User already registered': '이미 가입된 이메일이에요. 로그인해 주세요.',
  'Email not confirmed': '메일함에서 가입 확인 링크를 먼저 눌러 주세요.',
}

function AuthPage() {
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)

  const isSignUp = mode === 'signup'

  const handleSubmit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setMessage(null)
    const credentials = { email: email.trim(), password }
    const { data, error } = isSignUp
      ? await supabase.auth.signUp({
          ...credentials,
          options: { emailRedirectTo: window.location.origin + import.meta.env.BASE_URL },
        })
      : await supabase.auth.signInWithPassword(credentials)
    setBusy(false)
    if (error) {
      setMessage({ severity: 'error', text: ERROR_MESSAGES[error.message] ?? error.message })
      return
    }
    // 이메일 확인을 켜 둔 프로젝트는 가입 직후 세션이 없다.
    if (isSignUp && !data.session) {
      setMessage({ severity: 'success', text: '가입 확인 메일을 보냈어요. 메일의 링크를 누른 뒤 로그인해 주세요.' })
    }
  }

  return (
    <Box
      component="main"
      sx={{
        minHeight: '100svh',
        display: 'grid',
        placeItems: 'center',
        px: 2,
        py: 4,
        bgcolor: 'background.default',
      }}
    >
      <Card variant="outlined" sx={{ width: '100%', maxWidth: 420, borderRadius: 4, p: { xs: 3, sm: 4 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <Box
            aria-hidden
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              display: 'grid',
              placeItems: 'center',
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
            }}
          >
            <CloudRoundedIcon />
          </Box>
          <Typography variant="h1" component="h1" sx={{ fontSize: '1.5rem' }}>
            맑음드라이브
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          로그인하면 올린 파일을 어디서든 다시 열고 내려받을 수 있어요.
        </Typography>

        <Tabs
          value={mode}
          onChange={(_event, value) => {
            setMode(value)
            setMessage(null)
          }}
          variant="fullWidth"
          sx={{ mb: 2 }}
        >
          <Tab value="signin" label="로그인" />
          <Tab value="signup" label="회원가입" />
        </Tabs>

        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'grid', gap: 2 }}>
          <TextField
            label="이메일"
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <TextField
            label="비밀번호"
            type="password"
            name="password"
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            required
            slotProps={{ htmlInput: { minLength: MIN_PASSWORD } }}
            helperText={isSignUp ? `${MIN_PASSWORD}자 이상 입력해 주세요.` : undefined}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {message && (
            <Alert severity={message.severity} role={message.severity === 'error' ? 'alert' : 'status'}>
              {message.text}
            </Alert>
          )}
          <Button type="submit" variant="contained" size="large" disabled={busy}>
            {busy ? '잠시만요…' : isSignUp ? '가입하기' : '로그인'}
          </Button>
        </Box>
      </Card>
    </Box>
  )
}

export default AuthPage
