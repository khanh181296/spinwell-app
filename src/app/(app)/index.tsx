import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { Pencil, RotateCcw } from 'lucide-react-native'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated'

import { Confetti } from '@/components/motion'
import { Button, Screen, Switch, Text } from '@/components/ui'
import { ClassPicker, NoClass, pickName, useActiveClass, useClassStore } from '@/features/classroom'
import { maybeShowInterstitial } from '@/lib/ads'
import { analytics } from '@/lib/analytics'
import { playEffect, useScreenMusic } from '@/lib/sound'
import { useThemeColors } from '@/lib/theme'

const ROLL_STEPS = 18

export default function CallScreen() {
  const { t } = useTranslation()
  const { colors } = useThemeColors()
  const active = useActiveClass()
  const calledMap = useClassStore((state) => state.called)
  const noRepeat = useClassStore((state) => state.noRepeat)
  const [pick, setPick] = useState<{ classId: string; name: string } | null>(null)
  const [rolling, setRolling] = useState(false)
  const [burst, setBurst] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const scale = useSharedValue(1)
  useScreenMusic('classroom')

  useEffect(() => () => clearTimeout(timer.current), [])

  const shown = pick && pick.classId === active?.id ? pick.name : null
  const nameStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }))

  if (!active) {
    return (
      <Screen scroll contentClassName="gap-4">
        <Text variant="h1">{t('classroom.callTitle')}</Text>
        <NoClass />
      </Screen>
    )
  }

  const called = calledMap[active.id] ?? []
  const allCalled =
    noRepeat && active.students.length > 0 && called.length >= active.students.length

  const call = () => {
    if (rolling) return
    const winner = pickName(active.students, noRepeat ? called : [])
    if (!winner) return
    setRolling(true)
    playEffect('drumroll')
    let step = 0
    const tick = () => {
      step++
      if (step < ROLL_STEPS) {
        setPick({
          classId: active.id,
          name: active.students[Math.floor(Math.random() * active.students.length)]!,
        })
        void Haptics.selectionAsync()
        timer.current = setTimeout(tick, 40 + step * step * 0.6)
        return
      }
      setPick({ classId: active.id, name: winner })
      setRolling(false)
      setBurst((value) => value + 1)
      scale.value = withSequence(withTiming(1.25, { duration: 140 }), withSpring(1, { damping: 8 }))
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      playEffect('schoolbell')
      if (noRepeat) useClassStore.getState().markCalled(active.id, winner)
      analytics.track({ name: 'name_called', students: active.students.length, noRepeat })
      maybeShowInterstitial()
    }
    tick()
  }

  return (
    <Screen scroll contentClassName="gap-4">
      <Text variant="h1">{t('classroom.callTitle')}</Text>
      <ClassPicker disabled={rolling} />

      <View className="min-h-64 items-center justify-center gap-3 overflow-hidden rounded-3xl border-8 border-wood bg-board p-6">
        <View className="absolute -right-10 -top-12 size-40 rounded-full bg-white/5" />
        <View className="absolute -bottom-14 -left-8 size-36 rounded-full bg-white/5" />
        <View className="absolute bottom-3 left-6 h-1.5 w-12 -rotate-3 rounded-full bg-chalk/70" />
        <View className="absolute bottom-3 left-20 h-1.5 w-7 rotate-2 rounded-full bg-crayon-yellow/80" />
        {burst > 0 && <Confetti burstKey={String(burst)} emojis={['🎉', '✨', '⭐', '🙌']} />}
        <View className="size-16 items-center justify-center rounded-full border-4 border-dashed border-chalk/50 bg-white/10">
          <Text className="font-nunito-black text-3xl leading-10 text-chalk">
            {shown ? shown.charAt(0).toLocaleUpperCase() : '🙋'}
          </Text>
        </View>
        <Text className="text-chalk/80">
          {shown
            ? rolling
              ? t('classroom.rolling')
              : t('classroom.yourTurn')
            : t('classroom.ready')}
        </Text>
        <Animated.View style={nameStyle}>
          <Text
            className="text-center font-nunito-black text-5xl leading-[60px] text-chalk"
            numberOfLines={2}
            adjustsFontSizeToFit
          >
            {shown ?? '?'}
          </Text>
        </Animated.View>
      </View>

      {allCalled ? (
        <Button
          size="lg"
          icon={RotateCcw}
          label={t('classroom.restart')}
          onPress={() => useClassStore.getState().resetCalled(active.id)}
        />
      ) : (
        <Button
          size="lg"
          label={rolling ? t('classroom.rolling') : t('classroom.call')}
          disabled={rolling || !active.students.length}
          onPress={call}
          testID="call-name"
        />
      )}

      <View className="flex-row items-center gap-3 rounded-2xl border border-border bg-card p-4">
        <View className="flex-1">
          <Text variant="label">{t('classroom.noRepeat')}</Text>
          <Text variant="caption" tone="muted">
            {t('classroom.calledCount', { called: called.length, total: active.students.length })}
          </Text>
        </View>
        <Switch
          value={noRepeat}
          onValueChange={(value) => useClassStore.getState().setNoRepeat(value)}
          accessibilityLabel={t('classroom.noRepeat')}
        />
      </View>

      {noRepeat && called.length > 0 && (
        <View className="gap-2 rounded-2xl border border-border bg-card p-4">
          <View className="flex-row items-center justify-between">
            <Text variant="h3">{t('classroom.calledTitle')}</Text>
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => useClassStore.getState().resetCalled(active.id)}
            >
              <Text variant="caption" tone="muted">
                {t('classroom.restart')}
              </Text>
            </Pressable>
          </View>
          <View className="flex-row flex-wrap gap-2">
            {called.map((name) => (
              <View key={name} className="rounded-full bg-secondary px-3 py-1">
                <Text variant="caption">{name}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: '/class', params: { id: active.id } })}
        className="flex-row items-center gap-3 rounded-2xl bg-secondary p-4 active:opacity-70"
      >
        <Pencil size={20} color={colors.primary} />
        <Text variant="label" className="flex-1" numberOfLines={1}>
          {t('classroom.editClass', { name: active.name, count: active.students.length })}
        </Text>
        <Text tone="primary">›</Text>
      </Pressable>
    </Screen>
  )
}
