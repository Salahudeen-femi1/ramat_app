import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { ScrollView, Text, View } from "react-native";
import { orderSummary } from "@/services/authServices";
import { calculateServiceFee } from "@/utility/orderPricing";
import OrderDetailSkeleton from "../../Component/skeleton/screen/OrderDetailSkeleton";

type DataRecord = Record<string, unknown>;

type OrderExtra = {
  name: string;
  quantity: number;
  price: number | null;
};

type OrderLine = {
  name: string;
  quantity: number;
  price: number | null;
  extras: OrderExtra[];
  amount: number | null;
};

const toRecord = (value: unknown): DataRecord | null => {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as DataRecord;
  }
  return null;
};

const getValue = (
  record: DataRecord | null,
  keys: string[],
): unknown => {
  for (const key of keys) {
    const value = record?.[key];
    if (value !== undefined && value !== null) {
      return value;
    }
  }
  return undefined;
};

const getText = (value: unknown): string | null => {
  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }
  return null;
};

const getAmount = (value: unknown): number | null => {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }
  const parsed = Number(value.replace(/[₦,\s]/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
};

const getQuantity = (value: unknown): number => {
  const parsed = getAmount(value);
  return parsed !== null && parsed > 0 ? Math.floor(parsed) : 1;
};

const formatMoney = (amount: number | null): string =>
  amount === null
    ? "Not provided"
    : `₦${amount.toLocaleString("en-NG", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

const formatOrderDate = (value: string | null): string => {
  if (!value) {
    return "Not provided";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
};

const parseOrder = (value: unknown): DataRecord | null => {
  if (typeof value !== "string") {
    return null;
  }
  try {
    return toRecord(JSON.parse(value) as unknown);
  } catch (error) {
    console.error("Unable to read order details from navigation.", error);
    return null;
  }
};

const parseOrderSummary = (value: unknown): DataRecord | null => {
  const response = toRecord(value);
  if (!response) {
    return null;
  }
  const nestedOrder = toRecord(
    getValue(response, ["order", "summary", "orderSummary"]),
  );
  if (nestedOrder) {
    return nestedOrder;
  }
  const nestedData = toRecord(getValue(response, ["data"]));
  return (
    toRecord(getValue(nestedData, ["order", "summary", "orderSummary"])) ??
    nestedData ??
    response
  );
};

const getOrderLines = (order: DataRecord | null): OrderLine[] => {
  const rawItems = getValue(order, ["items", "orderItems"]);
  if (!Array.isArray(rawItems)) {
    return [];
  }

  return rawItems.flatMap((rawItem, index) => {
    const item = toRecord(rawItem);
    if (!item) {
      return [];
    }

    const menuItem = toRecord(getValue(item, ["menuItem", "product"]));
    const name =
      getText(getValue(item, ["name", "title"])) ??
      getText(getValue(menuItem, ["name", "title"])) ??
      `Order item ${index + 1}`;
    const price = getAmount(
      getValue(item, ["unitPrice", "unit_price", "price"]) ??
        getValue(menuItem, ["price"]),
    );
    const quantity = getQuantity(getValue(item, ["quantity", "count"]));
    const rawExtras =
      getValue(item, ["selectedExtras", "extras"]) ??
      getValue(menuItem, ["extras"]);
    const groupedExtras = new Map<string, OrderExtra>();

    if (Array.isArray(rawExtras)) {
      for (const rawExtra of rawExtras) {
        const extra = toRecord(rawExtra);
        if (!extra) {
          continue;
        }
        const extraName =
          getText(getValue(extra, ["name", "label", "title"])) ?? "Extra";
        const extraPrice = getAmount(getValue(extra, ["price", "amount"]));
        const extraQuantity = getQuantity(
          getValue(extra, ["quantity", "count"]),
        );
        const key = `${extraName}:${extraPrice ?? "unknown"}`;
        const existing = groupedExtras.get(key);
        groupedExtras.set(key, {
          name: extraName,
          price: extraPrice,
          quantity: (existing?.quantity ?? 0) + extraQuantity,
        });
      }
    }

    const extras = [...groupedExtras.values()];
    const extrasTotal = extras.every((extra) => extra.price !== null)
      ? extras.reduce(
          (sum, extra) => sum + (extra.price ?? 0) * extra.quantity,
          0,
        )
      : null;
    const amount =
      price !== null && extrasTotal !== null
        ? (price + extrasTotal) * quantity
        : getAmount(getValue(item, ["lineTotal", "totalPrice", "amount"]));

    return [{ name, quantity, price, extras, amount }];
  });
};

export default function OrderDetails() {
  const { order: orderParam } = useLocalSearchParams<{ order?: string }>();
  const listedOrder = useMemo(() => parseOrder(orderParam), [orderParam]);
  const orderId = getText(
    getValue(listedOrder, ["orderId", "id", "_id"]),
  );
  const {
    data: summaryResponse,
    isError: summaryError,
    isLoading: isSummaryLoading,
  } = useQuery({
    queryKey: ["order-summary", orderId],
    queryFn: () => {
      if (!orderId) {
        throw new Error("An order ID is required to fetch order details.");
      }
      return orderSummary(orderId);
    },
    enabled: Boolean(orderId),
  });
  const order = useMemo(
    () => parseOrderSummary(summaryResponse) ?? listedOrder,
    [summaryResponse, listedOrder],
  );
  const lines = useMemo(() => getOrderLines(order), [order]);
  const itemCount = lines.reduce((sum, item) => sum + item.quantity, 0);

  const calculatedSubtotal =
    lines.length > 0 && lines.every((item) => item.amount !== null)
      ? lines.reduce((sum, item) => sum + (item.amount ?? 0), 0)
      : null;
  const subtotal =
    getAmount(getValue(order, ["subtotal", "subTotal"])) ?? calculatedSubtotal;
  const serviceFeeFromOrder = getAmount(
    getValue(order, ["serviceFee", "service_fee", "serviceCharge"]),
  );
  const serviceFee =
    serviceFeeFromOrder ??
    (subtotal !== null ? calculateServiceFee(subtotal) : null);
  const total =
    getAmount(getValue(order, ["totalAmount", "total_amount", "total"])) ??
    (subtotal !== null && serviceFee !== null ? subtotal + serviceFee : null);
  const payment = toRecord(getValue(order, ["payment", "transaction"]));
  const paymentMethod =
    getText(
      getValue(order, ["paymentMethod", "payment_method"]) ??
        getValue(payment, ["method", "provider", "name"]),
    ) ?? "Bachs Payment";
  const pickupCode =
    getText(
      getValue(order, [
        "pickupCode",
        "pickup_code",
        "ordertag",
        "orderTag",
      ]),
    ) ??
    getText(getValue(order, ["orderId", "id", "_id"])) ??
    "Not available";
  const orderDate = formatOrderDate(
    getText(getValue(order, ["createdAt", "created_at", "date"])),
  );

  if (isSummaryLoading) {
    return <OrderDetailSkeleton />;
  }

  return (
    <ScrollView
      className="flex-1 bg-[#F4F7F2]"
      contentContainerStyle={{ paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="bg-primary px-6 pb-14 pt-6">
        <View className="flex-row items-center">
          <View className="mr-4 h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
            <Ionicons name="bag-handle-outline" size={29} color="#FFFFFF" />
          </View>
          <View>
            <Text className="font-poppinsSemiBold text-xl text-white">
              Ramat Pickup
            </Text>
            <Text className="mt-1 font-poppinsRegular text-sm text-white/75">
              Order receipt
            </Text>
          </View>
        </View>

        <View className="mt-7 flex-row items-center justify-between rounded-2xl bg-white/10 px-4 py-4">
          <View className="flex-1">
            <Text className="font-poppinsMedium text-[11px] tracking-widest text-white/75">
              PICKUP CODE
            </Text>
            <Text className="mt-1 font-poppinsSemiBold text-2xl tracking-wider text-white">
              {pickupCode}
            </Text>
          </View>
          <View className="ml-3 h-11 w-11 items-center justify-center rounded-xl bg-white/15">
            <Ionicons name="ticket-outline" size={23} color="#FFFFFF" />
          </View>
        </View>

        <View className="mt-4 flex-row items-center">
          <Ionicons name="calendar-outline" size={17} color="#FFFFFF" />
          <Text className="ml-2 font-poppinsRegular text-sm text-white/90">
            {orderDate}
          </Text>
        </View>
      </View>

      <View className="-mt-7 mx-4 rounded-3xl bg-white px-5 pb-6 pt-6 shadow-sm">
        {summaryError && (
          <Text className="mb-4 rounded-xl bg-amber-50 px-3 py-2 font-poppinsRegular text-xs text-amber-800">
            Could not refresh this order from the server. Showing the saved
            order information instead.
          </Text>
        )}
        <View className="mb-5 flex-row items-center justify-between">
          <View>
            <Text className="font-poppinsSemiBold text-lg text-gray-900">
              Your order
            </Text>
            <Text className="mt-1 font-poppinsRegular text-sm text-gray-500">
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </Text>
          </View>
          <View className="flex-row items-center rounded-full bg-green-50 px-3 py-2">
            <View className="mr-2 h-2 w-2 rounded-full bg-primary" />
            <Text className="font-poppinsMedium text-xs text-primary">
              Completed
            </Text>
          </View>
        </View>

        {lines.length > 0 ? (
          lines.map((item, index) => (
            <View
              key={`${item.name}-${index}`}
              className={`py-4 ${index < lines.length - 1 ? "border-b border-gray-100" : ""}`}
            >
              <View className="flex-row items-start">
                <View className="mr-3 h-9 min-w-9 items-center justify-center rounded-xl bg-[#F0F5ED] px-2">
                  <Text className="font-poppinsSemiBold text-sm text-primary">
                    ×{item.quantity}
                  </Text>
                </View>
                <View className="flex-1">
                  <Text className="font-poppinsMedium text-[15px] text-gray-900">
                    {item.name}
                  </Text>
                  {item.price !== null && (
                    <Text className="mt-1 font-poppinsRegular text-xs text-gray-500">
                      {formatMoney(item.price)} each
                    </Text>
                  )}
                  {item.extras.map((extra, extraIndex) => (
                    <View
                      key={`${extra.name}-${extraIndex}`}
                      className="mt-2 flex-row items-center justify-between"
                    >
                      <Text className="flex-1 font-poppinsRegular text-xs text-gray-500">
                        + {extra.name}
                        {extra.quantity > 1 ? ` ×${extra.quantity}` : ""}
                      </Text>
                      <Text className="ml-3 font-poppinsRegular text-xs text-gray-500">
                        {formatMoney(
                          extra.price === null
                            ? null
                            : extra.price * extra.quantity * item.quantity,
                        )}
                      </Text>
                    </View>
                  ))}
                </View>
                <Text className="ml-3 font-poppinsSemiBold text-sm text-gray-900">
                  {formatMoney(item.amount)}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <View className="rounded-2xl bg-gray-50 px-4 py-5">
            <Text className="font-poppinsRegular text-sm text-gray-500">
              Order items are unavailable. Please return to your completed
              orders and open this receipt again.
            </Text>
          </View>
        )}

        <View className="my-5 border-t border-dashed border-gray-200" />

        <View className="flex-row justify-between py-1.5">
          <Text className="font-poppinsRegular text-sm text-gray-500">
            Subtotal
          </Text>
          <Text className="font-poppinsMedium text-sm text-gray-800">
            {formatMoney(subtotal)}
          </Text>
        </View>
        <View className="flex-row justify-between py-1.5">
          <Text className="font-poppinsRegular text-sm text-gray-500">
            Service fee (0.75%)
          </Text>
          <Text className="font-poppinsMedium text-sm text-gray-800">
            {formatMoney(serviceFee)}
          </Text>
        </View>
        <View className="mt-3 flex-row justify-between border-t border-gray-100 pt-4">
          <Text className="font-poppinsSemiBold text-base text-gray-900">
            Total
          </Text>
          <Text className="font-poppinsSemiBold text-lg text-primary">
            {formatMoney(total)}
          </Text>
        </View>

        <View className="mt-6 border-t border-gray-100 pt-5">
          <Text className="mb-3 font-poppinsMedium text-sm text-gray-500">
            Payment method
          </Text>
          <View className="flex-row items-center rounded-2xl bg-[#F7F9F6] px-4 py-3">
            <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl bg-white">
              <Ionicons name="card-outline" size={21} color="#2D5A27" />
            </View>
            <Text className="font-poppinsMedium text-sm text-gray-900">
              {paymentMethod}
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
