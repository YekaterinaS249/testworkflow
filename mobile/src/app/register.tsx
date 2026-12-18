import { router } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Alert } from '../components/Alert'
import { Button } from '../components/Button'
import { Checkbox } from '../components/Checkbox'
import { Field } from '../components/Field'
import { Screen } from '../components/Screen'
import { ServerSettings } from '../components/ServerSettings'
import { colors } from '../components/theme'
import { api, ApiError } from '../lib/api'
import { hasErrors, validateEmail, validatePassword, validateUsername, type Errors } from '../lib/validation'

const EMPTY = { email: '', username: '', full_name: '', password: '', confirm_password: '' }

export default function RegisterScreen() {
  const [form, setForm] = useState(EMPTY)
  const [agree, setAgree] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const set = (key: keyof typeof EMPTY) => (v: string) => setForm((f) => ({ ...f, [key]: v }))

  function validate(): Errors {
    return {
      email: validateEmail(form.email),
      username: validateUsername(form.username),
      full_name: form.full_name.length > 100 ? 'Имя должно быть не длиннее 100 символов' : undefined,
      password: validatePassword(form.password),
      confirm_password: !form.confirm_password
        ? 'Повторите пароль'
        : form.confirm_password !== form.password ? 'Пароли не совпадают' : undefined,
      agree: agree ? undefined : 'Необходимо согласиться с правилами',
    }
  }

  async function onSubmit() {
    const errs = validate()
    setErrors(errs)
    setFormError('')
    if (hasErrors(errs)) return
    setSubmitting(true)
    try {
      await api.register({ ...form, email: form.email.trim(), full_name: form.full_name || undefined })
      router.replace({ pathname: '/login', params: { registered: '1' } })
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fieldErrors)
        if (!Object.keys(err.fieldErrors).length) setFormError(err.message)
      } else {
        setFormError('Сервер недоступен')
      }
      setSubmitting(false)
    }
  }

  return (
    <Screen title="Регистрация" testID="register-page">
      {formError ? <Alert kind="error" testID="register-error">{formError}</Alert> : null}
      <View testID="register-form">
        <Field label="Email" testID="register-email" keyboardType="email-address" autoComplete="email"
          textContentType="emailAddress" value={form.email} onChangeText={set('email')} error={errors.email} />
        <Field label="Логин" testID="register-username" autoComplete="username" textContentType="username"
          value={form.username} onChangeText={set('username')} error={errors.username} />
        <Field label="Имя (необязательно)" testID="register-full-name" autoCapitalize="words" autoComplete="name"
          value={form.full_name} onChangeText={set('full_name')} error={errors.full_name} />
        <Field label="Пароль" testID="register-password" password autoComplete="new-password"
          textContentType="newPassword" value={form.password} onChangeText={set('password')} error={errors.password} />
        <Field label="Повторите пароль" testID="register-confirm-password" password autoComplete="new-password"
          textContentType="newPassword" value={form.confirm_password} onChangeText={set('confirm_password')}
          error={errors.confirm_password} />
        <View style={styles.agree}>
          <Checkbox label="Я принимаю правила сервиса" checked={agree} onChange={setAgree}
            testID="register-agree-checkbox" />
          {errors.agree ? (
            <Text style={styles.error} accessibilityRole="alert" testID="register-agree-error">{errors.agree}</Text>
          ) : null}
        </View>
        <Button title={submitting ? 'Создаём…' : 'Зарегистрироваться'} onPress={onSubmit} loading={submitting}
          testID="register-submit" />
      </View>
      <View style={styles.footer}>
        <Text style={styles.muted}>Уже есть аккаунт? </Text>
        <Text style={styles.link} onPress={() => router.replace('/login')} accessibilityRole="link"
          testID="go-to-login">
          Войти
        </Text>
      </View>
      <ServerSettings />
    </Screen>
  )
}

const styles = StyleSheet.create({
  agree: { marginBottom: 18 },
  error: { color: colors.danger, fontSize: 13, marginTop: 4 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  muted: { color: colors.muted, fontSize: 15 },
  link: { color: colors.primary, fontSize: 15, fontWeight: '600' },
})
