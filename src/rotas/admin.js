// Rotas do admin (protegidas por senha): balanço, sabores, preços, disponibilidade e taxa de entrega.
const express = require("express");
const pool = require("../db");
const { exigirSenha } = require("../auth");
const { ErroHttp } = require("../services/erros");
const { emTransacao } = require("../services/transacao");
const { precoValido, validarNovoSabor, validarEdicaoSabor } = require("../services/validarSabor");

const router = express.Router();
router.use(exigirSenha("SENHA_ADMIN")); // sem senha ou senha errada: 401

// Resposta padrão de erro: ErroHttp tem o código certo; o resto é erro inesperado (500)
function responderErro(e, res, mensagem500) {
  if (e instanceof ErroHttp) return res.status(e.status).json({ erro: e.message });
  console.error(e);
  res.status(500).json({ erro: mensagem500 });
}

// GET /api/admin/ping -> só serve para o login da tela conferir se a senha está certa
router.get("/ping", (req, res) => res.json({ ok: true }));

// GET /api/admin/balanco -> faturamento do dia, semana, mês e ano (a senha já foi conferida acima)
router.use("/balanco", require("./balanco"));

// POST /api/admin/sabores -> 201 criado | 400 dado inválido | 409 nome repetido
router.post("/sabores", async (req, res) => {
  const v = validarNovoSabor(req.body);
  if (v.erro) return res.status(400).json({ erro: v.erro });
  const d = v.dados;

  try {
    const id = await emTransacao(pool, async (conn) => { // sabor + preços entram juntos ou não entram
      const [igual] = await conn.execute("SELECT id FROM sabores WHERE nome = ?", [d.nome]);
      if (igual.length > 0) throw new ErroHttp("Já existe um sabor com esse nome.", 409);

      const [ins] = await conn.execute(
        "INSERT INTO sabores (nome, descricao, tipo, disponivel) VALUES (?, ?, ?, 1)",
        [d.nome, d.descricao, d.tipo]
      );
      for (const [tam, preco] of d.precos) {
        await conn.execute("INSERT INTO precos (sabor_id, tamanho, preco_centavos) VALUES (?, ?, ?)", [ins.insertId, tam, preco]);
      }
      return ins.insertId;
    });
    res.status(201).json({ id });
  } catch (e) {
    responderErro(e, res, "Erro ao adicionar o sabor.");
  }
});

// PUT /api/admin/sabores/:id -> 200 ok | 400 dado inválido | 404 sabor não existe | 409 nome repetido
router.put("/sabores/:id", async (req, res) => {
  const id = Number(req.params.id);
  const v = validarEdicaoSabor(req.body);
  if (v.erro) return res.status(400).json({ erro: v.erro });
  const d = v.dados;

  try {
    await emTransacao(pool, async (conn) => {
      const [existe] = await conn.execute("SELECT id FROM sabores WHERE id = ?", [id]);
      if (existe.length === 0) throw new ErroHttp("Sabor não encontrado.", 404);
      const [igual] = await conn.execute("SELECT id FROM sabores WHERE nome = ? AND id <> ?", [d.nome, id]);
      if (igual.length > 0) throw new ErroHttp("Já existe outro sabor com esse nome.", 409);

      await conn.execute("UPDATE sabores SET nome = ?, descricao = ?, disponivel = ? WHERE id = ?",
        [d.nome, d.descricao, d.disponivel ? 1 : 0, id]);

      for (const p of d.precos) {
        // "AND sabor_id = ?" garante que só mexemos em preços deste sabor
        const [r] = await conn.execute("UPDATE precos SET preco_centavos = ? WHERE id = ? AND sabor_id = ?", [p.preco_centavos, p.id, id]);
        if (r.affectedRows === 0) throw new ErroHttp("Preço não pertence a este sabor.", 400);
      }
    });
    res.json({ ok: true });
  } catch (e) {
    responderErro(e, res, "Erro ao salvar.");
  }
});

// PATCH /api/admin/sabores/:id  { "disponivel": true|false } -> 200 | 400 | 404
router.patch("/sabores/:id", async (req, res) => {
  try {
    if (typeof req.body.disponivel !== "boolean") return res.status(400).json({ erro: "Envie disponivel: true ou false." });
    const [r] = await pool.execute("UPDATE sabores SET disponivel = ? WHERE id = ?", [req.body.disponivel ? 1 : 0, Number(req.params.id)]);
    if (r.affectedRows === 0) return res.status(404).json({ erro: "Sabor não encontrado." });
    res.json({ ok: true });
  } catch (e) {
    responderErro(e, res, "Erro ao atualizar.");
  }
});

// PATCH /api/admin/precos/:id  { "preco_centavos": 5500 } -> 200 | 400 | 404
router.patch("/precos/:id", async (req, res) => {
  try {
    if (!precoValido(req.body.preco_centavos)) return res.status(400).json({ erro: "preco_centavos deve ser inteiro maior que 0." });
    const [r] = await pool.execute("UPDATE precos SET preco_centavos = ? WHERE id = ?", [req.body.preco_centavos, Number(req.params.id)]);
    if (r.affectedRows === 0) return res.status(404).json({ erro: "Preço não encontrado." });
    res.json({ ok: true });
  } catch (e) {
    responderErro(e, res, "Erro ao atualizar.");
  }
});

// PATCH /api/admin/taxa  { "taxa_entrega_centavos": 800 } -> 200 | 400
router.patch("/taxa", async (req, res) => {
  try {
    const valor = req.body.taxa_entrega_centavos;
    if (!Number.isInteger(valor) || valor < 0) return res.status(400).json({ erro: "taxa_entrega_centavos deve ser inteiro (0 ou mais)." });
    await pool.execute("UPDATE configuracoes SET valor = ? WHERE chave = ?", [valor, "taxa_entrega_centavos"]);
    res.json({ ok: true });
  } catch (e) {
    responderErro(e, res, "Erro ao atualizar.");
  }
});

module.exports = router;