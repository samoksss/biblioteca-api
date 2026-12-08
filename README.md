# Biblioteca Escolar API

API RESTful para gerenciar o empréstimo de livros de uma biblioteca escolar, feita em **Node.js + Express** com **Clean Architecture**, princípios **SOLID**, padrões **GoF/GRASP**, **DDD**, testes com **TDD** (Jest + Supertest) e documentação **Swagger**.

Trabalho final da disciplina, Centro Universitário Católica de Quixadá (UniCatólica).

## Integrantes

| Nome | Matrícula |
|------|-----------|
| Samuel Brito da Silva | 2023020033 |
| Maria Leticia Pimentel Carlos | 2023010522 |

## Tema e regras de negócio

**Tema:** Sistema de Gerenciamento de Biblioteca (sugestão de referência do enunciado).

**Entidades:**

- **Livro**: título, autor, ISBN, categoria, quantidade de exemplares disponíveis
- **Usuário**: nome, matrícula, e-mail, tipo (`ALUNO` ou `PROFESSOR`)
- **Empréstimo**: livro, usuário, data do empréstimo, data de devolução prevista, data da devolução, status (`ATIVO`, `ATRASADO` ou `DEVOLVIDO`)

**Regras de negócio:**

1. Um usuário não pode ter mais de **3 empréstimos** em aberto ao mesmo tempo.
2. **Professores têm prazo maior:** 15 dias, contra 7 dias dos alunos.
3. Usuário com **devolução atrasada** fica bloqueado para novos empréstimos até devolver.
4. Ao **emprestar**, o livro perde 1 exemplar disponível; ao **devolver**, ganha 1 de volta. Livro sem exemplar disponível não pode ser emprestado.
5. **Fluxo de status:** `ATIVO → DEVOLVIDO` ou `ATIVO → ATRASADO → DEVOLVIDO`. Um empréstimo não pode ser devolvido duas vezes. O status `ATRASADO` é atualizado automaticamente quando o empréstimo é consultado depois do prazo.
6. O usuário não pode pegar dois exemplares do mesmo livro ao mesmo tempo.
7. ISBN, matrícula e e-mail são únicos.
8. Livros e usuários com empréstimos registrados não podem ser removidos, para preservar o histórico.

## Padrões de projeto aplicados

A justificativa completa está em [`docs/PADROES.md`](docs/PADROES.md). Resumo:

| Padrão | Tipo | Onde | Problema que resolve |
|--------|------|------|----------------------|
| **Strategy** | GoF comportamental | `src/domain/strategies/` | O prazo de devolução varia por tipo de usuário. Cada regra é uma classe (`PrazoAlunoStrategy`, `PrazoProfessorStrategy`), sem `if/else` por tipo espalhado pelo código. |
| **Factory Method** | GoF criacional | `src/domain/factories/` | Criar empréstimo de aluno ou de professor segue os mesmos passos. O método `criarPoliticaDePrazo()` é sobrescrito por `EmprestimoAlunoFactory` e `EmprestimoProfessorFactory`, então o use case não conhece os tipos. |
| **Singleton** | GoF criacional | `src/infrastructure/database/Database.js` | Garante uma única conexão (pool) com o SQLite em toda a aplicação. |
| **Repository** (Pure Fabrication + Indirection) | GRASP | contratos em `src/domain/repositories/`, implementação em `src/infrastructure/repositories/` | Isola o acesso a dados: os use cases dependem do contrato, não do Sequelize. |
| **Information Expert, Creator, Controller** | GRASP | entidades, fábricas e controllers | Cada responsabilidade fica com quem tem a informação para cumpri-la. |

Os princípios **SOLID** e o uso de **DDD** também estão explicados em [`docs/PADROES.md`](docs/PADROES.md). Em resumo: um use case por operação (SRP), extensão por novas Strategies/Factories (OCP) e injeção de dependências pelo construtor, montada num único lugar, `src/container.js` (DIP).

## Tecnologias

| Categoria | Tecnologia |
|-----------|-----------|
| Linguagem | JavaScript (Node.js ≥ 18) |
| Framework HTTP | Express 4 |
| Banco de dados | SQLite (arquivo local, criado automaticamente) |
| ORM | Sequelize |
| Validação | Zod |
| Testes | Jest + Supertest |
| Documentação | Swagger UI Express + swagger-autogen |
| Qualidade | ESLint + Prettier |

## Como rodar o projeto

Pré-requisito: **Node.js 18 ou superior**.

```bash
# 1. Clonar e entrar na pasta
git clone https://github.com/samoksss/biblioteca-api.git
cd biblioteca-api

# 2. Instalar as dependências
npm install

# 3. Criar o arquivo de variáveis de ambiente
cp .env.example .env          # no Windows (cmd): copy .env.example .env

# 4. (Opcional) Popular o banco com livros e usuários de exemplo
npm run seed

# 5. Iniciar a API
npm start                     # ou: npm run dev (reinicia ao salvar)
```

A API sobe em `http://localhost:3000`. O banco SQLite (`database.sqlite`) e as tabelas são criados na primeira execução.

## Como rodar os testes

```bash
npm test                 # todos os testes
npm run test:coverage    # testes + relatório de cobertura (mínimo exigido: 40%)
npm run test:unit        # só os unitários
npm run test:integration # só os de integração (API + banco em memória)
```

Resultado atual: **109 testes passando** e cobertura de **98,8% das instruções** (o relatório HTML fica em `coverage/index.html` depois de rodar `npm run test:coverage`).

- **Testes unitários** (`tests/unit`): entidades, Strategy, Factory Method, política de empréstimo e todos os use cases. Os repositórios são substituídos por **mocks** (`jest.fn()` e `jest.mock()`), então esses testes não acessam o banco.
- **Testes de integração** (`tests/integration`): sobem o Express com SQLite em memória e fazem requisições HTTP com Supertest. Um relógio controlado simula a passagem dos dias para testar o atraso de ponta a ponta.
- **TDD:** a `PoliticaDeEmprestimo` (limite de 3 empréstimos, bloqueio por atraso, exemplar disponível) foi desenvolvida com o ciclo vermelho → verde → refatoração. O registro de cada fase, com a saída do Jest, está em [`docs/TDD.md`](docs/TDD.md).

## Documentação Swagger

Com a API rodando, acesse: **http://localhost:3000/api-docs**

Todos os endpoints estão documentados com método, rota, descrição, parâmetros (path, query e body), códigos de resposta e exemplos de payload. Para regenerar o `swagger.json` depois de alterar as rotas:

```bash
npm run swagger
```

## Endpoints

Prefixo: `/api`

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/livros` | Lista livros (filtros: `categoria`, `autor`, `titulo`) |
| GET | `/livros/:id` | Busca livro |
| POST | `/livros` | Cadastra livro |
| PUT | `/livros/:id` | Atualiza livro |
| DELETE | `/livros/:id` | Remove livro |
| GET | `/usuarios` | Lista usuários (filtro: `tipo`) |
| GET | `/usuarios/:id` | Busca usuário |
| POST | `/usuarios` | Cadastra usuário |
| PUT | `/usuarios/:id` | Atualiza usuário |
| DELETE | `/usuarios/:id` | Remove usuário |
| GET | `/emprestimos` | Lista empréstimos (filtros: `status`, `usuarioId`, `livroId`) |
| GET | `/emprestimos/:id` | Busca empréstimo |
| POST | `/emprestimos` | Realiza empréstimo (aplica as regras de negócio) |
| PATCH | `/emprestimos/:id/devolucao` | Registra a devolução |

**Códigos de resposta:**

| Código | Quando |
|--------|--------|
| 200 | Consulta ou atualização bem-sucedida |
| 201 | Recurso criado |
| 204 | Recurso removido (sem corpo) |
| 400 | Dados de entrada inválidos (validação Zod, JSON malformado, id não numérico) |
| 404 | Recurso ou rota não encontrada |
| 409 | ISBN, matrícula ou e-mail já cadastrado |
| 422 | Regra de negócio violada (ex.: limite de 3 empréstimos, usuário com atraso) |
| 500 | Erro inesperado no servidor |

Exemplo de erro:

```json
{
  "erro": {
    "tipo": "BusinessRuleError",
    "mensagem": "Usuário possui devolução atrasada e não pode fazer novos empréstimos."
  }
}
```

### Exemplo rápido com curl

```bash
curl -X POST http://localhost:3000/api/livros -H "Content-Type: application/json" \
  -d '{"titulo":"Dom Casmurro","autor":"Machado de Assis","isbn":"978-85-359-1066-3","categoria":"Romance","exemplaresDisponiveis":3}'

curl -X POST http://localhost:3000/api/usuarios -H "Content-Type: application/json" \
  -d '{"nome":"Ana Souza","matricula":"A2026001","email":"ana@escola.edu.br","tipo":"ALUNO"}'

curl -X POST http://localhost:3000/api/emprestimos -H "Content-Type: application/json" \
  -d '{"livroId":1,"usuarioId":1}'

curl -X PATCH http://localhost:3000/api/emprestimos/1/devolucao
```

## Estrutura de pastas

```
biblioteca-api/
├── src/
│   ├── domain/                    # Núcleo: não depende de Express, Sequelize nem Zod
│   │   ├── entities/              # Livro, Usuario, Emprestimo (entidades DDD com regras)
│   │   ├── services/              # PoliticaDeEmprestimo (serviço de domínio, feito com TDD)
│   │   ├── strategies/            # GoF Strategy: prazo de devolução por tipo de usuário
│   │   ├── factories/             # GoF Factory Method: criação de empréstimos
│   │   ├── repositories/          # Contratos (interfaces) dos repositórios — DIP
│   │   └── errors/                # Erros de domínio (sem status HTTP)
│   ├── application/
│   │   └── useCases/              # Um use case por operação (livros, usuarios, emprestimos)
│   ├── infrastructure/
│   │   ├── database/              # Database (GoF Singleton) e models do Sequelize
│   │   ├── repositories/          # Implementações Sequelize dos repositórios
│   │   └── mappers/               # Conversão model do banco ⇄ entidade de domínio
│   ├── interfaces/
│   │   ├── controllers/           # Traduzem HTTP ⇄ use case (GRASP Controller)
│   │   ├── routes/                # Rotas Express + anotações do Swagger
│   │   ├── middlewares/           # Validação (Zod) e tratamento central de erros
│   │   └── validators/            # Schemas Zod
│   ├── utils/                     # Datas, relógio injetável, asyncHandler
│   ├── container.js               # Composition Root: injeção de dependências
│   ├── app.js                     # Configuração do Express (rotas, Swagger, erros)
│   └── server.js                  # Ponto de entrada (conecta no banco e sobe o servidor)
├── tests/
│   ├── unit/                      # Testes unitários com mocks
│   ├── integration/               # Testes de integração com Supertest
│   └── helpers/                   # Dados e mocks reutilizáveis
├── docs/
│   ├── diagramas/                 # Diagrama de Classes e de Arquitetura (PNG, SVG e fonte .dot)
│   ├── tdd-evidencias/            # Saída do Jest em cada fase do TDD
│   ├── PADROES.md                 # Justificativa dos padrões e do SOLID
│   └── TDD.md                     # Funcionalidade desenvolvida com TDD
├── scripts/
│   ├── gerarSwagger.js            # Gera o swagger.json (swagger-autogen)
│   └── seed.js                    # Dados de exemplo
├── swagger.json                   # Documentação OpenAPI gerada
├── jest.config.js
├── .eslintrc.json
├── .prettierrc
├── .env.example
└── package.json
```

**Regra de dependência:** `interfaces → application → domain ← infrastructure`. O domínio não conhece nenhuma outra camada; a infraestrutura implementa os contratos definidos no domínio.

## Diagramas

- Diagrama de Classes: [`docs/diagramas/diagrama-classes.png`](docs/diagramas/diagrama-classes.png)
- Diagrama de Pacotes / Arquitetura: [`docs/diagramas/diagrama-arquitetura.png`](docs/diagramas/diagrama-arquitetura.png)

![Diagrama de Classes](docs/diagramas/diagrama-classes.png)

![Diagrama de Arquitetura](docs/diagramas/diagrama-arquitetura.png)

Os arquivos `.dot` são a fonte (Graphviz). Para regenerar: `dot -Tpng -Gdpi=130 docs/diagramas/diagrama-classes.dot -o docs/diagramas/diagrama-classes.png`.

## Scripts disponíveis

| Comando | O que faz |
|---------|-----------|
| `npm start` | Inicia a API |
| `npm run dev` | Inicia com reinício automático |
| `npm test` | Roda os testes |
| `npm run test:coverage` | Testes + cobertura |
| `npm run swagger` | Regenera o `swagger.json` |
| `npm run seed` | Recria o banco com dados de exemplo |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |
