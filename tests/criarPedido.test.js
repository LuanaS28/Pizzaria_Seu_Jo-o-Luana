const test = require("node:test");
const assert = require("node:assert/strict");
const { criarPedido } = require("../src/services/criarPedido");
const { emTransacao } = require("../src/services/transacao");
const { ErroHttp } = require("../src/services/erros");

// Banco de mentira que imita a transação: só "grava" de verdade no COMMIT; no ROLLBACK descarta.
function bancoFalso({ falharNoItemNumero = 0 } = {}) {
  const precos = {
    1: { tamanho: "Grande", preco_centavos: 5400, sabor_id: 2, nome: "Calabresa", disponivel: 1 },
    2: { tamanho: "Média", preco_centavos: 3800, sabor_id: 1, nome: "Margherita", disponivel: 1 },
    9: { tamanho: "Grande", preco_centavos: 5400, sabor_id: 6, nome: "Napolitana", disponivel: 0 },
  };
  const gravado = { pedidos: [], itens: [] };
  const chamadas = [];
  let pendente = null, itensInseridos = 0;
  const conn = {
    async beginTransaction() { chamadas.push("begin"); pendente = { pedidos: [], itens: [] }; },
    async commit() { chamadas.push("commit"); gravado.pedidos.push(...pendente.pedidos); gravado.itens.push(...pendente.itens); },
    async rollback() { chamadas.push("rollback"); pendente = null; },
    release() { chamadas.push("release"); },
    async execute(sql, params) {
      if (sql.includes("FROM precos")) return [precos[params[0]] ? [precos[params[0]]] : []];
      if (sql.includes("FROM configuracoes")) return [[{ valor: 600 }]];
      if (sql.includes("INSERT INTO pedidos")) { pendente.pedidos.push(params); return [{ insertId: 7 }]; }
      if (sql.includes("INSERT INTO itens_pedido")) {
        itensInseridos++;
        if (itensInseridos === falharNoItemNumero) throw new Error("falha simulada no INSERT");
        pendente.itens.push(params); return [{ insertId: itensInseridos }];
      }
      throw new Error("SQL inesperado: " + sql);
    },
  };
  return { pool: { async getConnection() { return conn; } }, gravado, chamadas };
}

const dados = (itens, tipo = "entrega", extra = {}) => ({ nome: "Ana", telefone: "5585988887777", tipo, endereco: "Rua A, 1 - Centro", pagamento: "dinheiro", troco_para_centavos: null, itens, ...extra });
const doisItens = [{ preco_id: 1, quantidade: 2, observacao: null }, { preco_id: 2, quantidade: 1, observacao: null }];

test("pedido ok: total vem dos preços do banco + taxa, e dá COMMIT", async () => {
  const { pool, gravado, chamadas } = bancoFalso();
  const { pedido } = await emTransacao(pool, (conn) => criarPedido(conn, dados(doisItens)));
  assert.equal(pedido.total_centavos, 15200); // 2x5400 + 3800 + 600
  assert.equal(gravado.pedidos.length, 1);
  assert.equal(gravado.itens.length, 2);
  assert.deepEqual(chamadas, ["begin", "commit", "release"]);
});

test("troco maior que o total é aceito e guardado", async () => {
  const { pool, gravado } = bancoFalso();
  const { pedido } = await emTransacao(pool, (conn) => criarPedido(conn, dados(doisItens, "entrega", { troco_para_centavos: 20000 })));
  assert.equal(pedido.troco_para_centavos, 20000);
  assert.equal(gravado.pedidos.length, 1);
});

test("troco menor ou igual ao total devolve 400 e nada é gravado", async () => {
  const { pool, gravado } = bancoFalso();
  await assert.rejects(
    emTransacao(pool, (conn) => criarPedido(conn, dados(doisItens, "entrega", { troco_para_centavos: 15200 }))),
    (e) => e instanceof ErroHttp && e.status === 400
  );
  assert.equal(gravado.pedidos.length, 0);
});

test("retirada não cobra a taxa", async () => {
  const { pool } = bancoFalso();
  const { pedido } = await emTransacao(pool, (conn) => criarPedido(conn, dados(doisItens, "retirada")));
  assert.equal(pedido.total_centavos, 14600);
});

test("falha no 2º INSERT de item: ROLLBACK e nada fica gravado", async () => {
  const { pool, gravado, chamadas } = bancoFalso({ falharNoItemNumero: 2 });
  await assert.rejects(emTransacao(pool, (conn) => criarPedido(conn, dados(doisItens))), /falha simulada/);
  assert.equal(gravado.pedidos.length, 0);
  assert.equal(gravado.itens.length, 0);
  assert.deepEqual(chamadas, ["begin", "rollback", "release"]);
});

test("sabor esgotado devolve 409", async () => {
  const { pool } = bancoFalso();
  await assert.rejects(
    emTransacao(pool, (conn) => criarPedido(conn, dados([{ preco_id: 9, quantidade: 1, observacao: null }]))),
    (e) => e instanceof ErroHttp && e.status === 409
  );
});

test("sabor que não existe devolve 404 e nada é gravado", async () => {
  const { pool, gravado } = bancoFalso();
  await assert.rejects(
    emTransacao(pool, (conn) => criarPedido(conn, dados([{ preco_id: 999, quantidade: 1, observacao: null }]))),
    (e) => e instanceof ErroHttp && e.status === 404
  );
  assert.equal(gravado.pedidos.length, 0);
});
