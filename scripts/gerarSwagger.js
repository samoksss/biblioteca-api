/**
 * Gera o swagger.json a partir das rotas (comentários #swagger) com swagger-autogen.
 * Rode com: npm run swagger
 */
const swaggerAutogen = require('swagger-autogen')({ openapi: '3.0.0', language: 'pt-BR' });

const erro = (tipo, mensagem, extra = {}) => ({
  type: 'object',
  properties: {
    erro: {
      type: 'object',
      properties: {
        tipo: { type: 'string', example: tipo },
        mensagem: { type: 'string', example: mensagem },
        ...extra,
      },
    },
  },
});

const respostaDeErro = (descricao, tipo, mensagem, extra) => ({
  description: descricao,
  content: { 'application/json': { schema: erro(tipo, mensagem, extra) } },
});

const doc = {
  info: {
    title: 'Biblioteca Escolar API',
    version: '1.0.0',
    description:
      'API RESTful para gerenciar livros, usuários e empréstimos de uma biblioteca escolar. ' +
      'Trabalho final — Samuel Brito da Silva e Maria Leticia Pimentel Carlos (UniCatólica).',
  },
  servers: [{ url: 'http://localhost:3000/api', description: 'Local (prefixo /api)' }],
  tags: [
    { name: 'Livros', description: 'CRUD de livros' },
    { name: 'Usuários', description: 'CRUD de usuários (alunos e professores)' },
    { name: 'Empréstimos', description: 'Empréstimo e devolução, com as regras de negócio' },
  ],
  components: {
    '@schemas': {
      LivroEntrada: {
        type: 'object',
        required: ['titulo', 'autor', 'isbn', 'categoria', 'exemplaresDisponiveis'],
        properties: {
          titulo: { type: 'string', example: 'Dom Casmurro' },
          autor: { type: 'string', example: 'Machado de Assis' },
          isbn: { type: 'string', example: '978-85-359-1066-3', description: '10 ou 13 dígitos' },
          categoria: { type: 'string', example: 'Romance' },
          exemplaresDisponiveis: { type: 'integer', minimum: 0, example: 3 },
        },
      },
      Livro: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          titulo: { type: 'string', example: 'Dom Casmurro' },
          autor: { type: 'string', example: 'Machado de Assis' },
          isbn: { type: 'string', example: '9788535910663' },
          categoria: { type: 'string', example: 'Romance' },
          exemplaresDisponiveis: { type: 'integer', example: 3 },
        },
      },
      UsuarioEntrada: {
        type: 'object',
        required: ['nome', 'matricula', 'email', 'tipo'],
        properties: {
          nome: { type: 'string', example: 'Ana Souza' },
          matricula: { type: 'string', example: '2023020001' },
          email: { type: 'string', format: 'email', example: 'ana.souza@escola.edu.br' },
          tipo: { type: 'string', enum: ['ALUNO', 'PROFESSOR'], example: 'ALUNO' },
        },
      },
      Usuario: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          nome: { type: 'string', example: 'Ana Souza' },
          matricula: { type: 'string', example: '2023020001' },
          email: { type: 'string', example: 'ana.souza@escola.edu.br' },
          tipo: { type: 'string', enum: ['ALUNO', 'PROFESSOR'], example: 'ALUNO' },
        },
      },
      EmprestimoEntrada: {
        type: 'object',
        required: ['livroId', 'usuarioId'],
        properties: {
          livroId: { type: 'integer', example: 1 },
          usuarioId: { type: 'integer', example: 1 },
        },
      },
      Emprestimo: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          livroId: { type: 'integer', example: 1 },
          usuarioId: { type: 'integer', example: 1 },
          dataEmprestimo: {
            type: 'string',
            format: 'date-time',
            example: '2026-12-07T13:00:00.000Z',
          },
          dataDevolucaoPrevista: {
            type: 'string',
            format: 'date-time',
            example: '2026-12-14T13:00:00.000Z',
          },
          dataDevolucao: { type: 'string', format: 'date-time', nullable: true, example: null },
          status: { type: 'string', enum: ['ATIVO', 'ATRASADO', 'DEVOLVIDO'], example: 'ATIVO' },
        },
      },
      Devolucao: {
        type: 'object',
        properties: {
          emprestimo: {
            allOf: [{ $ref: '#/components/schemas/Emprestimo' }],
            example: {
              id: 1,
              livroId: 1,
              usuarioId: 1,
              dataEmprestimo: '2026-12-07T13:00:00.000Z',
              dataDevolucaoPrevista: '2026-12-14T13:00:00.000Z',
              dataDevolucao: '2026-12-10T09:30:00.000Z',
              status: 'DEVOLVIDO',
            },
          },
          diasDeAtraso: { type: 'integer', example: 0 },
        },
      },
    },
    responses: {
      ErroValidacao: respostaDeErro(
        'Dados de entrada inválidos',
        'ValidationError',
        'Dados de entrada inválidos.',
        {
          detalhes: {
            type: 'array',
            items: { type: 'object' },
            example: [
              {
                local: 'body',
                campo: 'isbn',
                mensagem: 'isbn deve ter 10 ou 13 dígitos (hífens são opcionais)',
              },
            ],
          },
        },
      ),
      NaoEncontrado: respostaDeErro(
        'Recurso não encontrado',
        'NotFoundError',
        'Livro 99 não encontrado.',
      ),
      Conflito: respostaDeErro(
        'Dado único já cadastrado',
        'ConflictError',
        'Já existe um livro com o ISBN 9788535910663.',
      ),
      RegraDeNegocio: respostaDeErro(
        'Regra de negócio violada',
        'BusinessRuleError',
        'Usuário atingiu o limite de 3 empréstimos simultâneos.',
      ),
      ErroInterno: respostaDeErro(
        'Erro inesperado no servidor',
        'InternalServerError',
        'Erro interno no servidor.',
      ),
    },
  },
};

const arquivoDeSaida = '../swagger.json';
// O autogen segue os router.use(...) a partir deste arquivo.
const arquivosDeRotas = ['../src/interfaces/routes/index.js'];

swaggerAutogen(arquivoDeSaida, arquivosDeRotas, doc).then(() => {
  console.log('swagger.json gerado.');
});
