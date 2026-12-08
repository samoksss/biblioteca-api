/** Use case: listar livros, com filtros opcionais (categoria, autor, título). */
class ListarLivros {
  constructor({ livroRepository }) {
    this.livroRepository = livroRepository;
  }

  async executar(filtros = {}) {
    return this.livroRepository.listar(filtros);
  }
}

module.exports = { ListarLivros };
