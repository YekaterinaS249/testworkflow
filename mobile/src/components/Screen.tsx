import type { ReactNode } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native'
import { colors } from './theme'

/** Прокручиваемый экран-карточка. testID вешается на ScrollView. */
export function Screen({ title, testID, children }: { title: string; testID: string; children: ReactNode }) {
  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        testID={testID}
      >
        <Text style={styles.title} accessibilityRole="header" testID={`${testID}-title`}>
          {title}
        </Text>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

export function SectionTitle({ children }: { children: string }) {
  return (
    <Text style={styles.section} accessibilityRole="header">
      {children}
    </Text>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 48 },
  title: { fontSize: 26, fontWeight: '700', color: colors.text, marginBottom: 16 },
  section: { fontSize: 18, fontWeight: '600', color: colors.text, marginTop: 28, marginBottom: 12 },
})
