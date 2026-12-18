import { useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native'
import { colors } from './theme'

type Props = Omit<TextInputProps, 'testID' | 'secureTextEntry'> & {
  label: string
  error?: string
  testID: string
  password?: boolean
}

/**
 * Поле формы. testID:
 *   {testID}-input, {testID}-error, {testID}-toggle (для паролей)
 */
export function Field({ label, error, testID, password, style, ...rest }: Props) {
  const [show, setShow] = useState(false)
  return (
    <View style={styles.field}>
      <Text style={styles.label} testID={`${testID}-label`}>
        {label}
      </Text>
      <View style={styles.control}>
        <TextInput
          style={[styles.input, error ? styles.inputInvalid : null, style]}
          secureTextEntry={password && !show}
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel={label}
          testID={`${testID}-input`}
          {...rest}
        />
        {password && (
          <Pressable
            style={styles.toggle}
            onPress={() => setShow((s) => !s)}
            accessibilityRole="button"
            accessibilityLabel={show ? 'Скрыть пароль' : 'Показать пароль'}
            testID={`${testID}-toggle`}
          >
            <Text style={styles.toggleText}>{show ? 'Скрыть' : 'Показать'}</Text>
          </Pressable>
        )}
      </View>
      {error ? (
        <Text style={styles.error} accessibilityRole="alert" testID={`${testID}-error`}>
          {error}
        </Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  field: { marginBottom: 14 },
  label: { fontSize: 14, color: colors.text, marginBottom: 4 },
  control: { flexDirection: 'row', gap: 6 },
  input: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 6,
    fontSize: 16,
    backgroundColor: colors.card,
    color: colors.text,
  },
  inputInvalid: { borderColor: colors.danger },
  toggle: {
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 6,
  },
  toggleText: { fontSize: 13, color: colors.text },
  error: { color: colors.danger, fontSize: 13, marginTop: 4 },
})
