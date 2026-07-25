import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import * as api from '../api/client'
import type { DetailsFormInput } from '../api/types'

const sessionKey = (id: string) => ['onboarding-session', id] as const

export function useSessionQuery(sessionId: string | null) {
  return useQuery({
    queryKey: sessionKey(sessionId ?? 'none'),
    queryFn: () => api.getSession(sessionId!),
    enabled: !!sessionId,
  })
}

export function useSubmitDetailsMutation(
  sessionId: string | null,
  onSessionCreated: (id: string) => void,
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: DetailsFormInput) => {
      let id = sessionId

      if (!id) {
        const created = await api.createSession(data)
        id = created.id
        onSessionCreated(id)
      }

      return api.submitDetails(id, data)
    },
    onSuccess: (session) => {
      queryClient.setQueryData(sessionKey(session.id), session)
    },
  })
}

export function useValidateMutation(sessionId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => api.validateSession(sessionId),
    onSuccess: (session) => {
      queryClient.setQueryData(sessionKey(sessionId), session)
    },
  })
}

export function useGoLiveMutation(sessionId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => api.goLive(sessionId),
    onSuccess: (session) => {
      queryClient.setQueryData(sessionKey(sessionId), session)
    },
  })
}