
import { View, ScrollView } from "react-native";
import SkeletonText from "../component/SkeletonText";
import Skeleton from "../component/Skeleton";

export default function CartSkeleton() {
  return (
    <View className="flex-1 bg-[#F9FAF2] p-4">
      <SkeletonText width="w-24" height={24} />

      <ScrollView className="mt-6">
        {[1, 2, 3].map((item) => (
          <View
            key={item}
            className="flex-row gap-3 bg-white p-3 rounded-2xl mb-4"
          >
            <Skeleton className="w-20 h-20 rounded-xl" />

            <View className="flex-1 justify-between py-1">
              <SkeletonText width="w-3/4" />
              <SkeletonText width="w-1/3" />

              <View className="flex-row justify-between">
                <SkeletonText width="w-1/4" />
                <Skeleton className="w-20 h-7 rounded-lg" />
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Order summary */}
      <View className="bg-white rounded-2xl p-4 gap-4">
        <SkeletonText width="w-32" height={18} />

        {[1, 2, 3].map((item) => (
          <View key={item} className="flex-row justify-between">
            <SkeletonText width="w-1/3" />
            <SkeletonText width="w-20" />
          </View>
        ))}

        <Skeleton className="w-full h-12 rounded-xl" />
      </View>
    </View>
  );
}
