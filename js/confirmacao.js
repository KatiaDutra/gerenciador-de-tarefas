// Janela de confirmação própria, no lugar do confirm() do navegador.
// Usa o elemento <dialog>: com showModal(), o navegador já prende o foco
// dentro da janela, escurece o fundo e fecha com a tecla Esc.

const dialogo = document.getElementById("dialogo-confirmacao");
const tituloDialogo = document.getElementById("confirmacao-titulo");
const mensagemDialogo = document.getElementById("confirmacao-mensagem");
const btnConfirmar = document.getElementById("confirmacao-confirmar");
const btnCancelar = document.getElementById("confirmacao-cancelar");

// Abre a janela e devolve uma Promise: true se a pessoa confirmou,
// false se cancelou (botão Cancelar, tecla Esc ou clique fora da caixa).
// Uso: if (!(await confirmar("Excluir esta tarefa?"))) return;
export function confirmar(mensagem, { titulo = "Confirmar exclusão", textoConfirmar = "Excluir" } = {}) {
  tituloDialogo.textContent = titulo;
  mensagemDialogo.textContent = mensagem;
  btnConfirmar.textContent = textoConfirmar;

  return new Promise((resolver) => {
    function responder(resposta) {
      btnConfirmar.removeEventListener("click", aoConfirmar);
      btnCancelar.removeEventListener("click", aoCancelar);
      dialogo.removeEventListener("cancel", aoApertarEsc);
      dialogo.removeEventListener("click", aoClicarFora);
      dialogo.close();
      resolver(resposta);
    }

    const aoConfirmar = () => responder(true);
    const aoCancelar = () => responder(false);
    const aoApertarEsc = (evento) => {
      evento.preventDefault();
      responder(false);
    };
    // O próprio <dialog> só recebe o clique quando ele acontece no fundo escuro
    const aoClicarFora = (evento) => {
      if (evento.target === dialogo) responder(false);
    };

    btnConfirmar.addEventListener("click", aoConfirmar);
    btnCancelar.addEventListener("click", aoCancelar);
    dialogo.addEventListener("cancel", aoApertarEsc);
    dialogo.addEventListener("click", aoClicarFora);

    dialogo.showModal();
    btnCancelar.focus(); // a opção segura fica selecionada
  });
}
