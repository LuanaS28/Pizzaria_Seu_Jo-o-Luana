// Rotas da cozinha/entregas (protegidas por senha). Cada tela recebe SÓ o que precisa.
const express = require("express");
const pool = require("../db");
const { exigirSenha } = require("../auth");
const { proximoStatus, validarTransicao } = require("../services/status");

const router = express.Router();
router.use(exigirSenha("SENHA_COZINHA"));

// GET /api/cozinha/pedidos -> painel da cozinha: número, hora, nome, tipo, itens. SEM telefone e SEM endereço.
router.get("/pedidos", async (req, res) => {
  try {
    const [pedidos] = await pool.execute(
      `SELECT id, nome, tipo, status, forma_pagamento, troco_para_centavos, pago, DATE_FORMAT(criado_em, '%H:%i') AS hora
       FROM pedidos WHERE DATE(criado_em) = CURDATE() ORDER BY id`
    );
    if (pedidos.length === 0) return res.json([]);

    const ids = pedidos.map((p) => p.id);
    const [itens] = await pool.query(
      "SELECT pedido_id, nome_sabor, tamanho, quantidade, observacao FROM itens_pedido WHERE pedido_id IN (?)",
      [ids]
    );
    for (const p of pedidos) {
      p.itens = itens.filter((i) => i.pedido_id === p.id);
      p.proximo = proximoStatus(p.status, p.tipo);
    }
    res.json(pedidos);
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: "Erro ao buscar pedidos." });
  }
});

// GET /api/cozinha/entregas -> tela do entregador: só entregas prontas/entregues, com o endereço. SEM telefone.
router.get("/entregas", async (req, res) => {
  try {
    const [entregas] = await pool.execute(
      `SELECT id, nome, endereco, total_centavos, status, forma_pagamento, troco_para_centavos, pago
       FROM pedidos
       WHERE tipo = 'entrega' AND status IN ('pronto', 'entregue') AND DATE(criado_em) = CURDATE()
       ORDER BY id`
    );
    res.json(entregas);
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: "Erro ao buscar entregas." });
  }
});

// Troca o status só se ninguém mudou o pedido no meio tempo ("AND status = ?")
async function gravarStatus(id, de, para) {
  const [r] = await pool.execute("UPDATE pedidos SET status = ? WHERE id = ? AND status = ?", [para, id, de]);
  return r.affectedRows === 1;
}

// PATCH /api/cozinha/pedidos/:id/avancar -> vai para o próximo status (usado pelos botões da tela)
// 200 ok | 404 pedido não existe | 409 já finalizado
router.patch("/pedidos/:id/avancar", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [r] = await pool.execute("SELECT status, tipo FROM pedidos WHERE id = ?", [id]);
    if (r.length === 0) return res.status(404).json({ erro: "Pedido não encontrado." });

    const proximo = proximoStatus(r[0].status, r[0].tipo);
    if (!proximo) return res.status(409).json({ erro: "Pedido já finalizado." });

    if (!(await gravarStatus(id, r[0].status, proximo))) return res.status(409).json({ erro: "O pedido acabou de ser alterado. Atualize a tela." });
    res.json({ id, status: proximo });
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: "Erro ao atualizar o pedido." });
  }
});

// PATCH /api/cozinha/pedidos/:id/status  { "status": "pronto" } -> pede um status específico
// 200 ok | 400 status inexistente | 404 pedido não existe | 409 transição inválida (pular ou voltar)
router.patch("/pedidos/:id/status", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [r] = await pool.execute("SELECT status, tipo FROM pedidos WHERE id = ?", [id]);
    if (r.length === 0) return res.status(404).json({ erro: "Pedido não encontrado." });

    const t = validarTransicao(r[0].status, r[0].tipo, req.body.status);
    if (!t.ok) return res.status(t.codigo).json({ erro: t.erro });

    if (!(await gravarStatus(id, r[0].status, req.body.status))) return res.status(409).json({ erro: "O pedido acabou de ser alterado. Atualize a tela." });
    res.json({ id, status: req.body.status });
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: "Erro ao atualizar o pedido." });
  }
});

// PATCH /api/cozinha/pedidos/:id/pago -> a pizzaria confirma que recebeu o Pix
// 200 ok | 400 pedido não é Pix | 404 pedido não existe | 409 já estava confirmado
router.patch("/pedidos/:id/pago", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [r] = await pool.execute("SELECT forma_pagamento, pago FROM pedidos WHERE id = ?", [id]);
    if (r.length === 0) return res.status(404).json({ erro: "Pedido não encontrado." });
    if (r[0].forma_pagamento !== "pix") return res.status(400).json({ erro: "Só pedidos pagos com Pix têm confirmação." });
    if (r[0].pago) return res.status(409).json({ erro: "O Pix já estava confirmado." });

    await pool.execute("UPDATE pedidos SET pago = 1 WHERE id = ? AND pago = 0", [id]);
    res.json({ id, pago: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: "Erro ao confirmar o pagamento." });
  }
});

module.exports = router;
