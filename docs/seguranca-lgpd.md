# Segurança e LGPD (rascunho para você revisar)

> Não substitui orientação jurídica. Prazos e decisões marcados com **DECIDIR** são seus.

## Dados pessoais que o sistema guarda (tabela `pedidos`)

| Dado | Para quê | Quem vê |
|---|---|---|
| Nome | chamar o cliente, identificar o pedido | cozinha, entregador, gerente (banco) |
| Telefone (55 + DDD + número) | contato e confirmação por WhatsApp | só o banco; **não** aparece no painel da cozinha nem nas entregas |
| Endereço (só na entrega) | entregar o pedido | entregador (tela de entregas) |
| Forma de pagamento, valor do troco e se o Pix foi confirmado (sem dados de cartão nem chave Pix) | o entregador saber o que receber | entregador (tela de entregas), cozinha |
| Itens, total, taxa, status, data/hora | preparar e cobrar o pedido | cozinha, gerente |

Não coletamos CPF, e-mail, pagamento nem localização. Retirada não pede endereço (minimização).

## Retenção
Hoje **não há exclusão automática**: os pedidos ficam no banco para sempre.
**DECIDIR:** por quanto tempo guardar e como apagar (ver ADR-007).

## Medidas de segurança que existem
- Consultas SQL parametrizadas (sem concatenar texto do usuário).
- Segredos (senhas, banco) só no `.env`, fora do Git.
- Servidor recalcula o total; ignora valores do navegador.
- Cada tela recebe só o necessário (cozinha sem telefone/endereço; entregas sem telefone).
- Logs de erro não imprimem telefone nem endereço.

## Limites e pendências (seja honesto na defesa)
- Senha única por papel, enviada em cada requisição: sem login por usuário, sem bloqueio de tentativas.
- Sem HTTPS localmente; em produção (V7) é obrigatório.
- Sem rotina para atender pedido de exclusão de dados de um cliente.
- O telefone fica visível a quem tem acesso direto ao banco.
