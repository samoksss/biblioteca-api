const { EmprestimoFactory } = require('./EmprestimoFactory');
const { PrazoProfessorStrategy } = require('../strategies/PrazoProfessorStrategy');

/** PADRÃO GoF: FACTORY METHOD (criador concreto) — empréstimos de professores. */
class EmprestimoProfessorFactory extends EmprestimoFactory {
  criarPoliticaDePrazo() {
    return new PrazoProfessorStrategy();
  }
}

module.exports = { EmprestimoProfessorFactory };
