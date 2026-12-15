
import { View, ScrollView } from "react-native";
import Skeleton from "../component/Skeleton";
import SkeletonText from "../component/SkeletonText";

export default function ProfileSkeleton() {
  return (
    <ScrollView
      className="flex-1 bg-white"
      contentContainerStyle={{ paddingBottom: 20 }}
    >
      {/* Profile header */}
      <View className="h-[350px] items-center overflow-hidden rounded-b-[50px] bg-primary pt-20">
        <Skeleton
          className="h-[150px] w-[150px] rounded-full"
          style={{ backgroundColor: "rgba(255,255,255,0.25)" }}
        />
        <Skeleton
          className="mt-4 h-7 w-40 rounded-md"
          style={{ backgroundColor: "rgba(255,255,255,0.25)" }}
        />
        <Skeleton
          className="mt-3 h-11 w-56 rounded-full"
          style={{ backgroundColor: "rgba(255,255,255,0.25)" }}
        />
      </View>

      {/* Profile and logout actions */}
      <View className="mx-5 my-10 rounded-[30px] bg-gray-100 p-4">
        {[1, 2].map((item) => (
          <View key={item}>
            <View className="flex-row items-center justify-between py-3">
              <View className="flex-row items-center gap-5">
                <Skeleton className="h-16 w-16 rounded-full" />
                <SkeletonText width="w-28" />
              </View>
              <Skeleton className="h-5 w-5 rounded-full" />
            </View>
            {item === 1 && <View className="h-px bg-[#ECECE7]" />}
          </View>
        ))}
        <View className="flex-row items-center gap-5 py-5">
          <Skeleton className="h-14 w-14 rounded-full" />
          <SkeletonText width="w-20" />
        </View>
      </View>
    </ScrollView>
  );
}