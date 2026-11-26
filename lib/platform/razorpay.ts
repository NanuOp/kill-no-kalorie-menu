import { platformFetch } from "@/lib/platform/client";

export type RazorpayCreateOrderResponse = {
  order_id: string;
  amount: number;
  currency: string;
  key_id: string;
};

export type RazorpayVerifyResponse = {
  success: boolean;
  order: {
    id: number;
    branch: string;
    status: string;
    total: number;
    created_at: string;
    prep_minutes?: number;
    lines: { item_name: string; quantity: number; line_total: number }[];
    can_modify?: boolean;
    can_cancel?: boolean;
    seconds_remaining?: number;
    modifiable_until?: string;
  };
};

type RazorpayHandlerResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type RazorpayInstrument = { method: string; banks?: string[]; issuers?: string[] };

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description?: string;
  order_id: string;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color?: string };
  /** Explicitly enable payment methods (dashboard must also have UPI activated). */
  method?: { upi?: boolean; card?: boolean; netbanking?: boolean; wallet?: boolean };
  config?: {
    display?: {
      blocks?: Record<string, { name: string; instruments: RazorpayInstrument[] }>;
      sequence?: string[];
      preferences?: { show_default_blocks?: boolean };
    };
  };
  handler: (response: RazorpayHandlerResponse) => void;
  modal?: {
    ondismiss?: () => void;
  };
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => {
      open: () => void;
      on: (event: string, cb: (response: { error?: { description?: string } }) => void) => void;
    };
  }
}

const CHECKOUT_SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

/** Razorpay expects E.164; Indian UPI/apps need +91 prefix. */
export function razorpayContact(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  if (phone.trim().startsWith("+")) return phone.trim();
  return digits ? `+91${digits}` : phone;
}

function upiCheckoutConfig() {
  return {
    display: {
      blocks: {
        upi: {
          name: "Pay via UPI",
          instruments: [{ method: "upi" }],
        },
      },
      sequence: ["block.upi"],
      preferences: { show_default_blocks: true },
    },
  };
}

export function razorpayKeyId(): string {
  return (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "").trim();
}

export function loadRazorpayScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("Browser only"));
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${CHECKOUT_SCRIPT}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Failed to load Razorpay checkout.")));
      return;
    }
    const script = document.createElement("script");
    script.src = CHECKOUT_SCRIPT;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Razorpay checkout."));
    document.body.appendChild(script);
  });
}

export async function createRazorpayOrder(amountPaise: number, receipt: string) {
  return platformFetch<RazorpayCreateOrderResponse>("/api/create-order/", {
    method: "POST",
    body: JSON.stringify({ amount: amountPaise, currency: "INR", receipt }),
  });
}

export async function verifyRazorpayPayment(body: RazorpayHandlerResponse) {
  return platformFetch<RazorpayVerifyResponse>("/api/verify-payment/", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export type OpenCheckoutParams = {
  orderId: string;
  amountPaise: number;
  currency: string;
  keyId: string;
  name: string;
  email?: string;
  phone?: string;
  description?: string;
  onSuccess: (response: RazorpayHandlerResponse) => void | Promise<void>;
  onDismiss?: () => void;
  onFailure?: (message: string) => void;
};

export async function openRazorpayCheckout(params: OpenCheckoutParams): Promise<void> {
  await loadRazorpayScript();
  const Razorpay = window.Razorpay;
  if (!Razorpay) throw new Error("Razorpay checkout is unavailable.");

  return new Promise((resolve, reject) => {
    const contact = params.phone ? razorpayContact(params.phone) : undefined;
    const rzp = new Razorpay({
      key: params.keyId,
      amount: params.amountPaise,
      currency: params.currency,
      name: "Kill No Kalorie",
      description: params.description ?? "Kill No Kalorie order",
      order_id: params.orderId,
      prefill: {
        name: params.name,
        email: params.email || undefined,
        contact,
      },
      method: { upi: true, card: true, netbanking: true, wallet: true },
      config: upiCheckoutConfig(),
      theme: { color: "#1a1a1a" },
      handler: async (response) => {
        try {
          await params.onSuccess(response);
          resolve();
        } catch (err) {
          reject(err);
        }
      },
      modal: {
        ondismiss: () => {
          params.onDismiss?.();
          reject(new Error("Payment cancelled."));
        },
      },
    });

    rzp.on("payment.failed", (response) => {
      const msg = response.error?.description ?? "Payment failed.";
      params.onFailure?.(msg);
      reject(new Error(msg));
    });

    rzp.open();
  });
}
