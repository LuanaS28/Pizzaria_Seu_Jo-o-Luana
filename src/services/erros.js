// Erro "esperado" (problema de quem chamou a API). Carrega o código HTTP que a rota deve devolver.
class ErroHttp extends Error {
  constructor(mensagem, status = 400) {
    super(mensagem);
    this.status = status;
  }
}

module.exports = { ErroHttp };
