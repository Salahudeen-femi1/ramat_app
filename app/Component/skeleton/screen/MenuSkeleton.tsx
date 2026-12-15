
import { View, ScrollView } from "react-native";
import SkeletonText from "../component/SkeletonText";
import Skeleton from "../component/Skeleton";
import SkeletonFoodCard from "../component/SkeletonFoodCard";

export default function MenuSkeleton({
  showCart = false,
}: {
  showCart?: boolean;
}) {
  return (
    <View className="flex-1 bg-white">
      <ScrollView
        className="flex-1"
        contentContainerClassName="p-4"
        showsVerticalScrollIndicator={false}
      >
      {/* Header */}
      <View className="flex-row justify-between items-center mb-6">
        <View className="gap-2">
          <SkeletonText width="w-28" height={13} />
          <SkeletonText width="w-40" height={20} />
        </View>
        <Skeleton className="w-11 h-11 rounded-full" />
      </View>

      {/* Banner */}
      <Skeleton className="w-full h-40 rounded-2xl mb-6" />

      {/* Search */}
      <Skeleton className="w-full h-12 rounded-xl mb-6" />

      {/* Categories */}
      <View className="flex-row gap-3 mb-6">
        {[1, 2, 3, 4].map((item) => (
          <Skeleton
            key={item}
            className="w-20 h-9 rounded-full"
          />
        ))}
      </View>

      {/* Section heading */}
      <View className="flex-row justify-between mb-4">
        <SkeletonText width="w-28" height={18} />
        <SkeletonText width="w-16" />
      </View>

      {/* Food list */}
      {[1, 2, 3, 4].map((item) => (
        <SkeletonFoodCard key={item} />
      ))}
      </ScrollView>
      {showCart && (
        <View className="absolute bottom-4 left-4 right-2 rounded-t-2xl bg-primary px-4 py-3">
          <Skeleton
            className="h-12 w-full rounded-lg"
            style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
          />
        </View>
      )}
    </View>
  );
}
