const { errorHandler } = require('../../../src/interfaces/middlewares/errorHandler');
const { BusinessRuleError, ConflictError } = require('../../../src/domain/errors');

function respostaFalsa() {
  const res = {};
  res.status = jest.fn(() => res);
  res.json = jest.fn(() => res);
  return res;
}

describe('errorHandler (middleware de erros)', () => {
  it.each([
    [new BusinessRuleError('regra'), 422],
    [new ConflictError('duplicado'), 409],
  ])('traduz %s para o status certo', (erro, status) => {
    const res = respostaFalsa();
    errorHandler(erro, {}, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(status);
    expect(res.json).toHaveBeenCalledWith({ erro: { tipo: erro.name, mensagem: erro.message } });
  });

  it('erro inesperado vira 500 sem vazar detalhes internos', () => {
    const res = respostaFalsa();
    jest.spyOn(console, 'error').mockImplementation(() => {});

    errorHandler(new Error('senha do banco: 123'), {}, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(500);
    expect(JSON.stringify(res.json.mock.calls[0][0])).not.toContain('senha');
  });
});
