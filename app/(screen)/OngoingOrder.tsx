import React from 'react'
import { ActivityIndicator, View, Text, FlatList } from 'react-native'
import EmptyStateCard from '../Component/card/EmptyStateCard'
import { OngoingOrderProps } from '@/utility/interface';
import { onGoingOrderService } from '@/services/authServices';
import { useQuery } from '@tanstack/react-query';

export default function OngoingOrder({ orderId }: { orderId: string }) {

  const { data: ongoingOrders = [], isLoading: ongoingLoading, isError: ongoingError } = useQuery<OngoingOrderProps[]>({
    queryKey: ['orders', 'ongoing', orderId],
    queryFn: () => onGoingOrderService(orderId),
    enabled: Boolean(orderId),
  });

  if (ongoingError) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text className="font-poppinsLight">Something went wrong. Please try again.
        </Text>
      </View>
    )
  }

  return (
    <View className="flex-1 p-4">

      {ongoingLoading ? (
        <ActivityIndicator
          size="large"
          color="#2D5A27"
          className="my-auto self-center"
        />
      ) : (
        <FlatList
          data={ongoingOrders}
          keyExtractor={(item, index) => String(item.id ?? item._id ?? item.orderId ?? index)}
          renderItem={({ item }) => (
            <View className='flex-row justify-between items-center p-3 border-b border-gray-100 mb-3'>
              <View>
                <Text className='text-base font-semibold'>{item.orderName ?? item.name ?? 'Order'}</Text>
                <Text>{item.status ?? 'Status unavailable'}</Text>
              </View>
              <View className='align-items-start '>
                {item.amount != null && <Text>{String(item.amount)}</Text>}
                {(item.id ?? item._id ?? item.orderId) != null && (
                  <Text>#{String(item.id ?? item._id ?? item.orderId)}</Text>
                )}
              </View>
            </View>
          )}
          ListEmptyComponent={
            <EmptyStateCard
              title='You have no ongoing order'
              description='Your order history will appear here.'
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}

    </View>
  )
}
