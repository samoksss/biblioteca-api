const { NotFoundError } = require('../../../domain/errors');

/**
 * Use case: realizar um empréstimo.
 *
 * Orquestra o fluxo, sem conter as regras em si:
 *  1. busca usuário, livro e empréstimos em aberto (repositories);
 *  2. pede para a PoliticaDeEmprestimo validar (serviço de domínio);
 *  3. pede para a fábrica certa criar o empréstimo (Factory Method + Strategy);
 *  4. retira um exemplar do livro e salva tudo.
 *
 * Todas as dependências chegam pelo construtor (Injeção de Dependência / DIP).
 */
class RealizarEmprestimo {
  constructor({
    livroRepository,
    usuarioRepository,
    emprestimoRepository,
    politicaDeEmprestimo,
    obterFabricaDeEmprestimo,
    relogio,
  }) {
    this.livroRepository = livroRepository;
    this.usuarioRepository = usuarioRepository;
    this.emprestimoRepository = emprestimoRepository;
    this.politicaDeEmprestimo = politicaDeEmprestimo;
    this.obterFabricaDeEmprestimo = obterFabricaDeEmprestimo;
    this.relogio = relogio;
  }

  async executar({ livroId, usuarioId }) {
    const usuario = await this.usuarioRepository.buscarPorId(usuarioId);
    if (!usuario) throw new NotFoundError(`Usuário ${usuarioId} não encontrado.`);

    const livro = await this.livroRepository.buscarPorId(livroId);
    if (!livro) throw new NotFoundError(`Livro ${livroId} não encontrado.`);

    const hoje = this.relogio.agora();
    const emprestimosEmAberto = await this.emprestimoRepository.listarEmAbertoPorUsuario(usuarioId);

    this.politicaDeEmprestimo.verificar({ usuario, livro, emprestimosEmAberto, hoje });

    const fabrica = this.obterFabricaDeEmprestimo(usuario.tipo);
    const emprestimo = fabrica.criar({ livro, usuario, dataEmprestimo: hoje });

    livro.retirarExemplar();
    await this.livroRepository.atualizar(livro);
    return this.emprestimoRepository.criar(emprestimo);
  }
}

module.exports = { RealizarEmprestimo };
