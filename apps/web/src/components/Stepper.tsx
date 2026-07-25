import type { OnboardingStep } from '../api/types'
import styles from './Stepper.module.css'

const STEPS: { key: OnboardingStep; label: string }[] = [
  { key: 'DETAILS', label: 'Details' },
  { key: 'VALIDATION', label: 'Validate' },
  { key: 'REVIEW', label: 'Review' },
]

interface StepperProps {
  step: OnboardingStep
  isLive: boolean
}

export default function Stepper({ step, isLive }: StepperProps) {
  const currentIndex = STEPS.findIndex((s) => s.key === step)

  return (
    <ol className={styles.stepper}>
      {STEPS.map((s, i) => {
        const status =
          isLive || i < currentIndex ? 'complete' : i === currentIndex ? 'active' : 'upcoming'

        return (
          <li key={s.key} className={styles[status]}>
            {s.label}
          </li>
        )
      })}
      {isLive && <li className={styles.complete}>Live</li>}
    </ol>
  )
}
