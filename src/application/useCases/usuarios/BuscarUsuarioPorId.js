const { NotFoundError } = require('../../../domain/errors');

/** Use case: buscar usuário pelo id (404 se não existir). */
class BuscarUsuarioPorId {
  constructor({ usuarioRepository }) {
    this.usuarioRepository = usuarioRepository;
  }

  async executar(id) {
    const usuario = await this.usuarioRepository.buscarPorId(id);
    if (!usuario) throw new NotFoundError(`Usuário ${id} não encontrado.`);
    return usuario;
  }
}

module.exports = { BuscarUsuarioPorId };
