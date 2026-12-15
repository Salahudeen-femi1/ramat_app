import { formatDate } from '@/helper/functions'
import { completedOrderService } from '@/services/authServices'
import { CompletedorderProps } from '@/utility/interface'
import { useQuery } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useEffect } from 'react'
import { ActivityIndicator, FlatList, Image, Pressable, Text, View } from 'react-native'
import EmptyStateCard from '../Component/card/EmptyStateCard'
import { image } from '../constants/image'

const CompletedOrder = ({
  onLoadingChange,
}: {
  onLoadingChange?: (isLoading: boolean) => void
}) => {

  const { data: orders = [], isLoading, isError } = useQuery<CompletedorderProps[]>({
    queryKey: ['orders', 'completed'],
    queryFn: () => completedOrderService(),
  })

  useEffect(() => {
    onLoadingChange?.(isLoading)
  }, [isLoading, onLoadingChange])

  if (isError) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text className="font-medium">Something went wrong. Please try again.</Text>
      </View>
    )
  }

  return (
    <View className="flex-1 p-4">

      {isLoading ? (
        <ActivityIndicator
          size="large"
          color="#2D5A27"
          className="my-auto self-center"
        />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item, index) =>
            String(item.id ?? item._id ?? item.orderId ?? `completed-order-${index}`)
          }
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`View order details for ${item.name}`}
              onPress={() =>
                router.push({
                  pathname: '/(screen)/(orderDetails)',
                  params: { order: JSON.stringify(item) },
                })
              }
              className='flex-row justify-between items-center p-3 border-b border-gray-100 mb-3'
            >
              <View className='flex items-center rounded-xl bg-gray-100 h-16 w-16 p-2 justify-center'>
                <Image
                  source={image.loginbag}
                  className='w-11 h-11'
                />
              </View>
              <View className='flex-1 flex-row justify-between items-center ml-3'>
                <View>
                  <Text className='text-base font-poppinsMedium'>{item.items[0].name}</Text>
                  <Text className='font-poppinsMedium'>₦{item.totalAmount}</Text>
                </View>
                <View className='align-items-start '>
                  <Text className='font-poppinsRegular'>{item.pickupTime}</Text>
                  <Text className='font-poppinsRegular'>{formatDate(item.createdAt)}</Text>
                </View>

              </View>
            </Pressable>
          )}
          ListEmptyComponent={
            <EmptyStateCard
              title='You have no completed order yet'
              description='Your order history will appear here.'
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}

    </View>
  )
}

export default CompletedOrder;