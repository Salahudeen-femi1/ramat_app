import { useAuth } from '@/context/AuthContext'
import { usePadding } from '@/context/PaddingProvider'
import { Ionicons } from '@expo/vector-icons'
import { Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

const ProfileDetails = () => {

  const { user } = useAuth();
  const padding = usePadding();

  const email = `${user?.email ?? ""}`;

  const displayEmail =
    email.length > 27 ? `${email.slice(0, 25)}-` : email;

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex flex-col gap-6 p-5">
        <View>
          <Text className="font-poppinsMedium text-[18px] text-black/70 mb-3" >Account Name</Text>

          <View className="flex-row gap-5 border border-gray-300 px-6 py-5 rounded-xl bg-white"
          >
            <Ionicons
              name='person-outline'
              size={20}
              color="#14532D"
            />
            <Text className="text-[20px] font-poppinsRegular text-black/70">
              {user?.first_name} {user?.last_name}
            </Text>
          </View>
        </View>

        <View>
          <Text className="font-poppinsMedium text-[18px] text-black/70 mb-3" >Email</Text>

          <View className="flex-row gap-5 border border-gray-300 px-6 py-5 rounded-xl bg-white"
          >
            <Ionicons
              name='mail-outline'
              size={20}
              color="#14532D"
            />
            <Text className="text-[20px] font-poppinsRegular text-black/70">
              {displayEmail}
            </Text>
          </View>
        </View>

        <View>
          <Text className="font-poppinsMedium text-[18px] text-black/70 mb-3" >Phone Number</Text>

          <View className="flex-row gap-5 border border-gray-300 px-6 py-5 rounded-xl bg-white  ">
            <Ionicons
              name='call-outline'
              size={20}
              color="#14532D"
            />
            <Text className="text-[20px] font-poppinsRegular text-black/70">
              {user?.phone}
            </Text>
          </View>
        </View>

        <View>
          <Text className="font-poppinsMedium text-[18px] text-black/70 mb-3" >Gender</Text>

          <View className="flex-row gap-5 border border-gray-300 px-6 py-5 rounded-xl bg-white  ">
            <Ionicons
              name='person-outline'
              size={20}
              color="#14532D"
            />
            <Text className="text-[20px] font-poppinsRegular text-black/70">
              {user?.gender}
            </Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  )
}

export default ProfileDetails