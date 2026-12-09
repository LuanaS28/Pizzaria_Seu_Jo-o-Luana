// Monta a mensagem e o link do WhatsApp. Valores chegam em centavos.
const reais = (centavos) => "R$ " + (centavos / 100).toFixed(2).replace(".", ",");

function rotuloPagamento(pedido) {
  if (pedido.pagamento === "pix") return "Pix";
  if (pedido.pagamento === "cartao") return "Cartão na entrega";
  return pedido.troco_para_centavos ? `Dinheiro (troco para ${reais(pedido.troco_para_centavos)})` : "Dinheiro (sem troco)";
}

// Texto do pedido (usado no envio automático e no link do WhatsApp)
function montarTexto(pedido, itens) {
  const linhas = [
    `*Pedido #${pedido.id} - Pizzaria Seu João*`,
    `Cliente: ${pedido.nome}`,
    `Telefone: ${pedido.telefone}`,
    "",
    "*Itens:*",
  ];

  for (const it of itens) {
    const tamanho = it.tamanho === "Unidade" ? "" : ` (${it.tamanho})`;
    linhas.push(`${it.quantidade}x ${it.nome}${tamanho} - ${reais(it.preco_unitario_centavos * it.quantidade)}`);
    if (it.observacao) linhas.push(`   Obs.: ${it.observacao}`);
  }

  linhas.push("", `Tipo: ${pedido.tipo === "entrega" ? "Entrega" : "Retirada na loja"}`);
  if (pedido.tipo === "entrega") linhas.push(`Endereço: ${pedido.endereco}`);
  if (pedido.tipo === "entrega" && pedido.pagamento) linhas.push(`Pagamento: ${rotuloPagamento(pedido)}`);

  linhas.push("", `Subtotal: ${reais(pedido.subtotal_centavos)}`);
  if (pedido.tipo === "entrega") linhas.push(`Taxa de entrega: ${reais(pedido.taxa_entrega_centavos)}`);
  linhas.push(`*Total: ${reais(pedido.total_centavos)}*`);

  return linhas.join("\n");
}

function montarLink(pedido, itens, numeroLoja) {
  // encodeURIComponent transforma espaços, acentos e quebras de linha em texto seguro para URL
  return `https://wa.me/55${numeroLoja}?text=${encodeURIComponent(montarTexto(pedido, itens))}`;
}

module.exports = { montarTexto, montarLink };