-- Para quem JÁ criou o banco: mysql -u root -p < migracao_combos.sql
USE pizzaria_seu_joao;
ALTER TABLE sabores MODIFY tipo ENUM('pizza','bebida','combo') NOT NULL;

INSERT INTO sabores (id, nome, descricao, tipo, disponivel) VALUES
(11,'Combo Família','2 pizzas grandes + 1 refrigerante de 2 L + 1 pizza doce broto de brinde.','combo',1),
(12,'Terça em dobro','2 pizzas médias de sabores diferentes. Válido de terça a quinta.','combo',1),
(13,'Combo Festa','2 pizzas grandes + 2 refrigerantes de 2 L.','combo',1),
(14,'Combo do Seu João','1 pizza grande (calabresa ou muçarela) + 1 refrigerante de 2 L.','combo',1),
(15,'Combo Casal','1 pizza grande + 1 porção de pão de alho + 2 refrigerantes lata.','combo',1);

INSERT INTO precos (sabor_id, tamanho, preco_centavos) VALUES
(11,'Unidade',9490),(12,'Unidade',6990),(13,'Unidade',12990),(14,'Unidade',4990),(15,'Unidade',6990);
