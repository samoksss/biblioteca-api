const { NotFoundError } = require('../../../domain/errors');

/** Use case: buscar um livro pelo id (404 se não existir). */
class BuscarLivroPorId {
  constructor({ livroRepository }) {
    this.livroRepository = livroRepository;
  }

  async executar(id) {
    const livro = await this.livroRepository.buscarPorId(id);
    if (!livro) throw new NotFoundError(`Livro ${id} não encontrado.`);
    return livro;
  }
}

module.exports = { BuscarLivroPorId };
