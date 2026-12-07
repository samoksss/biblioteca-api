/**
 * O Express 4 não captura erros de funções async sozinho.
 * Este wrapper repassa qualquer erro para o middleware de erros via next().
 */
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

module.exports = { asyncHandler };
