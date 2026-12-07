# TestExs

Простой сайт с каталогом товаров и защищённой админ-панелью.

- **Frontend:** React + TypeScript (Vite, react-router), Tailwind CSS v4
- **Backend:** Express, cors, pg, JWT (jsonwebtoken), bcryptjs
- **База данных:** PostgreSQL

## Возможности

- Каталог товаров в виде карточек — доступен всем без входа.
- Модальное окно входа / регистрации. Новые пользователи получают роль `user`.
- Страница `/admin` — защищённый маршрут, открывается только пользователю с ролью `admin`.
- На странице админа три запроса:

| Метод    | Маршрут               | Доступ          |
|----------|-----------------------|-----------------|
| `GET`    | `/api/products`       | все, без токена |
| `POST`   | `/api/products`       | только admin    |
| `DELETE` | `/api/products/:id`   | только admin    |

Права проверяются дважды: на клиенте (`ProtectedRoute`) и на сервере (middleware `auth` + `adminOnly`).
Без токена сервер отвечает `401`, с токеном обычного пользователя — `403`.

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

Настройки подключения к БД, порт и JWT-секрет лежат в начале `server/index.js`.

```bash
cd server
npm install
npm run dev               # http://localhost:5000
```

### 3. Клиент

```bash
cd client
npm install
npm run dev               # http://localhost:5173
```

## Структура

```
db.sql                      таблицы users, products и тестовые данные
server/index.js             весь бэкенд: Express, cors, pg, JWT, маршруты
client/
  src/AuthContext.tsx       хранение токена и пользователя
  src/components/           Header, AuthModal, ProductCard, ProtectedRoute
  src/pages/Home.tsx        каталог карточек
  src/pages/Admin.tsx       админ-панель с тремя запросами
```
