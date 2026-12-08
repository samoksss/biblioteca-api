# Justificativa dos padrões de projeto e princípios aplicados

Este documento indica **quais** padrões foram aplicados, **onde** estão no código e **qual problema** cada um resolve. Todos os arquivos citados têm um comentário `PADRÃO GoF: ...` no topo.

## Padrões GoF

### 1. Strategy: cálculo do prazo de devolução

| | |
|---|---|
| **Onde** | `src/domain/strategies/PrazoDevolucaoStrategy.js` (interface), `PrazoAlunoStrategy.js` (7 dias), `PrazoProfessorStrategy.js` (15 dias) |
| **Problema** | O prazo de devolução depende do tipo de usuário. Sem o padrão, haveria um `if (tipo === 'PROFESSOR') ... else ...` no meio do caso de uso, e cada tipo novo exigiria mexer nesse `if`. |
| **Solução** | Cada regra de prazo é uma classe com o mesmo método `calcularDataDevolucao(data)`. Quem calcula o prazo só conhece a interface e não sabe qual estratégia concreta está usando. |
| **Benefício** | Um tipo novo (ex.: funcionário com 10 dias) é uma classe nova, sem alterar as existentes (Open/Closed). Cada estratégia é testada isoladamente (`tests/unit/domain/padroes.test.js`). |

### 2. Factory Method: criação de empréstimos de aluno e de professor

| | |
|---|---|
| **Onde** | `src/domain/factories/EmprestimoFactory.js` (criador abstrato), `EmprestimoAlunoFactory.js` e `EmprestimoProfessorFactory.js` (criadores concretos), `fabricaPorTipoDeUsuario.js` (escolha da fábrica) |
| **Problema** | Montar um empréstimo segue sempre os mesmos passos (livro, usuário, data, status `ATIVO`), mas a política de prazo muda com o tipo de usuário. O use case `RealizarEmprestimo` não deveria saber dessas variações. |
| **Solução** | `EmprestimoFactory.criar()` implementa os passos comuns e chama o **factory method** `criarPoliticaDePrazo()`. Cada subclasse sobrescreve esse método e devolve a `Strategy` correta. O use case só pede "a fábrica do tipo deste usuário" e chama `criar()`. |
| **Benefício** | A criação do empréstimo fica num lugar só (GRASP Creator), e Factory Method e Strategy se complementam: a fábrica decide **qual** estratégia usar e a estratégia decide **como** calcular o prazo. |

### 3. Singleton: conexão com o banco de dados

| | |
|---|---|
| **Onde** | `src/infrastructure/database/Database.js` |
| **Problema** | A aplicação deve ter uma única instância do Sequelize (um único pool de conexões). Várias instâncias abrindo o mesmo arquivo SQLite causam desperdício e erros de `database is locked`. |
| **Solução** | O construtor só funciona quando chamado por `Database.getInstance()`; a instância fica num campo estático privado (`static #instancia`). Toda chamada a `getInstance()` devolve o mesmo objeto. Tentar `new Database()` lança erro. |
| **Benefício** | Um ponto único de configuração (arquivo do banco via `DB_STORAGE`). O teste `tests/unit/infrastructure/Database.test.js` prova que as duas chamadas retornam a mesma instância. |

## Padrões GRASP

| Padrão | Onde | Por quê |
|---|---|---|
| **Information Expert** | `Livro.retirarExemplar()`, `Emprestimo.estaAtrasado()`, `Emprestimo.atualizarStatus()` | A responsabilidade fica com quem tem a informação: o livro conhece seus exemplares; o empréstimo conhece suas datas. |
| **Creator** | `EmprestimoFactory` | A fábrica tem todos os dados necessários para criar o `Emprestimo` (livro, usuário, data e política de prazo). |
| **Controller** | `src/interfaces/controllers/*` | Recebem o evento do sistema (requisição HTTP) e delegam para o use case, sem regra de negócio. |
| **Pure Fabrication + Indirection (Repository)** | `src/domain/repositories/*` (contratos) e `src/infrastructure/repositories/Sequelize*Repository.js` | O repositório não é um conceito do domínio; ele foi "fabricado" para isolar o acesso a dados. Ele faz a indireção entre use cases e Sequelize: trocar o ORM ou o banco mexe só na pasta `infrastructure`. |
| **Low Coupling / High Cohesion** | Toda a estrutura em camadas | Cada use case faz uma operação; as camadas internas não conhecem as externas. |

## DDD

- **Entidades** (`src/domain/entities`): `Livro`, `Usuario`, `Emprestimo`, com invariantes validadas no construtor e comportamento próprio (não são só "sacos de dados").
- **Serviço de domínio** (`src/domain/services/PoliticaDeEmprestimo.js`): regras que envolvem várias entidades ao mesmo tempo (usuário + livro + empréstimos em aberto).
- **Repositórios** como contratos no domínio, com a implementação na infraestrutura.
- **Linguagem ubíqua**: nomes de classes e métodos em português, iguais aos termos do enunciado (empréstimo, devolução, exemplares, atraso).
- O domínio **não importa** Express, Sequelize nem Zod.

## Princípios SOLID

| Princípio | Evidência no código |
|---|---|
| **S** (Single Responsibility) | Um use case por operação (`CriarLivro`, `RealizarEmprestimo`, ...). Controller só traduz HTTP, validação só valida formato, mapper só converte, repositório só persiste. |
| **O** (Open/Closed) | Novo tipo de usuário = nova `Strategy` + nova `Factory` + uma linha no mapa de `fabricaPorTipoDeUsuario.js`. Nenhum use case muda. O middleware de erros usa um mapa tipo→status, então um erro novo é uma entrada a mais. |
| **L** (Liskov Substitution) | Qualquer `PrazoDevolucaoStrategy` ou `EmprestimoFactory` concreta pode substituir a base. Nos testes, mocks substituem os repositórios sem o use case perceber. |
| **I** (Interface Segregation) | Cada repositório tem só os métodos que seu agregado precisa (ex.: só o de empréstimos tem `listarEmAbertoPorUsuario`). |
| **D** (Dependency Inversion) | Use cases dependem dos contratos `LivroRepository` etc. e recebem tudo pelo construtor. O único lugar com `new` das classes concretas é `src/container.js` (Composition Root). Até o relógio é injetado, o que permite testar atrasos com datas fixas. |
