"use client";

import { browserApi } from "@/lib/api/browser-client";
import { parseApiProblem, type ApiProblem, type CartDto } from "@/lib/api/types";
import { withAuthRetry } from "@/lib/auth/session";

export async function fetchCart(): Promise<
  { ok: true; cart: CartDto } | { ok: false; problem: ApiProblem }
> {
  const result = await withAuthRetry(() => browserApi.GET("/api/v1/customer/cart"));
  if (!result.response.ok || !result.data) {
    return { ok: false, problem: parseApiProblem(result.error, result.response.status) };
  }
  return { ok: true, cart: result.data };
}

export async function addCartItem(
  variantId: number,
  quantity = 1,
): Promise<{ ok: true; cart: CartDto } | { ok: false; problem: ApiProblem }> {
  const result = await withAuthRetry(() =>
    browserApi.POST("/api/v1/customer/cart/items", {
      body: { variantId, quantity },
    }),
  );

  if (!result.response.ok || !result.data) {
    return { ok: false, problem: parseApiProblem(result.error, result.response.status) };
  }

  return { ok: true, cart: result.data };
}

export async function updateCartItem(
  variantId: number,
  quantity: number,
): Promise<{ ok: true; cart: CartDto } | { ok: false; problem: ApiProblem }> {
  const result = await withAuthRetry(() =>
    browserApi.PUT("/api/v1/customer/cart/items/{variantId}", {
      params: { path: { variantId } },
      body: { quantity },
    }),
  );

  if (!result.response.ok || !result.data) {
    return { ok: false, problem: parseApiProblem(result.error, result.response.status) };
  }

  return { ok: true, cart: result.data };
}

export async function removeCartItem(
  variantId: number,
): Promise<{ ok: true; cart: CartDto } | { ok: false; problem: ApiProblem }> {
  const result = await withAuthRetry(() =>
    browserApi.DELETE("/api/v1/customer/cart/items/{variantId}", {
      params: { path: { variantId } },
    }),
  );

  if (!result.response.ok || !result.data) {
    return { ok: false, problem: parseApiProblem(result.error, result.response.status) };
  }

  return { ok: true, cart: result.data };
}
