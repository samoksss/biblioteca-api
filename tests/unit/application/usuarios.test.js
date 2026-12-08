const { CriarUsuario } = require('../../../src/application/useCases/usuarios/CriarUsuario');
const { ListarUsuarios } = require('../../../src/application/useCases/usuarios/ListarUsuarios');
const {
  BuscarUsuarioPorId,
} = require('../../../src/application/useCases/usuarios/BuscarUsuarioPorId');
const { AtualizarUsuario } = require('../../../src/application/useCases/usuarios/AtualizarUsuario');
const { RemoverUsuario } = require('../../../src/application/useCases/usuarios/RemoverUsuario');
const { ConflictError, NotFoundError, BusinessRuleError } = require('../../../src/domain/errors');
const {
  umUsuario,
  mockUsuarioRepository,
  mockEmprestimoRepository,
} = require('../../helpers/fabricas');

const dados = {
  nome: 'Carlos',
  matricula: 'P-77',
  email: 'carlos@escola.edu.br',
  tipo: 'PROFESSOR',
};

describe('Use cases de Usuário', () => {
  let usuarioRepository;
  beforeEach(() => {
    usuarioRepository = mockUsuarioRepository();
  });

  it('CriarUsuario salva quando matrícula e e-mail são novos', async () => {
    const usuario = await new CriarUsuario({ usuarioRepository }).executar(dados);
    expect(usuario).toMatchObject({ nome: 'Carlos', tipo: 'PROFESSOR' });
  });

  it('CriarUsuario recusa matrícula repetida', async () => {
    usuarioRepository.buscarPorMatricula.mockResolvedValue(umUsuario());
    await expect(new CriarUsuario({ usuarioRepository }).executar(dados)).rejects.toThrow(
      /matrícula/,
    );
  });

  it('CriarUsuario recusa e-mail repetido', async () => {
    usuarioRepository.buscarPorEmail.mockResolvedValue(umUsuario());
    await expect(new CriarUsuario({ usuarioRepository }).executar(dados)).rejects.toThrow(/e-mail/);
  });

  it('ListarUsuarios e BuscarUsuarioPorId', async () => {
    usuarioRepository.listar.mockResolvedValue([umUsuario()]);
    expect(
      await new ListarUsuarios({ usuarioRepository }).executar({ tipo: 'ALUNO' }),
    ).toHaveLength(1);

    usuarioRepository.buscarPorId.mockResolvedValueOnce(umUsuario()).mockResolvedValueOnce(null);
    const buscar = new BuscarUsuarioPorId({ usuarioRepository });
    await expect(buscar.executar(1)).resolves.toMatchObject({ id: 1 });
    await expect(buscar.executar(2)).rejects.toThrow(NotFoundError);
  });

  it('AtualizarUsuario troca os dados', async () => {
    usuarioRepository.buscarPorId.mockResolvedValue(umUsuario());
    const atualizado = await new AtualizarUsuario({ usuarioRepository }).executar(1, dados);
    expect(atualizado).toMatchObject({ id: 1, matricula: 'P-77' });
  });

  it('AtualizarUsuario recusa matrícula/e-mail de outro usuário e id inexistente', async () => {
    const useCase = new AtualizarUsuario({ usuarioRepository });
    usuarioRepository.buscarPorId.mockResolvedValue(umUsuario());

    usuarioRepository.buscarPorMatricula.mockResolvedValueOnce(umUsuario({ id: 2 }));
    await expect(useCase.executar(1, dados)).rejects.toThrow(ConflictError);

    usuarioRepository.buscarPorEmail.mockResolvedValueOnce(umUsuario({ id: 3 }));
    await expect(useCase.executar(1, dados)).rejects.toThrow(/e-mail/);

    usuarioRepository.buscarPorId.mockResolvedValueOnce(null);
    await expect(useCase.executar(9, dados)).rejects.toThrow(NotFoundError);
  });

  it('RemoverUsuario: remove, bloqueia com histórico e 404', async () => {
    const emprestimoRepository = mockEmprestimoRepository();
    const useCase = new RemoverUsuario({ usuarioRepository, emprestimoRepository });
    usuarioRepository.buscarPorId.mockResolvedValue(umUsuario());

    await useCase.executar(1);
    expect(usuarioRepository.remover).toHaveBeenCalledWith(1);

    emprestimoRepository.contarPorUsuario.mockResolvedValue(1);
    await expect(useCase.executar(1)).rejects.toThrow(BusinessRuleError);

    usuarioRepository.buscarPorId.mockResolvedValue(null);
    await expect(useCase.executar(1)).rejects.toThrow(NotFoundError);
  });
});
