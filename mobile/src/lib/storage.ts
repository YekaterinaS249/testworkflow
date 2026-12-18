import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

const TOKEN_KEY = 'taskflow_token'

// На iOS/Android токен лежит в Keychain/Keystore, в веб-превью (expo start --web) в localStorage.
export const tokenStorage = {
  get: async (): Promise<string | null> =>
    Platform.OS === 'web' ? localStorage.getItem(TOKEN_KEY) : SecureStore.getItemAsync(TOKEN_KEY),
  set: async (t: string): Promise<void> =>
    Platform.OS === 'web' ? localStorage.setItem(TOKEN_KEY, t) : SecureStore.setItemAsync(TOKEN_KEY, t),
  clear: async (): Promise<void> =>
    Platform.OS === 'web' ? localStorage.removeItem(TOKEN_KEY) : SecureStore.deleteItemAsync(TOKEN_KEY),
}
