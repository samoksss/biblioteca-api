const { asyncHandler } = require('../../utils/asyncHandler');

/**
 * Controller de livros (GRASP Controller).
 * Só traduz HTTP -> use case -> HTTP. Não tem regra de negócio nem acesso a banco.
 */
class LivroController {
  constructor({ criarLivro, listarLivros, buscarLivroPorId, atualizarLivro, removerLivro }) {
    this.criar = asyncHandler(async (req, res) => {
      res.status(201).json(await criarLivro.executar(req.body));
    });
    this.listar = asyncHandler(async (req, res) => {
      res.status(200).json(await listarLivros.executar(req.query));
    });
    this.buscarPorId = asyncHandler(async (req, res) => {
      res.status(200).json(await buscarLivroPorId.executar(req.params.id));
    });
    this.atualizar = asyncHandler(async (req, res) => {
      res.status(200).json(await atualizarLivro.executar(req.params.id, req.body));
    });
    this.remover = asyncHandler(async (req, res) => {
      await removerLivro.executar(req.params.id);
      res.status(204).send();
    });
  }
}

module.exports = { LivroController };
