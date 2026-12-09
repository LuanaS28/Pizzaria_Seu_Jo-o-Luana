// Senha simples: o navegador manda o header "x-senha" e comparamos com o .env.
function exigirSenha(nomeDaVariavel) {
  return (req, res, next) => {
    const certa = process.env[nomeDaVariavel];
    if (!certa || req.get("x-senha") !== certa) {
      return res.status(401).json({ erro: "Senha incorreta." });
    }
    next();
  };
}

module.exports = { exigirSenha };
