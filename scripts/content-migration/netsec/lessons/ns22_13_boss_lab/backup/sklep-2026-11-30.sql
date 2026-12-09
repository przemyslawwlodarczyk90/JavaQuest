-- zrzut testowy bazy sklepu (dane fikcyjne)
CREATE TABLE klienci (id int, email text, haslo_hash text);
INSERT INTO klienci VALUES (1, 'jan@example.test', '$2a$10$fikcyjnyhash');
