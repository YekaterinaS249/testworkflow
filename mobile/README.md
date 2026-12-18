# TaskFlow Mobile

Мобильная версия TaskFlow для iOS и Android: те же экраны и тот же API, что у веб-версии. Сделано как полигон для мобильных автотестов (Appium и т.п.).

**Стек:** Expo SDK 58, React Native 0.88, Expo Router, TypeScript. Токен хранится в `expo-secure-store` (Keychain / Keystore).

## Что умеет

| Экран | Что можно тестировать |
|---|---|
| Регистрация | клиентская и серверная валидация, чекбокс согласия, дубль email/логина (409) |
| Вход | вход, неверный пароль, сообщение после успешной регистрации |
| Профиль | доступен только после входа, редактирование профиля, смена пароля, модалка удаления аккаунта, выход |

Правила валидации и тексты ошибок совпадают с вебом (`src/lib/validation.ts`).

## Запуск

1. Поднимите бэкенд (из корня репозитория): `docker compose up -d db backend`. API будет на `http://localhost:8080`.
2. Установите зависимости и запустите приложение:

```bash
cd mobile
npm install
npx expo start          # затем a (Android-эмулятор) или i (iOS-симулятор)
```

### Адрес API

По умолчанию эмулятор Android ходит на `http://10.0.2.2:8080`, симулятор iOS на `http://localhost:8080`. Для реального телефона скопируйте `.env.example` в `.env` и укажите IP компьютера в той же сети:

```
EXPO_PUBLIC_API_URL=http://192.168.1.10:8080
```

После смены `.env` перезапустите `npx expo start`. HTTP без TLS разрешён (`usesCleartextTraffic` на Android, ATS-исключение на iOS), потому что это учебный стенд.

### Сборка для Appium

Для автотестов нужен установочный файл, а не Expo Go:

```bash
npx expo run:android --variant release   # APK: android/app/build/outputs/apk/release/
npx expo run:ios --configuration Release # .app для симулятора (нужен macOS + Xcode)
# или в облаке: npx eas-cli@latest build --profile preview --platform android
```

Идентификаторы приложения: `com.taskflow.mobile` (Android package и iOS bundle id).

### Запуск в облаке через Appetize

Если нет Android Studio или Xcode, приложение можно открыть в браузере через [Appetize](https://appetize.io).

1. Скачайте `taskflow.apk` из pre-release [mobile-latest](../../releases/tag/mobile-latest). Его собирает GitHub Actions (`.github/workflows/mobile-apk.yml`) при каждом изменении в `mobile/`.
2. Откройте бэкенд в интернет туннелем (на компьютере, где запущен `docker compose`):
   - без аккаунта: `brew install cloudflared` и `cloudflared tunnel --url http://localhost:8080`. В выводе будет адрес вида `https://xxxx.trycloudflare.com`, при каждом запуске новый;
   - с постоянным адресом: бесплатный аккаунт ngrok и его статический домен, `ngrok http --url=<ваш-домен>.ngrok-free.app 8080`.
3. Загрузите APK на appetize.io (Upload), запустите, на экране входа нажмите «Изменить» у строки «Сервер» и вставьте адрес туннеля. Адрес можно зашить и в сборку: Actions → Mobile APK → Run workflow → поле `api_url`.

Бесплатный тариф Appetize: 30 минут в месяц, сессия до 3 минут.

### Быстрое превью в браузере

`npx expo start --web` открывает приложение на `http://localhost:8081`. Бэкенду тогда нужен CORS для этого адреса: `CORS_ORIGINS=http://localhost:8081`.

## Локаторы (testID)

`testID` в Android становится `resource-id`, в iOS `accessibilityIdentifier`, в вебе `data-testid`. Названия те же, что в веб-версии, так что Page Object можно переиспользовать.

Appium: Android `driver.findElement(AppiumBy.id("login-email-input"))`, iOS `AppiumBy.accessibilityId("login-email-input")`.

Поля формы: `{prefix}-input`, `{prefix}-label`, `{prefix}-error`, у паролей ещё `{prefix}-toggle` (показать/скрыть).

- Регистрация: `register-page`, `register-page-title`, `register-form`, префиксы `register-email`, `register-username`, `register-full-name`, `register-password`, `register-confirm-password`; `register-agree-checkbox` (`checked` в accessibility state), `register-agree-error`, `register-submit`, `register-error`, `go-to-login`
- Вход: `login-page`, `login-page-title`, `login-form`, префиксы `login-email`, `login-password`; `login-submit`, `login-error`, `register-success`, `go-to-register`
- Профиль: `profile-page`, `profile-page-title`, `profile-info`, `profile-email`, `profile-username`, `profile-full-name`, `profile-created-at`
  - редактирование: `profile-form`, префиксы `profile-username-field`, `profile-full-name-field`; `profile-save`, `profile-success`, `profile-error`
  - пароль: `password-form`, префиксы `password-current`, `password-new`; `password-submit`, `password-success`
  - удаление: `delete-account-button`, `delete-modal`, `delete-modal-title`, `delete-modal-close`, `delete-modal-backdrop`, префикс `delete-password`; `delete-cancel`, `delete-confirm`
- Шапка: `header-logo`, `header-username`, `logout-button`
- Адрес сервера (на входе и регистрации): `server-url`, `server-edit`, префикс `server-url-field`; `server-save`, `server-reset`
- Прочее: `app-loading` (пока проверяется сохранённый токен)

Отличия от веба: нет `header`, `nav-login`, `nav-register` и `not-found`; переходы между входом и регистрацией только через `go-to-register` / `go-to-login`.

## Проверки

```bash
npm run typecheck
npx expo export --platform android   # проверка, что JS-бандл собирается
```
