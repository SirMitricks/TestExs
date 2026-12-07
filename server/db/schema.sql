-- Схема базы данных TestExs

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  login         VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  role          VARCHAR(10)  NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin'))
);

CREATE TABLE IF NOT EXISTS products (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(100)   NOT NULL,
  price      NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  created_at TIMESTAMP      NOT NULL DEFAULT NOW()
);
