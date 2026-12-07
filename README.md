# TestExs

Простой сайт с каталогом товаров и защищённой админ-панелью.

- **Frontend:** React + TypeScript (Vite, react-router), Tailwind CSS v4
- **Backend:** Express, cors, pg
- **База данных:** PostgreSQL

## Возможности

- Каталог товаров в виде карточек — доступен всем без входа.
- Модальное окно входа / регистрации. Новые пользователи получают роль `user`.
- Страница `/admin` — защищённый маршрут, открывается только пользователю с ролью `admin`.
- На странице админа три запроса:

| Метод    | Маршрут               | Доступ          |
|----------|-----------------------|-----------------|
| `GET`    | `/api/products`       | все, без входа  |
| `POST`   | `/api/products`       | только admin    |
| `DELETE` | `/api/products/:id`   | только admin    |

Вход — простая проверка логина и пароля по таблице `users` (пароли хранятся открытым текстом).
Для POST и DELETE клиент отправляет логин и пароль в заголовках `x-login` и `x-password`,
и сервер каждый раз проверяет их заново (middleware `adminOnly`). На клиенте страница дополнительно закрыта `ProtectedRoute`.
Без входа сервер отвечает `401`, обычному пользователю — `403`.

## Запуск

### 1. База данных

1. Создай базу `testexs` в PostgreSQL.
2. Открой `db.sql` в DBeaver и выполни скрипт целиком (Alt+X).

Тестовые пользователи:

| Логин   | Пароль     | Роль  |
|---------|------------|-------|
| `admin` | `admin123` | admin |
| `user`  | `user123`  | user  |

### 2. Сервер

Настройки подключения к БД и порт лежат в начале `server/index.js`.

```bash
cd server
npm install
npm run dev               # http://localhost:5000
```

### 3. Клиент

Адрес сервера задан константой `API` в `client/src/App.tsx`.

```bash
cd client
npm install
npm run dev               # http://localhost:5173
```

## Структура

```
db.sql                 таблицы users, products и тестовые данные
server/index.js        весь бэкенд: Express, cors, pg, маршруты
client/src/
  main.tsx             точка входа
  App.tsx              шапка, маршруты, ProtectedRoute, каталог, карточка товара
  AuthModal.tsx        окно входа и регистрации
  Admin.tsx            админ-панель: GET / POST / DELETE
  index.css            подключение Tailwind
```
