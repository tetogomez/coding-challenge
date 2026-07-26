import { useEffect, useState } from 'react'

import { ApiError } from '../api/client'
import { useSessionQuery } from './useOnboarding'

const SESSION_ID_KEY = 'onboarding.sessionId'

export function useOnboardingSession() {
  const [sessionId, setSessionId] = useState<string | null>(() =>
    localStorage.getItem(SESSION_ID_KEY),
  )

  const sessionQuery = useSessionQuery(sessionId)

  const isStaleSession =
    sessionQuery.error instanceof ApiError && sessionQuery.error.status === 404
  const effectiveSessionId = isStaleSession ? null : sessionId

  useEffect(() => {
    if (isStaleSession) {
      localStorage.removeItem(SESSION_ID_KEY)
    }
  }, [isStaleSession])

  function handleSessionCreated(id: string) {
    localStorage.setItem(SESSION_ID_KEY, id)
    setSessionId(id)
  }

  return {
    session: sessionQuery.data,
    sessionQuery,
    isStaleSession,
    effectiveSessionId,
    handleSessionCreated,
  }
}
