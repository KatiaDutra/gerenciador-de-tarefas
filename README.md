<p align="center">
  <img src="assets/FocoCerto.png" alt="FocoCerto" width="160">
</p>

# FocoCerto

Gerenciador de tarefas com login, busca, categorias e uma aba de estatísticas sobre as próprias tarefas.

## Avalie em 2 minutos

1. Acesse **https://katiadutra.github.io/gerenciador-de-tarefas/**
2. Na tela de login, clique em **Ver demonstração**: não é preciso criar conta.
3. A conta de demonstração já vem com 12 tarefas de exemplo, incluindo atrasadas e concluídas. Teste à vontade; se todas forem excluídas, os exemplos voltam no próximo acesso.

Para entrar manualmente na demonstração: `demonstracao@fococerto.app` / `fococerto-demo`.

| Tarefas | Estatísticas |
|---|---|
| ![Lista de tarefas com filtros, busca e indicadores](docs/capturas/tarefas.png) | ![Aba de estatísticas com indicadores e gráficos](docs/capturas/estatisticas.png) |

| Login | Celular |
|---|---|
| ![Tela de login com o botão Ver demonstração](docs/capturas/login.png) | ![Lista de tarefas no celular](docs/capturas/celular.png) |

## Sobre o projeto

Comecei este projeto como exercício do curso de Desenvolvimento Front-end do Programa Bolsa Futuro Digital. A primeira versão era simples: cadastrar, concluir e excluir tarefas, com os dados salvos no localStorage do navegador.

Depois de terminar o exercício, decidi continuar evoluindo o projeto para praticar coisas novas. Adicionei login, passei a salvar os dados no Firebase e, como meu interesse é a área de dados, criei uma aba de estatísticas que analisa as tarefas de cada usuário e mostra os resultados em gráficos.

## O que o app faz

- Cadastro e login com e-mail e senha, com opção de recuperar a senha, e acesso de demonstração sem cadastro
- Cada usuário vê apenas as próprias tarefas, que ficam salvas na nuvem
- Cadastrar, editar, concluir e excluir tarefas, com confirmação antes de excluir
- Criar, renomear e excluir categorias (uma categoria com tarefas não pode ser excluída, para nenhuma tarefa ficar sem categoria)
- Buscar tarefas por texto, sem diferenciar maiúsculas nem acentos
- Filtrar por situação e por categoria, e ordenar por mais recentes, prioridade ou prazo
- Destaque para tarefas atrasadas
- Se o salvamento falhar (por exemplo, sem internet), a alteração é desfeita na tela e um aviso explica o motivo
- Aba de estatísticas com:
  - taxa de conclusão, tarefas concluídas na última semana, tempo médio para concluir e percentual concluído no prazo
  - gráfico de tarefas criadas x concluídas por semana
  - gráficos por situação, por prioridade e por categoria
- Layout que funciona no computador e no celular
- Uso completo pelo teclado: filtros e categorias são botões, e o formulário de tarefa abre com o foco no primeiro campo e fecha com Esc

## Tecnologias

- HTML, CSS e JavaScript
- Firebase Authentication (login)
- Cloud Firestore (banco de dados)
- Chart.js (gráficos)
- GitHub Pages (publicação)

## Estrutura do projeto

```
gerenciador-de-tarefas/
├── index.html          # tela de login, app e formulário de tarefa
├── firestore.rules     # regras de segurança do banco de dados
├── CHANGELOG.md        # histórico de versões
├── TESTES.md           # roteiro de testes manuais
├── .editorconfig       # padrão de formatação dos arquivos
├── assets/
│   └── FocoCerto.png   # logo
├── docs/
│   └── capturas/       # capturas de tela usadas neste README
├── css/
│   ├── style.css       # layout, tarefas, filtros e formulário
│   ├── login.css       # tela de login
│   └── dashboard.css   # aba de estatísticas
└── js/
    ├── script.js       # ponto de entrada: liga botões e filtros às ações
    ├── firebase.js     # configuração do Firebase
    ├── auth.js         # login, cadastro, recuperação de senha e saída
    ├── estado.js       # dados em memória: tarefas, categorias e filtros
    ├── dados.js        # leitura e gravação no Firestore
    ├── tela.js         # desenha lista, indicadores, categorias e abas
    ├── tarefas.js      # criar, editar, concluir e excluir tarefas
    ├── categorias.js   # criar, renomear e excluir categorias
    ├── formulario.js   # janela de criar e editar tarefa
    ├── confirmacao.js  # janela de confirmação de exclusão
    ├── demonstracao.js # conta de demonstração e tarefas de exemplo
    ├── dashboard.js    # cálculos e gráficos da aba de estatísticas
    └── utils.js        # funções de apoio (datas e escaparHtml)
```

## Decisões técnicas

**Módulos com uma responsabilidade cada.** O JavaScript usa módulos (`import`/`export`). As regras de negócio (`tarefas.js`, `categorias.js`) não desenham a tela, e quem desenha (`tela.js`) não grava no banco.

**A tela nunca mostra o que não foi salvo.** Toda alteração passa por `alterarDados()` em `dados.js`: a mudança aparece na hora (para o app continuar rápido) e, se o Firestore não confirmar a gravação, os dados voltam a ser como antes e um aviso é exibido. Essa técnica é chamada de atualização otimista com reversão.

**Janelas nativas e acessíveis.** A confirmação de exclusão usa o elemento `<dialog>` do HTML, que já prende o foco do teclado, fecha com Esc e escurece o fundo. Os gráficos recebem uma descrição em texto gerada a partir dos próprios dados.

**Busca sem acentos.** A função `normalizarTexto()` remove acentos e maiúsculas do texto digitado e da descrição antes de comparar, para que "medica" encontre "Consulta Médica".

**Datas no horário local.** Prazos e conclusões usam a data do fuso do usuário (`dataLocal()`), e não a data UTC, que fazia tarefas aparecerem como atrasadas antes da hora à noite.

**Demonstração com datas relativas.** As tarefas de exemplo são calculadas a partir do dia de hoje, então a demonstração sempre tem tarefas atrasadas, no prazo e concluídas nas últimas semanas.

### Dados no Firestore

```
usuarios/{uid}                    -> { categorias: [...] }
usuarios/{uid}/tarefas/{idTarefa} -> uma tarefa por documento
```

Cada tarefa fica no seu próprio documento. Assim, cada alteração grava só o que mudou (em um lote, que dá certo por inteiro ou não muda nada), duas abas ou aparelhos abertos ao mesmo tempo não apagam o trabalho um do outro, e a lista de tarefas não tem limite de tamanho. Contas criadas na versão anterior, que guardava todas as tarefas numa lista dentro do documento do usuário, são migradas automaticamente no primeiro acesso.

## Segurança

- **Regras do Firestore:** o arquivo [`firestore.rules`](firestore.rules) garante que cada pessoa só consiga ler e gravar o próprio documento e as próprias tarefas. A chave do Firebase que aparece em `firebase.js` é pública por natureza; quem protege os dados são essas regras.
- **Textos digitados:** a descrição e a categoria passam pela função `escaparHtml` antes de aparecer na tela, para que nada que o usuário digitar seja executado como código.
- **Conta de demonstração:** o e-mail e a senha ficam no código de propósito. A conta só guarda tarefas de exemplo, e as regras do Firestore impedem que ela acesse os dados de outras pessoas.

## Acessibilidade

- Todas as ações funcionam pelo teclado: filtros, categorias e abas são botões, e as janelas abrem com o foco no lugar certo e fecham com Esc.
- Filtros e abas informam o estado ao leitor de tela (`aria-pressed`, `role="tab"`, `aria-selected`).
- Os títulos seguem a hierarquia correta (`h1` e `h2`) e os gráficos têm descrição em texto.
- Avisos de erro usam `role="alert"`, para serem anunciados assim que aparecem.

## Testes

O roteiro com 17 cenários de teste manual, com o passo a passo e o resultado esperado de cada um, está em [TESTES.md](TESTES.md).

## Desafios e aprendizados

**Sair do localStorage.** No começo, todas as tarefas ficavam salvas no navegador. Isso funcionava, mas se eu limpasse o histórico perdia tudo, e no celular as tarefas não apareciam. Ao migrar para o Firestore, aprendi a organizar os dados por usuário e a escrever regras de segurança para que cada pessoa só acesse o que é dela.

**Configurar o Firebase.** Na primeira tentativa de criar uma conta, só aparecia uma mensagem de erro genérica. Descobri que o serviço de autenticação ainda não estava ativado no projeto. Depois disso, passei a mostrar o código do erro na tela para facilitar a investigação.

**Cache do navegador.** Mais de uma vez eu atualizei os arquivos e a página continuava igual. Aprendi a usar o Ctrl + F5, o Console do navegador para encontrar erros e a testar em aba anônima.

**Registrar as datas certas.** Para calcular o tempo médio de conclusão, precisei começar a guardar a data em que cada tarefa é concluída. Também percebi que o cálculo de "hoje" usava o horário UTC, o que fazia tarefas aparecerem como atrasadas antes da hora depois das 21h, e corrigi para usar o horário local.

**Responsividade.** No celular, a barra lateral ficava enorme e empurrava as tarefas para baixo. Reorganizei o layout para que as ações menos usadas fiquem no rodapé.

**Revisar o próprio código.** Antes da avaliação final, revisei o projeto como um avaliador faria. Encontrei uma falha de segurança (textos digitados podiam ser executados como HTML), um bug na ordenação e muito código repetido. Corrigi cada problema em um commit próprio, ligado a uma issue, e fiz a maior mudança, a divisão do `script.js` em módulos, numa branch com Pull Request. Aprendi a usar o `git revert` para desfazer um commit enviado por engano sem apagar o histórico.

## Como rodar no seu computador

1. Clone o repositório
2. Abra a pasta no VS Code
3. Clique com o botão direito no `index.html` e escolha **Open with Live Server**

Os arquivos JavaScript usam módulos, então não funcionam abrindo o `index.html` direto pela pasta. É preciso usar um servidor local, como o Live Server.

## Limitações conhecidas

- **Conta de demonstração compartilhada:** todos os visitantes usam a mesma conta, então um pode ver ou alterar o que outro fez.
- **Precisa de internet:** não há modo offline; sem conexão, as alterações não são salvas (e são desfeitas na tela, com aviso).
- **Estatísticas de conclusão:** o tempo médio e o percentual no prazo só consideram tarefas concluídas depois que o app passou a registrar a data de conclusão.
- **Testes manuais:** os testes seguem um roteiro manual ([TESTES.md](TESTES.md)); ainda não há testes automatizados.

## Histórico de versões

As mudanças de cada versão estão em [CHANGELOG.md](CHANGELOG.md).

## Próximos passos

- Adicionar filtros de período na aba de estatísticas
- Criar testes automatizados para as regras de negócio (`tarefas.js`, `categorias.js`)
- Permitir uso sem internet, com sincronização quando a conexão voltar

## Autora

Katia Dutra
