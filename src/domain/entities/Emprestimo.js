const { BusinessRuleError, ValidationError } = require('../errors');
const { diasEntre } = require('../../utils/datas');

/** Fluxo de status: ATIVO -> ATRASADO -> DEVOLVIDO, ou ATIVO -> DEVOLVIDO. */
const StatusEmprestimo = Object.freeze({
  ATIVO: 'ATIVO',
  ATRASADO: 'ATRASADO',
  DEVOLVIDO: 'DEVOLVIDO',
});

/**
 * Entidade de domínio Empréstimo (DDD).
 *
 * GRASP Information Expert: o empréstimo tem as datas, então é ele quem sabe
 * dizer se está atrasado, quantos dias de atraso tem e como mudar de status.
 */
class Emprestimo {
  constructor({
    id = null,
    livroId,
    usuarioId,
    dataEmprestimo,
    dataDevolucaoPrevista,
    dataDevolucao = null,
    status = StatusEmprestimo.ATIVO,
  }) {
    if (!livroId || !usuarioId) {
      throw new ValidationError('Empréstimo precisa de um livro e de um usuário.');
    }
    if (!(dataEmprestimo instanceof Date) || !(dataDevolucaoPrevista instanceof Date)) {
      throw new ValidationError('Datas do empréstimo inválidas.');
    }
    if (dataDevolucaoPrevista < dataEmprestimo) {
      throw new ValidationError('A devolução prevista não pode ser antes do empréstimo.');
    }
    if (!Object.values(StatusEmprestimo).includes(status)) {
      throw new ValidationError(`Status de empréstimo inválido: "${status}".`);
    }
    this.id = id;
    this.livroId = livroId;
    this.usuarioId = usuarioId;
    this.dataEmprestimo = dataEmprestimo;
    this.dataDevolucaoPrevista = dataDevolucaoPrevista;
    this.dataDevolucao = dataDevolucao;
    this.status = status;
  }

  /** Em aberto = o livro ainda não voltou (ATIVO ou ATRASADO). */
  estaEmAberto() {
    return this.status !== StatusEmprestimo.DEVOLVIDO;
  }

  estaAtrasado(hoje) {
    return this.estaEmAberto() && hoje > this.dataDevolucaoPrevista;
  }

  diasDeAtraso(hoje) {
    const referencia = this.dataDevolucao ?? hoje;
    return diasEntre(this.dataDevolucaoPrevista, referencia);
  }

  /**
   * Passa ATIVO -> ATRASADO quando o prazo venceu.
   * Retorna true se o status mudou (para o use case saber se precisa salvar).
   */
  atualizarStatus(hoje) {
    if (this.status === StatusEmprestimo.ATIVO && this.estaAtrasado(hoje)) {
      this.status = StatusEmprestimo.ATRASADO;
      return true;
    }
    return false;
  }

  registrarDevolucao(hoje) {
    if (!this.estaEmAberto()) {
      throw new BusinessRuleError('Este empréstimo já foi devolvido.');
    }
    this.dataDevolucao = hoje;
    this.status = StatusEmprestimo.DEVOLVIDO;
  }

  toJSON() {
    return {
      id: this.id,
      livroId: this.livroId,
      usuarioId: this.usuarioId,
      dataEmprestimo: this.dataEmprestimo.toISOString(),
      dataDevolucaoPrevista: this.dataDevolucaoPrevista.toISOString(),
      dataDevolucao: this.dataDevolucao ? this.dataDevolucao.toISOString() : null,
      status: this.status,
    };
  }
}

module.exports = { Emprestimo, StatusEmprestimo };
