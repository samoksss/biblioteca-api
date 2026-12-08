const { NotFoundError, BusinessRuleError } = require('../../../domain/errors');

/**
 * Use case: remover um livro.
 * Regra: livro que já teve empréstimos não é apagado, para não perder o histórico.
 */
class RemoverLivro {
  constructor({ livroRepository, emprestimoRepository }) {
    this.livroRepository = livroRepository;
    this.emprestimoRepository = emprestimoRepository;
  }

  async executar(id) {
    const livro = await this.livroRepository.buscarPorId(id);
    if (!livro) throw new NotFoundError(`Livro ${id} não encontrado.`);

    if ((await this.emprestimoRepository.contarPorLivro(id)) > 0) {
      throw new BusinessRuleError(
        'Livro possui empréstimos registrados e não pode ser removido (preservação do histórico).',
      );
    }
    await this.livroRepository.remover(id);
  }
}

module.exports = { RemoverLivro };
