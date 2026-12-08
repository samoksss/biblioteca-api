const { NotFoundError } = require('../../../domain/errors');

/** Use case: buscar empréstimo pelo id, já com o status de atraso atualizado. */
class BuscarEmprestimoPorId {
  constructor({ emprestimoRepository, relogio }) {
    this.emprestimoRepository = emprestimoRepository;
    this.relogio = relogio;
  }

  async executar(id) {
    const emprestimo = await this.emprestimoRepository.buscarPorId(id);
    if (!emprestimo) throw new NotFoundError(`Empréstimo ${id} não encontrado.`);

    if (emprestimo.atualizarStatus(this.relogio.agora())) {
      await this.emprestimoRepository.atualizar(emprestimo);
    }
    return emprestimo;
  }
}

module.exports = { BuscarEmprestimoPorId };
