// Calcula o total do pedido. NÃO acessa banco nem tela: só recebe números e devolve números.
// itens: [{ preco_unitario_centavos, quantidade }]  (os preços vêm do BANCO, nunca do navegador)
// tipo: "entrega" ou "retirada"   |   taxaEntregaCentavos: valor cadastrado em "configuracoes"
function calcularTotal(itens, tipo, taxaEntregaCentavos) {
  const subtotal = itens.reduce((soma, it) => soma + it.preco_unitario_centavos * it.quantidade, 0);
  const taxa = tipo === "entrega" ? taxaEntregaCentavos : 0; // taxa só na entrega
  return { subtotal, taxa, total: subtotal + taxa };
}

module.exports = { calcularTotal };
