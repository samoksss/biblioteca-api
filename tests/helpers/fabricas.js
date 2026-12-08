/** Funções auxiliares para montar dados e mocks nos testes. */
const { Livro } = require('../../src/domain/entities/Livro');
const { Usuario } = require('../../src/domain/entities/Usuario');
const { Emprestimo } = require('../../src/domain/entities/Emprestimo');

const umLivro = (sobrescrever = {}) =>
  new Livro({
    id: 1,
    titulo: 'Dom Casmurro',
    autor: 'Machado de Assis',
    isbn: '9788535910663',
    categoria: 'Romance',
    exemplaresDisponiveis: 2,
    ...sobrescrever,
  });

const umUsuario = (sobrescrever = {}) =>
  new Usuario({
    id: 1,
    nome: 'Ana Souza',
    matricula: '2023020001',
    email: 'ana@escola.edu.br',
    tipo: 'ALUNO',
    ...sobrescrever,
  });

const umEmprestimo = (sobrescrever = {}) =>
  new Emprestimo({
    id: 1,
    livroId: 1,
    usuarioId: 1,
    dataEmprestimo: new Date('2026-12-01T12:00:00Z'),
    dataDevolucaoPrevista: new Date('2026-12-08T12:00:00Z'),
    ...sobrescrever,
  });

/** Relógio fixo: deixa as regras de data previsíveis nos testes. */
const relogioFixo = (iso) => ({ agora: () => new Date(iso) });

/** Mocks (stubs) dos repositórios: cada método é um jest.fn(). */
const mockLivroRepository = () => ({
  criar: jest.fn(async (livro) => Object.assign(livro, { id: livro.id ?? 1 })),
  buscarPorId: jest.fn(),
  buscarPorIsbn: jest.fn(),
  listar: jest.fn(),
  atualizar: jest.fn(async (livro) => livro),
  remover: jest.fn(),
});

const mockUsuarioRepository = () => ({
  criar: jest.fn(async (usuario) => Object.assign(usuario, { id: usuario.id ?? 1 })),
  buscarPorId: jest.fn(),
  buscarPorMatricula: jest.fn(),
  buscarPorEmail: jest.fn(),
  listar: jest.fn(),
  atualizar: jest.fn(async (usuario) => usuario),
  remover: jest.fn(),
});

const mockEmprestimoRepository = () => ({
  criar: jest.fn(async (emprestimo) => Object.assign(emprestimo, { id: emprestimo.id ?? 1 })),
  buscarPorId: jest.fn(),
  listar: jest.fn(),
  listarEmAbertoPorUsuario: jest.fn(async () => []),
  contarPorLivro: jest.fn(async () => 0),
  contarPorUsuario: jest.fn(async () => 0),
  atualizar: jest.fn(async (emprestimo) => emprestimo),
});

module.exports = {
  umLivro,
  umUsuario,
  umEmprestimo,
  relogioFixo,
  mockLivroRepository,
  mockUsuarioRepository,
  mockEmprestimoRepository,
};
