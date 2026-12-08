/** "Interface" do repositório de empréstimos (DIP). Ver LivroRepository. */
/* eslint-disable no-unused-vars */
class EmprestimoRepository {
  async criar(emprestimo) {
    throw new Error('Método não implementado: criar');
  }
  async buscarPorId(id) {
    throw new Error('Método não implementado: buscarPorId');
  }
  /** @param {{ usuarioId?: number, livroId?: number }} filtros */
  async listar(filtros) {
    throw new Error('Método não implementado: listar');
  }
  /** Empréstimos ATIVOS ou ATRASADOS do usuário. */
  async listarEmAbertoPorUsuario(usuarioId) {
    throw new Error('Método não implementado: listarEmAbertoPorUsuario');
  }
  async contarPorLivro(livroId) {
    throw new Error('Método não implementado: contarPorLivro');
  }
  async contarPorUsuario(usuarioId) {
    throw new Error('Método não implementado: contarPorUsuario');
  }
  async atualizar(emprestimo) {
    throw new Error('Método não implementado: atualizar');
  }
}

module.exports = { EmprestimoRepository };
