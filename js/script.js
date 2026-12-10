// Ponto de entrada da aplicação: liga os botões e filtros às ações
// e carrega os dados quando a pessoa entra na conta.
//
// Organização dos módulos:
//   estado.js     dados em memória (tarefas, categorias, filtros)
//   dados.js      leitura e gravação no Firestore
//   tela.js       desenha lista, indicadores, categorias e abas
//   tarefas.js    criar, editar, concluir e excluir tarefas
//   categorias.js criar, renomear e excluir categorias
//   formulario.js janela de criar e editar tarefa
//   confirmacao.js janela de confirmação
//   demonstracao.js conta de demonstração e tarefas de exemplo
//   dashboard.js  aba de estatísticas
//   utils.js      funções de apoio (datas, escaparHtml)

import { auth } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.14.0/firebase-auth.js";
import { estado, reiniciarEstado } from "./estado.js";
import { carregarDados, alterarDados } from "./dados.js";
import { atualizarTela, exibirTarefas, destacarCategoriaAtiva, mostrarAba, mostrarMensagemLista } from "./tela.js";
import { alternarConclusao, excluirTarefa, excluirConcluidas } from "./tarefas.js";
import { iniciarCategorias } from "./categorias.js";
import { iniciarFormulario, abrirEdicao, fecharModal } from "./formulario.js";
import { ehContaDemonstracao, criarTarefasDeExemplo } from "./demonstracao.js";

const listaTarefas = document.getElementById("lista-tarefas");
const listaCategorias = document.getElementById("lista-categorias");
const botoesFiltroSituacao = document.querySelectorAll(".filtro-situacao");
const selectOrdenacao = document.getElementById("select-ordenacao");
const campoBusca = document.getElementById("campo-busca");
const botoesAba = document.querySelectorAll(".aba");
const avisoDemonstracao = document.getElementById("aviso-demonstracao");

// Filtrar ou ordenar sempre volta para a aba de tarefas
function mostrarTarefasFiltradas() {
  mostrarAba("tarefas");
  exibirTarefas();
}

function iniciarFiltros() {
  botoesFiltroSituacao.forEach((botao) => {
    botao.addEventListener("click", () => {
      estado.filtroSituacao = botao.dataset.filtro;
      botoesFiltroSituacao.forEach((b) => {
        const ativo = b === botao;
        b.classList.toggle("filtro-situacao--ativo", ativo);
        b.setAttribute("aria-pressed", ativo);
      });
      mostrarTarefasFiltradas();
    });
  });

  // Clicar na categoria ativa de novo desliga o filtro
  listaCategorias.addEventListener("click", (evento) => {
    const botao = evento.target.closest(".categoria");
    if (!botao) return;

    const categoria = botao.dataset.categoria || null;
    estado.filtroCategoria = estado.filtroCategoria === categoria ? null : categoria;
    destacarCategoriaAtiva();
    mostrarTarefasFiltradas();
  });

  // A lista é filtrada a cada letra digitada; o "x" do campo também dispara "input"
  campoBusca.addEventListener("input", () => {
    estado.busca = campoBusca.value;
    mostrarTarefasFiltradas();
  });

  selectOrdenacao.addEventListener("change", () => {
    estado.ordenacao = selectOrdenacao.value;
    mostrarTarefasFiltradas();
  });

  botoesAba.forEach((botao) => {
    botao.addEventListener("click", () => mostrarAba(botao.dataset.aba));
  });
}

// Um único "ouvinte" na lista atende os botões de todos os cartões
function iniciarAcoesDasTarefas() {
  listaTarefas.addEventListener("click", (evento) => {
    const botao = evento.target.closest("button[data-id]");
    if (!botao) return;

    const id = Number(botao.dataset.id);
    if (botao.classList.contains("botao--editar")) abrirEdicao(id);
    if (botao.classList.contains("botao--excluir")) excluirTarefa(id);
    if (botao.classList.contains("botao--concluir")) alternarConclusao(id);
  });

  document.getElementById("btn-excluir-concluidas").addEventListener("click", excluirConcluidas);
}

// Na conta de demonstração vazia (primeiro acesso, ou um visitante excluiu
// tudo), grava as tarefas de exemplo e garante as categorias usadas por elas
function prepararDemonstracao() {
  return alterarDados(() => {
    estado.tarefas = criarTarefasDeExemplo();
    estado.tarefas.forEach((tarefa) => {
      if (!estado.categorias.includes(tarefa.categoria)) estado.categorias.push(tarefa.categoria);
    });
  });
}

iniciarFormulario();
iniciarCategorias();
iniciarFiltros();
iniciarAcoesDasTarefas();

onAuthStateChanged(auth, async (usuario) => {
  if (!usuario) {
    reiniciarEstado();
    campoBusca.value = "";
    avisoDemonstracao.hidden = true;
    fecharModal();
    mostrarAba("tarefas");
    atualizarTela();
    return;
  }

  estado.usuarioId = usuario.uid;
  avisoDemonstracao.hidden = !ehContaDemonstracao(usuario);
  mostrarMensagemLista("Carregando suas tarefas...");

  try {
    await carregarDados();
  } catch (erro) {
    console.error("Erro ao carregar do Firestore:", erro);
    mostrarMensagemLista("Não foi possível carregar suas tarefas. Recarregue a página.");
    return;
  }

  if (ehContaDemonstracao(usuario) && estado.tarefas.length === 0) {
    await prepararDemonstracao();
  } else {
    atualizarTela();
  }
});
