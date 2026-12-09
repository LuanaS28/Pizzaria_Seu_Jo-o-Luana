# Diário de desenvolvimento — Pizzaria Seu João

> Registro da evolução do sistema da Pizzaria Seu João, desenvolvido como projeto da disciplina de Arquitetura de Sistemas.

## Informações do projeto

- **Aluna:** Luana Soares de Alencar
- **Instituição:** Instituto Federal do Ceará (IFCE), Campus Boa Viagem
- **Curso:** Análise e Desenvolvimento de Sistemas (ADS)
- **Disciplina:** Arquitetura de Sistemas
- **Professor:** Prof. Dr. Renato William Rodrigues de Souza
- **Semestre / turno:** 2026.2 · Noturno
- **Repositório:** [Pizzaria_Seu_Joao-Luana](https://github.com/LuanaS28/Pizzaria_Seu_Joao-Luana)

---

## V0 · Início

### 1. O que eu queria fazer

Em uma ou duas frases: qual era o objetivo desta versão?

O objetivo era instalar e conhecer as ferramentas que foram usadas para desenvolver o projeto.

### Perguntas de compreensão

1. Para que serve o terminal e o que faz o comando git commit?

O terminal serve para a gente conversar direto com o computador escrevendo comandos de texto, sem depender daquela parte visual de ficar clicando em pastas ou botões. Por ele dá para navegar entre os arquivos, criar pastas, compilar códigos, rodar o servidor e usar ferramentas de programação bem mais rápido. Já o git commit serve para salvar um ponto de restauração do projeto no histórico do git, se der algum problema no código depois, fica fácil voltar exatamente para o ponto anterior.

2. O que é index.html e por que o navegador consegue abri-lo sem servidor?

O index.html é o arquivo HTML principal que costuma servir como a porta de entrada de um site ou de uma pasta de projeto web. Quando alguém acessa um endereço ou abre uma pasta no navegador, o nome index.html virou um padrão para representar a página inicial. O navegador consegue abrir o index.html direto pelo computador, sem precisar de um servidor, porque o próprio navegador já sabe ler arquivos locais e interpretar HTML, CSS e JavaScript básico na hora. Quando você dá dois cliques no arquivo ou arrasta ele para a janela do navegador, ele abre usando o caminho local do seu sistema de arquivos em vez de fazer uma requisição pela rede.

3. Por que o CONTEXTO.md melhora as respostas da IA?

Por que se a conversa com a IA ficar muito grande ou complexa, o CONTEXTO.md vai ajudar a contextualizar e não perder as características principais do projeto.

## V1 · V2 – Cardápio e Carrinho

### 1. O que eu queria fazer

Em uma ou duas frases: qual era o objetivo desta versão?

A página que será usada pelo cliente da pizzaria, precisa ter acesso ao cardápio de pizzas e bebidas, poder escolher o sabor e a quantidade que ele quer, e por fim finalizar o seu pedido no carrinho.

### 2. O que pedi à IA (resumo) e o que ela devolveu

Resuma o pedido e a resposta. Se colar algo, que sejam trechos curtos.

No início, pedi para a IA fazer o projeto completo de uma vez só, mas ficou muito complexo e bem além do que eu conseguia entender. Depois mudei de abordagem, segui o roteiro e fui fazendo por partes. Primeiro desenhei o layout do site e, em seguida, pedi para a IA montar a página inicial com o cardápio e o carrinho, depois a área restrita dos funcionários com cozinha, entregas e administração, tentando deixar tudo o mais parecido possível com o desenho do layout. No começo, não defini cores nem fontes. OBS: fotos do layout em docs/diário/img

### 3. O que eu mudei ou corrigi, e o que a IA errou

O que você alterou? Em que a IA errou, inventou algo ou deixou passar um problema?

Mesmo com o desenho do layout já definido, a primeira versão do site não ficou visualmente agradável nem funcional na prática, o que exigiu vários ajustes. No cabeçalho, precisei trocar a logo inicial gerada por IA e, no carrossel, substituí os banners genéricos feitos apenas com HTML e CSS por três imagens de combos geradas em outra ferramenta de IA. Também reorganizei o cardápio e mudei a forma de selecionar o sabor e a quantidade das pizzas, além de ajustar os campos de dados e endereço do cliente no carrinho. Já na área restrita dos funcionários, corrigi o sistema de senha de acesso que não estava funcionando e melhorei os botões, os status e a ordem de prioridade dos pedidos.

### 4. Como funciona, nas minhas palavras

Explique como se contasse a um colega, sem olhar o código.

O cliente entra no site, vai no cardápio, escolhe a categoria e clica no card do item que quer. Se for pizza, ele escolhe o tamanho, coloca alguma observação se precisar, define a quantidade e manda para o carrinho. Depois, ele abre o carrinho lá na parte superior esquerda do cabeçalho, confere se está tudo certo, preenche o nome e o telefone e escolhe entre entrega ou retirada. Se escolher entrega, entra o acréscimo da taxa e ele precisa informar o endereço. Assim que finaliza o pedido, o WhatsApp envia uma mensagem com os dados para o número que ele cadastrou. Ao mesmo tempo, o pedido vai para a cozinha, onde o funcionário acompanha tudo em duas colunas: A fazer e Finalizados. Quando fica pronto, se for para entrega, o pedido vai para a área do entregador junto com os dados do cliente, organizado por prioridade entre os não entregues e os já entregues. Já para adicionar um novo sabor de pizza, uma bebida ou marcar que algum item está indisponível, o controle é feito na área do administrador.

### 5. Como testei e o que ainda não entendi

Quais testes você rodou e o que provaram? O que ainda está confuso?

O pedido com o sabor, quantidade e calculo de preço funciona no carrinho e o pedido é finalizado, mas quando finaliza e os dados pedido é enviado para o WhatsApp do cliente me parece disfuncional, mas aparentemente está certo.

### Perguntas de compreensão

1. Por que guardar preços em centavos inteiros e não em números com vírgula?

É uma prática padrão em sistemas financeiros e de vendas porque evita erros de arredondamento que os computadores cometem com números quebrados.

2. O que é um evento de clique e como o código sabe qual botão foi clicado?

Um evento de clique é um aviso que o navegador envia quando o usuário clica (ou aperta Enter/Espaço em cima de um elemento focável, como um botão) na página.

3. Onde, no seu código, o sabor esgotado é impedido de entrar no carrinho?

Na página Admin da Área do Funcionário. Essa página tem senha do gerente que é admin123

4. Por que o endereço só é pedido na entrega? Que princípio de dados pessoais isso aplica?

Se o cliente escolher ‘Retirar’, o endereço da pizzaria é o único necessário.

5. O que faz encodeURIComponent e o que aconteceria sem ele?

O encodeURIComponent serve para deixar um texto seguro para ir dentro de uma URL, como no link de mensagem do WhatsApp. Ele troca espaços, acentos, quebras de linha e símbolos especiais tipo &, ?, # por códigos que o navegador entende direitinho.      Sem ele, se o cliente digitar um & ou der Enter numa observação, a URL quebra ou corta a mensagem no meio. Só tem que cuidar para usar ele apenas no texto do parâmetro, e nunca no link inteiro, senão ele bagunça as barras e os dois-pontos da URL.

6. Por que separar calcularTotal do código que mexe na tela?

Separar a função calcularTotal do código que mexe na tela deixa o código muito mais organizado e fácil de manter. Com isso, você consegue reaproveitar o mesmo cálculo em outros lugares, como na mensagem do WhatsApp sem repetir conta, evita que mudanças no visual do site quebrem a lógica do preço e ainda descobre mais rápido se algum erro aconteceu na conta em si ou só na hora de mostrar o valor na tela. Na prática, calcularTotal só faz a soma e devolve o resultado, enquanto outra função pega esse valor e atualiza o HTML.

## V3 . APIS e Rotas

### 1. O que eu queria fazer

Em uma ou duas frases: qual era o objetivo desta versão?

Baixar e instalar o Node.js e aprender sobre API, rotas, requisição e resposta HTTP, códigos de status.

### 2. O que pedi à IA (resumo) e o que ela devolveu

Resuma o pedido e a resposta. Se colar algo, que sejam trechos curtos.

Pedi que criasse Rotas: GET /api/sabores e POST /api/pedidos. O servidor ignora o total enviado pelo navegador e recalcula. E os Códigos HTTP: 400 dados inválidos, 404 sabor inexistente, 409 sabor esgotado. No começo o código devolvia 400 nos dois últimos casos, e isso foi corrigido depois.

### 3. O que eu mudei ou corrigi, e o que a IA errou

O que você alterou? Em que a IA errou, inventou algo ou deixou passar um problema?

No início os comandos que criavam as pastas do projeto falharam e deixaram uma pasta chamada {src; foi preciso recriar. O Erro 404 ao carregar o cardápio: a página estava aberta em outro servidor, sem a API. Resolvido abrindo por localhost:3000.

### Perguntas de compreensão

1. Por que o servidor recalcula o total em vez de aceitar o que o navegador manda?

O servidor recalcula o total porque você não pode confiar no que vem do navegador. Tudo o que roda no lado do cliente, como HTML, CSS e JavaScript, fica acessível para o usuário, então alguém pode abrir o DevTools do navegador, alterar o preço de um item, mexer no valor da taxa de entrega ou mandar um total inventado na requisição. Além disso, recalcular no backend garante que o valor cobrado reflita os preços reais e atualizados do banco de dados, as regras de negócio certas, como taxa de entrega ou disponibilidade do item, e evite erros causados por versões antigas da página aberta na tela do cliente. Na prática, o navegador pode até mostrar o total na tela para ajudar o usuário, mas quem manda na cobrança final é sempre o servidor.

2. O que cada camada faz (rota, serviço, dados) no caminho de um pedido?

No caminho de um pedido no back-end, a divisão em três camadas organiza bem o papel de cada parte: a rota recebe a requisição do navegador, faz uma checagem básica dos dados que chegaram e devolve a resposta final; o serviço cuida das regras do negócio, como conferir se os itens estão disponíveis, recalcular o total e somar a taxa de entrega; e a camada de dados conversa direto com o banco para buscar os preços, salvar o pedido e atualizar os status, sem misturar regras de negócio nem respostas HTTP.

3. Que código HTTP você usa para sabor esgotado e por quê?

Quando o cliente tenta pedir um sabor que já acabou, o mais certo é usar o código 409 (Conflict) ou o 422 (Unprocessable Entity), ou até um 400 (Bad Request) se for uma API mais simples. O 409 faz bastante sentido porque o sabor até existe no cardápio, mas bate de frente com a situação atual dele no banco, que é estar esgotado naquele momento. Já o 422 serve bem quando os dados chegaram no formato certo, mas barraram nessa regra do negócio. Só não dá para usar 200, porque enganaria o sistema dizendo que deu tudo certo, nem 404, que passaria a ideia de que o sabor nem existe cadastrado, sempre mandando junto uma mensagem clara avisando qual item acabou.

## V4 · Tabelas

### 1. O que eu queria fazer

Em uma ou duas frases: qual era o objetivo desta versão?

Tabelas para guardar os dados do pedido e do cliente: sabores, preços, tamanho. nome, telefone, endereço, etc.

### 2. O que pedi à IA (resumo) e o que ela devolveu

Resuma o pedido e a resposta. Se colar algo, que sejam trechos curtos.

Pedido e itens são gravados em uma transação (BEGIN, COMMIT, ROLLBACK). Um teste com banco MSQL provou que, se o 2º INSERT falha, e nada fica gravado. O teste no MySQL real mostra que todos os dados ficam guardados na tabela. Todas as consultas usam parâmetros (?), nunca texto concatenado. O banco era pra roda em Docker, mas o notebook não suportou a instalação, então o banco usado é o MSQL. O .env fica fora do Git e há um .env.example.. O LGPD também foi gerado e os dados guardados estão listados em docs/seguranca-lgpd.md.

### 3. O que eu mudei ou corrigi, e o que a IA errou

O que você alterou? Em que a IA errou, inventou algo ou deixou passar um problema?

Durante o desenvolvimento, acrescentei colunas na tabela para guardar as mudanças do site, como a área de combos que virou uma tabela chamada ‘migração_combos’, e ‘migração_banners’. E na área de forma de pagamento que não tinha na versão inicial, que foi chamada de ‘migração_pagamento’. No entanto, a área de combos e do banners não funcionou e ficou apenas de decoração.

### 4. Como funciona, nas minhas palavras

Explique como se contasse a um colega, sem olhar o código.

Tanto os dados do pedido, como sabor da pizza e preço, e os dados do cliente como nome, telefone, ou endereço, etc, são todos conectados e guardados em tabelas no MSQL. O cardápio fica indisponível se o MySqL não tiver funcionando, o cliente não consegue fazer o cadastro e o pedido não é realizado.

### 5. Como testei e o que ainda não entendi

Quais testes você rodou e o que provaram? O que ainda está confuso?

Segui o passo a passo de como conectar as tabelas que a IA gerou para o banco MySQL. Primeiro o cardápio apareceu no index.html. O cliente cadastrou os dados pessoais, e depois de finalizar o pedido a área da Cozinha e Entregas começaram a mostrar os pedidos finalizado pelo Carrinho.

Não entendi quando é necessário fazer o npm start, então por vias das dúvidas faço toda vez que modifico algo do banco de dados.

### Perguntas de compreensão

1. Por que o preço é copiado para itens_pedido?

O preço é copiado para a tabela itens_pedido para guardar o valor exato que o item tinha na hora em que o cliente fez a compra. Se o sistema puxasse direto da tabela de produtos, qualquer aumento ou mudança de preço no cardápio depois mudaria o valor de todos os pedidos antigos. Assim, a tabela de produtos fica com o preço atual, enquanto itens_pedido salva o histórico real daquela venda sem bagunçar o total pago ou os relatórios.

2. O que é uma transação e o que acontece se o segundo INSERT falhar?

Uma transação no banco é um bloco de comandos que funciona como um pacote só, ou tudo dá certo e é salvo de vez, ou se algo der errado nada fica salvo pela metade. Se o segundo INSERT falhar, o banco desfaz o que o primeiro INSERT tinha feito, evitando que o pedido fique pela metade, por exemplo salvar o pedido principal sem os itens ou gravar só parte deles. Assim os dados continuam certos e consistentes.

3. Por que consulta parametrizada evita injeção de SQL? Mostre um exemplo do seu código.

Consulta parametrizada evita injeção de SQL porque separa o comando SQL dos dados enviados pelo usuário. Em vez de colar o texto direto na string do comando, o banco trata o valor recebido apenas como dado comum, nunca como parte do comando SQL, mesmo que alguém digite algo tipo ' OR '1'='1 ou DROP TABLE.

4. O que acontece com os dados se eu rodar docker compose down -v?

Não usei o Docker, meu notebook não suportou a instalação.

## V5 · V6 - Painel da cozinha

### 1. O que eu queria fazer

### Em uma ou duas frases: qual era o objetivo desta versão?

O painel da área do funcionário ficaria dividido em duas abas ou seções: Cozinha e Entregas. Na Cozinha, assim que o cliente finaliza um pedido no carrinho, ele aparece na coluna A fazer mostrando o número do pedido, sabor da pizza, tamanho e observações, sem telefone nem endereço. Ali o funcionário usa os botões ou status Iniciar preparo e Ok, pronto. Ao marcar Ok, pronto, o pedido sai de A fazer e vai para a coluna Finalizados. Já na aba Entregas, entram só os pedidos marcados como prontos. A lista fica organizada com os pedidos que ainda faltam sair para entrega no topo e os já entregues por último, usando os botões Entregar e Entregue para avançar cada um.

### 2. O que pedi à IA (resumo) e o que ela devolveu

Resuma o pedido e a resposta. Se colar algo, que sejam trechos curtos.

Inicialmente desenhei o layout e enviei para a IA fazer o html/css. As primeiras funções ficaram não eram funcionais e depois de ajustes conseguiu atender a ideia inicial.

### 3. O que eu mudei ou corrigi, e o que a IA errou

O que você alterou? Em que a IA errou, inventou algo ou deixou passar um problema?

Ao decorrer do projeto acrescentei mais uma aba para o Administrador com senha, que inicialmente seria apenas a seção que o gerente adicionaria ou desabilitaria os sabores de pizza, tamanho e preços no cardápio do site. Na última atualização, acrescentei na área do Admin uma seção de balanço financeiro, que mostre o saldo ganho no dia, semana, mês e ano. Na aba da ‘Cozinha’, o funcionário também será responsável por averiguar e indicar que a forma de pagamento por ‘PIX’ foi feita pelo cliente, para só então ser enviado para aba da ‘Entrega’.

### 4. Como funciona, nas minhas palavras

Explique como se contasse a um colega, sem olhar o código.

Após o cliente finalizar o pedido, é enviado para ‘Cozinha’ o número do pedido, o sabor da pizza, quantidade, tamanho e observações adicionais. Primeiro esses dados ficam na primeira coluna de ‘A fazer’ e depois de o status for atualizado ‘Ok, pronto’, os dados vão para segunda coluna ‘Finalizados’ e depois é enviado para aba de ‘Entregas’. Nessa segunda aba, os pedidos são organizados por prioridade de status. E na terceira aba do ‘Admin’, o gerente pode ver o balanço financeiro e atualizar o cardápio do site.

### 5. Como testei e o que ainda não entendi

Quais testes você rodou e o que provaram? O que ainda está confuso?

Fiz a simulação do pedido pelo site. Após isso entrei na Área do funcionário no rodapé e coloquei a senha ‘cozinha123’; Fiz simulações nas três abas e todas funcionaram como devia, com exceção da área de Novo sabor, que ainda não adiciona combos no cardápio.

### Perguntas de compreensão

1. Como o painel se atualiza e qual o limite dessa técnica quando há muitos pedidos?

Na área do funcionário (Cozinha e Entregas), o painel se atualiza por meio de polling HTTP periódico, em que o navegador usa um temporizador (setInterval) para fazer requisições automáticas a cada poucos segundos às rotas /api/cozinha/pedidos e /api/cozinha/entregas, além de refazer a busca imediatamente sempre que um funcionário avança um status ou confirma um pagamento Pix. Embora essa técnica seja simples e funcione bem para uma pizzaria pequena, quando há muitos pedidos e telas abertas simultaneamente ela encontra limites importantes: o servidor e o MySQL passam a receber dezenas de consultas repetidas mesmo quando não há novidades, os pedidos levam até o tempo do intervalo para aparecer na tela (não são instantâneos), o tráfego cresce por carregar toda a lista a cada ciclo e aumenta o risco de conflito (409 Conflict) caso dois funcionários tentem atualizar o mesmo pedido antes da próxima sincronização.

2. Por que a regra de transição fica no servidor e não só no botão?

A regra de transição de status fica no servidor (e não só no botão da tela) porque o navegador não é confiável para validar regras de negócio: qualquer usuário pode inspecionar ou alterar o código no navegador ou chamar a API diretamente. Manter a validação no servidor impede pular ou voltar etapas indevidas, evita erros por cliques duplicados ou disputas simultâneas (409 Conflict) ao consultar o estado real no MySQL, garante uma única regra centralizada para toda a aplicação e respeita a autenticação da cozinha. O botão no front-end apenas melhora a usabilidade na tela, enquanto a decisão final e a gravação segura pertencem ao servidor.

3. Por que a cozinha não precisa ver o telefone do cliente?

A cozinha não precisa ver o telefone do cliente porque o trabalho da cozinha é apenas preparar e montar o pedido (sabor, tamanho, quantidade e observações), não falar com o cliente nem fazer a entrega. Esconder o telefone (junto com o endereço) do painel da cozinha aplica a minimização de dados da LGPD e reduz riscos de vazamento ou contato indevido, deixando esses dados visíveis apenas onde fazem sentido, como no fluxo de entrega ou contato da loja.

4. Por que desativar um sabor em vez de apagar?

Desativar ou marcar como indisponível um sabor em vez de apagar do banco evita quebrar o histórico e a integridade dos dados: pedidos antigos em itens_pedido continuam ligados ao sabor original para relatórios, conferência de caixa e auditoria, sem gerar erro de chave estrangeira nem alterar registros passados. Além disso, se o ingrediente voltar no dia seguinte ou na semana seguinte, basta reativar o sabor sem precisar cadastrar nome, descrição e preços tudo de novo, mantendo a consistência das regras e dos testes do sistema.

5. O que acontece se alguém enviar um preço negativo? Mostre onde seu código impede.

Se alguém enviar um preço negativo ou taxa negativa, o sistema bloqueia a operação e retorna erro 400 antes de gravar no MySQL. A validação fica em src/services/validarSabor.js (exigindo inteiros maiores ou iguais a zero em centavos) e é aplicada nas rotas de src/rotas/admin.js (criar, editar, alterar preços e ajustar taxa). Além disso, na criação do pedido em src/services/criarPedido.js e src/services/calcularTotal.js, o servidor recalcula o total usando os valores em centavos do banco em vez de confiar no cliente, enquanto os campos da interface em public/admin.html ajudam apenas na tela.

6. Quais são os limites de proteger o admin com uma senha única?

Proteger o admin com uma senha única é simples para um projeto pequeno, mas traz limites claros: não identifica quem fez cada alteração (preço, sabor ou taxa), exige trocar a senha para todos e avisar a equipe caso alguém saia ou a senha vaze, não separa permissões entre funções, aumenta o risco de vazamento por uso compartilhado e não cria sessões individuais por usuário.

## V8 · Evoluções no estilo cardápio online

### 1. O que eu queria fazer

Em uma ou duas frases: qual era o objetivo desta versão?

Um cardápio simples e intuitivo, que o cliente selecionaria o sabor da pizza, o tamanho, a quantidade, e alguma observação se necessário para ele, e já visse o valor antes de enviar para o carrinho.

### 2. O que pedi à IA (resumo) e o que ela devolveu

Resuma o pedido e a resposta. Se colar algo, que sejam trechos curtos.

Primeiro desenhei o layout inicial, pedi sugestões de cores e fontes para a IA e pedi que ela juntasse tudo para montar o primeiro protótipo. Nessa primeira versão, o site ficou bem superficial: a logo era só um ícone de pizza, o cardápio tinha apenas uma seção e ainda não dava para escolher tamanho nem quantidade. Além disso, o carrossel tinha problemas visuais e de CSS: um seletor duplicado deixou título e preço sem estilo, a classe .n colidiu com a da área de entregas e escondeu o preço, o recorte das fotos deixou sobras de texto antigo e o visual ficou genérico.

### 3. O que eu mudei ou corrigi, e o que a IA errou

O que você alterou? Em que a IA errou, inventou algo ou deixou passar um problema?

Primeiro pedi para outra IA criar uma logo nova e três banners de combos promocionais, e mudei o formato e as cores de alguns botões. No cardápio, adicionei a seção de bebidas e pedi para tirar o campo de observação que tinha vindo igual ao das pizzas. Depois percebi que o carrossel de combos não faria sentido se não montasse o combo e mandasse direto para o carrinho, mas a solução que a IA sugeriu não funcionou, e por enquanto, os banners e a seção de combos ficaram sem função.

### 4. Como funciona, nas minhas palavras

Explique como se contasse a um colega, sem olhar o código.

O cliente abre o site, olha o cardápio, escolhe o sabor da pizza, seleciona o tamanho e a quantidade e, se quiser, escreve alguma observação. Quando ele decide o que quer, o botão de adicionar já mostra o valor e manda o item direto para o carrinho. Se ele ainda quiser incluir mais alguma coisa, tem a opção de voltar para o cardápio direto pelo carrinho.

### 5. Como testei e o que ainda não entendi

Quais testes você rodou e o que provaram? O que ainda está confuso?

Fiz simulações de pedidos escolhendo sabor, tamanho, quantidade e observações na seção de pizzas, depois voltei, adicionei bebidas e todas as informações foram salvas no carrinho e finalizadas com sucesso. A seção de combos não funcionou porque, diferente das pizzas e bebidas que mandam itens individuais com preço fixo para o carrinho, o combo precisa agrupar mais de um produto (como pizza e bebida) e aplicar uma regra própria de preço ou desconto, e ainda não entendi como essa lógica de montagem vai ser ligada à função de adicionar ao carrinho, com isso os botões e banners acabaram ficando sem ação.

### Perguntas de compreensão

1. Que diferença você percebeu entre o seu sistema e o real, e por que ela existe?

A principal diferença é que o meu sistema ainda é mais enxuto e focado no fluxo principal do pedido no carrinho até o acompanhamento na cozinha e nas entregas, sem toda a estrutura que uma pizzaria real exige. Isso acontece porque uma operação comercial precisa de recursos como login com níveis de acesso, pagamento online integrado, impressão automática de comandas, controle de estoque e cálculo de frete por distância, enquanto aqui a prioridade foi consolidar a lógica central e o banco de dados sem travar no excesso de funções logo na primeira versão.

2. Qual princípio SOLID mais facilitou a mudança que você fez e por quê?

O que mais facilitou foi o Princípio da Responsabilidade Única (SRP), porque deixar cada parte cuidando só do seu papel, como separar rota, regra de negócio e acesso ao banco, ou separar cardápio, carrinho, cozinha e entregas, evita que mexer em um ponto quebre outro. Assim, quando ajustei o fluxo do carrinho, tirei observação das bebidas ou organizei as telas da cozinha e das entregas, cada trecho ficou mais claro e fácil de alterar sem bagunçar o resto.

3. O que a sua evolução muda em dados pessoais ou em segurança, e como você cuidou disso?

Com a evolução do projeto, o sistema passou a guardar dados reais dos clientes (nome, telefone e endereço) para entrega, além de controlar os pedidos no banco. Para cuidar disso com segurança, separei o acesso aos dados por tela, deixando a cozinha ver só o pedido e observações, sem telefone nem endereço, usei consultas parametrizadas no banco para evitar SQL Injection e apliquei transações para não gravar pedidos pela metade.
