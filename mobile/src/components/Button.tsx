import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native'
import { colors } from './theme'

type Props = {
  title: string
  onPress: () => void
  testID: string
  variant?: 'primary' | 'ghost' | 'danger'
  disabled?: boolean
  loading?: boolean
}

export function Button({ title, onPress, testID, variant = 'primary', disabled, loading }: Props) {
  const isDisabled = disabled || loading
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      testID={testID}
      style={({ pressed }) => [
        styles.btn,
        styles[variant],
        (pressed || isDisabled) && styles.dim,
      ]}
    >
      {loading ? <ActivityIndicator color={variant === 'ghost' ? colors.primary : '#fff'} style={styles.spinner} /> : null}
      <Text style={[styles.text, variant === 'ghost' && styles.ghostText]}>{title}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  primary: { backgroundColor: colors.primary },
  danger: { backgroundColor: colors.danger },
  ghost: { backgroundColor: 'transparent', borderColor: colors.primary },
  dim: { opacity: 0.6 },
  text: { color: '#fff', fontSize: 16, fontWeight: '600' },
  ghostText: { color: colors.primary },
  spinner: { marginRight: 8 },
})
