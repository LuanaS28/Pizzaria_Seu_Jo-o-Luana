const test = require("node:test");
const assert = require("node:assert/strict");
const { validarPedido } = require("../src/services/validarPedido");

const base = {
  nome: "Maria", telefone: "(85) 98888-7777", tipo: "entrega",
  rua: "Rua das Flores", numero: "120", bairro: "Centro", pagamento: "pix",
  itens: [{ preco_id: 1, quantidade: 1 }],
};
const com = (mudancas) => validarPedido({ ...base, ...mudancas });

test("pedido válido: telefone só com dígitos e prefixo 55, endereço montado", () => {
  const r = com({ complemento: "Apto 2" });
  assert.equal(r.erro, undefined);
  assert.equal(r.dados.telefone, "5585988887777");
  assert.equal(r.dados.endereco, "Rua das Flores, 120 - Centro (Apto 2)");
});

test("telefone que já tem 55 não ganha outro prefixo", () => {
  assert.equal(com({ telefone: "+55 85 98888-7777" }).dados.telefone, "5585988887777");
});

test("telefone inválido é recusado", () => {
  assert.match(com({ telefone: "1234" }).erro, /Telefone/);
});

test("sem nome é recusado", () => {
  assert.match(com({ nome: " " }).erro, /nome/);
});

test("entrega sem rua, número ou bairro é recusada", () => {
  assert.match(com({ rua: "" }).erro, /rua/);
  assert.match(com({ numero: "" }).erro, /número/);
  assert.match(com({ bairro: "" }).erro, /bairro/);
});

test("entrega exige forma de pagamento", () => {
  assert.match(com({ pagamento: undefined }).erro, /pagamento/);
  assert.match(com({ pagamento: "bitcoin" }).erro, /pagamento/);
});

test("dinheiro com troco: guarda o valor em centavos", () => {
  const r = com({ pagamento: "dinheiro", troco_para_centavos: 10000 });
  assert.equal(r.dados.pagamento, "dinheiro");
  assert.equal(r.dados.troco_para_centavos, 10000);
});

test("dinheiro sem troco e pix/cartão não guardam troco", () => {
  assert.equal(com({ pagamento: "dinheiro" }).dados.troco_para_centavos, null);
  assert.equal(com({ pagamento: "pix", troco_para_centavos: 10000 }).dados.troco_para_centavos, null);
});

test("troco inválido (negativo, zero, com vírgula) é recusado", () => {
  for (const v of [-5, 0, 100.5, "abc"]) assert.match(com({ pagamento: "dinheiro", troco_para_centavos: v }).erro, /troco/);
});

test("retirada não pede pagamento", () => {
  assert.equal(validarPedido({ nome: "Carlos", telefone: "85988887777", tipo: "retirada", pagamento: "pix", itens: base.itens }).dados.pagamento, null);
});

test("retirada não exige endereço", () => {
  const r = validarPedido({ nome: "Carlos", telefone: "85988887777", tipo: "retirada", itens: base.itens });
  assert.equal(r.erro, undefined);
  assert.equal(r.dados.endereco, null);
});

test("carrinho vazio é recusado", () => {
  assert.match(com({ itens: [] }).erro, /vazio/);
});

test("quantidade negativa, zero ou acima de 20 é recusada", () => {
  for (const q of [-1, 0, 21, 1.5]) {
    assert.match(com({ itens: [{ preco_id: 1, quantidade: q }] }).erro, /Quantidade/);
  }
});

test("total enviado pelo navegador é ignorado", () => {
  const r = com({ total: 1, total_centavos: 1 });
  assert.equal("total" in r.dados, false);
  assert.equal("total_centavos" in r.dados, false);
});
