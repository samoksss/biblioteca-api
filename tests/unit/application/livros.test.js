/**
 * Exemplo de jest.mock(): o módulo do repositório Sequelize é substituído
 * inteiro por um mock automático. Nenhum acesso ao banco acontece.
 */
jest.mock('../../../src/infrastructure/repositories/SequelizeLivroRepository');

const {
  SequelizeLivroRepository,
} = require('../../../src/infrastructure/repositories/SequelizeLivroRepository');
const { CriarLivro } = require('../../../src/application/useCases/livros/CriarLivro');
const { ListarLivros } = require('../../../src/application/useCases/livros/ListarLivros');
const { BuscarLivroPorId } = require('../../../src/application/useCases/livros/BuscarLivroPorId');
const { AtualizarLivro } = require('../../../src/application/useCases/livros/AtualizarLivro');
const { RemoverLivro } = require('../../../src/application/useCases/livros/RemoverLivro');
const {
  ConflictError,
  NotFoundError,
  BusinessRuleError,
  ValidationError,
} = require('../../../src/domain/errors');
const { umLivro, mockEmprestimoRepository } = require('../../helpers/fabricas');

const dados = {
  titulo: 'O Cortiço',
  autor: 'Aluísio Azevedo',
  isbn: '9788508133198',
  categoria: 'Romance',
  exemplaresDisponiveis: 4,
};

describe('Use cases de Livro', () => {
  let livroRepository;

  beforeEach(() => {
    livroRepository = new SequelizeLivroRepository(); // instância mockada por jest.mock
  });

  it('CriarLivro salva quando o ISBN é novo', async () => {
    livroRepository.buscarPorIsbn.mockResolvedValue(null);
    livroRepository.criar.mockImplementation(async (livro) => Object.assign(livro, { id: 10 }));

    const livro = await new CriarLivro({ livroRepository }).executar(dados);

    expect(livro.id).toBe(10);
    expect(livroRepository.criar).toHaveBeenCalledTimes(1);
  });

  it('CriarLivro recusa ISBN duplicado', async () => {
    livroRepository.buscarPorIsbn.mockResolvedValue(umLivro());
    await expect(new CriarLivro({ livroRepository }).executar(dados)).rejects.toThrow(
      ConflictError,
    );
    expect(livroRepository.criar).not.toHaveBeenCalled();
  });

  it('CriarLivro recusa dados que violam a entidade', async () => {
    await expect(
      new CriarLivro({ livroRepository }).executar({ ...dados, exemplaresDisponiveis: -2 }),
    ).rejects.toThrow(ValidationError);
  });

  it('ListarLivros repassa os filtros', async () => {
    livroRepository.listar.mockResolvedValue([umLivro()]);
    const lista = await new ListarLivros({ livroRepository }).executar({ categoria: 'Romance' });
    expect(lista).toHaveLength(1);
    expect(livroRepository.listar).toHaveBeenCalledWith({ categoria: 'Romance' });
  });

  it('BuscarLivroPorId: encontrado e 404', async () => {
    const useCase = new BuscarLivroPorId({ livroRepository });
    livroRepository.buscarPorId.mockResolvedValueOnce(umLivro()).mockResolvedValueOnce(null);
    await expect(useCase.executar(1)).resolves.toMatchObject({ id: 1 });
    await expect(useCase.executar(2)).rejects.toThrow(NotFoundError);
  });

  it('AtualizarLivro atualiza os dados', async () => {
    livroRepository.buscarPorId.mockResolvedValue(umLivro());
    livroRepository.buscarPorIsbn.mockResolvedValue(null);
    livroRepository.atualizar.mockImplementation(async (livro) => livro);

    const atualizado = await new AtualizarLivro({ livroRepository }).executar(1, dados);
    expect(atualizado).toMatchObject({ id: 1, titulo: 'O Cortiço', exemplaresDisponiveis: 4 });
  });

  it('AtualizarLivro recusa ISBN de outro livro e livro inexistente', async () => {
    const useCase = new AtualizarLivro({ livroRepository });
    livroRepository.buscarPorId.mockResolvedValueOnce(umLivro());
    livroRepository.buscarPorIsbn.mockResolvedValue(umLivro({ id: 2 }));
    await expect(useCase.executar(1, dados)).rejects.toThrow(ConflictError);

    livroRepository.buscarPorId.mockResolvedValueOnce(null);
    await expect(useCase.executar(1, dados)).rejects.toThrow(NotFoundError);
  });

  it('AtualizarLivro mantendo o mesmo ISBN não acusa conflito', async () => {
    const livro = umLivro();
    livroRepository.buscarPorId.mockResolvedValue(livro);
    livroRepository.atualizar.mockImplementation(async (l) => l);
    await new AtualizarLivro({ livroRepository }).executar(1, { ...dados, isbn: livro.isbn });
    expect(livroRepository.buscarPorIsbn).not.toHaveBeenCalled();
  });

  it('RemoverLivro remove livro sem histórico', async () => {
    const emprestimoRepository = mockEmprestimoRepository();
    livroRepository.buscarPorId.mockResolvedValue(umLivro());
    await new RemoverLivro({ livroRepository, emprestimoRepository }).executar(1);
    expect(livroRepository.remover).toHaveBeenCalledWith(1);
  });

  it('RemoverLivro bloqueia livro com empréstimos e livro inexistente', async () => {
    const emprestimoRepository = mockEmprestimoRepository();
    emprestimoRepository.contarPorLivro.mockResolvedValue(2);
    const useCase = new RemoverLivro({ livroRepository, emprestimoRepository });

    livroRepository.buscarPorId.mockResolvedValueOnce(umLivro());
    await expect(useCase.executar(1)).rejects.toThrow(BusinessRuleError);

    livroRepository.buscarPorId.mockResolvedValueOnce(null);
    await expect(useCase.executar(1)).rejects.toThrow(NotFoundError);
    expect(livroRepository.remover).not.toHaveBeenCalled();
  });
});
