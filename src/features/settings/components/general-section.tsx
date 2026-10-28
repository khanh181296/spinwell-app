import { router } from 'expo-router'
import { Crown, Music, Scale, Volume2 } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import { Card, Divider, Icon, ListItem, SegmentedControl, Switch, Text } from '@/components/ui'
import { usePremium } from '@/features/premium'
import { useSoundPrefs } from '@/lib/sound'
import { type UnitSystem, useDisplayPrefs } from '@/lib/units'

/** Settings every Wellbits app shares: Plus, body profile, sound and units */
export function GeneralSection() {
  const { t } = useTranslation()
  const unitSystem = useDisplayPrefs((state) => state.unitSystem)
  const plus = usePremium((state) => state.plus)
  const music = useSoundPrefs((state) => state.music)
  const effects = useSoundPrefs((state) => state.effects)

  return (
    <>
      <Card>
        <ListItem
          icon={Crown}
          title={t('settings.premium')}
          value={plus ? '💛' : '👑'}
          onPress={() => router.push('/premium')}
        />
      </Card>
      <Card>
        <View className="min-h-14 flex-row items-center gap-3 px-4 py-3">
          <Icon as={Music} size={20} color="muted-foreground" />
          <View className="flex-1">
            <Text>{t('settings.music')}</Text>
            <Text variant="caption" tone="muted">
              {t('settings.musicHint')}
            </Text>
          </View>
          <Switch
            value={music}
            onValueChange={(value) => useSoundPrefs.getState().setMusic(value)}
            accessibilityLabel={t('settings.music')}
          />
        </View>
        <Divider className="ml-12" />
        <View className="min-h-14 flex-row items-center gap-3 px-4 py-3">
          <Icon as={Volume2} size={20} color="muted-foreground" />
          <Text className="flex-1">{t('settings.effects')}</Text>
          <Switch
            value={effects}
            onValueChange={(value) => useSoundPrefs.getState().setEffects(value)}
            accessibilityLabel={t('settings.effects')}
          />
        </View>
      </Card>
      <Card className="gap-3 p-4">
        <View className="flex-row items-center gap-3">
          <Icon as={Scale} size={20} color="muted-foreground" />
          <Text variant="label" tone="muted">
            {t('settings.units')}
          </Text>
        </View>
        <SegmentedControl<UnitSystem>
          options={[
            { value: 'metric', label: t('settings.unitsMetric') },
            { value: 'us', label: t('settings.unitsUs') },
          ]}
          value={unitSystem}
          onChange={(value) => useDisplayPrefs.getState().setUnitSystem(value)}
        />
      </Card>
    </>
  )
}
