import { Redirect, Tabs } from 'expo-router'
import { useTranslation } from 'react-i18next'

import { ChalkTabBar } from '@/components/navigation/chalk-tab-bar'
import { useAppStore } from '@/features/app'

export default function AppLayout() {
  const { t } = useTranslation()
  const onboarded = useAppStore((state) => state.onboarded)

  if (!onboarded) return <Redirect href="/welcome" />

  return (
    <Tabs tabBar={(props) => <ChalkTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="index"
        options={{ title: t('tabs.home'), tabBarButtonTestID: 'tab-home' }}
      />
      <Tabs.Screen name="groups" options={{ title: t('tabs.groups') }} />
      <Tabs.Screen name="score" options={{ title: t('tabs.score') }} />
      <Tabs.Screen name="spin" options={{ title: t('tabs.spin') }} />
      <Tabs.Screen name="settings" options={{ title: t('tabs.settings') }} />
    </Tabs>
  )
}
