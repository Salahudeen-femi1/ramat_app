import { View } from "react-native";
import Skeleton from "./Skeleton";
import SkeletonText from "./SkeletonText";

export default function SkeletonFoodCard() {
  return (
    <View className="flex-row items-center gap-3 mb-4">
      <Skeleton className="w-24 h-24 rounded-xl" />

      <View className="flex-1 gap-2">
        <SkeletonText width="w-3/4" height={15} />
        <SkeletonText width="w-full" height={10} />
        <SkeletonText width="w-1/3" height={13} />
      </View>

      <Skeleton className="w-8 h-8 rounded-full" />
    </View>
  );
}