/**
 * Testes de integração: sobem o app Express de verdade com SQLite em memória
 * e fazem requisições HTTP com Supertest. O relógio é controlado pelo teste
 * para simular a passagem dos dias (atraso).
 */
process.env.DB_STORAGE = ':memory:';

const request = require('supertest');
const { Database } = require('../../src/infrastructure/database/Database');
const { criarContainer } = require('../../src/container');
const { criarApp } = require('../../src/app');

const relogio = { atual: new Date('2026-12-01T10:00:00Z'), agora: () => new Date(relogio.atual) };
const avancarDias = (dias) => {
  relogio.atual = new Date(relogio.atual.getTime() + dias * 24 * 60 * 60 * 1000);
};

const database = Database.getInstance();
const app = criarApp(criarContainer({ database, relogio }));

const livroValido = (n = 1) => ({
  titulo: `Livro ${n}`,
  autor: 'Autor Teste',
  isbn: String(9780000000000 + n),
  categoria: 'Didático',
  exemplaresDisponiveis: 2,
});

async function criarLivro(n, sobrescrever = {}) {
  const res = await request(app)
    .post('/api/livros')
    .send({ ...livroValido(n), ...sobrescrever });
  return res.body;
}

async function criarUsuario(tipo = 'ALUNO', n = 1) {
  const res = await request(app)
    .post('/api/usuarios')
    .send({ nome: `Pessoa ${n}`, matricula: `M${n}`, email: `p${n}@escola.edu.br`, tipo });
  return res.body;
}

beforeEach(async () => {
  relogio.atual = new Date('2026-12-01T10:00:00Z');
  await database.conectar({ recriarTabelas: true });
});

afterAll(() => database.fechar());

describe('Rotas gerais', () => {
  it('GET / responde status', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.body.documentacao).toBe('/api-docs');
  });

  it('GET /api-docs serve o Swagger UI', async () => {
    const res = await request(app).get('/api-docs/');
    expect(res.status).toBe(200);
    expect(res.text).toContain('swagger');
  });

  it('rota inexistente → 404', async () => {
    expect((await request(app).get('/api/inexistente')).status).toBe(404);
  });

  it('JSON malformado → 400', async () => {
    const res = await request(app)
      .post('/api/livros')
      .set('Content-Type', 'application/json')
      .send('{"titulo": ');
    expect(res.status).toBe(400);
  });
});

describe('CRUD /api/livros', () => {
  it('cria, lista, busca, atualiza e remove', async () => {
    const criado = await request(app).post('/api/livros').send(livroValido(1));
    expect(criado.status).toBe(201);
    const { id } = criado.body;

    const lista = await request(app).get('/api/livros').query({ titulo: 'Livro' });
    expect(lista.status).toBe(200);
    expect(lista.body).toHaveLength(1);

    expect((await request(app).get(`/api/livros/${id}`)).body.titulo).toBe('Livro 1');

    const atualizado = await request(app)
      .put(`/api/livros/${id}`)
      .send({ ...livroValido(1), titulo: 'Livro 1 — 2ª edição' });
    expect(atualizado.status).toBe(200);
    expect(atualizado.body.titulo).toBe('Livro 1 — 2ª edição');

    expect((await request(app).delete(`/api/livros/${id}`)).status).toBe(204);
    expect((await request(app).get(`/api/livros/${id}`)).status).toBe(404);
  });

  it('ISBN duplicado → 409', async () => {
    await criarLivro(1);
    const res = await request(app).post('/api/livros').send(livroValido(1));
    expect(res.status).toBe(409);
  });

  it('dados inválidos → 400 com detalhes por campo', async () => {
    const res = await request(app).post('/api/livros').send({ titulo: 'Só título' });
    expect(res.status).toBe(400);
    const campos = res.body.erro.detalhes.map((d) => d.campo);
    expect(campos).toEqual(expect.arrayContaining(['autor', 'isbn', 'exemplaresDisponiveis']));
  });

  it('id inválido → 400 e inexistente → 404', async () => {
    expect((await request(app).get('/api/livros/abc')).status).toBe(400);
    expect((await request(app).put('/api/livros/77').send(livroValido(2))).status).toBe(404);
  });
});

describe('CRUD /api/usuarios', () => {
  it('cria, filtra por tipo, atualiza e remove', async () => {
    const aluno = await criarUsuario('ALUNO', 1);
    await criarUsuario('PROFESSOR', 2);

    const professores = await request(app).get('/api/usuarios').query({ tipo: 'PROFESSOR' });
    expect(professores.body).toHaveLength(1);

    const atualizado = await request(app)
      .put(`/api/usuarios/${aluno.id}`)
      .send({ nome: 'Novo Nome', matricula: 'M1', email: 'p1@escola.edu.br', tipo: 'ALUNO' });
    expect(atualizado.status).toBe(200);
    expect(atualizado.body.nome).toBe('Novo Nome');

    expect((await request(app).delete(`/api/usuarios/${aluno.id}`)).status).toBe(204);
  });

  it('e-mail inválido e tipo inválido → 400', async () => {
    const res = await request(app)
      .post('/api/usuarios')
      .send({ nome: 'X', matricula: 'X', email: 'nao-e-email', tipo: 'VISITANTE' });
    expect(res.status).toBe(400);
    expect(res.body.erro.detalhes).toHaveLength(2);
  });
});

describe('Empréstimos — regras de negócio de ponta a ponta', () => {
  it('fluxo completo: empresta, estoque cai, devolve, estoque volta', async () => {
    const livro = await criarLivro(1);
    const aluno = await criarUsuario('ALUNO');

    const emp = await request(app)
      .post('/api/emprestimos')
      .send({ livroId: livro.id, usuarioId: aluno.id });
    expect(emp.status).toBe(201);
    expect(emp.body.status).toBe('ATIVO');
    expect(emp.body.dataDevolucaoPrevista).toBe('2026-12-08T10:00:00.000Z'); // 7 dias

    expect((await request(app).get(`/api/livros/${livro.id}`)).body.exemplaresDisponiveis).toBe(1);

    const dev = await request(app).patch(`/api/emprestimos/${emp.body.id}/devolucao`);
    expect(dev.status).toBe(200);
    expect(dev.body.emprestimo.status).toBe('DEVOLVIDO');
    expect((await request(app).get(`/api/livros/${livro.id}`)).body.exemplaresDisponiveis).toBe(2);

    expect((await request(app).patch(`/api/emprestimos/${emp.body.id}/devolucao`)).status).toBe(
      422,
    );
  });

  it('professor recebe prazo de 15 dias', async () => {
    const livro = await criarLivro(1);
    const professor = await criarUsuario('PROFESSOR');
    const res = await request(app)
      .post('/api/emprestimos')
      .send({ livroId: livro.id, usuarioId: professor.id });
    expect(res.body.dataDevolucaoPrevista).toBe('2026-12-16T10:00:00.000Z');
  });

  it('limite de 3 empréstimos simultâneos → 422 no 4º', async () => {
    const aluno = await criarUsuario();
    for (let n = 1; n <= 4; n += 1) await criarLivro(n);

    for (let livroId = 1; livroId <= 3; livroId += 1) {
      const ok = await request(app).post('/api/emprestimos').send({ livroId, usuarioId: aluno.id });
      expect(ok.status).toBe(201);
    }
    const quarto = await request(app)
      .post('/api/emprestimos')
      .send({ livroId: 4, usuarioId: aluno.id });
    expect(quarto.status).toBe(422);
    expect(quarto.body.erro.mensagem).toMatch(/limite de 3/);
  });

  it('atraso: status vira ATRASADO e o usuário fica bloqueado até devolver', async () => {
    const aluno = await criarUsuario();
    await criarLivro(1);
    await criarLivro(2);
    const emp = await request(app)
      .post('/api/emprestimos')
      .send({ livroId: 1, usuarioId: aluno.id });

    avancarDias(10); // prazo do aluno era 7 dias

    const atrasados = await request(app).get('/api/emprestimos').query({ status: 'ATRASADO' });
    expect(atrasados.body.map((e) => e.id)).toEqual([emp.body.id]);

    const bloqueado = await request(app)
      .post('/api/emprestimos')
      .send({ livroId: 2, usuarioId: aluno.id });
    expect(bloqueado.status).toBe(422);
    expect(bloqueado.body.erro.mensagem).toMatch(/devolução atrasada/);

    const dev = await request(app).patch(`/api/emprestimos/${emp.body.id}/devolucao`);
    expect(dev.body.diasDeAtraso).toBe(3);

    const liberado = await request(app)
      .post('/api/emprestimos')
      .send({ livroId: 2, usuarioId: aluno.id });
    expect(liberado.status).toBe(201);
  });

  it('livro sem exemplar → 422; usuário/livro inexistente → 404', async () => {
    await criarLivro(1, { exemplaresDisponiveis: 0 });
    const aluno = await criarUsuario();
    expect(
      (await request(app).post('/api/emprestimos').send({ livroId: 1, usuarioId: aluno.id }))
        .status,
    ).toBe(422);
    expect(
      (await request(app).post('/api/emprestimos').send({ livroId: 1, usuarioId: 99 })).status,
    ).toBe(404);
    expect((await request(app).get('/api/emprestimos/99')).status).toBe(404);
  });

  it('não remove livro nem usuário com histórico de empréstimos → 422', async () => {
    const livro = await criarLivro(1);
    const aluno = await criarUsuario();
    const emp = await request(app)
      .post('/api/emprestimos')
      .send({ livroId: livro.id, usuarioId: aluno.id });
    await request(app).patch(`/api/emprestimos/${emp.body.id}/devolucao`);

    expect((await request(app).delete(`/api/livros/${livro.id}`)).status).toBe(422);
    expect((await request(app).delete(`/api/usuarios/${aluno.id}`)).status).toBe(422);
  });

  it('filtros da listagem e busca por id', async () => {
    const livro = await criarLivro(1);
    const aluno = await criarUsuario();
    const emp = await request(app)
      .post('/api/emprestimos')
      .send({ livroId: livro.id, usuarioId: aluno.id });

    expect(
      (await request(app).get('/api/emprestimos').query({ usuarioId: aluno.id })).body,
    ).toHaveLength(1);
    expect(
      (await request(app).get('/api/emprestimos').query({ status: 'DEVOLVIDO' })).body,
    ).toHaveLength(0);
    expect((await request(app).get('/api/emprestimos').query({ status: 'QUALQUER' })).status).toBe(
      400,
    );
    expect((await request(app).get(`/api/emprestimos/${emp.body.id}`)).body.livroId).toBe(livro.id);
  });
});
