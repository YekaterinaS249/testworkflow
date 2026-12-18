import { router } from 'expo-router'
import { useState } from 'react'
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { Alert } from '../components/Alert'
import { Button } from '../components/Button'
import { Field } from '../components/Field'
import { Screen, SectionTitle } from '../components/Screen'
import { colors } from '../components/theme'
import { api, ApiError } from '../lib/api'
import { useAuth } from '../lib/auth'
import { hasErrors, validatePassword, validateUsername, type Errors } from '../lib/validation'

export default function ProfileScreen() {
  const { user } = useAuth()
  if (!user) return null
  return (
    <Screen title="Профиль" testID="profile-page">
      <View style={styles.info} testID="profile-info">
        <InfoRow label="Email" value={user.email} testID="profile-email" />
        <InfoRow label="Логин" value={user.username} testID="profile-username" />
        <InfoRow label="Имя" value={user.full_name || '—'} testID="profile-full-name" />
        <InfoRow label="Дата регистрации" value={new Date(user.created_at).toLocaleDateString('ru-RU')}
          testID="profile-created-at" />
      </View>
      <EditProfileForm />
      <ChangePasswordForm />
      <DeleteAccount />
    </Screen>
  )
}

function InfoRow({ label, value, testID }: { label: string; value: string; testID: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} testID={testID} selectable>
        {value}
      </Text>
    </View>
  )
}

function EditProfileForm() {
  const { user, setUser } = useAuth()
  const [username, setUsername] = useState(user!.username)
  const [fullName, setFullName] = useState(user!.full_name ?? '')
  const [errors, setErrors] = useState<Errors>({})
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)

  async function onSubmit() {
    setSuccess('')
    const errs = { username: validateUsername(username) }
    setErrors(errs)
    if (hasErrors(errs)) return
    setSaving(true)
    try {
      setUser(await api.updateMe({ username, full_name: fullName }))
      setSuccess('Профиль сохранён')
    } catch (err) {
      if (err instanceof ApiError) setErrors({ _form: err.message, ...err.fieldErrors })
    } finally {
      setSaving(false)
    }
  }

  return (
    <View testID="profile-form">
      <SectionTitle>Редактировать профиль</SectionTitle>
      {success ? <Alert kind="success" testID="profile-success">{success}</Alert> : null}
      {errors._form && !errors.username ? <Alert kind="error" testID="profile-error">{errors._form}</Alert> : null}
      <Field label="Логин" testID="profile-username-field" value={username} onChangeText={setUsername}
        error={errors.username} />
      <Field label="Имя" testID="profile-full-name-field" autoCapitalize="words" value={fullName}
        onChangeText={setFullName} error={errors.full_name} />
      <Button title="Сохранить" onPress={onSubmit} loading={saving} testID="profile-save" />
    </View>
  )
}

function ChangePasswordForm() {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)

  async function onSubmit() {
    setSuccess('')
    const errs = {
      current_password: current ? undefined : 'Введите текущий пароль',
      new_password: validatePassword(next),
    }
    setErrors(errs)
    if (hasErrors(errs)) return
    setSaving(true)
    try {
      const res = await api.changePassword(current, next)
      setSuccess(res.message)
      setCurrent('')
      setNext('')
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(Object.keys(err.fieldErrors).length ? err.fieldErrors : { current_password: err.message })
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <View testID="password-form">
      <SectionTitle>Сменить пароль</SectionTitle>
      {success ? <Alert kind="success" testID="password-success">{success}</Alert> : null}
      <Field label="Текущий пароль" testID="password-current" password autoComplete="current-password"
        textContentType="password" value={current} onChangeText={setCurrent} error={errors.current_password} />
      <Field label="Новый пароль" testID="password-new" password autoComplete="new-password"
        textContentType="newPassword" value={next} onChangeText={setNext} error={errors.new_password} />
      <Button title="Сменить пароль" onPress={onSubmit} loading={saving} testID="password-submit" />
    </View>
  )
}

function DeleteAccount() {
  const { logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  const close = () => {
    setOpen(false)
    setPassword('')
    setError('')
  }

  async function onConfirm() {
    if (!password) return setError('Введите пароль')
    setDeleting(true)
    try {
      await api.deleteMe(password)
      setOpen(false)
      await logout()
      router.replace('/login')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Сервер недоступен')
      setDeleting(false)
    }
  }

  return (
    <View>
      <SectionTitle>Удаление аккаунта</SectionTitle>
      <Button title="Удалить аккаунт" variant="danger" onPress={() => setOpen(true)} testID="delete-account-button" />
      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Pressable style={StyleSheet.absoluteFill} onPress={close} testID="delete-modal-backdrop"
            accessible={false} />
          <View style={styles.modal} testID="delete-modal">
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle} accessibilityRole="header" testID="delete-modal-title">
                Удалить аккаунт?
              </Text>
              <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Закрыть"
                testID="delete-modal-close" hitSlop={10}>
                <Text style={styles.close}>×</Text>
              </Pressable>
            </View>
            <Text style={styles.modalText}>Это действие нельзя отменить. Введите пароль для подтверждения.</Text>
            <Field label="Пароль" testID="delete-password" password value={password} onChangeText={setPassword}
              error={error} autoFocus returnKeyType="done" onSubmitEditing={onConfirm} />
            <View style={styles.actions}>
              <Button title="Отмена" variant="ghost" onPress={close} testID="delete-cancel" />
              <Button title="Удалить" variant="danger" onPress={onConfirm} loading={deleting} testID="delete-confirm" />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  info: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 14,
    gap: 10,
  },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  infoLabel: { color: colors.muted, fontSize: 14 },
  infoValue: { color: colors.text, fontSize: 14, fontWeight: '500', flexShrink: 1, textAlign: 'right' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 20 },
  modal: { backgroundColor: colors.card, borderRadius: 10, padding: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  close: { fontSize: 26, color: colors.muted, lineHeight: 26 },
  modalText: { color: colors.text, fontSize: 14, marginBottom: 14 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
})
