// Conta de demonstração: permite conhecer o app sem criar uma conta.
//
// O e-mail e a senha ficam no código de propósito: essa conta só guarda
// tarefas de exemplo, e as regras do Firestore continuam impedindo que ela
// acesse os dados de qualquer outra pessoa.

import { dataLocal } from "./utils.js";

export const EMAIL_DEMONSTRACAO = "demonstracao@fococerto.app";
export const SENHA_DEMONSTRACAO = "fococerto-demo";

export function ehContaDemonstracao(usuario) {
  return usuario?.email === EMAIL_DEMONSTRACAO;
}

function diasAPartirDeHoje(dias) {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  return data;
}

// Cada exemplo: descrição, categoria, prioridade, e os dias (em relação a hoje)
// em que foi criada, o prazo e a conclusão (null = ainda pendente).
// Datas relativas mantêm a demonstração sempre atual: há tarefas atrasadas,
// tarefas no prazo e conclusões espalhadas pelas últimas semanas.
const EXEMPLOS = [
  ["Entregar relatório mensal", "Trabalho", "alta", -2, 3, null],
  ["Revisar apresentação do cliente", "Trabalho", "media", -10, -2, null],
  ["Responder e-mails pendentes", "Trabalho", "baixa", -25, -20, -18],
  ["Estudar módulos JavaScript", "Estudos", "alta", -5, 7, null],
  ["Fazer exercícios de SQL", "Estudos", "media", -16, -9, -10],
  ["Assistir aula de Git", "Estudos", "baixa", -40, -30, -31],
  ["Consulta no dentista", "Saúde", "media", -3, 12, null],
  ["Caminhada no parque", "Saúde", "baixa", -6, -1, null],
  ["Pagar conta de luz", "Casa", "alta", -12, -4, -5],
  ["Fazer compras do mês", "Casa", "media", -20, -14, -13],
  ["Organizar fotos da viagem", "Pessoal", "baixa", -1, 20, null],
  ["Ligar para a família", "Pessoal", "media", -8, -7, -7]
];

export function criarTarefasDeExemplo() {
  return EXEMPLOS.map(([descricao, categoria, prioridade, criada, prazo, concluida], indice) => {
    const tarefa = {
      // O id é o momento da criação; somar o índice evita ids repetidos
      id: diasAPartirDeHoje(criada).getTime() + indice,
      descricao,
      categoria,
      prioridade,
      prazo: dataLocal(diasAPartirDeHoje(prazo)),
      situacao: concluida === null ? "pendente" : "concluida"
    };
    if (concluida !== null) {
      tarefa.concluidaEm = dataLocal(diasAPartirDeHoje(concluida));
    }
    return tarefa;
  });
}
