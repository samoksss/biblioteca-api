const { Router } = require('express');
const { validar } = require('../middlewares/validar');
const { usuarioBody, idParams, usuariosQuery } = require('../validators/schemas');

/** Rotas de /api/usuarios. */
function criarUsuarioRoutes(controller) {
  const router = Router();

  router.get('/', validar({ query: usuariosQuery }), (req, res, next) => {
    /* #swagger.tags = ['Usuários']
       #swagger.summary = 'Lista usuários'
       #swagger.parameters['tipo'] = { in: 'query', '@schema': { type: 'string', enum: ['ALUNO', 'PROFESSOR'], example: 'ALUNO' } }
       #swagger.responses[200] = { description: 'Lista de usuários', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Usuario' } } } } }
       #swagger.responses[400] = { $ref: '#/components/responses/ErroValidacao' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
    controller.listar(req, res, next);
  });

  router.get('/:id', validar({ params: idParams }), (req, res, next) => {
    /* #swagger.tags = ['Usuários']
       #swagger.summary = 'Busca um usuário pelo id'
       #swagger.parameters['id'] = { in: 'path', required: true, '@schema': { type: 'integer', minimum: 1, example: 1 } }
       #swagger.responses[200] = { description: 'Usuário encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Usuario' } } } }
       #swagger.responses[400] = { $ref: '#/components/responses/ErroValidacao' }
       #swagger.responses[404] = { $ref: '#/components/responses/NaoEncontrado' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
    controller.buscarPorId(req, res, next);
  });

  router.post('/', validar({ body: usuarioBody }), (req, res, next) => {
    /* #swagger.tags = ['Usuários']
       #swagger.summary = 'Cadastra um usuário'
       #swagger.description = 'Matrícula e e-mail não podem se repetir. tipo: ALUNO (prazo de 7 dias) ou PROFESSOR (prazo de 15 dias).'
       #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UsuarioEntrada' } } } }
       #swagger.responses[201] = { description: 'Usuário criado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Usuario' } } } }
       #swagger.responses[400] = { $ref: '#/components/responses/ErroValidacao' }
       #swagger.responses[409] = { $ref: '#/components/responses/Conflito' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
    controller.criar(req, res, next);
  });

  router.put('/:id', validar({ params: idParams, body: usuarioBody }), (req, res, next) => {
    /* #swagger.tags = ['Usuários']
       #swagger.summary = 'Atualiza um usuário'
       #swagger.parameters['id'] = { in: 'path', required: true, '@schema': { type: 'integer', minimum: 1, example: 1 } }
       #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UsuarioEntrada' } } } }
       #swagger.responses[200] = { description: 'Usuário atualizado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Usuario' } } } }
       #swagger.responses[400] = { $ref: '#/components/responses/ErroValidacao' }
       #swagger.responses[404] = { $ref: '#/components/responses/NaoEncontrado' }
       #swagger.responses[409] = { $ref: '#/components/responses/Conflito' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
    controller.atualizar(req, res, next);
  });

  router.delete('/:id', validar({ params: idParams }), (req, res, next) => {
    /* #swagger.tags = ['Usuários']
       #swagger.summary = 'Remove um usuário'
       #swagger.description = 'Usuários com empréstimos registrados não podem ser removidos (preserva o histórico).'
       #swagger.parameters['id'] = { in: 'path', required: true, '@schema': { type: 'integer', minimum: 1, example: 1 } }
       #swagger.responses[204] = { description: 'Usuário removido (sem corpo)' }
       #swagger.responses[400] = { $ref: '#/components/responses/ErroValidacao' }
       #swagger.responses[404] = { $ref: '#/components/responses/NaoEncontrado' }
       #swagger.responses[422] = { $ref: '#/components/responses/RegraDeNegocio' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
    controller.remover(req, res, next);
  });

  return router;
}

module.exports = { criarUsuarioRoutes };
