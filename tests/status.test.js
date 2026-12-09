const test = require("node:test");
const assert = require("node:assert/strict");
const { proximoStatus, validarTransicao } = require("../src/services/status");

test("caminho da entrega: novo -> em_preparo -> pronto -> entregue", () => {
  assert.equal(proximoStatus("novo", "entrega"), "em_preparo");
  assert.equal(proximoStatus("em_preparo", "entrega"), "pronto");
  assert.equal(proximoStatus("pronto", "entrega"), "entregue");
});

test("caminho da retirada termina em retirado", () => {
  assert.equal(proximoStatus("pronto", "retirada"), "retirado");
});

test("pedido finalizado não tem próximo status", () => {
  assert.equal(proximoStatus("entregue", "entrega"), null);
  assert.equal(proximoStatus("retirado", "retirada"), null);
});

test("transição válida é aceita", () => {
  assert.deepEqual(validarTransicao("novo", "entrega", "em_preparo"), { ok: true });
});

test("pular etapa devolve 409", () => {
  assert.equal(validarTransicao("novo", "entrega", "pronto").codigo, 409);
});

test("voltar devolve 409", () => {
  assert.equal(validarTransicao("pronto", "entrega", "novo").codigo, 409);
});

test("retirada não pode virar 'entregue' (409)", () => {
  assert.equal(validarTransicao("pronto", "retirada", "entregue").codigo, 409);
});

test("status que não existe devolve 400", () => {
  assert.equal(validarTransicao("novo", "entrega", "voando").codigo, 400);
});
