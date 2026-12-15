
import { View, ScrollView } from "react-native";
import Skeleton from "../component/Skeleton";
import SkeletonOrderCard from "../component/SkeletonOrderCard";

export default function OrdersSkeleton() {
  return (
    <View className="flex-1 bg-[#F9FAF2] p-4">
      {/* Tabs */}
      <View className="mx-4 my-4 flex-row items-center justify-center gap-3 rounded-full bg-gray-100 py-2">
        <Skeleton className="h-10 w-28 rounded-full" />
        <Skeleton className="h-10 w-28 rounded-full bg-[#D9DED6]" />
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {[1, 2, 3].map((item) => (
          <SkeletonOrderCard key={item} />
        ))}
      </ScrollView>
    </View>
  );
}
