/** Os "contratos" (interfaces) dos repositórios obrigam a implementação de cada método. */
const { LivroRepository } = require('../../../src/domain/repositories/LivroRepository');
const { UsuarioRepository } = require('../../../src/domain/repositories/UsuarioRepository');
const { EmprestimoRepository } = require('../../../src/domain/repositories/EmprestimoRepository');

describe.each([
  ['LivroRepository', LivroRepository],
  ['UsuarioRepository', UsuarioRepository],
  ['EmprestimoRepository', EmprestimoRepository],
])('%s (interface)', (_nome, Contrato) => {
  const metodos = Object.getOwnPropertyNames(Contrato.prototype).filter((m) => m !== 'constructor');

  it.each(metodos)('%s() lança "não implementado"', async (metodo) => {
    await expect(new Contrato()[metodo]()).rejects.toThrow(/não implementado/);
  });
});
