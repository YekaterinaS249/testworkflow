import { Platform } from 'react-native'
import { tokenStorage } from './storage'

export type User = {
  id: number
  email: string
  username: string
  full_name: string | null
  created_at: string
}

export type FieldError = { field: string | null; message: string }

export class ApiError extends Error {
  status: number
  fieldErrors: Record<string, string>

  constructor(status: number, message: string, errors: FieldError[] = []) {
    super(message)
    this.status = status
    this.fieldErrors = {}
    for (const e of errors) {
      const key = e.field ?? '_form'
      if (!this.fieldErrors[key]) this.fieldErrors[key] = e.message
    }
  }
}

/**
 * Адрес бэкенда. Задаётся переменной EXPO_PUBLIC_API_URL (см. .env.example).
 * По умолчанию: эмулятор Android видит компьютер как 10.0.2.2, симулятор iOS и веб как localhost.
 * Для реального телефона укажите IP компьютера в локальной сети, например http://192.168.1.10:8080.
 */
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? (Platform.OS === 'android' ? 'http://10.0.2.2:8080' : 'http://localhost:8080')

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  const token = await tokenStorage.get()
  if (token) headers.Authorization = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(API_URL + path, { method, headers, body: body ? JSON.stringify(body) : undefined })
  } catch {
    throw new ApiError(0, 'Сервер недоступен')
  }
  if (res.status === 204) return undefined as T
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const detail = typeof data.detail === 'string' ? data.detail : 'Что-то пошло не так'
    throw new ApiError(res.status, detail, data.errors)
  }
  return data as T
}

export const api = {
  register: (body: {
    email: string
    username: string
    full_name?: string
    password: string
    confirm_password: string
  }) => request<User>('POST', '/api/auth/register', body),
  login: (email: string, password: string) =>
    request<{ access_token: string }>('POST', '/api/auth/login', { email, password }),
  me: () => request<User>('GET', '/api/users/me'),
  updateMe: (body: { username?: string; full_name?: string | null }) =>
    request<User>('PATCH', '/api/users/me', body),
  changePassword: (current_password: string, new_password: string) =>
    request<{ message: string }>('POST', '/api/users/me/password', { current_password, new_password }),
  deleteMe: (password: string) => request<void>('DELETE', '/api/users/me', { password }),
}
