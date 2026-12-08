/**
 * Erros de domínio/aplicação.
 *
 * Eles NÃO conhecem HTTP (não têm status code). Quem traduz cada tipo de erro
 * para um status HTTP é o middleware errorHandler (camada interfaces).
 * Assim o domínio continua independente de framework.
 */
class AppError extends Error {
  constructor(mensagem, detalhes) {
    super(mensagem);
    this.name = this.constructor.name;
    this.detalhes = detalhes;
  }
}

/** Dados de entrada inválidos (formato, campos obrigatórios). */
class ValidationError extends AppError {}

/** Recurso não encontrado (ex: livro com id inexistente). */
class NotFoundError extends AppError {}

/** Conflito com dado já existente (ex: ISBN ou e-mail duplicado). */
class ConflictError extends AppError {}

/** Violação de regra de negócio (ex: usuário já tem 3 empréstimos). */
class BusinessRuleError extends AppError {}

module.exports = { AppError, ValidationError, NotFoundError, ConflictError, BusinessRuleError };
