
import { View, ScrollView } from "react-native";
import SkeletonText from "../component/SkeletonText";
import Skeleton from "../component/Skeleton";

export default function CheckoutSkeleton() {
  return (
    <ScrollView
      className="flex-1 bg-white"
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
    >
      {/* Pickup time */}
      <View className="mb-6">
        <SkeletonText width="w-24" />
        <Skeleton className="mt-2 h-14 w-full rounded-xl" />
      </View>

      {/* Pickup outlet */}
      <View className="mb-8">
        <SkeletonText width="w-28" />
        <Skeleton className="mt-2 h-14 w-full rounded-xl" />
      </View>

      {/* Order summary */}
      <View className="mb-4 flex-row items-center justify-between">
        <SkeletonText width="w-32" height={20} />
        <SkeletonText width="w-24" />
      </View>
      <View className="overflow-hidden rounded-xl border border-gray-200">
        {[1, 2].map((item) => (
          <View
            key={item}
            className="border-b border-gray-100 px-4 py-4"
          >
            <View className="flex-row items-start justify-between">
              <View className="flex-1 gap-2">
                <SkeletonText width="w-2/3" />
                <SkeletonText width="w-1/3" />
              </View>
              <Skeleton className="h-4 w-16 rounded-md" />
            </View>
            <View className="ml-2 mt-3 gap-2">
              <SkeletonText width="w-16" />
              <SkeletonText width="w-1/2" />
            </View>
          </View>
        ))}
      </View>

      {/* Total and payment button */}
      <View className="mt-5 gap-4">
        {[1, 2, 3].map((item) => (
          <View key={item} className="flex-row justify-between">
            <SkeletonText width="w-28" />
            <SkeletonText width="w-20" />
          </View>
        ))}
        <Skeleton className="h-14 w-full rounded-md" />
      </View>
    </ScrollView>
  );
}