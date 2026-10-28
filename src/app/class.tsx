import { router, useLocalSearchParams } from 'expo-router'
import { Trash2 } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert } from 'react-native'

import { SubScreen } from '@/components/layout/sub-screen'
import { Button, Input } from '@/components/ui'
import { MAX_STUDENTS, parseNames, useClassStore } from '@/features/classroom'

/** Create a class or edit its name and student list */
export default function ClassScreen() {
  const { t } = useTranslation()
  const { id } = useLocalSearchParams<{ id?: string }>()
  const existing = useClassStore((state) => state.classes.find((item) => item.id === id))
  const [name, setName] = useState(existing?.name ?? '')
  const [students, setStudents] = useState(existing?.students.join('\n') ?? '')
  const count = parseNames(students).length
  const valid = name.trim() && count >= 2

  const save = () => {
    useClassStore.getState().save({ id: existing?.id, name: name.trim(), students })
    router.back()
  }

  const remove = () =>
    Alert.alert(t('classroom.deleteTitle'), t('classroom.deleteBody', { name: existing?.name }), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: () => {
          useClassStore.getState().remove(existing!.id)
          router.back()
        },
      },
    ])

  return (
    <SubScreen title={existing ? t('classroom.editTitle') : t('classroom.newTitle')}>
      <Input
        label={t('classroom.className')}
        value={name}
        onChangeText={setName}
        placeholder={t('classroom.classNamePlaceholder')}
        maxLength={40}
      />
      <Input
        label={t('classroom.students', { count, max: MAX_STUDENTS })}
        hint={t('classroom.studentsHint')}
        value={students}
        onChangeText={setStudents}
        placeholder={t('classroom.studentsPlaceholder')}
        multiline
        className="min-h-64"
        autoCapitalize="words"
      />
      <Button label={t('common.save')} disabled={!valid} onPress={save} testID="save-class" />
      {existing && (
        <Button variant="ghost" icon={Trash2} label={t('classroom.delete')} onPress={remove} />
      )}
    </SubScreen>
  )
}
