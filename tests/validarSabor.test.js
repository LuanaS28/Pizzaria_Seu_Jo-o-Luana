const test = require("node:test");
const assert = require("node:assert/strict");
const { validarNovoSabor, validarEdicaoSabor } = require("../src/services/validarSabor");

const pizza = (extra = {}) => ({
  tipo: "pizza", nome: "Pepperoni", descricao: "Muçarela e pepperoni.",
  precos: [{ tamanho: "Média", preco_centavos: 4000 }, { tamanho: "Grande", preco_centavos: 5400 }, { tamanho: "Família", preco_centavos: 7000 }],
  ...extra,
});

test("pizza válida tem os três preços", () => {
  assert.equal(validarNovoSabor(pizza()).dados.precos.length, 3);
});

test("preço negativo é recusado", () => {
  const r = validarNovoSabor(pizza({ precos: [{ tamanho: "Média", preco_centavos: -100 }, { tamanho: "Grande", preco_centavos: 5400 }, { tamanho: "Família", preco_centavos: 7000 }] }));
  assert.match(r.erro, /preço válido/);
});

test("preço faltando é recusado", () => {
  assert.match(validarNovoSabor(pizza({ precos: [{ tamanho: "Média", preco_centavos: 4000 }] })).erro, /Grande/);
});

test("preço com vírgula (não inteiro) é recusado", () => {
  assert.ok(validarNovoSabor(pizza({ precos: [{ tamanho: "Média", preco_centavos: 40.5 }] })).erro);
});

test("nome vazio e tipo inválido são recusados", () => {
  assert.match(validarNovoSabor(pizza({ nome: "" })).erro, /nome/);
  assert.match(validarNovoSabor(pizza({ tipo: "sobremesa" })).erro, /Tipo/);
});

test("bebida tem um único preço (Unidade)", () => {
  const r = validarNovoSabor({ tipo: "bebida", nome: "Suco", descricao: "Suco natural.", precos: [{ tamanho: "Unidade", preco_centavos: 1100 }] });
  assert.deepEqual(r.dados.precos, [["Unidade", 1100]]);
});

test("edição: exige disponivel booleano e preços válidos", () => {
  const ok = { nome: "Calabresa", descricao: "Calabresa e cebola.", disponivel: true, precos: [{ id: 2, preco_centavos: 5400 }] };
  assert.equal(validarEdicaoSabor(ok).erro, undefined);
  assert.match(validarEdicaoSabor({ ...ok, disponivel: "sim" }).erro, /disponivel/);
  assert.match(validarEdicaoSabor({ ...ok, precos: [{ id: 2, preco_centavos: -5 }] }).erro, /Preço/);
});
