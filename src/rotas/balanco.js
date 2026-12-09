// Balanço financeiro do gerente: quanto foi faturado hoje, na semana, no mês e no ano.
// Faturamento = soma do total (itens + taxa de entrega) de todos os pedidos registrados.
// Este arquivo NÃO confere a senha: ele é montado dentro das rotas /api/admin (veja a instrução de instalação).
const express = require("express");
const pool = require("../db");

const router = express.Router();

// ---- Ajustes (mude aqui se o seu banco for diferente) ----
const COLUNA_DATA = "criado_em";      // coluna da tabela "pedidos" com a data/hora de criação
const FUSO_BANCO = "+00:00";          // fuso em que o MySQL grava as datas (Docker costuma usar UTC)
const FUSO_LOJA = "-03:00";           // horário de Brasília: é ele que define "hoje"
const NOME_FUSO_LOJA = "America/Sao_Paulo";

// Datas de referência no horário da loja (texto "AAAA-MM-DD"). Independe do fuso do servidor.
function datasDeReferencia(agora = new Date()) {
  const hoje = agora.toLocaleDateString("sv-SE", { timeZone: NOME_FUSO_LOJA }); // ex.: "2026-12-09"
  const [a, m, d] = hoje.split("-").map(Number);
  const diaSemana = new Date(Date.UTC(a, m - 1, d)).getUTCDay(); // 0 = domingo
  const voltar = (diaSemana + 6) % 7;                              // dias desde a segunda-feira
  const segunda = new Date(Date.UTC(a, m - 1, d - voltar)).toISOString().slice(0, 10);
  return { hoje, semana: segunda, mes: `${hoje.slice(0, 7)}-01`, ano: `${a}-01-01` };
}

// Uma consulta só: converte a data de cada pedido para o horário da loja e soma por período.
// Os valores em dinheiro ficam em centavos (inteiros), como no resto do sistema.
const SQL = `
  SELECT
    COALESCE(SUM(CASE WHEN d = CAST(? AS DATE)  THEN total_centavos END), 0) AS dia_total,
    COALESCE(SUM(d = CAST(? AS DATE)), 0)                                    AS dia_qtd,
    COALESCE(SUM(CASE WHEN d >= CAST(? AS DATE) THEN total_centavos END), 0) AS semana_total,
    COALESCE(SUM(d >= CAST(? AS DATE)), 0)                                   AS semana_qtd,
    COALESCE(SUM(CASE WHEN d >= CAST(? AS DATE) THEN total_centavos END), 0) AS mes_total,
    COALESCE(SUM(d >= CAST(? AS DATE)), 0)                                   AS mes_qtd,
    COALESCE(SUM(CASE WHEN d >= CAST(? AS DATE) THEN total_centavos END), 0) AS ano_total,
    COALESCE(SUM(d >= CAST(? AS DATE)), 0)                                   AS ano_qtd
  FROM (
    SELECT DATE(CONVERT_TZ(${COLUNA_DATA}, '${FUSO_BANCO}', '${FUSO_LOJA}')) AS d, total_centavos
    FROM pedidos
  ) x`;

// GET /api/admin/balanco
router.get("/", async (req, res) => {
  try {
    const ref = datasDeReferencia();
    const [linhas] = await pool.execute(SQL, [
      ref.hoje, ref.hoje, ref.semana, ref.semana, ref.mes, ref.mes, ref.ano, ref.ano,
    ]);
    const l = linhas[0];
    const periodo = (p) => ({ total_centavos: Number(l[`${p}_total`]), pedidos: Number(l[`${p}_qtd`]) });
    res.json({ referencia: ref, dia: periodo("dia"), semana: periodo("semana"), mes: periodo("mes"), ano: periodo("ano") });
  } catch (e) {
    console.error(e); // se a coluna de data tiver outro nome, o erro técnico aparece aqui no terminal
    res.status(500).json({ erro: "Erro ao calcular o balanço." });
  }
});

module.exports = router;
module.exports.datasDeReferencia = datasDeReferencia;
