# Roteiro de testes

Cenários para conferir manualmente o funcionamento do FocoCerto no navegador.
Use a **conta de demonstração** (botão "Ver demonstração" na tela de login) para não mexer em dados reais.

Marque cada teste com `[x]` depois de executá-lo e confirmar o resultado esperado.

**Navegador utilizado:** Chrome  **Data dos testes:** 10/12/2026 (versão 2.0, site publicado)

## Acesso

- [x] **Teste 1 – Demonstração**
  - **Como testar:** na tela de login, clique em "Ver demonstração".
  - **Resultado esperado:** o app abre com a faixa azul da conta de demonstração e 12 tarefas de exemplo, sendo 2 atrasadas (com borda vermelha).

- [x] **Teste 2 – Login inválido**
  - **Como testar:** saia da conta e tente entrar com uma senha errada.
  - **Resultado esperado:** aparece "E-mail ou senha incorretos." e o app não abre.

## Tarefas

- [x] **Teste 3 – Validação do formulário**
  - **Como testar:** clique em "+ Nova Tarefa" e depois em "Adicionar tarefa" sem preencher nada.
  - **Resultado esperado:** cada campo mostra a sua mensagem de erro e nada é salvo.

- [x] **Teste 4 – Criar tarefa**
  - **Como testar:** preencha todos os campos e salve.
  - **Resultado esperado:** a tarefa aparece em primeiro lugar (ordenação "Mais recentes") e o Total aumenta em 1.

- [x] **Teste 5 – Texto com HTML**
  - **Como testar:** crie uma tarefa com a descrição `<b>teste</b>`.
  - **Resultado esperado:** o texto aparece exatamente como foi digitado, com os sinais `<` e `>`, e não em negrito.

- [x] **Teste 6 – Editar tarefa**
  - **Como testar:** clique em "Editar" numa tarefa, mude a descrição e salve.
  - **Resultado esperado:** a janela mostra o título "Editar tarefa" com os dados preenchidos, e o cartão é atualizado.

- [x] **Teste 7 – Concluir e desfazer**
  - **Como testar:** clique em "Concluir", recarregue a página (F5) e depois clique em "Desfazer".
  - **Resultado esperado:** após o F5 a tarefa continua concluída (riscada); após "Desfazer" volta a ficar pendente.

- [x] **Teste 8 – Excluir tarefa**
  - **Como testar:** clique em "Excluir", depois em "Cancelar"; repita e confirme com "Excluir".
  - **Resultado esperado:** ao cancelar nada muda; ao confirmar a tarefa some.

## Busca, filtros e ordenação

- [x] **Teste 9 – Busca sem acentos**
  - **Como testar:** digite `relatorio` no campo "Buscar tarefa".
  - **Resultado esperado:** aparece "Entregar relatório mensal", mesmo sem o acento na busca.

- [x] **Teste 10 – Busca sem resultado**
  - **Como testar:** digite `xyz`.
  - **Resultado esperado:** aparece "Nenhuma tarefa encontrada para "xyz"."

- [x] **Teste 11 – Filtros combinados**
  - **Como testar:** limpe a busca, clique em "Pendentes" e depois na categoria "Trabalho".
  - **Resultado esperado:** só aparecem tarefas pendentes de Trabalho; clicar de novo em "Trabalho" desliga o filtro.

- [x] **Teste 12 – Ordenação**
  - **Como testar:** escolha "Prioridade" e depois "Prazo" em "Ordenar por".
  - **Resultado esperado:** primeiro as de prioridade Alta; depois, os prazos do mais antigo para o mais novo.

## Categorias

- [x] **Teste 13 – Renomear categoria**
  - **Como testar:** selecione "Pessoal", clique em "Renomear", digite "Família" e salve.
  - **Resultado esperado:** a categoria muda na lista e nos cartões das tarefas dela.

- [x] **Teste 14 – Excluir categoria em uso**
  - **Como testar:** selecione uma categoria com tarefas e clique em "Excluir".
  - **Resultado esperado:** aparece o aviso de que ela tem tarefas, e nada é excluído.

## Estatísticas, teclado e celular

- [x] **Teste 15 – Estatísticas**
  - **Como testar:** abra a aba "Estatísticas".
  - **Resultado esperado:** os 4 indicadores e os 5 gráficos aparecem com os dados das tarefas.

- [x] **Teste 16 – Uso pelo teclado**
  - **Como testar:** sem usar o mouse, navegue com Tab até "+ Nova Tarefa", aperte Enter e depois Esc.
  - **Resultado esperado:** a janela abre com o cursor na Descrição e fecha com Esc, devolvendo o foco ao botão.

- [x] **Teste 17 – Celular**
  - **Como testar:** abra o DevTools (F12), ative o modo celular e escolha um aparelho de 390 px de largura.
  - **Resultado esperado:** filtros e categorias ficam no topo, as tarefas em uma coluna, e as ações ocasionais no rodapé.
