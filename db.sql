-- Скрипт для DBeaver: выполнить в базе testexs

CREATE TABLE users (
  id       SERIAL PRIMARY KEY,
  login    VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(50) NOT NULL,
  role     VARCHAR(10) NOT NULL DEFAULT 'user'
);

CREATE TABLE products (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(100)   NOT NULL,
  price      NUMERIC(10, 2) NOT NULL,
  created_at TIMESTAMP      NOT NULL DEFAULT NOW()
);

INSERT INTO users (login, password, role) VALUES
  ('admin', 'admin123', 'admin'),
  ('user',  'user123',  'user');

INSERT INTO products (name, price) VALUES
  ('Клавиатура', 2500),
  ('Мышь', 900);
