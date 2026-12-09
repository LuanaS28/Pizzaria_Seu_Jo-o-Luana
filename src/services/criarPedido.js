// Grava um pedido usando a conexão recebida. Quem abre/fecha a transação é "emTransacao".
const { ErroHttp } = require("./erros");
const { calcularTotal } = require("./calcularTotal");

async function criarPedido(conn, d) {
  // 1) Busca o preço REAL de cada item no banco (ignora qualquer preço do navegador)
  const itens = [];
  for (const it of d.itens) {
    const [r] = await conn.execute(
      `SELECT p.tamanho, p.preco_centavos, s.id AS sabor_id, s.nome, s.disponivel
       FROM precos p JOIN sabores s ON s.id = p.sabor_id
       WHERE p.id = ?`,
      [it.preco_id]
    );
    if (r.length === 0) throw new ErroHttp("Item não encontrado no cardápio.", 404); // sabor não existe
    if (!r[0].disponivel) throw new ErroHttp(`${r[0].nome} está esgotado.`, 409); // sabor esgotado

    itens.push({
      sabor_id: r[0].sabor_id, nome: r[0].nome, tamanho: r[0].tamanho,
      quantidade: it.quantidade, preco_unitario_centavos: r[0].preco_centavos,
      observacao: it.observacao,
    });
  }

  // 2) Taxa de entrega cadastrada (só é lida se for entrega)
  let taxaCadastrada = 0;
  if (d.tipo === "entrega") {
    const [cfg] = await conn.execute("SELECT valor FROM configuracoes WHERE chave = ?", ["taxa_entrega_centavos"]);
    taxaCadastrada = cfg[0].valor;
  }

  // 3) Total recalculado no servidor
  const { subtotal, taxa, total } = calcularTotal(itens, d.tipo, taxaCadastrada);

  // Troco: o valor entregue precisa ser MAIOR que o total, senão não há o que devolver
  if (d.troco_para_centavos != null && d.troco_para_centavos <= total) {
    throw new ErroHttp("O valor para troco deve ser maior que o total do pedido. Se não precisa de troco, marque “não preciso de troco”.", 400);
  }

  // 4) Salva o pedido e os itens (com o preço do momento)
  const [ins] = await conn.execute(
    `INSERT INTO pedidos (nome, telefone, tipo, endereco, forma_pagamento, troco_para_centavos,
                          subtotal_centavos, taxa_entrega_centavos, total_centavos)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [d.nome, d.telefone, d.tipo, d.endereco, d.pagamento ?? null, d.troco_para_centavos ?? null, subtotal, taxa, total]
  );
  for (const it of itens) {
    await conn.execute(
      `INSERT INTO itens_pedido (pedido_id, sabor_id, nome_sabor, tamanho, quantidade, preco_unitario_centavos, observacao)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [ins.insertId, it.sabor_id, it.nome, it.tamanho, it.quantidade, it.preco_unitario_centavos, it.observacao]
    );
  }

  const pedido = {
    id: ins.insertId, nome: d.nome, telefone: d.telefone, tipo: d.tipo, endereco: d.endereco,
    pagamento: d.pagamento ?? null, troco_para_centavos: d.troco_para_centavos ?? null,
    subtotal_centavos: subtotal, taxa_entrega_centavos: taxa, total_centavos: total,
  };
  return { pedido, itens };
}

module.exports = { criarPedido };
