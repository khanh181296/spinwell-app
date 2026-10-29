import * as Haptics from 'expo-haptics'
import { Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, Pressable, ScrollView, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated'

import { Button, Icon, Screen, Text } from '@/components/ui'
import { formatClock, type Team, useClassStore } from '@/features/classroom'
import { analytics } from '@/lib/analytics'
import { playEffect, useScreenMusic } from '@/lib/sound'

const MINUTES = [1, 2, 3, 5, 10, 15]
const DEFAULT_TEAMS = 4

export default function ScoreScreen() {
  const { t } = useTranslation()
  const teams = useClassStore((state) => state.teams)
  useScreenMusic('focus')
  const top = Math.max(...teams.map((team) => team.score), 0)

  const makeTeams = () =>
    useClassStore.getState().setTeams(
      Array.from({ length: DEFAULT_TEAMS }, (_, index) => ({
        name: t('classroom.team', { n: index + 1 }),
        members: [],
      })),
    )

  const resetScores = () =>
    Alert.alert(t('classroom.resetScoresTitle'), undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('classroom.resetScores'), onPress: () => useClassStore.getState().resetScores() },
    ])

  return (
    <Screen scroll contentClassName="gap-4">
      <Text variant="h1">{t('classroom.scoreTitle')}</Text>
      <Countdown />

      <View className="flex-row items-center justify-between">
        <Text variant="h3">{t('classroom.teams')}</Text>
        {teams.length > 0 && (
          <Pressable accessibilityRole="button" hitSlop={8} onPress={resetScores}>
            <Text variant="caption" tone="muted">
              {t('classroom.resetScores')}
            </Text>
          </Pressable>
        )}
      </View>

      {teams.length ? (
        teams.map((team) => (
          <TeamRow key={team.id} team={team} leader={top > 0 && team.score === top} />
        ))
      ) : (
        <View className="items-center gap-3 rounded-3xl border border-border bg-card p-6">
          <Text className="text-5xl">🏆</Text>
          <Text tone="muted" className="text-center">
            {t('classroom.noTeams')}
          </Text>
          <Button className="self-stretch" label={t('classroom.makeTeams')} onPress={makeTeams} />
        </View>
      )}
    </Screen>
  )
}

function TeamRow({ team, leader }: { team: Team; leader: boolean }) {
  const { t } = useTranslation()

  const add = (points: number) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    playEffect(points > 0 ? 'add' : 'tap')
    useClassStore.getState().addPoints(team.id, points)
  }

  return (
    <View
      className={`flex-row items-center gap-3 rounded-2xl border bg-card p-3 ${leader ? 'border-primary' : 'border-border'}`}
    >
      <Text className="text-3xl">{leader ? '👑' : team.emoji}</Text>
      <View className="flex-1">
        <Text variant="label" numberOfLines={1}>
          {team.name}
        </Text>
        {team.members.length > 0 && (
          <Text variant="caption" tone="muted" numberOfLines={1}>
            {team.members.join(', ')}
          </Text>
        )}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('classroom.minusPoint', { team: team.name })}
        onPress={() => add(-1)}
        className="size-10 items-center justify-center rounded-full bg-muted active:scale-90"
      >
        <Icon as={Minus} size={18} color="muted-foreground" />
      </Pressable>
      <ScoreNumber value={team.score} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('classroom.plusPoint', { team: team.name })}
        onPress={() => add(1)}
        className="size-12 items-center justify-center rounded-full bg-primary active:scale-90"
      >
        <Icon as={Plus} size={22} color="primary-foreground" />
      </Pressable>
    </View>
  )
}

/** Score that pops whenever it changes */
function ScoreNumber({ value }: { value: number }) {
  const scale = useSharedValue(1)

  useEffect(() => {
    scale.value = withSequence(withTiming(1.4, { duration: 110 }), withSpring(1, { damping: 7 }))
  }, [value, scale])

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }))

  return (
    <Animated.View style={[{ minWidth: 48 }, style]}>
      <Text variant="h2" className="text-center">
        {value}
      </Text>
    </Animated.View>
  )
}

/** Countdown that keeps time from a wall-clock deadline, so it stays right if the app sleeps */
function Countdown() {
  const { t } = useTranslation()
  const [minutes, setMinutes] = useState(3)
  const [left, setLeft] = useState(3 * 60_000)
  const [endAt, setEndAt] = useState<number | null>(null)

  useEffect(() => {
    if (endAt === null) return
    let lastSecond = Math.ceil((endAt - Date.now()) / 1000)
    const id = setInterval(() => {
      const remaining = endAt - Date.now()
      const second = Math.ceil(Math.max(0, remaining) / 1000)
      // Sounds stay out of the state updater, which React may run twice
      if (second > 0 && second <= 5 && second !== lastSecond) playEffect('tick')
      lastSecond = second
      setLeft(Math.max(0, remaining))
      if (remaining <= 0) {
        setEndAt(null)
        playEffect('fanfare')
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
      }
    }, 200)
    return () => clearInterval(id)
  }, [endAt])

  const choose = (value: number) => {
    setMinutes(value)
    setEndAt(null)
    setLeft(value * 60_000)
  }

  const toggle = () => {
    if (endAt !== null) {
      setEndAt(null)
      return
    }
    const start = left > 0 ? left : minutes * 60_000
    setLeft(start)
    setEndAt(Date.now() + start)
    analytics.track({ name: 'timer_started', minutes })
  }

  const done = endAt === null && left === 0

  return (
    <View className="gap-3 rounded-3xl bg-primary p-5">
      <Text
        className="text-center font-nunito-black text-6xl leading-[76px] text-primary-foreground"
        accessibilityLiveRegion="polite"
      >
        {done ? t('classroom.timeUp') : formatClock(left)}
      </Text>
      <ScrollView
        horizontal
        className="grow-0"
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2"
      >
        {MINUTES.map((value) => (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityState={{ selected: value === minutes }}
            onPress={() => {
              void Haptics.selectionAsync()
              playEffect('tap')
              choose(value)
            }}
            className={`h-9 justify-center rounded-full px-4 active:scale-95 ${value === minutes ? 'bg-white' : 'bg-white/20'}`}
          >
            <Text
              variant="label"
              className={value === minutes ? 'text-primary' : 'text-primary-foreground'}
            >
              {t('classroom.minutes', { count: value })}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <View className="flex-row gap-2">
        <Button
          className="flex-1"
          variant="secondary"
          icon={endAt !== null ? Pause : Play}
          label={endAt !== null ? t('classroom.pause') : t('classroom.start')}
          onPress={toggle}
          testID="timer-toggle"
        />
        <Button
          variant="secondary"
          icon={RotateCcw}
          label={t('classroom.reset')}
          onPress={() => choose(minutes)}
        />
      </View>
    </View>
  )
}
