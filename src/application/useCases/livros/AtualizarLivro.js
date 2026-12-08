const { NotFoundError, ConflictError } = require('../../../domain/errors');

/** Use case: atualizar os dados de um livro (PUT). */
class AtualizarLivro {
  constructor({ livroRepository }) {
    this.livroRepository = livroRepository;
  }

  async executar(id, dados) {
    const livro = await this.livroRepository.buscarPorId(id);
    if (!livro) throw new NotFoundError(`Livro ${id} não encontrado.`);

    if (dados.isbn !== livro.isbn) {
      const outro = await this.livroRepository.buscarPorIsbn(dados.isbn);
      if (outro) throw new ConflictError(`Já existe um livro com o ISBN ${dados.isbn}.`);
    }

    livro.atualizar(dados);
    return this.livroRepository.atualizar(livro);
  }
}

module.exports = { AtualizarLivro };
