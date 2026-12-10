CREATE TABLE products (id INT PRIMARY KEY, name VARCHAR(100), price INT);
CREATE TABLE users (id INT AUTO_INCREMENT PRIMARY KEY, hash VARCHAR(64));
CREATE TABLE orders (id INT PRIMARY KEY, tenant INT, product VARCHAR(100));
INSERT INTO products VALUES (1, 'kubek', 39), (2, 'koszulka', 79), (3, 'plecak', 199);
INSERT INTO orders VALUES (1, 1, 'kubek'), (2, 2, 'plecak');
