const { UsuarioRepository } = require('../../domain/repositories/UsuarioRepository');
const { usuarioMapper } = require('../mappers');

/** Implementação concreta do repositório de usuários (ver SequelizeLivroRepository). */
class SequelizeUsuarioRepository extends UsuarioRepository {
  constructor({ UsuarioModel }) {
    super();
    this.UsuarioModel = UsuarioModel;
  }

  async criar(usuario) {
    const row = await this.UsuarioModel.create(usuarioMapper.paraPersistencia(usuario));
    return usuarioMapper.paraDominio(row);
  }

  async buscarPorId(id) {
    const row = await this.UsuarioModel.findByPk(id);
    return row ? usuarioMapper.paraDominio(row) : null;
  }

  async buscarPorMatricula(matricula) {
    const row = await this.UsuarioModel.findOne({ where: { matricula } });
    return row ? usuarioMapper.paraDominio(row) : null;
  }

  async buscarPorEmail(email) {
    const row = await this.UsuarioModel.findOne({ where: { email } });
    return row ? usuarioMapper.paraDominio(row) : null;
  }

  async listar({ tipo } = {}) {
    const where = tipo ? { tipo } : {};
    const rows = await this.UsuarioModel.findAll({ where, order: [['id', 'ASC']] });
    return rows.map(usuarioMapper.paraDominio);
  }

  async atualizar(usuario) {
    await this.UsuarioModel.update(usuarioMapper.paraPersistencia(usuario), {
      where: { id: usuario.id },
    });
    return this.buscarPorId(usuario.id);
  }

  async remover(id) {
    await this.UsuarioModel.destroy({ where: { id } });
  }
}

module.exports = { SequelizeUsuarioRepository };
