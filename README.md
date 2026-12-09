# Pizzaria do Seu João

Sistema de pedidos de uma pizzaria de bairro: o cliente escolhe sabor e tamanho, finaliza (entrega ou retirada)
e confirma por WhatsApp; a cozinha acompanha e avança o status; o entregador vê o que precisa entregar;
o gerente muda sabores, descrições e preços. Projeto de estudo (IFCE, Arquitetura de Sistemas).

**Link publicado:** _ainda não publicado (V7 pendente)_

## Como rodar na sua máquina

Pré-requisitos: Node.js (LTS) e Docker.

```bash
cp .env.example .env          # edite as senhas
docker compose up -d          # sobe só o MySQL (cria as tabelas na 1ª vez)
npm install
npm start                     # http://localhost:3000
```

- Site do cliente: `http://localhost:3000`
- Cozinha e entregas: menu "Cozinha"/"Entregas" (senha `SENHA_COZINHA`)
- Gerente: `http://localhost:3000/admin.html` (senha `SENHA_ADMIN`)
- Sem Docker? Instale o MySQL e rode `mysql -u root -p < schema.sql`.
- `docker compose down` mantém os dados. **`docker compose down -v` apaga o banco.**

## Testes

```bash
npm test
```

Cobrem o cálculo do total, as transições de status, a validação do pedido e dos sabores, a mensagem do WhatsApp
e a transação (inclui a falha no 2º INSERT: o pedido não fica gravado). Os testes não precisam de banco.

## Estrutura

```
src/
  server.js        liga o Express
  db.js            conexão MySQL (lê o .env)
  auth.js          senha simples por header
  whatsapp.js      mensagem e link wa.me
  rotas/           publico.js, cozinha.js, admin.js  (só HTTP: lê o pedido, chama o serviço, responde)
  services/        regras sem HTTP: calcularTotal, validarPedido, criarPedido, transacao, status, validarSabor
tests/             testes automatizados (node --test)
public/            site (index.html, admin.html, script.js, style.css, img/)
schema.sql         tabelas e dados de exemplo
docs/              LGPD, decisões (ADRs), prompts, modelo de diário
```

## API

| Método e rota | Para quê | Códigos |
|---|---|---|
| `GET /api/sabores` | cardápio e taxa | 200 |
| `POST /api/pedidos` | cria pedido (total recalculado no servidor) | 201, 400 dados inválidos, 404 sabor não existe, 409 esgotado |
| `GET /api/cozinha/pedidos` | painel (sem telefone e sem endereço) | 200, 401 |
| `GET /api/cozinha/entregas` | entregas prontas/entregues | 200, 401 |
| `PATCH /api/cozinha/pedidos/:id/avancar` | próximo status | 200, 404, 409 |
| `PATCH /api/cozinha/pedidos/:id/status` | status específico | 200, 400 inexistente, 404, 409 pular/voltar |
| `PATCH /api/cozinha/pedidos/:id/pago` | a pizzaria confirma o Pix recebido | 200, 400 não é Pix, 404, 409 já confirmado |
| `POST /api/admin/sabores` | novo sabor | 201, 400, 401, 409 nome repetido |
| `PUT /api/admin/sabores/:id` | edita nome, descrição, disponibilidade, preços | 200, 400, 401, 404, 409 |
| `PATCH /api/admin/sabores/:id`, `/precos/:id`, `/taxa` | ajustes rápidos | 200, 400, 401, 404 |

## Regras importantes

Pagamento só informativo (Pix, dinheiro com ou sem troco, cartão na entrega): o sistema não cobra nada · Valores em centavos (inteiros) · preço copiado para `itens_pedido` · total recalculado no servidor ·
telefone só com dígitos e prefixo 55 · endereço só na entrega · consultas parametrizadas · segredos só no `.env`.

## Variáveis de ambiente

`PORT`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `SENHA_COZINHA`, `SENHA_ADMIN`, `WHATSAPP_LOJA`
(modelo em `.env.example`, sem valores reais).
