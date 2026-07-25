import type { UseMutationResult } from '@tanstack/react-query'
import type { OnboardingSession } from '../api/types'
import styles from './ValidationStep.module.css'

interface ValidationStepProps {
  session: OnboardingSession
  mutation: UseMutationResult<OnboardingSession, Error, void>
  onEditDetails: () => void
}

export default function ValidationStep({ session, mutation, onEditDetails }: ValidationStepProps) {
  const { validationStatus, errorReason } = session

  return (
    <div className={styles.container}>
      {validationStatus === 'PENDING' && (
        <>
          <p>Ready to validate your credentials with the Provider.</p>
          <button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
            {mutation.isPending ? 'Validating…' : 'Run validation'}
          </button>
        </>
      )}

      {validationStatus === 'INVALID' && (
        <>
          <p className={styles.error}>{errorReason}</p>
          <button onClick={onEditDetails}>Edit details</button>
        </>
      )}

      {validationStatus === 'UNAVAILABLE' && (
        <>
          <p className={styles.error}>{errorReason}</p>
          <button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
            {mutation.isPending ? 'Retrying…' : 'Retry validation'}
          </button>
          <button onClick={onEditDetails}>Edit details</button>
        </>
      )}

      {mutation.error && <p className={styles.error}>{mutation.error.message}</p>}
    </div>
  )
}