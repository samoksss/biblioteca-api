const { EmprestimoFactory } = require('./EmprestimoFactory');
const { PrazoAlunoStrategy } = require('../strategies/PrazoAlunoStrategy');

/** PADRÃO GoF: FACTORY METHOD (criador concreto) — empréstimos de alunos. */
class EmprestimoAlunoFactory extends EmprestimoFactory {
  criarPoliticaDePrazo() {
    return new PrazoAlunoStrategy();
  }
}

module.exports = { EmprestimoAlunoFactory };
