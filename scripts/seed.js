/**
 * Popula o banco com dados de exemplo para testar no Postman/Swagger.
 * Rode com: npm run seed   (APAGA os dados existentes e recria as tabelas)
 */
require('dotenv').config();
const { Database } = require('../src/infrastructure/database/Database');

async function seed() {
  const database = Database.getInstance();
  await database.conectar({ recriarTabelas: true });
  const { LivroModel, UsuarioModel } = database.models;

  await LivroModel.bulkCreate([
    {
      titulo: 'Dom Casmurro',
      autor: 'Machado de Assis',
      isbn: '9788535910663',
      categoria: 'Romance',
      exemplaresDisponiveis: 3,
    },
    {
      titulo: 'Vidas Secas',
      autor: 'Graciliano Ramos',
      isbn: '9788501400051',
      categoria: 'Romance',
      exemplaresDisponiveis: 2,
    },
    {
      titulo: 'O Quinze',
      autor: 'Rachel de Queiroz',
      isbn: '9788503012368',
      categoria: 'Romance',
      exemplaresDisponiveis: 4,
    },
    {
      titulo: 'Clean Architecture',
      autor: 'Robert C. Martin',
      isbn: '9780134494166',
      categoria: 'Tecnologia',
      exemplaresDisponiveis: 1,
    },
    {
      titulo: 'Design Patterns',
      autor: 'Erich Gamma et al.',
      isbn: '9780201633610',
      categoria: 'Tecnologia',
      exemplaresDisponiveis: 2,
    },
  ]);

  await UsuarioModel.bulkCreate([
    { nome: 'Ana Souza', matricula: 'A2026001', email: 'ana.souza@escola.edu.br', tipo: 'ALUNO' },
    { nome: 'Bruno Lima', matricula: 'A2026002', email: 'bruno.lima@escola.edu.br', tipo: 'ALUNO' },
    {
      nome: 'Carla Mendes',
      matricula: 'P2026001',
      email: 'carla.mendes@escola.edu.br',
      tipo: 'PROFESSOR',
    },
  ]);

  console.log('Banco populado: 5 livros e 3 usuários (2 alunos, 1 professora).');
  await database.fechar();
}

seed().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
