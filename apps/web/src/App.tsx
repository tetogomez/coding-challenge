import { useState } from "react";

import {
  useSubmitDetailsMutation,
  useValidateMutation,
  useGoLiveMutation,
} from "./hooks/useOnboarding";
import { useOnboardingSession } from "./hooks/useOnboardingSession";
import Stepper from "./components/Stepper/Stepper";
import DetailsStep from "./components/DetailsStep/DetailsStep";
import ValidationStep from "./components/ValidationStep/ValidationStep";
import ReviewStep from "./components/ReviewStep/ReviewStep";
import styles from "./App.module.css";

function App() {
  const [isEditingDetails, setIsEditingDetails] = useState(false);

  const {
    session,
    sessionQuery,
    isStaleSession,
    effectiveSessionId,
    handleSessionCreated,
  } = useOnboardingSession();

  const submitDetails = useSubmitDetailsMutation(
    effectiveSessionId,
    handleSessionCreated,
  );
  const validate = useValidateMutation(effectiveSessionId ?? "");
  const goLive = useGoLiveMutation(effectiveSessionId ?? "");

  const showDetailsForm =
    !effectiveSessionId || isEditingDetails || session?.step === "DETAILS";

  return (
    <main className={styles.app}>
      <h1>Partner Onboarding</h1>

      {session && <Stepper step={session.step} isLive={session.isLive} />}

      {effectiveSessionId && sessionQuery.isLoading && <p>Loading…</p>}

      {sessionQuery.error && !isStaleSession && (
        <p className={styles.error}>
          Something went wrong loading your session. Try refreshing.
        </p>
      )}

      {showDetailsForm && (
        <DetailsStep
          session={isEditingDetails ? session : undefined}
          mutation={submitDetails}
          onSaved={() => setIsEditingDetails(false)}
        />
      )}
      {!showDetailsForm && session?.step === "VALIDATION" && (
        <ValidationStep
          session={session}
          mutation={validate}
          onEditDetails={() => setIsEditingDetails(true)}
        />
      )}
      {!showDetailsForm && session?.step === "REVIEW" && (
        <ReviewStep
          session={session}
          mutation={goLive}
          onEditDetails={() => setIsEditingDetails(true)}
        />
      )}
    </main>
  );
}

export default App;
