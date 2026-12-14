import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { getMenuService } from "@/services/authServices";
import { FoodProps } from "@/utility/interface";
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import React from "react";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import PromoCarousel from "../Component/banner/PromoCarousel";
import EmptyStateCard from "../Component/card/EmptyStateCard";
import FoodCard from "../Component/card/FoodCard";
import SearchBar from "../Component/search/SearchBar";
import { image } from "../constants/image";
import { usePadding } from "@/context/PaddingProvider";
import AsyncStorage from "@react-native-async-storage/async-storage";
const promoImages = [
  {
    id: "1",
    image: image.banner1,
  },
  {
    id: "2",
    image: image.banner2,
  },
  {
    id: "3",
    image: image.banner5,
  },
];

export default function Index() {

  const [activeTab, setActiveTab] = React.useState('All');
  const [searchModal, setSearchModal] = React.useState(false);

  const { user } = useAuth()
  const { cartCount } = useCart()
  const padding = usePadding();

  const {
    data: foods = [],
    isLoading,
    isRefetching,
    isError,
    refetch: refreshFoodItems,
  } = useQuery<FoodProps[]>({
      queryKey: ["foods", activeTab],
      queryFn: () => getMenuService(activeTab),
      refetchInterval: 30_000,
    });

  const filteredFoods = React.useMemo(() => {
    if (activeTab === 'All') {
      return foods;
    }

    const normalizedTab = activeTab.toLowerCase();

    return foods.filter((item) => {
      const normalizedCategory = String(item.category ?? '').toLowerCase();
      return normalizedCategory === normalizedTab;
    });
  }, [activeTab, foods]);

  const handleResetOnboarding = async () => {
    try {
      await AsyncStorage.clear();
      router.replace("/(onboarding)/stepOne");
    } catch (error) {
      console.error("Failed to clear AsyncStorage:", error);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white relative">
      <View
        style={{
          padding: padding.screen
        }}
      >
        {/* FIXED HEADER */}
        <View className="px-4 pt-4 pb-3 flex-row justify-between items-center">
          <View className="flex-row items-center gap-1 bg-gray-100 w-40 px-4 py-2 rounded-full ">
            <Ionicons name="location" size={22} color="#2D5A27" />

            <Text className="text-lg font-poppinsMedium">Saki west...</Text>
          </View>

          <View className="flex-row items-center gap-2">

            <Pressable onPress={() => setSearchModal(true)} className="mr-1 w-19 h-19 p-2 rounded-full bg-gray-100 items-center justify-center">
              <Ionicons name="search" size={24} color="#2D5A27" />
            </Pressable>

            <Pressable onPress={() => router.push('/(screen)/(qr-code)')} className="mr-1 w-19 h-19 p-2 rounded-full bg-gray-100 items-center justify-center">
              <Ionicons name="scan" size={26} color="#2D5A27" />
            </Pressable>

            <TouchableOpacity
              onPress={() => router.push('/(screen)/(cart)')}
              activeOpacity={0.8}
              className="mr-1 w-19 h-19 p-2 rounded-full bg-gray-100 items-center justify-center"
            >
              <View className="relative">
                <Ionicons name="cart" size={26} color="#2D5A27" />
                {cartCount > 0 && (
                  <View className="absolute -top-2 -right-2 min-w-5 h-5 rounded-full bg-red-500 items-center justify-center px-1">
                    <Text className="text-[10px] text-white font-bold">{cartCount}</Text>
                  </View>
                )}
              </View>

            </TouchableOpacity>
          </View>

        </View>

        {/* Welcome */}
        <View className="px-4 py-2">
          <Text className="text-xl font-poppinsMedium">
            Welcome, {user?.first_name}
          </Text>
          {/* <Pressable onPress={handleResetOnboarding}>
            <Text className="text-blue-500 underline">Onboarding</Text>
          </Pressable> */}

          <Text className="text-sm text-gray-500 font-poppinsRegular">
            What would you like to eat today?
          </Text>
        </View>

        {/* Tabs */}
        <View className="px-4 py-2">
          <View className="flex-row">
            {['All', 'Rice', 'Drinks', 'Swallow'].map((tab) => (
              <TouchableOpacity
                key={tab}
                onPress={() => setActiveTab(tab)}
                className={`px-4 py-2 font-poppinsMedium rounded-full mr-2 ${activeTab === tab ? 'bg-primary text-white' : 'bg-gray-100'
                  }`}
              >
                <Text className={activeTab === tab ? 'text-white' : 'text-black'}>{tab}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

      </View>

      {/* SCROLLABLE CONTENT */}
      <FlatList
        data={filteredFoods}
        keyExtractor={(item, index) => item.id || item._id || String(index)}
        renderItem={({ item }) => (
          <FoodCard {...item} />
        )}
        refreshControl={
          <RefreshControl
            onRefresh={async () => {
              await refreshFoodItems();
            }}
            refreshing={isRefetching}
          />
        }

        ListHeaderComponent={
          <View>
            <PromoCarousel images={promoImages} />
          </View>
        }
        ListEmptyComponent={
          isLoading ? (
            <View className="py-12 items-center justify-center">
              <ActivityIndicator color="#2D5A27" size="large" />
            </View>
          ) : isError ? (
            <View className="py-8 items-center justify-center">
              <Text className="font-medium text-center">
                Something went wrong. Please try again.
              </Text>
              <Pressable
                onPress={() => void refreshFoodItems()}
                className="mt-3 rounded-full bg-primary px-5 py-2"
              >
                <Text className="font-medium text-white">Try again</Text>
              </Pressable>
            </View>
          ) : (
            <EmptyStateCard
              title="No items added"
              description="Try adding food contenet from the admin side"
            />
          )
        }
        contentContainerStyle={{ paddingBottom: 120 }}
      />

      {cartCount > 0 && (
        <TouchableOpacity
          onPress={() => router.push('/(screen)/(cart)')}
          activeOpacity={0.85}
          className="absolute bottom-4 left-4 right-2 rounded-t-2xl bg-primary px-4 py-3 flex-row items-center justify-between"
        >
          <View>
            <Text className="text-white font-semibold">Proceed to order</Text>
            <Text className="text-white/90 text-sm">
              {cartCount} {cartCount === 1 ? 'item' : 'items'}
            </Text>
          </View>
          <Text className="text-white font-semibold">View cart</Text>
        </TouchableOpacity>
      )}
      {/* Search modal component (controlled via props) */}
      <SearchBar
        searchModal={searchModal}
        setSearchModal={setSearchModal}
        position="top"
        searchType="food"
      />

    </SafeAreaView>
  );
}
