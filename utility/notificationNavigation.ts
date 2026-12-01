
// import * as Notifications from 'expo-notifications';
// import { router } from 'expo-router';

// export function setupNotificationNavigation() {
//   // Listen for notification taps
//   const subscription =
//     Notifications.addNotificationResponseReceivedListener((response) => {
//       const data = response.notification.request.content.data;

//       // Navigate based on notification data
//       if (item?.orderId) {
//         router.push(`/orders/${item.order_id}`);
//       } else {
//         router.push('/(tabs)');
//       }
//     });

//   return subscription;
// }

import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';

export function setupNotificationNavigation() {
  const subscription =
    Notifications.addNotificationResponseReceivedListener(() => {
      router.push('/(tabs)');
    });

  return subscription;
}