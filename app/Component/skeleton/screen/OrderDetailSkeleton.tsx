
import { View, ScrollView } from "react-native";
import SkeletonText from "../component/SkeletonText";
import Skeleton from "../component/Skeleton";

export default function OrderDetailsSkeleton() {
  return (
    <ScrollView
      className="flex-1 bg-[#F4F7F2]"
      contentContainerStyle={{ paddingBottom: 32 }}
    >
      {/* Brand and pickup code */}
      <View className="bg-primary px-6 pb-14 pt-6">
        <View className="flex-row items-center">
          <Skeleton
            className="mr-4 h-14 w-14 rounded-2xl"
            style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
          />
          <View className="gap-2">
            <Skeleton
              className="h-5 w-36 rounded-md"
              style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
            />
            <Skeleton
              className="h-4 w-24 rounded-md"
              style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
            />
          </View>
        </View>
        <View
          className="mt-7 flex-row items-center justify-between rounded-2xl px-4 py-4"
          style={{ backgroundColor: "rgba(255,255,255,0.1)" }}
        >
          <View className="gap-2">
            <Skeleton
              className="h-3 w-24 rounded-md"
              style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
            />
            <Skeleton
              className="h-7 w-36 rounded-md"
              style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
            />
          </View>
          <Skeleton
            className="h-11 w-11 rounded-xl"
            style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
          />
        </View>
        <View className="mt-4">
          <Skeleton
            className="h-4 w-40 rounded-md"
            style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
          />
        </View>
      </View>

      {/* Receipt card */}
      <View className="-mt-7 mx-4 rounded-3xl bg-white px-5 pb-6 pt-6">
        <View className="mb-5 flex-row items-center justify-between">
          <View className="gap-2">
            <SkeletonText width="w-32" height={20} />
            <SkeletonText width="w-20" />
          </View>
          <Skeleton className="h-8 w-24 rounded-full" />
        </View>

        {[1, 2].map((item) => (
          <View
            key={item}
            className="flex-row items-start border-b border-gray-100 py-4"
          >
            <Skeleton className="mr-3 h-9 w-9 rounded-xl" />
            <View className="flex-1 gap-2">
              <SkeletonText width="w-2/3" />
              <SkeletonText width="w-1/3" />
              <SkeletonText width="w-1/2" />
            </View>
            <Skeleton className="ml-3 h-4 w-16 rounded-md" />
          </View>
        ))}

        <View className="my-5 gap-4">
          {[1, 2, 3].map((item) => (
            <View key={item} className="flex-row justify-between">
              <SkeletonText width="w-24" />
              <SkeletonText width="w-20" />
            </View>
          ))}
        </View>

        <View className="border-t border-gray-100 pt-5">
          <SkeletonText width="w-28" />
          <Skeleton className="mt-3 h-16 w-full rounded-2xl" />
        </View>
      </View>
    </ScrollView>
  );
}
