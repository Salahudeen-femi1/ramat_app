
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Text,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";

import { useOrder } from "@/services/hook";
import { useCart } from "@/context/CartContext";
import api, { getErrorMessage } from "@/helper/axios";
import {
  calculateCartPricing,
  formatNaira,
} from "@/utility/orderPricing";

export default function PaymentMethod() {
  const { pickupTime: routePickupTime } =
    useLocalSearchParams<{ pickupTime?: string }>();

  const orderMutation = useOrder();
  const { cartItems, clearCart } = useCart();

  const [isInitializing, setIsInitializing] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const pricing = calculateCartPricing(cartItems);

  // Verify payment with Ramat backend



  const verifyBachsPayment = async (
    reference: string,
    orderId: string
  ) => {
    try {
      setIsVerifying(true);

      // Step 1: Verify payment
      const response = await api.get(
        `/payments/verify/${encodeURIComponent(reference)}`
      );

      const { payment } = response.data;

      if (payment?.status !== "success") {
        Alert.alert(
          "Payment pending",
          "Your payment has not been confirmed yet. Please check your order status."
        );
        return;
      }

      // Step 2: Fetch the order QR code
      const qrResponse = await api.get(
        `/orders/${encodeURIComponent(orderId)}/qrcode`
      );

      const qrCode = qrResponse.data.qrCode;

      if (!qrCode) {
        throw new Error("QR code was not returned by the server.");
      }

      // Step 3: Clear cart after successful payment and QR retrieval
      await clearCart();

      // Step 4: Navigate to Order screen
     router.replace({
  pathname: "/(tabs)/Order",
  params: {
    order_id: String(orderId),
    qrCode: String(qrResponse.data.qrCode),
    pickupCode: String(qrResponse.data.pickupCode ?? ""),
  },
});

    } catch (error) {
      console.error("Payment verification or QR fetching error:", error);

      Alert.alert(
        "Order confirmation",
        getErrorMessage(
          error,
          "We couldn't retrieve your order QR code. Please check your order status."
        )
      );
    } finally {
      setIsVerifying(false);
    }
  };


  // Create order and initialize Bachs checkout
  const initializePayment = async () => {
    try {
      setIsInitializing(true);

      const pickupTime =
        typeof routePickupTime === "string"
          ? routePickupTime.trim()
          : "";

      if (!pickupTime) {
        throw new Error("Pickup time is missing.");
      }

      if (!cartItems.length) {
        throw new Error("Your cart is empty.");
      }

      if (!pricing.valid) {
        throw new Error(pricing.error);
      }

      const items = cartItems.map((item) => {
        if (!item.id) {
          throw new Error(`Product ID is missing for ${item.name}.`);
        }

        return {
          menuItem: item.id,
          itemType: "menu",
          quantity: item.quantity,
          selectedExtras: item.extras.map((extra) => ({
            name: extra.name ?? extra.label ?? "",
            price:
              Number(String(extra.price).replace(/,/g, "")) || 0,
          })),
        };
      });

      // 1. Create order
      const order = await orderMutation.mutateAsync({
        pickupTime,
        items,
        serviceFee: pricing.serviceFee,
      });

      if (!order.orderId) {
        throw new Error(
          "The order response did not include an order ID."
        );
      }

      // 2. Generate success and cancel deep links
      const successUrl = Linking.createURL("payment/success");
      const cancelUrl = Linking.createURL("payment/cancel");

      // 3. Initialize Bachs checkout
      const response = await api.post("/payments/initialize", {
        orderId: order.orderId,
        successUrl,
        cancelUrl,
      });

      const { checkoutUrl, reference } = response.data;

      if (!checkoutUrl || !reference) {
        throw new Error(
          "Bachs checkout URL or reference is missing."
        );
      }

      // 4. Open Bachs hosted checkout
      await WebBrowser.openAuthSessionAsync(
        checkoutUrl,
        successUrl
      );

      // 5. Verify payment after returning from checkout
      await verifyBachsPayment(reference, order.orderId);
    } catch (error) {
      console.error("Bachs initialization error:", error);

      Alert.alert(
        "Payment initialization failed",
        getErrorMessage(error, "Please try again.")
      );
    } finally {
      setIsInitializing(false);
    }
  };

  const isLoading =
    orderMutation.isPending || isInitializing || isVerifying;

  return (
    <View className="mt-6 p-5">
      <Text className="mb-3 text-lg font-semibold text-gray-900">
        Payment Method
      </Text>

      <View className="flex-row items-center rounded-xl border border-primary bg-primary/5 px-4 py-4">
        <View className="mr-3 h-10 w-10 items-center justify-center rounded-lg bg-black">
          <Text className="text-xl font-bold text-white">B</Text>
        </View>

        <View className="flex-1">
          <Text className="font-medium text-gray-900">
            Bachs Payment
          </Text>

          <Text className="mt-1 text-xs text-gray-500">
            Pay securely with card or bank transfer
          </Text>
        </View>
      </View>

      <View className="mt-5 flex-row justify-between">
        <View className="flex-1">
          {pricing.valid ? (
            <>
              <View className="mb-2 flex-row justify-between">
                <Text className="text-sm text-gray-600">Subtotal</Text>
                <Text className="text-sm text-gray-900">
                  {formatNaira(pricing.subtotal)}
                </Text>
              </View>
              <View className="mb-2 flex-row justify-between">
                <Text className="text-sm text-gray-600">
                  Service fee (0.75%)
                </Text>
                <Text className="text-sm text-gray-900">
                  {formatNaira(pricing.serviceFee)}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-sm font-semibold text-gray-900">
                  Total Amount
                </Text>
                <Text className="text-base font-semibold text-gray-900">
                  {formatNaira(pricing.total)}
                </Text>
              </View>
            </>
          ) : (
            <Text className="text-sm text-red-600">{pricing.error}</Text>
          )}
        </View>
      </View>

      <Pressable
        onPress={initializePayment}
        disabled={isLoading || !pricing.valid || cartItems.length === 0}
        className={`mt-6 h-14 items-center justify-center rounded-md bg-primary ${isLoading || !pricing.valid || cartItems.length === 0 ? "opacity-60" : ""
          }`}
      >
        {isLoading ? (
          <View className="flex-row items-center">
            <ActivityIndicator color="#ffffff" />
            <Text className="ml-2 text-base font-semibold text-white">
              {isVerifying ? "Verifying payment..." : "Processing..."}
            </Text>
          </View>
        ) : (
          <Text className="text-base font-semibold text-white">
            Place Order
          </Text>
        )}
      </Pressable>
    </View>
  );
}