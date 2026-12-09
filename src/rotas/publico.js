// Rotas abertas ao cliente: ver cardápio e fazer pedido.
const express = require("express");
const pool = require("../db");
const { montarLink } = require("../whatsapp");
const { ErroHttp } = require("../services/erros");
const { validarPedido } = require("../services/validarPedido");
const { criarPedido } = require("../services/criarPedido");
const { emTransacao } = require("../services/transacao");

const router = express.Router();

// GET /api/sabores -> sabores com seus preços + taxa de entrega
router.get("/sabores", async (req, res) => {
  try {
    const [linhas] = await pool.execute(
      `SELECT s.id, s.nome, s.descricao, s.tipo, s.disponivel,
              p.id AS preco_id, p.tamanho, p.preco_centavos
       FROM sabores s
       JOIN precos p ON p.sabor_id = s.id
       ORDER BY s.id, p.preco_centavos`
    );
    const [cfg] = await pool.execute(
      "SELECT valor FROM configuracoes WHERE chave = ?",
      ["taxa_entrega_centavos"]
    );

    // Junta as linhas (uma por preço) em um objeto por sabor
    const sabores = new Map();
    for (const l of linhas) {
      if (!sabores.has(l.id)) {
        sabores.set(l.id, {
          id: l.id, nome: l.nome, descricao: l.descricao, tipo: l.tipo,
          disponivel: Boolean(l.disponivel), precos: [],
        });
      }
      sabores.get(l.id).precos.push({ id: l.preco_id, tamanho: l.tamanho, preco_centavos: l.preco_centavos });
    }

    res.json({ taxa_entrega_centavos: cfg[0].valor, sabores: [...sabores.values()] });
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: "Erro ao buscar o cardápio." });
  }
});

// POST /api/pedidos -> valida, grava (com transação) e devolve o link de confirmação no WhatsApp do cliente
// 201 criado | 400 dados inválidos | 404 sabor não existe | 409 sabor esgotado
router.post("/pedidos", async (req, res) => {
  const v = validarPedido(req.body);
  if (v.erro) return res.status(400).json({ erro: v.erro });

  try {
    // BEGIN ... COMMIT (ou ROLLBACK se algo falhar): veja services/transacao.js
    const { pedido, itens } = await emTransacao(pool, (conn) => criarPedido(conn, v.dados));

    // Depois do COMMIT o pedido já está salvo (e aparece na tela da cozinha).
    // Link do WhatsApp apontando para o número do CLIENTE, com a confirmação do pedido pronta.
    // O telefone já está salvo com o prefixo 55; o montarLink coloca o 55 sozinho, por isso o slice(2).
    const link = montarLink(pedido, itens, pedido.telefone.slice(2));

    res.status(201).json({ pedido_id: pedido.id, total_centavos: pedido.total_centavos, whatsapp_link: link });
  } catch (e) {
    if (e instanceof ErroHttp) return res.status(e.status).json({ erro: e.message });
    console.error(e); // o log mostra o erro técnico, nunca o telefone do cliente
    res.status(500).json({ erro: "Erro ao registrar o pedido." });
  }
});

module.exports = router;