// Janela (modal) de criar e editar tarefa: abrir, fechar, validar e enviar.

import { adicionarTarefa, atualizarTarefa, buscarTarefa } from "./tarefas.js";

const modal = document.getElementById("modal-tarefa");
const tituloModal = document.getElementById("modal-titulo");
const formTarefa = document.getElementById("form-tarefa");
const btnSalvar = document.getElementById("btn-salvar-tarefa");
const btnNovaTarefa = document.getElementById("btn-nova-tarefa");
const btnFechar = document.getElementById("btn-fechar-modal");

const campos = {
  descricao: document.getElementById("descricao"),
  categoria: document.getElementById("categoria"),
  prioridade: document.getElementById("prioridade"),
  prazo: document.getElementById("prazo")
};

// Mensagem mostrada quando cada campo fica vazio
const MENSAGENS_ERRO = {
  descricao: "Informe uma descrição.",
  categoria: "Selecione uma categoria.",
  prioridade: "Selecione a prioridade.",
  prazo: "Informe a data de conclusão."
};

let idEmEdicao = null;
let elementoAntesDoModal = null;

function lerFormulario() {
  return {
    descricao: campos.descricao.value.trim(),
    categoria: campos.categoria.value,
    prioridade: campos.prioridade.value,
    prazo: campos.prazo.value
  };
}

function limparErros() {
  formTarefa.querySelectorAll(".erro").forEach((erro) => {
    erro.textContent = "";
  });
}

function validarFormulario(dados) {
  limparErros();
  let valido = true;

  Object.keys(MENSAGENS_ERRO).forEach((campo) => {
    if (dados[campo] === "") {
      document.getElementById(`erro-${campo}`).textContent = MENSAGENS_ERRO[campo];
      valido = false;
    }
  });

  return valido;
}

// Abre no modo "nova" ou "edicao" e leva o foco para o primeiro campo.
// Guarda o elemento que estava em foco para devolvê-lo ao fechar.
function abrirModal(modo) {
  const editando = modo === "edicao";
  tituloModal.textContent = editando ? "Editar tarefa" : "Nova tarefa";
  btnSalvar.textContent = editando ? "Salvar alterações" : "Adicionar tarefa";

  elementoAntesDoModal = document.activeElement;
  modal.hidden = false;
  campos.descricao.focus();
}

export function abrirEdicao(id) {
  const tarefa = buscarTarefa(id);
  if (!tarefa) return;

  idEmEdicao = id;
  Object.keys(campos).forEach((campo) => {
    campos[campo].value = tarefa[campo];
  });
  abrirModal("edicao");
}

// Fecha o modal e deixa o formulário pronto para uma nova tarefa
export function fecharModal() {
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

function enviarFormulario(evento) {
  evento.preventDefault();

  const dados = lerFormulario();
  if (!validarFormulario(dados)) return;

  if (idEmEdicao) {
    atualizarTarefa(idEmEdicao, dados);
  } else {
    adicionarTarefa(dados);
  }
  fecharModal();
}

export function iniciarFormulario() {
  btnNovaTarefa.addEventListener("click", () => abrirModal("nova"));
  btnFechar.addEventListener("click", fecharModal);
  formTarefa.addEventListener("submit", enviarFormulario);

  // Fecha ao clicar no fundo escuro, fora da caixa do formulário
  modal.addEventListener("click", (evento) => {
    if (evento.target === modal) fecharModal();
  });

  // Fecha com a tecla Esc
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && !modal.hidden) fecharModal();
  });
}
