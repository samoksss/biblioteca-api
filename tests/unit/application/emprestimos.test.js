/**
 * Testes dos use cases de empréstimo.
 * Os repositórios são mocks (jest.fn), então o teste roda sem banco e
 * verifica só o comportamento da regra de negócio e a orquestração.
 */
const {
  RealizarEmprestimo,
} = require('../../../src/application/useCases/emprestimos/RealizarEmprestimo');
const { DevolverLivro } = require('../../../src/application/useCases/emprestimos/DevolverLivro');
const {
  ListarEmprestimos,
} = require('../../../src/application/useCases/emprestimos/ListarEmprestimos');
const {
  BuscarEmprestimoPorId,
} = require('../../../src/application/useCases/emprestimos/BuscarEmprestimoPorId');
const { PoliticaDeEmprestimo } = require('../../../src/domain/services/PoliticaDeEmprestimo');
const {
  obterFabricaDeEmprestimo,
} = require('../../../src/domain/factories/fabricaPorTipoDeUsuario');
const { NotFoundError, BusinessRuleError } = require('../../../src/domain/errors');
const {
  umLivro,
  umUsuario,
  umEmprestimo,
  relogioFixo,
  mockLivroRepository,
  mockUsuarioRepository,
  mockEmprestimoRepository,
} = require('../../helpers/fabricas');

const HOJE = '2026-12-07T10:00:00Z';

function montar({ politica = new PoliticaDeEmprestimo(), relogio = relogioFixo(HOJE) } = {}) {
  const deps = {
    livroRepository: mockLivroRepository(),
    usuarioRepository: mockUsuarioRepository(),
    emprestimoRepository: mockEmprestimoRepository(),
    politicaDeEmprestimo: politica,
    obterFabricaDeEmprestimo,
    relogio,
  };
  return { deps, useCase: new RealizarEmprestimo(deps) };
}

describe('RealizarEmprestimo', () => {
  it('cria empréstimo de aluno com prazo de 7 dias e retira 1 exemplar', async () => {
    const { deps, useCase } = montar();
    const livro = umLivro({ exemplaresDisponiveis: 2 });
    deps.usuarioRepository.buscarPorId.mockResolvedValue(umUsuario({ tipo: 'ALUNO' }));
    deps.livroRepository.buscarPorId.mockResolvedValue(livro);

    const emprestimo = await useCase.executar({ livroId: 1, usuarioId: 1 });

    expect(emprestimo.status).toBe('ATIVO');
    expect(emprestimo.dataDevolucaoPrevista).toEqual(new Date('2026-12-14T10:00:00Z'));
    expect(deps.livroRepository.atualizar).toHaveBeenCalledWith(
      expect.objectContaining({ exemplaresDisponiveis: 1 }),
    );
    expect(deps.emprestimoRepository.criar).toHaveBeenCalledTimes(1);
  });

  it('professor recebe prazo de 15 dias', async () => {
    const { deps, useCase } = montar();
    deps.usuarioRepository.buscarPorId.mockResolvedValue(umUsuario({ tipo: 'PROFESSOR' }));
    deps.livroRepository.buscarPorId.mockResolvedValue(umLivro());

    const emprestimo = await useCase.executar({ livroId: 1, usuarioId: 1 });

    expect(emprestimo.dataDevolucaoPrevista).toEqual(new Date('2026-12-22T10:00:00Z'));
  });

  it('bloqueia usuário com devolução atrasada e não altera nada no banco', async () => {
    const { deps, useCase } = montar();
    deps.usuarioRepository.buscarPorId.mockResolvedValue(umUsuario());
    deps.livroRepository.buscarPorId.mockResolvedValue(umLivro());
    deps.emprestimoRepository.listarEmAbertoPorUsuario.mockResolvedValue([
      umEmprestimo({ livroId: 7, dataDevolucaoPrevista: new Date('2026-12-06T10:00:00Z') }),
    ]);

    await expect(useCase.executar({ livroId: 1, usuarioId: 1 })).rejects.toThrow(/atrasada/);
    expect(deps.livroRepository.atualizar).not.toHaveBeenCalled();
    expect(deps.emprestimoRepository.criar).not.toHaveBeenCalled();
  });

  it('consulta a política com os dados certos (stub da política)', async () => {
    const politica = { verificar: jest.fn() };
    const { deps, useCase } = montar({ politica });
    const usuario = umUsuario();
    const livro = umLivro();
    deps.usuarioRepository.buscarPorId.mockResolvedValue(usuario);
    deps.livroRepository.buscarPorId.mockResolvedValue(livro);

    await useCase.executar({ livroId: 1, usuarioId: 1 });

    expect(politica.verificar).toHaveBeenCalledWith({
      usuario,
      livro,
      emprestimosEmAberto: [],
      hoje: new Date(HOJE),
    });
  });

  it('404 quando o usuário não existe', async () => {
    const { deps, useCase } = montar();
    deps.usuarioRepository.buscarPorId.mockResolvedValue(null);
    await expect(useCase.executar({ livroId: 1, usuarioId: 99 })).rejects.toThrow(NotFoundError);
  });

  it('404 quando o livro não existe', async () => {
    const { deps, useCase } = montar();
    deps.usuarioRepository.buscarPorId.mockResolvedValue(umUsuario());
    deps.livroRepository.buscarPorId.mockResolvedValue(null);
    await expect(useCase.executar({ livroId: 99, usuarioId: 1 })).rejects.toThrow(/Livro 99/);
  });
});

describe('DevolverLivro', () => {
  function montarDevolucao(hoje) {
    const deps = {
      livroRepository: mockLivroRepository(),
      emprestimoRepository: mockEmprestimoRepository(),
      relogio: relogioFixo(hoje),
    };
    return { deps, useCase: new DevolverLivro(deps) };
  }

  it('marca DEVOLVIDO e devolve o exemplar ao livro', async () => {
    const { deps, useCase } = montarDevolucao('2026-12-05T12:00:00Z');
    deps.emprestimoRepository.buscarPorId.mockResolvedValue(umEmprestimo());
    deps.livroRepository.buscarPorId.mockResolvedValue(umLivro({ exemplaresDisponiveis: 0 }));

    const { emprestimo, diasDeAtraso } = await useCase.executar(1);

    expect(emprestimo.status).toBe('DEVOLVIDO');
    expect(diasDeAtraso).toBe(0);
    expect(deps.livroRepository.atualizar).toHaveBeenCalledWith(
      expect.objectContaining({ exemplaresDisponiveis: 1 }),
    );
  });

  it('informa os dias de atraso na devolução tardia', async () => {
    const { deps, useCase } = montarDevolucao('2026-12-13T12:00:00Z');
    deps.emprestimoRepository.buscarPorId.mockResolvedValue(umEmprestimo());
    deps.livroRepository.buscarPorId.mockResolvedValue(umLivro());

    const { diasDeAtraso } = await useCase.executar(1);
    expect(diasDeAtraso).toBe(5);
  });

  it('não devolve duas vezes nem mexe no estoque', async () => {
    const { deps, useCase } = montarDevolucao('2026-12-05T12:00:00Z');
    deps.emprestimoRepository.buscarPorId.mockResolvedValue(
      umEmprestimo({ status: 'DEVOLVIDO', dataDevolucao: new Date('2026-12-04') }),
    );

    await expect(useCase.executar(1)).rejects.toThrow(BusinessRuleError);
    expect(deps.livroRepository.atualizar).not.toHaveBeenCalled();
  });

  it('404 quando o empréstimo não existe', async () => {
    const { deps, useCase } = montarDevolucao(HOJE);
    deps.emprestimoRepository.buscarPorId.mockResolvedValue(null);
    await expect(useCase.executar(5)).rejects.toThrow(NotFoundError);
  });
});

describe('ListarEmprestimos e BuscarEmprestimoPorId', () => {
  const DEPOIS_DO_PRAZO = '2026-12-10T12:00:00Z';

  it('atualiza para ATRASADO e salva apenas os que mudaram', async () => {
    const emprestimoRepository = mockEmprestimoRepository();
    const vencido = umEmprestimo({ id: 1 });
    const noPrazo = umEmprestimo({ id: 2, dataDevolucaoPrevista: new Date('2026-12-20') });
    emprestimoRepository.listar.mockResolvedValue([vencido, noPrazo]);
    const useCase = new ListarEmprestimos({
      emprestimoRepository,
      relogio: relogioFixo(DEPOIS_DO_PRAZO),
    });

    const resultado = await useCase.executar({ status: 'ATRASADO' });

    expect(resultado).toEqual([vencido]);
    expect(emprestimoRepository.atualizar).toHaveBeenCalledTimes(1);
    expect(emprestimoRepository.atualizar).toHaveBeenCalledWith(vencido);
  });

  it('sem filtro de status devolve todos e repassa filtros ao repositório', async () => {
    const emprestimoRepository = mockEmprestimoRepository();
    emprestimoRepository.listar.mockResolvedValue([umEmprestimo()]);
    const useCase = new ListarEmprestimos({ emprestimoRepository, relogio: relogioFixo(HOJE) });

    expect(await useCase.executar({ usuarioId: 1 })).toHaveLength(1);
    expect(emprestimoRepository.listar).toHaveBeenCalledWith({ usuarioId: 1, livroId: undefined });
  });

  it('buscar por id atualiza o status se venceu', async () => {
    const emprestimoRepository = mockEmprestimoRepository();
    emprestimoRepository.buscarPorId.mockResolvedValue(umEmprestimo());
    const useCase = new BuscarEmprestimoPorId({
      emprestimoRepository,
      relogio: relogioFixo(DEPOIS_DO_PRAZO),
    });

    expect((await useCase.executar(1)).status).toBe('ATRASADO');
    expect(emprestimoRepository.atualizar).toHaveBeenCalled();
  });

  it('buscar por id inexistente → 404', async () => {
    const emprestimoRepository = mockEmprestimoRepository();
    emprestimoRepository.buscarPorId.mockResolvedValue(null);
    const useCase = new BuscarEmprestimoPorId({ emprestimoRepository, relogio: relogioFixo(HOJE) });
    await expect(useCase.executar(1)).rejects.toThrow(NotFoundError);
  });
});
