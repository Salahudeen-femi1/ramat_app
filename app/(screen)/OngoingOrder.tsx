import React from "react";
import {
  Alert,
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";

import EmptyStateCard from "../Component/card/EmptyStateCard";
import {
  onGoingOrderService,
  orderPickupQrService,
} from "@/services/authServices";
import { OngoingOrderProps } from "@/utility/interface";

const ORDER_STEPS = [
  { key: "confirm", label: "Confirm" },
  { key: "preparing", label: "Preparing" },
  { key: "ready", label: "Ready" },
  { key: "picked", label: "Picked" },
] as const;

const normalizeStatus = (status?: string) =>
  String(status ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");

const getStatusIndex = (status?: string) => {
  const normalized = normalizeStatus(status);
  const aliases: Record<string, string> = {
    confirmed: "confirm",
    accepted: "confirm",
    pending: "confirm",
    received: "confirm",
    readyforpickup: "ready",
    pickedup: "picked",
    complete: "picked",
    completed: "picked",
    canceled: "cancelled",
  };
  const key = aliases[normalized] ?? normalized;
  return ORDER_STEPS.findIndex((step) => step.key === key);
};

function OrderTracker({ status }: { status?: string }) {
  const normalizedStatus = normalizeStatus(status);
  const isCancelled =
    normalizedStatus === "cancelled" || normalizedStatus === "canceled";
  const activeIndex = getStatusIndex(status);

  if (isCancelled) {
    return (
      <View style={[styles.tracker, styles.cancelledTracker]}>
        <View style={styles.cancelledNotice}>
          <View style={styles.cancelledCopy}>
            <Text style={styles.cancelledTitle}>Order cancelled</Text>
            <Text style={styles.cancelledSubtitle}>
              Please contact us if you need help with this order.
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.tracker}>
      <View style={styles.stepList}>
        {ORDER_STEPS.map((step, index) => {
          const isComplete = activeIndex >= 0 && index < activeIndex;
          const isCurrent = index === activeIndex;
          const isReached = isComplete || isCurrent;

          return (
            <View key={step.key} style={styles.stepRow}>
              <View style={styles.stepRail}>
                <View
                  style={[
                    styles.stepMarker,
                    isReached && styles.stepMarkerReached,
                    isCurrent && styles.stepMarkerCurrent,
                  ]}
                />
                {index < ORDER_STEPS.length - 1 && (
                  <View
                    style={[
                      styles.stepConnector,
                      index < activeIndex && styles.stepConnectorComplete,
                    ]}
                  />
                )}
              </View>
              <View style={styles.stepTextWrap}>
                <Text
                  style={[
                    styles.stepLabel,
                    isReached && styles.stepLabelReached,
                    isCurrent && styles.stepLabelCurrent,
                  ]}
                >
                  {step.label}
                </Text>
                {isCurrent && (
                  <Text style={styles.stepHint}>Your order is here</Text>
                )}
              </View>
              {isCurrent && (
                <View style={styles.currentBadge}>
                  <View style={styles.currentDot} />
                  <Text style={styles.currentBadgeText}>NOW</Text>
                </View>
              )}
            </View>
          );
        })}
      </View>
      {activeIndex === -1 && (
        <Text style={styles.statusNote}>
          {status ? `Current status: ${status}` : "Waiting for a status update"}
        </Text>
      )}
      {activeIndex >= 0 && activeIndex < ORDER_STEPS.length - 1 && (
        <Text style={styles.trackerHint}>
          Your order is {ORDER_STEPS[activeIndex].label.toLowerCase()}.
        </Text>
      )}
    </View>
  );
}

function OrderCard({
  item,
  minHeight,
}: {
  item: OngoingOrderProps;
  minHeight: number;
}) {
  const [pickupDetails, setPickupDetails] = React.useState<{
    qrCode: string;
    pickupCode?: string;
  } | null>(null);
  const [isLoadingPickupQr, setIsLoadingPickupQr] = React.useState(false);
  const [showPickupQr, setShowPickupQr] = React.useState(false);
  const status = item.orderStatus ?? item.status;
  const orderNumber = item.id ?? item._id ?? item.orderId;
  const amount = item.totalAmount ?? item.amount;
  const normalizedStatus = normalizeStatus(status);
  const isCancelled =
    normalizedStatus === "cancelled" || normalizedStatus === "canceled";
  const isPickedUp = ["picked", "pickedup", "complete", "completed"].includes(
    normalizedStatus,
  );
  const canShowPickupQr = orderNumber != null && !isCancelled && !isPickedUp;

  const handleShowPickupQr = async () => {
    if (orderNumber == null) {
      return;
    }

    try {
      setIsLoadingPickupQr(true);
      const details = await orderPickupQrService(String(orderNumber));
      setPickupDetails(details);
      setShowPickupQr(true);
    } catch (error) {
      console.error("Unable to load order pickup QR code:", error);
      Alert.alert(
        "Pickup code unavailable",
        "We couldn't load this order's pickup QR code. Please try again.",
      );
    } finally {
      setIsLoadingPickupQr(false);
    }
  };

  return (
    <View style={[styles.orderCard, { minHeight }]}>
      <View style={styles.cardHeader}>
        <View style={styles.orderIdentity}>
          <View style={styles.orderIcon}>
            <Ionicons name="fast-food-outline" size={20} color="#2D5A27" />
          </View>
          <View style={styles.orderTitleWrap}>
            <Text style={styles.orderTitle} numberOfLines={1}>
              {item.orderName ?? item.name ?? "Your order"}
            </Text>
            {orderNumber != null && (
              <Text style={styles.orderNumber}>Order #{String(orderNumber)}</Text>
            )}
          </View>
        </View>
        <View
          style={[
            styles.statusPill,
            isCancelled ? styles.cancelledPill : styles.activePill,
          ]}
        >
          <View
            style={[
              styles.statusDot,
              isCancelled ? styles.cancelledDot : styles.activeDot,
            ]}
          />
          <Text
            style={[
              styles.statusText,
              isCancelled ? styles.cancelledStatusText : styles.activeStatusText,
            ]}
          >
            {status || "In progress"}
          </Text>
        </View>
      </View>

      <View style={styles.cardDivider} />
      <OrderTracker status={status} />

      {canShowPickupQr && (
        <TouchableOpacity
          style={styles.pickupButton}
          onPress={() => void handleShowPickupQr()}
          disabled={isLoadingPickupQr}
          accessibilityRole="button"
          accessibilityLabel={`Show pickup QR code for order ${String(orderNumber)}`}
        >
          {isLoadingPickupQr ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Ionicons name="scan-outline" size={19} color="#FFFFFF" />
          )}
          <Text style={styles.pickupButtonText}>
            {isLoadingPickupQr ? "Loading pickup code..." : "Show pickup QR"}
          </Text>
        </TouchableOpacity>
      )}

      {amount != null && (
        <View style={styles.amountRow}>
          <Text style={styles.amountLabel}>Order total</Text>
          <Text style={styles.amountValue}>₦{String(amount)}</Text>
        </View>
      )}

      <Modal
        visible={showPickupQr}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPickupQr(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.pickupModal}>
            <View style={styles.pickupModalIcon}>
              <Ionicons name="checkmark-circle" size={38} color="#2D5A27" />
            </View>
            <Text style={styles.pickupModalTitle}>Your pickup QR code</Text>
            <Text style={styles.pickupModalCopy}>
              Show this QR code to the vendor when collecting your order.
            </Text>
            {pickupDetails?.qrCode ? (
              <Image
                source={{ uri: pickupDetails.qrCode }}
                style={styles.pickupQrImage}
                resizeMode="contain"
                accessibilityLabel="Order pickup QR code"
              />
            ) : null}
            {pickupDetails?.pickupCode ? (
              <View style={styles.pickupCodeWrap}>
                <Text style={styles.pickupCodeLabel}>PICKUP CODE</Text>
                <Text style={styles.pickupCodeValue}>
                  {pickupDetails.pickupCode}
                </Text>
              </View>
            ) : null}
            <TouchableOpacity
              style={styles.closePickupButton}
              onPress={() => setShowPickupQr(false)}
              accessibilityRole="button"
            >
              <Text style={styles.closePickupButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export default function OngoingOrder({
  orderId,
  onLoadingChange,
}: {
  orderId: string;
  onLoadingChange?: (isLoading: boolean) => void;
}) {
  const [listHeight, setListHeight] = React.useState(0);
  const [listHeaderHeight, setListHeaderHeight] = React.useState(0);

  const {
    data: ongoingOrders = [],
    isLoading: ongoingLoading,
    isError: ongoingError,
    refetch,
    isRefetching,
  } = useQuery<OngoingOrderProps[]>({
    queryKey: ["orders", "ongoing", orderId],
    queryFn: () => onGoingOrderService(orderId),
    enabled: Boolean(orderId),
    staleTime: 0,
    refetchInterval: 20_000,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchIntervalInBackground: true,
  });

  React.useEffect(() => {
    onLoadingChange?.(ongoingLoading);
  }, [ongoingLoading, onLoadingChange]);

  if (ongoingError) {
    return (
      <View style={styles.errorState}>
        <View style={styles.errorIcon}>
          <Ionicons name="cloud-offline-outline" size={24} color="#B42318" />
        </View>
        <Text style={styles.errorTitle}>Couldn’t load your orders</Text>
        <Text style={styles.errorCopy}>
          Check your connection and try again.
        </Text>
        <TouchableOpacity
          onPress={() => void refetch()}
          style={styles.retryButton}
          accessibilityRole="button"
        >
          <Text style={styles.retryButtonText}>Try again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (ongoingLoading) {
    return (
      <View style={styles.loadingState}>
        <ActivityIndicator size="large" color="#2D5A27" />
        <Text style={styles.loadingText}>Loading your orders…</Text>
      </View>
    );
  }

  const orderCardMinHeight = Math.max(
    360,
    listHeight - listHeaderHeight - 64
  );

  return (
    <View
      style={styles.listContainer}
      onLayout={(event) => setListHeight(event.nativeEvent.layout.height)}
    >
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={ongoingOrders}
        keyExtractor={(item, index) =>
          String(item.id ?? item._id ?? item.orderId ?? `ongoing-order-${index}`)
        }
        renderItem={({ item }) => (
          <OrderCard item={item} minHeight={orderCardMinHeight} />
        )}
        ListHeaderComponent={
          <View
            style={styles.listHeader}
            onLayout={(event) =>
              setListHeaderHeight(event.nativeEvent.layout.height)
            }
          >
            <View style={styles.headerIcon}>
              <Ionicons name="receipt-outline" size={22} color="#2D5A27" />
            </View>

            <View style={styles.headerCopy}>
              <View>
                <Text style={styles.heading}>On the way to ready</Text>
                <Text style={styles.subheading}>
                  Track your order and show its pickup QR when collecting.
                </Text>
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <EmptyStateCard
              title="No ongoing orders"
              description="When you place an order, you can follow its progress here."
            />
          </View>
        }
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor="#2D5A27"
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  listContainer: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 32,
    flexGrow: 1,
  },
  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  headerCopy: {
    flex: 1,
  },
  headerIcon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: "#EAF2E8",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  heading: {
    color: "#18251A",
    fontSize: 18,
    fontWeight: "700",
  },
  subheading: {
    color: "#798179",
    fontSize: 12,
    marginTop: 3,
  },
  orderCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#E9EEE8",
    padding: 16,
    marginBottom: 16,
    shadowColor: "#1C2B1D",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  orderIdentity: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    minWidth: 0,
  },
  orderIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#F0F5EF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  orderTitleWrap: {
    flex: 1,
    minWidth: 0,
  },
  orderTitle: {
    color: "#1E2A20",
    fontSize: 15,
    fontWeight: "700",
  },
  orderNumber: {
    color: "#899189",
    fontSize: 11,
    marginTop: 4,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7,
    maxWidth: 135,
  },
  activePill: {
    backgroundColor: "#EFF6ED",
  },
  cancelledPill: {
    backgroundColor: "#FEF0EF",
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  activeDot: {
    backgroundColor: "#39823A",
  },
  cancelledDot: {
    backgroundColor: "#B42318",
  },
  statusText: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "capitalize",
    flexShrink: 1,
  },
  activeStatusText: {
    color: "#2D5A27",
  },
  cancelledStatusText: {
    color: "#B42318",
  },
  cardDivider: {
    height: 1,
    backgroundColor: "#EEF1ED",
    marginTop: 15,
    marginBottom: 15,
  },
  tracker: {
    width: "100%",
    flex: 1,
    paddingTop: 4,
    paddingBottom: 8,
  },
  cancelledTracker: {
    justifyContent: "center",
  },
  stepList: {
    flex: 1,
    justifyContent: "space-between",
  },
  stepRow: {
    minHeight: 48,
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  stepRail: {
    width: 26,
    alignItems: "center",
    alignSelf: "stretch",
    marginRight: 12,
  },
  stepMarker: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: "#DCE3DA",
    backgroundColor: "#FFFFFF",
    zIndex: 1,
  },
  stepConnector: {
    position: "absolute",
    top: 15,
    bottom: -1,
    width: 2,
    backgroundColor: "#E5EAE3",
  },
  stepConnectorComplete: {
    backgroundColor: "#72A96D",
  },
  stepMarkerReached: {
    borderColor: "#2D5A27",
    backgroundColor: "#2D5A27",
  },
  stepMarkerCurrent: {
    borderWidth: 4,
    borderColor: "#DCEBD8",
  },
  stepTextWrap: {
    flex: 1,
    paddingTop: 1,
    paddingBottom: 14,
  },
  stepLabel: {
    color: "#9AA29A",
    fontSize: 13,
    fontWeight: "500",
  },
  stepLabelReached: {
    color: "#526052",
  },
  stepLabelCurrent: {
    color: "#244B20",
    fontWeight: "700",
  },
  stepHint: {
    color: "#899189",
    fontSize: 10,
    marginTop: 4,
  },
  currentBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EFF6ED",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 10,
    marginTop: 1,
  },
  currentDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#39823A",
    marginRight: 4,
  },
  currentBadgeText: {
    color: "#2D5A27",
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  statusNote: {
    color: "#798179",
    fontSize: 11,
    marginTop: 2,
    textAlign: "center",
    marginBottom: 12,
  },
  trackerHint: {
    color: "#899189",
    fontSize: 10,
    textAlign: "center",
    marginTop: 12,
  },
  cancelledNotice: {
    padding: 13,
    borderRadius: 14,
    backgroundColor: "#FEF5F4",
  },
  cancelledCopy: {
    flex: 1,
  },
  cancelledTitle: {
    color: "#A1261C",
    fontSize: 13,
    fontWeight: "700",
  },
  cancelledSubtitle: {
    color: "#8C5D58",
    fontSize: 10,
    lineHeight: 15,
    marginTop: 3,
  },
  amountRow: {
    borderTopWidth: 1,
    borderTopColor: "#EEF1ED",
    marginTop: 8,
    paddingTop: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  amountLabel: {
    color: "#798179",
    fontSize: 11,
  },
  amountValue: {
    color: "#1E2A20",
    fontSize: 14,
    fontWeight: "700",
  },
  pickupButton: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    borderRadius: 14,
    backgroundColor: "#2D5A27",
    marginTop: 16,
    paddingHorizontal: 16,
  },
  pickupButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  pickupModal: {
    width: "100%",
    alignItems: "center",
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    padding: 24,
  },
  pickupModalIcon: {
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 30,
    backgroundColor: "#EAF2E8",
    marginBottom: 12,
  },
  pickupModalTitle: {
    color: "#18251A",
    fontSize: 19,
    fontWeight: "700",
  },
  pickupModalCopy: {
    color: "#798179",
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 8,
  },
  pickupQrImage: {
    width: 210,
    height: 210,
    marginTop: 18,
  },
  pickupCodeWrap: {
    alignItems: "center",
    marginTop: 12,
  },
  pickupCodeLabel: {
    color: "#798179",
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1,
  },
  pickupCodeValue: {
    color: "#2D5A27",
    fontSize: 23,
    fontWeight: "700",
    marginTop: 4,
  },
  closePickupButton: {
    width: "100%",
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "#2D5A27",
    marginTop: 22,
  },
  closePickupButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    minHeight: 260,
  },
  loadingState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  loadingText: {
    color: "#798179",
    fontSize: 13,
  },
  errorState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 28,
  },
  errorIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: "#FEF0EF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  errorTitle: {
    color: "#263328",
    fontSize: 16,
    fontWeight: "700",
  },
  errorCopy: {
    color: "#798179",
    fontSize: 12,
    textAlign: "center",
    marginTop: 6,
  },
  retryButton: {
    marginTop: 18,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: "#2D5A27",
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
});
