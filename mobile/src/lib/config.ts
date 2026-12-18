import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

const KEY = 'taskflow_api_url'

/**
 * Адрес бэкенда по умолчанию. Задаётся при сборке переменной EXPO_PUBLIC_API_URL (см. .env.example).
 * Без неё: эмулятор Android видит компьютер как 10.0.2.2, симулятор iOS и веб как localhost.
 */
export const DEFAULT_API_URL =
  process.env.EXPO_PUBLIC_API_URL || (Platform.OS === 'android' ? 'http://10.0.2.2:8080' : 'http://localhost:8080')

/** Нормализует адрес: добавляет https://, если схема не указана, и убирает / в конце. */
export function normalizeUrl(v: string): string {
  let url = v.trim()
  if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url
  return url.replace(/\/+$/, '')
}

// Адрес, заданный в приложении, хранится на устройстве и важнее адреса из сборки.
export const apiUrlStorage = {
  get: async (): Promise<string> => {
    const saved = Platform.OS === 'web' ? localStorage.getItem(KEY) : await SecureStore.getItemAsync(KEY)
    return saved || DEFAULT_API_URL
  },
  set: async (v: string): Promise<void> => {
    const url = normalizeUrl(v)
    if (Platform.OS === 'web') {
      if (url) localStorage.setItem(KEY, url)
      else localStorage.removeItem(KEY)
    } else if (url) await SecureStore.setItemAsync(KEY, url)
    else await SecureStore.deleteItemAsync(KEY)
  },
}
