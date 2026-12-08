const { Op } = require('sequelize');
const { LivroRepository } = require('../../domain/repositories/LivroRepository');
const { livroMapper } = require('../mappers');

/**
 * Implementação concreta do repositório de livros com Sequelize.
 *
 * PADRÃO REPOSITORY / GRASP Pure Fabrication + Indirection: classe "inventada"
 * só para isolar o acesso a dados. Se trocarmos SQLite por PostgreSQL ou o
 * Sequelize pelo Prisma, só esta pasta muda; use cases e domínio continuam iguais.
 */
class SequelizeLivroRepository extends LivroRepository {
  constructor({ LivroModel }) {
    super();
    this.LivroModel = LivroModel;
  }

  async criar(livro) {
    const row = await this.LivroModel.create(livroMapper.paraPersistencia(livro));
    return livroMapper.paraDominio(row);
  }

  async buscarPorId(id) {
    const row = await this.LivroModel.findByPk(id);
    return row ? livroMapper.paraDominio(row) : null;
  }

  async buscarPorIsbn(isbn) {
    const row = await this.LivroModel.findOne({ where: { isbn } });
    return row ? livroMapper.paraDominio(row) : null;
  }

  async listar({ categoria, autor, titulo } = {}) {
    const where = {};
    if (categoria) where.categoria = categoria;
    if (autor) where.autor = { [Op.like]: `%${autor}%` };
    if (titulo) where.titulo = { [Op.like]: `%${titulo}%` };
    const rows = await this.LivroModel.findAll({ where, order: [['id', 'ASC']] });
    return rows.map(livroMapper.paraDominio);
  }

  async atualizar(livro) {
    await this.LivroModel.update(livroMapper.paraPersistencia(livro), { where: { id: livro.id } });
    return this.buscarPorId(livro.id);
  }

  async remover(id) {
    await this.LivroModel.destroy({ where: { id } });
  }
}

module.exports = { SequelizeLivroRepository };
