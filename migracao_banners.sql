-- Para quem JÁ rodou o migracao_combos.sql: mysql -u root -p < migracao_banners.sql
USE pizzaria_seu_joao;

-- Combo Família passa a ser a oferta nova (R$ 94,90)
UPDATE sabores SET descricao = '2 pizzas grandes + 1 refrigerante de 2 L + 1 pizza doce broto de brinde.' WHERE nome = 'Combo Família';
UPDATE precos SET preco_centavos = 9490
 WHERE tamanho = 'Unidade' AND sabor_id = (SELECT id FROM sabores WHERE nome = 'Combo Família');

-- Combo Casal (R$ 69,90), só se ainda não existir
INSERT INTO sabores (nome, descricao, tipo, disponivel)
SELECT 'Combo Casal', '1 pizza grande + 1 porção de pão de alho + 2 refrigerantes lata.', 'combo', 1 FROM DUAL
 WHERE NOT EXISTS (SELECT 1 FROM sabores WHERE nome = 'Combo Casal');
INSERT INTO precos (sabor_id, tamanho, preco_centavos)
SELECT id, 'Unidade', 6990 FROM sabores
 WHERE nome = 'Combo Casal' AND NOT EXISTS (SELECT 1 FROM precos WHERE precos.sabor_id = sabores.id);
