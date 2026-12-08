const { Router } = require('express');
const { criarLivroRoutes } = require('./livroRoutes');
const { criarUsuarioRoutes } = require('./usuarioRoutes');
const { criarEmprestimoRoutes } = require('./emprestimoRoutes');

/** Junta todas as rotas da API sob o prefixo /api (definido no app.js). */
function criarRotas(controllers) {
  const router = Router();
  router.use('/livros', criarLivroRoutes(controllers.livroController));
  router.use('/usuarios', criarUsuarioRoutes(controllers.usuarioController));
  router.use('/emprestimos', criarEmprestimoRoutes(controllers.emprestimoController));
  return router;
}

module.exports = { criarRotas };
