# Histórico de versões

Todas as mudanças relevantes do FocoCerto, da mais recente para a mais antiga.

## [2.0] - 2026-12-10

Revisão completa do código, da organização do projeto e da experiência de uso.

### Adicionado
- Busca por texto nas tarefas, sem diferenciar maiúsculas nem acentos, combinada com os filtros
- Acesso de demonstração na tela de login, com tarefas de exemplo que voltam sozinhas se forem todas excluídas
- Renomear e excluir categorias (uma categoria com tarefas não pode ser excluída)
- Janela de confirmação própria para as exclusões, no lugar do `confirm()` do navegador
- Aviso na tela quando o salvamento falha, no lugar do `alert()`
- Descrição em texto dos gráficos para leitores de tela
- Regras do Firestore versionadas no repositório (`firestore.rules`)
- Capturas de tela, roteiro de testes (`TESTES.md`), `.editorconfig` e `.gitignore`

### Alterado
- Cada tarefa passou a ser um documento próprio no Firestore, gravado em lotes só com o que mudou; contas da versão anterior são migradas automaticamente no primeiro acesso
- A tela só mantém uma alteração se o Firestore confirmar a gravação; se falhar, a alteração é desfeita
- `script.js` dividido em módulos por responsabilidade (estado, dados, tela, tarefas, categorias e formulário)
- Cores do CSS reunidas em variáveis e regras do celular num único bloco `@media`
- Filtros, categorias e abas utilizáveis pelo teclado e anunciados corretamente por leitores de tela
- Hierarquia de títulos do HTML corrigida e logo movido para `assets/`, com tamanho 11 vezes menor

### Corrigido
- Textos digitados nas tarefas podiam ser interpretados como HTML (falha de XSS)
- A ordenação "Mais recentes" mostrava as tarefas mais antigas primeiro
- A lista ficava em branco, sem mensagem, quando o filtro não encontrava tarefas
- Mensagens de erro do formulário continuavam visíveis ao reabri-lo

## [1.1] - 2026-10-01

### Adicionado
- Cadastro, login e recuperação de senha com Firebase Authentication
- Tarefas salvas no Cloud Firestore, separadas por usuário
- Aba de estatísticas com indicadores e gráficos (Chart.js)
- Layout responsivo para celular

## [1.0] - 2026-09-29

### Adicionado
- Cadastrar, concluir e excluir tarefas, com categoria, prioridade e prazo
- Filtros por situação e por categoria
- Dados salvos no `localStorage` do navegador
