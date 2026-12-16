# Где остановились (16.12.2026)

Стек: Java 21 + Spring Boot 3.5 (backend), React + Vite + TS (frontend), PostgreSQL (в Docker), H2 в памяти по умолчанию.
Объём на сейчас: только регистрация, вход, профиль, смена пароля, удаление аккаунта. UI максимально простой.

Готово:
- backend: REST API /api/auth/register, /api/auth/login, /api/users/me (GET/PATCH/DELETE), /api/users/me/password, /api/health, Swagger /swagger-ui.html
- backend: 6 интеграционных тестов (mvn test) проходят
- frontend: api.ts, auth.tsx, validation.ts, компоненты Field/Alert/Modal/Header

Осталось:
- frontend: страницы Login/Register/Profile, App.tsx с роутингом, простой CSS
- Docker Compose (postgres + backend + frontend), .env.example, README
- проверить запуск целиком
- создать репозиторий на GitHub и запушить (после ок пользователя)
