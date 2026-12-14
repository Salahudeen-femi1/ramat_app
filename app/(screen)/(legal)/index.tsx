import { View, Text, ScrollView, TouchableOpacity } from 'react-native'
import React from 'react'
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Toast from 'react-native-toast-message';
import { deleteAccountService } from '@/services/authServices';
import { useMutation } from '@tanstack/react-query';
import ConfirmDialog from '@/app/Component/modal/ConfirmDialog';

const Legal = () => {


  const [openDeleteModal, setOpenDeleteModal] = React.useState(false)

  const legalPage = [
    {
      id: 1,
      title: "Privacy Policy",
      icon: "lock-closed-outline",
      route: "/(screen)/(legal)/(pages)/PrivacyPolicyScreen",
    },
    {
      id: 2,
      title: "Terms of Use",
      icon: "bulb-outline",
      route: "/(screen)/(legal)/(pages)/TermOfUse",
    },
    {
      id: 3,
      title: "Help Center",
      icon: "help-circle-outline",
      route: "/(screen)/(legal)/(pages)/HelpCenterScreen",
    },
    {
      id: 4,
      title: "Contact Support",
      icon: "chatbubbles-outline",
      route: "/(screen)/(legal)/(pages)/ContactSupportScreen",
    },
    {
      id: 5,
      title: "Rate Our App",
      icon: "star-outline",
      route: "/(screen)/(legal)/(pages)/RateScreen",
    }
  ] as const;

  const handleDeleteAccount = () => {
    setOpenDeleteModal(true)
  }
  const deleteAccountMutation = useMutation({
    mutationFn: deleteAccountService,
    onSuccess: () => {
      setOpenDeleteModal(false);
      router.replace("/(auth)/register");

      Toast.show({ type: 'success', text1: 'Account Deleted', text2: 'Your account has been successfully deleted' });
    },
    onError: (error: any) => {
      console.error("Delete account failed:", error);
      Toast.show({ type: 'error', text1: 'Error', text2: 'Failed to delete account' });
    }
  });

  const handleConfirmDelete = () => {
    deleteAccountMutation.mutate();
  }

  return (
    <View className="flex-1 bg-white">
      <ScrollView
        showsVerticalScrollIndicator={false}
        className="bg-white p-3">

        {legalPage.map((item, index) => (
          <View key={item.id}>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push(item.route)}
              className="flex-row items-center justify-between py-6"
            >

              <View className="flex-row items-center gap-5">

                {/* Icon Circle */}
                <View className="w-16 h-16 rounded-full bg-white items-center justify-center">

                  <Ionicons
                    name={item.icon as any}
                    size={25}
                    color="#14532D"
                  />
                </View>

                {/* Title */}
                <Text className="text-18px] text-black font-poppinsMedium">
                  {item.title}
                </Text>
              </View>

              <Ionicons
                name="chevron-forward"
                size={22}
                color="#7C7C7C"
              />
            </TouchableOpacity>

            {index !== legalPage.length - 1 && (
              <View className="h-[1px] bg-[#ECECE7]" />
            )}
          </View>
        ))}


        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleDeleteAccount}
          className="py-3 rounded-[30px] flex-row justify-center mt-5 items-center bg-[#F6B8B8]"
        >

          <View className="w-14 h-14 rounded-full items-center justify-center">

            <MaterialCommunityIcons
              name="trash-can"
              size={22}
              color="#C62828"
            />
          </View>

          <Text className="text-[#C62828] text-[18px] font-poppinsMedium">
            Delete Account
          </Text>

        </TouchableOpacity>
      </ScrollView>

      <ConfirmDialog
        isOpen={openDeleteModal}
        title="Are you sure you want to delete your Account?"
        message="This action cannot be undone."
        confirmText="Yes, Confirm"
        cancelText="Cancel"
        onCancel={() => setOpenDeleteModal(false)}
        onConfirm={handleConfirmDelete}
        isLoading={false}
      />
    </View>
  )
}

export default Legal