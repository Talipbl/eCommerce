import type { components } from "./schema";

export type StoreCategoryDto = components["schemas"]["StoreCategoryDto"];
export type StoreCategoryRef = components["schemas"]["StoreCategoryRef"];
export type StoreProductCard = components["schemas"]["StoreProductCard"];
export type StoreProductDetail = components["schemas"]["StoreProductDetail"];
export type StoreProductSort = components["schemas"]["StoreProductSort"];
export type StoreVariantDto = components["schemas"]["StoreVariantDto"];
export type VariantAttributeDto = components["schemas"]["VariantAttributeDto"];
export type PagedResultOfStoreProductCard =
  components["schemas"]["PagedResultOfStoreProductCard"];
export type PagedResultOfOrderSummaryDto =
  components["schemas"]["PagedResultOfOrderSummaryDto"];

export type CartDto = components["schemas"]["CartDto"];
export type CartItemDto = components["schemas"]["CartItemDto"];
export type CustomerProfileDto = components["schemas"]["CustomerProfileDto"];
export type AddressDto = components["schemas"]["AddressDto"];
export type OrderDto = components["schemas"]["OrderDto"];
export type OrderSummaryDto = components["schemas"]["OrderSummaryDto"];
export type CheckoutPreviewDto = components["schemas"]["CheckoutPreviewDto"];
export type PaymentMethod = components["schemas"]["PaymentMethod"];
export type OrderStatus = components["schemas"]["OrderStatus"];
export type AccessTokenResponse = components["schemas"]["AccessTokenResponse"];
export type RegisterCustomerRequest =
  components["schemas"]["RegisterCustomerRequest"];
export type LoginRequest = components["schemas"]["LoginRequest"];
export type ChangePasswordRequest =
  components["schemas"]["ChangePasswordRequest"];
export type UpdateCustomerProfileRequest =
  components["schemas"]["UpdateCustomerProfileRequest"];
export type SaveAddressRequest = components["schemas"]["SaveAddressRequest"];
export type AddCartItemRequest = components["schemas"]["AddCartItemRequest"];
export type CheckoutRequest = components["schemas"]["CheckoutRequest"];
export type ProblemDetails = components["schemas"]["ProblemDetails"];

export interface ApiProblem {
  status: number;
  title: string;
  detail?: string;
  fieldErrors: Record<string, string[]>;
}

/**
 * ASP.NET Core ProblemDetails / ValidationProblemDetails gövdesini normalize eder.
 */
export function parseApiProblem(
  error: unknown,
  fallbackStatus = 500,
): ApiProblem {
  const defaultTitle =
    fallbackStatus === 429
      ? "Çok fazla istek gönderildi. Lütfen biraz sonra tekrar deneyin."
      : fallbackStatus === 401
        ? "Oturumunuz sona erdi. Lütfen tekrar giriş yapın."
        : "İşlem sırasında bir hata oluştu.";

  if (!error || typeof error !== "object") {
    return {
      status: fallbackStatus,
      title: defaultTitle,
      fieldErrors: {},
    };
  }

  const record = error as Record<string, unknown>;
  const status =
    typeof record.status === "number" ? record.status : fallbackStatus;
  const title =
    typeof record.title === "string" && record.title.trim().length > 0
      ? record.title
      : defaultTitle;
  const detail =
    typeof record.detail === "string" && record.detail.trim().length > 0
      ? record.detail
      : undefined;

  const fieldErrors: Record<string, string[]> = {};
  if (record.errors && typeof record.errors === "object" && !Array.isArray(record.errors)) {
    for (const [key, value] of Object.entries(
      record.errors as Record<string, unknown>,
    )) {
      if (Array.isArray(value)) {
        const messages = value.filter(
          (item): item is string => typeof item === "string" && item.length > 0,
        );
        if (messages.length > 0) {
          fieldErrors[key] = messages;
        }
      }
    }
  }

  return { status, title, detail, fieldErrors };
}
