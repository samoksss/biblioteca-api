const { Sequelize } = require('sequelize');
const { definirModels } = require('./models');

/**
 * PADRÃO GoF: SINGLETON
 *
 * Problema: a aplicação inteira deve usar UMA única conexão (pool) com o banco.
 * Se cada repository fizesse `new Sequelize(...)`, teríamos várias conexões
 * abertas para o mesmo arquivo SQLite, desperdício e risco de "database is locked".
 *
 * Solução: o construtor é "privado" (só getInstance() cria) e a instância
 * fica guardada num campo estático. Toda chamada a getInstance() devolve a mesma.
 */
class Database {
  static #instancia = null;
  static #criandoPeloGetInstance = false;

  constructor() {
    if (!Database.#criandoPeloGetInstance) {
      throw new Error('Use Database.getInstance() em vez de new Database().');
    }
    const storage = process.env.DB_STORAGE || './database.sqlite';
    this.sequelize = new Sequelize({ dialect: 'sqlite', storage, logging: false });
    this.models = definirModels(this.sequelize);
  }

  static getInstance() {
    if (!Database.#instancia) {
      Database.#criandoPeloGetInstance = true;
      Database.#instancia = new Database();
      Database.#criandoPeloGetInstance = false;
    }
    return Database.#instancia;
  }

  /** Abre a conexão e cria as tabelas que ainda não existem. */
  async conectar({ recriarTabelas = false } = {}) {
    await this.sequelize.authenticate();
    await this.sequelize.sync({ force: recriarTabelas });
  }

  async fechar() {
    await this.sequelize.close();
  }
}

module.exports = { Database };
