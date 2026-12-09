// ===== Estado da tela =====
let CARDAPIO = [];   // sabores vindos da API
let TAXA = 0;        // taxa de entrega (centavos), só para MOSTRAR; o servidor recalcula
let carrinho = [];   // { preco_id, nome, tamanho, preco_centavos, quantidade, observacao }

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const R = c => "R$ " + (c / 100).toFixed(2).replace(".", ",");               // centavos -> "R$ 12,34"
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); // evita HTML injetado
const INFO_TAM = { "Média": "6 fatias · 25 cm · serve 1 a 2", "Grande": "8 fatias · 35 cm · serve 2 a 3", "Família": "12 fatias · 40 cm · serve 3 a 4" };

// ===== Cardápio =====
function cardHtml(s) {
  const a = s.disponivel;
  const padrao = s.precos.length > 1 ? 1 : 0; // pizza começa no tamanho Grande
  const opcoes = s.precos.map((p, k) => `<label><input type="radio" name="s${s.id}" value="${p.id}" data-c="${p.preco_centavos}"${k === padrao ? " checked" : ""}><span class="t"><b>${esc(p.tamanho)}</b><small>${INFO_TAM[p.tamanho] || ""}</small></span><span class="p">${R(p.preco_centavos)}</span></label>`).join("");
  return `<article class="card${a ? "" : " off"}" data-id="${s.id}"><div class="row"><h3>${esc(s.nome)}</h3><span class="badge${a ? "" : " x"}">${a ? "Disponível" : "Esgotado"}</span></div><p>${esc(s.descricao)}</p>
<fieldset class="sz" ${a ? "" : "disabled"}><legend class="lbl">${s.tipo === "pizza" ? "Escolha o tamanho" : "Opção"}</legend>${opcoes}</fieldset>
<div class="row"><span class="lbl" style="margin:0">Quantidade</span><div class="qty"><button aria-label="Diminuir">−</button><span>1</span><button aria-label="Aumentar">+</button></div></div>
${s.tipo === "bebida" ? "" : `<div><label class="lbl">Observações</label><input class="obs" maxlength="100" placeholder="${s.tipo === "combo" ? "Sabores e refrigerante" : "Ex.: sem cebola"}" ${a ? "" : "disabled"}></div>`}
<button class="btn add" ${a ? "" : "disabled"}>${a ? "Adicionar" : "Esgotado hoje"}</button></article>`;
}

// Atualiza o texto do botão "Adicionar · R$ xx" conforme tamanho e quantidade
function upd(c) {
  const r = $("input[type=radio]:checked", c), q = +$(".qty span", c).textContent;
  $(".add", c).textContent = "Adicionar · " + R(+r.dataset.c * q);
}

function lista(tab) {
  const tipo = { pizzas: "pizza", bebidas: "bebida", combos: "combo" }[tab];
  $("#lista").innerHTML = CARDAPIO.filter(s => s.tipo === tipo).map(cardHtml).join("");
  $$("#lista .card:not(.off)").forEach(upd);
}

async function carregarCardapio() {
  try {
    const r = await fetch("/api/sabores");
    if (!r.ok) throw new Error("erro " + r.status);
    const d = await r.json();
    CARDAPIO = d.sabores; TAXA = d.taxa_entrega_centavos;
    lista($(".tab.on").dataset.tab);
    renderCarrinho();
  } catch (e) {
    $("#lista").innerHTML = "<p>Não foi possível carregar o cardápio (" + esc(e.message) + "). Confira se o servidor e o MySQL estão rodando.</p>";
  }
}

$("#lista").addEventListener("change", e => { const c = e.target.closest(".card:not(.off)"); if (c) upd(c); });

// ===== Carrinho =====
function adicionar(btn) {
  const c = btn.closest(".card"), s = CARDAPIO.find(x => x.id === +c.dataset.id);
  const r = $("input[type=radio]:checked", c), p = s.precos.find(x => x.id === +r.value);
  const q = +$(".qty span", c).textContent, obs = ($(".obs", c)?.value.trim() || "");
  const igual = carrinho.find(i => i.preco_id === p.id && i.observacao === obs); // mesmo item: soma
  if (igual) igual.quantidade = Math.min(20, igual.quantidade + q);
  else carrinho.push({ preco_id: p.id, nome: s.nome, tamanho: p.tamanho, preco_centavos: p.preco_centavos, quantidade: q, observacao: obs, combo: s.tipo === "combo" });
  renderCarrinho();
  upd(c);                      // o botão do card volta ao normal (quando o cliente voltar ao cardápio)
  location.hash = "#carrinho"; // vai direto para o carrinho (o go() troca a tela)
}

function renderCarrinho() {
  const entrega = $("input[name=rec]:checked").value === "e";
  $("#end").style.display = entrega ? "" : "none";
  $("#pagto").style.display = entrega ? "" : "none";

  $("#itensCarrinho").innerHTML = carrinho.length ? carrinho.map((it, i) => `<div class="it"><div><b>${esc(it.nome)}</b>${it.tamanho === "Unidade" ? "" : " · " + esc(it.tamanho)} · ${R(it.preco_centavos * it.quantidade)}${it.combo ? `<input class="obs-combo" data-obs="${i}" maxlength="100" value="${esc(it.observacao)}" placeholder="Sabores: ex. calabresa + Guaraná 2 L" aria-label="Sabores do combo">` : `<small>${it.observacao ? "Obs.: " + esc(it.observacao) : "Sem observações"}</small>`}</div><div class="qty"><button data-cart="${i}" data-d="-1" aria-label="Diminuir">−</button><span>${it.quantidade}</span><button data-cart="${i}" data-d="1" aria-label="Aumentar">+</button></div></div>`).join("") : "<p>Seu carrinho está vazio.</p>";

  const sub = carrinho.reduce((t, i) => t + i.preco_centavos * i.quantidade, 0);
  const taxa = entrega && carrinho.length ? TAXA : 0;
  $("#sub").textContent = R(sub); $("#taxa").textContent = R(taxa); $("#tot").textContent = R(sub + taxa);
  $("#cnt").textContent = carrinho.reduce((t, i) => t + i.quantidade, 0);

  // Novo pedido começando: o botão volta a ser vermelho "Enviar pedido"
  if (carrinho.length && $("#enviar").classList.contains("g")) { botaoEnviado(false); $("#msgPedido").innerHTML = ""; }
}

function mudarQtd(i, d) {
  carrinho[i].quantidade = Math.min(20, carrinho[i].quantidade + d);
  if (carrinho[i].quantidade < 1) carrinho.splice(i, 1);
  renderCarrinho();
}

// Botão do banner: coloca a promoção (que é um item "combo" do cardápio) no carrinho
function adicionarCombo(nome) {
  const c = CARDAPIO.find(x => x.tipo === "combo" && x.nome === nome);
  if (!c || !c.disponivel) return false;
  const p = c.precos[0];
  if (!carrinho.some(i => i.preco_id === p.id)) // se já está no carrinho, não duplica
    carrinho.push({ preco_id: p.id, nome: c.nome, tamanho: p.tamanho, preco_centavos: p.preco_centavos, quantidade: 1, observacao: "", combo: true });
  renderCarrinho();
  return true;
}

function mensagem(html, erro) { $("#msgPedido").innerHTML = `<div class="msg${erro ? " erro" : ""}">${html}</div>`; }

// "100,00" ou "100.5" -> centavos (inteiro). Retorna null se for inválido.
function paraCentavos(texto) {
  let t = String(texto).trim();
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  const n = Number(t);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : null;
}

// Mostra só o que faz sentido para a forma de pagamento escolhida
function atualizarPagamento() {
  const pg = $("input[name=pg]:checked")?.value;
  $("#pgPix").hidden = pg !== "pix";
  $("#pgCartao").hidden = pg !== "cartao";
  $("#pgDin").hidden = pg !== "dinheiro";
  $("#trocoCampo").hidden = $("input[name=troco]:checked")?.value !== "s";
}

async function enviarPedido() {
  if (!carrinho.length) return mensagem("Seu carrinho está vazio.", true);
  if (carrinho.some(i => i.combo && !i.observacao.trim())) return mensagem("Informe os sabores do combo no campo do item.", true);
  const pg = $("input[name=pg]:checked")?.value || null;
  let troco = null; // centavos que o cliente vai entregar, só se pagar em dinheiro e precisar de troco
  if (pg === "dinheiro" && $("input[name=troco]:checked")?.value === "s") {
    troco = paraCentavos($("#trocoValor").value);
    if (troco === null) return mensagem("Informe com quanto vai pagar para levarmos o troco (ex.: 100,00).", true);
  }
  const corpo = {
    nome: $("#nome").value, telefone: $("#tel").value,
    tipo: $("input[name=rec]:checked").value === "e" ? "entrega" : "retirada",
    rua: $("#rua").value, numero: $("#numero").value, bairro: $("#bairro").value, complemento: $("#compl").value,
    // Só mandamos o id do preço e a quantidade. O valor em dinheiro NÃO é enviado.
    pagamento: pg, troco_para_centavos: troco,
    itens: carrinho.map(i => ({ preco_id: i.preco_id, quantidade: i.quantidade, observacao: i.observacao })),
  };
  const btn = $("#enviar"); btn.disabled = true;
  let enviado = false;
  try {
    const r = await fetch("/api/pedidos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
    const d = await r.json();
    if (!r.ok) return mensagem(esc(d.erro || "Erro ao enviar o pedido."), true);
    carrinho = []; renderCarrinho();
    enviado = true; botaoEnviado(true);
    mensagem(
      `Pedido ${num(d.pedido_id)} recebido pela pizzaria! Total: ${R(d.total_centavos)}.` +
      (d.whatsapp_link
        ? `<br><a class="btn g" target="_blank" rel="noopener" style="margin-top:10px" href="${esc(d.whatsapp_link)}">Receber confirmação no meu WhatsApp</a>`
        : "")
    );
  } catch {
    mensagem("Sem conexão com o servidor.", true);
  } finally { if (!enviado) btn.disabled = false; } // enviado: o botão fica travado até um novo pedido
}

// Botão do carrinho: vermelho "Enviar pedido" antes; verde "Pedido enviado" depois de finalizar
function botaoEnviado(sim) {
  const b = $("#enviar");
  b.classList.toggle("g", sim);
  b.textContent = sim ? "Pedido enviado" : "Enviar pedido";
  b.disabled = sim;
}

// ===== Cozinha e entregas (área protegida por senha) =====
let PEDIDOS = [];   // painel da cozinha (sem telefone e sem endereço)
let ENTREGAS = [];  // tela do entregador (nome, endereço e total)
const STATUS = { novo: "Novo", em_preparo: "Em preparo", pronto: "Pronto", entregue: "Entregue", retirado: "Retirado" };
const num = id => "#" + String(id).padStart(4, "0");

// Chama a API mandando a senha no header. A senha fica só na aba (sessionStorage).
async function api(url, opcoes = {}) {
  let senha = sessionStorage.getItem("senha");
  if (!senha) senha = prompt("Senha da cozinha:");
  if (!senha) throw new Error("Acesso cancelado.");
  const r = await fetch(url, { ...opcoes, headers: { "Content-Type": "application/json", "x-senha": senha } });
  if (r.status === 401) { sessionStorage.removeItem("senha"); throw new Error("Senha incorreta."); }
  sessionStorage.setItem("senha", senha);
  const d = await r.json();
  if (!r.ok) throw new Error(d.erro || "Erro.");
  return d;
}

async function carregarStaff() {
  try { PEDIDOS = await api("/api/cozinha/pedidos"); ENTREGAS = await api("/api/cozinha/entregas"); renderCozinha(); renderEntregas(); }
  catch (e) { alert(e.message); location.hash = "#cardapio"; }
}

function rotuloBotao(p) {
  if (p.status === "novo") return "Iniciar preparo";
  if (p.status === "em_preparo") return "OK, pronto";
  return "Cliente retirou";
}

// Linha de pagamento: o entregador vê se o Pix já foi pago, ou se é dinheiro (com ou sem troco)
function pagLinha(p) {
  if (p.tipo === "retirada" || !p.forma_pagamento) return "";
  let txt, cls;
  if (p.forma_pagamento === "pix") { txt = p.pago ? "Pix: já pago" : "Pix: pagamento ainda não confirmado"; cls = p.pago ? "ok" : "pend"; }
  else if (p.forma_pagamento === "cartao") { txt = "Cartão na entrega"; cls = "cartao"; }
  else if (p.troco_para_centavos) {
    const devolver = p.total_centavos ? ` (devolver ${R(p.troco_para_centavos - p.total_centavos)})` : "";
    txt = `Dinheiro: troco para ${R(p.troco_para_centavos)}${devolver}`; cls = "din";
  } else { txt = "Dinheiro: sem troco"; cls = "din"; }
  return `<span class="pag ${cls}">${esc(txt)}</span>`;
}
const botaoPix = p => p.tipo === "entrega" && p.forma_pagamento === "pix" && !p.pago ? `<button class="btn o" data-pago="${p.id}">Confirmar Pix recebido</button>` : "";

function cardCozinha(p) {
  const fin = !["novo", "em_preparo"].includes(p.status);
  const itens = p.itens.map(i => `<dl><dt>Sabor</dt><dd>${esc(i.nome_sabor)}</dd>${i.tamanho === "Unidade" ? "" : `<dt>Tamanho</dt><dd>${esc(i.tamanho)}</dd>`}<dt>Quantidade</dt><dd>${i.quantidade}</dd>${i.observacao ? `<dt>Obs.</dt><dd>${esc(i.observacao)}</dd>` : ""}</dl>`).join("<hr>");
  // Entrega pronta é finalizada na aba "Entregas"; retirada pronta, aqui
  const botao = p.proximo && !(p.status === "pronto" && p.tipo === "entrega") ? `<button class="btn g" data-avancar="${p.id}">${rotuloBotao(p)}</button>` : "";
  return `<div class="card ord${fin ? " fin" : ""}"><div class="row"><b class="num">Pedido ${num(p.id)}</b><span class="badge${p.tipo === "retirada" ? " x" : ""}">${p.tipo === "entrega" ? "Entrega" : "Retirada"}</span></div><p>${esc(p.hora)} · ${esc(p.nome)} · ${STATUS[p.status]}</p>${pagLinha(p)}${itens}${botaoPix(p)}${botao}</div>`;
}

function renderCozinha() {
  const fazer = PEDIDOS.filter(p => ["novo", "em_preparo"].includes(p.status)), feitos = PEDIDOS.filter(p => !["novo", "em_preparo"].includes(p.status));
  $("#fazer").innerHTML = fazer.map(cardCozinha).join(""); $("#feitos").innerHTML = feitos.map(cardCozinha).join("");
  $("#nFazer").textContent = fazer.length; $("#nFeitos").textContent = feitos.length;
  filtrar();
}

function filtrar() {
  const t = $("#busca").value.trim().toLowerCase();
  $$("#fazer .card, #feitos .card").forEach(c => c.style.display = c.textContent.toLowerCase().includes(t) ? "" : "none");
}

function renderEntregas() {
  $("#dataHoje").textContent = new Date().toLocaleDateString("pt-BR", { weekday: "short", day: "numeric", month: "short" });
  const ORDEM = { pronto: 0, em_preparo: 1, novo: 2, entregue: 3 };
  const ent = [...ENTREGAS].sort((a, b) => ORDEM[a.status] - ORDEM[b.status] || a.id - b.id);
  $("#listaEntregas").innerHTML = ent.length ? ent.map((p, i) => {
    const fin = p.status === "entregue";
    const acao = fin ? '<button class="btn g" disabled>Entregue</button>' : p.status === "pronto" ? `<button class="btn g" data-avancar="${p.id}">Entregar</button>` : `<span class="badge x">${STATUS[p.status]}</span>`;
    return `<div class="card dl${fin ? " fin" : p.status === "pronto" ? " urg" : ""}"><span class="n">${fin ? "✓" : i + 1}</span><div class="bd">${p.status === "pronto" ? '<span class="badge hot" style="align-self:flex-start">Entregar agora</span>' : ""}<b>${esc(p.nome)}</b><span>${esc(p.endereco)}</span><span class="badge x" style="align-self:flex-start">Total ${R(p.total_centavos)}</span>${pagLinha(p)}</div>${acao}</div>`;
  }).join("") : "<p style='text-align:center'>Nenhuma entrega pronta por enquanto.</p>";
}

async function confirmarPix(id) {
  try { await api(`/api/cozinha/pedidos/${id}/pago`, { method: "PATCH" }); await carregarStaff(); }
  catch (e) { alert(e.message); }
}

async function avancar(id) {
  try { await api(`/api/cozinha/pedidos/${id}/avancar`, { method: "PATCH" }); await carregarStaff(); }
  catch (e) { alert(e.message); }
}

// ===== Navegação, banner e eventos =====
let irParaMenu = false; // true quando o clique veio de um link "ir ao cardápio"
const V = ["cardapio", "carrinho", "cozinha", "entregas"];
function go() {
  let h = location.hash.slice(1); if (!V.includes(h)) h = "cardapio";
  V.forEach(v => $("#" + v).classList.toggle("on", v === h));
  const staff = h === "cozinha" || h === "entregas";
  document.body.dataset.mode = staff ? "staff" : "client";
  if (h === "cardapio" && irParaMenu) $("#cardapio .ttl").scrollIntoView(); else scrollTo(0, 0);
  irParaMenu = false;
  if (staff) carregarStaff();
}
addEventListener("hashchange", go);

let si = 0; const S = $$(".sl");
function slide(d) { S[si].classList.remove("on"); si = (si + d + S.length) % S.length; S[si].classList.add("on"); }
setInterval(() => slide(1), 6000);
setInterval(() => { if (document.body.dataset.mode === "staff" && !document.hidden) carregarStaff(); }, 15000); // atualiza sozinho

document.addEventListener("click", e => {
  const t = e.target;
  if (t.dataset.sl) slide(+t.dataset.sl);
  if (t.dataset.tab) { $$(".tab").forEach(b => b.classList.toggle("on", b === t)); lista(t.dataset.tab); }
  if (t.tagName === "BUTTON" && t.closest("#lista .qty")) {   // quantidade no cardápio
    const s = $("span", t.parentNode);
    s.textContent = Math.min(20, Math.max(1, +s.textContent + (t.textContent === "+" ? 1 : -1)));
    upd(t.closest(".card"));
  }
  if (t.classList.contains("add")) adicionar(t);
  if (t.dataset.combo && !adicionarCombo(t.dataset.combo)) { e.preventDefault(); alert("Promoção indisponível no momento."); }
  if (t.dataset.cart !== undefined) mudarQtd(+t.dataset.cart, +t.dataset.d);
  if (t.dataset.avancar) avancar(+t.dataset.avancar);
  if (t.dataset.pago) confirmarPix(+t.dataset.pago);
  if (t.dataset.menu !== undefined) {
    if (!location.hash || location.hash === "#cardapio") { e.preventDefault(); $("#cardapio .ttl").scrollIntoView({ behavior: "smooth" }); }
    else irParaMenu = true; // vem de outra tela: go() rola até o cardápio
  }
});
$$("input[name=rec]").forEach(r => r.addEventListener("change", renderCarrinho));
$$("input[name=pg], input[name=troco]").forEach(r => r.addEventListener("change", atualizarPagamento));
// Texto digitado nos sabores do combo (dentro do carrinho)
document.addEventListener("input", e => { if (e.target.dataset.obs !== undefined) carrinho[+e.target.dataset.obs].observacao = e.target.value; });
$("#enviar").addEventListener("click", enviarPedido);
$("#busca").addEventListener("input", filtrar);

carregarCardapio();
go();