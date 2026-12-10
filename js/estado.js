// Estado da aplicação, compartilhado entre os módulos.
// Os módulos leem e alteram as propriedades de "estado";
// quem desenha a tela a partir dele é o tela.js.

export const CATEGORIAS_PADRAO = ["Trabalho", "Estudos", "Pessoal", "Saúde", "Casa"];

export const estado = {
  usuarioId: null,
  tarefas: [],
  categorias: [...CATEGORIAS_PADRAO],
  filtroSituacao: "todas", // "todas", "pendente" ou "concluida"
  filtroCategoria: null, // null = todas as categorias
  busca: "", // texto digitado no campo de busca
  ordenacao: "criacao", // "criacao", "prioridade" ou "prazo"
  aba: "tarefas" // "tarefas" ou "estatisticas"
};

// Volta ao estado inicial (usado quando a pessoa sai da conta)
export function reiniciarEstado() {
  estado.usuarioId = null;
  estado.tarefas = [];
  estado.categorias = [...CATEGORIAS_PADRAO];
  estado.filtroCategoria = null;
  estado.busca = "";
  estado.aba = "tarefas";
}
