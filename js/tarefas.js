// Ações sobre as tarefas: criar, editar, concluir e excluir.
// Todas passam por alterarDados, que grava no banco e desfaz se falhar.

import { estado } from "./estado.js";
import { alterarDados } from "./dados.js";
import { confirmar } from "./confirmacao.js";
import { dataLocal } from "./utils.js";

export function buscarTarefa(id) {
  return estado.tarefas.find((tarefa) => tarefa.id === id);
}

export function adicionarTarefa(dados) {
  alterarDados(() => {
    estado.tarefas.push({ id: Date.now(), ...dados, situacao: "pendente" });
  });
}

export function atualizarTarefa(id, dados) {
  alterarDados(() => {
    const tarefa = buscarTarefa(id);
    if (tarefa) Object.assign(tarefa, dados);
  });
}

export function alternarConclusao(id) {
  alterarDados(() => {
    const tarefa = buscarTarefa(id);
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

export async function excluirTarefa(id) {
  const tarefa = buscarTarefa(id);
  if (!tarefa) return;

  const confirmou = await confirmar(`"${tarefa.descricao}" será excluída. Essa ação não pode ser desfeita.`, {
    titulo: "Excluir tarefa?"
  });
  if (!confirmou) return;

  alterarDados(() => {
    estado.tarefas = estado.tarefas.filter((t) => t.id !== id);
  });
}

export async function excluirConcluidas() {
  const quantidade = estado.tarefas.filter((t) => t.situacao === "concluida").length;
  if (quantidade === 0) return;

  const confirmou = await confirmar(
    `${quantidade} tarefa(s) concluída(s) serão excluídas. Essa ação não pode ser desfeita.`,
    { titulo: "Excluir concluídas?", textoConfirmar: "Excluir todas" }
  );
  if (!confirmou) return;

  alterarDados(() => {
    estado.tarefas = estado.tarefas.filter((t) => t.situacao !== "concluida");
  });
}
