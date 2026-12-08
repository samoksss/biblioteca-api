const { NotFoundError, ConflictError } = require('../../../domain/errors');

/** Use case: atualizar usuário (PUT), mantendo matrícula e e-mail únicos. */
class AtualizarUsuario {
  constructor({ usuarioRepository }) {
    this.usuarioRepository = usuarioRepository;
  }

  async executar(id, dados) {
    const usuario = await this.usuarioRepository.buscarPorId(id);
    if (!usuario) throw new NotFoundError(`Usuário ${id} não encontrado.`);

    if (dados.matricula !== usuario.matricula) {
      if (await this.usuarioRepository.buscarPorMatricula(dados.matricula)) {
        throw new ConflictError(`Já existe um usuário com a matrícula ${dados.matricula}.`);
      }
    }
    if (dados.email !== usuario.email) {
      if (await this.usuarioRepository.buscarPorEmail(dados.email)) {
        throw new ConflictError(`Já existe um usuário com o e-mail ${dados.email}.`);
      }
    }

    usuario.atualizar(dados);
    return this.usuarioRepository.atualizar(usuario);
  }
}

module.exports = { AtualizarUsuario };
