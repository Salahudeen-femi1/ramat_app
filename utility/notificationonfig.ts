import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

export async function configureNotificationChannel() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "Default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#2D5A27",
      sound: "default",
    });
  }
}