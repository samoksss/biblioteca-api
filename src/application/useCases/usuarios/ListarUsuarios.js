/** Use case: listar usuários (filtro opcional por tipo). */
class ListarUsuarios {
  constructor({ usuarioRepository }) {
    this.usuarioRepository = usuarioRepository;
  }

  async executar(filtros = {}) {
    return this.usuarioRepository.listar(filtros);
  }
}

module.exports = { ListarUsuarios };
