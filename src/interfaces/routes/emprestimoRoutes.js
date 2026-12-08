const { Router } = require('express');
const { validar } = require('../middlewares/validar');
const { emprestimoBody, idParams, emprestimosQuery } = require('../validators/schemas');

/** Rotas de /api/emprestimos. */
function criarEmprestimoRoutes(controller) {
  const router = Router();

  router.get('/', validar({ query: emprestimosQuery }), (req, res, next) => {
    /* #swagger.tags = ['Empréstimos']
       #swagger.summary = 'Lista empréstimos'
       #swagger.description = 'Antes de listar, empréstimos ATIVOS com prazo vencido passam para ATRASADO.'
       #swagger.parameters['status'] = { in: 'query', '@schema': { type: 'string', enum: ['ATIVO', 'ATRASADO', 'DEVOLVIDO'], example: 'ATIVO' } }
       #swagger.parameters['usuarioId'] = { in: 'query', '@schema': { type: 'integer', minimum: 1, example: 1 } }
       #swagger.parameters['livroId'] = { in: 'query', '@schema': { type: 'integer', minimum: 1, example: 1 } }
       #swagger.responses[200] = { description: 'Lista de empréstimos', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Emprestimo' } } } } }
       #swagger.responses[400] = { $ref: '#/components/responses/ErroValidacao' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
    controller.listar(req, res, next);
  });

  router.get('/:id', validar({ params: idParams }), (req, res, next) => {
    /* #swagger.tags = ['Empréstimos']
       #swagger.summary = 'Busca um empréstimo pelo id'
       #swagger.parameters['id'] = { in: 'path', required: true, '@schema': { type: 'integer', minimum: 1, example: 1 } }
       #swagger.responses[200] = { description: 'Empréstimo encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Emprestimo' } } } }
       #swagger.responses[400] = { $ref: '#/components/responses/ErroValidacao' }
       #swagger.responses[404] = { $ref: '#/components/responses/NaoEncontrado' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
    controller.buscarPorId(req, res, next);
  });

  router.post('/', validar({ body: emprestimoBody }), (req, res, next) => {
    /* #swagger.tags = ['Empréstimos']
       #swagger.summary = 'Realiza um empréstimo'
       #swagger.description = 'Regras: máximo de 3 empréstimos em aberto por usuário; usuário com devolução atrasada é bloqueado; o livro precisa ter exemplar disponível; o usuário não pode pegar o mesmo livro duas vezes. Prazo: 7 dias para ALUNO, 15 dias para PROFESSOR.'
       #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/EmprestimoEntrada' } } } }
       #swagger.responses[201] = { description: 'Empréstimo criado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Emprestimo' } } } }
       #swagger.responses[400] = { $ref: '#/components/responses/ErroValidacao' }
       #swagger.responses[404] = { $ref: '#/components/responses/NaoEncontrado' }
       #swagger.responses[422] = { $ref: '#/components/responses/RegraDeNegocio' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
    controller.realizar(req, res, next);
  });

  router.patch('/:id/devolucao', validar({ params: idParams }), (req, res, next) => {
    /* #swagger.tags = ['Empréstimos']
       #swagger.summary = 'Registra a devolução de um empréstimo'
       #swagger.description = 'Muda o status para DEVOLVIDO, grava a data da devolução e devolve 1 exemplar ao livro.'
       #swagger.parameters['id'] = { in: 'path', required: true, '@schema': { type: 'integer', minimum: 1, example: 1 } }
       #swagger.responses[200] = { description: 'Devolução registrada', content: { 'application/json': { schema: { $ref: '#/components/schemas/Devolucao' } } } }
       #swagger.responses[400] = { $ref: '#/components/responses/ErroValidacao' }
       #swagger.responses[404] = { $ref: '#/components/responses/NaoEncontrado' }
       #swagger.responses[422] = { $ref: '#/components/responses/RegraDeNegocio' }
       #swagger.responses[500] = { $ref: '#/components/responses/ErroInterno' } */
    controller.devolver(req, res, next);
  });

  return router;
}

module.exports = { criarEmprestimoRoutes };
