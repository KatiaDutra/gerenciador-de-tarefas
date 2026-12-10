// Categorias: criar, renomear e excluir, com os formulários da barra lateral.

import { estado } from "./estado.js";
import { alterarDados } from "./dados.js";
import { destacarCategoriaAtiva } from "./tela.js";
import { confirmar } from "./confirmacao.js";

const formCategoria = document.getElementById("form-categoria");
const campoNovaCategoria = document.getElementById("nova-categoria");
const acoesCategoria = document.getElementById("acoes-categoria");
const btnRenomear = document.getElementById("btn-renomear-categoria");
const btnExcluir = document.getElementById("btn-excluir-categoria");
const formRenomear = document.getElementById("form-renomear-categoria");
const campoRenomear = document.getElementById("campo-renomear-categoria");
const btnCancelarRenomear = document.getElementById("btn-cancelar-renomear");
const mensagemCategoria = document.getElementById("mensagem-categoria");

// Compara nomes sem diferenciar maiúsculas de minúsculas ("casa" = "Casa")
function categoriaExiste(nome, ignorar = null) {
  return estado.categorias.some(
    (categoria) => categoria !== ignorar && categoria.toLowerCase() === nome.toLowerCase()
  );
}

function adicionarCategoria(nome) {
  alterarDados(() => {
    estado.categorias.push(nome);
  });
}

function renomearCategoria(nomeAtual, nomeNovo) {
  alterarDados(() => {
    estado.categorias = estado.categorias.map((c) => (c === nomeAtual ? nomeNovo : c));

    // As tarefas guardam o nome da categoria, então elas também mudam
    estado.tarefas.forEach((tarefa) => {
      if (tarefa.categoria === nomeAtual) tarefa.categoria = nomeNovo;
    });

    estado.filtroCategoria = nomeNovo;
  });
}

async function excluirCategoria(nome) {
  const emUso = estado.tarefas.filter((tarefa) => tarefa.categoria === nome).length;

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
    estado.categorias = estado.categorias.filter((c) => c !== nome);
    estado.filtroCategoria = null;
  });
}

function abrirRenomear() {
  acoesCategoria.hidden = true;
  formRenomear.hidden = false;
  mensagemCategoria.textContent = "";
  campoRenomear.value = estado.filtroCategoria;
  campoRenomear.focus();
  campoRenomear.select();
}

function enviarRenomear(evento) {
  evento.preventDefault();

  const nomeAtual = estado.filtroCategoria;
  const nomeNovo = campoRenomear.value.trim();

  if (nomeNovo === "") {
    mensagemCategoria.textContent = "Informe o novo nome.";
    return;
  }
  if (categoriaExiste(nomeNovo, nomeAtual)) {
    mensagemCategoria.textContent = `Já existe a categoria "${nomeNovo}".`;
    return;
  }

  renomearCategoria(nomeAtual, nomeNovo);
}

function enviarNovaCategoria(evento) {
  evento.preventDefault();
  const nome = campoNovaCategoria.value.trim();
  campoNovaCategoria.value = "";

  if (nome === "" || categoriaExiste(nome)) return;
  adicionarCategoria(nome);
}

export function iniciarCategorias() {
  formCategoria.addEventListener("submit", enviarNovaCategoria);
  btnRenomear.addEventListener("click", abrirRenomear);
  formRenomear.addEventListener("submit", enviarRenomear);
  btnExcluir.addEventListener("click", () => excluirCategoria(estado.filtroCategoria));
  btnCancelarRenomear.addEventListener("click", () => {
    destacarCategoriaAtiva();
    btnRenomear.focus();
  });
}
