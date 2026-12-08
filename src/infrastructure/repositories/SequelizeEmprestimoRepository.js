const { Op } = require('sequelize');
const { EmprestimoRepository } = require('../../domain/repositories/EmprestimoRepository');
const { StatusEmprestimo } = require('../../domain/entities/Emprestimo');
const { emprestimoMapper } = require('../mappers');

/** Implementação concreta do repositório de empréstimos (ver SequelizeLivroRepository). */
class SequelizeEmprestimoRepository extends EmprestimoRepository {
  constructor({ EmprestimoModel }) {
    super();
    this.EmprestimoModel = EmprestimoModel;
  }

  async criar(emprestimo) {
    const row = await this.EmprestimoModel.create(emprestimoMapper.paraPersistencia(emprestimo));
    return emprestimoMapper.paraDominio(row);
  }

  async buscarPorId(id) {
    const row = await this.EmprestimoModel.findByPk(id);
    return row ? emprestimoMapper.paraDominio(row) : null;
  }

  async listar({ usuarioId, livroId } = {}) {
    const where = {};
    if (usuarioId) where.usuarioId = usuarioId;
    if (livroId) where.livroId = livroId;
    const rows = await this.EmprestimoModel.findAll({ where, order: [['id', 'ASC']] });
    return rows.map(emprestimoMapper.paraDominio);
  }

  async listarEmAbertoPorUsuario(usuarioId) {
    const rows = await this.EmprestimoModel.findAll({
      where: { usuarioId, status: { [Op.ne]: StatusEmprestimo.DEVOLVIDO } },
    });
    return rows.map(emprestimoMapper.paraDominio);
  }

  async contarPorLivro(livroId) {
    return this.EmprestimoModel.count({ where: { livroId } });
  }

  async contarPorUsuario(usuarioId) {
    return this.EmprestimoModel.count({ where: { usuarioId } });
  }

  async atualizar(emprestimo) {
    await this.EmprestimoModel.update(emprestimoMapper.paraPersistencia(emprestimo), {
      where: { id: emprestimo.id },
    });
    return this.buscarPorId(emprestimo.id);
  }
}

module.exports = { SequelizeEmprestimoRepository };
