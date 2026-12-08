const { ValidationError } = require('../errors');

/** Tipos de usuário aceitos pelo domínio. */
const TipoUsuario = Object.freeze({
  ALUNO: 'ALUNO',
  PROFESSOR: 'PROFESSOR',
});

/** Entidade de domínio Usuário (DDD). */
class Usuario {
  constructor({ id = null, nome, matricula, email, tipo }) {
    this.id = id;
    this.nome = nome;
    this.matricula = matricula;
    this.email = email;
    this.tipo = tipo;
    this.#validar();
  }

  #validar() {
    for (const campo of ['nome', 'matricula', 'email']) {
      if (typeof this[campo] !== 'string' || this[campo].trim() === '') {
        throw new ValidationError(`O campo "${campo}" do usuário é obrigatório.`);
      }
    }
    if (!Object.values(TipoUsuario).includes(this.tipo)) {
      throw new ValidationError(
        `Tipo de usuário inválido: "${this.tipo}". Use ${Object.values(TipoUsuario).join(' ou ')}.`,
      );
    }
  }

  ehProfessor() {
    return this.tipo === TipoUsuario.PROFESSOR;
  }

  atualizar({ nome, matricula, email, tipo }) {
    Object.assign(this, { nome, matricula, email, tipo });
    this.#validar();
  }

  toJSON() {
    return {
      id: this.id,
      nome: this.nome,
      matricula: this.matricula,
      email: this.email,
      tipo: this.tipo,
    };
  }
}

module.exports = { Usuario, TipoUsuario };
