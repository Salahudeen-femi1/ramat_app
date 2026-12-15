
import { View, ScrollView } from "react-native";
import SkeletonText from "../component/SkeletonText";
import Skeleton from "../component/Skeleton";

export default function ReviewsSkeleton() {
  return (
    <ScrollView
      className="flex-1 bg-[#F9FAF2]"
      contentContainerClassName="p-4"
    >
      <SkeletonText width="w-28" height={22} />

      {/* Rating summary */}
      <View className="bg-white p-5 rounded-2xl mt-6 items-center gap-3">
        <Skeleton className="w-16 h-12 rounded-lg" />
        <Skeleton className="w-28 h-5 rounded-md" />
        <SkeletonText width="w-40" />
      </View>

      {/* Review cards */}
      {[1, 2, 3].map((item) => (
        <View
          key={item}
          className="bg-white rounded-2xl p-4 mt-4 gap-3"
        >
          <View className="flex-row items-center gap-3">
            <Skeleton className="w-11 h-11 rounded-full" />
            <View className="flex-1 gap-2">
              <SkeletonText width="w-1/2" />
              <SkeletonText width="w-1/3" />
            </View>
          </View>
          <SkeletonText width="w-full" />
          <SkeletonText width="w-4/5" />
        </View>
      ))}
    </ScrollView>
  );
}