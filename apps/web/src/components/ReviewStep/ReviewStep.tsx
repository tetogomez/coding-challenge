import type { UseMutationResult } from "@tanstack/react-query";

import type { OnboardingSession } from "../../api/types";
import { PARTIAL_STATUS } from "../../shared/constant";

import styles from "./ReviewStep.module.css";

interface ReviewStepProps {
  session: OnboardingSession;
  mutation: UseMutationResult<OnboardingSession, Error, void>;
  onEditDetails: () => void;
}

const ReviewStep = ({ session, mutation, onEditDetails }: ReviewStepProps) => {
  if (session.isLive) {
    return (
      <div className={styles.container}>
        <p className={styles.live}>🎉 {session.companyName} is live.</p>
        <ul>
          {session.providerItems?.map((item) => (
            <li key={item.id}>{item.name}</li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {session.validationStatus === PARTIAL_STATUS && session.warnings && (
        <ul className={styles.warnings}>
          {session.warnings.map((warning, i) => (
            <li key={i}>{warning}</li>
          ))}
        </ul>
      )}

      <ul>
        {session.providerItems?.map((item) => (
          <li key={item.id}>{item.name}</li>
        ))}
      </ul>

      {mutation.error && (
        <p className={styles.error}>{mutation.error.message}</p>
      )}

      <div className={styles.actions}>
        <button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
          {mutation.isPending ? "Going live…" : "Go live"}
        </button>
        <button onClick={onEditDetails}>Edit details</button>
      </div>
    </div>
  );
}

export default ReviewStep;
