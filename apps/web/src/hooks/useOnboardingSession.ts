import { useEffect, useState } from "react";

import { ApiError } from "../api/client";
import { SESSION_ID_KEY } from "../shared/constant";

import { useSessionQuery } from "./useOnboarding";

const useOnboardingSession = () => {
  const [sessionId, setSessionId] = useState<string | null>(() =>
    localStorage.getItem(SESSION_ID_KEY),
  );

  const sessionQuery = useSessionQuery(sessionId);

  const isStaleSession =
    sessionQuery.error instanceof ApiError && sessionQuery.error.status === 404;
  const effectiveSessionId = isStaleSession ? null : sessionId;

  useEffect(() => {
    if (isStaleSession) {
      localStorage.removeItem(SESSION_ID_KEY);
    }
  }, [isStaleSession]);

  const handleSessionCreated = (id: string) => {
    localStorage.setItem(SESSION_ID_KEY, id);
    setSessionId(id);
  };

  return {
    session: sessionQuery.data,
    sessionQuery,
    isStaleSession,
    effectiveSessionId,
    handleSessionCreated,
  };
};

export { useOnboardingSession };
