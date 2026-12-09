const test = require("node:test");
const assert = require("node:assert/strict");
const { montarLink } = require("../src/whatsapp");

const pedido = { id: 12, nome: "Ana", telefone: "5585988887777", tipo: "entrega", endereco: "Rua A, 1 - Centro",
  subtotal_centavos: 5400, taxa_entrega_centavos: 600, total_centavos: 6000 };
const itens = [{ nome: "Calabresa", tamanho: "Grande", quantidade: 1, preco_unitario_centavos: 5400, observacao: "sem cebola" }];

test("o link usa wa.me com 55 + número da loja", () => {
  assert.ok(montarLink(pedido, itens, "85900000000").startsWith("https://wa.me/5585900000000?text="));
});

test("a mensagem codificada traz itens, endereço e total", () => {
  const texto = decodeURIComponent(montarLink(pedido, itens, "85900000000").split("?text=")[1]);
  assert.match(texto, /1x Calabresa \(Grande\) - R\$ 54,00/);
  assert.match(texto, /Obs\.: sem cebola/);
  assert.match(texto, /Endereço: Rua A, 1 - Centro/);
  assert.match(texto, /Total: R\$ 60,00/);
});

test("mensagem mostra a forma de pagamento da entrega", () => {
  const msg = (extra) => decodeURIComponent(montarLink({ ...pedido, ...extra }, itens, "85900000000").split("?text=")[1]);
  assert.match(msg({ pagamento: "pix" }), /Pagamento: Pix/);
  assert.match(msg({ pagamento: "cartao" }), /Pagamento: Cartão na entrega/);
  assert.match(msg({ pagamento: "dinheiro", troco_para_centavos: 10000 }), /Dinheiro \(troco para R\$ 100,00\)/);
  assert.match(msg({ pagamento: "dinheiro", troco_para_centavos: null }), /Dinheiro \(sem troco\)/);
});

test("retirada não mostra endereço nem taxa", () => {
  const retirada = { ...pedido, tipo: "retirada", endereco: null, taxa_entrega_centavos: 0, total_centavos: 5400 };
  const texto = decodeURIComponent(montarLink(retirada, itens, "85900000000").split("?text=")[1]);
  assert.doesNotMatch(texto, /Endereço|Taxa/);
});
