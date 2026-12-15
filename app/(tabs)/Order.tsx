
import React, { useEffect, useState } from "react";
import {
  Image,
  Modal,
  Platform,
  Pressable,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import CompletedOrder from "../(screen)/CompletedOrder";
import OngoingOrder from "../(screen)/OngoingOrder";
import OrdersSkeleton from "../Component/skeleton/screen/OrderSkeleton";

type StatusType = "ongoing" | "completed";

export default function TaskTabs() {
  const {
    order_id: routeOrderId,
    qrCode: routeQrCode,
    pickupCode: routePickupCode,
  } = useLocalSearchParams<{
    order_id?: string;
    qrCode?: string;
    pickupCode?: string;
  }>();

  const order_id =
    typeof routeOrderId === "string" ? routeOrderId : "";

  const qrCode =
    typeof routeQrCode === "string" ? routeQrCode : "";

  const pickupCode =
    typeof routePickupCode === "string" ? routePickupCode : "";

  const [status, setStatus] = useState<StatusType>("ongoing");
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);

  // Automatically show QR modal after successful payment
  useEffect(() => {
    if (qrCode) {
      setShowQrModal(true);
    }
  }, [qrCode]);

  const tabs: { label: string; value: StatusType }[] = [
    { label: "Ongoing Order", value: "ongoing" },
    { label: "Completed Order", value: "completed" },
  ];

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1">
        <View className="flex-1">
          {/* Tabs */}
          <View
            style={{ marginTop: 20, marginLeft: 20 }}
            className="mx-4 my-4 flex-row items-center justify-center gap-3 rounded-full bg-gray-100 py-2"
          >
            {tabs.map((tab, index) => {
              const active = status === tab.value;

              return (
                <Pressable
                  key={index}
                  onPress={() => {
                    if (status !== tab.value) {
                      setOrdersLoading(true);
                      setStatus(tab.value);
                    }
                  }}
                  className={`rounded-full ${
                    active ? "bg-primary" : "bg-transparent"
                  } ${Platform.OS === "android" ? "px-6 py-4" : "px-8 py-4"
                    }`}
                >
                  <Text
                    className={`text-center font-poppinsMedium ${
                      active ? "text-white" : "text-black" } ${Platform.OS === "android" ? "text-[15px]" : "text-[18px]"
                    }`}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Content */}
          <View className="flex-1">
            {status === "ongoing" && (
              <OngoingOrder
                orderId={order_id}
                onLoadingChange={setOrdersLoading}
              />
            )}

            {status === "completed" && (
              <CompletedOrder onLoadingChange={setOrdersLoading} />
            )}
          </View>
        </View>

        {ordersLoading && (
          <View className="absolute inset-0 z-10">
            <OrdersSkeleton />
          </View>
        )}
      </View>

      {/* Payment Success QR Modal */}
      <Modal
        visible={showQrModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowQrModal(false)}
      >
        <View className="flex-1 bg-black/50 items-center justify-center px-6">

          <View className="w-full rounded-3xl bg-white p-6 items-center">

            {/* Success Icon */}
            <View className="h-16 w-16 rounded-full bg-green-100 items-center justify-center mb-4">
              <Ionicons
                name="checkmark-circle"
                size={42}
                color="#2D5A27"
              />
            </View>

            <Text className="text-xl font-poppinsSemiBold text-gray-900">
              Payment Successful!
            </Text>

            <Text className="text-sm text-gray-500 text-center mt-2">
              Your order has been confirmed. Show this QR code when
              picking up your order.
            </Text>

            {/* QR Code */}
            <View className="mt-6 p-4 bg-white border border-gray-200 rounded-2xl">
              {qrCode ? (
                <Image
                  source={{ uri: qrCode }}
                  style={{ width: 200, height: 200 }}
                  resizeMode="contain"
                  accessibilityLabel="Order pickup QR code"
                />
              ) : null}
            </View>

            {/* Pickup Code */}
            {pickupCode ? (
              <View className="mt-5 items-center">
                <Text className="text-xs text-gray-500 font-poppinsMedium">
                  YOUR PICKUP CODE
                </Text>

                <Text className="text-2xl font-poppinsSemiBold text-primary mt-1">
                  {pickupCode}
                </Text>
              </View>
            ) : null}

            {/* Close Modal */}
            <Pressable
              onPress={() => setShowQrModal(false)}
              className="w-full mt-7 h-14 bg-primary rounded-xl items-center justify-center"
            >
              <Text className="text-white font-poppinsMedium text-base">
                View My Order
              </Text>
            </Pressable>

          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}
