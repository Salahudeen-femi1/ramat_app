import React from 'react'
import { ActivityIndicator, FlatList, Text, View } from 'react-native'
import EmptyStateCard from '../Component/card/EmptyStateCard'
import { CompletedorderProps } from '@/utility/interface'
import { completedOrderService } from '@/services/authServices'
import { useQuery } from '@tanstack/react-query'

interface completeOrderProps {
  orders: CompletedorderProps[]
  isLoading: boolean;
  isError: boolean;
}

const CompletedOrder = () => {

  const { data: orders = [], isLoading, isError } = useQuery<CompletedorderProps[]>({
    queryKey: ['orders', 'completed'],
    queryFn: () => completedOrderService(),
  })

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
            <View className='flex-row justify-between items-center p-3 border-b border-gray-100 mb-3'>
              <View>
                <Text className='text-base font-poppinsRegular'>{item.label}</Text>
                <Text className='font-poppinsLight'>{item.date}</Text>
              </View>
              <View className='align-items-start '>
                <Text className='font-poppinsLight'>{item.ordertag}</Text>
                <Text className='font-poppinsLight'>{item.time}</Text>
              </View>
            </View>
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