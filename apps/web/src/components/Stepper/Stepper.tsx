import type { OnboardingStep } from "../../api/types";
import { STEPS } from "../../shared/constant";

import styles from "./Stepper.module.css";

interface StepperProps {
  step: OnboardingStep;
  isLive: boolean;
}

const getStepStatus = (i: number, currentIndex: number, isLive: boolean) => {
  if (isLive || i < currentIndex) return "complete";

  if (i === currentIndex) return "active";

  return "upcoming";
};

const Stepper = ({ step, isLive }: StepperProps) => {
  const currentIndex = STEPS.findIndex((s) => s.key === step);

  return (
    <ol className={styles.stepper}>
      {STEPS.map((s, i) => {
        const status = getStepStatus(i, currentIndex, isLive);

        return (
          <li key={s.key} className={styles[status]}>
            {s.label}
          </li>
        );
      })}
      {isLive && <li className={styles.complete}>Live</li>}
    </ol>
  );
}

export default Stepper;
