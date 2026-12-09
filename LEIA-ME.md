# LEIA-ME — Pizzaria Seu João

Este documento explica como preparar o ambiente local, configurar o MySQL e utilizar as áreas do sistema.

## 1. O que você precisa instalar

1. **Node.js LTS**, que já inclui o npm.
2. **MySQL Server 8**.
3. Opcional: **MySQL Workbench**, para administrar o banco por uma interface gráfica.

O projeto não usa Docker. O MySQL deve estar instalado e o serviço precisa estar iniciado antes de ligar o servidor Node.js.

## 2. Preparar o banco de dados MySQL

### Opção A — Pelo terminal

Abra o CMD ou um terminal configurado com o cliente `mysql`. Entre na pasta do projeto e execute:

```bash
mysql -u root -p < schema.sql
```

Digite a senha do MySQL. O script cria o banco `pizzaria_seu_joao`, as tabelas e os registros iniciais.

Em uma instalação nova, aplique também as migrações de combos e banners, uma vez cada e nesta ordem:

```bash
mysql -u root -p pizzaria_seu_joao < migracao_combos.sql
mysql -u root -p pizzaria_seu_joao < migracao_banners.sql
```

Se estiver usando PowerShell e a redireção `<` não funcionar, execute os comandos pelo CMD ou use a opção do MySQL Workbench descrita abaixo.

### Opção B — Pelo MySQL Workbench

1. Abra o MySQL Workbench.
2. Conecte-se à instância local do MySQL.
3. Use **File > Open SQL Script** e selecione `schema.sql`.
4. Execute o script (ícone de raio).
5. Em seguida, abra e execute `migracao_combos.sql`.
6. Por último, abra e execute `migracao_banners.sql`.

Não execute novamente migrações que já foram aplicadas ao mesmo banco sem conferir seu estado. Em especial, `migracao_combos.sql` insere registros e não é uma migração para repetição.

### Sobre `migracao_pagamento.sql`

O `schema.sql` atual já cria as colunas `forma_pagamento`, `troco_para_centavos` e `pago` na tabela `pedidos`. Por isso, não rode `migracao_pagamento.sql` depois de criar um banco do zero com o schema atual.

Esse arquivo existe para atualizar bancos de versões anteriores que ainda não tenham essas colunas. Se não souber qual versão do banco está usando, confira a estrutura da tabela `pedidos` antes de executar a migração.

## 3. Configurar o arquivo `.env`

Na raiz do projeto, faça uma cópia do arquivo `.env.example` e renomeie a cópia para `.env`.

Preencha os dados de conexão com o MySQL. Exemplo para uma instalação local:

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

Ajuste:

- `DB_USER`: usuário do MySQL que tem permissão no banco.
- `DB_PASSWORD`: senha desse usuário no MySQL (não é a senha da cozinha nem a do admin).
- `DB_NAME`: nome do banco criado pelo script.
- `SENHA_COZINHA`: senha usada nas telas da equipe.
- `SENHA_ADMIN`: senha usada na administração.
- `WHATSAPP_LOJA`: número de WhatsApp da pizzaria com DDD, apenas números, sem `+55`. Troque o número de exemplo pelo número correto.

**Importante:** o `.env` é privado e não deve ser enviado ao GitHub. O arquivo `.gitignore` do projeto ignora `.env`. Não coloque senhas reais em arquivos públicos.

## 4. Instalar dependências e iniciar

Abra um terminal na pasta principal do projeto.

Instale as dependências:

```bash
npm install
```

Inicie o servidor:

```bash
npm start
```

O servidor utiliza a porta `3000` por padrão. Se tudo estiver configurado corretamente, o terminal mostrará:

```text
Servidor em http://localhost:3000
```

Não feche esse terminal enquanto estiver usando o sistema. Para desligar o servidor, pressione `Ctrl + C`.

## 5. Endereços do sistema

Com o servidor ligado, acesse pelo navegador:

| Área | Endereço |
|---|---|
| Site / cardápio do cliente | http://localhost:3000/ |
| Cozinha | http://localhost:3000/#cozinha |
| Entregas | http://localhost:3000/#entregas |
| Administração | http://localhost:3000/admin.html |

As telas de cozinha e entregas fazem parte do site principal e pedem a senha da equipe ao entrar.

## 6. Senhas de acesso

Credenciais de demonstração configuradas no `.env`:

| Área | Senha |
|---|---|
| Funcionário / cozinha e entregas | `cozinha123` |
| Administrador / gerente | `admin123` |

Se alterar esses valores no `.env`, o acesso passa a exigir as novas senhas. Reinicie o servidor depois de mudar variáveis de ambiente.

Essas senhas são simples e compartilhadas por função. Troque-as antes de publicar o sistema ou utilizá-lo com dados reais.

## 7. Como utilizar o sistema

### Cliente — fazer um pedido

1. Abra o endereço principal.
2. Navegue pelas categorias de pizzas, bebidas e combos.
3. Escolha o tamanho quando houver opções.
4. Ajuste a quantidade e, se necessário, escreva uma observação.
5. Adicione os itens ao carrinho.
6. Confira os itens e escolha **entrega** ou **retirada**.
7. Para entrega, preencha os dados de endereço e selecione a forma de pagamento informativa.
8. Se escolher dinheiro e precisar de troco, informe o valor que será entregue.
9. Envie o pedido.
10. O sistema registra o pedido e apresenta um link para abrir a confirmação pelo WhatsApp.

A forma de pagamento é apenas uma informação para a equipe. O sistema não realiza transação financeira.

### Funcionário — cozinha

1. Acesse `http://localhost:3000/#cozinha`.
2. Informe a senha de funcionário.
3. Acompanhe os pedidos do dia nas colunas de pedidos em andamento e finalizados.
4. Use o botão de ação do pedido para avançar seu status.
5. A tela atualiza automaticamente enquanto estiver aberta.

O painel da cozinha mostra os dados necessários para o preparo, sem exibir telefone ou endereço do cliente.

### Funcionário — entregas

1. Acesse `http://localhost:3000/#entregas`.
2. Informe a senha de funcionário, caso ainda não tenha informado nessa aba.
3. Consulte as entregas prontas, os endereços e os valores.
4. Quando a entrega for concluída, use o botão **Entregar**.
5. Para pedidos com Pix, a equipe pode confirmar o recebimento quando aplicável.

A tela de entregas não exibe o telefone do cliente.

### Administrador — gerenciar cardápio e consultar balanço

1. Acesse `http://localhost:3000/admin.html`.
2. Informe a senha de administrador.
3. Consulte o balanço financeiro do dia, da semana, do mês e do ano.
4. Para cadastrar um item, escolha o tipo (pizza, bebida ou combo), informe nome, descrição e preços.
5. Para alterar um item existente, edite os campos desejados e clique em **Salvar alterações**.
6. Use a opção de disponibilidade para marcar um item como disponível ou indisponível.

A semana do balanço começa na segunda-feira. O faturamento considera o total registrado nos pedidos, incluindo a taxa de entrega quando houver.

## 8. Testes automatizados

Para executar os testes:

```bash
npm test
```

Os testes usam `node --test` e verificam regras de negócio, como cálculo de valores, validação de pedidos e sabores, criação de pedidos, transições de status e mensagem/link do WhatsApp. Eles não precisam do MySQL ligado.

## 9. Problemas comuns

### O navegador não abre o site

- Confira se o terminal ainda está executando `npm start`.
- Verifique se está acessando `http://localhost:3000/`.
- Confira se a porta `3000` não está sendo usada por outro programa.

### Erro de conexão com o MySQL

- Confirme que o serviço do MySQL Server está iniciado.
- Confira `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` e `DB_NAME` no `.env`.
- Teste a conexão pelo MySQL Workbench ou pelo terminal.
- Verifique se o banco `pizzaria_seu_joao` foi criado.

### O cardápio não carrega

- Confira se o banco foi criado com `schema.sql`.
- Verifique se o servidor Node está ligado e se o terminal mostra algum erro.
- Confirme que o `.env` aponta para o banco correto.

### A senha da cozinha ou do admin não funciona

- Confira `SENHA_COZINHA` e `SENHA_ADMIN` no `.env`.
- Salve o arquivo e reinicie o servidor com `Ctrl + C` e `npm start`.
- Se a senha anterior ficou guardada na aba do navegador, feche a aba e abra novamente; a sessão usa `sessionStorage`.

### O link do WhatsApp está incorreto

- Confira `WHATSAPP_LOJA`.
- Informe o número com DDD, apenas números, sem espaços, traços ou o prefixo `+55`.
- Reinicie o servidor após alterar o `.env`.

## 10. Cuidados antes de publicar

- Não publique o arquivo `.env`.
- Não mantenha as senhas de demonstração em um ambiente público.
- Configure o número correto de WhatsApp.
- Use HTTPS em produção.
- Revise as limitações de autenticação e privacidade descritas em `docs/seguranca-lgpd.md`.
- Faça backup do banco de dados antes de executar migrações ou alterações estruturais.

