import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import { Button, Text } from '@/components/ui'

import { useClassStore } from '../store'

/** First run: make a class or try the sample one */
export function NoClass() {
  const { t } = useTranslation()

  const loadSample = () =>
    useClassStore.getState().save({
      name: t('classroom.sampleName'),
      students: (t('classroom.sampleStudents', { returnObjects: true }) as string[]).join('\n'),
    })

  return (
    <View className="items-center gap-3 rounded-3xl border border-border bg-card p-6">
      <Text className="text-6xl">🏫</Text>
      <Text variant="h3" className="text-center">
        {t('classroom.emptyTitle')}
      </Text>
      <Text tone="muted" className="text-center">
        {t('classroom.emptyBody')}
      </Text>
      <Button
        className="self-stretch"
        label={t('classroom.createClass')}
        onPress={() => router.push('/class')}
      />
      <Button
        className="self-stretch"
        variant="outline"
        label={t('classroom.trySample')}
        onPress={loadSample}
        testID="sample-class"
      />
    </View>
  )
}
