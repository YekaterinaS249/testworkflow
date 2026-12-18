import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { colors } from '../components/theme'
import { AuthProvider, useAuth } from '../lib/auth'

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <RootStack />
    </AuthProvider>
  )
}

function RootStack() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <View style={styles.loading} testID="app-loading">
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  return (
    <Stack
      screenOptions={{
        headerTitle: () => (
          <Text style={styles.logo} testID="header-logo">
            TaskFlow
          </Text>
        ),
        headerBackVisible: false,
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Protected guard={!user}>
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
      </Stack.Protected>
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="profile" options={{ headerRight: () => <HeaderUser /> }} />
      </Stack.Protected>
    </Stack>
  )
}

function HeaderUser() {
  const { user, logout } = useAuth()
  return (
    <View style={styles.headerRight}>
      <Text style={styles.headerUser} testID="header-username" numberOfLines={1}>
        {user?.username}
      </Text>
      <Pressable onPress={logout} accessibilityRole="button" testID="logout-button" hitSlop={8}>
        <Text style={styles.logout}>Выйти</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  logo: { fontSize: 18, fontWeight: '700', color: colors.text },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingRight: 4 },
  headerUser: { fontSize: 14, color: colors.muted, maxWidth: 120 },
  logout: { fontSize: 15, color: colors.primary, fontWeight: '600' },
})
