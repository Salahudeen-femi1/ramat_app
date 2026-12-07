import { miniMarketService } from '@/services/authServices'
import { martItem } from '@/utility/interface'
import { Ionicons } from '@expo/vector-icons'
import { useQuery } from '@tanstack/react-query'
import { router } from 'expo-router'
import React from 'react'
import { ActivityIndicator, FlatList, Pressable, RefreshControl, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import PromoCarousel from '../Component/banner/PromoCarousel'
import { image } from '../constants/image'

import EmptyStateCard from '../Component/card/EmptyStateCard'
import SearchBar from '../Component/search/SearchBar'

import MartCard from '../Component/card/MartCard'
import { useCart } from '@/context/CartContext'

const promoImages = [
  {
    id: "1",
    image: image.banner3,
  },
  {
    id: "2",
    image: image.banner4,
  },
  {
    id: "3",
    image: image.banner6,
  },
];

const Minimart = () => {

  const [activeTab, setActiveTab] = React.useState('All')
  const [searchModal, setSearchModal] = React.useState(false)
  const [martSearch, setMartSearch] = React.useState('')

  const { cartCount } = useCart()

  const { data: martItems = [], isLoading, isError, refetch: refreshMartItems } = useQuery<martItem[]>({
    queryKey: ["item", martSearch],
    queryFn: () => miniMarketService({
      query: martSearch
    })
  })

  const filteredFoods = React.useMemo(() => {
    if (activeTab === 'All') {
      return martItems
    }

    return martItems.filter(
      (item) => item.category === activeTab
    )

  }, [activeTab, martItems]);

  if (isLoading) {
    return (
      <ActivityIndicator
        color="2D5A27"
        size="large"
        className="my-auto self-cenetr"
      />
    )
  }

  if (isError) {
    return (
      <View className="flex-1 justify-center items-center font-poppinsRegular">
        <Text className="font-medium">Something went wrong. Please try again.</Text>
      </View>
    )
  }

  return (
    <SafeAreaView className='flex-1 bg-white'>
      <View className="px-4 pt-4 pb-3 flex-row justify-between items-center">

        <View className="flex-row items-center gap-2">
          <Ionicons name="restaurant" size={22} color="#2D5A27" />

          <Text className="font-bold text-base uppercase ">
            Ramat Pickup
          </Text>
        </View>

        <View className="flex-row items-center gap-4">
          <Pressable
            onPress={() => setSearchModal(true)}
            className="mr-1 w-19 h-19 p-2 rounded-full bg-gray-100 items-center justify-center">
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

      {/* Tabs */}
      <View className="px-4 py-2">
        <View className="flex-row">
          {['All', 'Fruit'].map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-full mr-2 font-poppinsMMedium ${activeTab === tab ? 'bg-[#2D5A27] text-white' : 'bg-gray-100'
                }`}
            >
              <Text className={activeTab === tab ? 'text-white' : 'text-black'}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* SCROLLABLE CONTENT */}
      <FlatList
        data={filteredFoods}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MartCard {...item} />
        )}
        refreshControl={
          <RefreshControl
            onRefresh={refreshMartItems}
            refreshing={isLoading}
          />
        }

        ListHeaderComponent={
          <View>
            {/* Banner */}
            <PromoCarousel images={promoImages} />
          </View>
        }
        ListEmptyComponent={
          <EmptyStateCard
            title="No items added"
            description="Try adding some mini mart items from the admin side"
          />
        }
        contentContainerStyle={{ paddingBottom: 24 }}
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
        searchType="market"
        onSearchQueryChange={setMartSearch}
      />
    </SafeAreaView>
  )
}

export default Minimart