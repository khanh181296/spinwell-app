import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { ScrollView } from 'react-native'

import { Chip } from '@/components/ui'

import { useActiveClass, useClassStore } from '../store'

/** Horizontal class chips plus a "new class" chip */
export function ClassPicker({ disabled }: { disabled?: boolean }) {
  const { t } = useTranslation()
  const classes = useClassStore((state) => state.classes)
  const active = useActiveClass()

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="grow-0"
      contentContainerClassName="gap-2"
    >
      {classes.map((item) => (
        <Chip
          key={item.id}
          emoji="🏫"
          label={item.name}
          selected={item.id === active?.id}
          onPress={() => !disabled && useClassStore.getState().select(item.id)}
        />
      ))}
      <Chip emoji="➕" label={t('classroom.newClass')} onPress={() => router.push('/class')} />
    </ScrollView>
  )
}
