/**
 * Composition Root — o ÚNICO lugar onde as classes concretas são instanciadas
 * e ligadas entre si (Injeção de Dependência manual).
 *
 * Controllers recebem use cases; use cases recebem repositories, a política
 * de empréstimo, a fábrica e o relógio. Nenhuma dessas classes faz `new` das
 * suas dependências, por isso nos testes trocamos tudo por mocks.
 */
const { Database } = require('./infrastructure/database/Database');
const {
  SequelizeLivroRepository,
} = require('./infrastructure/repositories/SequelizeLivroRepository');
const {
  SequelizeUsuarioRepository,
} = require('./infrastructure/repositories/SequelizeUsuarioRepository');
const {
  SequelizeEmprestimoRepository,
} = require('./infrastructure/repositories/SequelizeEmprestimoRepository');

const { PoliticaDeEmprestimo } = require('./domain/services/PoliticaDeEmprestimo');
const { obterFabricaDeEmprestimo } = require('./domain/factories/fabricaPorTipoDeUsuario');
const { relogioDoSistema } = require('./utils/relogio');

const { CriarLivro } = require('./application/useCases/livros/CriarLivro');
const { ListarLivros } = require('./application/useCases/livros/ListarLivros');
const { BuscarLivroPorId } = require('./application/useCases/livros/BuscarLivroPorId');
const { AtualizarLivro } = require('./application/useCases/livros/AtualizarLivro');
const { RemoverLivro } = require('./application/useCases/livros/RemoverLivro');
const { CriarUsuario } = require('./application/useCases/usuarios/CriarUsuario');
const { ListarUsuarios } = require('./application/useCases/usuarios/ListarUsuarios');
const { BuscarUsuarioPorId } = require('./application/useCases/usuarios/BuscarUsuarioPorId');
const { AtualizarUsuario } = require('./application/useCases/usuarios/AtualizarUsuario');
const { RemoverUsuario } = require('./application/useCases/usuarios/RemoverUsuario');
const { RealizarEmprestimo } = require('./application/useCases/emprestimos/RealizarEmprestimo');
const { DevolverLivro } = require('./application/useCases/emprestimos/DevolverLivro');
const { ListarEmprestimos } = require('./application/useCases/emprestimos/ListarEmprestimos');
const {
  BuscarEmprestimoPorId,
} = require('./application/useCases/emprestimos/BuscarEmprestimoPorId');

const { LivroController } = require('./interfaces/controllers/LivroController');
const { UsuarioController } = require('./interfaces/controllers/UsuarioController');
const { EmprestimoController } = require('./interfaces/controllers/EmprestimoController');

function criarContainer({ database = Database.getInstance(), relogio = relogioDoSistema } = {}) {
  const { LivroModel, UsuarioModel, EmprestimoModel } = database.models;

  const repos = {
    livroRepository: new SequelizeLivroRepository({ LivroModel }),
    usuarioRepository: new SequelizeUsuarioRepository({ UsuarioModel }),
    emprestimoRepository: new SequelizeEmprestimoRepository({ EmprestimoModel }),
  };
  const deps = {
    ...repos,
    politicaDeEmprestimo: new PoliticaDeEmprestimo(),
    obterFabricaDeEmprestimo,
    relogio,
  };

  return {
    livroController: new LivroController({
      criarLivro: new CriarLivro(deps),
      listarLivros: new ListarLivros(deps),
      buscarLivroPorId: new BuscarLivroPorId(deps),
      atualizarLivro: new AtualizarLivro(deps),
      removerLivro: new RemoverLivro(deps),
    }),
    usuarioController: new UsuarioController({
      criarUsuario: new CriarUsuario(deps),
      listarUsuarios: new ListarUsuarios(deps),
      buscarUsuarioPorId: new BuscarUsuarioPorId(deps),
      atualizarUsuario: new AtualizarUsuario(deps),
      removerUsuario: new RemoverUsuario(deps),
    }),
    emprestimoController: new EmprestimoController({
      realizarEmprestimo: new RealizarEmprestimo(deps),
      devolverLivro: new DevolverLivro(deps),
      listarEmprestimos: new ListarEmprestimos(deps),
      buscarEmprestimoPorId: new BuscarEmprestimoPorId(deps),
    }),
  };
}

module.exports = { criarContainer };
