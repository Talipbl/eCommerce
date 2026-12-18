import type { OrderStatus, PaymentMethod } from "@/lib/api/types";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PendingPayment: "Ödeme bekliyor",
  Confirmed: "Onaylandı",
  Preparing: "Hazırlanıyor",
  Shipped: "Kargoda",
  Delivered: "Teslim edildi",
  Cancelled: "İptal edildi",
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  BankTransfer: "Havale / EFT",
  CashOnDelivery: "Kapıda ödeme",
  Marketplace: "Pazaryeri",
};
