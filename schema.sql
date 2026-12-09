-- Execute: mysql -u root -p < schema.sql
CREATE DATABASE IF NOT EXISTS pizzaria_seu_joao CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE pizzaria_seu_joao;

-- Sabores (pizzas e bebidas)
CREATE TABLE sabores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(60) NOT NULL,
  descricao VARCHAR(200) NOT NULL,
  tipo ENUM('pizza','bebida','combo') NOT NULL,
  disponivel TINYINT(1) NOT NULL DEFAULT 1
);

-- Um preço por tamanho (bebida usa o tamanho 'Unidade'). Valores em CENTAVOS.
CREATE TABLE precos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sabor_id INT NOT NULL,
  tamanho VARCHAR(20) NOT NULL,
  preco_centavos INT NOT NULL,
  UNIQUE (sabor_id, tamanho),
  FOREIGN KEY (sabor_id) REFERENCES sabores(id)
);

-- Configurações simples (chave/valor). Ex.: taxa de entrega em centavos.
CREATE TABLE configuracoes (
  chave VARCHAR(40) PRIMARY KEY,
  valor INT NOT NULL
);

CREATE TABLE pedidos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(80) NOT NULL,
  telefone VARCHAR(15) NOT NULL,              -- só dígitos, com 55
  tipo ENUM('entrega','retirada') NOT NULL,
  endereco VARCHAR(200) NULL,                 -- só na entrega
  forma_pagamento ENUM('pix','dinheiro','cartao') NULL,  -- só na entrega (informativo)
  troco_para_centavos INT NULL,               -- dinheiro: valor que o cliente vai entregar
  pago TINYINT(1) NOT NULL DEFAULT 0,         -- Pix: a pizzaria confirmou o recebimento
  subtotal_centavos INT NOT NULL,
  taxa_entrega_centavos INT NOT NULL,
  total_centavos INT NOT NULL,
  status ENUM('novo','em_preparo','pronto','entregue','retirado') NOT NULL DEFAULT 'novo',
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Guarda nome, tamanho e PREÇO do momento: mudar o cardápio não altera pedidos antigos.
CREATE TABLE itens_pedido (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pedido_id INT NOT NULL,
  sabor_id INT NOT NULL,
  nome_sabor VARCHAR(60) NOT NULL,
  tamanho VARCHAR(20) NOT NULL,
  quantidade INT NOT NULL,
  preco_unitario_centavos INT NOT NULL,
  observacao VARCHAR(100) NULL,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
  FOREIGN KEY (sabor_id) REFERENCES sabores(id)
);

-- Dados iniciais
INSERT INTO configuracoes (chave, valor) VALUES ('taxa_entrega_centavos', 600);

INSERT INTO sabores (id, nome, descricao, tipo, disponivel) VALUES
(1,'Margherita','Molho de tomate, muçarela, tomate fresco e manjericão.','pizza',1),
(2,'Calabresa','Calabresa fatiada, cebola e azeitonas pretas.','pizza',1),
(3,'Portuguesa','Presunto, ovo, cebola, pimentão e azeitonas.','pizza',1),
(4,'Quatro Queijos','Muçarela, provolone, parmesão e gorgonzola.','pizza',1),
(5,'Frango com Catupiry','Frango desfiado temperado e catupiry cremoso.','pizza',1),
(6,'Napolitana','Muçarela, tomate em rodelas, parmesão e orégano.','pizza',0),
(7,'Coca-Cola 2 L','Gelada, para a família toda.','bebida',1),
(8,'Guaraná 2 L','Gelado, sabor de infância.','bebida',1),
(9,'Suco de laranja 1 L','Feito na hora, sem açúcar.','bebida',1),
(10,'Água sem gás 500 ml','Garrafa individual.','bebida',0);

INSERT INTO precos (sabor_id, tamanho, preco_centavos) VALUES
(1,'Média',3800),(1,'Grande',5200),(1,'Família',6800),
(2,'Média',4000),(2,'Grande',5400),(2,'Família',7000),
(3,'Média',4200),(3,'Grande',5700),(3,'Família',7400),
(4,'Média',4500),(4,'Grande',6000),(4,'Família',7800),
(5,'Média',4200),(5,'Grande',5700),(5,'Família',7400),
(6,'Média',4000),(6,'Grande',5400),(6,'Família',7000),
(7,'Unidade',1400),(8,'Unidade',1200),(9,'Unidade',1100),(10,'Unidade',400);

-- Combos das promoções do carrossel (preço promocional em centavos)
INSERT INTO sabores (id, nome, descricao, tipo, disponivel) VALUES
(11,'Combo Família','2 pizzas grandes + 1 refrigerante de 2 L + 1 pizza doce broto de brinde.','combo',1),
(12,'Terça em dobro','2 pizzas médias de sabores diferentes. Válido de terça a quinta.','combo',1),
(13,'Combo Festa','2 pizzas grandes + 2 refrigerantes de 2 L.','combo',1),
(14,'Combo do Seu João','1 pizza grande (calabresa ou muçarela) + 1 refrigerante de 2 L.','combo',1),
(15,'Combo Casal','1 pizza grande + 1 porção de pão de alho + 2 refrigerantes lata.','combo',1);

INSERT INTO precos (sabor_id, tamanho, preco_centavos) VALUES
(11,'Unidade',9490),(12,'Unidade',6990),(13,'Unidade',12990),(14,'Unidade',4990),(15,'Unidade',6990);
