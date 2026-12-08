const { Usuario } = require('../../../domain/entities/Usuario');
const { ConflictError } = require('../../../domain/errors');

/** Use case: cadastrar usuário. Matrícula e e-mail são únicos. */
class CriarUsuario {
  constructor({ usuarioRepository }) {
    this.usuarioRepository = usuarioRepository;
  }

  async executar(dados) {
    const usuario = new Usuario(dados);
    if (await this.usuarioRepository.buscarPorMatricula(usuario.matricula)) {
      throw new ConflictError(`Já existe um usuário com a matrícula ${usuario.matricula}.`);
    }
    if (await this.usuarioRepository.buscarPorEmail(usuario.email)) {
      throw new ConflictError(`Já existe um usuário com o e-mail ${usuario.email}.`);
    }
    return this.usuarioRepository.criar(usuario);
  }
}

module.exports = { CriarUsuario };
