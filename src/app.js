const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('../swagger.json');
const { criarRotas } = require('./interfaces/routes');
const { errorHandler, rotaNaoEncontrada } = require('./interfaces/middlewares/errorHandler');

/**
 * Configuração do Express. Recebe os controllers já montados (container),
 * o que permite criar o app nos testes com outro banco ou outro relógio.
 */
function criarApp(controllers) {
  const app = express();
  app.use(express.json());

  app.get('/', (_req, res) => {
    res.json({ nome: 'Biblioteca Escolar API', documentacao: '/api-docs', status: 'ok' });
  });
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  app.use('/api', criarRotas(controllers));

  app.use(rotaNaoEncontrada);
  app.use(errorHandler);
  return app;
}

module.exports = { criarApp };
