const test = require("node:test");
const assert = require("node:assert/strict");
const { calcularTotal } = require("../src/services/calcularTotal");

// Contas feitas à mão (valores em centavos)
const itens = [
  { preco_unitario_centavos: 5400, quantidade: 2 }, // 2 calabresas G = 10800
  { preco_unitario_centavos: 3800, quantidade: 1 }, // 1 margherita M = 3800
];

test("entrega: soma os itens e acrescenta a taxa", () => {
  assert.deepEqual(calcularTotal(itens, "entrega", 600), { subtotal: 14600, taxa: 600, total: 15200 });
});

test("retirada: não cobra taxa de entrega", () => {
  assert.deepEqual(calcularTotal(itens, "retirada", 600), { subtotal: 14600, taxa: 0, total: 14600 });
});

test("1 calabresa G em entrega = R$ 60,00", () => {
  assert.equal(calcularTotal([{ preco_unitario_centavos: 5400, quantidade: 1 }], "entrega", 600).total, 6000);
});

test("carrinho sem itens dá subtotal zero", () => {
  assert.equal(calcularTotal([], "retirada", 600).total, 0);
});
