// Tela do gerente. Usa as rotas /api/admin/* (protegidas pela senha do .env).
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const emReais = c => (c / 100).toFixed(2).replace(".", ",");   // 5200 -> "52,00"

// "52,00" ou "52.5" -> centavos (inteiro). Retorna null se for inválido.
function paraCentavos(texto) {
  let t = String(texto).trim();
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", "."); // "1.234,50" -> "1234.50"
  const n = Number(t);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : null;
}

let senha = sessionStorage.getItem("senha_admin") || "";

async function api(url, metodo = "GET", corpo) {
  const r = await fetch(url, { method: metodo, headers: { "Content-Type": "application/json", "x-senha": senha }, body: corpo ? JSON.stringify(corpo) : undefined });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401) { sair(); throw new Error("Senha incorreta."); }
  if (!r.ok) throw new Error(d.erro || "Erro.");
  return d;
}

const aviso = (el, texto, erro) => { el.innerHTML = `<div class="msg aviso${erro ? " erro" : ""}">${esc(texto)}</div>`; };

// ----- login -----
function sair() {
  sessionStorage.removeItem("senha_admin"); senha = "";
  $("#login").hidden = false; $("#painel").hidden = true; $("#sair").hidden = true;
}
async function entrar() {
  senha = $("#senha").value;
  try {
    await api("/api/admin/ping");
    sessionStorage.setItem("senha_admin", senha);
    $("#login").hidden = true; $("#painel").hidden = false; $("#sair").hidden = false; $("#senha").value = "";
    $("#msgLogin").innerHTML = "";
    desenharNovo(); await carregar(); await carregarBalanco();
  } catch (e) { aviso($("#msgLogin"), e.message, true); }
}

// ----- lista de sabores (a leitura é a mesma rota pública do cardápio) -----
const GRUPOS = [["pizza", "Pizzas"], ["bebida", "Bebidas"], ["combo", "Combos"]];

function cardAdmin(s) {
  const precos = s.precos.map(p => `<div><label class="lbl">${p.tamanho === "Unidade" ? "Preço" : esc(p.tamanho)} (R$)</label><input class="preco" data-pid="${p.id}" inputmode="decimal" value="${emReais(p.preco_centavos)}"></div>`).join("");
  return `<article class="card ad" data-id="${s.id}">
    <div class="row"><b>#${s.id}</b><label class="disp"><input type="checkbox" class="disp-ck"${s.disponivel ? " checked" : ""}> Disponível</label></div>
    <div><label class="lbl">Nome</label><input class="nome" maxlength="60" value="${esc(s.nome)}"></div>
    <div><label class="lbl">Descrição</label><input class="desc" maxlength="200" value="${esc(s.descricao)}"></div>
    <div class="precos">${precos}</div>
    <button class="btn g salvar">Salvar alterações</button>
    <div class="retorno" role="status"></div></article>`;
}

async function carregar() {
  try {
    const d = await (await fetch("/api/sabores")).json();
    $("#listas").innerHTML = GRUPOS.map(([tipo, titulo]) => {
      const itens = d.sabores.filter(s => s.tipo === tipo);
      return itens.length ? `<h3 class="grupo">${titulo}</h3><div class="grid">${itens.map(cardAdmin).join("")}</div>` : "";
    }).join("");
  } catch { $("#listas").innerHTML = "<p>Não foi possível carregar o cardápio.</p>"; }
}

async function salvar(card, btn) {
  const precos = $$(".preco", card).map(i => ({ id: +i.dataset.pid, preco_centavos: paraCentavos(i.value) }));
  const retorno = $(".retorno", card);
  if (precos.some(p => p.preco_centavos === null)) return aviso(retorno, "Preço inválido. Use o formato 52,00.", true);
  btn.disabled = true;
  try {
    await api(`/api/admin/sabores/${card.dataset.id}`, "PUT", {
      nome: $(".nome", card).value, descricao: $(".desc", card).value,
      disponivel: $(".disp-ck", card).checked, precos,
    });
    aviso(retorno, "Salvo! Já vale no site.");
  } catch (e) { aviso(retorno, e.message, true); }
  finally { btn.disabled = false; }
}

// ----- balanço financeiro -----
const R = c => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const dm = iso => iso.slice(8, 10) + "/" + iso.slice(5, 7); // "2026-12-09" -> "09/12"

async function carregarBalanco() {
  try {
    const d = await api("/api/admin/balanco");
    const ref = d.referencia;
    const cartoes = [
      ["Hoje", dm(ref.hoje), d.dia],
      ["Esta semana", "desde " + dm(ref.semana), d.semana],
      ["Este mês", "desde " + dm(ref.mes), d.mes],
      ["Este ano", "desde " + dm(ref.ano), d.ano],
    ];
    $("#balanco").innerHTML = cartoes.map(([titulo, sub, x]) => {
      const medio = x.pedidos ? R(Math.round(x.total_centavos / x.pedidos)) : "-";
      return `<article class="card"><div class="row"><h3>${titulo}</h3><span class="badge x">${sub}</span></div>
        <div class="valor">${R(x.total_centavos)}</div>
        <p>${x.pedidos} ${x.pedidos === 1 ? "pedido" : "pedidos"} · ticket médio ${medio}</p></article>`;
    }).join("");
    $("#msgBal").innerHTML = "";
  } catch (e) { aviso($("#msgBal"), "Não foi possível carregar o balanço: " + e.message, true); }
}

// ----- novo sabor -----
function desenharNovo() {
  const tamanhos = $("#nTipo").value === "pizza" ? ["Média", "Grande", "Família"] : ["Unidade"];
  $("#nPrecos").className = "precos";
  $("#nPrecos").innerHTML = tamanhos.map(t => `<div><label class="lbl">${t === "Unidade" ? "Preço" : t} (R$)</label><input class="preco" data-tam="${t}" inputmode="decimal" placeholder="0,00"></div>`).join("");
}

async function adicionar() {
  const precos = $$("#nPrecos .preco").map(i => ({ tamanho: i.dataset.tam, preco_centavos: paraCentavos(i.value) }));
  if (precos.some(p => p.preco_centavos === null)) return aviso($("#msgNovo"), "Preencha todos os preços. Use o formato 52,00.", true);
  const btn = $("#adicionar"); btn.disabled = true;
  try {
    await api("/api/admin/sabores", "POST", { tipo: $("#nTipo").value, nome: $("#nNome").value, descricao: $("#nDesc").value, precos });
    aviso($("#msgNovo"), "Sabor adicionado!");
    $("#nNome").value = ""; $("#nDesc").value = ""; desenharNovo(); await carregar();
  } catch (e) { aviso($("#msgNovo"), e.message, true); }
  finally { btn.disabled = false; }
}

// ----- eventos -----
$("#entrar").addEventListener("click", entrar);
$("#senha").addEventListener("keydown", e => { if (e.key === "Enter") entrar(); });
$("#sair").addEventListener("click", sair);
$("#nTipo").addEventListener("change", desenharNovo);
$("#adicionar").addEventListener("click", adicionar);
$("#atualizarBal").addEventListener("click", carregarBalanco);
$("#listas").addEventListener("click", e => { if (e.target.classList.contains("salvar")) salvar(e.target.closest(".card"), e.target); });

if (senha) { $("#senha").value = senha; entrar(); } // sessão já aberta nesta aba