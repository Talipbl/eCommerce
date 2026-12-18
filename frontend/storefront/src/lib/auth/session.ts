"use client";

import {
  browserApi,
  getBrowserAccessToken,
  setBrowserAccessToken,
} from "@/lib/api/browser-client";
import type {
  AccessTokenResponse,
  ChangePasswordRequest,
  CustomerProfileDto,
  LoginRequest,
  RegisterCustomerRequest,
} from "@/lib/api/types";
import { parseApiProblem, type ApiProblem } from "@/lib/api/types";

type Listener = () => void;

let profile: CustomerProfileDto | null = null;
let bootstrapped = false;
let refreshInFlight: Promise<boolean> | null = null;
const listeners = new Set<Listener>();

let snapshot: {
  profile: CustomerProfileDto | null;
  bootstrapped: boolean;
  isAuthenticated: boolean;
} = {
  profile,
  bootstrapped,
  isAuthenticated: false,
};

function emit() {
  snapshot = {
    profile,
    bootstrapped,
    isAuthenticated: Boolean(profile && getBrowserAccessToken()),
  };
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeAuth(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getAuthSnapshot() {
  return snapshot;
}

function applyTokens(tokens: AccessTokenResponse) {
  setBrowserAccessToken(tokens.accessToken);
}

async function loadProfile(): Promise<CustomerProfileDto | null> {
  const { data, error, response } = await browserApi.GET("/api/v1/customer/me");
  if (response.status === 401 || error || !data) {
    return null;
  }
  return data;
}

export async function refreshSession(): Promise<boolean> {
  if (refreshInFlight) {
    return refreshInFlight;
  }

  refreshInFlight = (async () => {
    try {
      const { data, error, response } = await browserApi.POST(
        "/api/v1/customer/auth/refresh",
      );
      if (!response.ok || error || !data) {
        setBrowserAccessToken(null);
        profile = null;
        emit();
        return false;
      }

      applyTokens(data);
      profile = await loadProfile();
      emit();
      return Boolean(profile);
    } catch {
      setBrowserAccessToken(null);
      profile = null;
      emit();
      return false;
    }
  })().finally(() => {
    refreshInFlight = null;
  });

  return refreshInFlight;
}

export async function bootstrapSession(): Promise<void> {
  if (bootstrapped) {
    return;
  }
  await refreshSession();
  bootstrapped = true;
  emit();
}

export async function login(
  request: LoginRequest,
): Promise<{ ok: true } | { ok: false; problem: ApiProblem }> {
  const { data, error, response } = await browserApi.POST(
    "/api/v1/customer/auth/login",
    { body: request },
  );

  if (!response.ok || !data) {
    return {
      ok: false,
      problem: parseApiProblem(error, response.status),
    };
  }

  applyTokens(data);
  profile = await loadProfile();
  bootstrapped = true;
  emit();
  return { ok: true };
}

export async function register(
  request: RegisterCustomerRequest,
): Promise<{ ok: true } | { ok: false; problem: ApiProblem }> {
  const { data, error, response } = await browserApi.POST(
    "/api/v1/customer/auth/register",
    { body: request },
  );

  if (!response.ok || !data) {
    return {
      ok: false,
      problem: parseApiProblem(error, response.status),
    };
  }

  applyTokens(data);
  profile = await loadProfile();
  bootstrapped = true;
  emit();
  return { ok: true };
}

export async function logout(): Promise<void> {
  await browserApi.POST("/api/v1/customer/auth/logout");
  setBrowserAccessToken(null);
  profile = null;
  emit();
}

export async function changePassword(
  request: ChangePasswordRequest,
): Promise<{ ok: true } | { ok: false; problem: ApiProblem }> {
  const { error, response } = await browserApi.POST(
    "/api/v1/customer/auth/change-password",
    { body: request },
  );

  if (error || !response.ok) {
    return {
      ok: false,
      problem: parseApiProblem(error, response.status),
    };
  }

  setBrowserAccessToken(null);
  profile = null;
  emit();
  return { ok: true };
}

export async function reloadProfile(): Promise<CustomerProfileDto | null> {
  profile = await loadProfile();
  emit();
  return profile;
}

export async function withAuthRetry<T>(
  run: () => Promise<{ data?: T; error?: unknown; response: Response }>,
): Promise<{ data?: T; error?: unknown; response: Response }> {
  const first = await run();
  if (first.response.status !== 401) {
    return first;
  }

  const refreshed = await refreshSession();
  if (!refreshed) {
    return first;
  }

  return run();
}
