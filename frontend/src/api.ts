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

const TOKEN_KEY = 'taskflow_token'

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  const token = tokenStorage.get()
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(path, { method, headers, body: body ? JSON.stringify(body) : undefined })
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
