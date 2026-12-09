// Regra de transição de status. O pedido só anda para frente, um passo por vez:
// novo -> em_preparo -> pronto -> entregue (entrega) ou retirado (retirada)
const STATUS = ["novo", "em_preparo", "pronto", "entregue", "retirado"];

function proximoStatus(statusAtual, tipo) {
  if (statusAtual === "novo") return "em_preparo";
  if (statusAtual === "em_preparo") return "pronto";
  if (statusAtual === "pronto") return tipo === "entrega" ? "entregue" : "retirado";
  return null; // entregue/retirado: já finalizado
}

// Confere se dá para ir de "atual" para "novo". Devolve { ok: true } ou { ok: false, codigo, erro }.
function validarTransicao(atual, tipo, novo) {
  if (!STATUS.includes(novo)) return { ok: false, codigo: 400, erro: "Status inexistente." };
  if (novo !== proximoStatus(atual, tipo)) {
    return { ok: false, codigo: 409, erro: `Transição inválida: ${atual} -> ${novo}.` };
  }
  return { ok: true };
}

module.exports = { STATUS, proximoStatus, validarTransicao };
