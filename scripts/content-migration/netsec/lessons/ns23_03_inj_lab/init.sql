-- Baza labu 23/03: dane fikcyjne. Dwie role aplikacji: app_full (jak „aplikacja łączy się jako właściciel”)
-- i app_least (tylko potrzebne uprawnienia).
CREATE TABLE customers (id int PRIMARY KEY, email text UNIQUE, name text, role text);
CREATE TABLE orders (id int PRIMARY KEY, customer_id int REFERENCES customers, total numeric(10,2), status text);
CREATE TABLE users (id int PRIMARY KEY, login text, password_hash text);
INSERT INTO customers VALUES (1,'jan.kowalski@example.test','Jan Kowalski','USER'),(2,'anna.kowalczyk@example.test','Anna Kowalczyk','USER'),
  (3,'piotr.nowak@example.test','Piotr Nowak','USER'),(4,'ewa.wisniewska@example.test','Ewa Wiśniewska','USER'),(5,'admin@example.test','Administrator','ADMIN');
INSERT INTO orders VALUES (101,1,120.00,'PAID'),(102,2,59.90,'NEW'),(103,3,349.00,'PAID'),(104,1,15.50,'NEW'),(105,4,999.99,'PAID');
INSERT INTO users VALUES (1,'admin','$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5BWX4Z1Fv3Fq0hGJ6c5h0r1mQ8b1e'),(2,'jan','$2a$10$Zr6b1n0YQ2Wl8vV1yC3eUu5kQ9mH2xF7tLp4sR8dN6gB0aJ1cE2iK');
CREATE ROLE app_full LOGIN PASSWORD 'lab-full' SUPERUSER;
CREATE ROLE app_least LOGIN PASSWORD 'lab-least';
GRANT SELECT ON customers, orders TO app_least;
GRANT UPDATE (status) ON orders TO app_least;
