# TestExs

Простой сайт с каталогом товаров и защищённой админ-панелью.

- **Frontend:** React + TypeScript (Vite, react-router)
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

Права проверяются дважды: на клиенте (`ProtectedRoute`) и на сервере (middleware `requireAuth` + `requireAdmin`).
Без токена сервер отвечает `401`, с токеном обычного пользователя — `403`.

## Запуск

### 1. База данных

Создайте базу в PostgreSQL:

```sql
CREATE DATABASE testexs;
```

### 2. Сервер

```bash
cd server
cp .env.example .env      # укажите свой DATABASE_URL и JWT_SECRET
npm install
npm run db:init           # создаст таблицы и тестовых пользователей
npm run dev               # http://localhost:5000
```

Тестовые пользователи:

| Логин   | Пароль     | Роль  |
|---------|------------|-------|
| `admin` | `admin123` | admin |
| `user`  | `user123`  | user  |

### 3. Клиент

```bash
cd client
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```

## Структура

```
server/
  db/schema.sql             таблицы users и products
  src/index.js              Express, cors, подключение маршрутов
  src/initDb.js             создание таблиц и тестовых данных
  src/middleware/auth.js    проверка JWT и роли admin
  src/routes/auth.js        /api/auth/login, /api/auth/register
  src/routes/products.js    GET / POST / DELETE /api/products
client/
  src/AuthContext.tsx       хранение токена и пользователя
  src/components/           Header, AuthModal, ProductCard, ProtectedRoute
  src/pages/Home.tsx        каталог карточек
  src/pages/Admin.tsx       админ-панель с тремя запросами
```
