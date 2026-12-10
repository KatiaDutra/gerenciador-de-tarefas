// Desenha a tela a partir do estado: lista de tarefas, indicadores,
// categorias, abas e avisos. Este módulo não grava nada no banco.

import { estado } from "./estado.js";
import { escaparHtml, estaAtrasada, normalizarTexto } from "./utils.js";
import { atualizarDashboard } from "./dashboard.js";

const listaTarefas = document.getElementById("lista-tarefas");
const estadoVazio = document.getElementById("estado-vazio");
const listaCategorias = document.getElementById("lista-categorias");
const campoCategoria = document.getElementById("categoria");
const acoesCategoria = document.getElementById("acoes-categoria");
const formRenomearCategoria = document.getElementById("form-renomear-categoria");
const mensagemCategoria = document.getElementById("mensagem-categoria");
const botoesAba = document.querySelectorAll(".aba");
const painelTarefas = document.getElementById("painel-tarefas");
const painelEstatisticas = document.getElementById("painel-estatisticas");
const aviso = document.getElementById("aviso");

const NOMES_PRIORIDADE = { alta: "Alta", media: "Média", baixa: "Baixa" };
let temporizadorAviso = null;

// ---------- Avisos ----------

// Mostra uma mensagem de erro na parte de baixo da tela por alguns segundos.
// role="alert" no HTML faz o leitor de tela anunciar a mensagem.
export function mostrarAviso(texto) {
  aviso.textContent = texto;
  aviso.hidden = false;
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => {
    aviso.hidden = true;
  }, 6000);
}

// ---------- Tarefas ----------

function pesoPrioridade(prioridade) {
  if (prioridade === "alta") return 0;
  if (prioridade === "media") return 1;
  return 2;
}

function formatarData(dataISO) {
  const [ano, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}/${ano}`;
}

// Aplica a busca, os filtros e a ordenação escolhidos
function tarefasVisiveis() {
  const termo = normalizarTexto(estado.busca);

  const visiveis = estado.tarefas.filter((tarefa) => {
    const passaSituacao =
      estado.filtroSituacao === "todas" || tarefa.situacao === estado.filtroSituacao;
    const passaCategoria =
      !estado.filtroCategoria || tarefa.categoria === estado.filtroCategoria;
    const passaBusca = termo === "" || normalizarTexto(tarefa.descricao).includes(termo);
    return passaSituacao && passaCategoria && passaBusca;
  });

  if (estado.ordenacao === "prioridade") {
    visiveis.sort((a, b) => pesoPrioridade(a.prioridade) - pesoPrioridade(b.prioridade));
  } else if (estado.ordenacao === "prazo") {
    visiveis.sort((a, b) => a.prazo.localeCompare(b.prazo));
  } else {
    // "Mais recentes": o id é o momento da criação (Date.now()),
    // então o maior id é a tarefa criada por último
    visiveis.sort((a, b) => b.id - a.id);
  }

  return visiveis;
}

function criarCartaoTarefa(tarefa) {
  const cartao = document.createElement("article");
  cartao.className = "tarefa";
  cartao.classList.toggle("tarefa--concluida", tarefa.situacao === "concluida");
  cartao.classList.toggle("tarefa--atrasada", estaAtrasada(tarefa));

  // Textos digitados pelo usuário passam por escaparHtml (proteção contra XSS)
  cartao.innerHTML = `
    <h2 class="tarefa__descricao">${escaparHtml(tarefa.descricao)}</h2>
    <p class="tarefa__categoria">${escaparHtml(tarefa.categoria)}</p>
    <p class="tarefa__prioridade">Prioridade: ${NOMES_PRIORIDADE[tarefa.prioridade]}</p>
    <p class="tarefa__prazo">Prazo: ${formatarData(tarefa.prazo)}</p>
    <div class="tarefa__acoes">
      <button type="button" class="botao--editar" data-id="${tarefa.id}">Editar</button>
      <button type="button" class="botao--excluir" data-id="${tarefa.id}">Excluir</button>
      <button type="button" class="botao--concluir" data-id="${tarefa.id}">
        ${tarefa.situacao === "concluida" ? "Desfazer" : "Concluir"}
      </button>
    </div>
  `;
  return cartao;
}

export function exibirTarefas() {
  const visiveis = tarefasVisiveis();
  listaTarefas.replaceChildren(...visiveis.map(criarCartaoTarefa));
  mostrarEstadoVazio(visiveis.length);
}

// Explica por que a lista está vazia: sem tarefas, sem resultado na busca
// ou sem resultado nos filtros
function mostrarEstadoVazio(quantidadeExibida) {
  if (estado.tarefas.length === 0) {
    estadoVazio.textContent = "Nenhuma tarefa cadastrada. Adicione uma tarefa para começar!";
  } else if (estado.busca.trim() !== "") {
    const filtrosAtivos = estado.filtroSituacao !== "todas" || estado.filtroCategoria !== null;
    estadoVazio.textContent = `Nenhuma tarefa encontrada para "${estado.busca.trim()}"`
      + (filtrosAtivos ? " com os filtros escolhidos." : ".");
  } else {
    estadoVazio.textContent = "Nenhuma tarefa encontrada com os filtros escolhidos.";
  }
  estadoVazio.hidden = quantidadeExibida > 0;
}

export function mostrarMensagemLista(texto) {
  listaTarefas.replaceChildren();
  estadoVazio.textContent = texto;
  estadoVazio.hidden = false;
}

function atualizarIndicadores() {
  const total = estado.tarefas.length;
  const concluidas = estado.tarefas.filter((t) => t.situacao === "concluida").length;
  const percentual = total === 0 ? 0 : Math.round((concluidas / total) * 100);

  document.getElementById("total-tarefas").textContent = total;
  document.getElementById("pendentes-tarefas").textContent = total - concluidas;
  document.getElementById("concluidas-tarefas").textContent = concluidas;
  document.getElementById("atrasadas-tarefas").textContent = estado.tarefas.filter(estaAtrasada).length;
  document.getElementById("percentual-tarefas").textContent = percentual + "%";

  if (estado.aba === "estatisticas") {
    atualizarDashboard(estado.tarefas, estado.categorias);
  }
}

// ---------- Categorias ----------

// Cada categoria é um botão dentro de um item de lista,
// para funcionar com o teclado (Tab + Enter) e ser anunciada como botão
function criarItemCategoria(texto, valor) {
  const item = document.createElement("li");
  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "categoria";
  botao.textContent = texto;
  botao.dataset.categoria = valor;
  item.appendChild(botao);
  return item;
}

function criarOpcaoCategoria(texto, valor) {
  const opcao = document.createElement("option");
  opcao.value = valor;
  opcao.textContent = texto;
  return opcao;
}

// Monta a lista da barra lateral e as opções do formulário de tarefa
export function exibirCategorias() {
  listaCategorias.replaceChildren(
    criarItemCategoria("Todas", ""),
    ...estado.categorias.map((categoria) => criarItemCategoria(categoria, categoria))
  );
  campoCategoria.replaceChildren(
    criarOpcaoCategoria("Selecione", ""),
    ...estado.categorias.map((categoria) => criarOpcaoCategoria(categoria, categoria))
  );
  destacarCategoriaAtiva();
}

export function destacarCategoriaAtiva() {
  listaCategorias.querySelectorAll(".categoria").forEach((botao) => {
    const ativa = (botao.dataset.categoria || null) === estado.filtroCategoria;
    botao.classList.toggle("categoria--ativa", ativa);
    botao.setAttribute("aria-pressed", ativa);
  });

  // Renomear e Excluir só aparecem quando uma categoria está selecionada
  acoesCategoria.hidden = estado.filtroCategoria === null;
  formRenomearCategoria.hidden = true;
  mensagemCategoria.textContent = "";
}

// ---------- Abas ----------

export function mostrarAba(aba) {
  estado.aba = aba;
  botoesAba.forEach((botao) => {
    const ativa = botao.dataset.aba === aba;
    botao.classList.toggle("aba--ativa", ativa);
    botao.setAttribute("aria-selected", ativa);
  });
  painelTarefas.hidden = aba !== "tarefas";
  painelEstatisticas.hidden = aba !== "estatisticas";

  if (aba === "estatisticas") {
    atualizarDashboard(estado.tarefas, estado.categorias);
  }
}

// ---------- Tudo ----------

export function atualizarTela() {
  exibirCategorias();
  exibirTarefas();
  atualizarIndicadores();
}
