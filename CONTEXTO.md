# Contexto do projeto

Projeto: sistema de pedidos da Pizzaria do Seu João.
Fluxo: cliente escolhe sabor e tamanho, informa entrega (rua, número, bairro, complemento) ou retirada,
o servidor valida e recalcula o total (+ taxa só na entrega), grava pedido e itens em uma transação,
e gera o link do WhatsApp. A cozinha avança o status; o entregador finaliza entregas; o gerente edita o cardápio.

Versão atual: caminho da V0 à V6 funcionando, com parte da V8 (combos, taxa de entrega, banners).
Pendente: V7 (publicação), Git/tags/Pull Requests, diários, relatório reflexivo.
Stack atual: HTML/CSS/JS puro no front | Node + Express | MySQL 8 em Docker (só o banco) | testes com `node --test`.

Regras: sabor indisponível não entra no pedido (409); sabor inexistente = 404; total recalculado no servidor;
preço congelado no item; valores em centavos; telefone só com dígitos e prefixo 55;
status só anda para frente (409 se pular ou voltar; 400 se não existir).

Convenções: código e interface em português (pt-BR), JavaScript puro (sem frameworks), commits feat/fix/docs.
Camadas: rotas (HTTP) -> services (regras) -> banco. Regras puras ficam em `src/services` e têm teste.

Segurança e privacidade: coletar só o necessário; sem segredos no código (.env); consultas parametrizadas;
painel da cozinha sem telefone nem endereço; dados fictícios em desenvolvimento.
