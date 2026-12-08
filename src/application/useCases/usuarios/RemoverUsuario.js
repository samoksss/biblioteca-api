const { NotFoundError, BusinessRuleError } = require('../../../domain/errors');

/** Use case: remover usuário. Quem tem empréstimos registrados não é apagado. */
class RemoverUsuario {
  constructor({ usuarioRepository, emprestimoRepository }) {
    this.usuarioRepository = usuarioRepository;
    this.emprestimoRepository = emprestimoRepository;
  }

  async executar(id) {
    const usuario = await this.usuarioRepository.buscarPorId(id);
    if (!usuario) throw new NotFoundError(`Usuário ${id} não encontrado.`);

    if ((await this.emprestimoRepository.contarPorUsuario(id)) > 0) {
      throw new BusinessRuleError(
        'Usuário possui empréstimos registrados e não pode ser removido (preservação do histórico).',
      );
    }
    await this.usuarioRepository.remover(id);
  }
}

module.exports = { RemoverUsuario };
