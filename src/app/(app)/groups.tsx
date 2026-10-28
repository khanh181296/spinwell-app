import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { Minus, Plus, Shuffle, Trophy } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated'

import { Button, Icon, Screen, Text } from '@/components/ui'
import {
  ClassPicker,
  MAX_GROUPS,
  MIN_GROUPS,
  NoClass,
  splitGroups,
  TEAM_EMOJIS,
  useActiveClass,
  useClassStore,
} from '@/features/classroom'
import { SLICE_COLORS } from '@/features/wheel'
import { maybeShowInterstitial } from '@/lib/ads'
import { analytics } from '@/lib/analytics'
import { playEffect, useScreenMusic } from '@/lib/sound'

export default function GroupsScreen() {
  const { t } = useTranslation()
  const active = useActiveClass()
  const [count, setCount] = useState(4)
  const [split, setSplit] = useState<{ classId: string; groups: string[][] } | null>(null)
  useScreenMusic('classroom')

  if (!active) {
    return (
      <Screen scroll contentClassName="gap-4">
        <Text variant="h1">{t('classroom.groupsTitle')}</Text>
        <NoClass />
      </Screen>
    )
  }

  const groups = split && split.classId === active.id ? split.groups : []
  const max = Math.max(MIN_GROUPS, Math.min(MAX_GROUPS, active.students.length))
  const size = Math.min(count, max)
  const groupName = (index: number) => t('classroom.group', { n: index + 1 })

  const shuffleGroups = () => {
    setSplit({ classId: active.id, groups: splitGroups(active.students, size) })
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    playEffect('whoosh')
    analytics.track({ name: 'groups_split', students: active.students.length, groups: size })
    maybeShowInterstitial()
  }

  const toScores = () => {
    useClassStore
      .getState()
      .setTeams(groups.map((members, index) => ({ name: groupName(index), members })))
    router.navigate('/score')
  }

  const step = (delta: number) => {
    void Haptics.selectionAsync()
    setCount(Math.max(MIN_GROUPS, Math.min(max, size + delta)))
  }

  return (
    <Screen scroll contentClassName="gap-4">
      <Text variant="h1">{t('classroom.groupsTitle')}</Text>
      <ClassPicker />

      <View className="flex-row items-center gap-3 rounded-2xl border border-border bg-card p-4">
        <View className="flex-1">
          <Text variant="label">{t('classroom.groupCount')}</Text>
          <Text variant="caption" tone="muted">
            {t('classroom.perGroup', { count: Math.ceil(active.students.length / size) })}
          </Text>
        </View>
        <StepButton icon={Minus} label="-" disabled={size <= MIN_GROUPS} onPress={() => step(-1)} />
        <Text variant="h2" className="w-10 text-center">
          {size}
        </Text>
        <StepButton icon={Plus} label="+" disabled={size >= max} onPress={() => step(1)} />
      </View>

      <Button
        size="lg"
        icon={Shuffle}
        label={groups.length ? t('classroom.splitAgain') : t('classroom.split')}
        disabled={active.students.length < MIN_GROUPS}
        onPress={shuffleGroups}
        testID="split-groups"
      />

      {groups.map((members, index) => (
        <Animated.View
          key={`${groups.length}-${index}-${members[0]}`}
          entering={FadeInDown.delay(index * 70)
            .springify()
            .damping(14)}
        >
          <View
            className="gap-3 rounded-3xl p-4"
            style={{ backgroundColor: SLICE_COLORS[index % SLICE_COLORS.length] }}
          >
            <View className="flex-row items-center gap-2">
              <View className="size-10 items-center justify-center rounded-full bg-white/70">
                <Text className="text-xl">{TEAM_EMOJIS[index % TEAM_EMOJIS.length]}</Text>
              </View>
              <Text variant="h3" className="flex-1 text-[#3B2A20]">
                {groupName(index)}
              </Text>
              <Text variant="label" className="text-[#3B2A20]/70">
                {t('classroom.members', { count: members.length })}
              </Text>
            </View>
            <View className="flex-row flex-wrap gap-2">
              {members.map((name) => (
                <View key={name} className="rounded-full bg-white/80 px-3 py-1.5">
                  <Text variant="label" className="text-[#3B2A20]">
                    {name}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </Animated.View>
      ))}

      {groups.length > 0 && (
        <Button
          variant="outline"
          icon={Trophy}
          label={t('classroom.useAsTeams')}
          onPress={toScores}
        />
      )}
    </Screen>
  )
}

function StepButton({
  icon,
  label,
  disabled,
  onPress,
}: {
  icon: typeof Plus
  label: string
  disabled: boolean
  onPress: () => void
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      className={`size-11 items-center justify-center rounded-full bg-secondary active:scale-90 ${disabled ? 'opacity-40' : ''}`}
    >
      <Icon as={icon} size={20} color="primary" />
    </Pressable>
  )
}
