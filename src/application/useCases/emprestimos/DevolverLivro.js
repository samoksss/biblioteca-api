const { NotFoundError } = require('../../../domain/errors');

/**
 * Use case: registrar a devolução de um empréstimo.
 * Regra: ao devolver, o livro ganha de volta 1 exemplar disponível.
 */
class DevolverLivro {
  constructor({ livroRepository, emprestimoRepository, relogio }) {
    this.livroRepository = livroRepository;
    this.emprestimoRepository = emprestimoRepository;
    this.relogio = relogio;
  }

  async executar(emprestimoId) {
    const emprestimo = await this.emprestimoRepository.buscarPorId(emprestimoId);
    if (!emprestimo) throw new NotFoundError(`Empréstimo ${emprestimoId} não encontrado.`);

    const hoje = this.relogio.agora();
    emprestimo.registrarDevolucao(hoje); // lança erro se já foi devolvido

    const livro = await this.livroRepository.buscarPorId(emprestimo.livroId);
    livro.devolverExemplar();
    await this.livroRepository.atualizar(livro);

    const atualizado = await this.emprestimoRepository.atualizar(emprestimo);
    return { emprestimo: atualizado, diasDeAtraso: atualizado.diasDeAtraso(hoje) };
  }
}

module.exports = { DevolverLivro };
