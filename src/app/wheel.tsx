import { router, useLocalSearchParams } from 'expo-router'
import { Plus, Trash2, X } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, Pressable, View } from 'react-native'

import { SubScreen } from '@/components/layout/sub-screen'
import { Button, Chip, Input, Text } from '@/components/ui'
import { cleanOptions, MAX_OPTIONS, MIN_OPTIONS, PRESETS, useWheelStore } from '@/features/wheel'
import { useThemeColors } from '@/lib/theme'

/** Create a wheel (optionally from a preset) or edit an existing one */
export default function WheelScreen() {
  const { t } = useTranslation()
  const { colors } = useThemeColors()
  const { id } = useLocalSearchParams<{ id?: string }>()
  const existing = useWheelStore((state) => state.wheels.find((item) => item.id === id))
  const [emoji, setEmoji] = useState(existing?.emoji ?? '🎡')
  const [name, setName] = useState(existing?.name ?? '')
  const [options, setOptions] = useState<string[]>(existing?.options ?? ['', ''])
  const valid = name.trim() && cleanOptions(options).length >= MIN_OPTIONS

  const applyPreset = (preset: (typeof PRESETS)[number]) => {
    setEmoji(preset.emoji)
    setName(t(`wheel.presets.${preset.id}.name`))
    setOptions(t(`wheel.presets.${preset.id}.options`, { returnObjects: true }) as string[])
  }

  const save = () => {
    useWheelStore.getState().save({ id: existing?.id, emoji, name: name.trim(), options })
    router.back()
  }

  const remove = () =>
    Alert.alert(t('wheel.deleteTitle'), t('wheel.deleteBody', { name: existing?.name }), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: () => {
          useWheelStore.getState().remove(existing!.id)
          router.back()
        },
      },
    ])

  return (
    <SubScreen title={existing ? t('wheel.editTitle') : t('wheel.newTitle')}>
      {!existing && (
        <View className="gap-2">
          <Text variant="label">{t('wheel.presetsTitle')}</Text>
          <View className="flex-row flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <Chip
                key={preset.id}
                emoji={preset.emoji}
                label={t(`wheel.presets.${preset.id}.name`)}
                onPress={() => applyPreset(preset)}
              />
            ))}
          </View>
        </View>
      )}

      <Input
        label={t('wheel.name')}
        value={name}
        onChangeText={setName}
        placeholder={t('wheel.namePlaceholder')}
        maxLength={40}
      />

      <View className="gap-2">
        <Text variant="label">
          {t('wheel.options', { count: cleanOptions(options).length, max: MAX_OPTIONS })}
        </Text>
        {options.map((option, index) => (
          <View key={index} className="flex-row items-center gap-2">
            <Input
              className="flex-1"
              value={option}
              onChangeText={(text) =>
                setOptions(options.map((item, i) => (i === index ? text : item)))
              }
              placeholder={t('wheel.optionPlaceholder', { n: index + 1 })}
              maxLength={30}
            />
            {options.length > MIN_OPTIONS && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('common.delete')}
                hitSlop={8}
                onPress={() => setOptions(options.filter((_, i) => i !== index))}
              >
                <X size={22} color={colors['muted-foreground']} />
              </Pressable>
            )}
          </View>
        ))}
        {options.length < MAX_OPTIONS && (
          <Button
            variant="ghost"
            icon={Plus}
            label={t('wheel.addOption')}
            onPress={() => setOptions([...options, ''])}
          />
        )}
      </View>

      <Button label={t('common.save')} disabled={!valid} onPress={save} testID="save-wheel" />
      {existing && (
        <Button variant="ghost" icon={Trash2} label={t('wheel.delete')} onPress={remove} />
      )}
    </SubScreen>
  )
}
