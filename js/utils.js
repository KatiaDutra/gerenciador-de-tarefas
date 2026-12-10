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
