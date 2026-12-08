const { TipoUsuario } = require('../entities/Usuario');
const { EmprestimoAlunoFactory } = require('./EmprestimoAlunoFactory');
const { EmprestimoProfessorFactory } = require('./EmprestimoProfessorFactory');
const { ValidationError } = require('../errors');

/**
 * Escolhe a fábrica de empréstimo pelo tipo do usuário.
 *
 * SOLID Open/Closed: para criar um novo tipo (ex: FUNCIONARIO com 10 dias),
 * basta criar uma nova Strategy + Factory e registrar aqui. Os use cases
 * e as fábricas existentes não precisam ser modificados.
 */
const fabricas = {
  [TipoUsuario.ALUNO]: new EmprestimoAlunoFactory(),
  [TipoUsuario.PROFESSOR]: new EmprestimoProfessorFactory(),
};

function obterFabricaDeEmprestimo(tipoUsuario) {
  const fabrica = fabricas[tipoUsuario];
  if (!fabrica) {
    throw new ValidationError(`Não existe regra de empréstimo para o tipo "${tipoUsuario}".`);
  }
  return fabrica;
}

module.exports = { obterFabricaDeEmprestimo };
