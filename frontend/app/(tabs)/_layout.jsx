import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import Navbar from '../../components/Navbar';
import { colors } from '../../lib/theme';

const icon = (name) => ({ color, size }) => <Ionicons name={name} size={size} color={color} />;

export default function TabsLayout() {
  const { t } = useTranslation();
  return (
    <Tabs
      screenOptions={{
        header: () => <Navbar />,
        tabBarStyle: { backgroundColor: '#000', borderTopColor: 'rgba(59,130,246,0.3)' },
        tabBarActiveTintColor: '#60a5fa',
        tabBarInactiveTintColor: '#9ca3af',
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('nav.home'), tabBarIcon: icon('home') }} />
      <Tabs.Screen name="shop" options={{ title: t('nav.shop'), tabBarIcon: icon('storefront') }} />
      <Tabs.Screen name="cart" options={{ title: t('nav.cart'), tabBarIcon: icon('cart') }} />
      <Tabs.Screen name="account" options={{ title: t('nav.profile'), tabBarIcon: icon('person') }} />
    </Tabs>
  );
}
