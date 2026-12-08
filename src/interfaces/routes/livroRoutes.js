const { Router } = require('express');
const { validar } = require('../middlewares/validar');
const { livroBody, idParams, livrosQuery } = require('../validators/schemas');

/** Rotas de /api/livros. Os comentários #swagger alimentam o swagger-autogen. */
function criarLivroRoutes(controller) {
  const router = Router();

  router.get('/', validar({ query: livrosQuery }), (req, res, next) => {
    /* #swagger.tags = ['Livros']
       #swagger.summary = 'Lista livros'
       #swagger.description = 'Lista todos os livros. Filtros opcionais por categoria (exata), autor e título (contém).'
       #swagger.parameters['categoria'] = { in: 'query', '@schema': { type: 'string', example: 'Romance' } }
       #swagger.parameters['autor'] = { in: 'query', '@schema': { type: 'string', example: 'Machado' } }
       #swagger.parameters['titulo'] = { in: 'query', '@schema': { type: 'string', example: 'Dom' } }
       #swagger.responses[200] = { description: 'Lista de livros', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Livro' } } } } }
       #swagger.responses[400] = { $ref: '#/components/responses/ErroValidacao' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
    controller.listar(req, res, next);
  });

  router.get('/:id', validar({ params: idParams }), (req, res, next) => {
    /* #swagger.tags = ['Livros']
       #swagger.summary = 'Busca um livro pelo id'
       #swagger.parameters['id'] = { in: 'path', required: true, '@schema': { type: 'integer', minimum: 1, example: 1 } }
       #swagger.responses[200] = { description: 'Livro encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Livro' } } } }
       #swagger.responses[400] = { $ref: '#/components/responses/ErroValidacao' }
       #swagger.responses[404] = { $ref: '#/components/responses/NaoEncontrado' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
    controller.buscarPorId(req, res, next);
  });

  router.post('/', validar({ body: livroBody }), (req, res, next) => {
    /* #swagger.tags = ['Livros']
       #swagger.summary = 'Cadastra um livro'
       #swagger.description = 'O ISBN deve ter 10 ou 13 dígitos (hífens opcionais) e não pode se repetir.'
       #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/LivroEntrada' } } } }
       #swagger.responses[201] = { description: 'Livro criado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Livro' } } } }
       #swagger.responses[400] = { $ref: '#/components/responses/ErroValidacao' }
       #swagger.responses[409] = { $ref: '#/components/responses/Conflito' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
    controller.criar(req, res, next);
  });

  router.put('/:id', validar({ params: idParams, body: livroBody }), (req, res, next) => {
    /* #swagger.tags = ['Livros']
       #swagger.summary = 'Atualiza um livro'
       #swagger.parameters['id'] = { in: 'path', required: true, '@schema': { type: 'integer', minimum: 1, example: 1 } }
       #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/LivroEntrada' } } } }
       #swagger.responses[200] = { description: 'Livro atualizado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Livro' } } } }
       #swagger.responses[400] = { $ref: '#/components/responses/ErroValidacao' }
       #swagger.responses[404] = { $ref: '#/components/responses/NaoEncontrado' }
       #swagger.responses[409] = { $ref: '#/components/responses/Conflito' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
    controller.atualizar(req, res, next);
  });

  router.delete('/:id', validar({ params: idParams }), (req, res, next) => {
    /* #swagger.tags = ['Livros']
       #swagger.summary = 'Remove um livro'
       #swagger.description = 'Livros com empréstimos registrados não podem ser removidos (preserva o histórico).'
       #swagger.parameters['id'] = { in: 'path', required: true, '@schema': { type: 'integer', minimum: 1, example: 1 } }
       #swagger.responses[204] = { description: 'Livro removido (sem corpo)' }
       #swagger.responses[400] = { $ref: '#/components/responses/ErroValidacao' }
       #swagger.responses[404] = { $ref: '#/components/responses/NaoEncontrado' }
       #swagger.responses[422] = { $ref: '#/components/responses/RegraDeNegocio' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
    controller.remover(req, res, next);
  });

  return router;
}

module.exports = { criarLivroRoutes };
