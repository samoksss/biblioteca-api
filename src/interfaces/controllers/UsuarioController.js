const { asyncHandler } = require('../../utils/asyncHandler');

/** Controller de usuários (GRASP Controller). Ver LivroController. */
class UsuarioController {
  constructor({
    criarUsuario,
    listarUsuarios,
    buscarUsuarioPorId,
    atualizarUsuario,
    removerUsuario,
  }) {
    this.criar = asyncHandler(async (req, res) => {
      res.status(201).json(await criarUsuario.executar(req.body));
    });
    this.listar = asyncHandler(async (req, res) => {
      res.status(200).json(await listarUsuarios.executar(req.query));
    });
    this.buscarPorId = asyncHandler(async (req, res) => {
      res.status(200).json(await buscarUsuarioPorId.executar(req.params.id));
    });
    this.atualizar = asyncHandler(async (req, res) => {
      res.status(200).json(await atualizarUsuario.executar(req.params.id, req.body));
    });
    this.remover = asyncHandler(async (req, res) => {
      await removerUsuario.executar(req.params.id);
      res.status(204).send();
    });
  }
}

module.exports = { UsuarioController };
