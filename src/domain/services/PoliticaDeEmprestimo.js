const { BusinessRuleError } = require('../errors');

/** Máximo de empréstimos em aberto (ATIVO ou ATRASADO) por usuário. */
const LIMITE_EMPRESTIMOS_SIMULTANEOS = 3;

/**
 * Serviço de domínio (DDD) com as regras para AUTORIZAR um empréstimo.
 *
 * Por que um serviço de domínio? As regras envolvem várias entidades ao mesmo
 * tempo (usuário, livro e os empréstimos em aberto), então não pertencem a
 * nenhuma entidade sozinha. A classe não acessa banco: recebe tudo pronto do
 * use case, o que facilita os testes.
 *
 * Desenvolvido com TDD — ver docs/TDD.md.
 */
class PoliticaDeEmprestimo {
  constructor({ limiteSimultaneos = LIMITE_EMPRESTIMOS_SIMULTANEOS } = {}) {
    this.limiteSimultaneos = limiteSimultaneos;
  }

  /**
   * Lança BusinessRuleError na primeira regra violada.
   * A ordem importa: o atraso é verificado primeiro porque é a pendência mais
   * grave e é a mensagem mais útil para o usuário resolver.
   */
  verificar({ livro, emprestimosEmAberto, hoje }) {
    this.#bloquearSeHouverAtraso(emprestimosEmAberto, hoje);
    this.#bloquearSeAtingiuLimite(emprestimosEmAberto);
    this.#bloquearSeJaEstaComOLivro(emprestimosEmAberto, livro);
    this.#bloquearSeNaoHaExemplar(livro);
  }

  #bloquearSeHouverAtraso(emprestimosEmAberto, hoje) {
    if (emprestimosEmAberto.some((emprestimo) => emprestimo.estaAtrasado(hoje))) {
      throw new BusinessRuleError(
        'Usuário possui devolução atrasada e não pode fazer novos empréstimos.',
      );
    }
  }

  #bloquearSeAtingiuLimite(emprestimosEmAberto) {
    if (emprestimosEmAberto.length >= this.limiteSimultaneos) {
      throw new BusinessRuleError(
        `Usuário atingiu o limite de ${this.limiteSimultaneos} empréstimos simultâneos.`,
      );
    }
  }

  #bloquearSeJaEstaComOLivro(emprestimosEmAberto, livro) {
    if (emprestimosEmAberto.some((emprestimo) => emprestimo.livroId === livro.id)) {
      throw new BusinessRuleError('Usuário já está com um exemplar deste livro.');
    }
  }

  #bloquearSeNaoHaExemplar(livro) {
    if (!livro.temExemplarDisponivel()) {
      throw new BusinessRuleError(`O livro "${livro.titulo}" não tem exemplares disponíveis.`);
    }
  }
}

module.exports = { PoliticaDeEmprestimo, LIMITE_EMPRESTIMOS_SIMULTANEOS };
