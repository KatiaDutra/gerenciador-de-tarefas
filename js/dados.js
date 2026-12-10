// Leitura e gravação no Firestore.
//
// Estrutura no banco:
//   usuarios/{uid}                    -> { categorias: [...] }
//   usuarios/{uid}/tarefas/{idTarefa} -> uma tarefa por documento
//
// Guardar cada tarefa no seu próprio documento faz cada alteração gravar só
// o que mudou: duas abas ou aparelhos abertos ao mesmo tempo não apagam o
// trabalho um do outro, e não há limite de tamanho para a lista de tarefas.

import { db } from "./firebase.js";
import {
  doc,
  getDoc,
  collection,
  getDocs,
  writeBatch,
  deleteField
} from "https://www.gstatic.com/firebasejs/12.14.0/firebase-firestore.js";
import { estado, CATEGORIAS_PADRAO } from "./estado.js";
import { atualizarTela, mostrarAviso } from "./tela.js";

function refUsuario() {
  return doc(db, "usuarios", estado.usuarioId);
}

function refColecaoTarefas() {
  return collection(db, "usuarios", estado.usuarioId, "tarefas");
}

function refTarefa(id) {
  return doc(db, "usuarios", estado.usuarioId, "tarefas", String(id));
}

export async function carregarDados() {
  const [documentoUsuario, consultaTarefas] = await Promise.all([
    getDoc(refUsuario()),
    getDocs(refColecaoTarefas())
  ]);

  const dadosUsuario = documentoUsuario.exists() ? documentoUsuario.data() : {};
  estado.categorias = dadosUsuario.categorias || [...CATEGORIAS_PADRAO];
  estado.tarefas = consultaTarefas.docs.map((documento) => documento.data());

  // Contas criadas antes desta versão guardavam todas as tarefas numa lista
  // dentro do documento do usuário. Elas são copiadas para a nova estrutura.
  if (Array.isArray(dadosUsuario.tarefas)) {
    await migrarTarefasAntigas(dadosUsuario.tarefas);
  }
}

async function migrarTarefasAntigas(tarefasAntigas) {
  const idsExistentes = new Set(estado.tarefas.map((tarefa) => tarefa.id));
  const novas = tarefasAntigas.filter((tarefa) => !idsExistentes.has(tarefa.id));

  // Um "lote" (writeBatch) grava tudo de uma vez: ou tudo dá certo, ou nada muda
  const lote = writeBatch(db);
  novas.forEach((tarefa) => lote.set(refTarefa(tarefa.id), tarefa));
  lote.update(refUsuario(), { tarefas: deleteField() });
  await lote.commit();

  estado.tarefas.push(...novas);
}

// Compara os dados de antes e de depois de uma alteração e monta um lote
// só com o que mudou: tarefas novas ou editadas, tarefas excluídas e categorias.
// Devolve null quando não há nada para gravar.
function montarLoteDeGravacao(antes) {
  const lote = writeBatch(db);
  let operacoes = 0;

  const versoesAnteriores = new Map(antes.tarefas.map((tarefa) => [tarefa.id, JSON.stringify(tarefa)]));
  const idsAtuais = new Set();

  estado.tarefas.forEach((tarefa) => {
    idsAtuais.add(tarefa.id);
    if (versoesAnteriores.get(tarefa.id) !== JSON.stringify(tarefa)) {
      lote.set(refTarefa(tarefa.id), tarefa);
      operacoes++;
    }
  });

  antes.tarefas.forEach((tarefa) => {
    if (!idsAtuais.has(tarefa.id)) {
      lote.delete(refTarefa(tarefa.id));
      operacoes++;
    }
  });

  if (JSON.stringify(antes.categorias) !== JSON.stringify(estado.categorias)) {
    lote.set(refUsuario(), { categorias: estado.categorias }, { merge: true });
    operacoes++;
  }

  return operacoes > 0 ? lote : null;
}

// Grava as diferenças no Firestore. Devolve true se deu certo.
async function salvarDiferencas(antes) {
  if (!estado.usuarioId) return false;

  const lote = montarLoteDeGravacao(antes);
  if (!lote) return true;

  try {
    await lote.commit();
    return true;
  } catch (erro) {
    console.error("Erro ao salvar no Firestore:", erro);
    mostrarAviso("Não foi possível salvar. Sua última alteração foi desfeita; verifique a conexão e tente de novo.");
    return false;
  }
}

// Toda alteração de dados passa por aqui: a mudança aparece na tela na hora
// e é gravada no Firestore. Se a gravação falhar, os dados e a tela voltam
// a ser como antes, para a tela nunca mostrar algo que não foi salvo.
export async function alterarDados(alteracao) {
  const antes = structuredClone({
    tarefas: estado.tarefas,
    categorias: estado.categorias,
    filtroCategoria: estado.filtroCategoria
  });

  alteracao();
  atualizarTela();

  const salvou = await salvarDiferencas(antes);
  if (!salvou) {
    Object.assign(estado, antes);
    atualizarTela();
  }
  return salvou;
}
