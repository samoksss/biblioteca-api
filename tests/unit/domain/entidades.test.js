const { umLivro, umUsuario, umEmprestimo } = require('../../helpers/fabricas');
const { Usuario } = require('../../../src/domain/entities/Usuario');
const { Emprestimo, StatusEmprestimo } = require('../../../src/domain/entities/Emprestimo');
const { ValidationError, BusinessRuleError } = require('../../../src/domain/errors');

describe('Entidade Livro', () => {
  it('retira e devolve exemplares', () => {
    const livro = umLivro({ exemplaresDisponiveis: 1 });
    livro.retirarExemplar();
    expect(livro.exemplaresDisponiveis).toBe(0);
    expect(livro.temExemplarDisponivel()).toBe(false);
    livro.devolverExemplar();
    expect(livro.exemplaresDisponiveis).toBe(1);
  });

  it('não deixa retirar exemplar quando não há nenhum', () => {
    expect(() => umLivro({ exemplaresDisponiveis: 0 }).retirarExemplar()).toThrow(
      BusinessRuleError,
    );
  });

  it.each([
    [{ titulo: '' }, 'titulo'],
    [{ exemplaresDisponiveis: -1 }, 'exemplares'],
    [{ exemplaresDisponiveis: 1.5 }, 'exemplares'],
  ])('rejeita dados inválidos %o', (dados, trecho) => {
    expect(() => umLivro(dados)).toThrow(new RegExp(trecho));
  });

  it('valida os dados também ao atualizar', () => {
    const livro = umLivro();
    expect(() => livro.atualizar({ ...livro.toJSON(), autor: ' ' })).toThrow(ValidationError);
  });
});

describe('Entidade Usuario', () => {
  it('identifica professor', () => {
    expect(umUsuario({ tipo: 'PROFESSOR' }).ehProfessor()).toBe(true);
    expect(umUsuario({ tipo: 'ALUNO' }).ehProfessor()).toBe(false);
  });

  it('rejeita tipo desconhecido', () => {
    expect(() => umUsuario({ tipo: 'VISITANTE' })).toThrow(/Tipo de usuário inválido/);
  });

  it('rejeita campo obrigatório vazio', () => {
    expect(
      () => new Usuario({ nome: 'A', matricula: '', email: 'a@a.com', tipo: 'ALUNO' }),
    ).toThrow(ValidationError);
  });

  it('atualizar mantém as validações', () => {
    const usuario = umUsuario();
    usuario.atualizar({ ...usuario.toJSON(), nome: 'Ana Maria' });
    expect(usuario.nome).toBe('Ana Maria');
    expect(() => usuario.atualizar({ ...usuario.toJSON(), tipo: 'X' })).toThrow(ValidationError);
  });
});

describe('Entidade Emprestimo — fluxo de status', () => {
  const ANTES_DO_PRAZO = new Date('2026-12-05T12:00:00Z');
  const DEPOIS_DO_PRAZO = new Date('2026-12-11T13:00:00Z');

  it('começa ATIVO e não está atrasado dentro do prazo', () => {
    const emprestimo = umEmprestimo();
    expect(emprestimo.status).toBe(StatusEmprestimo.ATIVO);
    expect(emprestimo.estaAtrasado(ANTES_DO_PRAZO)).toBe(false);
    expect(emprestimo.atualizarStatus(ANTES_DO_PRAZO)).toBe(false);
  });

  it('passa de ATIVO para ATRASADO quando o prazo vence', () => {
    const emprestimo = umEmprestimo();
    expect(emprestimo.atualizarStatus(DEPOIS_DO_PRAZO)).toBe(true);
    expect(emprestimo.status).toBe(StatusEmprestimo.ATRASADO);
    expect(emprestimo.diasDeAtraso(DEPOIS_DO_PRAZO)).toBe(3);
  });

  it('registra devolução e não permite devolver duas vezes', () => {
    const emprestimo = umEmprestimo();
    emprestimo.registrarDevolucao(ANTES_DO_PRAZO);
    expect(emprestimo.status).toBe(StatusEmprestimo.DEVOLVIDO);
    expect(emprestimo.dataDevolucao).toEqual(ANTES_DO_PRAZO);
    expect(emprestimo.estaAtrasado(DEPOIS_DO_PRAZO)).toBe(false);
    expect(() => emprestimo.registrarDevolucao(DEPOIS_DO_PRAZO)).toThrow(BusinessRuleError);
  });

  it('empréstimo devolvido não volta a ficar atrasado', () => {
    const emprestimo = umEmprestimo();
    emprestimo.registrarDevolucao(DEPOIS_DO_PRAZO);
    expect(emprestimo.atualizarStatus(new Date('2027-01-01'))).toBe(false);
    expect(emprestimo.diasDeAtraso(new Date('2027-01-01'))).toBe(3);
  });

  it.each([
    [{ livroId: null }, /livro e de um usuário/],
    [{ dataEmprestimo: '2026-12-01' }, /Datas/],
    [{ dataDevolucaoPrevista: new Date('2026-11-01') }, /antes do empréstimo/],
    [{ status: 'PERDIDO' }, /Status/],
  ])('rejeita construção inválida %o', (dados, mensagem) => {
    expect(() => umEmprestimo(dados)).toThrow(mensagem);
  });

  it('serializa datas em ISO no toJSON', () => {
    const json = umEmprestimo().toJSON();
    expect(json.dataDevolucaoPrevista).toBe('2026-12-08T12:00:00.000Z');
    expect(json.dataDevolucao).toBeNull();
  });

  it('é uma instância de Emprestimo', () => {
    expect(umEmprestimo()).toBeInstanceOf(Emprestimo);
  });
});
