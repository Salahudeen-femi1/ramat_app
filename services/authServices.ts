import api from "@/helper/axios";
import { Extra, FoodProps, martItem, UserProps } from "@/utility/interface";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";


type ApiExtra = Partial<Extra> & { _id?: string; label?: string };

const normalizeExtras = (extras?: ApiExtra[]): Extra[] =>
  (extras ?? []).map((extra, index) => ({
    id: extra.id ?? extra._id ?? `extra-${index}`,
    name: extra.name ?? extra.label ?? "Extra",
    price: extra.price ?? 0,
  }));

/**
 * Fetch the current authenticated user
 */
export const getUserService = async (): Promise<{ user: UserProps; token?: string }> => {
  const response = await api.get("/auth/me");
  const responseData = response.data;
  const user = responseData?.user ?? responseData?.data?.user ?? responseData?.data ?? responseData;
  return { ...responseData, user };
};

// fetch user order

// type StatusType = "ongoing" | "completed"

// export const getOrderService = async (status: StatusType, order_id: string) => {
//   const endpoint =
//     status === "ongoing"
//       ? `/orders/${order_id}/tracking`
//       : "/orders";

//   const response = await api.get(endpoint);
//   console.log("created order:", order_id, "status:", status, "response:", response.data);

//   return response.data.orders ?? [];
// };

export const onGoingOrderService = async (orderId: string) => {
  const response = await api.get(
    `/orders/ongoing`
  );
  // console.log("ongoing order response:", response.data);
  return response.data.orders ?? [];
}

export const orderPickupQrService = async (
  orderId: string,
): Promise<{ qrCode: string; pickupCode?: string }> => {
  if (!orderId) {
    throw new Error("An order ID is required to fetch its pickup QR code.");
  }

  const response = await api.get(
    `/orders/${encodeURIComponent(orderId)}/qrcode`,
  );
  const qrCode = response.data?.qrCode;

  if (typeof qrCode !== "string" || !qrCode.trim()) {
    throw new Error("The order response did not include a pickup QR code.");
  }

  const rawPickupCode = response.data?.pickupCode;
  const pickupCode =
    typeof rawPickupCode === "string" && rawPickupCode.trim()
      ? rawPickupCode.trim()
      : typeof rawPickupCode === "number" && Number.isFinite(rawPickupCode)
        ? String(rawPickupCode)
        : undefined;

  return {
    qrCode: qrCode.trim(),
    ...(pickupCode ? { pickupCode } : {}),
  };
};

export const completedOrderService = async () => {
  const response = await api.get("/orders/completed");
  console.log("completed order response:", response.data);
  return response.data.orders ?? [];
}

// fetch mini market data

export const miniMarketService = async (params: {
  query: string
}): Promise<martItem[]> => {
  const response = await api.get('/market', {
    params: {
      martSearch: params.query
    }
  });
  const items = (response.data?.items ?? []) as Array<
    Omit<martItem, "id" | "extras"> & {
      id?: string;
      _id?: string;
      extras?: ApiExtra[];
    }
  >;

  return items.map((item) => ({
    ...item,
    id: item.id ?? item._id ?? "",
    extras: normalizeExtras(item.extras),
  }));
};

export const getMenuService = async (category: string, params?: {
  query?: string
}
): Promise<FoodProps[]> => {
  const endpoint = category === "All"
    ? "/menu"
    : `/menu/category/${encodeURIComponent(category)}`;

  const response = await api.get(endpoint, {
    params: params?.query ?
      {
        search: params.query
      } : undefined
  });

  console.log(response.data);
  const items = (response.data?.items ?? []) as Array<
    Omit<FoodProps, "id" | "extras"> & {
      id?: string;
      _id?: string;
      extras?: ApiExtra[];
    }
  >;
  return items.map((item) => ({
    ...item,
    id: item.id ?? item._id ?? "",
    extras: normalizeExtras(item.extras),
  }));
};

export const verificationEmailService = async (data: { email: string; otp: string }) => {
  const response = await api.post("/auth/verify-email", data);
  return response.data;
};

export const orderSummary = async (orderId: string) => {
  const response = await api.get(
    `/orders/${encodeURIComponent(orderId)}/summary`,
  );
  return response.data;
}

export const availabilityService = async () => {
  const response = await api.get("/menu");
  return response.data;
};

/**
 * Logout the user (call backend to invalidate token)
 */
export const logoutService = async (): Promise<void> => {
  try {
    await api.post("/logout");
  } catch (error) {
    // Even if logout fails, we'll clear local state
    console.error("Logout failed:", error);
  }
};

export const paymentService = async (data: { orderId: string; }) => {
  const response = await api.post('/payments/initialize', data)
  return response.data
}

/**
 * Login with email and PIN
 */
export const loginService = async (data: { email: string; pin: string }): Promise<{ token: string; user: UserProps; role: string }> => {
  const response = await api.post("/auth/login", data);
  return response.data;
};

/**
 * Verify OTP
 */
export const verifyOtpService = async (phone: string, otp: string): Promise<{ token: string; user: UserProps; role: string }> => {
  const response = await api.post("auth/verify-otp", { phone, otp });
  return response.data;
};

/**
 * Register user
 */
export const registerService = async (data: {
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  gender: string;
  marketing?: boolean;
}): Promise<{
  message?: string;
  token?: string;
  user?: UserProps;
  role?: string;
  pin: string;
}> => {
  const response = await api.post("/auth/register", data);
  return response.data;
};

export const createOrder = async (data: {
  pickupTime: string;
  serviceFee: number;
  items: {
    menuItem: string;
    itemType: string;
    quantity: number;
    selectedExtras: {
      name: string;
      price: number;
    }[];
  }[];
}) => {
  const response = await api.post("/orders", data);
  const responseData = response.data;
  const orderData = responseData?.order ?? responseData?.data?.order ?? responseData?.data ?? responseData;
  const orderId = orderData?.orderId ?? orderData?._id ?? orderData?.id;

  return {
    ...responseData,
    orderId,
  };
};

interface PaymentInitializerData {
  orderId: string;
}

export const paymentInitializer = async (
  data: PaymentInitializerData
) => {
  if (!data.orderId) {
    throw new Error(
      "Cannot initialize payment: order ID is missing."
    );
  }

  const successUrl = Linking.createURL("payment/success");
  const cancelUrl = Linking.createURL("payment/cancel");

  const response = await api.post("/payments/initialize", {
    orderId: data.orderId,
    successUrl,
    cancelUrl,
  });

  return {
    ...response.data,
    successUrl,
  };
};

export const verifyPayment = async (reference: string) => {
  if (!reference) {
    throw new Error("Payment reference is required.");
  }

  try {
    const response = await api.get(
      `/payments/verify/${encodeURIComponent(reference)}`
    );

    return response.data;
  } catch (error: any) {
    if (error.response?.data) {
      return error.response.data;
    }

    throw error;
  }
};


export const openBachsCheckout = async (
  checkoutUrl: string,
  successUrl: string
) => {
  if (!checkoutUrl) {
    throw new Error("Bachs checkout URL is missing.");
  }

  const result = await WebBrowser.openAuthSessionAsync(
    checkoutUrl,

    successUrl
  );

  return result;
};

export const forgotPassword = async (data: { email: string }) => {
  const response = await api.post('/auth/forgot-password', data)
  return response.data
}

export const resetPassword = async (data: {
  email: string;
  otp: string;
  newPassword: string;
}) => {
  const response = await api.post('/auth/reset-password', data);
  return response.data;
};

export const rateApp = async (data: { stars: number; review: string }) => {
  const stars = Number(data?.stars);
  const review = typeof data?.review === 'string' ? data.review.trim() : '';

  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    throw new Error('Rating must be a whole number between 1 and 5.');
  }

  const payload = {
    stars,
    review,
  };

  const response = await api.post('/rating/add', payload);
  return response.data;
};

export const deleteAccountService = async () => {
  const response = await api.delete('/user/delete-account');
  return response.data;
}


