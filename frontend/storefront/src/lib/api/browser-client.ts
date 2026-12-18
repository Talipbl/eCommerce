"use client";

import createClient, { type Middleware } from "openapi-fetch";
import type { paths } from "./schema";

let accessToken: string | null = null;

export function setBrowserAccessToken(token: string | null): void {
  accessToken = token;
}

export function getBrowserAccessToken(): string | null {
  return accessToken;
}

const authMiddleware: Middleware = {
  onRequest({ request }) {
    if (accessToken && !request.headers.has("Authorization")) {
      request.headers.set("Authorization", `Bearer ${accessToken}`);
    }
    return request;
  },
};

/**
 * Tarayıcı tarafı istekleri için tipli OpenAPI client'ı.
 * Aynı origin (`/api/v1/...`) üzerinden çalışır; `credentials: "include"` ile
 * httpOnly refresh cookie'sini (SameSite=Strict) otomatik taşır.
 */
export const browserApi = createClient<paths>({
  baseUrl: "",
  credentials: "include",
});

browserApi.use(authMiddleware);
