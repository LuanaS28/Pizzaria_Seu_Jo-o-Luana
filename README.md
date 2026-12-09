# Pizzaria Seu João

Sistema web de pedidos para uma pizzaria de bairro. O cliente consulta o cardápio, escolhe pizzas, bebidas ou combos, monta o carrinho e envia o pedido. A equipe acompanha a produção e as entregas, enquanto a administração gerencia o cardápio e consulta o balanço financeiro.

Projeto acadêmico de estudo — IFCE, Arquitetura de Sistemas.

## Funcionalidades

### Cliente
- Consulta de pizzas, bebidas e combos, com tamanhos e preços.
- Identificação de itens disponíveis ou esgotados.
- Carrinho com quantidade e observações por item.
- Pedido para entrega ou retirada.
- Cálculo de subtotal, taxa de entrega e total.
- Seleção informativa de pagamento: Pix, dinheiro (com ou sem troco) ou cartão na entrega.
- Geração de link de confirmação do pedido pelo WhatsApp.

### Cozinha e entregas
- Painel de pedidos do dia, separado entre pedidos em andamento e finalizados.
- Atualização do andamento do pedido.
- Tela de entregas com endereço e valor a receber.
- Confirmação manual de recebimento do Pix.
- Atualização automática das telas enquanto estiverem abertas.

### Administração
- Acesso protegido por senha.
- Cadastro de novos sabores, bebidas e combos.
- Edição de nome, descrição, disponibilidade e preços.
- Balanço de faturamento do dia, semana, mês e ano.

## Tecnologias

- **Frontend:** HTML, CSS e JavaScript puro.
- **Backend:** Node.js e Express.
- **Banco de dados:** MySQL 8.
- **Driver MySQL:** `mysql2`.
- **Configuração:** variáveis de ambiente com `dotenv`.
- **Testes:** `node --test`.

> O projeto utiliza MySQL instalado localmente. **Não utiliza Docker.**

## Requisitos

- Node.js (versão LTS recomendada) e npm.
- MySQL Server 8 instalado e em execução.
- Acesso ao terminal (PowerShell, CMD ou terminal do VS Code).

## Como executar

### 1. Baixe o projeto e entre na pasta

```bash
cd pizzaria_Seu_Joao-Luana
```

### 2. Crie o banco no MySQL

Com o serviço do MySQL iniciado, abra o terminal na pasta do projeto e execute:

```bash
mysql -u root -p < schema.sql
```

Digite a senha do usuário `root` quando solicitada. O script cria o banco `pizzaria_seu_joao`, suas tabelas e os dados iniciais.

Se o comando `mysql` não for reconhecido no Windows, abra o MySQL Workbench, conecte-se ao servidor local, abra `schema.sql` e execute o script.

**Combos e banners:** em uma instalação nova, depois do `schema.sql`, execute também, uma única vez e nesta ordem:

```bash
mysql -u root -p pizzaria_seu_joao < migracao_combos.sql
mysql -u root -p pizzaria_seu_joao < migracao_banners.sql
```

No MySQL Workbench, também é possível abrir e executar cada arquivo de migração separadamente, mantendo a ordem.

`schema.sql` já cria as colunas de pagamento (`forma_pagamento`, `troco_para_centavos` e `pago`). Portanto, não execute `migracao_pagamento.sql` em um banco recém-criado por esse schema. Esse arquivo é apenas para bancos antigos que ainda não possuem essas colunas.

Se o banco já existe e já recebeu as migrações de combos/banners, não as execute novamente sem conferir o conteúdo atual do banco: `migracao_combos.sql` não foi feito para ser repetido.

### 3. Configure as variáveis de ambiente

Copie `.env.example` para um arquivo chamado `.env` na raiz do projeto. Preencha com os dados do seu MySQL:

```env
PORT=3000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=sua_senha_do_mysql
DB_NAME=pizzaria_seu_joao

SENHA_COZINHA=cozinha123
SENHA_ADMIN=admin123

WHATSAPP_LOJA=85900000000
```

- `DB_USER` e `DB_PASSWORD`: usuário e senha do MySQL.
- `DB_NAME`: mantenha `pizzaria_seu_joao`, que é o banco criado pelo `schema.sql`.
- `SENHA_COZINHA`: senha de acesso às telas da equipe.
- `SENHA_ADMIN`: senha de acesso à administração.
- `WHATSAPP_LOJA`: número da loja com DDD, somente números, sem `+55` (substitua pelo número correto).

O arquivo `.env` contém credenciais e não deve ser enviado ao Git. O `.gitignore` já ignora `.env`.

### 4. Instale as dependências

Na raiz do projeto:

```bash
npm install
```

### 5. Inicie o servidor

```bash
npm start
```

Quando o servidor iniciar, o terminal exibirá o endereço local.

Abra no navegador:

- **Site do cliente:** http://localhost:3000/
- **Cozinha:** http://localhost:3000/#cozinha
- **Entregas:** http://localhost:3000/#entregas
- **Administração:** http://localhost:3000/admin.html

Mantenha o terminal com o servidor aberto enquanto utiliza o sistema. Para encerrar, pressione `Ctrl + C`.

## Acessos de demonstração

As senhas abaixo são os valores informados para o ambiente local de demonstração:

| Área | Senha |
|---|---|
| Cozinha / funcionário | `cozinha123` |
| Administração / gerente | `admin123` |

Esses valores precisam estar configurados em `SENHA_COZINHA` e `SENHA_ADMIN` no `.env`. **Troque as senhas antes de publicar o sistema ou utilizá-lo em produção.** Não use credenciais de demonstração em um ambiente público.

## Testes

Execute os testes automatizados:

```bash
npm test
```

Os testes utilizam o test runner nativo do Node.js (`node --test`) e cobrem regras de cálculo, validação, criação de pedidos, transições de status e montagem de mensagens do WhatsApp. Eles não exigem uma conexão ativa com o MySQL.

## Estrutura do projeto

```text
.
├── public/
│   ├── index.html       # Site do cliente, cozinha e entregas
│   ├── admin.html       # Painel administrativo
│   ├── script.js        # Interações do site e telas da equipe
│   ├── admin.js         # Interações da administração
│   ├── style.css        # Estilos
│   └── img/             # Imagens e identidade visual
├── src/
│   ├── server.js        # Inicialização do Express
│   ├── db.js            # Pool de conexão com MySQL
│   ├── auth.js          # Verificação das senhas de acesso
│   ├── whatsapp.js      # Montagem da mensagem e link do WhatsApp
│   ├── rotas/
│   │   ├── publico.js   # Cardápio e criação de pedidos
│   │   ├── cozinha.js   # Pedidos, entregas e atualização de status
│   │   ├── admin.js     # Gerenciamento do cardápio
│   │   └── balanco.js   # Resumo financeiro
│   └── services/        # Regras de negócio e validações
├── tests/               # Testes automatizados
├── docs/                # Documentação complementar
├── schema.sql           # Criação do banco e dados iniciais
├── migracao_combos.sql  # Migração dos combos
├── migracao_banners.sql # Atualização dos combos usados nos banners
├── migracao_pagamento.sql # Migração para bancos antigos
├── .env.example         # Modelo das variáveis de ambiente
└── package.json
```

## Rotas principais da API

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/sabores` | Lista sabores, preços e taxa de entrega. |
| `POST` | `/api/pedidos` | Valida e registra um pedido. |
| `GET` | `/api/cozinha/pedidos` | Lista os pedidos do dia para a cozinha. |
| `GET` | `/api/cozinha/entregas` | Lista entregas prontas ou concluídas. |
| `PATCH` | `/api/cozinha/pedidos/:id/avancar` | Avança o pedido para o próximo status. |
| `PATCH` | `/api/cozinha/pedidos/:id/status` | Solicita uma mudança específica de status, respeitando as transições permitidas. |
| `PATCH` | `/api/cozinha/pedidos/:id/pago` | Confirma o recebimento de um Pix. |
| `POST` | `/api/admin/sabores` | Cadastra um sabor, bebida ou combo. |
| `PUT` | `/api/admin/sabores/:id` | Edita os dados e preços de um item. |
| `GET` | `/api/admin/balanco` | Consulta o balanço financeiro. |

As rotas da cozinha e da administração exigem a senha correspondente no cabeçalho `x-senha`.

## Regras importantes do sistema

- O servidor valida os dados e recalcula os valores do pedido; não confia no total enviado pelo navegador.
- Os valores monetários são armazenados em centavos (inteiros).
- O preço e o nome do item são registrados no pedido para preservar o histórico mesmo que o cardápio mude depois.
- A taxa de entrega é aplicada somente a pedidos de entrega.
- A forma de pagamento é registrada para orientação da equipe. O sistema **não processa cobranças** nem armazena dados de cartão.
- O painel da cozinha não recebe telefone nem endereço do cliente; a tela de entregas recebe o endereço necessário e não exibe o telefone.
- As consultas ao MySQL utilizam parâmetros.

## Segurança e privacidade

- Mantenha senhas e configurações privadas no `.env`.
- Nunca versione o `.env` nem publique credenciais reais.
- As senhas de cozinha e administração são mecanismos simples de acesso por papel, não um sistema completo de contas individuais.
- Para uso em produção, revise a autenticação, adote HTTPS, altere as senhas de demonstração e avalie as pendências descritas em `docs/seguranca-lgpd.md`.

## Observações

O projeto ainda precisa ser validado no ambiente de execução antes de qualquer publicação. Confira as configurações do MySQL, o número de WhatsApp e as credenciais antes de demonstrar ou disponibilizar o sistema.
