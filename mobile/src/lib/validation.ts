// Те же правила, что и на бэкенде (backend/.../dto/Rules.java) и в вебе (frontend/src/validation.ts)
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const USERNAME_RE = /^[A-Za-z0-9_]{3,30}$/

export function validateEmail(v: string): string | undefined {
  if (!v.trim()) return 'Введите email'
  if (!EMAIL_RE.test(v)) return 'Некорректный email'
}

export function validateUsername(v: string): string | undefined {
  if (!v.trim()) return 'Введите логин'
  if (!USERNAME_RE.test(v)) return 'Логин: 3–30 символов, латиница, цифры и _'
}

export function validatePassword(v: string): string | undefined {
  if (!v) return 'Введите пароль'
  if (v.length < 8) return 'Пароль должен быть не короче 8 символов'
  if (v.length > 64) return 'Пароль должен быть не длиннее 64 символов'
  if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return 'Пароль должен содержать латинскую букву и цифру'
}

export type Errors = Record<string, string | undefined>
export const hasErrors = (e: Errors) => Object.values(e).some(Boolean)
