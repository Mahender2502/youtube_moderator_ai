import React, { createContext, useContext, useMemo, useState } from 'react'
import { clearSession as clearLocalSession, getSession as getLocalSession, setSession as setLocalSession } from './session'

const SessionContext = createContext(null)

export function SessionProvider({ children }) {
  const [session, setSessionState] = useState(() => getLocalSession())

  const setSession = (next) => {
    setLocalSession(next)
    setSessionState(next)
  }

  const clearSession = () => {
    clearLocalSession()
    setSessionState(null)
  }

  const value = useMemo(
    () => ({
      session,
      setSession,
      clearSession
    }),
    [session]
  )

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession() {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession must be used within SessionProvider')
  return ctx
}
