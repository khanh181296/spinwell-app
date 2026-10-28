import { useTranslation } from 'react-i18next'

import { Card, Divider, Screen, Text } from '@/components/ui'
import {
  AboutSection,
  AppearanceSection,
  GeneralSection,
  LanguageItem,
  PrivacyItem,
  RemindersItem,
} from '@/features/settings'

export default function SettingsScreen() {
  const { t } = useTranslation()

  return (
    <Screen scroll contentClassName="gap-4">
      <Text variant="h1">{t('settings.title')}</Text>
      <GeneralSection />
      <AppearanceSection />
      <Card>
        <LanguageItem />
        <Divider className="ml-12" />
        <RemindersItem />
        <PrivacyItem />
      </Card>
      <AboutSection />
    </Screen>
  )
}
