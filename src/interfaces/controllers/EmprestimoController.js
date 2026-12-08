const { asyncHandler } = require('../../utils/asyncHandler');

/** Controller de empréstimos (GRASP Controller). Ver LivroController. */
class EmprestimoController {
  constructor({ realizarEmprestimo, devolverLivro, listarEmprestimos, buscarEmprestimoPorId }) {
    this.realizar = asyncHandler(async (req, res) => {
      res.status(201).json(await realizarEmprestimo.executar(req.body));
    });
    this.listar = asyncHandler(async (req, res) => {
      res.status(200).json(await listarEmprestimos.executar(req.query));
    });
    this.buscarPorId = asyncHandler(async (req, res) => {
      res.status(200).json(await buscarEmprestimoPorId.executar(req.params.id));
    });
    this.devolver = asyncHandler(async (req, res) => {
      res.status(200).json(await devolverLivro.executar(req.params.id));
    });
  }
}

module.exports = { EmprestimoController };
