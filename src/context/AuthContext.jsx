import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { getAuth, clearAuth, setAuth, seedDemoData, initVersionCheck } from '../utils/storage.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [auth, setAuthState] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    initVersionCheck()
    seedDemoData()
    const current = getAuth()
    setAuthState(current)
    setLoading(false)
  }, [])

  const updateAuth = useCallback(() => {
    setAuthState(getAuth())
  }, [])

  const doLogout = useCallback(() => {
    clearAuth()
    setAuthState(null)
  }, [])

  const doLogin = useCallback((role, userData) => {
    const authObj = { role, user: userData, loginTime: Date.now() }
    setAuth(authObj)
    setAuthState(authObj)
  }, [])

  return (
    <AuthContext.Provider value={{ auth, loading, updateAuth, doLogout, doLogin }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
