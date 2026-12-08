process.env.DB_STORAGE = ':memory:';
const { Database } = require('../../../src/infrastructure/database/Database');

describe('Database (Singleton)', () => {
  afterAll(() => Database.getInstance().fechar());

  it('getInstance() sempre devolve a mesma instância', () => {
    expect(Database.getInstance()).toBe(Database.getInstance());
  });

  it('não permite criar com new', () => {
    expect(() => new Database()).toThrow(/getInstance/);
  });

  it('conecta e cria as tabelas', async () => {
    const db = Database.getInstance();
    await db.conectar({ recriarTabelas: true });
    expect(await db.models.LivroModel.count()).toBe(0);
  });
});
