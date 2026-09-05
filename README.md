# hush

Минималистичный интерфейс для приватных текстовых сообщений и аудиозвонков. В этом репозитории реализован клиентский прототип UX: регистрация, поиск по коду, чат с автоудалением сообщений и экран защищённого звонка.

## Запуск

```bash
npm install
npm run dev
```

Откройте адрес, показанный Vite (обычно `http://localhost:5173`).

## Архитектура для production

Клиент (React/TypeScript) генерирует identity key и prekeys в Web Crypto API. Сервер хранит только хэш пароля, публичные prekeys, шестизначный discovery-код и список контактов. Он не получает приватные ключи, plaintext-сообщения или историю звонков.

* **Сообщения:** WebSocket передаёт Signal-style encrypted envelopes. Клиент держит расшифрованные сообщения исключительно в памяти и удаляет их через 60 секунд после подтверждения прочтения.
* **Звонки:** WebSocket используется только для signalling. Медиа идёт peer-to-peer по WebRTC с DTLS-SRTP; TURN необходим для сложных NAT. Для слабой сети используйте Opus, `degradationPreference: "maintain-framerate"`, адаптивный bitrate и ICE-restart при реконнекте.
* **API:** JWT в httpOnly secure cookie; rate limiting на регистрации, поиске кода и сигналинге. База данных содержит только `users`, `contacts`, `public_prekeys` и `sessions`.

Перед production необходимо подключить проверенную реализацию Signal Protocol, TURN-сервер, WebSocket signalling и независимый security audit. Этот UI не следует считать криптографической реализацией E2EE.
