/** "Interface" do repositório de usuários (DIP). Ver LivroRepository. */
/* eslint-disable no-unused-vars */
class UsuarioRepository {
  async criar(usuario) {
    throw new Error('Método não implementado: criar');
  }
  async buscarPorId(id) {
    throw new Error('Método não implementado: buscarPorId');
  }
  async buscarPorMatricula(matricula) {
    throw new Error('Método não implementado: buscarPorMatricula');
  }
  async buscarPorEmail(email) {
    throw new Error('Método não implementado: buscarPorEmail');
  }
  /** @param {{ tipo?: string }} filtros */
  async listar(filtros) {
    throw new Error('Método não implementado: listar');
  }
  async atualizar(usuario) {
    throw new Error('Método não implementado: atualizar');
  }
  async remover(id) {
    throw new Error('Método não implementado: remover');
  }
}

module.exports = { UsuarioRepository };
