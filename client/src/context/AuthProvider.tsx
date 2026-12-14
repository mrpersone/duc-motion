import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authService } from '../services/auth'
import type { LoginInput, RegisterInput, User } from '../types'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    authService
      .me()
      .then((currentUser) => {
        if (!cancelled) setUser(currentUser)
      })
      .catch(() => {
        if (!cancelled) setUser(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (input: LoginInput) => {
    const currentUser = await authService.login(input)
    setUser(currentUser)
  }, [])

  const register = useCallback(async (input: RegisterInput) => {
    const currentUser = await authService.register(input)
    setUser(currentUser)
  }, [])

  const logout = useCallback(async () => {
    await authService.logout()
    setUser(null)
  }, [])

  const handleSetUser = useCallback((currentUser: User) => {
    setUser(currentUser)
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, register, logout, setUser: handleSetUser }),
    [user, loading, login, register, logout, handleSetUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
