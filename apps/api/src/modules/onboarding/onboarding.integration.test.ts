import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { sql } from "drizzle-orm";

import { buildApp } from "../../app.js";
import { db, queryClient } from "../../database/client.js";

const app = buildApp();

beforeEach(async () => {
  await db.execute(sql`TRUNCATE TABLE onboarding_sessions RESTART IDENTITY CASCADE`);
});

afterAll(async () => {
  await app.close();
  await queryClient.end();
});

describe("onboarding session lifecycle", () => {
  it("walks a session through create → details → validate → go-live", async () => {
    const createRes = await app.inject({
      method: "POST",
      url: "/onboarding/sessions",
      payload: { companyName: "Acme", accountId: "temp", apiKey: "temp-key" },
    });

    expect(createRes.statusCode).toBe(201);
    const { id } = createRes.json();

    const detailsRes = await app.inject({
      method: "PUT",
      url: `/onboarding/sessions/${id}/details`,
      payload: { companyName: "Acme Corp", accountId: "acme-corp", apiKey: "super-secret" },
    });

    expect(detailsRes.statusCode).toBe(200);
    expect(detailsRes.json().apiKey).toBe("****cret");
    expect(detailsRes.json().step).toBe("VALIDATION");

    const validateRes = await app.inject({
      method: "POST",
      url: `/onboarding/sessions/${id}/validate`,
    });

    expect(validateRes.statusCode).toBe(200);
    expect(validateRes.json().validationStatus).toBe("VALID");
    expect(validateRes.json().step).toBe("REVIEW");

    const goLiveRes = await app.inject({
      method: "POST",
      url: `/onboarding/sessions/${id}/go-live`,
    });

    expect(goLiveRes.statusCode).toBe(200);
    expect(goLiveRes.json().isLive).toBe(true);
  });

  it("go-live is idempotent when called twice", async () => {
    const createRes = await app.inject({
      method: "POST",
      url: "/onboarding/sessions",
      payload: { companyName: "Acme", accountId: "acme-corp", apiKey: "key" },
    });
    const { id } = createRes.json();

    await app.inject({ method: "POST", url: `/onboarding/sessions/${id}/validate` });

    const first = await app.inject({ method: "POST", url: `/onboarding/sessions/${id}/go-live` });
    const second = await app.inject({ method: "POST", url: `/onboarding/sessions/${id}/go-live` });

    expect(first.statusCode).toBe(200);
    expect(second.statusCode).toBe(200);
    expect(second.json().isLive).toBe(true);
  });

  it("rejects go-live before validation", async () => {
    const createRes = await app.inject({
      method: "POST",
      url: "/onboarding/sessions",
      payload: { companyName: "Acme", accountId: "acme-corp", apiKey: "key" },
    });
    const { id } = createRes.json();

    const res = await app.inject({ method: "POST", url: `/onboarding/sessions/${id}/go-live` });

    expect(res.statusCode).toBe(409);
  });

  it("handles an unavailable Provider without corrupting state, then allows retry", async () => {
    const createRes = await app.inject({
      method: "POST",
      url: "/onboarding/sessions",
      payload: { companyName: "Acme", accountId: "unavailable-temp", apiKey: "key" },
    });
    const { id } = createRes.json();

    const firstAttempt = await app.inject({
      method: "POST",
      url: `/onboarding/sessions/${id}/validate`,
    });
    expect(firstAttempt.json().validationStatus).toBe("UNAVAILABLE");

    await app.inject({
      method: "PUT",
      url: `/onboarding/sessions/${id}/details`,
      payload: { companyName: "Acme", accountId: "acme-corp", apiKey: "key" },
    });

    const retry = await app.inject({ method: "POST", url: `/onboarding/sessions/${id}/validate` });
    expect(retry.json().validationStatus).toBe("VALID");
  });
});