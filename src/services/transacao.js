// Roda "trabalho" dentro de uma transação: ou grava tudo (COMMIT) ou desfaz tudo (ROLLBACK).
async function emTransacao(pool, trabalho) {
  const conn = await pool.getConnection(); // a transação vale para UMA conexão
  try {
    await conn.beginTransaction(); // BEGIN
    const resultado = await trabalho(conn);
    await conn.commit(); // COMMIT: deu tudo certo
    return resultado;
  } catch (erro) {
    await conn.rollback(); // ROLLBACK: algo falhou, nada fica pela metade
    throw erro;
  } finally {
    conn.release(); // devolve a conexão ao pool, dando certo ou não
  }
}

module.exports = { emTransacao };
