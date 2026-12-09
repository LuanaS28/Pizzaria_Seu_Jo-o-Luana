-- Para quem JÁ tem o banco criado: mysql -u root -p < migracao_pagamento.sql
USE pizzaria_seu_joao;
ALTER TABLE pedidos
  ADD COLUMN forma_pagamento ENUM('pix','dinheiro','cartao') NULL AFTER endereco,
  ADD COLUMN troco_para_centavos INT NULL AFTER forma_pagamento,
  ADD COLUMN pago TINYINT(1) NOT NULL DEFAULT 0 AFTER troco_para_centavos;
