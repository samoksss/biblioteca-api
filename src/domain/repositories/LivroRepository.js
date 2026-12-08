/**
 * "Interface" do repositório de livros (DIP — Dependency Inversion).
 *
 * JavaScript não tem interface, então usamos uma classe base cujos métodos
 * lançam erro. Os use cases dependem DESTE contrato, nunca do Sequelize.
 * A implementação concreta fica em infrastructure/repositories.
 */
/* eslint-disable no-unused-vars */
class LivroRepository {
  async criar(livro) {
    throw new Error('Método não implementado: criar');
  }
  async buscarPorId(id) {
    throw new Error('Método não implementado: buscarPorId');
  }
  async buscarPorIsbn(isbn) {
    throw new Error('Método não implementado: buscarPorIsbn');
  }
  /** @param {{ categoria?: string, autor?: string, titulo?: string }} filtros */
  async listar(filtros) {
    throw new Error('Método não implementado: listar');
  }
  async atualizar(livro) {
    throw new Error('Método não implementado: atualizar');
  }
  async remover(id) {
    throw new Error('Método não implementado: remover');
  }
}

module.exports = { LivroRepository };
