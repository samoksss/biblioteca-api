const { Livro } = require('../../../domain/entities/Livro');
const { ConflictError } = require('../../../domain/errors');

/** Use case: cadastrar um livro. ISBN não pode se repetir. */
class CriarLivro {
  constructor({ livroRepository }) {
    this.livroRepository = livroRepository;
  }

  async executar(dados) {
    const livro = new Livro(dados);
    if (await this.livroRepository.buscarPorIsbn(livro.isbn)) {
      throw new ConflictError(`Já existe um livro com o ISBN ${livro.isbn}.`);
    }
    return this.livroRepository.criar(livro);
  }
}

module.exports = { CriarLivro };
