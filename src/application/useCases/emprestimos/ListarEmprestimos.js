/**
 * Use case: listar empréstimos (filtros: status, usuarioId, livroId).
 *
 * Antes de responder, atualiza ATIVO -> ATRASADO dos empréstimos com prazo
 * vencido e salva a mudança. Assim o filtro status=ATRASADO já traz os
 * que venceram desde a última consulta.
 */
class ListarEmprestimos {
  constructor({ emprestimoRepository, relogio }) {
    this.emprestimoRepository = emprestimoRepository;
    this.relogio = relogio;
  }

  async executar({ status, usuarioId, livroId } = {}) {
    const hoje = this.relogio.agora();
    const emprestimos = await this.emprestimoRepository.listar({ usuarioId, livroId });

    for (const emprestimo of emprestimos) {
      if (emprestimo.atualizarStatus(hoje)) {
        await this.emprestimoRepository.atualizar(emprestimo);
      }
    }

    return status ? emprestimos.filter((e) => e.status === status) : emprestimos;
  }
}

module.exports = { ListarEmprestimos };
