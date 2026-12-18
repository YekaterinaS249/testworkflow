# TaskFlow — учебное приложение для автоматизации

Маленькое веб-приложение с регистрацией и входом, сделанное как полигон для UI- и API-автотестов на Playwright.

**Стек:** Java 21, Spring Boot 3.5 (Web, Security, Data JPA, Validation), JWT, PostgreSQL · React + Vite + TypeScript · Docker Compose.

## Мобильное приложение

В папке [`mobile/`](mobile/README.md) лежит версия для iOS и Android (Expo / React Native) с теми же экранами, API и testID.

## Что умеет

| Страница | Что можно тестировать |
|---|---|
| `/register` | регистрация, клиентская и серверная валидация, чекбокс согласия, дубль email/логина (409) |
| `/login` | вход, неверный пароль, сообщение после успешной регистрации |
| `/profile` | защищённая страница, редактирование профиля, смена пароля, модалка удаления аккаунта |

## Запуск через Docker (рекомендуется)

```bash
cp .env.example .env      # по желанию поменять пароли и JWT_SECRET
docker compose up -d --build
```

- UI: http://localhost:3000
- API: http://localhost:8080/api
- Swagger: http://localhost:8080/swagger-ui.html
- Postgres: localhost:5432 (taskflow / taskflow)

Остановить: `docker compose down` (с удалением данных: `docker compose down -v`).

## Запуск без Docker

Бэкенд (по умолчанию H2 в памяти, внешняя БД не нужна):

```bash
cd backend
mvn spring-boot:run
```

Фронтенд (проксирует `/api` на `localhost:8080`):

```bash
cd frontend
npm install
npm run dev    # http://localhost:5173
```

Чтобы бэкенд работал с Postgres, задайте `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`.

## API

| Метод | Путь | Описание | Ответы |
|---|---|---|---|
| POST | `/api/auth/register` | регистрация | 201, 409, 422 |
| POST | `/api/auth/login` | вход, возвращает `access_token` | 200, 401, 422 |
| GET | `/api/users/me` | текущий пользователь | 200, 401 |
| PATCH | `/api/users/me` | изменить `username`, `full_name` | 200, 401, 409, 422 |
| POST | `/api/users/me/password` | сменить пароль | 200, 400, 401, 422 |
| DELETE | `/api/users/me` | удалить аккаунт, в теле `{"password": "..."}` | 204, 400, 401 |
| GET | `/api/health` | проверка живости | 200 |

Защищённые запросы: заголовок `Authorization: Bearer <access_token>`. JSON в snake_case.

Формат ошибок всегда один:

```json
{ "detail": "Ошибка валидации", "errors": [{ "field": "password", "message": "Пароль должен быть от 8 до 64 символов" }] }
```

### Правила валидации

- email: корректный формат, уникален (без учёта регистра)
- логин: 3–30 символов, латиница, цифры и `_`, уникален
- пароль: 8–64 символа, минимум одна латинская буква и одна цифра
- `confirm_password` должен совпадать с `password`

## Локаторы (data-testid)

Поля формы: `{prefix}-input`, `{prefix}-error`, у паролей ещё `{prefix}-toggle` (показать/скрыть).

- Регистрация: `register-page`, `register-form`, префиксы `register-email`, `register-username`, `register-full-name`, `register-password`, `register-confirm-password`; `register-agree-checkbox`, `register-agree-error`, `register-submit`, `register-error`, `go-to-login`
- Вход: `login-page`, `login-form`, префиксы `login-email`, `login-password`; `login-submit`, `login-error`, `register-success`, `go-to-register`
- Профиль: `profile-page`, `profile-email`, `profile-username`, `profile-full-name`, `profile-created-at`
  - редактирование: `profile-form`, префиксы `profile-username-field`, `profile-full-name-field`; `profile-save`, `profile-success`, `profile-error`
  - пароль: `password-form`, префиксы `password-current`, `password-new`; `password-submit`, `password-success`
  - удаление: `delete-account-button`, `delete-modal`, `delete-modal-close`, `delete-modal-backdrop`, префикс `delete-password`; `delete-cancel`, `delete-confirm`
- Шапка: `header`, `header-logo`, `header-username`, `logout-button`, `nav-login`, `nav-register`
- Прочее: `app-loading`, `not-found`

## Тесты бэкенда

```bash
cd backend && mvn test
```
