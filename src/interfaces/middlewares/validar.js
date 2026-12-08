const { ValidationError } = require('../../domain/errors');

/**
 * Middleware de validação genérico.
 * Uso: validar({ body: schema, params: schema, query: schema })
 * Se passar, substitui req.body/params/query pelos dados já convertidos pelo Zod.
 */
function validar(schemas) {
  return (req, _res, next) => {
    const erros = [];
    for (const parte of ['params', 'query', 'body']) {
      if (!schemas[parte]) continue;
      const resultado = schemas[parte].safeParse(req[parte] ?? {});
      if (resultado.success) {
        req[parte] = resultado.data;
      } else {
        for (const issue of resultado.error.issues) {
          erros.push({
            local: parte,
            campo: issue.path.join('.') || null,
            mensagem: issue.message,
          });
        }
      }
    }
    if (erros.length > 0) {
      return next(new ValidationError('Dados de entrada inválidos.', erros));
    }
    return next();
  };
}

module.exports = { validar };
