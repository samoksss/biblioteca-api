/**
 * TDD — Funcionalidade desenvolvida com o ciclo vermelho → verde → refatoração.
 * Ver docs/TDD.md para o registro de cada fase.
 *
 * Regras cobertas:
 *  1. Usuário com devolução atrasada não pode fazer novo empréstimo.
 *  2. Usuário não pode ter mais de 3 empréstimos simultâneos.
 *  3. Livro sem exemplares disponíveis não pode ser emprestado.
 *  4. Usuário não pode pegar o mesmo livro duas vezes ao mesmo tempo.
 */
const { PoliticaDeEmprestimo } = require('../../../src/domain/services/PoliticaDeEmprestimo');
const { Livro } = require('../../../src/domain/entities/Livro');
const { Usuario } = require('../../../src/domain/entities/Usuario');
const { Emprestimo } = require('../../../src/domain/entities/Emprestimo');
const { BusinessRuleError } = require('../../../src/domain/errors');

const HOJE = new Date('2026-12-10T12:00:00Z');

const usuario = new Usuario({
  id: 1,
  nome: 'Ana',
  matricula: 'A001',
  email: 'ana@escola.com',
  tipo: 'ALUNO',
});

function novoLivro(sobrescrever = {}) {
  return new Livro({
    id: 10,
    titulo: 'Dom Casmurro',
    autor: 'Machado de Assis',
    isbn: '9788535910663',
    categoria: 'Romance',
    exemplaresDisponiveis: 2,
    ...sobrescrever,
  });
}

function emprestimoEmAberto({ livroId = 99, devolucaoPrevista = '2026-12-15T12:00:00Z' } = {}) {
  return new Emprestimo({
    livroId,
    usuarioId: 1,
    dataEmprestimo: new Date('2026-12-01T12:00:00Z'),
    dataDevolucaoPrevista: new Date(devolucaoPrevista),
  });
}

describe('PoliticaDeEmprestimo (desenvolvida com TDD)', () => {
  const politica = new PoliticaDeEmprestimo();

  it('permite o empréstimo quando nenhuma regra é violada', () => {
    expect(() =>
      politica.verificar({ usuario, livro: novoLivro(), emprestimosEmAberto: [], hoje: HOJE }),
    ).not.toThrow();
  });

  it('bloqueia novo empréstimo se o usuário tem devolução atrasada', () => {
    const atrasado = emprestimoEmAberto({ devolucaoPrevista: '2026-12-08T12:00:00Z' });

    expect(() =>
      politica.verificar({
        usuario,
        livro: novoLivro(),
        emprestimosEmAberto: [atrasado],
        hoje: HOJE,
      }),
    ).toThrow(
      new BusinessRuleError(
        'Usuário possui devolução atrasada e não pode fazer novos empréstimos.',
      ),
    );
  });

  it('bloqueia o 4º empréstimo simultâneo', () => {
    const tresEmAberto = [101, 102, 103].map((livroId) => emprestimoEmAberto({ livroId }));

    expect(() =>
      politica.verificar({
        usuario,
        livro: novoLivro(),
        emprestimosEmAberto: tresEmAberto,
        hoje: HOJE,
      }),
    ).toThrow(/limite de 3 empréstimos/);
  });

  it('permite o 3º empréstimo simultâneo (limite é inclusivo)', () => {
    const doisEmAberto = [101, 102].map((livroId) => emprestimoEmAberto({ livroId }));

    expect(() =>
      politica.verificar({
        usuario,
        livro: novoLivro(),
        emprestimosEmAberto: doisEmAberto,
        hoje: HOJE,
      }),
    ).not.toThrow();
  });

  it('bloqueia empréstimo de livro sem exemplares disponíveis', () => {
    expect(() =>
      politica.verificar({
        usuario,
        livro: novoLivro({ exemplaresDisponiveis: 0 }),
        emprestimosEmAberto: [],
        hoje: HOJE,
      }),
    ).toThrow(/não tem exemplares disponíveis/);
  });

  it('bloqueia se o usuário já está com um exemplar do mesmo livro', () => {
    expect(() =>
      politica.verificar({
        usuario,
        livro: novoLivro(),
        emprestimosEmAberto: [emprestimoEmAberto({ livroId: 10 })],
        hoje: HOJE,
      }),
    ).toThrow(/já está com um exemplar/);
  });

  it('a regra de atraso tem prioridade sobre a de limite', () => {
    const emprestimos = [
      emprestimoEmAberto({ livroId: 101, devolucaoPrevista: '2026-12-01T13:00:00Z' }),
      emprestimoEmAberto({ livroId: 102 }),
      emprestimoEmAberto({ livroId: 103 }),
    ];

    expect(() =>
      politica.verificar({
        usuario,
        livro: novoLivro(),
        emprestimosEmAberto: emprestimos,
        hoje: HOJE,
      }),
    ).toThrow(/devolução atrasada/);
  });
});
