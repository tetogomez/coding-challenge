import { useState, type FormEvent } from "react";
import type { UseMutationResult } from "@tanstack/react-query";

import type { DetailsFormInput, OnboardingSession } from "../../api/types";
import { ApiError } from "../../api/client";

import styles from "./DetailsStep.module.css";

interface DetailsStepProps {
  session?: OnboardingSession;
  mutation: UseMutationResult<OnboardingSession, Error, DetailsFormInput>;
  onSaved: () => void;
}

const DetailsStep = ({ session, mutation, onSaved }: DetailsStepProps) => {
  const [companyName, setCompanyName] = useState(session?.companyName ?? "");
  const [accountId, setAccountId] = useState(session?.accountId ?? "");
  const [apiKey, setApiKey] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    mutation.mutate({ companyName, accountId, apiKey }, { onSuccess: onSaved });
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label>
        Company name
        <input
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          required
          minLength={2}
        />
      </label>

      <label>
        Account ID
        <input
          value={accountId}
          onChange={(e) => setAccountId(e.target.value)}
          required
        />
      </label>

      <label>
        API key
        <input
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          required
        />
        {session && (
          <p className={styles.hint}>
            Re-enter to confirm — your API key is never shown back to you.
          </p>
        )}
      </label>

      {mutation.error && (
        <p className={styles.error}>
          {mutation.error instanceof ApiError
            ? mutation.error.message
            : "Something went wrong."}
        </p>
      )}

      <button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? "Saving…" : "Continue"}
      </button>
    </form>
  );
}

export default DetailsStep;
