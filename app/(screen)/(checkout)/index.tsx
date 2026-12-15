import { useCart } from "@/context/CartContext";
import {
  calculateCartPricing,
  formatNaira,
} from "@/utility/orderPricing";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CheckOutSkeleton from "../../Component/skeleton/screen/CheckOutSkeleton";

export default function Checkout() {

  const [pickupTime] = useState(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 10);
    return now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  });

  const { cartItems, isHydrated } = useCart();
  const pricing = useMemo(() => calculateCartPricing(cartItems), [cartItems]);

  const handlePayment = () => {
    if (pricing.total < 1000) {
      alert("Minimum order amount is ₦1,000. Please add more items to your cart.");
      return;
    }
    
    router.push({
      pathname: "/(screen)/(payment)",
      params: { pickupTime },
    })
  }

  const canPay =
    isHydrated &&
    cartItems.length > 0 &&
    pricing.valid &&
    Boolean(pickupTime);

  return (
    <SafeAreaView className="flex-1 bg-white">
      {!isHydrated ? (
        <CheckOutSkeleton />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
          <View className="mb-6">
            <Text className="mb-2 text-sm text-gray-500">Pickup Time</Text>
            <View className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
              <Text className="font-medium text-gray-900">
                {pickupTime || "Preparing pickup time..."}
              </Text>
            </View>
          </View>

          <View className="mb-8">
            <Text className="mb-2 text-sm text-gray-500">Pickup Outlet</Text>
            <View className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
              <Text className="font-medium text-gray-900">Ramat Kitchen</Text>
            </View>
          </View>

          <View>
            <View className="mb-4 flex-row items-center justify-between">
              <Text className="font-semibold text-lg text-gray-900">
                Order Summary
              </Text>
              <Pressable onPress={() => router.push("/(tabs)")}>
                <Text className="font-medium text-sm text-primary">
                  Add more items
                </Text>
              </Pressable>
            </View>

            {cartItems.length === 0 ? (
              <View className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-5">
                <Text className="text-center text-gray-500">
                  Your cart is empty. Add items before continuing to payment.
                </Text>
              </View>
            ) : pricing.valid ? (
              <View className="overflow-hidden rounded-xl border border-gray-200">
                {pricing.items.map((item, index) => (
                  <View
                    key={item.key}
                    className={`px-4 py-4 ${index < pricing.items.length - 1 ? "border-b border-gray-100" : ""}`}
                  >
                    <View className="flex-row items-start justify-between">
                      <View className="mr-3 flex-1">
                        <Text className="font-medium text-gray-900">
                          {item.name}
                        </Text>
                        <Text className="mt-1 text-sm text-gray-500">
                          {item.quantity} × {formatNaira(item.unitPrice)}
                        </Text>
                      </View>
                      <Text className="font-semibold text-gray-900">
                        {formatNaira(item.total)}
                      </Text>
                    </View>

                    {item.extras.length > 0 && (
                      <View className="ml-2 mt-3 border-l-2 border-gray-200 pl-3">
                        <Text className="mb-2 text-xs text-gray-400">
                          EXTRAS
                        </Text>
                        {item.extras.map((extra) => (
                          <View
                            key={extra.key}
                            className="mb-1 flex-row justify-between"
                          >
                            <Text className="flex-1 text-sm text-gray-600">
                              {extra.name} × {extra.quantity}
                            </Text>
                            <Text className="ml-3 text-sm text-gray-500">
                              {formatNaira(extra.total)}
                            </Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                ))}
              </View>
            ) : (
              <View className="rounded-xl border border-red-200 bg-red-50 px-4 py-4">
                <Text className="text-sm text-red-700">{pricing.error}</Text>
                <Text className="mt-1 text-sm text-red-700">
                  Please update your cart before continuing.
                </Text>
              </View>
            )}

            {pricing.valid && cartItems.length > 0 && (
              <View className="mt-5 border-t border-gray-200 pt-4">
                <View className="mb-2 flex-row justify-between">
                  <Text className="text-gray-500">Subtotal</Text>
                  <Text className="text-gray-900">
                    {formatNaira(pricing.subtotal)}
                  </Text>
                </View>
                <View className="mb-3 flex-row justify-between">
                  <Text className="text-gray-500">Service fee (0.75%)</Text>
                  <Text className="text-gray-900">
                    {formatNaira(pricing.serviceFee)}
                  </Text>
                </View>
                <View className="flex-row justify-between border-t border-gray-100 pt-3">
                  <Text className="font-semibold text-base text-gray-900">
                    Total
                  </Text>
                  <Text className="font-bold text-lg text-gray-900">
                    {formatNaira(pricing.total)}
                  </Text>
                </View>
              </View>
            )}

            <TouchableOpacity
              disabled={!canPay}
              onPress={handlePayment}
              activeOpacity={0.8}
              className={`mt-6 h-14 items-center justify-center rounded-md bg-primary ${canPay ? "" : "opacity-50"
                }`}
            >
              <Text className="text-center text-lg font-semibold text-white">
                Make payment
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
