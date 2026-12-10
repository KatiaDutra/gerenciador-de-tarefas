// Funções de apoio usadas em mais de um arquivo

// Troca os caracteres especiais do HTML pelos seus códigos.
// Assim, um texto digitado pelo usuário aparece na tela como texto
// e nunca é interpretado como código.
export function escaparHtml(texto) {
  return String(texto)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Data no fuso do próprio usuário, no formato AAAA-MM-DD
export function dataLocal(data = new Date()) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

// Uma tarefa está atrasada quando continua pendente depois do prazo
export function estaAtrasada(tarefa) {
  return tarefa.situacao === "pendente" && tarefa.prazo < dataLocal();
}
