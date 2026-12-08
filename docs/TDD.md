# Funcionalidade desenvolvida com TDD

**Funcionalidade:** `PoliticaDeEmprestimo`, o serviço de domínio que autoriza (ou bloqueia) um novo empréstimo.

- Código: [`src/domain/services/PoliticaDeEmprestimo.js`](../src/domain/services/PoliticaDeEmprestimo.js)
- Teste: [`tests/unit/domain/PoliticaDeEmprestimo.test.js`](../tests/unit/domain/PoliticaDeEmprestimo.test.js)
- Saídas do Jest em cada fase: pasta [`docs/tdd-evidencias/`](tdd-evidencias/)

Escolhemos essa funcionalidade porque ela concentra as principais regras de negócio do sistema, como sugere o enunciado ("testem a regra 'usuário com empréstimo atrasado não pode pegar novo livro' antes de implementar").

## Regras especificadas pelos testes

| # | Regra | Teste |
|---|-------|-------|
| 1 | Usuário com devolução atrasada não pode fazer novo empréstimo | `bloqueia novo empréstimo se o usuário tem devolução atrasada` |
| 2 | No máximo 3 empréstimos simultâneos | `bloqueia o 4º empréstimo simultâneo` e `permite o 3º empréstimo simultâneo` |
| 3 | Livro sem exemplar disponível não pode ser emprestado | `bloqueia empréstimo de livro sem exemplares disponíveis` |
| 4 | Usuário não pode pegar o mesmo livro duas vezes ao mesmo tempo | `bloqueia se o usuário já está com um exemplar do mesmo livro` |
| 5 | Se houver atraso e limite ao mesmo tempo, a mensagem é a do atraso | `a regra de atraso tem prioridade sobre a de limite` |

## Ciclo vermelho → verde → refatoração

### 1. Vermelho: o teste vem primeiro

Escrevemos os 7 casos de teste **antes** de existir qualquer código da política. A primeira execução falhou porque o módulo nem existia ([saída completa](tdd-evidencias/1-vermelho-modulo-inexistente.txt)):

```
Cannot find module '../../../src/domain/services/PoliticaDeEmprestimo'
Test Suites: 1 failed, 1 total
```

Para ver as **asserções** falhando (e não só o `require`), criamos a classe com um `verificar()` vazio ([saída completa](tdd-evidencias/2-vermelho-regras-falhando.txt)):

```
● bloqueia novo empréstimo se o usuário tem devolução atrasada
    Expected message: "Usuário possui devolução atrasada e não pode fazer novos empréstimos."
    Received function did not throw
...
Tests:       5 failed, 2 passed, 7 total
```

Os 2 que passaram são os casos em que **nenhuma** exceção é esperada (empréstimo permitido), o que é coerente com um método vazio.

### 2. Verde: a implementação mínima

Escrevemos o código mais simples que fazia os testes passarem: quatro `if` seguidos dentro de `verificar()`, com o número `3` fixo no código.

```
Tests:       7 passed, 7 total
```

### 3. Refatoração, sem mudar o comportamento

Com os testes verdes como rede de segurança, melhoramos o código:

- o número mágico `3` virou a constante `LIMITE_EMPRESTIMOS_SIMULTANEOS`, que também pode ser passada no construtor;
- cada regra foi para um método privado com nome descritivo (`#bloquearSeHouverAtraso`, `#bloquearSeAtingiuLimite`, ...), deixando `verificar()` legível como uma lista de regras;
- comentários explicando por que a classe é um serviço de domínio e por que a ordem das regras importa.

Rodamos os testes de novo e eles continuaram passando:

```
Tests:       7 passed, 7 total
```

## Como reproduzir

```bash
npx jest tests/unit/domain/PoliticaDeEmprestimo.test.js
```
