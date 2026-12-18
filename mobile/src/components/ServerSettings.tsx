import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { apiUrlStorage, DEFAULT_API_URL } from '../lib/config'
import { Button } from './Button'
import { Field } from './Field'
import { colors } from './theme'

/**
 * Адрес сервера API на экранах входа и регистрации. Нужен, когда бэкенд открыт через туннель
 * (ngrok, cloudflared) и приложение запущено в облачном эмуляторе вроде Appetize.
 * testID: server-url, server-edit, server-url-field-*, server-save, server-reset
 */
export function ServerSettings() {
  const [url, setUrl] = useState('')
  const [draft, setDraft] = useState('')
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    apiUrlStorage.get().then(setUrl)
  }, [])

  async function save(value: string) {
    await apiUrlStorage.set(value)
    setUrl(await apiUrlStorage.get())
    setEditing(false)
  }

  if (!editing) {
    return (
      <View style={styles.row}>
        <Text style={styles.muted} numberOfLines={1}>
          Сервер: <Text testID="server-url">{url}</Text>
        </Text>
        <Text style={styles.link} accessibilityRole="button" testID="server-edit"
          onPress={() => { setDraft(url); setEditing(true) }}>
          Изменить
        </Text>
      </View>
    )
  }

  return (
    <View style={styles.box}>
      <Field label="Адрес сервера" testID="server-url-field" keyboardType="url" value={draft} onChangeText={setDraft}
        placeholder="https://xxxx.ngrok-free.app" returnKeyType="done" onSubmitEditing={() => save(draft)} />
      <View style={styles.actions}>
        <Button title="По умолчанию" variant="ghost" onPress={() => save('')} testID="server-reset" />
        <Button title="Сохранить" onPress={() => save(draft)} testID="server-save" />
      </View>
      <Text style={styles.hint}>По умолчанию: {DEFAULT_API_URL}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 28 },
  muted: { color: colors.muted, fontSize: 13, flexShrink: 1 },
  link: { color: colors.primary, fontSize: 13, fontWeight: '600' },
  box: { marginTop: 28, padding: 14, borderWidth: 1, borderColor: colors.border, borderRadius: 8, backgroundColor: colors.card },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  hint: { color: colors.muted, fontSize: 12, marginTop: 10 },
})
