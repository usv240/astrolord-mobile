import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text } from 'react-native';

// Screens
import { HomeScreen } from '../screens/app/HomeScreen';
import { ChatScreen } from '../screens/app/ChatScreen';
import { ChartsScreen } from '../screens/app/ChartsScreen';
import { MuhurtaScreen } from '../screens/app/MuhurtaScreen';
import { SettingsScreen } from '../screens/app/SettingsScreen';

export type AppTabParamList = {
  Home: undefined;
  Chat: { chartId?: string; autoMessage?: string };
  Charts: undefined;
  Muhurta: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<AppTabParamList>();

const TabIcon = ({ label, focused }: { label: string; focused: boolean }) => (
  <Text style={{ fontSize: 11, color: focused ? '#6366f1' : '#6b7280', marginTop: 2 }}>{label}</Text>
);

export const AppTabs = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarStyle: {
        backgroundColor: '#0f0a1e',
        borderTopColor: '#1f1535',
        borderTopWidth: 1,
        height: 60,
        paddingBottom: 8,
      },
      tabBarActiveTintColor: '#6366f1',
      tabBarInactiveTintColor: '#6b7280',
    }}
  >
    <Tab.Screen
      name="Home"
      component={HomeScreen}
      options={{ tabBarLabel: 'Home', tabBarIcon: ({ focused }) => <TabIcon label="🏠" focused={focused} /> }}
    />
    <Tab.Screen
      name="Charts"
      component={ChartsScreen}
      options={{ tabBarLabel: 'Charts', tabBarIcon: ({ focused }) => <TabIcon label="✨" focused={focused} /> }}
    />
    <Tab.Screen
      name="Chat"
      component={ChatScreen}
      options={{ tabBarLabel: 'Chat', tabBarIcon: ({ focused }) => <TabIcon label="💬" focused={focused} /> }}
    />
    <Tab.Screen
      name="Muhurta"
      component={MuhurtaScreen}
      options={{ tabBarLabel: 'Muhurta', tabBarIcon: ({ focused }) => <TabIcon label="📅" focused={focused} /> }}
    />
    <Tab.Screen
      name="Settings"
      component={SettingsScreen}
      options={{ tabBarLabel: 'Settings', tabBarIcon: ({ focused }) => <TabIcon label="⚙️" focused={focused} /> }}
    />
  </Tab.Navigator>
);
