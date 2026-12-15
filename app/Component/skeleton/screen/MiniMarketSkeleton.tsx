import { ScrollView, View } from "react-native";
import Skeleton from "../component/Skeleton";
import SkeletonText from "../component/SkeletonText";

export default function MinimarketSkeleton({
  showCart = false,
}: {
  showCart?: boolean;
}) {
  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 pb-3 pt-4">
        <View className="flex-row items-center gap-2">
          <Skeleton className="h-6 w-6 rounded-full" />
          <SkeletonText width="w-32" height={18} />
        </View>
        <View className="flex-row items-center gap-4">
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-11 w-11 rounded-full" />
          ))}
        </View>
      </View>

      {/* Categories */}
      <View className="flex-row gap-3 px-4 py-2">
        {[1, 2].map((item) => (
          <Skeleton key={item} className="h-9 w-20 rounded-full" />
        ))}
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Promo banner */}
        <Skeleton className="mx-4 mb-5 mt-3 h-40 rounded-2xl" />

        {/* Product rows */}
        {[1, 2, 3, 4].map((item) => (
          <View
            key={item}
            className="mx-5 flex-row justify-between border-b border-gray-100 px-4 py-4"
          >
            <View className="flex-1 justify-center gap-2 pr-4">
              <SkeletonText width="w-3/4" height={17} />
              <SkeletonText width="w-full" />
              <SkeletonText width="w-1/3" />
            </View>
            <View>
              <Skeleton className="h-[90px] w-[100px] rounded-t-md" />
              <Skeleton className="h-12 w-[100px] rounded-md" />
            </View>
          </View>
        ))}
      </ScrollView>

      {showCart && (
        <View className="absolute bottom-4 left-4 right-2 h-16 rounded-t-2xl bg-primary px-4 py-3">
          <Skeleton
            className="h-full w-full rounded-lg"
            style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
          />
        </View>
      )}
    </View>
  );
}
