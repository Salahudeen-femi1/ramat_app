import { View, Text } from 'react-native'
import React from 'react'
import { Tabs } from 'expo-router'
// import { icon } from '@/app/constants/icon'
import { Ionicons } from '@expo/vector-icons'

const TabIcon = ({ focused, icon, title }: any) => {
    return (
        <View style={{ width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center', marginTop: 5, }}>
            <Ionicons
                name={icon}
                size={22}
                color={focused ? "#2D5A27" : "#757872"}
            />

            <Text
                style={{
                    fontSize: 12,
                    fontWeight: '600',
                    fontFamily: 'PoppinsLight',
                    color: focused ? '#2D5A27' : '#757872',
                    width: '150%',
                    textAlign: 'center',
                }}
            >
                {title}
            </Text>
        </View>
    )
}

const _layout = () => {
    return (
        <Tabs
            screenOptions={{
                tabBarShowLabel: false,
                tabBarItemStyle: {
                    width: '100%',
                    height: '100%',
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingVertical: 4,
                },
                tabBarStyle: {
                    backgroundColor: "white",
                    height: 78,
                    borderTopWidth: 0,
                    elevation: 0,
                    shadowOpacity: 0,
                },
                tabBarActiveTintColor: '#2D5A27',
                tabBarInactiveTintColor: '#757872',
            }}
        >
            <Tabs.Screen
                name='index'
                options={{
                    title: 'Menu',
                    headerShown: false,
                    tabBarIcon: ({ focused }) => (
                        <TabIcon
                            focused={focused}
                            icon='restaurant'
                            title="Menu"
                        />
                    )
                }}
            />
            <Tabs.Screen
                name='Minimart'
                options={{
                    title: 'Minimarket',
                    headerShown: false,
                    tabBarIcon: ({ focused }) => (
                        <TabIcon
                            focused={focused}
                            icon={focused ? 'storefront' : 'storefront-outline'}
                            title="Minimart"
                        />
                    )
                }}
            />
            <Tabs.Screen
                name='Order'
                options={{
                    title: 'Orders',
                    headerShown: false,
                    tabBarIcon: ({ focused }) => (
                        <TabIcon
                            focused={focused}
                            icon={focused ? 'cart' : 'cart-outline'}
                            title="Order"
                        />
                    )
                }}
            />
            <Tabs.Screen
                name='Profile'
                options={{
                    title: 'Profile',
                    headerShown: false,
                    tabBarIcon: ({ focused }) => (
                        <TabIcon
                            focused={focused}
                            icon={focused ? 'person' : 'person-outline'}
                            title="Profile"
                        />
                    )
                }}
            />
        </Tabs>
    )
}

export default _layout;
