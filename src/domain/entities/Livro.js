const { ValidationError, BusinessRuleError } = require('../errors');

/**
 * Entidade de domínio Livro (DDD).
 *
 * Independente de framework: não importa Express nem Sequelize.
 * GRASP Information Expert: o próprio Livro sabe controlar seus exemplares,
 * por isso os métodos retirarExemplar/devolverExemplar ficam aqui.
 */
class Livro {
  constructor({ id = null, titulo, autor, isbn, categoria, exemplaresDisponiveis }) {
    this.id = id;
    this.titulo = titulo;
    this.autor = autor;
    this.isbn = isbn;
    this.categoria = categoria;
    this.exemplaresDisponiveis = exemplaresDisponiveis;
    this.#validar();
  }

  #validar() {
    for (const campo of ['titulo', 'autor', 'isbn', 'categoria']) {
      if (typeof this[campo] !== 'string' || this[campo].trim() === '') {
        throw new ValidationError(`O campo "${campo}" do livro é obrigatório.`);
      }
    }
    if (!Number.isInteger(this.exemplaresDisponiveis) || this.exemplaresDisponiveis < 0) {
      throw new ValidationError(
        'A quantidade de exemplares deve ser um inteiro maior ou igual a 0.',
      );
    }
  }

  temExemplarDisponivel() {
    return this.exemplaresDisponiveis > 0;
  }

  /** Chamado ao emprestar: diminui 1 exemplar disponível. */
  retirarExemplar() {
    if (!this.temExemplarDisponivel()) {
      throw new BusinessRuleError(`O livro "${this.titulo}" não tem exemplares disponíveis.`);
    }
    this.exemplaresDisponiveis -= 1;
  }

  /** Chamado ao devolver: aumenta 1 exemplar disponível. */
  devolverExemplar() {
    this.exemplaresDisponiveis += 1;
  }

  /** Atualiza os dados do livro mantendo as invariantes da entidade. */
  atualizar({ titulo, autor, isbn, categoria, exemplaresDisponiveis }) {
    Object.assign(this, { titulo, autor, isbn, categoria, exemplaresDisponiveis });
    this.#validar();
  }

  toJSON() {
    return {
      id: this.id,
      titulo: this.titulo,
      autor: this.autor,
      isbn: this.isbn,
      categoria: this.categoria,
      exemplaresDisponiveis: this.exemplaresDisponiveis,
    };
  }
}

module.exports = { Livro };
