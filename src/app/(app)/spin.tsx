import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { Pencil, RotateCcw } from 'lucide-react-native'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native'

import { Confetti } from '@/components/motion'
import { Button, Chip, Screen, Switch, Text } from '@/components/ui'
import { pickIndex, TextWheel, type TextWheelRef, useWheelStore } from '@/features/wheel'
import { maybeShowInterstitial } from '@/lib/ads'
import { analytics } from '@/lib/analytics'
import { playEffect, useScreenMusic } from '@/lib/sound'
import { useThemeColors } from '@/lib/theme'

export default function SpinScreen() {
  const { t } = useTranslation()
  const { colors } = useThemeColors()
  const { width } = useWindowDimensions()
  const wheels = useWheelStore((state) => state.wheels)
  const activeId = useWheelStore((state) => state.activeId)
  const history = useWheelStore((state) => state.history)
  const drawn = useWheelStore((state) => state.drawn)
  const eliminate = useWheelStore((state) => state.eliminate)
  const wheelRef = useRef<TextWheelRef>(null)
  useScreenMusic('world')
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [burst, setBurst] = useState(0)
  const wheel = wheels.find((item) => item.id === activeId) ?? wheels[0]

  // First launch: start with the yes/no wheel in the user's language
  useEffect(() => {
    if (wheels.length) return
    useWheelStore.getState().save({
      emoji: '🤔',
      name: t('wheel.presets.yesno.name'),
      options: t('wheel.presets.yesno.options', { returnObjects: true }) as string[],
    })
  }, [wheels.length, t])

  if (!wheel) return null

  const allDrawn = eliminate && drawn.length >= wheel.options.length - 1

  const spin = () => {
    if (spinning) return
    const index = pickIndex(wheel.options.length, eliminate ? drawn : [])
    if (index < 0) return
    setResult(null)
    setSpinning(true)
    playEffect('spin')
    wheelRef.current?.spinTo(index)
  }

  const onSpinEnd = (index: number) => {
    setSpinning(false)
    setResult(wheel.options[index]!)
    setBurst((value) => value + 1)
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    playEffect('win')
    useWheelStore.getState().record(wheel, index)
    analytics.track({ name: 'wheel_spun', options: wheel.options.length, eliminate })
    maybeShowInterstitial()
  }

  return (
    <Screen scroll contentClassName="gap-4">
      <Text variant="h1">{t('wheel.title')}</Text>

      <ScrollView
        horizontal
        className="grow-0"
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2"
      >
        {wheels.map((item) => (
          <Chip
            key={item.id}
            emoji={item.emoji}
            label={item.name}
            selected={item.id === wheel.id}
            onPress={() => !spinning && useWheelStore.getState().select(item.id)}
          />
        ))}
        <Chip emoji="➕" label={t('wheel.new')} onPress={() => router.push('/wheel')} />
      </ScrollView>

      <View className="items-center">
        {burst > 0 && <Confetti burstKey={String(burst)} emojis={['🎉', '✨', '💜', '⭐']} />}
        <TextWheel
          ref={wheelRef}
          options={wheel.options}
          drawn={eliminate ? drawn : []}
          size={Math.min(width - 40, 380)}
          onSpinEnd={onSpinEnd}
        />
      </View>

      {result && !spinning && (
        <View className="items-center gap-1 rounded-3xl bg-primary p-5">
          <Text className="text-primary-foreground">{t('wheel.result')}</Text>
          <Text variant="h2" className="text-center text-primary-foreground">
            {result}
          </Text>
        </View>
      )}

      {allDrawn ? (
        <Button
          icon={RotateCcw}
          label={t('wheel.resetDrawn')}
          onPress={() => useWheelStore.getState().resetDrawn()}
        />
      ) : (
        <Button
          size="lg"
          label={spinning ? t('wheel.spinning') : t('wheel.spin')}
          disabled={spinning}
          onPress={spin}
          testID="spin"
        />
      )}

      <View className="flex-row items-center gap-3 rounded-2xl border border-border bg-card p-4">
        <View className="flex-1">
          <Text variant="label">{t('wheel.eliminate')}</Text>
          <Text variant="caption" tone="muted">
            {t('wheel.eliminateHint')}
          </Text>
        </View>
        <Switch
          value={eliminate}
          onValueChange={(value) => useWheelStore.getState().setEliminate(value)}
        />
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: '/wheel', params: { id: wheel.id } })}
        className="flex-row items-center gap-3 rounded-2xl bg-secondary p-4 active:opacity-70"
      >
        <Pencil size={20} color={colors.primary} />
        <Text variant="label" className="flex-1" numberOfLines={1}>
          {t('wheel.edit', { name: wheel.name })}
        </Text>
        <Text tone="primary">›</Text>
      </Pressable>

      {history.length > 0 && (
        <View className="gap-2 rounded-2xl border border-border bg-card p-4">
          <View className="flex-row items-center justify-between">
            <Text variant="h3">{t('wheel.history')}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => useWheelStore.getState().clearHistory()}
              hitSlop={8}
            >
              <Text variant="caption" tone="muted">
                {t('wheel.clear')}
              </Text>
            </Pressable>
          </View>
          {history.slice(0, 8).map((item) => (
            <View key={item.id} className="flex-row justify-between gap-3">
              <Text className="flex-1" numberOfLines={1}>
                {item.option}
              </Text>
              <Text variant="caption" tone="muted" numberOfLines={1} className="max-w-[45%]">
                {item.wheel}
              </Text>
            </View>
          ))}
        </View>
      )}
    </Screen>
  )
}
