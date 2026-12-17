import { AuthProvider, useAuth } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { PaddingProvider } from "@/context/PaddingProvider";
import { setupInterceptors } from "@/helper/axios";
import { toastConfig } from "@/helper/toast";
import {
  Poppins_100Thin,
  Poppins_200ExtraLight,
  Poppins_300Light,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_800ExtraBold,
  Poppins_900Black,
  useFonts,
} from "@expo-google-fonts/poppins";
import { Feather } from "@expo/vector-icons";
import { QueryClient, QueryClientProvider, focusManager } from "@tanstack/react-query";
import { router, Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useCallback, useEffect, useRef } from "react";
import { ActivityIndicator, Animated, Easing, Platform, Pressable, StatusBar, Text, View, AppState } from "react-native";
import Toast from "react-native-toast-message";
import './globals.css';
import { image } from "./constants/image";
import { Image } from "react-native";
import '@/utility/notificationHandler';
import { setupNotificationNavigation } from "@/utility/notificationNavigation";
import * as Notifications from 'expo-notifications';
import { registerForPushNotifications } from "@/utility/registerPushNotification";

const queryClient = new QueryClient();

function PushNotificationRegistration() {
  const { token, isLoggedIn, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && isLoggedIn && token) {
      registerForPushNotifications(token);
    }
  }, [token, isLoggedIn, isLoading]);

  return null;
}

function RootLayoutContent() {
  const { isLoggedIn, isLoading, signOut, onboardingStatus, token } = useAuth();

  // Setup axios interceptors with logout callback
  useEffect(() => {
    setupInterceptors(signOut);
  }, [signOut]);

  const checkAuth = useCallback(() => {
    if (onboardingStatus !== "complete") {
      router.replace("/(onboarding)/stepOne");
      return;
    }
    if (isLoggedIn) {
      router.replace("/(tabs)");
    }
    else {
      router.replace("/(auth)/(login)");
    }
  }, [isLoggedIn, onboardingStatus]);

  // Handle routing based on auth state
  useEffect(() => {
    if (isLoading) return;
    checkAuth()
  }, [isLoading, checkAuth]);

  const [fontsLoaded, error] = useFonts({
    poppinsThin: Poppins_100Thin,
    poppinsExtraLight: Poppins_200ExtraLight,
    poppinsLight: Poppins_300Light,
    poppinsRegular: Poppins_400Regular,
    poppinsMedium: Poppins_500Medium,
    poppinsSemiBold: Poppins_600SemiBold,
    poppinsBold: Poppins_700Bold,
    poppinsExtraBold: Poppins_800ExtraBold,
    poppinsBlack: Poppins_900Black,
  });

  useEffect(() => {
    if (Platform.OS === 'web') return;

    const subscription = setupNotificationNavigation();

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (fontsLoaded || error) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, error]);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      (status) => {
        if (Platform.OS !== "web") {
          focusManager.setFocused(status === "active");
        }
      }
    );

    return () => subscription.remove();
  }, []);

  if (!fontsLoaded && !error) {
    return <SessionLoadingScreen />;
  }

  if (isLoading) return <SessionLoadingScreen />;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="(tabs)"
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="(auth)"
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="(onboarding)"
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="(screen)/(cart)"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="pages/Checkout"
        options={{
          headerShown: true,
          title: 'Checkout',

          // Normal React Native styles
          headerStyle: {
            backgroundColor: '#fff',
          },

          headerTitleStyle: {
            fontSize: 20,
            fontWeight: '300',
            color: '#000',
          },

          headerShadowVisible: false,

          headerTitleAlign: 'center',

          // Tailwind works here
          headerLeft: () => (
            <Pressable
              onPress={() => router.back()}
              className="ml-2 p-2 rounded-full bg-gray-100 active:opacity-70"
            >
              <Feather
                name="chevron-left"
                size={24}
                color="black"
              />
            </Pressable>
          ),
        }}
      />

    </Stack>
  );
}

function SessionLoadingScreen() {
  const entrance = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(entrance, {
      toValue: 1,
      duration: 650,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    animation.start();
    return () => animation.stop();
  }, [entrance]);

  return (
    <View className="flex-1 items-center justify-center bg-white px-8">
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <Animated.View
        className="items-center justify-center"
        style={{
          opacity: entrance,
          transform: [
            { translateY: entrance.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) },
            { scale: entrance.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) },
          ],
        }}
      >
        <Image
          source={image.loginbag}
          style={{ width: 112, height: 112 }}
          resizeMode="contain"
        />

        <View className="mt-3">
          <Text className="text-center text-3xl font-poppinsBold text-primary">
            Ramat
          </Text>
          <Text className="text-center text-3xl font-poppinsBold text-primary">
            Pickup
          </Text>
        </View>
      </Animated.View>
      <ActivityIndicator className="mt-6" size="small" color="#2D5A27" />
      <Text className="mt-3 text-center text-primary">
        Getting things ready...
      </Text>
    </View>
  );
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <PushNotificationRegistration />
        <PaddingProvider>
          <CartProvider>
            <StatusBar
              backgroundColor={"transparent"}
              translucent={true}
              animated={true}
            />
            <RootLayoutContent />
            <Toast config={toastConfig} />
          </CartProvider>
        </PaddingProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
