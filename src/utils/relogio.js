/**
 * Relógio do sistema.
 *
 * Os use cases recebem um "relógio" por injeção de dependência em vez de
 * chamar `new Date()` direto. Nos testes passamos um relógio fixo, o que
 * permite testar regras de atraso sem depender do dia em que o teste roda.
 */
const relogioDoSistema = {
  agora: () => new Date(),
};

module.exports = { relogioDoSistema };
