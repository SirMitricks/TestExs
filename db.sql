-- Скрипт для DBeaver: выполнить в базе testexs

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  login         VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  role          VARCHAR(10)  NOT NULL DEFAULT 'user'
);

CREATE TABLE products (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(100)   NOT NULL,
  price      NUMERIC(10, 2) NOT NULL,
  created_at TIMESTAMP      NOT NULL DEFAULT NOW()
);

-- Пароли: admin -> admin123, user -> user123 (хранятся в виде bcrypt-хеша)
INSERT INTO users (login, password_hash, role) VALUES
  ('admin', '$2a$10$FcAdAC8wVd89944/V8X9/excD8a6CdWul1fY7XmHfNvmE8EjFqIdK', 'admin'),
  ('user',  '$2a$10$OhV9a0tDn4L1vVaaSbETw.AeEQbdOUEGK1v8BYviDSosV5QO3Iske', 'user');

INSERT INTO products (name, price) VALUES
  ('Клавиатура', 2500),
  ('Мышь', 900);
