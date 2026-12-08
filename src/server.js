require('dotenv').config();
const { Database } = require('./infrastructure/database/Database');
const { criarContainer } = require('./container');
const { criarApp } = require('./app');

async function iniciar() {
  const database = Database.getInstance();
  await database.conectar();

  const app = criarApp(criarContainer({ database }));
  const porta = Number(process.env.PORT) || 3000;
  app.listen(porta, () => {
    console.log(`API rodando em http://localhost:${porta}`);
    console.log(`Swagger em   http://localhost:${porta}/api-docs`);
  });
}

iniciar().catch((erro) => {
  console.error('Falha ao iniciar a API:', erro);
  process.exit(1);
});
