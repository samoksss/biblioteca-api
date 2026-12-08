const { DataTypes } = require('sequelize');

/**
 * Models do Sequelize (detalhe de infraestrutura).
 * São diferentes das entidades de domínio: o model descreve a TABELA,
 * a entidade descreve o CONCEITO e suas regras. Os mappers convertem um no outro.
 */
function definirModels(sequelize) {
  const LivroModel = sequelize.define(
    'Livro',
    {
      titulo: { type: DataTypes.STRING, allowNull: false },
      autor: { type: DataTypes.STRING, allowNull: false },
      isbn: { type: DataTypes.STRING, allowNull: false, unique: true },
      categoria: { type: DataTypes.STRING, allowNull: false },
      exemplaresDisponiveis: { type: DataTypes.INTEGER, allowNull: false },
    },
    { tableName: 'livros' },
  );

  const UsuarioModel = sequelize.define(
    'Usuario',
    {
      nome: { type: DataTypes.STRING, allowNull: false },
      matricula: { type: DataTypes.STRING, allowNull: false, unique: true },
      email: { type: DataTypes.STRING, allowNull: false, unique: true },
      tipo: { type: DataTypes.ENUM('ALUNO', 'PROFESSOR'), allowNull: false },
    },
    { tableName: 'usuarios' },
  );

  const EmprestimoModel = sequelize.define(
    'Emprestimo',
    {
      dataEmprestimo: { type: DataTypes.DATE, allowNull: false },
      dataDevolucaoPrevista: { type: DataTypes.DATE, allowNull: false },
      dataDevolucao: { type: DataTypes.DATE, allowNull: true },
      status: { type: DataTypes.ENUM('ATIVO', 'ATRASADO', 'DEVOLVIDO'), allowNull: false },
    },
    { tableName: 'emprestimos' },
  );

  // Um livro/usuário tem vários empréstimos. RESTRICT impede apagar quem tem histórico.
  const fk = (nome) => ({ foreignKey: { name: nome, allowNull: false }, onDelete: 'RESTRICT' });
  LivroModel.hasMany(EmprestimoModel, fk('livroId'));
  EmprestimoModel.belongsTo(LivroModel, fk('livroId'));
  UsuarioModel.hasMany(EmprestimoModel, fk('usuarioId'));
  EmprestimoModel.belongsTo(UsuarioModel, fk('usuarioId'));

  return { LivroModel, UsuarioModel, EmprestimoModel };
}

module.exports = { definirModels };
