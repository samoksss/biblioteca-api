const { z } = require('zod');

/**
 * Schemas de validação de entrada (Zod).
 * Ficam na camada de interfaces porque validam o FORMATO do HTTP
 * (tipos, campos obrigatórios). As REGRAS DE NEGÓCIO ficam no domínio.
 */

const textoObrigatorio = (campo) =>
  z
    .string({
      required_error: `${campo} é obrigatório`,
      invalid_type_error: `${campo} deve ser texto`,
    })
    .trim()
    .min(1, `${campo} não pode ser vazio`);

// Aceita ISBN-10 ou ISBN-13, com ou sem hífens (os hífens são removidos).
const isbn = z
  .string({ required_error: 'isbn é obrigatório' })
  .transform((valor) => valor.replace(/[-\s]/g, '').toUpperCase())
  .refine((valor) => /^(\d{9}[\dX]|\d{13})$/.test(valor), {
    message: 'isbn deve ter 10 ou 13 dígitos (hífens são opcionais)',
  });

const idPositivo = (campo) =>
  z.coerce
    .number({ invalid_type_error: `${campo} deve ser um número` })
    .int(`${campo} deve ser inteiro`)
    .positive(`${campo} deve ser maior que 0`);

const livroBody = z
  .object({
    titulo: textoObrigatorio('titulo'),
    autor: textoObrigatorio('autor'),
    isbn,
    categoria: textoObrigatorio('categoria'),
    exemplaresDisponiveis: z
      .number({ required_error: 'exemplaresDisponiveis é obrigatório' })
      .int('exemplaresDisponiveis deve ser inteiro')
      .min(0, 'exemplaresDisponiveis não pode ser negativo'),
  })
  .strict('Campo não permitido no corpo da requisição.');

const usuarioBody = z
  .object({
    nome: textoObrigatorio('nome'),
    matricula: textoObrigatorio('matricula'),
    email: z.string({ required_error: 'email é obrigatório' }).trim().email('email inválido'),
    tipo: z.enum(['ALUNO', 'PROFESSOR'], {
      errorMap: () => ({ message: 'tipo deve ser ALUNO ou PROFESSOR' }),
    }),
  })
  .strict('Campo não permitido no corpo da requisição.');

const emprestimoBody = z
  .object({
    livroId: z
      .number({
        required_error: 'livroId é obrigatório',
        invalid_type_error: 'livroId deve ser um número',
      })
      .int('livroId deve ser inteiro')
      .positive('livroId deve ser maior que 0'),
    usuarioId: z
      .number({
        required_error: 'usuarioId é obrigatório',
        invalid_type_error: 'usuarioId deve ser um número',
      })
      .int('usuarioId deve ser inteiro')
      .positive('usuarioId deve ser maior que 0'),
  })
  .strict('Campo não permitido no corpo da requisição.');

const idParams = z.object({ id: idPositivo('id') });

const livrosQuery = z.object({
  categoria: z.string().trim().min(1).optional(),
  autor: z.string().trim().min(1).optional(),
  titulo: z.string().trim().min(1).optional(),
});

const usuariosQuery = z.object({
  tipo: z
    .enum(['ALUNO', 'PROFESSOR'], {
      errorMap: () => ({ message: 'tipo deve ser ALUNO ou PROFESSOR' }),
    })
    .optional(),
});

const emprestimosQuery = z.object({
  status: z
    .enum(['ATIVO', 'ATRASADO', 'DEVOLVIDO'], {
      errorMap: () => ({ message: 'status deve ser ATIVO, ATRASADO ou DEVOLVIDO' }),
    })
    .optional(),
  usuarioId: idPositivo('usuarioId').optional(),
  livroId: idPositivo('livroId').optional(),
});

module.exports = {
  livroBody,
  usuarioBody,
  emprestimoBody,
  idParams,
  livrosQuery,
  usuariosQuery,
  emprestimosQuery,
};
