import { StyleSheet, Text } from 'react-native'
import { colors } from './theme'

export function Alert({ kind, children, testID }: { kind: 'error' | 'success'; children: string; testID: string }) {
  return (
    <Text
      style={[styles.alert, kind === 'error' ? styles.error : styles.success]}
      accessibilityRole={kind === 'error' ? 'alert' : 'text'}
      accessibilityLiveRegion="polite"
      testID={testID}
    >
      {children}
    </Text>
  )
}

const styles = StyleSheet.create({
  alert: { padding: 12, borderRadius: 6, marginBottom: 14, fontSize: 14, overflow: 'hidden' },
  error: { backgroundColor: colors.errorBg, color: colors.errorText },
  success: { backgroundColor: colors.successBg, color: colors.successText },
})
