import { useEffect, useState } from "react";
import { ApiError } from "./api/client";
import {
  useSessionQuery,
  useSubmitDetailsMutation,
  useValidateMutation,
  useGoLiveMutation
} from "./hooks/useOnboarding";
import Stepper from "./components/Stepper";
import DetailsStep from "./components/DetailsStep";
import ValidationStep from "./components/ValidationStep";
import ReviewStep from './components/ReviewStep'
import styles from "./App.module.css";

const SESSION_ID_KEY = "onboarding.sessionId";

function App() {
  const [sessionId, setSessionId] = useState<string | null>(() =>
    localStorage.getItem(SESSION_ID_KEY),
  );
  const [isEditingDetails, setIsEditingDetails] = useState(false);

  const sessionQuery = useSessionQuery(sessionId);
  const session = sessionQuery.data;

  const isStaleSession =
    sessionQuery.error instanceof ApiError && sessionQuery.error.status === 404;
  const effectiveSessionId = isStaleSession ? null : sessionId;

  useEffect(() => {
    if (isStaleSession) {
      localStorage.removeItem(SESSION_ID_KEY);
    }
  }, [isStaleSession]);

  function handleSessionCreated(id: string) {
    localStorage.setItem(SESSION_ID_KEY, id);
    setSessionId(id);
  }

  const submitDetails = useSubmitDetailsMutation(
    effectiveSessionId,
    handleSessionCreated,
  );
  const validate = useValidateMutation(effectiveSessionId ?? "");
    const goLive = useGoLiveMutation(effectiveSessionId ?? '')

  const showDetailsForm =
    !effectiveSessionId || isEditingDetails || session?.step === "DETAILS";

  return (
    <main className={styles.app}>
      <h1>Partner Onboarding</h1>

      {session && <Stepper step={session.step} isLive={session.isLive} />}

      {effectiveSessionId && sessionQuery.isLoading && <p>Loading…</p>}

       {sessionQuery.error && !isStaleSession && (
        <p className={styles.error}>Something went wrong loading your session. Try refreshing.</p>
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
       {!showDetailsForm && session?.step === 'REVIEW' && (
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
