CREATE TABLE products (id INT PRIMARY KEY, name VARCHAR(100), price INT);
CREATE TABLE orders (id INT PRIMARY KEY, owner VARCHAR(50), product VARCHAR(100), total INT);
CREATE TABLE app_users (username VARCHAR(50) PRIMARY KEY, password VARCHAR(200), email VARCHAR(100), role VARCHAR(20));
INSERT INTO products VALUES (1, 'kubek', 39), (2, 'koszulka', 79), (3, 'plecak', 199);
INSERT INTO orders VALUES (101, 'alice', 'kubek', 39), (202, 'bob', 'plecak', 199);
-- konta aplikacyjne (rejestracja, logowanie JSON) zakłada App przy starcie
