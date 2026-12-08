const { BusinessRuleError } = require('../errors');

class PoliticaDeEmprestimo {
  verificar({ livro, emprestimosEmAberto, hoje }) {
    if (emprestimosEmAberto.some((e) => e.estaAtrasado(hoje))) {
      throw new BusinessRuleError(
        'Usuário possui devolução atrasada e não pode fazer novos empréstimos.',
      );
    }
    if (emprestimosEmAberto.length >= 3) {
      throw new BusinessRuleError('Usuário atingiu o limite de 3 empréstimos simultâneos.');
    }
    if (emprestimosEmAberto.some((e) => e.livroId === livro.id)) {
      throw new BusinessRuleError('Usuário já está com um exemplar deste livro.');
    }
    if (!livro.temExemplarDisponivel()) {
      throw new BusinessRuleError(`O livro "${livro.titulo}" não tem exemplares disponíveis.`);
    }
  }
}

module.exports = { PoliticaDeEmprestimo };