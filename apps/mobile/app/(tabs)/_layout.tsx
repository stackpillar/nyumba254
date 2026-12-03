/**
 * Tabs Layout - Main App Tabs (mirrors the website's mobile tab bar)
 */

import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { HomeIcon, SearchIcon, PlusIcon, HeartIcon, UserIcon } from '../../components/icons';

export default function TabsLayout() {
  const { theme } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.mutedForeground,
        tabBarStyle: {
          backgroundColor: theme.colors.card,
          borderTopColor: theme.colors.border,
          height: 78,
          paddingBottom: 12,
        },
        tabBarLabelStyle: {
          fontFamily: 'Inter_600SemiBold',
          fontSize: 11,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <HomeIcon color={color} size={21} />,
        }}
      />
      <Tabs.Screen
        name="listings"
        options={{
          title: 'Browse',
          tabBarIcon: ({ color }) => <SearchIcon color={color} size={21} />,
        }}
      />
      <Tabs.Screen
        name="post-listing"
        options={{
          title: 'Post',
          tabBarIcon: ({ color }) => (
            <View style={{ position: 'relative', top: -14, alignItems: 'center', justifyContent: 'center' }}>
              <View
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 21,
                  backgroundColor: theme.colors.primary,
                  alignItems: 'center',
                  justifyContent: 'center',
                  shadowColor: theme.colors.primary,
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.4,
                  shadowRadius: 14,
                  elevation: 6,
                  marginBottom: 2,
                }}
              >
                <PlusIcon color="#FFFFFF" size={20} strokeWidth={2.5} />
              </View>
              <Text
                style={{
                  color: theme.colors.primary,
                  fontSize: 10.5,
                  fontWeight: '600',
                  fontFamily: 'Inter_600SemiBold',
                }}
              >
                Post
              </Text>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: 'Saved',
          tabBarIcon: ({ color }) => <HeartIcon color={color} size={21} />,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: 'Account',
          tabBarIcon: ({ color }) => <UserIcon color={color} size={21} />,
        }}
      />
    </Tabs>
  );
}