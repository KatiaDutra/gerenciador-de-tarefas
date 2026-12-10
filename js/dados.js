// Leitura e gravação no Firestore.
// Cada usuário tem um documento em "usuarios/{uid}" com tarefas e categorias.

import { db } from "./firebase.js";
import { doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/12.14.0/firebase-firestore.js";
import { estado, CATEGORIAS_PADRAO } from "./estado.js";
import { atualizarTela, mostrarAviso } from "./tela.js";

export async function carregarDados() {
  const documento = await getDoc(doc(db, "usuarios", estado.usuarioId));
  const dados = documento.exists() ? documento.data() : {};

  estado.tarefas = dados.tarefas || [];
  estado.categorias = dados.categorias || [...CATEGORIAS_PADRAO];
}

// Grava tarefas e categorias no Firestore. Devolve true se deu certo.
async function salvarDados() {
  if (!estado.usuarioId) return false;
  try {
    await setDoc(doc(db, "usuarios", estado.usuarioId), {
      tarefas: estado.tarefas,
      categorias: estado.categorias
    });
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

  const salvou = await salvarDados();
  if (!salvou) {
    Object.assign(estado, antes);
    atualizarTela();
  }
  return salvou;
}
