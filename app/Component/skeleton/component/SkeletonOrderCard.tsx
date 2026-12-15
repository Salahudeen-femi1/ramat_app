import { View } from "react-native";
import Skeleton from "./Skeleton";
import SkeletonText from "./SkeletonText";

export default function SkeletonOrderCard() {
  return (
    <View className="bg-white p-4 rounded-2xl mb-4 gap-3">
      <View className="flex-row justify-between">
        <SkeletonText width="w-1/3" height={14} />
        <Skeleton className="w-20 h-6 rounded-full" />
      </View>

      <View className="flex-row items-center gap-3">
        <Skeleton className="w-16 h-16 rounded-xl" />

        <View className="flex-1 gap-2">
          <SkeletonText width="w-2/3" />
          <SkeletonText width="w-1/3" />
        </View>
      </View>

      <View className="flex-row justify-between">
        <SkeletonText width="w-1/4" />
        <SkeletonText width="w-1/3" />
      </View>
    </View>
  );
}