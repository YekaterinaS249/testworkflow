import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Alert } from '../components/Alert'
import { Button } from '../components/Button'
import { Field } from '../components/Field'
import { Screen } from '../components/Screen'
import { ServerSettings } from '../components/ServerSettings'
import { colors } from '../components/theme'
import { ApiError } from '../lib/api'
import { useAuth } from '../lib/auth'
import { hasErrors, validateEmail, type Errors } from '../lib/validation'

export default function LoginScreen() {
  const { login } = useAuth()
  const { registered } = useLocalSearchParams<{ registered?: string }>()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit() {
    const errs: Errors = { email: validateEmail(email), password: password ? undefined : 'Введите пароль' }
    setErrors(errs)
    setFormError('')
    if (hasErrors(errs)) return
    setSubmitting(true)
    try {
      await login(email.trim(), password)
      router.replace('/profile')
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Сервер недоступен')
      setSubmitting(false)
    }
  }

  return (
    <Screen title="Вход" testID="login-page">
      {registered ? (
        <Alert kind="success" testID="register-success">
          Регистрация прошла успешно. Войдите в аккаунт.
        </Alert>
      ) : null}
      {formError ? <Alert kind="error" testID="login-error">{formError}</Alert> : null}
      <View testID="login-form">
        <Field label="Email" testID="login-email" keyboardType="email-address" autoComplete="email"
          textContentType="emailAddress" value={email} onChangeText={setEmail} error={errors.email} />
        <Field label="Пароль" testID="login-password" password autoComplete="current-password"
          textContentType="password" value={password} onChangeText={setPassword} error={errors.password}
          returnKeyType="go" onSubmitEditing={onSubmit} />
        <Button title={submitting ? 'Входим…' : 'Войти'} onPress={onSubmit} loading={submitting} testID="login-submit" />
      </View>
      <View style={styles.footer}>
        <Text style={styles.muted}>Нет аккаунта? </Text>
        <Text style={styles.link} onPress={() => router.replace('/register')} accessibilityRole="link"
          testID="go-to-register">
          Зарегистрироваться
        </Text>
      </View>
      <ServerSettings />
    </Screen>
  )
}

const styles = StyleSheet.create({
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  muted: { color: colors.muted, fontSize: 15 },
  link: { color: colors.primary, fontSize: 15, fontWeight: '600' },
})
