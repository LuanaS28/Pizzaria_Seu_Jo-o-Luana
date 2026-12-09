// Valida o corpo do POST /api/pedidos. Devolve { erro } ou { dados } (já limpos).
// Qualquer campo de dinheiro enviado pelo navegador (ex.: "total") é simplesmente ignorado.
function validarPedido(b = {}) {
  const nome = String(b.nome || "").trim();
  if (nome.length < 2 || nome.length > 80) return { erro: "Informe seu nome." };

  // Telefone: só dígitos, com prefixo 55
  let telefone = String(b.telefone || "").replace(/\D/g, "");
  if (telefone.length === 10 || telefone.length === 11) telefone = "55" + telefone;
  if (!/^55\d{10,11}$/.test(telefone)) return { erro: "Telefone inválido. Use DDD + número." };

  if (b.tipo !== "entrega" && b.tipo !== "retirada") return { erro: "Escolha entrega ou retirada." };

  // Endereço só é obrigatório na entrega: rua, número e bairro (complemento é opcional)
  let endereco = null;
  if (b.tipo === "entrega") {
    const rua = String(b.rua || "").trim();
    const numero = String(b.numero || "").trim();
    const bairro = String(b.bairro || "").trim();
    const complemento = String(b.complemento || "").trim();
    if (rua.length < 3 || rua.length > 70) return { erro: "Informe a rua." };
    if (numero.length < 1 || numero.length > 10) return { erro: "Informe o número (ou S/N)." };
    if (bairro.length < 2 || bairro.length > 50) return { erro: "Informe o bairro." };
    if (complemento.length > 50) return { erro: "Complemento muito longo (máximo 50 caracteres)." };
    // Junta os campos em um texto só: é o que a cozinha, as entregas e o WhatsApp mostram
    endereco = `${rua}, ${numero} - ${bairro}` + (complemento ? ` (${complemento})` : "");
  }

  // Forma de pagamento (só informativa, o sistema não cobra nada): só é pedida na entrega
  let pagamento = null, trocoPara = null;
  if (b.tipo === "entrega") {
    if (!["pix", "dinheiro", "cartao"].includes(b.pagamento)) return { erro: "Escolha a forma de pagamento." };
    pagamento = b.pagamento;
    // Troco só existe no dinheiro. O valor chega em centavos (inteiro), por exemplo R$ 100,00 = 10000
    if (pagamento === "dinheiro" && b.troco_para_centavos != null && b.troco_para_centavos !== "") {
      trocoPara = Number(b.troco_para_centavos);
      if (!Number.isInteger(trocoPara) || trocoPara <= 0 || trocoPara > 100000) return { erro: "Valor do troco inválido." };
    }
  }

  if (!Array.isArray(b.itens) || b.itens.length === 0) return { erro: "O carrinho está vazio." };
  if (b.itens.length > 30) return { erro: "Itens demais no pedido." };

  const itens = [];
  for (const it of b.itens) {
    const precoId = Number(it.preco_id);
    const quantidade = Number(it.quantidade);
    if (!Number.isInteger(precoId) || precoId < 1) return { erro: "Item inválido." };
    if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 20) return { erro: "Quantidade inválida (1 a 20)." };
    itens.push({ preco_id: precoId, quantidade, observacao: String(it.observacao || "").trim().slice(0, 100) || null });
  }

  return { dados: { nome, telefone, tipo: b.tipo, endereco, pagamento, troco_para_centavos: trocoPara, itens } };
}

module.exports = { validarPedido };
