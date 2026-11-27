import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'

// 로그인 화면 없이 브라우저마다 익명 계정을 하나 만들어 쓴다.
// StrictMode에서 effect가 두 번 실행돼도 계정이 두 개 생기지 않도록 요청을 공유한다.
let sessionRequest = null

function ensureSession() {
  sessionRequest ??= supabase.auth.getSession().then(async ({ data, error }) => {
    if (error) throw error
    if (data.session) return data.session
    const result = await supabase.auth.signInAnonymously()
    if (result.error) throw result.error
    return result.data.session
  })
  return sessionRequest
}

export default function useAuth() {
  const [session, setSession] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!supabase) return undefined
    let ignore = false
    ensureSession()
      .then((nextSession) => {
        if (!ignore) setSession(nextSession)
      })
      .catch((sessionError) => {
        sessionRequest = null
        if (!ignore) setError(sessionError.message)
      })
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (nextSession) setSession(nextSession)
    })
    return () => {
      ignore = true
      data.subscription.unsubscribe()
    }
  }, [])

  return { session, error }
}
