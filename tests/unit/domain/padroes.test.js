const { PrazoAlunoStrategy } = require('../../../src/domain/strategies/PrazoAlunoStrategy');
const { PrazoProfessorStrategy } = require('../../../src/domain/strategies/PrazoProfessorStrategy');
const { PrazoDevolucaoStrategy } = require('../../../src/domain/strategies/PrazoDevolucaoStrategy');
const { EmprestimoFactory } = require('../../../src/domain/factories/EmprestimoFactory');
const { EmprestimoAlunoFactory } = require('../../../src/domain/factories/EmprestimoAlunoFactory');
const {
  EmprestimoProfessorFactory,
} = require('../../../src/domain/factories/EmprestimoProfessorFactory');
const {
  obterFabricaDeEmprestimo,
} = require('../../../src/domain/factories/fabricaPorTipoDeUsuario');
const { umLivro, umUsuario } = require('../../helpers/fabricas');

const DATA = new Date('2026-12-07T10:00:00Z');

describe('Strategy — prazo de devolução', () => {
  it('aluno: 7 dias', () => {
    expect(new PrazoAlunoStrategy().calcularDataDevolucao(DATA)).toEqual(
      new Date('2026-12-14T10:00:00Z'),
    );
  });

  it('professor: 15 dias (prazo maior que o do aluno)', () => {
    const professor = new PrazoProfessorStrategy();
    expect(professor.calcularDataDevolucao(DATA)).toEqual(new Date('2026-12-22T10:00:00Z'));
    expect(professor.diasDePrazo).toBeGreaterThan(new PrazoAlunoStrategy().diasDePrazo);
  });

  it('não altera a data original', () => {
    const original = new Date(DATA);
    new PrazoAlunoStrategy().calcularDataDevolucao(original);
    expect(original).toEqual(DATA);
  });

  it('a interface abstrata exige implementação', () => {
    expect(() => new PrazoDevolucaoStrategy().calcularDataDevolucao(DATA)).toThrow(
      /deve implementar/,
    );
  });
});

describe('Factory Method — criação de empréstimos', () => {
  it('fábrica de aluno cria empréstimo ATIVO com prazo de 7 dias', () => {
    const emprestimo = new EmprestimoAlunoFactory().criar({
      livro: umLivro({ id: 5 }),
      usuario: umUsuario({ id: 9 }),
      dataEmprestimo: DATA,
    });
    expect(emprestimo).toMatchObject({ livroId: 5, usuarioId: 9, status: 'ATIVO' });
    expect(emprestimo.dataDevolucaoPrevista).toEqual(new Date('2026-12-14T10:00:00Z'));
  });

  it('fábrica de professor usa a estratégia de 15 dias', () => {
    const fabrica = new EmprestimoProfessorFactory();
    expect(fabrica.criarPoliticaDePrazo()).toBeInstanceOf(PrazoProfessorStrategy);
    const emprestimo = fabrica.criar({
      livro: umLivro(),
      usuario: umUsuario(),
      dataEmprestimo: DATA,
    });
    expect(emprestimo.dataDevolucaoPrevista).toEqual(new Date('2026-12-22T10:00:00Z'));
  });

  it('o criador abstrato exige que a subclasse defina o factory method', () => {
    expect(() =>
      new EmprestimoFactory().criar({
        livro: umLivro(),
        usuario: umUsuario(),
        dataEmprestimo: DATA,
      }),
    ).toThrow(/criarPoliticaDePrazo/);
  });

  it('escolhe a fábrica pelo tipo do usuário', () => {
    expect(obterFabricaDeEmprestimo('ALUNO')).toBeInstanceOf(EmprestimoAlunoFactory);
    expect(obterFabricaDeEmprestimo('PROFESSOR')).toBeInstanceOf(EmprestimoProfessorFactory);
    expect(() => obterFabricaDeEmprestimo('VISITANTE')).toThrow(/Não existe regra/);
  });
});
