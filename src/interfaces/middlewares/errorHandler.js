const {
  ValidationError,
  NotFoundError,
  ConflictError,
  BusinessRuleError,
} = require('../../domain/errors');

/**
 * Middleware central de erros: traduz cada tipo de erro em status HTTP.
 * Os use cases só lançam erros; nenhum controller monta resposta de erro.
 */
const statusPorTipoDeErro = new Map([
  [ValidationError, 400],
  [NotFoundError, 404],
  [ConflictError, 409],
  [BusinessRuleError, 422],
]);

function statusDoErro(erro) {
  for (const [Tipo, status] of statusPorTipoDeErro) {
    if (erro instanceof Tipo) return status;
  }
  // JSON malformado no corpo da requisição (erro do express.json()).
  if (erro.type === 'entity.parse.failed') return 400;
  return 500;
}

// eslint-disable-next-line no-unused-vars
function errorHandler(erro, _req, res, _next) {
  const status = statusDoErro(erro);

  if (status === 500) {
    console.error(erro);
    return res.status(500).json({
      erro: { tipo: 'InternalServerError', mensagem: 'Erro interno no servidor.' },
    });
  }

  const mensagem =
    erro.type === 'entity.parse.failed' ? 'JSON inválido no corpo da requisição.' : erro.message;
  return res.status(status).json({
    erro: {
      tipo: erro.name === 'SyntaxError' ? 'ValidationError' : erro.name,
      mensagem,
      ...(erro.detalhes ? { detalhes: erro.detalhes } : {}),
    },
  });
}

function rotaNaoEncontrada(req, res) {
  res.status(404).json({
    erro: { tipo: 'NotFoundError', mensagem: `Rota ${req.method} ${req.originalUrl} não existe.` },
  });
}

module.exports = { errorHandler, rotaNaoEncontrada };
