// Validações do admin de sabores. Devolvem { erro } (HTTP 400) ou { dados }.
const TAMANHOS_PIZZA = ["Média", "Grande", "Família"];
const TIPOS = ["pizza", "bebida", "combo"];
const precoValido = (v) => Number.isInteger(v) && v > 0 && v <= 1000000; // centavos, até R$ 10.000,00

function validarTexto(b) {
  const nome = String(b.nome || "").trim();
  const descricao = String(b.descricao || "").trim();
  if (nome.length < 2 || nome.length > 60) return { erro: "O nome deve ter de 2 a 60 caracteres." };
  if (descricao.length < 3 || descricao.length > 200) return { erro: "A descrição deve ter de 3 a 200 caracteres." };
  return { nome, descricao };
}

// { tipo, nome, descricao, precos: [{ tamanho, preco_centavos }] }
// Pizza precisa dos 3 tamanhos; bebida e combo têm um único preço ("Unidade").
function validarNovoSabor(b = {}) {
  const t = validarTexto(b);
  if (t.erro) return { erro: t.erro };
  if (!TIPOS.includes(b.tipo)) return { erro: "Tipo inválido." };

  const tamanhos = b.tipo === "pizza" ? TAMANHOS_PIZZA : ["Unidade"];
  const lista = Array.isArray(b.precos) ? b.precos : [];
  const precos = [];
  for (const tam of tamanhos) {
    const p = lista.find((x) => x.tamanho === tam);
    if (!p || !precoValido(p.preco_centavos)) return { erro: `Informe um preço válido para ${tam}.` };
    precos.push([tam, p.preco_centavos]);
  }
  return { dados: { nome: t.nome, descricao: t.descricao, tipo: b.tipo, precos } };
}

// { nome, descricao, disponivel, precos: [{ id, preco_centavos }] }
function validarEdicaoSabor(b = {}) {
  const t = validarTexto(b);
  if (t.erro) return { erro: t.erro };
  if (typeof b.disponivel !== "boolean") return { erro: "Informe disponivel: true ou false." };
  const precos = Array.isArray(b.precos) ? b.precos : [];
  if (precos.length === 0 || !precos.every((p) => Number.isInteger(p.id) && precoValido(p.preco_centavos))) {
    return { erro: "Preço inválido." };
  }
  return { dados: { nome: t.nome, descricao: t.descricao, disponivel: b.disponivel, precos } };
}

module.exports = { TAMANHOS_PIZZA, precoValido, validarNovoSabor, validarEdicaoSabor };
