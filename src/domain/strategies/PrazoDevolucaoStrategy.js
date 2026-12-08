const { adicionarDias } = require('../../utils/datas');

/**
 * PADRÃO GoF: STRATEGY (interface da estratégia)
 *
 * Problema: o prazo de devolução muda conforme o tipo de usuário.
 * Sem o padrão, o cálculo viraria um if/else por tipo espalhado no código,
 * e cada novo tipo (ex: funcionário) obrigaria a mexer nesse if.
 *
 * Solução: cada regra de prazo é uma classe que implementa
 * calcularDataDevolucao(). Quem usa só conhece esta interface.
 */
class PrazoDevolucaoStrategy {
  /** Quantidade de dias de prazo. Cada estratégia concreta define o seu. */
  get diasDePrazo() {
    throw new Error('Estratégia concreta deve implementar diasDePrazo.');
  }

  calcularDataDevolucao(dataEmprestimo) {
    return adicionarDias(dataEmprestimo, this.diasDePrazo);
  }
}

module.exports = { PrazoDevolucaoStrategy };
