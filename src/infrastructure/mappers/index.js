const { Livro } = require('../../domain/entities/Livro');
const { Usuario } = require('../../domain/entities/Usuario');
const { Emprestimo } = require('../../domain/entities/Emprestimo');

/**
 * Mappers: convertem linha do banco (model Sequelize) <-> entidade de domínio.
 * Mantêm o domínio livre de qualquer detalhe do ORM.
 */
const livroMapper = {
  paraDominio: (row) =>
    new Livro({
      id: row.id,
      titulo: row.titulo,
      autor: row.autor,
      isbn: row.isbn,
      categoria: row.categoria,
      exemplaresDisponiveis: row.exemplaresDisponiveis,
    }),
  paraPersistencia: (livro) => ({
    titulo: livro.titulo,
    autor: livro.autor,
    isbn: livro.isbn,
    categoria: livro.categoria,
    exemplaresDisponiveis: livro.exemplaresDisponiveis,
  }),
};

const usuarioMapper = {
  paraDominio: (row) =>
    new Usuario({
      id: row.id,
      nome: row.nome,
      matricula: row.matricula,
      email: row.email,
      tipo: row.tipo,
    }),
  paraPersistencia: (usuario) => ({
    nome: usuario.nome,
    matricula: usuario.matricula,
    email: usuario.email,
    tipo: usuario.tipo,
  }),
};

const emprestimoMapper = {
  paraDominio: (row) =>
    new Emprestimo({
      id: row.id,
      livroId: row.livroId,
      usuarioId: row.usuarioId,
      dataEmprestimo: new Date(row.dataEmprestimo),
      dataDevolucaoPrevista: new Date(row.dataDevolucaoPrevista),
      dataDevolucao: row.dataDevolucao ? new Date(row.dataDevolucao) : null,
      status: row.status,
    }),
  paraPersistencia: (emprestimo) => ({
    livroId: emprestimo.livroId,
    usuarioId: emprestimo.usuarioId,
    dataEmprestimo: emprestimo.dataEmprestimo,
    dataDevolucaoPrevista: emprestimo.dataDevolucaoPrevista,
    dataDevolucao: emprestimo.dataDevolucao,
    status: emprestimo.status,
  }),
};

module.exports = { livroMapper, usuarioMapper, emprestimoMapper };
