import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated'

import { toast } from '@/components/feedback'
import { SubScreen } from '@/components/layout/sub-screen'
import { Float } from '@/components/motion'
import { Button, Text } from '@/components/ui'
import { purchasePlus, restorePlus, usePremium } from '@/features/premium'

export default function PremiumScreen() {
  const { t } = useTranslation()
  const plus = usePremium((state) => state.plus)

  const buy = async () => {
    if (!(await purchasePlus())) toast.info(t('premium.comingSoon'))
  }
  const restore = async () => {
    if (!(await restorePlus())) toast.info(t('premium.comingSoon'))
  }

  return (
    <SubScreen title={t('premium.title')}>
      <View className="items-center gap-3 rounded-2xl bg-secondary p-8">
        <Float>
          <Text className="text-7xl">👑</Text>
        </Float>
        <Text variant="h1" className="text-center">
          {t('premium.title')}
        </Text>
        <Text tone="muted" className="text-center">
          {t('premium.subtitle')}
        </Text>
      </View>
      {(['noAds', 'support'] as const).map((benefit, index) => (
        <Animated.View key={benefit} entering={FadeInDown.delay(150 + index * 120).springify()}>
          <View className="flex-row items-center gap-3 rounded-xl border border-border bg-card p-4">
            <Text className="text-2xl">{['🚫', '🎡', '💛'][index]}</Text>
            <Text variant="h3" className="flex-1">
              {t(`premium.benefits.${benefit}`)}
            </Text>
          </View>
        </Animated.View>
      ))}
      {plus ? (
        <Text variant="h3" className="text-center">
          {t('premium.active')}
        </Text>
      ) : (
        <>
          <Button size="lg" label={`👑 ${t('premium.buy')}`} onPress={buy} />
          <Button variant="ghost" label={t('premium.restore')} onPress={restore} />
        </>
      )}
    </SubScreen>
  )
}
