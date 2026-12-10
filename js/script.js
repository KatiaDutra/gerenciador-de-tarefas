import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.14.0/firebase-auth.js";
import { doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/12.14.0/firebase-firestore.js";
import { atualizarDashboard } from "./dashboard.js";
import { escaparHtml, dataLocal, estaAtrasada } from "./utils.js";
import { confirmar } from "./confirmacao.js";

const modal = document.getElementById("modal-tarefa");
const tituloModal = document.getElementById("modal-titulo");
const btnNovaTarefa = document.getElementById("btn-nova-tarefa");
const btnFecharModal = document.getElementById("btn-fechar-modal");
const formTarefa = document.getElementById("form-tarefa");

const campoDescricao = document.getElementById("descricao");
const campoCategoria = document.getElementById("categoria");
const campoPrioridade = document.getElementById("prioridade");
const campoPrazo = document.getElementById("prazo");

const listaTarefas = document.getElementById("lista-tarefas");
const estadoVazio = document.getElementById("estado-vazio");
const totalTarefasEl = document.getElementById("total-tarefas");
const pendentesTarefasEl = document.getElementById("pendentes-tarefas");
const concluidasTarefasEl = document.getElementById("concluidas-tarefas");

const botoesFiltroSituacao = document.querySelectorAll(".filtro-situacao");
const listaCategorias = document.getElementById("lista-categorias");
const formCategoria = document.getElementById("form-categoria");
const campoNovaCategoria = document.getElementById("nova-categoria");
const acoesCategoria = document.getElementById("acoes-categoria");
const btnRenomearCategoria = document.getElementById("btn-renomear-categoria");
const btnExcluirCategoria = document.getElementById("btn-excluir-categoria");
const formRenomearCategoria = document.getElementById("form-renomear-categoria");
const campoRenomearCategoria = document.getElementById("campo-renomear-categoria");
const btnCancelarRenomear = document.getElementById("btn-cancelar-renomear");
const mensagemCategoria = document.getElementById("mensagem-categoria");

const btnSalvarTarefa = document.getElementById("btn-salvar-tarefa");
const btnExcluirConcluidas = document.getElementById("btn-excluir-concluidas");
const selectOrdenacao = document.getElementById("select-ordenacao");

let idEmEdicao = null;
let elementoAntesDoModal = null;
let ordenacaoAtual = "criacao";

let tarefas = [];
let categorias = [];
let filtroSituacaoAtual = "todas";
let filtroCategoriaAtual = null;
let abaAtual = "tarefas";

const botoesAba = document.querySelectorAll(".aba");
const painelTarefas = document.getElementById("painel-tarefas");
const painelEstatisticas = document.getElementById("painel-estatisticas");
const aviso = document.getElementById("aviso");
let temporizadorAviso = null;

const CATEGORIAS_PADRAO = ["Trabalho", "Estudos", "Pessoal", "Saúde", "Casa"];
let usuarioId = null;

// Mostra uma mensagem de erro na parte de baixo da tela por alguns segundos.
// role="alert" no HTML faz o leitor de tela anunciar a mensagem.
function mostrarAviso(texto) {
  aviso.textContent = texto;
  aviso.hidden = false;
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => {
    aviso.hidden = true;
  }, 6000);
}

// Grava tarefas e categorias no Firestore. Devolve true se deu certo.
async function salvarDados() {
  if (!usuarioId) return false;
  try {
    await setDoc(doc(db, "usuarios", usuarioId), { tarefas, categorias });
    return true;
  } catch (erro) {
    console.error("Erro ao salvar no Firestore:", erro);
    mostrarAviso("Não foi possível salvar. Sua última alteração foi desfeita; verifique a conexão e tente de novo.");
    return false;
  }
}

function atualizarTela() {
  exibirCategorias();
  exibirTarefas();
  atualizarIndicadores();
}

// Toda alteração de dados passa por aqui: a mudança aparece na tela na hora
// e é gravada no Firestore. Se a gravação falhar, os dados e a tela voltam
// a ser como antes, para a tela nunca mostrar algo que não foi salvo.
async function alterarDados(alteracao) {
  const antes = structuredClone({ tarefas, categorias, filtroCategoriaAtual });

  alteracao();
  atualizarTela();

  const salvou = await salvarDados();
  if (!salvou) {
    tarefas = antes.tarefas;
    categorias = antes.categorias;
    filtroCategoriaAtual = antes.filtroCategoriaAtual;
    atualizarTela();
  }
  return salvou;
}

async function carregarDados() {
  const documento = await getDoc(doc(db, "usuarios", usuarioId));
  if (documento.exists()) {
    const dados = documento.data();
    tarefas = dados.tarefas || [];
    categorias = dados.categorias || [...CATEGORIAS_PADRAO];
  } else {
    tarefas = [];
    categorias = [...CATEGORIAS_PADRAO];
  }
}

function mostrarAba(aba) {
  abaAtual = aba;
  botoesAba.forEach((b) => {
    const ativa = b.dataset.aba === aba;
    b.classList.toggle("aba--ativa", ativa);
    b.setAttribute("aria-selected", ativa);
  });
  painelTarefas.hidden = aba !== "tarefas";
  painelEstatisticas.hidden = aba !== "estatisticas";

  if (aba === "estatisticas") {
    atualizarDashboard(tarefas, categorias);
  }
}

function limparTela() {
  mostrarAba("tarefas");
  tarefas = [];
  categorias = [...CATEGORIAS_PADRAO];
  filtroCategoriaAtual = null;
  fecharModal();
  exibirCategorias();
  exibirTarefas();
  atualizarIndicadores();
}

function pesoPrioridade(prioridade) {
  if (prioridade === "alta") return 0;
  if (prioridade === "media") return 1;
  return 2;
}

function formatarData(dataISO) {
  const [ano, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}/${ano}`;
}

function exibirCategorias() {
  listaCategorias.innerHTML = "";
  campoCategoria.innerHTML = '<option value="">Selecione</option>';

  listaCategorias.appendChild(criarItemCategoria("Todas", ""));

  categorias.forEach((categoria) => {
    listaCategorias.appendChild(criarItemCategoria(categoria, categoria));

    const opcao = document.createElement("option");
    opcao.value = categoria;
    opcao.textContent = categoria;
    campoCategoria.appendChild(opcao);
  });

  destacarCategoriaAtiva();
}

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

function destacarCategoriaAtiva() {
  listaCategorias.querySelectorAll(".categoria").forEach((botao) => {
    const ativa = (botao.dataset.categoria || null) === filtroCategoriaAtual;
    botao.classList.toggle("categoria--ativa", ativa);
    botao.setAttribute("aria-pressed", ativa);
  });

  // Renomear e Excluir só aparecem quando uma categoria está selecionada
  acoesCategoria.hidden = filtroCategoriaAtual === null;
  formRenomearCategoria.hidden = true;
  mensagemCategoria.textContent = "";
}

// Compara nomes sem diferenciar maiúsculas de minúsculas ("casa" = "Casa")
function categoriaExiste(nome, ignorar = null) {
  return categorias.some(
    (categoria) => categoria !== ignorar && categoria.toLowerCase() === nome.toLowerCase()
  );
}

function renomearCategoria(nomeAtual, nomeNovo) {
  alterarDados(() => {
    categorias = categorias.map((categoria) => (categoria === nomeAtual ? nomeNovo : categoria));

    // As tarefas guardam o nome da categoria, então elas também mudam
    tarefas.forEach((tarefa) => {
      if (tarefa.categoria === nomeAtual) tarefa.categoria = nomeNovo;
    });

    filtroCategoriaAtual = nomeNovo;
  });
}

async function excluirCategoria(nome) {
  const emUso = tarefas.filter((tarefa) => tarefa.categoria === nome).length;

  // Não apaga uma categoria em uso, para nenhuma tarefa ficar sem categoria
  if (emUso > 0) {
    mensagemCategoria.textContent =
      `"${nome}" tem ${emUso} tarefa(s). Mude a categoria delas antes de excluir.`;
    return;
  }

  const confirmou = await confirmar(`A categoria "${nome}" será excluída.`, {
    titulo: "Excluir categoria?"
  });
  if (!confirmou) return;

  alterarDados(() => {
    categorias = categorias.filter((categoria) => categoria !== nome);
    filtroCategoriaAtual = null;
  });
}

function exibirTarefas() {
  let tarefasFiltradas = tarefas.filter((tarefa) => {
    const passaSituacao =
      filtroSituacaoAtual === "todas" || tarefa.situacao === filtroSituacaoAtual;
    const passaCategoria =
      !filtroCategoriaAtual || tarefa.categoria === filtroCategoriaAtual;
    return passaSituacao && passaCategoria;
  });

  if (ordenacaoAtual === "prioridade") {
    tarefasFiltradas.sort((a, b) => pesoPrioridade(a.prioridade) - pesoPrioridade(b.prioridade));
  } else if (ordenacaoAtual === "prazo") {
    tarefasFiltradas.sort((a, b) => a.prazo.localeCompare(b.prazo));
  } else {
    // "Mais recentes": o id é o momento da criação (Date.now()),
    // então o maior id é a tarefa criada por último
    tarefasFiltradas.sort((a, b) => b.id - a.id);
  }

  listaTarefas.innerHTML = "";

  tarefasFiltradas.forEach((tarefa) => {
    const card = document.createElement("article");
    card.className = "tarefa";
    if (tarefa.situacao === "concluida") {
      card.classList.add("tarefa--concluida");
    }

    if (estaAtrasada(tarefa)) {
      card.classList.add("tarefa--atrasada");
    }

    card.innerHTML = `
      <h2 class="tarefa__descricao">${escaparHtml(tarefa.descricao)}</h2>
      <p class="tarefa__categoria">${escaparHtml(tarefa.categoria)}</p>
      <p class="tarefa__prioridade">Prioridade: ${{ alta: "Alta", media: "Média", baixa: "Baixa" }[tarefa.prioridade]}</p>
      <p class="tarefa__prazo">Prazo: ${formatarData(tarefa.prazo)}</p>
      <div class="tarefa__acoes">
        <button class="botao--editar" data-id="${tarefa.id}">Editar</button>
        <button class="botao--excluir" data-id="${tarefa.id}">Excluir</button>
        <button class="botao--concluir" data-id="${tarefa.id}">
          ${tarefa.situacao === "concluida" ? "Desfazer" : "Concluir"}
        </button>
      </div>
    `;

    listaTarefas.appendChild(card);
  });

  mostrarEstadoVazio(tarefasFiltradas.length);
}

// Explica por que a lista está vazia: sem tarefas ou sem resultado no filtro
function mostrarEstadoVazio(quantidadeExibida) {
  if (tarefas.length === 0) {
    estadoVazio.textContent = "Nenhuma tarefa cadastrada. Adicione uma tarefa para começar!";
  } else {
    estadoVazio.textContent = "Nenhuma tarefa encontrada com os filtros escolhidos.";
  }
  estadoVazio.hidden = quantidadeExibida > 0;
}

function atualizarIndicadores() {
  const total = tarefas.length;
  const concluidas = tarefas.filter((t) => t.situacao === "concluida").length;
  const pendentes = total - concluidas;
  const percentual = total === 0 ? 0 : Math.round((concluidas / total) * 100);
  const atrasadas = tarefas.filter(estaAtrasada).length;

  totalTarefasEl.textContent = total;
  pendentesTarefasEl.textContent = pendentes;
  concluidasTarefasEl.textContent = concluidas;
  document.getElementById("percentual-tarefas").textContent = percentual + "%";
  document.getElementById("atrasadas-tarefas").textContent = atrasadas;

  if (abaAtual === "estatisticas") {
    atualizarDashboard(tarefas, categorias);
  }
}

// Lê os campos do formulário de tarefa
function lerFormulario() {
  return {
    descricao: campoDescricao.value.trim(),
    categoria: campoCategoria.value,
    prioridade: campoPrioridade.value,
    prazo: campoPrazo.value
  };
}

function adicionarTarefa(dados) {
  alterarDados(() => {
    tarefas.push({ id: Date.now(), ...dados, situacao: "pendente" });
  });
}

function atualizarTarefa(id, dados) {
  alterarDados(() => {
    const tarefa = tarefas.find((t) => t.id === id);
    if (tarefa) Object.assign(tarefa, dados);
  });
}

async function excluirTarefa(id) {
  const tarefa = tarefas.find((t) => t.id === id);
  if (!tarefa) return;

  const confirmou = await confirmar(`"${tarefa.descricao}" será excluída. Essa ação não pode ser desfeita.`, {
    titulo: "Excluir tarefa?"
  });
  if (!confirmou) return;

  alterarDados(() => {
    tarefas = tarefas.filter((t) => t.id !== id);
  });
}

function alternarConclusao(id) {
  alterarDados(() => {
    const tarefa = tarefas.find((t) => t.id === id);
    if (!tarefa) return;

    if (tarefa.situacao === "concluida") {
      tarefa.situacao = "pendente";
      delete tarefa.concluidaEm;
    } else {
      tarefa.situacao = "concluida";
      tarefa.concluidaEm = dataLocal();
    }
  });
}

function entrarModoEdicao(id) {
  const tarefa = tarefas.find((t) => t.id === id);
  if (!tarefa) return;

  idEmEdicao = id;

  campoDescricao.value = tarefa.descricao;
  campoCategoria.value = tarefa.categoria;
  campoPrioridade.value = tarefa.prioridade;
  campoPrazo.value = tarefa.prazo;

  abrirModal("edicao");
}

function limparErros() {
  document.querySelectorAll("#form-tarefa .erro").forEach((erro) => {
    erro.textContent = "";
  });
}

function validarFormulario() {
  let valido = true;

  limparErros();

  if (campoDescricao.value.trim() === "") {
    document.getElementById("erro-descricao").textContent = "Informe uma descrição.";
    valido = false;
  }
  if (campoCategoria.value === "") {
    document.getElementById("erro-categoria").textContent = "Selecione uma categoria.";
    valido = false;
  }
  if (campoPrioridade.value === "") {
    document.getElementById("erro-prioridade").textContent = "Selecione a prioridade.";
    valido = false;
  }
  if (campoPrazo.value === "") {
    document.getElementById("erro-prazo").textContent = "Informe a data de conclusão.";
    valido = false;
  }

  return valido;
}

// Abre o modal no modo "nova" ou "edicao" e leva o foco para o primeiro campo.
// Guarda o elemento que estava em foco para devolvê-lo ao fechar.
function abrirModal(modo) {
  const editando = modo === "edicao";
  tituloModal.textContent = editando ? "Editar tarefa" : "Nova tarefa";
  btnSalvarTarefa.textContent = editando ? "Salvar alterações" : "Adicionar tarefa";

  elementoAntesDoModal = document.activeElement;
  modal.hidden = false;
  campoDescricao.focus();
}

// Fecha o modal e deixa o formulário pronto para uma nova tarefa
function fecharModal() {
  modal.hidden = true;
  formTarefa.reset();
  limparErros();
  idEmEdicao = null;

  // Devolve o foco ao botão que abriu o modal, se ele ainda estiver na tela
  if (elementoAntesDoModal && document.body.contains(elementoAntesDoModal)) {
    elementoAntesDoModal.focus();
  }
  elementoAntesDoModal = null;
}

btnNovaTarefa.addEventListener("click", () => abrirModal("nova"));

btnFecharModal.addEventListener("click", fecharModal);

// Fecha ao clicar no fundo escuro, fora da caixa do formulário
modal.addEventListener("click", (evento) => {
  if (evento.target === modal) fecharModal();
});

// Fecha com a tecla Esc
document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape" && !modal.hidden) fecharModal();
});

formTarefa.addEventListener("submit", (evento) => {
  evento.preventDefault();
  if (!validarFormulario()) return;

  const dados = lerFormulario();
  if (idEmEdicao) {
    atualizarTarefa(idEmEdicao, dados);
  } else {
    adicionarTarefa(dados);
  }

  fecharModal();
});

listaTarefas.addEventListener("click", (evento) => {
  const id = Number(evento.target.dataset.id);

  if (evento.target.classList.contains("botao--excluir")) {
    excluirTarefa(id);
  }
  if (evento.target.classList.contains("botao--concluir")) {
    alternarConclusao(id);
  }
  if (evento.target.classList.contains("botao--editar")) {
    entrarModoEdicao(id);
  }
});

btnExcluirConcluidas.addEventListener("click", async () => {
  const quantidadeConcluidas = tarefas.filter((t) => t.situacao === "concluida").length;
  if (quantidadeConcluidas === 0) return;

  const confirmou = await confirmar(
    `${quantidadeConcluidas} tarefa(s) concluída(s) serão excluídas. Essa ação não pode ser desfeita.`,
    { titulo: "Excluir concluídas?", textoConfirmar: "Excluir todas" }
  );
  if (!confirmou) return;

  alterarDados(() => {
    tarefas = tarefas.filter((t) => t.situacao !== "concluida");
  });
});

botoesFiltroSituacao.forEach((botao) => {
  botao.addEventListener("click", () => {
    filtroSituacaoAtual = botao.dataset.filtro;
    mostrarAba("tarefas");
    botoesFiltroSituacao.forEach((b) => {
      const ativo = b === botao;
      b.classList.toggle("filtro-situacao--ativo", ativo);
      b.setAttribute("aria-pressed", ativo);
    });
    exibirTarefas();
  });
});

listaCategorias.addEventListener("click", (evento) => {
  const botao = evento.target.closest(".categoria");
  if (!botao) return;

  const categoriaClicada = botao.dataset.categoria || null;

  if (filtroCategoriaAtual === categoriaClicada) {
    filtroCategoriaAtual = null;
  } else {
    filtroCategoriaAtual = categoriaClicada;
  }

  destacarCategoriaAtiva();
  mostrarAba("tarefas");
  exibirTarefas();
});

formCategoria.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const novaCategoria = campoNovaCategoria.value.trim();

  if (novaCategoria === "" || categoriaExiste(novaCategoria)) {
    campoNovaCategoria.value = "";
    return;
  }

  alterarDados(() => {
    categorias.push(novaCategoria);
  });

  campoNovaCategoria.value = "";
});

btnRenomearCategoria.addEventListener("click", () => {
  acoesCategoria.hidden = true;
  formRenomearCategoria.hidden = false;
  mensagemCategoria.textContent = "";
  campoRenomearCategoria.value = filtroCategoriaAtual;
  campoRenomearCategoria.focus();
  campoRenomearCategoria.select();
});

btnCancelarRenomear.addEventListener("click", () => {
  destacarCategoriaAtiva();
  btnRenomearCategoria.focus();
});

formRenomearCategoria.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const nomeAtual = filtroCategoriaAtual;
  const nomeNovo = campoRenomearCategoria.value.trim();

  if (nomeNovo === "") {
    mensagemCategoria.textContent = "Informe o novo nome.";
    return;
  }
  if (categoriaExiste(nomeNovo, nomeAtual)) {
    mensagemCategoria.textContent = `Já existe a categoria "${nomeNovo}".`;
    return;
  }

  renomearCategoria(nomeAtual, nomeNovo);
});

btnExcluirCategoria.addEventListener("click", () => {
  excluirCategoria(filtroCategoriaAtual);
});

selectOrdenacao.addEventListener("change", () => {
  ordenacaoAtual = selectOrdenacao.value;
  mostrarAba("tarefas");
  exibirTarefas();
});

botoesAba.forEach((botao) => {
  botao.addEventListener("click", () => mostrarAba(botao.dataset.aba));
});

onAuthStateChanged(auth, async (usuario) => {
  if (!usuario) {
    usuarioId = null;
    limparTela();
    return;
  }

  usuarioId = usuario.uid;
  listaTarefas.innerHTML = "";
  estadoVazio.textContent = "Carregando suas tarefas...";
  estadoVazio.hidden = false;

  try {
    await carregarDados();
  } catch (erro) {
    console.error("Erro ao carregar do Firestore:", erro);
    estadoVazio.textContent = "Não foi possível carregar suas tarefas. Recarregue a página.";
    return;
  }

  exibirCategorias();
  exibirTarefas();
  atualizarIndicadores();
});